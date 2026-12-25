import assert from 'node:assert/strict';
import {createHash,createHmac,randomUUID} from 'node:crypto';
import {createPaymentHandler} from '../deployment/payment-service.mjs';
import {createEnquiryHandler} from '../deployment/site-service.mjs';
import {sessionHandler} from '../deployment/admin-session.mjs';
class Store{
 constructor(){this.files=new Map()}
 async get(path){const v=this.files.get(path);return v?{statusCode:200,stream:new Response(v.text).body,blob:{etag:v.etag}}:null}
 async put(path,text,{allowOverwrite=false,ifMatch}){const old=this.files.get(path);if(old&&!allowOverwrite||ifMatch&&old?.etag!==ifMatch)throw Error('conflict');const etag=createHash('sha256').update(text).digest('hex');this.files.set(path,{text,etag});return {etag}}
}
const store=new Store(),env={ADMIN_ACCESS_KEY:'a'.repeat(64),BLOB_READ_WRITE_TOKEN:'test',RAZORPAY_MODE:'test',RAZORPAY_ENABLED:'true',RAZORPAY_KEY_ID:'rzp_test_example',RAZORPAY_KEY_SECRET:'key_secret_only_for_tests',RAZORPAY_WEBHOOK_SECRET:'webhook_only_for_tests'};
let created=0,lastOrder,history=[],payment={id:'pay_valid',order_id:'order_abc123',amount:100000,currency:'INR',status:'captured'};
const gateway=()=>({orders:{create:async o=>{created++;assert.ok([100000,250000].includes(o.amount));await new Promise(r=>setTimeout(r,10));lastOrder={id:'order_abc123',amount:o.amount,currency:o.currency,receipt:o.receipt,status:'created',amount_paid:0,amount_due:o.amount};return lastOrder},fetch:async()=>lastOrder,fetchPayments:async()=>({items:history})},payments:{fetch:async()=>payment}});
const now=()=>Date.parse('2026-12-25T10:00:00Z'),handler=createPaymentHandler(store,env,gateway,now),enquiries=createEnquiryHandler(store,env,now),origin='https://preview.example';
const req=(path,data,headers={})=>new Request(origin+'/api/payments?op='+path,{method:'POST',headers:{origin,'sec-fetch-site':'same-origin','content-type':'application/json',...headers},body:JSON.stringify(data)});
const info={requestId:randomUUID(),name:'Test Patient',phone:'+91 98765 43210',age:30,preferredDate:'2026-12-26',concern:'Consultation',consent:true,website:'',consultationType:'online',patientCategory:'indian'};
assert.equal((await (await createPaymentHandler(store,{})(new Request(origin+'/api/payments?op=config'))).json()).enabled,false);
assert.equal((await createPaymentHandler(store,{...env,VERCEL_ENV:'production'})(new Request(origin+'/api/payments?op=config'))).status,503);
assert.equal((await createPaymentHandler(store,{...env,RAZORPAY_MODE:'live',RAZORPAY_KEY_ID:'rzp_live_example',VERCEL_ENV:'preview'})(new Request(origin+'/api/payments?op=config'))).status,503);
assert.equal((await handler(req('start',{...info,consent:false}))).status,400);
assert.equal((await handler(req('start',{...info,patientCategory:'other'}))).status,400);
assert.equal((await handler(req('start',{...info,amount:1}))).status,400);
assert.equal((await handler(req('start',info,{origin:'https://evil.example'}))).status,403);
const [first,second]=await Promise.all([handler(req('start',info)),handler(req('start',info))]);
assert.deepEqual([first.status,second.status].sort(),[200,409]);assert.equal(created,1);
const start=await (first.status===200?first:second).json();assert.equal(start.amount,100000);assert.equal(start.orderId,'order_abc123');
assert.equal((await handler(req('start',info))).status,409);assert.equal(created,1);
assert.equal((await (await handler(req('status',{requestId:info.requestId}))).json()).appointmentStatus,'Awaiting payment');
assert.equal((await handler(req('cancel',{requestId:info.requestId,phone:'+91 1111111112'}))).status,404);
const resume={requestId:info.requestId,phone:info.phone};
const login=await sessionHandler(new Request(origin+'/api/admin-session',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({action:'login',key:env.ADMIN_ACCESS_KEY})}),env);
const cookie=login.headers.get('set-cookie').split(';')[0];
const schedule=()=>enquiries(new Request(origin+'/api/enquiries',{method:'POST',headers:{origin,'content-type':'application/json',cookie},body:JSON.stringify({action:'status',id:info.requestId,status:'Scheduled'})}));
assert.equal((await schedule()).status,409);
const cancelled=await handler(req('cancel',resume));assert.equal(cancelled.status,200);assert.equal((await cancelled.json()).retryAllowed,true);assert.equal(created,1);
history=[{...payment,status:'failed'}];
assert.equal((await handler(req('cancel',resume))).status,200);
assert.equal((await (await handler(req('status',{requestId:info.requestId}))).json()).paymentStatus,'Failed');
history=[{...payment,status:'authorized'}];
assert.equal((await handler(req('cancel',resume))).status,409);assert.equal(created,1);
history=[];

