'use strict';
/* Protected practice workspace. Content and contact requests are stored server-side. */
const builtInMedia=[
 ["catalogue-otoplasty.webp", "Otoplasty — AI illustration", "Procedure", "Face"],
 ["catalogue-thread-lifts.webp", "Thread lifts — AI illustration", "Procedure", "Face"],
 ["catalogue-body-sculpting.webp", "Body sculpting — AI illustration", "Procedure", "Body"],
 ["catalogue-mommy-makeover.webp", "Mommy makeover — AI illustration", "Procedure", "Body"],
 ["catalogue-breast-augmentation.webp", "Breast augmentation — AI illustration", "Procedure", "Body"],
 ["catalogue-breast-reduction.webp", "Breast reduction — AI illustration", "Procedure", "Body"],
 ["catalogue-mastopexy.webp", "Mastopexy (breast lift) — AI illustration", "Procedure", "Body"],
 ["catalogue-post-cancer-breast-reconstruction.webp", "Post-cancer breast reconstruction — AI illustration", "Procedure", "Body"],
 ["catalogue-gynecomastia.webp", "Gynecomastia — AI illustration", "Procedure", "Body"],
 ["catalogue-male-body-contouring.webp", "Male body contouring — AI illustration", "Procedure", "Body"],
 ["catalogue-jawline-definition.webp", "Jawline definition — AI illustration", "Procedure", "Body"],
 ["catalogue-prp-therapy.webp", "PRP therapy — AI illustration", "Procedure", "Hair & skin"],
 ["catalogue-beard-eyebrow-restoration.webp", "Beard & eyebrow restoration — AI illustration", "Procedure", "Hair & skin"],
 ["catalogue-post-trauma-reconstruction.webp", "Post-trauma reconstruction — AI illustration", "Procedure", "Reconstructive"],
 ["catalogue-limb-salvage.webp", "Limb salvage — AI illustration", "Procedure", "Reconstructive"],
 ["catalogue-cleft-lip-palate.webp", "Cleft lip & palate — AI illustration", "Procedure", "Reconstructive"],
 ["catalogue-keloid-management.webp", "Keloid management — AI illustration", "Procedure", "Reconstructive"],
 ["catalogue-hand-trauma.webp", "Hand trauma — AI illustration", "Procedure", "Reconstructive"],
 ["catalogue-tendon-nerve-repair.webp", "Tendon & nerve repair — AI illustration", "Procedure", "Reconstructive"],
 ["catalogue-congenital-hand-anomalies.webp", "Congenital hand anomalies — AI illustration", "Procedure", "Reconstructive"],
 ["catalogue-tumor-excision.webp", "Tumor excision — AI illustration", "Procedure", "Reconstructive"],
 ["catalogue-skin-cancer-reconstruction.webp", "Skin cancer reconstruction — AI illustration", "Procedure", "Reconstructive"],
 ["catalogue-complex-wounds.webp", "Complex wounds — AI illustration", "Procedure", "Reconstructive"],
 ["catalogue-botox-fillers.webp", "Botox & fillers — AI illustration", "Procedure", "Hair & skin"],
 ["catalogue-chemical-peels.webp", "Chemical peels — AI illustration", "Procedure", "Hair & skin"],
 ["catalogue-skin-boosters.webp", "Skin boosters — AI illustration", "Procedure", "Hair & skin"],
 ["catalogue-laser-resurfacing.webp", "Laser resurfacing — AI illustration", "Procedure", "Hair & skin"],
 ['approved-hairline-planning.webp','Real hairline planning (technique unconfirmed)','Clinical','Hair & skin'],
 ['approved-chest-planning.webp','Gynecomastia planning — source-labelled','Clinical','Body'],
 ['practice-nzapscon-2025.webp','Dr. Sharma presenting at NZAPSCON 2025','Profile','Practice gallery'],
 ['practice-congress.webp','Dr. Sharma at NZAPSCON 2026','Profile','Practice gallery'],
 ['practice-professional.webp','Dr. Sharma — professional portrait','Profile','Doctor portrait'],
 ['practice-formal.webp','Doctor formal portrait','Profile','Doctor portrait'],
 ['practice-theatre-detail.webp','Real surgeon under theatre lights','Clinical','Surgical care'],
 ['practice-team.webp','Real operating theatre','Clinical','Surgical care'],
 ['practice-surgeon.webp','Real surgeon at work','Clinical','Surgical care'],
 ['practice-conference.webp','Academic conference','Profile','Practice gallery'],
 ['practice-portrait.webp','Dr. Samik Sharma in blue scrubs','Profile','Doctor portrait'],
 ['editorial-face-assessment.webp','Face specialty hero','Hero','Face'],
 ['editorial-body-assessment.webp','Body specialty hero','Hero','Body'],
 ['editorial-reconstructive-assessment.webp','Reconstructive specialty hero','Hero','Reconstructive'],
 ['editorial-hair-assessment.webp','Hair & skin specialty hero','Hero','Hair & skin'],
 ['clinical-rhinoplasty.webp','Rhinoplasty assessment','Procedure','Face'],
 ['clinical-liposuction.webp','Liposuction planning','Procedure','Body'],
 ['clinical-abdominoplasty.webp','Abdominoplasty planning','Procedure','Body'],
 ['clinical-face-neck-lift.webp','Face & neck lift','Procedure','Face'],
 ['clinical-scar-revision.webp','Scar revision','Procedure','Reconstructive'],
 ['clinical-burn-reconstruction.webp','Burn reconstruction','Procedure','Reconstructive'],
 ['clinical-eyelid-surgery.webp','Eyelid surgery','Procedure','Face'],
 ['clinical-fat-grafting.webp','Fat grafting','Procedure','Body'],
 ['clinical-microsurgery.webp','Microsurgery','Procedure','Reconstructive'],
 ['clinical-fue.webp','FUE hair restoration','Procedure','Hair & skin'],
 ['clinical-skin-assessment.webp','Skin assessment','Procedure','Hair & skin'],
 ['clinical-consultation.webp','Patient consultation','Clinical','Care journey'],
 ['clinical-planning.webp','Individual surgical planning','Clinical','Care journey'],
 ['clinical-follow-up.webp','Follow-up consultation','Clinical','Care journey'],
 ['clinical-theatre.webp','Operating theatre','Clinical','Surgical care'],
 ['doctor.webp','Dr. Samik Sharma','Profile','Doctor portrait'],
 ['ss-aesthetics-logo.svg','SS Aesthetics logo','Brand','Website branding']
].map(([file,name,type,category])=>({file,name,type,category}));
let mediaCatalog=[...builtInMedia],siteMedia={uploads:[],placements:{},cases:[],clips:[]},mediaState='loading',mediaFailure='';
function validMedia(file,fallback){return mediaCatalog.some(m=>m.file===file)?file:fallback}
function placement(key,local,fallback){const old=['editorial-face-assessment.webp','editorial-body-assessment.webp','editorial-reconstructive-assessment.webp','editorial-hair-assessment.webp'];const replaced=/^hero\|([0-3])\|photo$/.exec(key);const value=siteMedia.placements[key];return validMedia(replaced&&value===old[Number(replaced[1])]?undefined:value,validMedia(local,fallback))}
function mediaUrl(file){return 'assets/'+file}
function useSiteMedia(data,{render=true}={}){siteMedia={uploads:Array.isArray(data.uploads)?data.uploads:[],placements:data.placements||{},cases:Array.isArray(data.cases)?data.cases:[],clips:Array.isArray(data.clips)?data.clips:[]};mediaCatalog=[...builtInMedia,...siteMedia.uploads.filter(m=>/^upload-[a-f0-9-]{36}\.(jpg|png|webp)$/.test(m.file))];mediaState=data.configured===false?'error':'ready';mediaFailure=data.configured===false?'Connect the private Vercel Blob store before uploading or publishing images.':'';if(render&&typeof applySharedImages==='function')applySharedImages()}
async function mediaRequest(path,options={}){
 const r=await fetch(path,{...options,credentials:'same-origin',cache:'no-store'});let d;
 try{d=await r.json()}catch{throw new Error('Media storage did not return a valid response. Please reload and try again.')}
 if(!r.ok){if(r.status===401&&path!=='/api/admin-session'&&typeof adminSession!=='undefined'){adminSession=null;appointmentRows=[];appointmentState='idle';selectedEnquiryId=null;if(siteReady&&routeView==='admin')renderAdminWorkspace(activeAdminPage)}throw new Error(d.error||'Media operation failed.')}return d;
}
async function loadSiteMedia({render=true,signal}={}){
 try{useSiteMedia(await mediaRequest('/api/media',{signal}),{render})}catch(e){mediaState='error';mediaFailure=e.message}
 if(render&&siteReady&&routeView==='admin'&&['media','homepage','procedures','overview','profile','results'].includes(activeAdminPage))renderAdminWorkspace(activeAdminPage);
}
async function saveSharedMedia(placements){const data=await mediaRequest('/api/media/placements',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({placements})});useSiteMedia(data);return data}
function mediaSlots(){return [
 ...features.flatMap((f,i)=>[{key:'hero|'+i+'|photo',label:f.category+' — main hero',group:'Homepage hero',fallback:f.photo,local:settings.heroImages[i]?.photo},{key:'hero|'+i+'|inset',label:f.category+' — featured inset',group:'Homepage hero',fallback:f.inset,local:settings.heroImages[i]?.inset}]),
 {key:'section|theatre',label:'Operating theatre video cover',group:'Practice gallery',fallback:'practice-team.webp'},
 {key:'section|practice-surgeon',label:'Surgeon video cover',group:'Practice gallery',fallback:'practice-surgeon.webp'},
 {key:'section|practice-conference',label:'Academic conference photo',group:'Practice gallery',fallback:'practice-conference.webp'},
 ...journeyStages.map((j,i)=>({key:'journey|'+i,label:['Consultation','Individual planning','Treatment & follow-up'][i],group:'Patient journey',fallback:j.photo})),
 {key:'section|practice-congress',label:'Congress photograph',group:'Practice gallery',fallback:'practice-congress.webp'},
 {key:'section|practice-professional',label:'Professional photograph',group:'Practice gallery',fallback:'practice-professional.webp'},
 {key:'section|doctor',label:'Dr. Samik Sharma — portrait',group:'Doctor & branding',fallback:'practice-portrait.webp'},
 {key:'section|logo',label:'Website logo & favicon',group:'Doctor & branding',fallback:'ss-aesthetics-logo.svg'},
 ...BASE.flatMap(b=>[{key:'proc|'+b.id+'|image',label:getProcedure(b.id).title+' — card image',group:'Procedure pages',fallback:catalogueIllustration(b.id),local:undefined},{key:'proc|'+b.id+'|hero',label:getProcedure(b.id).title+' — detail hero',group:'Procedure pages',fallback:placement('proc|'+b.id+'|image',undefined,catalogueIllustration(b.id)),local:undefined}])
]}
function activeSlotImage(s){return placement(s.key,s.local,s.fallback)}

