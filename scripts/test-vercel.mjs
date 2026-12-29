import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import {sessionHandler, authenticated} from '../deployment/admin-session.mjs';
import {createMediaHandler} from '../deployment/media-service.mjs';
import {createContentHandler,createEnquiryHandler} from '../deployment/site-service.mjs';
class MockBlob {
 constructor(){this.files=new Map()}
 async get(path){const v=this.files.get(path);if(!v)return null;return {statusCode:200,stream:new Response(v.bytes).body,blob:{etag:v.etag,contentType:v.type}}}
 async list({prefix}){return {blobs:[...this.files.keys()].filter(k=>k.startsWith(prefix)).map(pathname=>({pathname})),hasMore:false}}
 async put(path,body,{contentType,allowOverwrite=false,ifMatch}){const prev=this.files.get(path);if(prev&&!allowOverwrite||ifMatch&&prev?.etag!==ifMatch)throw Error('conflict');const bytes=typeof body==='string'?Buffer.from(body):Buffer.from(body);const etag=createHash('sha256').update(bytes).digest('hex');this.files.set(path,{bytes,type:contentType,etag});return {pathname:path,etag}}
}
const env={ADMIN_ACCESS_KEY:'f'.repeat(64),BLOB_READ_WRITE_TOKEN:'mock-only'};
const store=new MockBlob(),media=createMediaHandler(store,env),origin='https://preview.example';
const request=(path,opts={})=>new Request(origin+path,opts);
const json=async(method,path,body,cookie,extra={})=>{const headers={...(body?{'Content-Type':'application/json'}:{}),...(cookie?{cookie}:{}),origin,'sec-fetch-site':'same-origin',...extra};return media(request(path,{method,headers,...(body?{body:JSON.stringify(body)}:{})}))};
assert.deepEqual(await (await createMediaHandler(store,{})(request('/api/media'))).json(),{uploads:[],placements:{},configured:false});
assert.equal((await sessionHandler(request('/api/admin-session'),env)).status,200);
const oidcEnv={ADMIN_ACCESS_KEY:env.ADMIN_ACCESS_KEY+'\n',BLOB_STORE_ID:'store_mock'};
const oidcHeader={'x-vercel-oidc-token':'mock-request-token'};
assert.deepEqual(await (await sessionHandler(request('/api/admin-session',{headers:oidcHeader}),oidcEnv)).json(),{authenticated:false,configured:true,configurationIssue:null,storageConfigured:true});
assert.equal((await (await sessionHandler(request('/api/admin-session'),{ADMIN_ACCESS_KEY:'invalid'})).json()).configurationIssue,'invalid-format');
assert.equal((await (await sessionHandler(request('/api/admin-session'),{})).json()).configurationIssue,'missing');
const oidcCalls=[];
const oidcStore={get:async(path,opts)=>{oidcCalls.push(opts);return null}};
assert.equal((await (await createMediaHandler(oidcStore,oidcEnv)(request('/api/media',{headers:oidcHeader}))).json()).configured,true);
assert.equal(oidcCalls.length,2);
assert.ok(oidcCalls.every(call=>call.oidcToken===oidcHeader["x-vercel-oidc-token"]));
assert.equal(oidcCalls[0].oidcToken,oidcHeader['x-vercel-oidc-token']);
assert.equal(oidcCalls[0].storeId,oidcEnv.BLOB_STORE_ID);
assert.equal((await (await createMediaHandler(oidcStore,oidcEnv)(request('/api/media'))).json()).configured,false);
const login=(key,src=origin)=>sessionHandler(request('/api/admin-session',{method:'POST',headers:{origin:src,'Content-Type':'application/json'},body:JSON.stringify({action:'login',key})}),env);
assert.equal((await login('bad')).status,401);
assert.equal((await login(env.ADMIN_ACCESS_KEY,'https://cross.example')).status,403);
const signed=await login(env.ADMIN_ACCESS_KEY);
assert.equal(signed.status,200);const set=signed.headers.get('set-cookie');assert.ok(set.includes('HttpOnly')&&set.includes('Secure')&&set.includes('SameSite=Strict'));
const cookie=set.split(';')[0];
assert.equal(authenticated(request('/api/media',{headers:{cookie}}),env),true);
assert.equal(authenticated(request('/api/media',{headers:{cookie:cookie+'bad'}}),env),false);
assert.equal(authenticated(request('/api/media',{headers:{'oai-authenticated-user-id':'forged'}}),env),false);
assert.equal((await json('POST','/api/media/placements',{placements:{'hero|0|photo':'doctor.webp'}})).status,401);
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aS2kAAAAASUVORK5CYII=','base64');
const form=()=>{const f=new FormData();f.append('file',new Blob([png],{type:'image/png'}),'test.png');f.append('name','Private test image');return f};
assert.equal((await media(request('/api/media?op=upload',{method:'POST',headers:{origin},body:form()}))).status,401);
const upload=await media(request('/api/media?op=upload',{method:'POST',headers:{origin,cookie},body:form()}));assert.equal(upload.status,201);
const {uploaded,uploads}=await upload.json();assert.equal(uploads[0].name,'Private test image');assert.ok(uploaded.startsWith('upload-'));
const publicBefore=await (await media(request('/api/media'))).json();assert.equal(publicBefore.uploads.length,0);
assert.equal((await media(request('/assets/'+uploaded))).status,404);
const pre=await media(request('/api/media?op=asset&file='+uploaded,{headers:{cookie}}));assert.equal(pre.status,200);assert.deepEqual(Buffer.from(await pre.arrayBuffer()),png);
assert.equal((await json('POST','/api/media?op=placements',{placements:{invalid:uploaded}},cookie)).status,400);
assert.equal((await json('POST','/api/media?op=placements',{placements:{'hero|0|photo':'upload-00000000-0000-0000-0000-000000000000.png'}},cookie)).status,404);
assert.equal((await json('POST','/api/media?op=placements',{placements:{'hero|0|photo':uploaded}},cookie,{origin:'https://bad.example'})).status,401);
assert.equal((await json('POST','/api/media?op=placements',{placements:{'hero|0|photo':uploaded}},cookie)).status,200);
const state=await (await media(request('/api/media'))).json();assert.equal(state.placements['hero|0|photo'],uploaded);assert.equal(state.uploads[0].name,'Published image');
const publicImg=await media(request('/assets/'+uploaded));assert.equal(publicImg.status,200);assert.deepEqual(Buffer.from(await publicImg.arrayBuffer()),png);
const [a,b]=await Promise.all([json('POST','/api/media?op=placements',{placements:{'hero|0|photo':'editorial-face-assessment.webp'}},cookie),json('POST','/api/media?op=placements',{placements:{'section|logo':'ss-aesthetics-logo.svg'}},cookie)]);assert.equal(a.status,200);assert.equal(b.status,200);
const latest=await (await createMediaHandler(store,env)(request('/api/media'))).json();assert.equal(latest.placements['hero|0|photo'],'editorial-face-assessment.webp');assert.equal(latest.placements['section|logo'],'ss-aesthetics-logo.svg');
assert.equal((await media(request('/assets/'+uploaded))).status,404);
const logout=await sessionHandler(request('/api/admin-session',{method:'POST',headers:{origin,cookie,'Content-Type':'application/json'},body:JSON.stringify({action:'logout'})}),env);assert.ok(logout.headers.get('set-cookie').includes('Max-Age=0'));
const html=await readFile('vercel-public/index.html','utf8');assert.ok(html.includes('bookingDialog')&&html.includes('admin.js'));

