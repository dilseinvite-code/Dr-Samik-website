import Razorpay from 'razorpay';
import razorpayUtils from 'razorpay/dist/utils/razorpay-utils.js';
import {createHmac} from 'node:crypto';
import {blobAuthOptions,configured,sameOrigin,response} from './admin-session.mjs';
import {CONTENT,INBOX,Issue,invalid,string,number,phone,read,alter,requestJson,emptyInbox,preferredDate} from './site-service.mjs';
const {validatePaymentVerification,validateWebhookSignature}=razorpayUtils;
const FEES=Object.freeze({indian:100000,nri:250000}), CURRENCY='INR';
const UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const ORDER=/^order_[A-Za-z0-9]+$/, PAYMENT=/^pay_[A-Za-z0-9]+$/;
const message='Payment received. The clinic will contact you to confirm the appointment time.';
function config(env){
 const mode=env.RAZORPAY_MODE;
 if((env.VERCEL_ENV==='production'&&mode==='test')||(env.VERCEL_ENV&&env.VERCEL_ENV!=='production'&&mode==='live'))return null;
 if(env.RAZORPAY_ENABLED!=='true'||!['test','live'].includes(mode)||!new RegExp('^rzp_'+mode+'_[A-Za-z0-9]+$').test(env.RAZORPAY_KEY_ID||'')||!env.RAZORPAY_KEY_SECRET||!env.RAZORPAY_WEBHOOK_SECRET)return null;
 return {key:env.RAZORPAY_KEY_ID,secret:env.RAZORPAY_KEY_SECRET,webhook:env.RAZORPAY_WEBHOOK_SECRET,mode};
}
function publicState(row){return {requestId:row.id,paymentStatus:row.payment.status,appointmentStatus:row.payment.status==='Paid'?row.status:'Awaiting payment',message:row.payment.status==='Paid'?message:'Payment is not yet confirmed. Please contact the clinic before paying again.'}}
function matchesPayment(p,row){return p&&PAYMENT.test(p.id||'')&&p.order_id===row.payment.orderId&&p.amount===row.payment.amount&&p.currency===row.payment.currency;}
function validOrder(order,row){
 return order&&ORDER.test(order.id||'')&&order.receipt===row.id&&order.amount===row.payment.amount&&order.currency===row.payment.currency;
}
function orderLinked(row,order){return {...row,payment:{...row.payment,status:'Pending',orderId:order.id}}}
async function linkOrder(store,auth,row,order,snapshot){
 if(!validOrder(order,row))throw new Issue('The payment order could not be matched safely. Contact the clinic.',409);
 // Use the exact ETag from the reservation write when available. No immediate stale read necessary.
 if(snapshot?.etag&&snapshot.value){
  const updated=orderLinked(row,order),value={...snapshot.value,requests:snapshot.value.requests.map(r=>r.id===row.id?updated:r)};
  try{
   await store.put(INBOX,JSON.stringify(value),{...auth,access:'private',contentType:'application/json',addRandomSuffix:false,allowOverwrite:true,ifMatch:snapshot.etag,cacheControlMaxAge:60});
   return updated;
  }catch{/* Retry using the current version rather than overwriting concurrent changes. */}
 }
 return alter(store,INBOX,auth,emptyInbox(),current=>{
  const found=(current.requests||[]).find(r=>r.id===row.id);
  if(!found||!found.payment||found.payment.amount!==row.payment.amount||found.payment.mode!==row.payment.mode)throw new Issue('Booking state changed. Contact the clinic.',409);
  if(found.payment.orderId===order.id)return {changed:false,output:found};
  if(found.payment.orderId)throw new Issue('Another order has already been recorded. Contact the clinic.',409);
  const updated=orderLinked(found,order);
  return {changed:true,value:{...current,requests:current.requests.map(r=>r.id===row.id?updated:r)},output:updated};
 });
}
async function recoverOrder(store,auth,client,row){
 if(row.payment.orderId)return row;
 const result=await client.orders.all({receipt:row.id,count:100});
 if(!Array.isArray(result?.items))throw new Error('Order lookup failed');
 const matches=result.items.filter(order=>order.receipt===row.id);
 if(matches.length!==1||!validOrder(matches[0],row))throw new Issue('The earlier payment order needs clinic review. No new order has been created.',409);
 return linkOrder(store,auth,row,matches[0]);
}
async function cancelOrder(store,auth,cfg,client,row,now){
 if(row.payment.mode!==cfg.mode)throw new Issue('This payment belongs to a different gateway mode. Contact the clinic.',409);
 if(row.payment.status==='Paid')return publicState(row);
 if(!row.payment.orderId)row=await recoverOrder(store,auth,client,row);
 const order=await client.orders.fetch(row.payment.orderId);
 if(order.id!==row.payment.orderId||order.amount!==row.payment.amount||order.currency!==row.payment.currency||order.receipt!==row.id)throw new Issue('The original order could not be verified. Contact the clinic.',409);
 const collection=await client.orders.fetchPayments(row.payment.orderId);
 if(!Array.isArray(collection?.items))throw new Error('Invalid payment history');
 const captured=collection.items.find(p=>matchesPayment(p,row)&&p.status==='captured'&&(p.amount_refunded||0)===0);
 if(captured){
  const updated=await alter(store,INBOX,auth,emptyInbox(),current=>{
   const found=(current.requests||[]).find(r=>r.id===row.id&&r.payment?.orderId===row.payment.orderId);
   if(!found)throw new Issue('Request not found.',404);
   if(found.payment.status==='Paid')return {changed:false,output:found};
   const paid={...found,status:'New',payment:{...found.payment,status:'Paid',paymentId:captured.id,paidAt:new Date(now).toISOString(),...(found.payment.archivedAt?{latePayment:true}: {})}};
   return {changed:true,value:{...current,requests:current.requests.map(r=>r.id===paid.id?paid:r)},output:paid};
  });return publicState(updated);
 }
 if(!['created','attempted'].includes(order.status)||order.amount_paid!==0||order.amount_due!==row.payment.amount||collection.items.some(p=>!['failed'].includes(p.status)))throw new Issue('Payment may already be processing or received. Do not pay again; contact the clinic.',409);
 // Retain the order internally for late webhooks; hide only verified unpaid attempts.
 const updated=await alter(store,INBOX,auth,emptyInbox(),current=>{
  const found=(current.requests||[]).find(r=>r.id===row.id&&r.payment?.orderId===row.payment.orderId);
  if(!found)throw new Issue('Request not found.',404);
  if(found.payment.status==='Paid')return {changed:false,output:found};
  const archived={...found,status:'Closed',payment:{...found.payment,status:collection.items.some(p=>p.status==='failed')?'Failed':'Cancelled',archivedAt:found.payment.archivedAt||new Date(now).toISOString()}};
  return {changed:true,value:{...current,requests:current.requests.map(r=>r.id===row.id?archived:r)},output:archived};
 });
 if(updated.payment.status==='Paid')return publicState(updated);
 return {paymentStatus:updated.payment.status,retryAllowed:true,message:'Payment was not completed. You can start a new booking.'};
}
export function createPaymentHandler(store,env=process.env,clientFactory=c=>new Razorpay({key_id:c.key,key_secret:c.secret}),clock=()=>Date.now()){
 return async request=>{
  const cfg=config(env),auth=blobAuthOptions(env,request),path=new URL(request.url).searchParams.get('op')||'status';
  if(request.method==='GET'&&path==='config'){if(env.RAZORPAY_ENABLED==='true'&&(!cfg||!auth||!configured(env)))return response({error:'Booking configuration unavailable.'},503);let storage; if(cfg&&auth&&configured(env)&&store.ready){try{storage=await store.ready(auth)}catch{console.error('Payment database unavailable');return response({error:'Booking storage unavailable.'},503)}}return response({enabled:Boolean(cfg&&auth&&configured(env)),fees:FEES,currency:CURRENCY,...(cfg?{mode:cfg.mode}:{}),...(storage?{storage}:{})});}
  if(!cfg||!auth||!configured(env))return response({error:'Online payment is not available yet. Please contact the clinic.'},503);
  if(request.method!=='POST')return response({error:'Method not allowed.'},405);
  let stage='validation';
  try{
   if(path==='webhook'){
    const raw=await request.text();if(Buffer.byteLength(raw)>65536)throw new Issue('Request too large.',413);
    const signature=request.headers.get('x-razorpay-signature');
    if(!signature||!validateWebhookSignature(raw,signature,cfg.webhook))throw new Issue('Invalid notification.',401);
    let event;try{event=JSON.parse(raw)}catch{throw new Issue('Invalid notification.',400)}
    if(!['payment.captured','order.paid'].includes(event.event))return response({received:true});
    const payment=event.payload?.payment?.entity;
    if(!payment||!ORDER.test(payment.order_id||'')||!PAYMENT.test(payment.id||'')||!Number.isSafeInteger(payment.amount)||payment.currency!==CURRENCY||payment.status!=='captured')throw new Issue('Invalid payment.',400);
    const {value:inbox}=await read(store,INBOX,auth,emptyInbox());
    if(!(inbox.requests||[]).some(r=>r.payment?.orderId===payment.order_id)){
     const providerOrder=await clientFactory(cfg).orders.fetch(payment.order_id);
     const missing=(inbox.requests||[]).find(r=>r.id===providerOrder.receipt&&r.payment?.mode===cfg.mode);
     if(!missing||!validOrder(providerOrder,missing)||payment.amount!==missing.payment.amount||payment.currency!==missing.payment.currency)throw new Issue('Order not found.',404);
     await linkOrder(store,auth,missing,providerOrder);
    }
    await alter(store,INBOX,auth,emptyInbox(),state=>{
     const rows=state.requests||[],row=rows.find(r=>r.payment?.orderId===payment.order_id);
     if(!row)throw new Issue('Order not found.',404);
     if(row.payment.mode!==cfg.mode||payment.amount!==row.payment.amount||payment.currency!==row.payment.currency)throw new Issue('Invalid payment.',400);
     if(row.payment.status==='Paid')return {changed:false,output:true};
     const next=rows.map(r=>r.id===row.id?{...r,status:'New',payment:{...r.payment,status:'Paid',paymentId:payment.id,paidAt:new Date(clock()).toISOString(),...(r.payment.archivedAt?{latePayment:true}:{})}}:r);
     return {changed:true,value:{...state,requests:next},output:true};
    });return response({received:true});
   }
   if(!sameOrigin(request))throw new Issue('Invalid request origin.',403);
   const body=await requestJson(request,4096);
   if(!UUID.test(body.requestId||''))invalid();
   if(path==='status'){
    const {value}=await read(store,INBOX,auth,emptyInbox());const row=(value.requests||[]).find(r=>r.id===body.requestId&&r.payment);
    if(!row)throw new Issue('Request not found.',404);return response(publicState(row));
   }
   if(path==='resume')throw new Issue('Please refresh the website and start a new booking.',409);
   if(path==='cancel'){
    if(Object.keys(body).some(k=>!['requestId','phone'].includes(k)))invalid();
    const contact=phone(body.phone);const {value}=await read(store,INBOX,auth,emptyInbox());
    const row=(value.requests||[]).find(r=>r.id===body.requestId&&r.payment&&r.phone.replace(/\D/g,'')===contact.digits);
    if(!row)throw new Issue('The earlier payment request could not be found.',404);
    stage='gateway-cancel';
    return response(await cancelOrder(store,auth,cfg,clientFactory(cfg),row,clock()));
   }
   if(path==='start'){
    if(Object.keys(body).some(k=>!['requestId','name','phone','age','preferredDate','concern','consent','website','consultationType','patientCategory'].includes(k))||body.consent!==true||!['online','clinic'].includes(body.consultationType)||!Object.hasOwn(FEES,body.patientCategory)||body.website)invalid();
    const amount=FEES[body.patientCategory];
    const name=string(body.name,100),contact=phone(body.phone),now=clock(),createdAt=new Date(now).toISOString();
    const age=body.age==null?null:number(body.age,0,120),date=preferredDate(body.preferredDate,now),concern=string(body.concern,200,{multiline:true});
    stage='storage-read';
    const {value:content}=await read(store,CONTENT,auth,{});if(content.acceptRequests===false)throw new Issue('Appointment requests are paused. Please contact the clinic.',503);
    const addr=request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim()||'',bucket=Math.floor(now/600000),day=createdAt.slice(0,10);
    const rateKey=addr?createHmac('sha256',env.ADMIN_ACCESS_KEY.trim()).update('consultation-rate:'+bucket+':'+addr).digest('hex'):null;
    stage='booking-reservation';
    const reservation=await alter(store,INBOX,auth,emptyInbox(),current=>{
     const rows=current.requests||[], existing=rows.find(r=>r.id===body.requestId);
     if(existing){if(!existing.payment||existing.payment.mode!==cfg.mode||existing.phone.replace(/\D/g,'')!==contact.digits||existing.patientCategory!==body.patientCategory||existing.consultationType!==body.consultationType)throw new Issue('Invalid request.',409);return {changed:false,output:{row:existing,created:false}};}
     const recent=rows.find(r=>r.payment&&!(r.payment.archivedAt&&['Cancelled','Failed'].includes(r.payment.status))&&r.phone.replace(/\D/g,'')===contact.digits&&now-Date.parse(r.createdAt)<3600000);
     if(recent)throw new Issue('A recent payment request already exists. Please contact the clinic before trying again.',409);
     const daily=current.daily?.date===day?current.daily:{date:day,count:0},rate=current.rate?.bucket===bucket?current.rate:{bucket,counts:{}};
     if(rows.length>=1000||daily.count>=250||rateKey&&(rate.counts[rateKey]||0)>=8)throw new Issue('Too many requests. Please contact the clinic.',429);
     const row={id:body.requestId,name,phone:contact.display,age,preferredDate:date,concern,createdAt,consentAt:createdAt,status:'Awaiting payment',consultationType:body.consultationType,patientCategory:body.patientCategory,payment:{status:'Creating',amount,currency:CURRENCY,mode:cfg.mode}};
     return {changed:true,value:{...current,requests:[row,...rows],daily:{date:day,count:daily.count+1},rate:{bucket,counts:{...rate.counts,...(rateKey?{[rateKey]:(rate.counts[rateKey]||0)+1}:{})}}},output:{row,created:true}};
    },{snapshot:true});
    const {row:state,created}=reservation.output;
    if(state.payment.status==='Paid')return response(publicState(state));
    if(state.payment.orderId)throw new Issue('An earlier payment exists. Check its status before starting a new booking.',409);
    if(!created)throw new Issue('Your booking is being prepared. Please contact the clinic before retrying.',409);
    stage='gateway-order';
    const client=clientFactory(cfg);const order=await client.orders.create({amount,currency:CURRENCY,receipt:body.requestId});
    if(!validOrder(order,state))throw new Error('Invalid order response');
    stage='order-storage';
    await linkOrder(store,auth,state,order,reservation);return response({requestId:body.requestId,orderId:order.id,keyId:cfg.key,amount,currency:CURRENCY});
   }
   if(path==='verify'){
    if(!PAYMENT.test(body.paymentId||'')||typeof body.signature!=='string'||!/^[a-f0-9]{64}$/i.test(body.signature))invalid();
    const {value}=await read(store,INBOX,auth,emptyInbox()),row=(value.requests||[]).find(r=>r.id===body.requestId&&r.payment?.orderId);
    if(!row)throw new Issue('Request not found.',404);
    if(!validatePaymentVerification({order_id:row.payment.orderId,payment_id:body.paymentId},body.signature,cfg.secret))throw new Issue('Could not verify payment.',400);
    const payment=await clientFactory(cfg).payments.fetch(body.paymentId);
    if(payment.id!==body.paymentId||payment.order_id!==row.payment.orderId||row.payment.mode!==cfg.mode||payment.amount!==row.payment.amount||payment.currency!==CURRENCY)throw new Issue('Could not verify payment.',400);
    if(payment.status!=='captured')return response({requestId:row.id,paymentStatus:'Pending',message:'Payment is being verified. Please do not pay again; contact the clinic if needed.'},202);
    await alter(store,INBOX,auth,emptyInbox(),current=>{
     const rows=current.requests||[],found=rows.find(r=>r.id===row.id&&r.payment?.orderId===row.payment.orderId);if(!found)throw new Issue('Request not found.',404);
     if(found.payment.status==='Paid')return {changed:false,output:true};
     return {changed:true,value:{...current,requests:rows.map(r=>r.id===row.id?{...r,status:'New',payment:{...r.payment,status:'Paid',paymentId:body.paymentId,paidAt:new Date(clock()).toISOString(),...(r.payment.archivedAt?{latePayment:true}:{})}}:r)},output:true};
    });return response({requestId:row.id,paymentStatus:'Paid',appointmentStatus:'New',message});
   }
   return response({error:'Not found.'},404);
  }catch(e){
   if(e instanceof Issue){console.warn('Payment request rejected:',path,stage,e.status);return response({error:e.message},e.status);}
   const providerStatus=Number(e?.statusCode||e?.response?.status)||0;
   console.error('Payment service error:',path,stage,providerStatus,typeof e?.name==='string'&&/^[A-Za-z]+Error$/.test(e.name)?e.name:'UnknownError');
   let error='Unable to complete the payment step. Please contact the clinic before trying again.';
   if(path==='start'){
    if(stage==='gateway-order'&&(providerStatus===401||providerStatus===403))error='The payment gateway rejected the clinic account credentials or permissions. Please contact the clinic.';
    else if(stage==='gateway-order'&&providerStatus===400)error='The payment gateway rejected the order. Please contact the clinic to check its gateway settings.';
    else if(stage==='gateway-order')error='The payment gateway did not return a valid order. Please contact the clinic before trying again.';
    else if(stage==='storage-read'||stage==='booking-reservation')error='The appointment system could not prepare the booking. Please contact the clinic.';
    else if(stage==='order-storage')error='The order could not be recorded. Use Check & retry to check the same order before another attempt.';
   }
   return response({error},503);
  }
 };
}