const adminIcons={
 overview:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 appointments:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-12 5 2 2 4-4"/>',
 homepage:'<path d="m3 10 9-7 9 7v10H3zm6 10v-7h6v7"/>',
 procedures:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8m-8 4h8m-8 4h5"/>',
 media:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m3 17 5-5 4 4 3-3 6 6"/>',
 faqs:'<path d="M20 11a8 8 0 0 1-8 8H5l2-4a8 8 0 1 1 13-4Z"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 4m0 3h.01"/>',
 profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
 external:'<path d="M14 3h7v7m0-7-10 10M10 3H3v18h18v-7"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
 edit:'<path d="m15 4 5 5M4 20l5-1 12-12-5-5L4 15Z"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 bell:'<path d="M18 8a6 6 0 0 0-12 0c0 8-2 8-2 9h16c0-1-2-1-2-9M10 21h4"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>'
};
const aIcon=(key,size=20)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+(adminIcons[key]||adminIcons.overview)+'</svg>';
const adminSections=[
 ['overview','Overview','Workspace'],['appointments','Appointments','Workspace'],['pending-payments','Pending Payments','Workspace'],
 ['homepage','Homepage & hero','Website content'],['procedures','Procedures','Website content'],['media','Image manager','Website content'],['results','Results & videos','Website content'],['faqs','FAQs','Website content'],['profile','Doctor & contact','Website content'],['settings','Site settings','Configuration']
];
const allStatuses=['New','Contacted','Scheduled','Completed','Closed'];
const verifiedAppointment=a=>a.payment?.status==='Paid'&&Boolean(a.payment.orderId&&a.payment.paymentId)&&(a.payment.mode==='live'||(a.payment.mode==='test'&&paymentTestMode));
const paidAppointments=()=>appointmentRows.filter(verifiedAppointment);
const unpaidAppointments=()=>appointmentRows.filter(a=>!verifiedAppointment(a)&&!(a.payment?.archivedAt&&['Cancelled','Failed'].includes(a.payment.status)));
const paymentLabel=a=>a.payment?.status==='Paid'?'Test / unverified payment':a.payment?.status||'Legacy callback · unpaid';
let appointmentRows=[],appointmentState='idle',appointmentError='',appointmentPromise=null;
let activeAdminPage='overview',selectedEnquiryId=null,selectedProcedureId='rhinoplasty',adminToastTimer=null;
const appointmentDate=value=>new Date(value).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'});
const preferredAppointmentDate=value=>value?new Date(value+'T00:00:00Z').toLocaleDateString('en-IN',{dateStyle:'medium',timeZone:'UTC'}):'Not specified';
async function loadAppointments({render=true,signal}={}){
 if(appointmentPromise)return appointmentPromise;
 appointmentState='loading';
 appointmentPromise=mediaRequest('/api/enquiries',{signal}).then(data=>{if(!adminSession?.authenticated)return;appointmentRows=Array.isArray(data.requests)?data.requests:[];appointmentState='ready';appointmentError='';}).catch(e=>{appointmentRows=[];appointmentState='error';appointmentError=e.message;}).finally(()=>{appointmentPromise=null;if(render&&siteReady&&routeView==='admin'&&adminSession?.authenticated&&['overview','appointments','pending-payments'].includes(activeAdminPage))renderAdminWorkspace(activeAdminPage)});
 return appointmentPromise;
}
function statusTag(status){return '<span class="ad-status ad-'+status.toLowerCase()+'">'+esc(status)+'</span>'}
function adButton(label,icon='',primary=false,attrs=''){return '<button class="ad-btn '+(primary?'ad-primary':'')+'" '+attrs+'>'+(icon?aIcon(icon,17):'')+esc(label)+'</button>'}
function adLink(label,href,icon='',primary=false){return '<a class="ad-btn '+(primary?'ad-primary':'')+'" href="'+esc(href)+'">'+(icon?aIcon(icon,17):'')+esc(label)+'</a>'}
function adPanel(title,subtitle,inside,extra=''){return '<section class="ad-panel"><div class="ad-panel-head"><div><h2>'+esc(title)+'</h2>'+(subtitle?'<p>'+esc(subtitle)+'</p>':'')+'</div>'+extra+'</div>'+inside+'</section>'}
function adField(label,id,value,opts={}){const tag=opts.area?'textarea':'input';const extra=opts.area?' rows="'+(opts.rows||4)+'"':' type="'+(opts.type||'text')+'"';return '<label class="ad-field" for="'+id+'"><span>'+esc(label)+'</span><'+tag+' id="'+id+'"'+extra+(opts.max?' maxlength="'+opts.max+'"':'')+(opts.type==='number'?' min="'+(opts.min||1)+'" max="'+(opts.maxValue||99)+'"':'')+(opts.area?'>'+esc(value)+'</textarea>':' value="'+esc(value)+'">')+'</label>'}
function adSelect(label,id,options,current){return '<label class="ad-field" for="'+id+'"><span>'+esc(label)+'</span><select id="'+id+'">'+options.map(o=>'<option value="'+esc(o.value)+'"'+(String(o.value)===String(current)?' selected':'')+'>'+esc(o.label)+'</option>').join('')+'</select></label>'}
function mediaOptions(cat=null){const list=[...mediaCatalog].sort((a,b)=>Number(b.category===cat)-Number(a.category===cat));return list.map(m=>({value:m.file,label:m.name+(m.category===cat?'':' · '+m.category)}))}
async function adSave(patch,message,b,reset=false){
 if(b?.disabled)return false;
 if(b)b.disabled=true;
 try{await savePublishedContent(patch,reset);adToast(message+' Published to the website.');return true;}
 catch(e){adToast(e.message,'warning');return false;}
 finally{if(b)b.disabled=false}
}
function adToast(message,type='success'){let t=$('#adToast');if(!t)return;t.textContent=message;t.className='ad-toast '+type;t.hidden=false;clearTimeout(adminToastTimer);adminToastTimer=setTimeout(()=>{if(t.isConnected)t.hidden=true},4500)}
function adStat(label,value,detail,icon,href){return '<a href="'+href+'" class="ad-stat"><div class="ad-stat-top"><span>'+esc(label)+'</span><span class="ad-stat-icon">'+aIcon(icon,19)+'</span></div><strong>'+esc(value)+'</strong><small>'+esc(detail)+'</small></a>'}
function appointmentTable(rows,compact=false,pending=false){
 if(appointmentState==='loading'||appointmentState==='idle')return '<div class="ad-empty">Loading consultation requests…</div>';
 if(appointmentState==='error')return '<div class="ad-empty">'+esc(appointmentError)+' <button class="ad-link-btn" data-refresh-requests>Try again</button></div>';
 if(!rows.length)return '<div class="ad-empty">No records in this section yet.</div>';
 return '<div class="ad-table-wrap"><table class="ad-table" role="table"><thead role="rowgroup"><tr role="row"><th>Patient name</th><th>Received</th>'+(!compact?'<th>Preferred date</th>':'')+'<th>'+(pending?'Payment status':'Status')+'</th><th>Action</th></tr></thead><tbody role="rowgroup">'+rows.map(a=>'<tr role="row"><td role="cell" data-label="Patient name"><div class="ad-person"><span class="ad-avatar">'+esc(a.name.slice(0,2).toUpperCase())+'</span><div><strong>'+esc(a.name)+'</strong>'+(compact?'':'<small>'+esc(a.phone)+'</small>')+'</div></div></td><td role="cell" data-label="Received">'+esc(appointmentDate(a.createdAt))+'</td>'+(!compact?'<td role="cell" data-label="Preferred date">'+esc(preferredAppointmentDate(a.preferredDate))+'</td>':'')+'<td role="cell" data-label="Status">'+(pending?'<span class="ad-status">'+esc(paymentLabel(a))+'</span>':statusTag(a.status))+'</td><td role="cell" data-label="Action"><button class="ad-link-btn" data-enquiry-id="'+esc(a.id)+'">View details</button></td></tr>').join('')+'</tbody></table></div>';
}
function overviewMarkup(){
 const rows=paidAppointments(),count=s=>rows.filter(a=>a.status===s).length,metric=n=>appointmentState==='ready'?n:'—';
 return '<div class="ad-welcome"><div class="ad-welcome-copy"><span class="ad-kicker">PRACTICE WORKSPACE</span><h1>Good to have you here.</h1><p>Manage the patient-facing experience, keep procedures current and organise consultation requests.</p><div class="ad-actions">'+adLink('Manage appointments','#admin/appointments','appointments',true)+adLink('Edit website','#admin/homepage','edit')+'</div></div><div class="ad-welcome-photo"><img src="assets/'+placement('hero|0|photo',null,features[0].photo)+'" alt="Illustrative clinical consultation"><div><span>WEBSITE EXPERIENCE</span><strong>Artistry meets anatomy.</strong></div></div></div>'+
 '<div class="ad-section-label"><h2>Workspace snapshot</h2><span>Live website content and requests</span></div><div class="ad-stats">'+adStat('Paid appointments',metric(rows.length),'Verified payment requests','appointments','#admin/appointments')+adStat('Pending payments',metric(unpaidAppointments().length),'Unpaid or legacy requests','bell','#admin/pending-payments')+adStat('Procedures',procedures.length,'Website catalogue','procedures','#admin/procedures')+adStat('Media assets',mediaCatalog.length,'Built-in and uploaded images','media','#admin/media')+'</div>'+
 '<div class="ad-dashboard-grid">'+adPanel('Recent paid appointments','Payment verified; confirm availability with the patient.',appointmentTable(rows.slice(0,4),true),adLink('View all','#admin/appointments'))+adPanel('Quick actions','Daily content management.','<div class="ad-quick">'+[['homepage','Homepage & hero','Edit headline, slides and imagery'],['procedures','Procedure pages','Manage service descriptions and images'],['media','Image manager','Upload, replace and publish visuals'],['settings','Popup settings','Adjust booking prompt timing']].map(([id,title,sub])=>'<a href="#admin/'+id+'"><span class="ad-quick-icon">'+aIcon(id)+'</span><div><strong>'+title+'</strong><small>'+sub+'</small></div><b>›</b></a>').join('')+'</div>')+'</div>';
}
function appointmentsMarkup(){
 const rows=paidAppointments();
 return '<div class="ad-notice">'+aIcon('check')+'<div><strong>Verified appointments</strong><p>'+ (settings.acceptRequests?'Only requests with verified payments appear here. ':'Website appointment requests are paused. Visitors can independently chat on WhatsApp or call the clinic. Enable the inbox in Site settings to resume online requests. ') +'Requests include contact details, optional age and preferred date, a brief consultation concern and consent. Treat all details as private. Contact the patient to confirm availability; remove records when no longer needed.</p></div></div><div class="ad-stats">'+['New','Contacted','Scheduled','Completed'].map(s=>adStat(s,appointmentState==='ready'?rows.filter(a=>a.status===s).length:'—','Consultation requests','appointments','#admin/appointments')).join('')+'</div>'+
 adPanel('Paid consultation requests','Search and manage verified appointments.','<div class="ad-toolbar"><label class="ad-search">'+aIcon('search')+'<input id="adAppointmentSearch" placeholder="Search by name, phone or concern" aria-label="Search consultation requests"></label>'+adSelect('Status','adAppointmentFilter',[{value:'All',label:'All statuses'},...allStatuses.map(s=>({value:s,label:s}))],'All')+adButton('Refresh','',false,'data-refresh-requests')+'</div><div id="adAppointmentTable">'+appointmentTable(rows)+'</div><div id="adEnquiryDetail" hidden></div>');
}
function pendingPaymentsMarkup(){
 const rows=unpaidAppointments();
 return '<div class="ad-notice">'+aIcon('clock')+'<div><strong>Pending or unverified payments</strong><p>These records are retained for reconciliation only. They are not booked appointments and cannot be scheduled or completed before a verified payment. Older unpaid callback records are also kept here.</p></div></div><div class="ad-stats">'+adStat('Unpaid / unverified',appointmentState==='ready'?rows.length:'—','Not booked','appointments','#admin/pending-payments')+adStat('Pending',appointmentState==='ready'?rows.filter(a=>a.payment?.status==='Pending').length:'—','Order created','clock','#admin/pending-payments')+adStat('Failed',appointmentState==='ready'?rows.filter(a=>a.payment?.status==='Failed').length:'—','Gateway verified','bell','#admin/pending-payments')+'</div>'+adPanel('Pending payment requests','Review unresolved payments. Verified cancelled or failed attempts are removed from this list.','<div class="ad-toolbar"><label class="ad-search">'+aIcon('search')+'<input id="adAppointmentSearch" placeholder="Search by name or phone" aria-label="Search payment requests"></label>'+adSelect('Payment status','adAppointmentFilter',[{value:'All',label:'All statuses'},...['Creating','Pending','Failed','Legacy callback · unpaid','Test / unverified payment'].map(s=>({value:s,label:s}))],'All')+adButton('Refresh','',false,'data-refresh-requests')+'</div><div id="adAppointmentTable">'+appointmentTable(rows,false,true)+'</div><div id="adEnquiryDetail" hidden></div>');
}
function bindAppointments(){
 const box=$('#adAppointmentTable'),pending=activeAdminPage==='pending-payments',list=()=>pending?unpaidAppointments():paidAppointments();
 function update(){const q=$('#adAppointmentSearch').value.toLowerCase(),status=$('#adAppointmentFilter').value;const rows=list().filter(a=>(status==='All'||(pending?paymentLabel(a):a.status)===status)&&[a.name,a.phone,a.id,a.concern||'',a.preferredDate||''].some(v=>String(v).toLowerCase().includes(q)));box.innerHTML=appointmentTable(rows,false,pending)}
 $('#adAppointmentSearch').oninput=update;$('#adAppointmentFilter').onchange=update;
 function show(id){const a=list().find(r=>r.id===id);if(!a)return;selectedEnquiryId=id;const detail=$('#adEnquiryDetail');detail.hidden=false;detail.innerHTML='<div class="ad-detail-head"><div><span class="ad-kicker">'+(pending?'UNPAID PAYMENT REQUEST':'PAID APPOINTMENT')+' · '+esc(appointmentDate(a.createdAt))+'</span><h3>'+esc(a.name)+'</h3></div><button class="ad-btn" id="adCloseDetail">Close</button></div><div class="ad-detail-grid"><div><small>Phone number</small><strong>'+esc(a.phone)+'</strong></div><div><small>Consultation type</small><strong>'+esc(a.consultationType==='online'?'Online consultation':a.consultationType==='clinic'?'Clinic visit':'Callback request')+'</strong></div><div><small>Patient category</small><strong>'+esc(a.patientCategory==='nri'?'NRI patient':a.patientCategory==='indian'?'Indian patient':'Not specified')+'</strong></div><div><small>Consultation fee</small><strong>'+esc(a.payment?'₹'+(a.payment.amount/100).toLocaleString('en-IN'):'Not collected')+'</strong></div><div><small>Payment status</small><strong>'+esc(a.payment?(a.payment.mode==='test'?'TEST — ':'')+a.payment.status:'Not collected')+'</strong></div><div><small>Razorpay order ID</small><strong>'+esc(a.payment?.orderId||'Not available')+'</strong></div><div><small>Razorpay payment ID</small><strong>'+esc(a.payment?.paymentId||'Not available')+'</strong></div><div><small>Patient age</small><strong>'+esc(a.age??'Not specified')+'</strong></div><div><small>Preferred date</small><strong>'+esc(preferredAppointmentDate(a.preferredDate))+'</strong></div><div><small>Contact consent received</small><strong>'+esc(appointmentDate(a.consentAt))+'</strong></div><div class="ad-concern-detail"><small>Concern or procedure</small><strong>'+esc(a.concern||'Not specified')+'</strong></div></div>'+(a.payment?.latePayment?'<p class="ad-subtle">Payment arrived after an earlier cancellation. Check for duplicate charges before scheduling.</p>':'')+(pending?'<p class="ad-subtle">Not booked. Check and archive an unpaid order before the patient starts a new booking.</p>':adSelect('Workflow status','adEnquiryStatus',allStatuses.map(s=>({value:s,label:s})),a.status))+'<div class="ad-actions">'+adLink('Call contact','tel:'+a.phone.replace(/[^+0-9]/g,''),'',true)+(pending?(a.payment?adButton('Check & archive unpaid order','check',false,'id="adArchivePayment"'):''):adButton('Save status','check',false,'id="adSaveStatus"'))+'</div><p class="ad-subtle">A request is not a confirmed appointment. Review refunds in Razorpay and contact the clinic team. Handle details privately.</p>';
  $('#adCloseDetail').onclick=()=>{selectedEnquiryId=null;detail.hidden=true};
  async function mutate(action,b){b.disabled=true;try{const data=await mediaRequest('/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,id,...(action==='status'?{status:$('#adEnquiryStatus').value}:{})})});appointmentRows=data.requests;if(action==='delete')selectedEnquiryId=null;renderAdminWorkspace('appointments');adToast(action==='delete'?'Request deleted.':'Request status saved.')}catch(e){adToast(e.message,'warning')}finally{b.disabled=false}}
  if($('#adSaveStatus'))$('#adSaveStatus').onclick=e=>mutate('status',e.currentTarget);
  if($('#adArchivePayment'))$('#adArchivePayment').onclick=async e=>{
   const b=e.currentTarget;b.disabled=true;
   try{const result=await mediaRequest('/api/payments?op=cancel',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({requestId:a.id,phone:a.phone})});
    selectedEnquiryId=null;await loadAppointments({render:false});renderAdminWorkspace('pending-payments');
    adToast(result.paymentStatus==='Paid'?'Payment verified. Moved to Appointments.':'Unpaid order archived. A new booking may be started.');
   }catch(error){adToast(error.message,'warning');b.disabled=false}
  };
  detail.scrollIntoView({behavior:typeof motionAllowed==='function'&&motionAllowed()?'smooth':'instant',block:'nearest'})
 }
 box.onclick=e=>{const b=e.target.closest('[data-enquiry-id]');if(b)show(b.dataset.enquiryId)};
 if(selectedEnquiryId)show(selectedEnquiryId);
}
function homepageMarkup(){
 const feature=settings.feature;
 return '<div class="ad-edit-layout">'+adPanel('Hero content','The main editorial message and carousel controls.',adField('Hero headline · one line per row','adHeroTitle',settings.title,{area:true,rows:3,max:100})+adField('Supporting copy','adHeroCopy',settings.copy,{area:true,rows:3,max:180})+adSelect('Starting specialty','adHeroFeature',features.map((f,i)=>({value:i,label:f.category})),feature)+adField('Slideshow interval (seconds)','adHeroInterval',settings.interval,{type:'number',min:6,maxValue:20})+'<div class="ad-actions">'+adButton('Save homepage','check',true,'id="adSaveHomepage"')+adLink('View website','#home','external')+'</div>')+
 adPanel('Live preview','Preview the editable hero before saving.','<div class="ad-hero-mini"><div class="ad-hero-mini-copy"><span>THE ART &amp; SCIENCE OF SURGERY</span><strong id="adHeroPreviewTitle">'+esc(settings.title.replace(/\n/g,' '))+'</strong><p id="adHeroPreviewCopy">'+esc(settings.copy)+'</p><small>Explore procedures</small></div><img id="adHeroPreviewPhoto" src="assets/'+placement('hero|'+feature+'|photo',settings.heroImages[feature]?.photo,features[feature].photo)+'" alt="Hero preview"></div><p class="ad-subtle">Real practice footage plays on the first two slides; custom images take precedence.</p>')+'</div>'+
 adPanel('Specialty slide imagery & copy','Edit the imagery, headline and supporting text for each specialty.','<div class="ad-slide-grid">'+features.map((f,i)=>'<article class="ad-slide-card"><img id="adHeroPhoto'+i+'" src="assets/'+placement('hero|'+i+'|photo',settings.heroImages[i]?.photo,f.photo)+'" alt="'+esc(f.category)+' slide"><div><h3>'+esc(f.category)+'</h3>'+(i?adField('Headline','adSlideTitle'+i,heroText(i).title,{area:true,rows:3,max:100})+adField('Supporting copy','adSlideCopy'+i,heroText(i).copy,{area:true,rows:3,max:180}):'')+adSelect('Main image','adHeroMain'+i,mediaOptions(f.category),placement('hero|'+i+'|photo',settings.heroImages[i]?.photo,f.photo))+adSelect('Featured inset','adHeroInset'+i,mediaOptions(f.category),placement('hero|'+i+'|inset',settings.heroImages[i]?.inset,f.inset))+'</div></article>').join('')+'</div><div class="ad-actions">'+adButton('Save specialty slides','check',true,'id="adSaveSlides"')+'</div>');
}
function bindHomepage(){
 const preview=()=>{const n=Number($('#adHeroFeature').value);$('#adHeroPreviewTitle').textContent=$(n?'#adSlideTitle'+n:'#adHeroTitle').value.replace(/\n/g,' ');$('#adHeroPreviewCopy').textContent=$(n?'#adSlideCopy'+n:'#adHeroCopy').value;$('#adHeroPreviewPhoto').src='assets/'+validMedia($('#adHeroMain'+n).value,features[n].photo)};
 ['adHeroTitle','adHeroCopy','adHeroFeature','adSlideTitle1','adSlideTitle2','adSlideTitle3','adSlideCopy1','adSlideCopy2','adSlideCopy3'].forEach(id=>$('#'+id).addEventListener('input',preview));
 features.forEach((f,i)=>{$('#adHeroMain'+i).onchange=()=>{$('#adHeroPhoto'+i).src='assets/'+$('#adHeroMain'+i).value;preview()}});preview();
 $('#adSaveHomepage').onclick=()=>{const title=$('#adHeroTitle').value.trim(),copy=$('#adHeroCopy').value.trim();if(!title||!copy){adToast('Please enter a headline and supporting copy.','warning');return;}adSave({title,copy,feature:Number($('#adHeroFeature').value),interval:Math.max(6,Math.min(20,Math.round(Number($('#adHeroInterval').value)||10)))},'Homepage updated.',$('#adSaveHomepage'))};
 $('#adSaveSlides').onclick=async()=>{const b=$('#adSaveSlides');b.disabled=true;try{await saveSharedMedia(Object.fromEntries(features.flatMap((f,i)=>[['hero|'+i+'|photo',$('#adHeroMain'+i).value],['hero|'+i+'|inset',$('#adHeroInset'+i).value]])));await savePublishedContent({slideText:Object.fromEntries(features.slice(1).map((_,j)=>{const i=j+1;return [i,{title:$('#adSlideTitle'+i).value.trim(),copy:$('#adSlideCopy'+i).value.trim()}]}))});adToast('Specialty slides saved to the website.')}catch(e){adToast(e.message,'warning')}finally{b.disabled=false}};
}
function procedureMarkup(){
 return '<div class="ad-edit-layout ad-procedure-layout">'+adPanel('Procedure catalogue','Select a procedure to edit its content.','<label class="ad-search">'+aIcon('search')+'<input id="adProcedureSearch" aria-label="Search procedures" placeholder="Find a procedure"></label><div class="ad-procedure-list" id="adProcedureList"></div>')+adPanel('Procedure editor','Edit the page content and card photography.','<div id="adProcedureEditor"></div>')+'</div>';
}
function bindProcedures(){
 const list=$('#adProcedureList'),editor=$('#adProcedureEditor');
 function renderList(){const q=$('#adProcedureSearch').value.toLowerCase();const rows=procedures.filter(p=>[p.title,p.category,p.group].some(v=>v.toLowerCase().includes(q)));list.innerHTML=rows.map(p=>'<button class="ad-proc-row '+(p.id===selectedProcedureId?'ad-active':'')+'" data-procedure-id="'+esc(p.id)+'"><img src="assets/'+p.image+'" alt=""><div><strong>'+esc(p.title)+'</strong><small>'+esc(p.group)+'</small></div>'+aIcon('edit',16)+'</button>').join('')||'<div class="ad-empty">No matching procedures.</div>'}
 function edit(id){selectedProcedureId=id;const p=getProcedure(id);if(!p)return;renderList();editor.innerHTML='<div class="ad-current-proc"><img id="adProcPhoto" src="assets/'+p.image+'" alt="'+esc(p.title)+' preview"><div><span class="ad-kicker">'+esc(p.group)+'</span><h3>'+esc(p.title)+'</h3><span class="ad-status ad-scheduled">Published procedure</span></div></div>'+adField('Procedure title','adProcTitle',p.title,{max:100})+adField('Short description','adProcSubtitle',p.subtitle,{max:180})+adField('Full description','adProcDesc',p.description,{area:true,rows:4,max:850})+adSelect('Card image','adProcImage',mediaOptions(p.category),p.image)+adSelect('Detail page hero','adProcHero',mediaOptions(p.category),p.hero||p.image)+'<div class="ad-actions">'+adButton('Save procedure','check',true,'id="adSaveProcedure"')+adLink('View page','/procedures/'+p.id,'external')+'</div>';
 $('#adProcImage').onchange=()=>$('#adProcPhoto').src='assets/'+$('#adProcImage').value;
 $('#adSaveProcedure').onclick=async()=>{const title=$('#adProcTitle').value.trim(),subtitle=$('#adProcSubtitle').value.trim(),description=$('#adProcDesc').value.trim();if(!title||!subtitle||!description){adToast('Complete the title, short description and full description.','warning');return;}const b=$('#adSaveProcedure');b.disabled=true;try{await saveSharedMedia({['proc|'+id+'|image']:$('#adProcImage').value,['proc|'+id+'|hero']:$('#adProcHero').value});try{await savePublishedContent({edits:{[id]:{title,subtitle,description}}})}catch(err){throw new Error('Photos were saved, but text could not be published. '+err.message)}if(routeView==='admin'&&activeAdminPage==='procedures')edit(id);adToast('Procedure content and photos published.')}catch(e){adToast(e.message,'warning')}finally{b.disabled=false}};}

 list.onclick=e=>{const el=e.target.closest('[data-procedure-id]');if(el)edit(el.dataset.procedureId)};
 $('#adProcedureSearch').oninput=renderList;edit(selectedProcedureId);
}
function mediaMarkup(){
 const slots=mediaSlots(),ready=mediaState==='ready',count=siteMedia.uploads.length;
 const status=ready?'<span class="ad-status ad-scheduled">Cloud storage connected</span>':mediaState==='loading'?'<span class="ad-status ad-contacted">Connecting to storage</span>':'<span class="ad-status ad-new">Storage unavailable</span>';
 const intro='<div class="ad-media-intro"><div><span class="ad-kicker">WEBSITE IMAGE MANAGEMENT</span><h2>Your website, your imagery.</h2><p>Upload your own photos, choose their placements and save them to the website. Updates are shared across devices.</p></div><div class="ad-media-summary"><div><strong id="adUploadCount">'+count+'</strong><span>Uploaded images</span></div><div><strong>'+slots.length+'</strong><span>Image placements</span></div>'+status+'</div></div>';
 const error=mediaState==='error'?'<div class="ad-notice">'+aIcon('media')+'<div><strong>Could not connect to media storage</strong><p>'+esc(mediaFailure)+'</p>'+adButton('Retry connection','',false,'id="adMediaRetry"')+'</div></div>':'';
 const upload=adPanel('Upload new photo','JPG, PNG or WebP · up to 4 MB each','<form id="adMediaUpload" class="ad-upload-form"><label class="ad-upload-drop" id="adUploadDrop"><input type="file" id="adUploadFile" accept="image/jpeg,image/png,image/webp" aria-label="Choose image to upload" '+(ready?'':'disabled')+'><img id="adUploadPreview" alt="Selected photo preview" hidden><div id="adUploadPrompt"><span class="ad-upload-icon">'+aIcon('plus',27)+'</span><strong>Click to upload or drag & drop</strong><small>Choose a photo from your device</small></div></label><div class="ad-upload-file" id="adUploadFileName">No photo selected</div>'+adField('Image name (optional)','adUploadName','',{max:120})+adSelect('Category','adUploadCategory',['Custom','Face','Body','Reconstructive','Hair & skin','Care journey','Doctor portrait','Website branding'].map(v=>({value:v,label:v})),'Custom')+'<button type="submit" id="adUploadSubmit" class="ad-btn ad-primary" '+(ready?'':'disabled')+'>'+aIcon('plus',17)+' Upload to library</button><p class="ad-subtle">Only upload images you have permission to use. Avoid identifiable patient photos without appropriate consent.</p></form>',status);
 const assignment=adPanel('Change a website image','Select a placement, then choose the replacement.','<div class="ad-field"><label for="adPlacementGroup">Website section</label><select id="adPlacementGroup">'+[...new Set(slots.map(s=>s.group))].map(g=>'<option>'+esc(g)+'</option>').join('')+'</select></div><div id="adPlacementSelect"></div><div class="ad-image-compare"><div><span>CURRENT ON WEBSITE</span><img id="adCurrentImage" alt="Current image"></div><div><span>REPLACEMENT PREVIEW</span><img id="adReplacementImage" alt="Selected replacement"></div></div>'+adSelect('Choose replacement from library','adReplacementFile',mediaCatalog.map(m=>({value:m.file,label:m.name})),activeSlotImage(slots[0]))+'<div class="ad-actions">'+adButton('Save to website','check',true,'id="adPublishImage" '+(ready?'':'disabled'))+adButton('Use original image','',false,'id="adRestoreImage"')+'</div><p class="ad-subtle" id="adPlacementNote">Choose a new image, review the preview, then save your changes.</p>');
 const gallery=adPanel('Image library','Browse, search and select any built-in or uploaded image.','<div class="ad-toolbar"><label class="ad-search">'+aIcon('search')+'<input id="adMediaSearch" placeholder="Search images by name or category" aria-label="Search media"></label>'+adSelect('Filter','adMediaFilter',[{value:'All',label:'All images'},...['Upload','Hero','Procedure','Clinical','Profile','Brand'].map(v=>({value:v,label:v==='Upload'?'My uploads':v}))],'All')+'</div><div id="adMediaGrid" class="ad-media-grid"></div>',adLink('View website','#home','external'));
 return intro+error+'<div class="ad-edit-layout ad-media-layout">'+upload+assignment+'</div>'+gallery;
}
function bindMedia(){
 const grid=$('#adMediaGrid'),form=$('#adMediaUpload'),fileInput=$('#adUploadFile'),drop=$('#adUploadDrop'),slots=mediaSlots(),group=$('#adPlacementGroup'),replace=$('#adReplacementFile');let file=null,objectUrl=null,selectedSlot=slots[0],busy=false;
 function gallery(){const q=$('#adMediaSearch').value.toLowerCase(),f=$('#adMediaFilter').value;const items=mediaCatalog.filter(m=>(f==='All'||m.type===f)&&[m.name,m.category,m.type].some(v=>String(v).toLowerCase().includes(q)));grid.innerHTML=items.map(m=>'<article class="ad-media-card '+(replace.value===m.file?'ad-media-selected':'')+'"><img src="'+mediaUrl(m.file)+'" alt="'+esc(m.name)+'" loading="lazy"><div><strong title="'+esc(m.name)+'">'+esc(m.name)+'</strong><span>'+esc(m.type==='Upload'?'My upload':m.type)+' · '+esc(m.category)+'</span><button class="ad-btn ad-use-image" data-media-file="'+m.file+'">'+(replace.value===m.file?'Selected for placement':'Use this image')+'</button></div></article>').join('')||'<div class="ad-empty">No matching images. Upload your first photo or change the filter.</div>'}
 function selected(){const image=activeSlotImage(selectedSlot);$('#adCurrentImage').src=mediaUrl(image);replace.value=image;$('#adReplacementImage').src=mediaUrl(image);$('#adPublishImage').disabled=mediaState!=='ready'||busy;$('#adRestoreImage').disabled=mediaState!=='ready'||busy;$('#adPlacementNote').textContent=siteMedia.placements[selectedSlot.key]?'Published image · saved to the website.':'Original default image.';gallery()}
 function selectGroup(){const options=slots.filter(s=>s.group===group.value);$('#adPlacementSelect').innerHTML=adSelect('Image placement','adPlacementSlot',options.map(s=>({value:s.key,label:s.label})),options[0].key);selectedSlot=options[0];$('#adPlacementSlot').onchange=()=>{selectedSlot=slots.find(s=>s.key===$('#adPlacementSlot').value);selected()};selected()}
 function choose(ref){replace.value=ref;$('#adReplacementImage').src=mediaUrl(ref);$('#adPlacementNote').textContent=ref===activeSlotImage(selectedSlot)?'This image is already shown in the selected placement.':'Ready to save — replacement not yet published.';gallery()}
 function repopulate(){replace.innerHTML=mediaCatalog.map(m=>'<option value="'+m.file+'">'+esc(m.name)+'</option>').join('')}
 group.onchange=selectGroup;replace.onchange=()=>choose(replace.value);
 grid.onclick=e=>{const b=e.target.closest('[data-media-file]');if(!b)return;choose(b.dataset.mediaFile);$('#adPlacementSelect').scrollIntoView({behavior:'smooth',block:'center'})};
 $('#adMediaSearch').oninput=gallery;$('#adMediaFilter').onchange=gallery;
 function setFile(f){if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl=null;file=null;$('#adUploadPreview').hidden=true;$('#adUploadPrompt').hidden=false;$('#adUploadFileName').textContent='No photo selected';if(!f)return;if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>4*1024*1024||!f.size){fileInput.value='';adToast('Choose a JPG, PNG or WebP photo smaller than 4 MB.','warning');return}file=f;objectUrl=URL.createObjectURL(file);$('#adUploadPreview').src=objectUrl;$('#adUploadPreview').hidden=false;$('#adUploadPrompt').hidden=true;$('#adUploadFileName').textContent=f.name+' · '+(f.size/1024/1024).toFixed(2)+' MB';if(!$('#adUploadName').value)$('#adUploadName').value=f.name.replace(/\.[^.]+$/,'')}
 fileInput.onchange=()=>setFile(fileInput.files[0]);drop.ondragover=e=>{e.preventDefault();drop.classList.add('ad-dragover')};drop.ondragleave=()=>drop.classList.remove('ad-dragover');drop.ondrop=e=>{e.preventDefault();drop.classList.remove('ad-dragover');if(mediaState==='ready')setFile(e.dataTransfer.files[0])};
 form.onsubmit=async e=>{e.preventDefault();if(!file){adToast('Choose an image first.','warning');return}if(busy)return;const b=$('#adUploadSubmit');busy=true;b.disabled=true;b.textContent='Uploading…';try{const body=new FormData();body.append('file',file);body.append('name',$('#adUploadName').value||file.name);body.append('category',$('#adUploadCategory').value);const data=await mediaRequest('/api/media/upload',{method:'POST',body});useSiteMedia(data);if(!form.isConnected)return;repopulate();$('#adUploadCount').textContent=String(siteMedia.uploads.length);fileInput.value='';setFile(null);$('#adUploadName').value='';$('#adMediaFilter').value='Upload';$('#adMediaSearch').value='';choose(data.uploaded);adToast('Photo uploaded. Choose the placement and save to website.')}catch(e){adToast(e.message,'warning')}finally{busy=false;b.disabled=false;b.innerHTML=aIcon('plus',17)+' Upload to library'}};
 async function publish(ref){if(busy)return;const b=$('#adPublishImage'),key=selectedSlot.key;busy=true;b.disabled=true;b.textContent='Saving…';try{await saveSharedMedia({[key]:ref});if(form.isConnected){selected();adToast('Image saved to website — visible across devices.')}}catch(e){adToast(e.message,'warning')}finally{busy=false;b.disabled=mediaState!=='ready';if(form.isConnected)$('#adRestoreImage').disabled=mediaState!=='ready';b.innerHTML=aIcon('check',17)+' Save to website'}}
 $('#adPublishImage').onclick=()=>publish(replace.value);$('#adRestoreImage').onclick=()=>choose(selectedSlot.fallback);
 if($('#adMediaRetry'))$('#adMediaRetry').onclick=()=>{mediaState='loading';renderAdminWorkspace('media');loadSiteMedia()};
 selectGroup();
}
function faqMarkup(){return adPanel('Patient FAQs','Edit the frequently asked questions displayed on the website.','<div id="adFaqList"></div><div class="ad-actions">'+adButton('Add question','plus',false,'id="adAddFaq"')+adButton('Save FAQs','check',true,'id="adSaveFaq"')+adLink('View FAQs','#faqs','external')+'</div>')}
function bindFaqs(){
 let draft=settings.faqs.map(f=>({...f}));
 const list=$('#adFaqList');
 // Use scoped DOM queries to avoid other admin inputs.
 function render(){list.innerHTML=draft.map((f,i)=>'<article class="ad-faq-item"><div class="ad-detail-head"><span class="ad-kicker">QUESTION '+String(i+1).padStart(2,'0')+'</span><button class="ad-link-btn" data-remove-faq="'+i+'">Remove</button></div>'+adField('Question','adFaqQ'+i,f.q,{max:180})+adField('Answer','adFaqA'+i,f.a,{area:true,rows:3,max:900})+'</article>').join('')}
 function read(){draft=Array.from(list.querySelectorAll('.ad-faq-item')).map(el=>({q:el.querySelector('input').value,a:el.querySelector('textarea').value}))}
 list.onclick=e=>{const b=e.target.closest('[data-remove-faq]');if(!b)return;read();draft.splice(Number(b.dataset.removeFaq),1);render()};
 $('#adAddFaq').onclick=()=>{read();draft.push({q:'',a:''});render();list.lastElementChild.querySelector('input').focus()};
 $('#adSaveFaq').onclick=()=>{read();if(!draft.length||draft.some(f=>!f.q.trim()||!f.a.trim())){adToast('Keep at least one question and complete each answer.','warning');return;}adSave({faqs:draft.map(f=>({q:f.q.trim(),a:f.a.trim()}))},'FAQs updated.',$('#adSaveFaq'))};
 render();
}
function profileMarkup(){const p=settings.profile;return '<div class="ad-edit-layout">'+adPanel('Doctor profile','Edit the professional title and about-section copy.',adField('Professional designation','adProfileRole',p.role,{max:180})+adField('Biography','adProfileBio',p.bio,{area:true,rows:6,max:1500})+'<div class="ad-actions">'+adButton('Save profile','check',true,'id="adSaveProfile"')+adLink('View about section','#about','external')+'</div>')+adPanel('Clinic contact','Update the displayed contact and phone links.',adField('Clinic / hospital location','adClinic',p.clinic,{max:200})+adField('Clinic phone (include + country code)','adClinicPhone',p.phone,{max:24,type:'tel'})+'<div class="ad-profile-photo"><img src="assets/'+placement('section|doctor',null,'doctor.webp')+'" alt="Dr. Samik Sharma"><div><strong>Dr. Samik Sharma</strong><small>Current website portrait</small></div></div><div class="ad-actions">'+adButton('Save contact details','check',true,'id="adSaveContact"')+'</div>')+'</div>'}
function bindProfile(){
 $('#adSaveProfile').onclick=()=>{const role=$('#adProfileRole').value.trim(),bio=$('#adProfileBio').value.trim();if(!role||!bio){adToast('Complete both profile fields.','warning');return;}adSave({profile:{role,bio}},'Doctor profile updated.',$('#adSaveProfile'))};
 $('#adSaveContact').onclick=()=>{const clinic=$('#adClinic').value.trim(),phone=$('#adClinicPhone').value.trim();if(!clinic||!/^\+[0-9 ()-]+$/.test(phone)||phone.replace(/\D/g,'').length<7||phone.replace(/\D/g,'').length>15){adToast('Enter a valid clinic location and phone.','warning');return;}adSave({profile:{clinic,phone}},'Contact details updated.',$('#adSaveContact'))};
}
function settingsMarkup(){return '<div class="ad-edit-layout">'+adPanel('Appointment popup','Control the automatic consultation prompt.','<label class="ad-switch-row"><div><strong>Show automatically on entry</strong><p>Opens once per page load, including on refresh.</p></div><input id="adPopupEnabled" type="checkbox" '+(settings.popupEnabled?'checked':'')+'></label>'+adField('Delay after entry (seconds)','adPopupDelay',settings.popupDelay,{type:'number',min:1,maxValue:30})+'<div class="ad-actions">'+adButton('Save settings','check',true,'id="adSaveSettings"')+'</div>')+adPanel('Live website','Account and data handling.','<div class="ad-setting-item"><span class="ad-status ad-scheduled">Password-protected admin</span><p>Admin access is verified by the server before content or media can be changed.</p></div><div class="ad-setting-item"><strong>Content storage</strong><p>Image and content changes are published to the live website across devices.</p></div><div class="ad-setting-item"><strong>Consultation inbox</strong><p>When enabled, the Book Appointment form stores contact details, optional age and preferred date, brief concern and consent in the private inbox. When paused, online submission is disabled; the separate WhatsApp and call links remain available.</p></div><label class="ad-switch-row"><div><strong>Accept website callback requests</strong><p>Enable only after the practice has approved the privacy notice, contact number and hosting plan.</p></div><input id="adRequestsEnabled" type="checkbox" '+(settings.acceptRequests?'checked':'')+'></label><div class="ad-actions">'+adButton('Save inbox setting','check',true,'id="adSaveInbox"')+'</div><div class="ad-actions">'+adButton('Restore default text','',false,'id="adResetContent"')+'</div>')+'</div>'}
function bindSettings(){
 $('#adSaveSettings').onclick=()=>adSave({popupEnabled:$('#adPopupEnabled').checked,popupDelay:Math.max(1,Math.min(30,Math.round(Number($('#adPopupDelay').value)||4)))},'Popup settings updated.',$('#adSaveSettings'));
 $('#adSaveInbox').onclick=()=>{const acceptRequests=$('#adRequestsEnabled').checked;if(acceptRequests&&!settings.acceptRequests&&!confirm('Enable private website callback collection? Confirm that the practice has approved its privacy notice, contact number, data handling and hosting plan.'))return;adSave({acceptRequests},acceptRequests?'Consultation inbox enabled.':'Consultation inbox paused.',$('#adSaveInbox'))};
 $('#adResetContent').onclick=async()=>{if(!confirm('Restore the original text and popup settings on the live website? Published photos, inbox activation and consultation requests will be preserved.'))return;if(await adSave({},'Original content restored.',$('#adResetContent'),true)){renderAdminWorkspace('settings');adToast('Original content restored and published.')}};
}
function caseImageUrl(ref){return ref?'/api/media?op=case-asset&file='+encodeURIComponent(ref):''}
function clipPosterUrl(ref){return ['clip-hairline-planning.mp4','clip-world-surgery-day.mp4'].includes(ref)?'/api/media?op=clip-poster&file='+encodeURIComponent(ref):''}
const treatmentOptions=()=>[{value:'',label:'Unassigned — homepage only'},...procedures.map(p=>({value:p.id,label:p.group+' — '+p.title}))];
function resultsAdminMarkup(){
 const cases=siteMedia.cases||[];
 if(mediaState!=='ready')return adPanel('Media storage is not ready',mediaFailure||'Wait for site media to load.',adButton('Retry loading','',true,'id="adResultRetry"'));
 const items=cases.map(c=>'<button type="button" class="ad-case-item" data-case-id="'+esc(c.id)+'"><span class="ad-case-thumb"><img src="'+esc(caseImageUrl(c.before))+'" alt=""><img src="'+esc(caseImageUrl(c.after))+'" alt=""></span><span><strong>'+esc(c.title)+'</strong><small>'+esc(getProcedure(c.procedure)?.title||c.category)+' · '+(c.published?'Published':'Private draft')+'</small></span><span aria-hidden="true">›</span></button>').join('');
 return '<div class="ad-edit-layout">'+adPanel('Before & after cases','Only published, consent-confirmed pairs appear on the website.','<div class="ad-case-list">'+items+'</div><div class="ad-actions">'+adButton('Add new case','plus',true,'id="adCaseNew"')+'</div>')+adPanel('Case editor','Upload two photographs from the same patient, with identifying details already blurred or cropped.','<div id="adCaseEditor"></div>')+'</div>'+treatmentVideosAdminMarkup();
}
function bindResultsAdmin(){
 if($('#adResultRetry')){$('#adResultRetry').onclick=()=>loadSiteMedia();return;}
 bindTreatmentVideosAdmin();
 const editor=$('#adCaseEditor');let id=null,urls=[],busy=false;
 const categories=['Face','Body','Reconstructive','Hair & skin'].map(value=>({value,label:value}));
 const clearUrls=()=>{urls.forEach(URL.revokeObjectURL);urls=[]};
 function edit(caseId){
  if(busy)return;clearUrls();id=caseId;
  const c=(siteMedia.cases||[]).find(x=>x.id===caseId)||{title:'',category:'Face',before:'',after:'',published:false,consent:false};
  editor.innerHTML=adField('Case label (no patient name)','adCaseTitle',c.title,{max:100})+adSelect('Procedure category','adCaseCategory',categories,c.category)+adSelect('Specific treatment','adCaseProcedure',treatmentOptions(),c.procedure||'')+adSelect('Comparison layout','adCaseCompare',[{value:'split',label:'Adjustable split slider (different angles)'},{value:'wipe',label:'Overlay slider (matched angles)'}],c.compare||'split')+'<div class="ad-case-previews">'+['before','after'].map(kind=>'<div><label for="adCase'+kind+'"> '+kind.charAt(0).toUpperCase()+kind.slice(1)+'</label><div class="ad-case-preview">'+(c[kind]?'<img src="'+esc(caseImageUrl(c[kind]))+'" id="adCasePreview'+kind+'" alt="'+kind+' photo">':'<img hidden id="adCasePreview'+kind+'" alt="'+kind+' photo"><span>Choose an image</span>')+'</div><input type="file" id="adCase'+kind+'" accept="image/jpeg,image/png,image/webp"></div>').join('')+'</div><p class="ad-subtle">Photos are resized and stripped of metadata before private upload. Use already anonymised images; no automatic face blur is applied to new uploads.</p><label class="ad-case-consent"><input type="checkbox" id="adCaseConsent" '+(c.consent?'checked':'')+'> I confirm these are genuine matched photos, identifying details are removed, and the patient has given permission for public website use.</label><label class="ad-case-consent"><input type="checkbox" id="adCasePublish" '+(c.published?'checked':'')+'> Publish this case on the public website</label><div class="ad-actions">'+adButton('Save case','check',true,'id="adCaseSave"')+(caseId?adButton('Remove case','',false,'id="adCaseRemove"'):'')+'</div><p id="adCaseError" class="ad-subtle" role="status"></p>';
  ['before','after'].forEach(kind=>$('#adCase'+kind).onchange=()=>{
   const file=$('#adCase'+kind).files[0];if(!file)return;
   const url=URL.createObjectURL(file);urls.push(url);const img=$('#adCasePreview'+kind);img.src=url;img.hidden=false;img.parentElement.querySelector('span')?.remove();$('#adCaseConsent').checked=false;
  });
  $('#adCaseProcedure').onchange=()=>{const p=getProcedure($('#adCaseProcedure').value);if(p)$('#adCaseCategory').value=p.category;$('#adCaseConsent').checked=false;};
  $('#adCaseSave').onclick=async()=>{
   if(busy)return;
   const b=$('#adCaseSave'),title=$('#adCaseTitle').value.trim(),procedure=$('#adCaseProcedure').value,category=getProcedure(procedure)?.category||$('#adCaseCategory').value,consent=$('#adCaseConsent').checked,published=$('#adCasePublish').checked;
   const status=$('#adCaseError');if(!title||published&&!consent){status.textContent='Enter a case label and confirm consent before publishing.';return;}
   if(!c.before&&!$('#adCasebefore').files[0]||!c.after&&!$('#adCaseafter').files[0]){status.textContent='Choose both before and after photographs.';return;}
   if((/^case-(facial|nasal-profile|male-chest|thigh|lower-face)-/.test(c.before||'')||/^case-(facial|nasal-profile|male-chest|thigh|lower-face)-/.test(c.after||''))&&Boolean($('#adCasebefore').files[0])!==Boolean($('#adCaseafter').files[0])){status.textContent='Upload both images together when replacing the original matched case.';return;}
   busy=true;b.disabled=true;status.textContent='Preparing images and saving…';
   try{
    const pair={};
    for(const kind of ['before','after']){
     const file=$('#adCase'+kind).files[0];pair[kind]=file?await uploadCasePhoto(file):c[kind];
    }
    const data=await mediaRequest('/api/media?op=cases',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'save',case:{id:id||undefined,title,category,procedure,compare:$('#adCaseCompare').value,...pair,consent,published}})});
    siteMedia.cases=data.cases;document.dispatchEvent(new Event('practice-media-ready'));clearUrls();renderAdminWorkspace('results');adToast(published?'Case published to the website.':'Private draft saved.');
   }catch(e){status.textContent=e.message}
   finally{busy=false;b.disabled=false}
  };
  if(caseId)$('#adCaseRemove').onclick=async()=>{
   if(busy||!confirm('Remove this case from the gallery? The uploaded photos will no longer be published.'))return;
   busy=true;try{const data=await mediaRequest('/api/media?op=cases',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'remove',id:caseId})});siteMedia.cases=data.cases;document.dispatchEvent(new Event('practice-media-ready'));clearUrls();renderAdminWorkspace('results');adToast('Case removed from the gallery.')}catch(e){$('#adCaseError').textContent=e.message}finally{busy=false}
  };
 }
 $('#adCaseNew').onclick=()=>edit(null);
 $$('.ad-case-item').forEach(b=>b.onclick=()=>edit(b.dataset.caseId));
 edit((siteMedia.cases||[])[0]?.id||null);
}
function treatmentVideosAdminMarkup(){
 const rows=(siteMedia.clips||[]).map(c=>'<button type="button" class="ad-case-item" data-clip-id="'+esc(c.id)+'"><span><strong>'+esc(c.title)+'</strong><small>'+esc(getProcedure(c.procedure)?.title||(c.area==='hair'?'Hairline planning':c.area==='practice'?'Practice footage':'Treatment'))+' · '+(c.published?'Published':'Private draft')+'</small></span><span aria-hidden="true">›</span></button>').join('');
 return '<div class="ad-edit-layout ad-treatment-videos">'+adPanel('Treatment videos','Upload compressed, approved MP4 clips to a specific treatment page.','<div class="ad-case-list">'+rows+'</div><div class="ad-actions">'+adButton('Add video','plus',true,'id="adClipNew"')+'</div>')+adPanel('Video editor','Choose the correct procedure and confirm the video is safe for public viewing.','<div id="adClipEditor"></div>')+'</div>';
}
function bindTreatmentVideosAdmin(){
 const root=$('#adClipEditor');if(!root)return;
 let busy=false;
 function edit(id){
  if(busy)return;
  const c=(siteMedia.clips||[]).find(x=>x.id===id)||{title:'',procedure:'',file:'',published:false,consent:false};
  root.innerHTML=adField('Video title (no patient name)','adClipTitle',c.title,{max:100})+adSelect('Specific treatment','adClipProcedure',(c.area?treatmentOptions():treatmentOptions().slice(1)),c.procedure||'')+(c.file?'<video class="ad-clip-preview" controls playsinline preload="'+(clipPosterUrl(c.file)?'none':'metadata')+'" '+(clipPosterUrl(c.file)?'poster="'+esc(clipPosterUrl(c.file))+'" ':'')+'src="/api/media?op=clip-asset&amp;file='+esc(c.file)+'"></video>':'')+'<label class="ad-field"><span>MP4 (up to 4 MB; compress and remove identifying details first)</span><input type="file" id="adClipFile" accept="video/mp4,.mp4"></label><label class="ad-case-consent"><input type="checkbox" id="adClipConsent" '+(c.consent?'checked':'')+'> I confirm the selected treatment or anatomical label is correct, the clip is de-identified and the practice has permission to publish it.</label><label class="ad-case-consent"><input type="checkbox" id="adClipPublish" '+(c.published?'checked':'')+'> Publish on the website</label><div class="ad-actions">'+adButton('Save video','check',true,'id="adClipSave"')+(id?adButton('Remove video','',false,'id="adClipRemove"'):'')+'</div><p class="ad-subtle" role="status" id="adClipStatus"></p>';
  const clearConsent=()=>$('#adClipConsent').checked=false;$('#adClipFile').onchange=clearConsent;$('#adClipProcedure').onchange=clearConsent;
  $('#adClipSave').onclick=async()=>{
   const status=$('#adClipStatus'),title=$('#adClipTitle').value.trim(),procedure=$('#adClipProcedure').value,published=$('#adClipPublish').checked,consent=$('#adClipConsent').checked,selected=$('#adClipFile').files[0],button=$('#adClipSave');
   if(busy)return;if(!title||(!procedure&&(!c.area||selected))||(!c.file&&!selected)||published&&!consent||selected&&!consent){status.textContent='Choose a treatment, title, video and confirm permission and anonymisation.';return}
   if(selected&&selected.size>4*1024*1024){status.textContent='Compress the MP4 to 4 MB or less before uploading.';return}
   busy=true;button.disabled=true;status.textContent='Saving video…';
   try{
    let file=c.file;if(selected){const data=new FormData();data.append('file',selected);data.append('deidentified','true');file=(await mediaRequest('/api/media?op=clip-upload',{method:'POST',body:data})).file}
    const data=await mediaRequest('/api/media?op=clips',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'save',clip:{id:id||undefined,title,procedure,file,published,consent}})});
    siteMedia.clips=data.clips;document.dispatchEvent(new Event('practice-media-ready'));renderAdminWorkspace('results');adToast(published?'Treatment video published.':'Private video saved.');
   }catch(e){status.textContent=e.message}finally{busy=false;button.disabled=false}
  };
  if(id)$('#adClipRemove').onclick=async()=>{if(busy||!confirm('Remove this video from the live treatment page?'))return;busy=true;try{const data=await mediaRequest('/api/media?op=clips',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'remove',id})});siteMedia.clips=data.clips;document.dispatchEvent(new Event('practice-media-ready'));renderAdminWorkspace('results');adToast('Video removed from the website.')}catch(e){$('#adClipStatus').textContent=e.message}finally{busy=false}};
 }
 $('#adClipNew').onclick=()=>edit(null);$$('[data-clip-id]').forEach(b=>b.onclick=()=>edit(b.dataset.clipId));edit((siteMedia.clips||[])[0]?.id||null);
}
async function uploadCasePhoto(file){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Choose a JPEG, PNG or WebP.');
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();img.src=url;await img.decode();
  const ratio=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight)),canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio));
  const ctx=canvas.getContext('2d');ctx.fillStyle='#f8f5f3';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.86));
  if(!blob||blob.type!=='image/webp'||blob.size>4*1024*1024)throw Error('Image could not be prepared. Try a smaller photo.');
  const form=new FormData();form.append('file',blob,'anonymised-photo.webp');
  const result=await mediaRequest('/api/media?op=case-upload',{method:'POST',body:form});return result.file;
 }finally{URL.revokeObjectURL(url)}
}