assert.equal((await handler(req('verify',{requestId:info.requestId,paymentId:'pay_valid',signature:'0'.repeat(64)}))).status,400);
const signature=createHmac('sha256',env.RAZORPAY_KEY_SECRET).update('order_abc123|pay_valid').digest('hex');
payment={...payment,amount:99999};assert.equal((await handler(req('verify',{requestId:info.requestId,paymentId:'pay_valid',signature}))).status,400);
payment={...payment,amount:100000,status:'authorized'};assert.equal((await handler(req('verify',{requestId:info.requestId,paymentId:'pay_valid',signature}))).status,202);
payment={...payment,status:'captured'};assert.equal((await handler(req('verify',{requestId:info.requestId,paymentId:'pay_valid',signature}))).status,200);
assert.equal((await (await handler(req('status',{requestId:info.requestId}))).json()).paymentStatus,'Paid');
assert.equal((await schedule()).status,200);
assert.equal((await (await handler(req('cancel',resume))).json()).paymentStatus,'Paid');assert.equal(created,1);
const payload=JSON.stringify({event:'payment.captured',payload:{payment:{entity:payment}}});
const whsig=createHmac('sha256',env.RAZORPAY_WEBHOOK_SECRET).update(payload).digest('hex');
const webhook=sig=>new Request(origin+'/api/payments?op=webhook',{method:'POST',headers:{'x-razorpay-signature':sig,'content-type':'application/json'},body:payload});
assert.equal((await handler(webhook('wrong'))).status,401);assert.equal((await handler(webhook(whsig))).status,200);assert.equal((await handler(webhook(whsig))).status,200);
assert.equal((await handler(req('start',{...info,requestId:randomUUID()}))).status,409);
const cancelStore=new Store(),ordersById=new Map();let n=0;const cancelGateway=()=>({orders:{create:async o=>{const order={id:'order_restart'+(++n),amount:o.amount,currency:o.currency,receipt:o.receipt,status:'created',amount_paid:0,amount_due:o.amount};ordersById.set(order.id,order);return order},fetch:async id=>ordersById.get(id),fetchPayments:async()=>({items:[]})}});
const cancelHandler=createPaymentHandler(cancelStore,env,cancelGateway,now),original={...info,requestId:randomUUID()};
const oldOrder=await (await cancelHandler(req('start',original))).json();
assert.equal((await cancelHandler(req('cancel',{requestId:original.requestId,phone:original.phone}))).status,200);
const fresh={...original,requestId:randomUUID()},newOrder=await (await cancelHandler(req('start',fresh))).json();
assert.notEqual(oldOrder.orderId,newOrder.orderId);assert.equal(n,2);
const late=JSON.stringify({event:'payment.captured',payload:{payment:{entity:{id:'pay_late',order_id:oldOrder.orderId,amount:100000,currency:'INR',status:'captured'}}}});
const lateSig=createHmac('sha256',env.RAZORPAY_WEBHOOK_SECRET).update(late).digest('hex');
assert.equal((await cancelHandler(new Request(origin+'/api/payments?op=webhook',{method:'POST',headers:{'x-razorpay-signature':lateSig},body:late}))).status,200);
assert.equal((await (await cancelHandler(req('status',{requestId:original.requestId}))).json()).paymentStatus,'Paid');
// A gateway order may be created even if the second private-blob write fails.
// Recover the original by receipt instead of creating another order blindly.
class LinkFailureStore extends Store {
 fail=true;
 async put(path,text,options){
  const data=JSON.parse(text);
  if(this.fail&&data.requests?.some(r=>r.payment?.orderId))throw Object.assign(Error('simulated storage failure'),{name:'BlobPreconditionFailedError'});
  return super.put(path,text,options);
 }
}
const recoveryStore=new LinkFailureStore(),recoveryOrders=new Map();let recoveryCreates=0;
const recoveryGateway=()=>({orders:{
 create:async o=>{const order={id:'order_recovery'+(++recoveryCreates),amount:o.amount,currency:o.currency,receipt:o.receipt,status:'created',amount_paid:0,amount_due:o.amount};recoveryOrders.set(order.id,order);return order},
 fetch:async id=>recoveryOrders.get(id),all:async ({receipt})=>({items:[...recoveryOrders.values()].filter(o=>o.receipt===receipt)}),fetchPayments:async()=>({items:[]})
 }});
