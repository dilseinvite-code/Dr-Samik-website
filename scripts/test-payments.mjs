import assert from 'node:assert/strict';
import {createHash,createHmac,randomUUID} from 'node:crypto';
import {createPaymentHandler} from '../deployment/payment-service.mjs';
import {createEnquiryHandler} from '../deployment/site-service.mjs';
class Store{
 constructor(){this.files=new Map()}
 async get(path){const v=this.files.get(path);return v?{statusCode:200,stream:new Response(v.text).body,blob:{etag:v.etag}}:null}
 async put(path,text,{allowOverwrite=false,ifMatch}){const old=this.files.get(path);if(old&&!allowOverwrite||ifMatch&&old?.etag!==ifMatch)throw Error('conflict');const etag=createHash('sha256').update(text).digest('hex');this.files.set(path,{text,etag});return {etag}}
}
const store=new Store(),env={ADMIN_ACCESS_KEY:'a'.repeat(64),BLOB_READ_WRITE_TOKEN:'test',RAZORPAY_MODE:'test',RAZORPAY_ENABLED:'true',RAZORPAY_KEY_ID:'rzp_test_example',RAZORPAY_KEY_SECRET:'key_secret_only_for_tests',RAZORPAY_WEBHOOK_SECRET:'webhook_only_for_tests'};
let created=0,payment={id:'pay_valid',order_id:'order_abc123',amount:100000,currency:'INR',status:'captured'};
const gateway=()=>({orders:{create:async o=>{created++;assert.ok([100000,250000].includes(o.amount));await new Promise(r=>setTimeout(r,10));return{id:'order_abc123',amount:o.amount,currency:o.currency}}},payments:{fetch:async()=>payment}});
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
assert.equal((await handler(req('start',info))).status,200);assert.equal(created,1);
assert.equal((await handler(req('verify',{requestId:info.requestId,paymentId:'pay_valid',signature:'0'.repeat(64)}))).status,400);
const signature=createHmac('sha256',env.RAZORPAY_KEY_SECRET).update('order_abc123|pay_valid').digest('hex');
payment={...payment,amount:99999};assert.equal((await handler(req('verify',{requestId:info.requestId,paymentId:'pay_valid',signature}))).status,400);
payment={...payment,amount:100000,status:'authorized'};assert.equal((await handler(req('verify',{requestId:info.requestId,paymentId:'pay_valid',signature}))).status,202);
payment={...payment,status:'captured'};assert.equal((await handler(req('verify',{requestId:info.requestId,paymentId:'pay_valid',signature}))).status,200);
assert.equal((await (await handler(req('status',{requestId:info.requestId}))).json()).paymentStatus,'Paid');
const payload=JSON.stringify({event:'payment.captured',payload:{payment:{entity:payment}}});
const whsig=createHmac('sha256',env.RAZORPAY_WEBHOOK_SECRET).update(payload).digest('hex');
const webhook=sig=>new Request(origin+'/api/payments?op=webhook',{method:'POST',headers:{'x-razorpay-signature':sig,'content-type':'application/json'},body:payload});
assert.equal((await handler(webhook('wrong'))).status,401);assert.equal((await handler(webhook(whsig))).status,200);assert.equal((await handler(webhook(whsig))).status,200);
assert.equal((await handler(req('start',{...info,requestId:randomUUID()}))).status,409);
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
console.log('Payment checks passed: category fees, mode guard, origin, consent, concurrency, signature, capture, duplicates and webhook.');