const adminPageBuilders={overview:overviewMarkup,appointments:appointmentsMarkup,'pending-payments':pendingPaymentsMarkup,homepage:homepageMarkup,procedures:procedureMarkup,media:mediaMarkup,results:resultsAdminMarkup,faqs:faqMarkup,profile:profileMarkup,settings:settingsMarkup};
const adminPageBinders={appointments:bindAppointments,'pending-payments':bindAppointments,homepage:bindHomepage,procedures:bindProcedures,media:bindMedia,results:bindResultsAdmin,faqs:bindFaqs,profile:bindProfile,settings:bindSettings};
function renderWorkspace(section='overview'){
 if(!Object.hasOwn(adminPageBuilders,section))section='overview';activeAdminPage=section;
 const title=adminSections.find(x=>x[0]===section)[1];
 const descriptions={overview:'Manage your website and consultation workflow.',appointments:'Review paid requests and organise follow-ups.','pending-payments':'Review unpaid and failed payment requests separately.',homepage:'Manage the first impression of your practice.',procedures:'Edit the content and media of your surgery pages.',media:'Upload, preview and publish the website’s imagery.',results:'Manage consented comparisons and treatment videos.',faqs:'Manage patient education and frequently asked questions.',profile:'Maintain your professional information and clinic details.',settings:'Manage website and consultation popup behaviour.'};
 const groups=['Workspace','Website content','Configuration'];
 $('#adminView').innerHTML='<div class="ad-shell"><aside class="ad-sidebar" id="adminNavigation"><a class="ad-brand" href="#admin"><img class="ad-brand-mark" src="assets/'+placement('section|logo',null,'ss-aesthetics-logo.svg')+'" alt="SS Aesthetics"><div><strong>Samik Sharma</strong><small>Practice Studio</small></div></a><div class="ad-side-label">ADMIN WORKSPACE</div><nav class="ad-nav" aria-label="Admin navigation">'+groups.map(g=>'<div class="ad-nav-group"><span>'+esc(g)+'</span>'+adminSections.filter(x=>x[2]===g).map(([id,label])=>'<a href="#admin/'+id+'" class="'+(id===section?'ad-nav-active':'')+'" '+(id===section?'aria-current="page"':'')+'>'+aIcon(id,19)+'<span>'+esc(label)+'</span></a>').join('')+'</div>').join('')+'</nav><div class="ad-side-bottom"><div class="ad-preview-label"><i></i> Protected workspace</div><a href="#home" class="ad-public-link">'+aIcon('external',18)+' View website</a></div></aside><button type="button" class="ad-menu-scrim" aria-label="Close admin navigation" tabindex="-1"></button><div class="ad-main"><div class="ad-topbar"><div class="ad-top-left"><button class="ad-mobile-toggle" id="adMenuToggle" aria-expanded="false" aria-label="Toggle admin navigation" aria-controls="adminNavigation">'+aIcon('menu')+'</button><span class="ad-breadcrumb"><span class="ad-breadcrumb-prefix">Practice Studio <b>/</b> </span>'+esc(title)+'</span></div><div class="ad-top-right"><span class="ad-mode-pill">Admin workspace</span>'+adLink('View website','#home','external')+'<span class="ad-owner-avatar" title="Practice admin">SS</span></div></div><div class="ad-content"><div class="ad-page-head"><div><span class="ad-kicker">PRACTICE MANAGEMENT</span><h1>'+esc(title)+'</h1><p>'+esc(descriptions[section])+'</p></div>'+(section==='overview'?'<span class="ad-today">'+aIcon('clock',17)+' '+esc(new Date().toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}))+'</span>':'')+'</div>'+(['homepage','procedures','faqs','profile','settings'].includes(section)&&contentState!=='ready'?'<div class="ad-notice"><div><strong>'+esc(contentState==='loading'?'Loading live content…':'Published content could not be loaded')+'</strong><p>'+esc(contentFailure||'Wait for the current site settings before editing.')+'</p></div></div>':'')+adminPageBuilders[section]()+'<p class="ad-bottom-note">Protected admin workspace · Content and media are published to the live website · Consultation details remain private</p></div></div><div id="adToast" role="status" class="ad-toast" hidden></div></div>';
 const setAdminMenu=open=>{const shell=$('.ad-shell'),toggle=$('#adMenuToggle');shell.classList.toggle('ad-menu-open',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close admin navigation':'Open admin navigation')};
 $('#adMenuToggle').onclick=()=>setAdminMenu(!$('.ad-shell').classList.contains('ad-menu-open'));
 $('.ad-menu-scrim').onclick=()=>setAdminMenu(false);
 $('.ad-shell').onkeydown=e=>{if(e.key==='Escape'&&$('.ad-shell').classList.contains('ad-menu-open')){setAdminMenu(false);$('#adMenuToggle').focus()}};
 $$('.ad-sidebar a').forEach(a=>a.addEventListener('click',()=>setAdminMenu(false)));
 if(section==='overview')$$('[data-enquiry-id]').forEach(b=>b.onclick=()=>{selectedEnquiryId=b.dataset.enquiryId;location.hash='admin/appointments'});
 $$('[data-refresh-requests]').forEach(b=>b.onclick=()=>{loadAppointments();renderAdminWorkspace(activeAdminPage)});
 if(adminPageBinders[section])adminPageBinders[section]();
}

// Vercel: access is verified by the API, not by a client-side flag.
let adminSession=null, adminSessionPromise=null,adminAccessFailure='';
async function loadAdminSession({signal}={}){
 if(adminSessionPromise)return adminSessionPromise;
 adminSessionPromise=mediaRequest('/api/admin-session',{signal}).then(session=>{adminSession=session;adminAccessFailure='';}).catch(error=>{adminSession={authenticated:false,configured:null};adminAccessFailure='Could not check admin access. Please try again.';}).finally(()=>{adminSessionPromise=null;});
 return adminSessionPromise;
}
async function prepareAuthenticatedWorkspace(){
 // Load private media and (for inbox sections) requests before replacing the
 // sign-in card. This prevents three successive workspace repaints.
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),5000);
 const opts={render:false,signal:controller.signal};
 const jobs=[loadSiteMedia(opts)];
 if(['overview','appointments','pending-payments'].includes(activeAdminPage))jobs.push(loadAppointments(opts));
 await Promise.allSettled(jobs);
 clearTimeout(timeout);
 if(routeView==='admin'&&adminSession?.authenticated){applySharedImages({animate:false,detail:false});renderAdminWorkspace(activeAdminPage);}
}