// Launch readiness: site-wide persistent content, private consultation inbox and bounded input.
const content=createContentHandler(store,env),enquiries=createEnquiryHandler(store,env,()=>Date.parse('2026-12-01T12:00:00Z'));
const post=(handler,path,data,adminCookie=null,moreHeaders={})=>handler(request(path,{method:'POST',headers:{origin,'sec-fetch-site':'same-origin','Content-Type':'application/json',...(adminCookie?{cookie:adminCookie}:{}),...moreHeaders},body:JSON.stringify(data)}));
const body=async r=>await r.json();
assert.deepEqual(await body(await content(request('/api/content'))),{configured:true,content:{}});
assert.equal((await post(content,'/api/content',{action:'save',patch:{title:'New title'}})).status,401);
assert.equal((await post(content,'/api/content',{action:'save',patch:{title:'New title'}},cookie,{origin:'https://other.example'})).status,401);
assert.equal((await post(content,'/api/content',{action:'save',patch:{title:'New title',profile:{phone:'invalid'}}},cookie)).status,400);
assert.equal((await post(content,'/api/content',{action:'save',patch:{profile:{phone:'9877858039'}}},cookie)).status,400);
assert.equal((await post(content,'/api/content',{action:'save',patch:{edits:{bogus:{title:'Bad'}}}},cookie)).status,400);
assert.equal((await post(content,'/api/content',JSON.parse('{"action":"save","patch":{"__proto__":{"bad":true}}}'),cookie)).status,400);
const edits={title:'Editorial headline',copy:'Consultation-led care',feature:2,interval:12,profile:{role:'Test designation'},edits:{rhinoplasty:{title:'Rhinoplasty test',description:'Updated text'}},faqs:[{q:'Test question?',a:'Test answer.'}],popupEnabled:true,popupDelay:3};
assert.equal((await post(content,'/api/content',{action:'save',patch:edits},cookie)).status,200);
const [c1,c2]=await Promise.all([post(content,'/api/content',{action:'save',patch:{profile:{clinic:'Test location'}}},cookie),post(content,'/api/content',{action:'save',patch:{edits:{liposuction:{subtitle:'Test subtitle'}}}},cookie)]);
assert.equal(c1.status,200);assert.equal(c2.status,200);
const saved=(await body(await createContentHandler(store,env)(request('/api/content')))).content;
assert.equal(saved.title,edits.title);assert.equal(saved.profile.role,'Test designation');assert.equal(saved.profile.clinic,'Test location');assert.equal(saved.edits.rhinoplasty.title,'Rhinoplasty test');assert.equal(saved.edits.liposuction.subtitle,'Test subtitle');
assert.equal((await post(content,'/api/content',{action:'reset'},cookie)).status,200);
assert.deepEqual((await body(await content(request('/api/content')))).content,{});
assert.equal((await enquiries(request('/api/enquiries'))).status,401);
assert.equal((await enquiries(request('/api/enquiries',{headers:{'oai-authenticated-user-id':'forged'}}))).status,401);
const callback={action:'submit',name:'QA test only',phone:'+1 202 555 0145',age:32,preferredDate:'2026-12-05',concern:'Procedure consultation',consent:true,website:''};
assert.equal((await post(content,'/api/content',{action:'save',patch:{acceptRequests:false}},cookie)).status,200);
assert.equal((await post(enquiries,'/api/enquiries',callback)).status,503);
assert.equal((await post(content,'/api/content',{action:'save',patch:{acceptRequests:true}},cookie)).status,200);
assert.equal((await post(enquiries,'/api/enquiries',{...callback,consent:false})).status,400);
assert.equal((await post(enquiries,'/api/enquiries',{...callback,concern:' '})).status,400);
assert.equal((await post(enquiries,'/api/enquiries',{...callback,concern:'x'.repeat(201)})).status,400);
assert.equal((await post(enquiries,'/api/enquiries',{...callback,age:-1})).status,400);
assert.equal((await post(enquiries,'/api/enquiries',{...callback,preferredDate:'2026-12-00'})).status,400);
assert.equal((await post(enquiries,'/api/enquiries',{...callback,preferredDate:'2026-11-30'})).status,400);
assert.equal((await post(enquiries,'/api/enquiries',{...callback,medicalRecord:'not collected'})).status,400);
assert.equal((await post(enquiries,'/api/enquiries',callback,null,{origin:'https://evil.example'})).status,403);
assert.equal((await post(enquiries,'/api/enquiries',{...callback,website:'bot'})).status,202);
assert.equal((await body(await enquiries(request('/api/enquiries',{headers:{cookie}})))).requests.length,0);
const accepted=await post(enquiries,'/api/enquiries',callback);
assert.equal(accepted.status,202);assert.equal((await body(accepted)).accepted,true);
assert.equal((await post(enquiries,'/api/enquiries',callback)).status,202);
const rows=(await body(await enquiries(request('/api/enquiries',{headers:{cookie}})))).requests;
assert.equal(rows.length,1);assert.equal(rows[0].name,'QA test only');assert.equal(rows[0].status,'New');assert.ok(rows[0].consentAt);assert.equal(rows[0].age,32);assert.equal(rows[0].preferredDate,'2026-12-05');assert.equal(rows[0].concern,'Procedure consultation');
const id=rows[0].id;
assert.equal((await post(enquiries,'/api/enquiries',{action:'status',id,status:'Contacted'})).status,401);
assert.equal((await post(enquiries,'/api/enquiries',{action:'status',id,status:'Contacted'},cookie)).status,200);
assert.equal((await body(await createEnquiryHandler(store,env)(request('/api/enquiries',{headers:{cookie}})))).requests[0].status,'Contacted');
assert.equal((await post(enquiries,'/api/enquiries',{action:'delete',id},cookie)).status,200);
assert.equal((await body(await enquiries(request('/api/enquiries',{headers:{cookie}})))).requests.length,0);
for(let n=0;n<8;n++)assert.equal((await post(enquiries,'/api/enquiries',{...callback,phone:'+1 202 555 01'+String(10+n)},null,{'x-vercel-forwarded-for':'192.0.2.10'})).status,202);
assert.equal((await post(enquiries,'/api/enquiries',{...callback,phone:'+1 202 555 0199'},null,{'x-vercel-forwarded-for':'192.0.2.10'})).status,429);
assert.equal((await enquiries(request('/api/enquiries'))).status,401);
const detailHtml=await readFile('vercel-public/procedures/rhinoplasty.html','utf8');
assert.ok(detailHtml.includes('<h1>Rhinoplasty</h1>')&&detailHtml.includes('rel="canonical"')&&detailHtml.includes('og:title'));
// Verify every crawlable URL matches the canonical, metadata and structured data.
const sitemapXml=await readFile('vercel-public/sitemap.xml','utf8');
const seoUrls=[...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
assert.equal(seoUrls.length,39);
const canonicalOrigin=new URL(seoUrls[0]).origin;
const expectedRobots=process.env.PUBLIC_INDEXING_ENABLED==='true'?'index,follow':'noindex,nofollow';
const seoTitles=new Set(),seoDescriptions=new Set();
for(const url of seoUrls){
 const pathname=new URL(url).pathname,filename=pathname==='/'?'index.html':pathname.slice(1)+'.html';
 const page=await readFile('vercel-public/'+filename,'utf8');
 assert.ok(page.includes('<link rel="canonical" href="'+url+'">'));
 assert.ok(page.includes('content="'+expectedRobots+'" data-public-robots="'+expectedRobots+'"'));
 assert.ok(page.includes('<meta property="og:url" content="'+url+'">'));
 const title=page.match(/<title>([^<]+)<\/title>/)[1],description=page.match(/<meta name="description" content="([^"]+)"/)[1];
 assert.ok(!seoTitles.has(title)&&!seoDescriptions.has(description));
 seoTitles.add(title);seoDescriptions.add(description);
 const graph=JSON.parse(page.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph'];
 assert.ok(graph.some(n=>n['@type']==='Physician'&&n.url===canonicalOrigin+'/'));
 assert.ok(graph.some(n=>n['@type']==='WebPage'&&n.url===url));
 if(pathname!=='/'){
  assert.ok(graph.some(n=>n['@type']==='BreadcrumbList'&&n.itemListElement[1].item===url));
  const visibleDetail=page.split('<main id="detailView">')[1].split('</main>')[0];
  assert.ok(visibleDetail.includes('consultation-guide-title')&&visibleDetail.includes('Questions to discuss with your surgeon')&&visibleDetail.includes('Cost and consultation'));
  assert.equal((visibleDetail.match(/<li>/g)||[]).length,3);
  const related=[...visibleDetail.matchAll(/href="(\/procedures\/[a-z-]+)"/g)].map(m=>m[1]);
  assert.ok(related.length>=2&&related.every(path=>path!==pathname&&seoUrls.includes(canonicalOrigin+path)));
 }
}
assert.ok((await readFile('vercel-public/robots.txt','utf8')).includes('Sitemap: '+canonicalOrigin+'/sitemap.xml'));
console.log('Passed all 39 canonical URLs, unique metadata, robots policy, and structured data.');

for(const id of ['bookingConsent','bookingAge','bookingConcern','bookingDate'])assert.ok(html.includes(id)&&detailHtml.includes(id));
// The floating public chat is independent of the booking form and survives static detail builds.
for(const page of [html,detailHtml]){
 const chat=page.match(/<a id="floatingWhatsApp"[^>]*>[\s\S]*?<\/a>/)?.[0];
 assert.ok(chat,'Floating chat missing');
 assert.match(chat,/href="https:\/\/wa\.me\/919877858039"/);
 assert.match(chat,/data-clinic-whatsapp/);
 assert.match(chat,/target="_blank" rel="noopener noreferrer"/);
 assert.match(chat,/aria-label="Chat on WhatsApp[^"]*"/);
 assert.ok(page.indexOf(chat)<page.indexOf('<dialog id="bookingDialog"'));
 assert.ok(!chat.includes('data-book'));
}
// Both independent consultation actions are present and the direct chat does not submit form data.
for(const page of [html,detailHtml]){
 assert.match(page,/<button id="bookingSubmit"[^>]*type="submit">Book Appointment<\/button>/);
 assert.match(page,/<a id="bookingChat"[^>]*href="https:\/\/wa\.me\/919877858039"[^>]*data-clinic-whatsapp[^>]*target="_blank"[^>]*>.*Chat on WhatsApp<\/a>/);
}
const app=await readFile('site/app.js','utf8');
// Phone viewport changes (including keyboard opening) must resize the booking
// without altering the payment flow or allowing inputs to autofocus on open.
for(const page of [html,detailHtml])assert.match(page,/<div class="booking-heading">[\s\S]*?booking-close[\s\S]*?bookingTitle[\s\S]*?<form id="bookingForm"/);
const viewportVars=new Map(),mobileFocus=[];
const viewportCtx={dialog:{open:false,scrollTop:90,showModal(){this.open=true},style:{setProperty:(k,v)=>viewportVars.set(k,v),removeProperty:k=>viewportVars.delete(k)},querySelector:()=>({focus:opts=>mobileFocus.push(opts)})},window:{matchMedia:()=>({matches:true,addEventListener(){}}),visualViewport:{height:740,offsetTop:0,addEventListener(){}},addEventListener(){}}};
runInNewContext(app.slice(app.indexOf('const bookingCompactViewport='),app.indexOf('function openBooking('))+'showBookingDialog(true)',viewportCtx);
assert.equal(viewportCtx.dialog.scrollTop,0);
assert.equal(viewportVars.get('--booking-viewport-height'),'740px');
assert.equal(mobileFocus[0].preventScroll,true);
viewportCtx.window.visualViewport.height=420;viewportCtx.window.visualViewport.offsetTop=65;
runInNewContext('syncBookingViewport()',viewportCtx);
assert.equal(viewportVars.get('--booking-viewport-height'),'420px');
assert.equal(viewportVars.get('--booking-viewport-top'),'65px');
viewportCtx.dialog.open=false;
runInNewContext('syncBookingViewport()',viewportCtx);
assert.equal(viewportVars.size,0);
const bookingCode=app.slice(app.indexOf('function syncBookingMode(){'),app.indexOf('function resetBooking(){'))+
 app.slice(app.indexOf('bookingForm.onsubmit=async e=>{'),app.indexOf("async function submitPaidBooking("));
const opened=[],posted=[],elements=Object.fromEntries(['#bookingConsent','#bookingSubmit','#bookingIntro','#bookingConsentText','#bookingDataNote','#bookingWebsite','#bookingAge','#bookingDate','#bookingConcern'].map(id=>[id,{}]));
elements['#bookingConsent'].checked=true;elements['#bookingWebsite'].value='';elements['#bookingAge'].value='32';elements['#bookingDate'].value='2026-12-05';elements['#bookingConcern'].value='Procedure consultation';
const mockBookingForm={reportValidity:()=>true,reset:()=>{}};
const ctx={bookingCompactViewport:{matches:false},settings:{acceptRequests:false,profile:{phone:'+91 98778 58039'}},bookingMode:false,bookingBusy:false,paymentReady:false,paymentConfigError:false,paymentConfigPromise:Promise.resolve(),$:id=>elements[id],bookingName:{value:'Test visitor'},bookingPhone:{value:'+1 202 555 0145'},bookingForm:mockBookingForm,bookingMessage:{classList:{add(){},remove(){}}},window:{open:(url)=>opened.push(url)},mediaRequest:async(url,options)=>{posted.push([url,JSON.parse(options.body)]);return{message:'Request received'}}};
runInNewContext(bookingCode+'syncBookingMode()',ctx);
assert.equal(elements['#bookingSubmit'].textContent,'Book Appointment');
await mockBookingForm.onsubmit({preventDefault(){}});
assert.equal(opened.length,0);assert.equal(elements['#bookingSubmit'].disabled,true);
assert.equal(posted.length,0);
ctx.settings.acceptRequests=true;runInNewContext('syncBookingMode()',ctx);
await mockBookingForm.onsubmit({preventDefault(){}});
assert.equal(opened.length,0);assert.equal(posted.length,1);assert.equal(posted[0][0],'/api/enquiries');assert.equal(posted[0][1].consent,true);assert.equal(posted[0][1].age,32);assert.equal(posted[0][1].preferredDate,'2026-12-05');assert.equal(posted[0][1].concern,'Procedure consultation');assert.equal(elements['#bookingSubmit'].textContent,'Book Appointment');
// Verify absent activation setting accepts requests, optional fields and persists across handler instances.
const freshStore=new MockBlob();const freshEnquiries=createEnquiryHandler(freshStore,env,()=>Date.parse('2026-12-01T12:00:00Z'));
assert.equal((await post(freshEnquiries,'/api/enquiries',{...callback,age:null,preferredDate:null})).status,202);
const freshRows=(await body(await freshEnquiries(request('/api/enquiries',{headers:{cookie}})))).requests;assert.equal(freshRows[0].age,null);assert.equal(freshRows[0].preferredDate,null);
// Verify the administrator details renderer receives and escapes all saved fields.
const adminCode=await readFile('site/admin.js','utf8');
const adminFields=Object.fromEntries(['#adAppointmentTable','#adAppointmentSearch','#adAppointmentFilter','#adEnquiryDetail','#adCloseDetail','#adSaveStatus','#adDeleteRequest'].map(id=>[id,{}]));
adminFields['#adEnquiryDetail'].scrollIntoView=()=>{};
const safeEscape=value=>String(value??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const adminContext={activeAdminPage:'pending-payments',paidAppointments:()=>[],unpaidAppointments:()=>adminContext.appointmentRows,appointmentRows:[{...rows[0],concern:'A brief <example>'}],selectedEnquiryId:rows[0].id,$:id=>adminFields[id],esc:safeEscape,appointmentDate:()=> '1 Dec 2026',preferredAppointmentDate:value=>value||'Not specified',allStatuses:['New'],adSelect:()=>'',adLink:()=>'',adButton:()=>''};
runInNewContext(adminCode.slice(adminCode.indexOf('function bindAppointments(){'),adminCode.indexOf('function homepageMarkup(){'))+'bindAppointments()',adminContext);
const adminDetail=adminFields['#adEnquiryDetail'].innerHTML;
for(const field of ['Patient age','32','2026-12-05','A brief &lt;example&gt;','+1 202 555 0145'])assert.ok(adminDetail.includes(field));
console.log('Passed separate appointment request and direct WhatsApp chat controls in both booking modes.');
// Mobile contract: both published page types use a responsive viewport,
// the touch navigation is dismissible, and the private inbox keeps labels.
assert.match(html,/name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"/);
assert.match(html,/aria-controls="mainNavigation"/);
assert.match(html,/id="mainNavigation"/);
assert.match(adminCode,/aria-controls="adminNavigation"/);
assert.match(adminCode,/class="ad-menu-scrim"/);
const mobileTableContext={appointmentState:'ready',esc:safeEscape,appointmentDate:()=> 'Today',preferredAppointmentDate:()=> 'Tomorrow',statusTag:s=>'<span>'+safeEscape(s)+'</span>'};
const mobileTableCode=adminCode.slice(adminCode.indexOf('function appointmentTable('),adminCode.indexOf('function overviewMarkup('));
const mobileRow={id:'test',name:'Sample Patient',phone:'+910000000000',createdAt:0,preferredDate:'2026-12-02',status:'New'};
const mobileTable=runInNewContext(mobileTableCode+'appointmentTable(rows)',{...mobileTableContext,rows:[mobileRow]});
for(const label of ['Patient name','Received','Preferred date','Status','Action'])assert.ok(mobileTable.includes('data-label="'+label+'"'));
assert.match(mobileTable,/data-enquiry-id="test"/);
const navCode=app.slice(app.indexOf('function setMobileMenu('),app.indexOf("$('.menu-toggle').onclick="));
const navState={open:false,attributes:{}};
runInNewContext(navCode+'setMobileMenu(true);setMobileMenu(false)',{$:selector=>selector==='.nav'?{classList:{toggle:(_k,on)=>{navState.open=on}}}:{setAttribute:(k,v)=>{navState.attributes[k]=v}}});
assert.equal(navState.open,false);assert.equal(navState.attributes['aria-expanded'],'false');assert.equal(navState.attributes['aria-label'],'Open menu');
const tabCode=app.slice(app.indexOf('function revealSelectedTab()'),app.indexOf('function renderDetail('));
let tabScroll;
runInNewContext(tabCode+'revealSelectedTab()',{$:()=>({querySelector:()=>({offsetLeft:420,offsetWidth:120}),scrollWidth:660,clientWidth:320,scrollTo:o=>{tabScroll=o}}),motionAllowed:()=>false});
assert.equal(tabScroll.left,320);assert.equal(tabScroll.behavior,'instant');
const style=await readFile('site/style.css','utf8'),adminStyle=await readFile('site/admin.css','utf8');
for(const fragment of ['viewport','safe-area-inset-bottom','scroll-snap-type:x mandatory','grid-auto-columns:81%','--mobile-header-h','font-size:16px'])assert.ok((html+style).includes(fragment));
assert.ok(adminStyle.includes('.ad-table td[data-label]::before'));
assert.match(style,/\.floating-whatsapp\s*\{[^}]*position:fixed/);
assert.match(style,/body\.admin-mode \.floating-whatsapp,body:has\(dialog\[open\]\) \.floating-whatsapp\{display:none\}/);
assert.match(style,/@media\(max-width:900px\)\{\s*\.floating-whatsapp\{display:none\}\s*\}/);
assert.match(style,/\.mobile-actions\{display:grid;position:fixed;/);
assert.match(html,/<div class="mobile-actions"><button data-book>Book consultation<\/button><a[^>]*data-clinic-whatsapp[^>]*>WhatsApp<\/a><\/div>/);
assert.ok(app.includes("'[data-clinic-whatsapp]'"));
console.log('Passed desktop floating WhatsApp, single mobile WhatsApp action, public routes and modal/admin exclusion.');

// The consultation location follows the FAQ and uses the exact supplied pin.
// Keep the map lazy, navigation accessible, and the CSP scoped to Google Maps.
const locationMarkup=html.match(/<section id="location"[\s\S]*?<\/section>/)?.[0];
assert.ok(locationMarkup);
assert.ok(html.indexOf('id="faqs"')<html.indexOf('id="location"')&&html.indexOf('id="location"')<html.indexOf('id="contact"'));
assert.match(locationMarkup,/Phase 9, Sector 63, S\.A\.S\. Nagar/);
const mapSrc=locationMarkup.match(/<iframe[^>]+src="([^"]+)"/)?.[1].replaceAll('&amp;','&');
const mapUrl=new URL(mapSrc);
assert.equal(mapUrl.origin,'https://www.google.com');
assert.equal(mapUrl.searchParams.get('q'),'30.6921605,76.7331561');
assert.equal(mapUrl.searchParams.get('output'),'embed');
assert.match(locationMarkup,/<iframe[^>]+title="[^"]+"[^>]+loading="lazy"/);
const directionsUrl=new URL(locationMarkup.match(/href="(https:\/\/www\.google\.com\/maps\/dir\/[^"]+)"/)[1].replaceAll('&amp;','&'));
assert.equal(directionsUrl.searchParams.get('api'),'1');
assert.equal(directionsUrl.searchParams.get('destination'),'30.6921605,76.7331561');
assert.match(locationMarkup,/0x390fed000e863061:0x33320bf38bbffffd/);
assert.match(locationMarkup,/data-clinic-call/);
assert.match(locationMarkup,/data-book>Book consultation<\/button>/);
assert.match(style,/\.location-layout\{grid-template-columns:minmax\(0,1fr\);gap:16px\}/);
const vercelConfig=JSON.parse(await readFile('vercel.json','utf8'));
const csp=vercelConfig.headers[0].headers.find(h=>h.key==='Content-Security-Policy').value;
assert.ok(csp.includes('frame-src https://www.google.com https://maps.google.com https://api.razorpay.com https://checkout.razorpay.com;'));
assert.ok(csp.includes("frame-ancestors 'none';"));
assert.ok(html.includes('The embedded location map is supplied by Google Maps'));
const builtHome=await readFile('vercel-public/index.html','utf8');
assert.ok(builtHome.includes(locationMarkup));
console.log('Passed hospital location placement, exact Google Maps pin and directions, booking action, mobile layout and map security policy.');


// The procedure-edit title and arrow controls occupy separate grid areas on
// small screens. Retain the space at the hidden break so words never merge.
assert.match(html,/Surgery,<br><em>thoughtfully<br> considered\.<\/em>/);
assert.match(style,/grid-template-areas:"label controls" "title title"/);
assert.match(style,/\.curated-heading h2\{\s*grid-area:title;width:100%;max-width:none;min-width:0;/);
assert.match(style,/\.curated-heading h2>br\{display:inline\}/);
assert.match(style,/\.curated-heading h2 em br\{display:none\}/);
console.log('Passed phone navigation, mobile booking viewport, swipeable procedure layout, detail-tab scrolling and private-inbox card labels.');

// Bidirectional scroll animation resets only offscreen, and replays on re-entry.
const scrollMotionCode=app.slice(app.indexOf('function updateRevealNode('),app.indexOf('function updateScrollReveals('));
function scrollRevealTest(){
 const classes=new Set(),values=new Map();
 const node={
  matches:q=>q==='.journey-visual,.doctor-portrait',
  classList:{contains:k=>classes.has(k),add:k=>classes.add(k),remove:k=>classes.delete(k)},
  style:{setProperty:(k,v)=>values.set(k,v),getPropertyValue:k=>values.get(k)||''}
 };
 const c={node,window:{innerWidth:1200},rect:null,height:800,first:false};
 runInNewContext(scrollMotionCode,c);
 const step=(top,bottom,first=false)=>{
  c.rect={top,bottom,height:bottom-top};c.first=first;
  runInNewContext('updateRevealNode(node,rect,height,first)',c);
 };
 step(900,1200,true);
 assert.ok(classes.has('ready')&&!classes.has('visible'));
 assert.equal(values.get('--reveal-shift'),'30px');
 const offsetBefore=Number.parseFloat(values.get('--scroll-photo-offset'));
 step(700,1000);assert.ok(classes.has('visible'));
 step(400,700);const offsetMiddle=Number.parseFloat(values.get('--scroll-photo-offset'));assert.ok(offsetMiddle>offsetBefore);
 step(-310,-10);assert.ok(classes.has('visible'),'Do not reset around the viewport edge');
 step(-350,-50);assert.ok(!classes.has('visible'));assert.equal(values.get('--reveal-shift'),'-30px');
 step(-280,20);assert.ok(classes.has('visible'),'Re-enter from above');
 step(400,700);assert.equal(Number.parseFloat(values.get('--scroll-photo-offset')),offsetMiddle);
 step(900,1200);assert.ok(!classes.has('visible'));assert.equal(values.get('--reveal-shift'),'30px');
 step(700,1000);assert.ok(classes.has('visible'),'Can repeat when scrolling down');
}
scrollRevealTest();
assert.match(style,/translateY\(var\(--reveal-shift,30px\)\)/);
assert.ok(style.includes('editorialScrollTitle')&&style.includes('--scroll-photo-offset'));
assert.ok(app.includes('requestAnimationFrame(()=>{scrollRevealFrame=0;updateScrollReveals()})'));
assert.ok(app.includes("if(siteReady&&routeView==='home')initializeReveals()"));
assert.ok(app.includes("if(routeView==='admin')return;"));
assert.ok(app.includes('if(!motionAllowed()||routeView==='));
const planning=await readFile('site/assets/clinical-planning.webp');
assert.equal(planning.subarray(0,4).toString(),'RIFF');
assert.equal(planning.subarray(8,12).toString(),'WEBP');
assert.ok(planning.equals(await readFile('vercel-public/assets/clinical-planning.webp')));
console.log('Passed repeated directional scroll reveals, reversible image parallax, and optimized planning photo.');
// The refreshed illustration library stays lightweight and is included in the production build.
const refreshedVisuals=[
 'editorial-face-assessment.webp','editorial-body-assessment.webp','editorial-reconstructive-assessment.webp','editorial-hair-assessment.webp',
 'clinical-theatre.webp','clinical-rhinoplasty.webp','clinical-liposuction.webp','clinical-abdominoplasty.webp','clinical-face-neck-lift.webp',
 'clinical-scar-revision.webp','clinical-burn-reconstruction.webp','clinical-eyelid-surgery.webp','clinical-fat-grafting.webp','clinical-microsurgery.webp',
 'clinical-fue.webp','clinical-skin-assessment.webp','clinical-consultation.webp','clinical-follow-up.webp'
];
let visualBytes=0;
for(const name of refreshedVisuals){
 const asset=await readFile('site/assets/'+name);
 assert.equal(asset.subarray(0,4).toString(),'RIFF');
 assert.equal(asset.subarray(8,12).toString(),'WEBP');
 assert.ok(asset.length<160_000,name+' exceeds its image budget');
 assert.ok(asset.equals(await readFile('vercel-public/assets/'+name)));
 assert.ok((html+app+adminCode).includes(name),name+' is not referenced');
 visualBytes+=asset.length;
}
assert.ok(visualBytes<1_800_000);
assert.match(html,/Procedure illustrations do not depict actual patients or outcomes/);
console.log('Passed all 18 refreshed editorial assets, built-in image references, visual size budget and illustration disclosure.');


// Refresh regression: a slow content or media response must not paint intermediate UI.
assert.match(html,/<script src="\.\/boot\.js"><\/script>/);
assert.ok(html.includes('id="startupScreen"'));
assert.ok(!app.includes('ss-booking-presented'));
// The early boot hook disables browser scroll restoration on reload, removes
// only homepage section fragments, and leaves fresh deep links/routes alone.
const bootCode=await readFile('site/boot.js','utf8');
function bootTest(type,hash,pathname='/',legacy=false){
 const calls=[],location={hash,pathname,search:'?source=site'};
 const history={state:{},scrollRestoration:'auto',replaceState:(_state,_title,url)=>calls.push(['replace',url])};
 const c={location,history,performance:{getEntriesByType:()=>legacy?[]:[{type}],navigation:{type:legacy?1:0}},document:{documentElement:{setAttribute:()=>{}}},window:{scrollTo:o=>calls.push(['scroll',o.top,o.left,o.behavior])},setTimeout:()=>1};
 runInNewContext(bootCode,c);
 const isReload=type==='reload'||legacy;
 assert.equal(history.scrollRestoration,isReload?'manual':'auto');
 if(isReload){
  const strip=/^#(?:home|procedures|journey|about|faqs|contact)$/.test(hash);
  assert.deepEqual(calls,strip?[['replace',pathname+'?source=site'],['scroll',0,0,'instant']]:[['scroll',0,0,'instant']]);
 }else assert.deepEqual(calls,[]);
}
bootTest('reload','#procedures');bootTest('reload','');bootTest('reload','#admin/appointments');bootTest('reload','','/procedures/rhinoplasty');bootTest('navigate','#journey');bootTest('back_forward','#about');bootTest('navigate','#faqs','/',true);
assert.match(app,/popupDelay:4/);
const startupCode=app.slice(app.indexOf('async function initializeSite(){'),app.indexOf('\ninitializeSite();'));
function deferred(){let resolve;const promise=new Promise(r=>{resolve=r});return {promise,resolve};}
async function startupTest(tag,reloading=false){
 const content=deferred(),media=deferred(),session=deferred(),inbox=deferred(),paints=[];
 const c={currentRouteTag:()=>tag,reloadToTop:reloading,window:{scrollTo:options=>{assert.equal(options.top,0);assert.equal(options.behavior,'instant');paints.push('top')}},performance:{now:()=>1234},publicEnteredAt:0,AbortController,setTimeout:()=>1,clearTimeout:()=>{},document:{documentElement:{removeAttribute:()=>paints.push('reveal')}},settings:{feature:2},activeSlide:0,adminPageBuilders:{overview:true,appointments:true},adminSession:null,activeAdminPage:'overview',siteReady:false,loadPublishedContent:opts=>{assert.equal(opts.render,false);return content.promise},loadSiteMedia:opts=>{assert.equal(opts.render,false);return media.promise},loadAdminSession:async opts=>{assert.equal(opts.render,false);await session.promise;c.adminSession={authenticated:true}},loadAppointments:opts=>{assert.equal(opts.render,false);return inbox.promise},setHeading:()=>paints.push('heading'),renderFAQs:()=>paints.push('faqs'),applyProfile:()=>paints.push('profile'),syncBookingMode:()=>paints.push('booking'),applySharedImages:opts=>{assert.equal(opts.animate,false);paints.push('media')},route:opts=>{assert.equal(opts.initial,true);paints.push('route')},initializeReveals:()=>{},startEditorialMotion:()=>paints.push('motion'),startTimer:()=>{},scheduleBookingPopup:()=>paints.push('popup')};
 const pending=runInNewContext(startupCode+'initializeSite()',c);
 content.resolve();await Promise.resolve();assert.equal(paints.length,0);
 media.resolve();await Promise.resolve();
 if(tag.startsWith('admin')){session.resolve();await Promise.resolve();assert.equal(paints.length,0);inbox.resolve();}
 await pending;
 assert.deepEqual(paints,['heading','faqs','profile','booking','media','route','reveal',...(reloading?['top']:[]),'motion','popup']);
 assert.equal(c.publicEnteredAt,1234);
 assert.equal(c.siteReady,true);
}
await startupTest('home');await startupTest('home',true);await startupTest('admin/appointments',true);
// Exclusive hero scenes: a new slide immediately hides and pauses the old media;
 // rapid clicks and reduced-motion mode never leave stale layers behind.
const heroLayerCode=app.slice(app.indexOf('function updateHeroLayers('),app.indexOf('// Keep the previously decoded photo'));
function motionLayerTest(){
 const layers=Array.from({length:4},(_,i)=>{
  const classes=new Set(i===0?['chosen']:[]);
  return {classes,classList:{add:k=>classes.add(k),remove:(...ks)=>ks.forEach(k=>classes.delete(k)),toggle:(k,on)=>on?classes.add(k):classes.delete(k)},style:{setProperty:()=>{}}};
 });
 let cleanup=null,allowed=true;
 const c={siteReady:true,motionAllowed:()=>allowed,heroMotionTimer:null,$$:()=>layers,settings:{heroImages:{}},features:layers.map((_,i)=>({photo:'image-'+i})),placement:(_k,_local,fallback)=>fallback,clearTimeout:()=>{cleanup=null},setTimeout:fn=>{cleanup=fn;return 1},restartAnimation:(el,k)=>el.classList.add(k)};
 const run=(next,previous,animate=true)=>runInNewContext(heroLayerCode+'updateHeroLayers('+next+','+previous+','+animate+');',c);
 run(1,0);
 assert(!layers[0].classes.has('chosen'));assert(layers[1].classes.has('chosen'));assert(layers[1].classes.has('scene-enter'));
 run(3,1);
 assert(!layers[0].classes.has('scene-enter'));assert(!layers[1].classes.has('chosen'));assert(!layers[1].classes.has('scene-enter'));assert(layers[3].classes.has('scene-enter'));
 cleanup();assert.equal(layers.filter(l=>l.classes.has('chosen')).length,1);assert(layers.every(l=>!l.classes.has('motion-outgoing')&&!l.classes.has('motion-incoming')&&!l.classes.has('scene-enter')));
 allowed=false;run(0,3);assert(layers[0].classes.has('chosen'));assert.equal(cleanup,null);
}
motionLayerTest();
console.log('Passed exclusive hero transitions, rapid selection and reduced-motion behavior.');
const schedulerCode=app.slice(app.indexOf('function scheduleBookingPopup(){'),app.indexOf("bookingName.addEventListener('input'"));
function popupTest(routeView='home',enabled=true,delay=4){
 let scheduled,scheduledDelay,opened=0;
 const state={siteReady:true,settings:{popupEnabled:enabled,popupDelay:delay},bookingPresented:false,bookingAutoTimer:null,routeView,document:{hidden:false},publicEnteredAt:1000,performance:{now:()=>1000},setTimeout:(fn,ms)=>{scheduled=fn;scheduledDelay=ms;return 1},openBooking:()=>{opened++;state.bookingPresented=true}};
 runInNewContext(schedulerCode+'scheduleBookingPopup()',state);
 if(routeView==='admin'||!enabled){assert.equal(scheduled,undefined);return;}
 assert.equal(scheduledDelay,delay*1000);scheduled();assert.equal(opened,1);
 runInNewContext('scheduleBookingPopup()',state);assert.equal(state.bookingAutoTimer,null);
}
popupTest();popupTest(); // separate page loads, each gets its own timer
popupTest('admin');popupTest('home',false);popupTest('home',true,5);
console.log('Passed refresh-to-top, preserved deep links, single-render startup, authenticated admin startup, and four-second consultation timer.');
console.log('Passed persistent content merges, launch SEO assets, private consultation inbox, consent, duplicate suppression, rate limits, authorization, status updates and deletion.');

console.log('Passed Vercel build, fail-closed admin session, forged credentials, same-origin enforcement, upload and private/public image delivery, placement restoration, concurrent saves, and logout.');

// Authentic practice film and the editorial gallery ship together with their poster fallbacks.
const motionCode=await readFile('site/practice-motion.js','utf8');
assert.match(html,/<video id="heroFilm" muted loop playsinline preload="none"/);
assert.match(html,/<video id="heroFilmReconstructive" muted loop playsinline preload="none"[^>]*data-src="assets\/practice-nzapscon-2025\.mp4"/);
assert.match(html,/class="hero-image chosen" data-photo="3"/);
assert.match(html,/<video id="heroFilmBody"[^>]*data-src="assets\/practice-surgeon\.mp4"/);
for(const asset of ['practice-nzapscon-2025.mp4','practice-nzapscon-2025.webp']){const media=await readFile('site/assets/'+asset);assert.ok(media.length<800_000);assert.ok(media.equals(await readFile('vercel-public/assets/'+asset)));}
assert.match(app,/feature:3,interval:10/);
const heroOrderCode=app.slice(app.indexOf('const heroOrder='),app.indexOf('const journeyStages='));
assert.equal(runInNewContext(heroOrderCode+'heroOrder.join(",")'), '3,0,1,2');
assert.equal(runInNewContext(heroOrderCode+'[adjacentHero(3,1),adjacentHero(2,1),adjacentHero(3,-1),heroPosition(3)+1].join(",")'), '0,3,2,1');
assert.deepEqual([...html.matchAll(/class="index-row(?: chosen)?" data-feature="(\d)"/g)].map(m=>m[1]),['3','0','1','2']);
assert.match(motionCode,/querySelectorAll\('\.hero-image video\[data-src\]'\)/);

assert.ok(html.indexOf('id="practice"') > html.indexOf('id="procedures"'));
assert.ok(html.indexOf('id="practice"') < html.indexOf('id="journey"'));
assert.match(html,/data-practice-film="team"/);
assert.match(html,/data-practice-film="surgeon"/);
assert.match(motionCode,/prefers-reduced-motion: no-preference/);
assert.match(motionCode,/saveData/);
assert.match(motionCode,/film\.pause\(\)/);
assert.match(motionCode,/modal\.showModal\(\)/);
for(const name of ['practice-team.mp4','practice-surgeon.mp4','practice-team.webp','practice-surgeon.webp','practice-portrait.webp','practice-conference.webp']){
 const source=await readFile('site/assets/'+name);
 assert.ok(source.length<450_000);
 assert.ok(source.equals(await readFile('vercel-public/assets/'+name)));
}
console.log('Passed real-media gallery, film accessibility and mobile/performance fallbacks.');

// A consent-confirmed, anonymised case can be displayed and later withdrawn.
const {seedCaseImages}=await import('../deployment/case-seed.mjs');
const seed=(await body(await media(request('/api/media')))).cases[0];
assert.equal(seed.id,'facial-case-01');
const caseAsset=f=>'/api/media?op=case-asset&file='+f;
assert.equal((await media(request(caseAsset(seed.before)))).status,200);
const inAdmin=(await body(await media(request('/api/media',{headers:{cookie}})))).cases[0];
assert.equal(inAdmin.consent,true);
const saveCase=(c,authCookie=cookie)=>post(media,'/api/media?op=cases',{action:'save',case:c},authCookie);
assert.equal((await saveCase({...inAdmin,published:false},null)).status,401);
assert.equal((await saveCase({...inAdmin,consent:false})).status,400);
assert.equal((await saveCase({...inAdmin,published:false})).status,200);
assert.equal((await media(request(caseAsset(seed.before)))).status,404);
assert.equal((await media(request(caseAsset(seed.before),{headers:{cookie}}))).status,200);
assert.equal((await saveCase(inAdmin)).status,200);
async function uploadCase(f){
 const form=new FormData();form.append('file',new Blob([Buffer.from(seedCaseImages[f],'base64')],{type:'image/webp'}),'anonymous.webp');
 const r=await media(request('/api/media?op=case-upload',{method:'POST',headers:{origin,cookie},body:form}));
 assert.equal(r.status,201);return (await body(r)).file;
}
const before=await uploadCase(seed.before),after=await uploadCase(seed.after);
assert.equal((await media(request(caseAsset(before)))).status,404);
const draft={title:'QA case',category:'Face',before,after,published:false,consent:false};
assert.equal((await saveCase({...draft,published:true})).status,400);
const made=await body(await saveCase(draft)),created=made.cases.find(c=>c.title==='QA case');
assert.ok(created.id);
assert.equal((await media(request(caseAsset(before)))).status,404);
assert.equal((await saveCase({...created,published:true,consent:true})).status,200);
assert.equal((await media(request(caseAsset(before)))).status,200);
assert.equal((await saveCase({...created,published:false})).status,200);
assert.equal((await media(request(caseAsset(before)))).status,404);
assert.equal((await post(media,'/api/media?op=cases',{action:'remove',id:created.id},cookie)).status,200);
assert.equal((await post(content,'/api/content',{action:'save',patch:{slideText:{1:{title:'Test slide',copy:'Individual detail'}}}},cookie)).status,200);
assert.equal((await body(await content(request('/api/content')))).content.slideText['1'].title,'Test slide');
assert.match(html,/id="heroFilmBody"/);assert.match(html,/id="results"/);
assert.match(html,/src="\.\/results.js"/);
console.log('Passed seeded anonymised case, private uploads, consent enforcement, publication, withdrawal, and individual hero text.');

// Procedure associations are explicit and cannot mislabel cross-category comparisons.
assert.equal((await saveCase({...inAdmin,procedure:'hair-transplant'})).status,400);
assert.equal((await saveCase({...inAdmin,procedure:'rhinoplasty'})).status,200);
assert.equal((await body(await media(request('/api/media')))).cases[0].procedure,'rhinoplasty');
assert.equal((await saveCase({...inAdmin,procedure:''})).status,200);
// Approved videos are private until published, scoped by procedure, and seekable.
const mp4=await readFile('site/assets/practice-team.mp4');
const clipForm=()=>{const f=new FormData();f.append('file',new Blob([mp4],{type:'video/mp4'}),'qa.mp4');f.append('deidentified','true');return f};
assert.equal((await media(request('/api/media?op=clip-upload',{method:'POST',headers:{origin},body:clipForm()}))).status,401);
const newClip=await media(request('/api/media?op=clip-upload',{method:'POST',headers:{origin,cookie},body:clipForm()}));
assert.equal(newClip.status,201);const clipFile=(await body(newClip)).file;
const clipAsset='/api/media?op=clip-asset&file='+clipFile;
assert.equal((await media(request(clipAsset))).status,404);
const clip={title:'Test only',procedure:'hair-transplant',file:clipFile,consent:false,published:true};
const saveClip=c=>post(media,'/api/media?op=clips',{action:'save',clip:c},cookie);
assert.equal((await saveClip(clip)).status,400);
assert.equal((await saveClip({...clip,consent:true,procedure:'invalid'})).status,400);
const savedClip=(await body(await saveClip({...clip,consent:true}))).clips.find(c=>c.title==='Test only');assert.equal(savedClip.procedure,'hair-transplant');
const publicState=await body(await media(request('/api/media')));assert.equal(publicState.clips.find(c=>c.id===savedClip.id).id,savedClip.id);assert.equal(publicState.clips.find(c=>c.id===savedClip.id).consent,undefined);
const part=await media(request(clipAsset,{headers:{range:'bytes=0-31'}}));assert.equal(part.status,206);assert.deepEqual(Buffer.from(await part.arrayBuffer()),mp4.subarray(0,32));
assert.equal((await media(request(clipAsset,{headers:{range:'bytes=99999999-'}}))).status,416);
assert.equal((await saveClip({...savedClip,published:false})).status,200);
assert.equal((await media(request(clipAsset))).status,404);
assert.equal((await media(request(clipAsset,{headers:{cookie}}))).status,200);
assert.equal((await post(media,'/api/media?op=clips',{action:'remove',id:savedClip.id},cookie)).status,200);
const resultJS=await readFile('site/results.js','utf8');
assert.match(resultJS,/c\.procedure===procedure/);
assert.match(resultJS,/case-grid/);
assert.doesNotMatch(resultJS,/genericClips/);
assert.match(resultJS,/approvedTreatmentClips/);
assert.doesNotMatch(await readFile("site/style.css","utf8"),/(?:^|[}])header\s*\{/m);
assert.match(app,/practice-detail-ready/);
assert.match(app,/id="treatmentVideos"/);
assert.match(app,/id="treatmentResults"/);
assert.match(await readFile('site/style.css','utf8'),/object-fit:contain;object-position:center;position:absolute/);
console.log('Passed procedure-scoped gallery, video upload, consent, range playback, private drafts and withdrawal.');
// Both bundled comparisons publish independently; different angles cannot be overlaid.
const seedList=(await body(await media(request('/api/media')))).cases;
const nasal=seedList.find(c=>c.id==='nasal-profile-02');
assert.equal(nasal.area,'nose');assert.equal(nasal.compare,'split');
assert.equal((await media(request(caseAsset(nasal.before)))).status,200);
assert.equal((await media(request(caseAsset(nasal.after)))).status,200);
assert.equal((await saveCase({...nasal,consent:true,published:true,after:seed.after})).status,400);
assert.equal((await saveCase({...nasal,consent:true,published:true,compare:'wipe'})).status,200);
assert.equal((await body(await media(request('/api/media')))).cases.find(c=>c.id===nasal.id).compare,'split');
assert.equal((await post(media,'/api/media?op=cases',{action:'remove',id:nasal.id},cookie)).status,200);
assert.ok(!(await body(await media(request('/api/media')))).cases.some(c=>c.id===nasal.id));
assert.equal((await media(request(caseAsset(nasal.before)))).status,404);
assert.match(resultJS,/specific operation has not been confirmed/);
console.log('Passed second anonymised pair, matching integrity, different-angle marker and persistent withdrawal.');

// The poster catalogue is available to visitors, admins, and the server's content/media validators.
const {PROCEDURE_CATEGORY:posterCatalogue}=await import('../deployment/procedure-catalog.mjs');
const posterRows=runInNewContext('('+app.match(/const procedures=(\[[\s\S]*?\]);\n\nconst BASE=/)[1]+')',Object.create(null));
assert.equal(posterRows.length,38);assert.equal(new Set(posterRows.map(p=>p.group)).size,10);
assert.equal(new Set(posterRows.map(p=>p.id)).size,38);
for(const p of posterRows){assert.equal(posterCatalogue[p.id],p.category);assert.match(await readFile('vercel-public/procedures/'+p.id+'.html','utf8'),/<main id="detailView">/);await readFile('site/assets/'+p.image);}
assert.equal((await post(content,'/api/content',{action:'save',patch:{edits:{'breast-augmentation':{title:'Breast augmentation - test'}}}},cookie)).status,200);
assert.equal((await json('POST','/api/media/placements',{placements:{'proc|gynecomastia|image':'clinical-planning.webp'}},cookie)).status,200);
const newTreatmentCase=await saveCase({...draft,title:'New procedure QA',category:'Body',procedure:'gynecomastia',before,after,published:false});assert.equal(newTreatmentCase.status,200);
const newCaseRow=(await body(newTreatmentCase)).cases.find(c=>c.title==='New procedure QA');assert.ok(newCaseRow);
assert.equal((await post(media,'/api/media?op=cases',{action:'remove',id:newCaseRow.id},cookie)).status,200);
assert.match(resultJS,/results-adjustable/);assert.match(resultJS,/Different camera angles/);
const updatedCSS=await readFile('site/style.css','utf8');
assert.match(updatedCSS,/data-photo="0"\] video\{object-fit:cover/);
assert.match(updatedCSS,/hero-image:not\(\.chosen\)\{visibility:hidden!important/);
assert.match(app,/data-jump-media/);
console.log('Passed 38 procedure routes, 10 service groups, new admin content/media validation, full-bleed hero and adjustable split sliders.');

// Additional consented, area-only comparisons are visible without invented surgical labels.
const mediaRows=(await body(await media(request('/api/media')))).cases;
assert.equal(mediaRows.filter(c=>c.area==='male-chest').length,3);
assert.equal(mediaRows.filter(c=>c.area==='thigh').length,1);
assert.equal(mediaRows.filter(c=>c.area==='lower-face').length,2);
for(const c of mediaRows.filter(c=>['male-chest','thigh','lower-face'].includes(c.area))){
 assert.equal(c.procedure,'');assert.equal(c.compare,'split');
 assert.equal((await media(request(caseAsset(c.before)))).status,200);
 assert.equal((await media(request(caseAsset(c.after)))).status,200);
}
const anatomy=(await body(await media(request('/api/media')))).clips.find(c=>c.id==='hairline-planning');
assert.equal(anatomy.area,'hair');assert.equal(anatomy.procedure,'');
const anatomyUrl='/api/media?op=clip-asset&file='+anatomy.file;
assert.equal((await media(request(anatomyUrl,{headers:{range:'bytes=0-31'}}))).status,206);
const anatomyPoster='/api/media?op=clip-poster&file='+anatomy.file;
for(const file of ['clip-hairline-planning.mp4','clip-world-surgery-day.mp4']){
 const posterUrl='/api/media?op=clip-poster&file='+file;
 const poster=await media(request(posterUrl));
 assert.equal(poster.status,200);
 assert.equal(poster.headers.get('content-type'),'image/webp');
 assert.equal(Buffer.from(await poster.arrayBuffer()).subarray(0,4).toString(),'RIFF');
 const head=await media(request(posterUrl,{method:'HEAD'}));
 assert.equal(head.status,200);
 assert.equal((await head.arrayBuffer()).byteLength,0);
}
assert.equal((await media(request('/api/media?op=clip-poster&file=unknown.mp4'))).status,404);
const anatomyAdmin=(await body(await media(request('/api/media',{headers:{cookie}})))).clips.find(c=>c.id===anatomy.id);
assert.equal((await saveClip({...anatomyAdmin,published:false})).status,200);
assert.equal((await media(request(anatomyUrl))).status,404);
assert.equal((await media(request(anatomyPoster))).status,404);
assert.equal((await media(request(anatomyPoster,{headers:{cookie}}))).status,200);
assert.equal((await saveClip({...anatomyAdmin,published:true})).status,200);
const male=mediaRows.find(c=>c.id==='male-chest-frontal');
assert.equal((await post(media,'/api/media?op=cases',{action:'remove',id:male.id},cookie)).status,200);
assert.ok(!(await body(await media(request('/api/media')))).cases.some(c=>c.id===male.id));
assert.equal((await media(request(caseAsset(male.before)))).status,404);
console.log('Passed six new area-labelled comparisons, real anatomy clip, range playback, admin withdrawal and persistence.');

// All procedure previews have distinct, local, labelled illustration assets.
const illustrationMap=JSON.parse(app.match(/const CATALOGUE_ILLUSTRATIONS=Object\.freeze\((\{[^\n]+\})\);/)[1]);
assert.equal(Object.keys(illustrationMap).length,38);
assert.equal(new Set(Object.values(illustrationMap)).size,38);
for(const p of posterRows){
 const asset=illustrationMap[p.id];
 assert.ok(asset);
 const bytes=await readFile('site/assets/'+asset);
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');
 assert.ok(bytes.length<400_000);
 assert.ok(bytes.equals(await readFile('vercel-public/assets/'+asset)));
 const doc=await readFile('vercel-public/procedures/'+p.id+'.html','utf8');
 assert.ok(doc.includes('<aside class="procedure-doctor-card"'));
 assert.ok(doc.includes('src="/assets/practice-portrait.webp"'));
 const detail=doc.split('<main id="detailView">')[1].split('</main>')[0];
 assert.doesNotMatch(detail,/AI-generated treatment illustration|catalogue-|clinical-/);
}
assert.equal((await json('POST','/api/media/placements',{placements:{'proc|otoplasty|image':illustrationMap.otoplasty}},cookie)).status,200);
const directoryRender=app.slice(app.indexOf('function renderGrid('),app.indexOf("$('.filters').innerHTML"));
assert.match(directoryRender,/procedure-editorial-row/);
assert.match(directoryRender,/editorial-arrow/);
assert.doesNotMatch(directoryRender,/<img|cataloguePhoto/);
assert.match(app,/function relatedProcedureCard\(p\)/);
assert.doesNotMatch(html,/<p class="illustration-notice">/);
console.log('Passed image-free procedure directory, 38 treatment illustrations and admin image assignment.');

assert.match(app,/detailHeroVisual\(\)/);
assert.match(app,/procedureCareCards\(\)/);
assert.match(app,/relatedProcedureCard\(q\)/);
const relatedRenderer=app.slice(app.indexOf('function relatedProcedureCard('),app.indexOf('function procedureCareCards('));
assert.doesNotMatch(relatedRenderer,/<img|cataloguePhoto/);
console.log('Passed all 38 editorial profile heroes, image-free related links and care cards.');