const recoveryHandler=createPaymentHandler(recoveryStore,env,recoveryGateway,now),broken={...info,requestId:randomUUID()};
assert.equal((await recoveryHandler(req('start',broken))).status,503);
assert.equal(recoveryCreates,1);
assert.equal((await (await recoveryHandler(req('status',{requestId:broken.requestId}))).json()).paymentStatus,'Creating');
recoveryStore.fail=false;
const recovered=await recoveryHandler(req('cancel',{requestId:broken.requestId,phone:broken.phone}));
assert.equal(recovered.status,200);assert.equal((await recovered.json()).retryAllowed,true);assert.equal(recoveryCreates,1);
const restarted=await recoveryHandler(req('start',{...broken,requestId:randomUUID()}));
assert.equal(restarted.status,200);assert.equal(recoveryCreates,2);
const unauthorized=await enquiries(new Request(origin+'/api/enquiries'));assert.equal(unauthorized.status,401);
const freeAttempt=await enquiries(new Request(origin+'/api/enquiries',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({action:'submit'})}));assert.equal(freeAttempt.status,503);
// The browser may close immediately after payment; a webhook must still record it.
const webhookStore=new Store(),webhookHandler=createPaymentHandler(webhookStore,env,gateway,now),webhookInfo={...info,requestId:randomUUID(),phone:'+91 98765 43211',consultationType:'clinic',patientCategory:'nri'};
const nriStart=await webhookHandler(req('start',webhookInfo));assert.equal(nriStart.status,200);assert.equal((await nriStart.json()).amount,250000);
assert.equal((await webhookHandler(webhook(whsig))).status,400);
const nriPayload=JSON.stringify({event:'payment.captured',payload:{payment:{entity:{...payment,amount:250000}}}});
const nriSig=createHmac('sha256',env.RAZORPAY_WEBHOOK_SECRET).update(nriPayload).digest('hex');
assert.equal((await webhookHandler(new Request(origin+'/api/payments?op=webhook',{method:'POST',headers:{'x-razorpay-signature':nriSig},body:nriPayload}))).status,200);
assert.equal((await (await webhookHandler(req('status',{requestId:webhookInfo.requestId}))).json()).paymentStatus,'Paid');
const invalidPayload=JSON.stringify({event:'payment.captured',payload:{payment:{entity:{...payment,amount:1}}}});
const invalidSignature=createHmac('sha256',env.RAZORPAY_WEBHOOK_SECRET).update(invalidPayload).digest('hex');
assert.equal((await webhookHandler(new Request(origin+'/api/payments?op=webhook',{method:'POST',headers:{'x-razorpay-signature':invalidSignature},body:invalidPayload}))).status,400);
console.log('Payment checks passed: safe cancellation and fresh order, unpaid scheduling blocked, category fees, mode guard, origin, consent, concurrency, signature, capture, duplicates and webhook.');