function adminGate(section, message=''){
 activeAdminPage=Object.hasOwn(adminPageBuilders,section)?section:'overview';
 const configured=adminSession?.configured;
 $('#adminView').innerHTML='<div class="ad-auth-screen"><div class="ad-auth-card"><a class="brand" href="#home"><img class="brand-logo" src="assets/ss-aesthetics-logo.svg" alt="SS Aesthetics"></a><p class="ad-kicker">PRACTICE STUDIO</p><h1>Administration</h1><p>Sign in to manage website content, images and consultation requests.</p>'+(adminSession===null?'<p role="status">Checking admin access…</p>':adminAccessFailure?'<p role="status">'+esc(adminAccessFailure)+'</p><button id="adRetryAccess" class="ad-btn ad-primary">Try again</button>':configured===false?'<p role="status">Admin access is not configured correctly. The site administrator must set ADMIN_ACCESS_KEY to a 64-character hexadecimal key in Vercel Production and redeploy.</p>':'<form id="adLoginForm"><label for="adAccessKey">Practice access key</label><input id="adAccessKey" type="password" autocomplete="current-password" required maxlength="64"><button type="submit" class="ad-btn ad-primary">Sign in</button></form>')+'<p id="adLoginStatus" role="alert">'+esc(message)+'</p><a href="#home">Return to website</a></div></div>';
 const retry=$('#adRetryAccess');if(retry)retry.onclick=()=>{adminSession=null;adminAccessFailure='';renderAdminWorkspace(activeAdminPage)};
 const form=$('#adLoginForm');
 if(form)form.onsubmit=async e=>{
  e.preventDefault();
  const button=form.querySelector('button'),field=$('#adAccessKey');
  button.disabled=true;
  try{
   const session=await mediaRequest('/api/admin-session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'login',key:field.value})});
   field.value='';adminSession=session;
   if(routeView==='admin')await prepareAuthenticatedWorkspace()
  }catch(error){field.value='';$('#adLoginStatus').textContent=error.message;button.disabled=false}
 };
}
function renderAdminWorkspace(section='overview'){
 activeAdminPage=Object.hasOwn(adminPageBuilders,section)?section:'overview';
 if(adminSession?.authenticated){
  if(['overview','appointments','pending-payments'].includes(activeAdminPage)&&appointmentState==='idle')loadAppointments();
  renderWorkspace(activeAdminPage);
  const top=$('.ad-top-right');
  if(top){const logout=document.createElement('button');logout.className='ad-btn';logout.textContent='Sign out';logout.onclick=async()=>{try{await mediaRequest('/api/admin-session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'logout'})});adminSession={authenticated:false,configured:true};appointmentRows=[];appointmentState='idle';appointmentError='';selectedEnquiryId=null;adminGate(activeAdminPage);await loadSiteMedia()}catch(error){adToast(error.message,'warning')}};top.append(logout)}
  return;
 }
 if(adminSession===null&&adminSessionPromise)return;
 adminGate(activeAdminPage);
 if(adminSession===null){
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),5000);
  loadAdminSession({signal:controller.signal}).then(async()=>{clearTimeout(timeout);if(routeView!=='admin')return;if(adminSession?.authenticated)await prepareAuthenticatedWorkspace();else adminGate(activeAdminPage)});
 }
}
