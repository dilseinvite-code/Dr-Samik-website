import {createHmac,randomUUID} from 'node:crypto';
import {authenticated,sameOrigin,blobAuthOptions,configured,response} from './admin-session.mjs';

const ROOT='samik-editorial/v1/';
export const CONTENT=ROOT+'content.json', INBOX=ROOT+'consultation-inbox.json';
import {PROCS as PROCEDURE_IDS} from './procedure-catalog.mjs';
const PROCS=new Set(PROCEDURE_IDS);
const STATUSES=new Set(['New','Contacted','Scheduled','Completed','Closed']);
const ID=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const record=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
export class Issue extends Error { constructor(message,status=400){super(message);this.status=status} }
export const invalid=()=>{throw new Issue('Please check the submitted fields.')};
export function string(value,max,{multiline=false}={}){
 if(typeof value!=='string')invalid();
 const v=value.trim();
 if(!v||v.length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(v)||(!multiline&&/[\r\n]/.test(v)))invalid();
 return v;
}
export function number(value,min,max){if(!Number.isInteger(value)||value<min||value>max)invalid();return value}
export function phone(value){
 if(typeof value!=='string'||value.length>24||!/^\+?[0-9 ()-]+$/.test(value.trim()))invalid();
 const digits=value.replace(/\D/g,'');if(digits.length<7||digits.length>15||/^([0-9])\1+$/.test(digits))invalid();
 return {display:value.trim(),digits};
}
function exactKeys(o,keys){if(!record(o)||Object.keys(o).length===0||Object.keys(o).some(k=>!keys.includes(k)))invalid()}
function validatePatch(p){
 exactKeys(p,['title','copy','feature','interval','popupEnabled','popupDelay','acceptRequests','profile','faqs','edits','slideText']);
 const out={};
 for(const [k,v] of Object.entries(p)){
  if(k==='title'){out[k]=string(v,100,{multiline:true});if(out[k].split('\n').length>5)invalid()}
  if(k==='slideText'){exactKeys(v,['1','2','3']);out.slideText={};for(const [i,t] of Object.entries(v)){exactKeys(t,['title','copy']);const title=string(t.title,100,{multiline:true}),copy=string(t.copy,180,{multiline:true});if(title.split('\n').length>5)invalid();out.slideText[i]={title,copy}}}
  if(k==='copy')out[k]=string(v,180,{multiline:true});
  if(k==='feature')out[k]=number(v,0,3);
  if(k==='interval')out[k]=number(v,6,20);
  if(k==='popupEnabled'||k==='acceptRequests'){if(typeof v!=='boolean')invalid();out[k]=v}
  if(k==='popupDelay')out[k]=number(v,1,30);
  if(k==='profile'){
   exactKeys(v,['role','bio','clinic','phone']);out.profile={};
   for(const [field,val] of Object.entries(v)){if(field==='phone'){const p=phone(val);if(!p.display.startsWith('+'))invalid();out.profile[field]=p.display}else out.profile[field]=string(val,{role:180,bio:1500,clinic:200}[field],{multiline:field==='bio'});}
  }
  if(k==='faqs'){
   if(!Array.isArray(v)||!v.length||v.length>20)invalid();
   out.faqs=v.map(f=>{exactKeys(f,['q','a']);return {q:string(f.q,180),a:string(f.a,900,{multiline:true})}});
  }
  if(k==='edits'){
   if(!record(v)||!Object.keys(v).length||Object.keys(v).some(k=>!PROCS.has(k)))invalid();
   out.edits={};
   for(const [id,e] of Object.entries(v)){exactKeys(e,['title','subtitle','description']);out.edits[id]={};for(const [field,val] of Object.entries(e))out.edits[id][field]=string(val,{title:100,subtitle:180,description:850}[field],{multiline:field==='description'});}
  }
 }
 return out;
}
function mergeContent(current,p){
 const next={...current,...p};
 if(p.slideText)next.slideText={...current.slideText,...p.slideText};
 if(p.profile)next.profile={...current.profile,...p.profile};
 if(p.edits){next.edits={...current.edits};for(const [id,v] of Object.entries(p.edits))next.edits[id]={...next.edits[id],...v};}
 return next;
}
export async function read(store,path,auth,fallback){
 const r=await store.get(path,{...auth,access:'private',useCache:false});
 if(!r)return {value:fallback,etag:null};
 if(r.statusCode!==200||!r.stream)throw Error('Storage read failed');
 return {value:await new Response(r.stream).json(),etag:r.blob.etag};
}
export async function alter(store,path,auth,fallback,transform,{snapshot=false}={}){
 for(let attempt=0;attempt<5;attempt++){
  try{
   const {value,etag}=await read(store,path,auth,fallback);
   const result=transform(value);
   if(!result.changed)return snapshot?{output:result.output,value,etag}:result.output;
   const written=await store.put(path,JSON.stringify(result.value),{...auth,access:'private',contentType:'application/json',addRandomSuffix:false,allowOverwrite:Boolean(etag),...(etag?{ifMatch:etag}:{}),cacheControlMaxAge:60});
   return snapshot?{output:result.output,value:result.value,etag:written?.etag}:result.output;
  }catch(e){
   if(e instanceof Issue||attempt===4)throw e;
   // Back off on transient storage errors and optimistic concurrency conflicts.
   await new Promise(resolve=>setTimeout(resolve,100*2**attempt));
  }
 }
}
export async function requestJson(request,limit){
 if(!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))throw new Issue('Expected JSON.',415);
 if(Number(request.headers.get('content-length')||0)>limit)throw new Issue('Request too large.',413);
 let body;try{const raw=await request.text();if(Buffer.byteLength(raw)>limit)throw new Issue('Request too large.',413);body=JSON.parse(raw)}catch(e){if(e instanceof Issue)throw e;throw new Issue('Invalid request.')}
 if(!record(body))invalid();return body;
}
const errorResponse=(e,fallback)=>e instanceof Issue?response({error:e.message},e.status):response({error:fallback},503);
export function createContentHandler(store,env=process.env){
 return async request=>{
  const auth=blobAuthOptions(env,request);
  if(!auth)return response({error:'Content storage is not configured.'},503);
  try{
   if(request.method==='GET'){const {value}=await read(store,CONTENT,auth,{});return response({configured:true,content:value});}
   if(request.method!=='POST')return response({error:'Method not allowed.'},405);
   if(!sameOrigin(request)||!authenticated(request,env))return response({error:'Admin sign-in required.'},401);
   const data=await requestJson(request,48000);
   if(data.action!=='reset'&&data.action!=='save')invalid();
   const patch=data.action==='save'?validatePatch(data.patch):null;
   const content=await alter(store,CONTENT,auth,{},current=>{const value=patch?mergeContent(current,patch):current.acceptRequests===undefined?{}:{acceptRequests:current.acceptRequests};return {changed:true,value,output:value}});
   return response({configured:true,content});
  }catch(e){return errorResponse(e,'Could not save or load website content. Please try again.')}
 };
}

