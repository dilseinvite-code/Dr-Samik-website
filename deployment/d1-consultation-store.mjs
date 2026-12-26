import {randomUUID} from 'node:crypto';
import {INBOX,emptyInbox} from './site-service.mjs';

// Preserve existing handler semantics while making each inbox update an atomic SQL
// compare-and-swap. The original private Blob is a read-only migration backup.
const TABLE=`CREATE TABLE IF NOT EXISTS consultation_state (
 id INTEGER PRIMARY KEY CHECK (id=1), revision TEXT NOT NULL,
 document TEXT NOT NULL CHECK (json_valid(document)), updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
)`;
const VIEW=`CREATE VIEW IF NOT EXISTS payment_records AS
 SELECT json_extract(j.value,'$.id') AS booking_id,
 json_extract(j.value,'$.createdAt') AS created_at,
 json_extract(j.value,'$.consultationType') AS consultation_type,
 json_extract(j.value,'$.patientCategory') AS patient_category,
 json_extract(j.value,'$.status') AS appointment_status,
 json_extract(j.value,'$.payment.amount') AS amount_paise,
 json_extract(j.value,'$.payment.currency') AS currency,
 json_extract(j.value,'$.payment.mode') AS gateway_mode,
 json_extract(j.value,'$.payment.status') AS payment_status,
 json_extract(j.value,'$.payment.orderId') AS razorpay_order_id,
 json_extract(j.value,'$.payment.paymentId') AS razorpay_payment_id,
 json_extract(j.value,'$.payment.paidAt') AS paid_at,
 json_extract(j.value,'$.payment.archivedAt') AS archived_at
 FROM consultation_state, json_each(consultation_state.document,'$.requests') AS j`;
const SELECT='SELECT revision, document FROM consultation_state WHERE id=1';
class D1Error extends Error {constructor(message){super(message);this.name='D1Error'}}
export function consultationStore(blob,env=process.env,fetcher=fetch){
 const {CLOUDFLARE_ACCOUNT_ID:account,CLOUDFLARE_DATABASE_ID:database,CLOUDFLARE_API_TOKEN:token}=env;
 const required=env.VERCEL_ENV==='production'||Boolean(account||database||token);
 if(!required)return blob;
 const configured=/^[a-f0-9]{32}$/i.test(account||'')&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(database||'')&&typeof token==='string'&&token.trim().length>0;
 async function query(sql,params=[]){
  if(!configured)throw new D1Error('D1 configuration missing or invalid');
  let response;
  try{response=await fetcher(`https://api.cloudflare.com/client/v4/accounts/${account}/d1/database/${database}/query`,{
   method:'POST',headers:{Authorization:`Bearer ${token.trim()}`,'Content-Type':'application/json'},body:JSON.stringify({sql,params}),signal:AbortSignal.timeout(12000),cache:'no-store'
  });}catch{throw new D1Error('D1 connection failed')}
  let data;try{data=await response.json()}catch{throw new D1Error('D1 invalid response')}
  const result=data?.result?.[0];
  if(!response.ok||data.success!==true||result?.success!==true){
   // Never log query contents or provider error messages that could contain patient data.
   console.error('D1 query failed:',response.status,Number(data?.errors?.[0]?.code)||0);
   throw new D1Error('D1 query failed');
  }
  return result;
 }
 let init;
 async function initialize(auth){
  await query(TABLE);await query(VIEW);
  const existing=await query('SELECT revision FROM consultation_state WHERE id=1');
  if(existing.results?.length)return;
  const legacy=await blob.get(INBOX,{...auth,access:'private',useCache:false});
  let document=emptyInbox();
  if(legacy){
   if(legacy.statusCode!==200||!legacy.stream)throw new D1Error('Legacy inbox read failed');
   document=await new Response(legacy.stream).json();
   if(!document||!Array.isArray(document.requests))throw new D1Error('Invalid legacy inbox');
  }
  // Competing initializers never replace the first migrated snapshot.
  await query('INSERT OR IGNORE INTO consultation_state(id,revision,document) VALUES(1,?,?)',[randomUUID(),JSON.stringify(document)]);
 }
 async function ensureInitialized(auth){
  if(!init)init=initialize(auth).catch(e=>{init=undefined;throw e});
  await init;
 }
 return {
  async ready(auth){await ensureInitialized(auth);const result=await query('SELECT revision FROM consultation_state WHERE id=1');if(result.results?.length!==1)throw new D1Error('Inbox missing');return 'd1'},
  async get(path,options){
   if(path!==INBOX)return blob.get(path,options);
   await ensureInitialized(options);
   const result=await query(SELECT);const row=result.results?.[0];
   if(!row||typeof row.document!=='string'||typeof row.revision!=='string')throw new D1Error('Invalid inbox row');
   return {statusCode:200,stream:new Response(row.document).body,blob:{etag:row.revision}};
  },
  async put(path,body,options){
   if(path!==INBOX)return blob.put(path,body,options);
   await ensureInitialized(options);
   if(!options.ifMatch||!options.allowOverwrite)throw new D1Error('Inbox revision required');
   const revision=randomUUID();
   const result=await query('UPDATE consultation_state SET revision=?,document=?,updated_at=CURRENT_TIMESTAMP WHERE id=1 AND revision=?',[revision,body,options.ifMatch]);
   if(result.meta?.changes!==1)throw new D1Error('Inbox revision conflict');
   return {etag:revision};
  }
 };
}