export const emptyInbox=()=>({requests:[],rate:{},daily:{}});
const publicAck={accepted:true,message:'Thank you. Your consultation request has been received. The practice team can contact you to arrange an appointment.'};
const MAX_REQUESTS=1000;
export function preferredDate(value,now){
 if(value===null||value===undefined||value==='')return null;
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))invalid();
 const date=new Date(value+'T00:00:00Z');
 if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==value)invalid();
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(now));
 if(value<today)throw new Issue('Please choose today or a future preferred date.');
 return value;
}
// Minimal appointment intake only; no detailed history or medical documents.
// The brief consultation concern may contain sensitive information and is private to authorised administrators.
// Raw network addresses are never stored. A short-lived server-derived digest limits repeated submissions.
export function createEnquiryHandler(store,env=process.env,clock=()=>Date.now()){
 return async request=>{
  const auth=blobAuthOptions(env,request),admin=authenticated(request,env);
  try{
   if(request.method==='GET'){
    if(!admin)return response({error:'Admin sign-in required.'},401);
    if(!auth)return response({error:'Enquiry storage is not configured.'},503);
    const {value}=await read(store,INBOX,auth,emptyInbox());return response({requests:value.requests||[]});
   }
   if(request.method!=='POST')return response({error:'Method not allowed.'},405);
   if(!sameOrigin(request))return response({error:'Invalid request origin.'},403);
   if(!auth||!configured(env))return response({error:'The callback form is temporarily unavailable. Please call the clinic.'},503);
   const body=await requestJson(request,4096);
   if(body.action==='submit'){
    if(env.RAZORPAY_ENABLED==='true')return response({error:'Please use the paid consultation booking form or contact the clinic.'},503);
    const {value:liveContent}=await read(store,CONTENT,auth,{});
    if(liveContent.acceptRequests===false)return response({error:'Online appointment requests are paused. Please contact the clinic directly.'},503);
    // Honeypot is intentionally acknowledged without storage.
    if(body.website)return response(publicAck,202);
    if(Object.keys(body).some(k=>!['action','name','phone','age','preferredDate','concern','consent','website'].includes(k))||body.consent!==true)invalid();
    const name=string(body.name,100),contact=phone(body.phone);
    const now=clock(), createdAt=new Date(now).toISOString(), tenMinutes=600000, bucket=Math.floor(now/tenMinutes), day=createdAt.slice(0,10);
    const age=body.age===null||body.age===undefined?null:number(body.age,0,120);
    const date=preferredDate(body.preferredDate,now),concern=string(body.concern,200,{multiline:true});
    const addr=request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim()||'';
    const rateKey=addr?createHmac('sha256',env.ADMIN_ACCESS_KEY.trim()).update('consultation-rate:'+bucket+':'+addr).digest('hex'):null;
    const output=await alter(store,INBOX,auth,emptyInbox(),state=>{
     const requests=state.requests||[], previous=requests.find(r=>r.phone.replace(/\D/g,'')===contact.digits&&now-Date.parse(r.createdAt)<3600000);
     if(previous)return {changed:false,output:publicAck};
     const daily=state.daily?.date===day?state.daily:{date:day,count:0};
     const rate=state.rate?.bucket===bucket?state.rate:{bucket,counts:{}};
     if(daily.count>=250||rateKey&&(rate.counts[rateKey]||0)>=8)throw new Issue('Too many requests. Please call the clinic or try again later.',429);
     if(requests.length>=MAX_REQUESTS)throw new Issue('The callback inbox is full. Please call the clinic directly.',503);
     const row={id:randomUUID(),name,phone:contact.display,age,preferredDate:date,concern,createdAt,consentAt:createdAt,status:'New'};
     const next={requests:[row,...requests],daily:{date:day,count:daily.count+1},rate:{bucket,counts:{...rate.counts,...(rateKey?{[rateKey]:(rate.counts[rateKey]||0)+1}:{})}}};
     return {changed:true,value:next,output:publicAck};
    });
    return response(output,202);
   }
   if(!admin)return response({error:'Admin sign-in required.'},401);
   if(!ID.test(body.id||'')||!['status','delete'].includes(body.action)||body.action==='status'&&!STATUSES.has(body.status))invalid();
   const requests=await alter(store,INBOX,auth,emptyInbox(),state=>{
    const old=state.requests||[];
    if(!old.some(r=>r.id===body.id))throw new Issue('Request not found.',404);
    const target=old.find(r=>r.id===body.id);
    const verified=target.payment?.status==='Paid'&&target.payment?.orderId&&target.payment?.paymentId&&(env.VERCEL_ENV!=='production'||target.payment.mode==='live');
    if(body.action==='status'&&['Scheduled','Completed'].includes(body.status)&&!verified)throw new Issue('Payment must be verified before scheduling or completing an appointment.',409);
    if(body.action==='delete'&&target.payment)throw new Issue('Payment records must be retained for payment reconciliation.',409);
    const next=body.action==='delete'?old.filter(r=>r.id!==body.id):old.map(r=>r.id===body.id?{...r,status:body.status}:r);
    return {changed:true,value:{...state,requests:next},output:next};
   });
   return response({requests});
  }catch(e){return errorResponse(e,'The enquiry service is temporarily unavailable. Please try again or call the clinic.')}
 };
}
