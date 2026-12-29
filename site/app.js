'use strict';
const procedures=[
 {"id":"rhinoplasty","title":"Rhinoplasty","category":"Face","group":"Facial Aesthetic Surgery","image":"clinical-rhinoplasty.webp","subtitle":"Nose reshaping, thoughtfully considered.","description":"Explore an individualised approach to nose reshaping, function and facial balance.","hero":"editorial-face-assessment.webp"},
 {"id":"face-neck-lift","title":"Facelift & neck lift","category":"Face","group":"Facial Aesthetic Surgery","image":"clinical-face-neck-lift.webp","subtitle":"Facial rejuvenation, carefully planned.","description":"Discuss facial and neck rejuvenation options, individual goals and the surgical consultation."},
 {"id":"eyelid-surgery","title":"Blepharoplasty (eyelid surgery)","category":"Face","group":"Facial Aesthetic Surgery","image":"clinical-eyelid-surgery.webp","subtitle":"Individualised eyelid surgery.","description":"Explore your eyelid concerns and discuss whether surgery may be suitable."},
 {"id":"otoplasty","title":"Otoplasty","category":"Face","group":"Facial Aesthetic Surgery","image":"clinical-consultation.webp","subtitle":"Ear shape and proportion.","description":"Discuss concerns about ear shape and appearance and explore individual options.","generalImage":true},
 {"id":"thread-lifts","title":"Thread lifts","category":"Face","group":"Facial Aesthetic Surgery","image":"clinical-skin-assessment.webp","subtitle":"Consultation-led facial aesthetics.","description":"Discuss facial aesthetic concerns and the suitability of thread lift treatment.","generalImage":true},
 {"id":"liposuction","title":"Liposuction","category":"Body","group":"Body Contouring & Sculpting","image":"clinical-liposuction.webp","subtitle":"A personalised approach to body contouring.","description":"Discuss whether a surgical body-contouring procedure may be appropriate for your individual needs.","hero":"editorial-body-assessment.webp"},
 {"id":"tummy-tuck","title":"Tummy tuck","category":"Body","group":"Body Contouring & Sculpting","image":"clinical-abdominoplasty.webp","subtitle":"Abdominal contouring, with individual planning.","description":"Explore your concerns and discuss options for abdominoplasty with your surgeon."},
 {"id":"body-sculpting","title":"Body sculpting","category":"Body","group":"Body Contouring & Sculpting","image":"clinical-liposuction.webp","subtitle":"Personalised body contouring.","description":"Discuss contouring goals and treatment options with your surgeon."},
 {"id":"mommy-makeover","title":"Mommy makeover","category":"Body","group":"Body Contouring & Sculpting","image":"clinical-planning.webp","subtitle":"Individual care after pregnancy.","description":"Discuss your concerns and the options for a personalised post-pregnancy treatment plan.","generalImage":true},
 {"id":"breast-augmentation","title":"Breast augmentation","category":"Body","group":"Breast Surgery","image":"clinical-consultation.webp","subtitle":"Individualised breast surgery consultation.","description":"Discuss your goals, suitable options and considerations for breast augmentation.","generalImage":true},
 {"id":"breast-reduction","title":"Breast reduction","category":"Body","group":"Breast Surgery","image":"clinical-planning.webp","subtitle":"A consultation centred on your needs.","description":"Discuss concerns about breast size and options for breast reduction.","generalImage":true},
 {"id":"mastopexy","title":"Mastopexy (breast lift)","category":"Body","group":"Breast Surgery","image":"clinical-consultation.webp","subtitle":"Breast shape and individual goals.","description":"Explore breast lift options and their suitability with your surgeon.","generalImage":true},
 {"id":"post-cancer-breast-reconstruction","title":"Post-cancer breast reconstruction","category":"Body","group":"Breast Surgery","image":"clinical-follow-up.webp","subtitle":"Restoration and individualised planning.","description":"Discuss breast reconstruction options following cancer treatment with the clinical team.","generalImage":true},
 {"id":"gynecomastia","title":"Gynecomastia","category":"Body","group":"Male Aesthetics","image":"clinical-planning.webp","subtitle":"A personalised consultation.","description":"Discuss your concerns about male breast tissue and available treatment options.","generalImage":true},
 {"id":"male-body-contouring","title":"Male body contouring","category":"Body","group":"Male Aesthetics","image":"clinical-liposuction.webp","subtitle":"Individual body contouring goals.","description":"Explore the suitability of body contouring procedures for your goals."},
 {"id":"jawline-definition","title":"Jawline definition","category":"Body","group":"Male Aesthetics","image":"clinical-consultation.webp","subtitle":"Facial balance, considered individually.","description":"Discuss jawline aesthetics, individual anatomy and available treatment options.","generalImage":true},
 {"id":"hair-transplant","title":"FUE hair transplant","category":"Hair & skin","group":"Hair Restoration","image":"clinical-fue.webp","subtitle":"Hair restoration options, explained.","description":"Discuss your hair restoration concerns and the suitability of available treatments.","hero":"editorial-hair-assessment.webp"},
 {"id":"prp-therapy","title":"PRP therapy","category":"Hair & skin","group":"Hair Restoration","image":"clinical-fue.webp","subtitle":"Hair restoration consultation.","description":"Discuss hair concerns and whether PRP therapy may be suitable.","generalImage":true},
 {"id":"beard-eyebrow-restoration","title":"Beard & eyebrow restoration","category":"Hair & skin","group":"Hair Restoration","image":"clinical-consultation.webp","subtitle":"Individualised hair restoration.","description":"Discuss beard or eyebrow restoration goals and suitable approaches.","generalImage":true},
 {"id":"post-trauma-reconstruction","title":"Post-trauma reconstruction","category":"Reconstructive","group":"Reconstructive & Trauma Surgery","image":"practice-theatre-detail.webp","subtitle":"Care focused on restoration.","description":"Discuss reconstructive care following trauma, with an individual plan.","generalImage":true},
 {"id":"limb-salvage","title":"Limb salvage","category":"Reconstructive","group":"Reconstructive & Trauma Surgery","image":"clinical-follow-up.webp","subtitle":"Consultation-led reconstructive care.","description":"Discuss limb preservation and reconstructive options with your surgical team.","generalImage":true},
 {"id":"microsurgery","title":"Microsurgery","category":"Reconstructive","group":"Reconstructive & Trauma Surgery","image":"clinical-microsurgery.webp","subtitle":"Specialised reconstructive treatment.","description":"Discuss functional restoration, reconstructive options and the care pathway with your surgical team."},
 {"id":"cleft-lip-palate","title":"Cleft lip & palate","category":"Reconstructive","group":"Reconstructive & Trauma Surgery","image":"clinical-consultation.webp","subtitle":"Individualised reconstructive consultation.","description":"Discuss cleft lip and palate care options with the clinical team.","generalImage":true},
 {"id":"burns-reconstruction","title":"Acute & post-burn contractures","category":"Reconstructive","group":"Burn Care & Scar Revision","image":"clinical-burn-reconstruction.webp","subtitle":"Care focused on function and restoration.","description":"Discuss burn care and reconstructive options for post-burn contractures.","hero":"editorial-reconstructive-assessment.webp"},
 {"id":"scar-revision","title":"Scar revision","category":"Reconstructive","group":"Burn Care & Scar Revision","image":"clinical-scar-revision.webp","subtitle":"Care focused on scars and their impact.","description":"Review your scar, concerns, possible approaches and realistic expectations with your surgeon."},
 {"id":"keloid-management","title":"Keloid management","category":"Reconstructive","group":"Burn Care & Scar Revision","image":"clinical-scar-revision.webp","subtitle":"Individual scar assessment.","description":"Discuss your keloid concerns and available management options.","generalImage":true},
 {"id":"hand-trauma","title":"Hand trauma","category":"Reconstructive","group":"Hand & Microsurgery","image":"clinical-burn-reconstruction.webp","subtitle":"Care focused on hand function.","description":"Discuss hand injuries and individual reconstructive care options.","generalImage":true},
 {"id":"tendon-nerve-repair","title":"Tendon & nerve repair","category":"Reconstructive","group":"Hand & Microsurgery","image":"clinical-microsurgery.webp","subtitle":"Restoring function and individual care.","description":"Discuss tendon and nerve injury repair and the individual care pathway.","generalImage":true},
 {"id":"congenital-hand-anomalies","title":"Congenital hand anomalies","category":"Reconstructive","group":"Hand & Microsurgery","image":"clinical-consultation.webp","subtitle":"Individualised assessment and care.","description":"Discuss congenital hand differences and treatment options with the surgical team.","generalImage":true},
 {"id":"tumor-excision","title":"Tumor excision","category":"Reconstructive","group":"Skin & Soft Tissue Surgery","image":"clinical-skin-assessment.webp","subtitle":"Care focused on individual assessment.","description":"Discuss assessment and management of skin or soft tissue lesions with your surgeon.","generalImage":true},
 {"id":"skin-cancer-reconstruction","title":"Skin cancer reconstruction","category":"Reconstructive","group":"Skin & Soft Tissue Surgery","image":"clinical-planning.webp","subtitle":"Individualised reconstructive planning.","description":"Discuss reconstructive options after skin cancer treatment with your clinical team.","generalImage":true},
 {"id":"complex-wounds","title":"Complex wounds","category":"Reconstructive","group":"Skin & Soft Tissue Surgery","image":"clinical-follow-up.webp","subtitle":"A considered approach to wound care.","description":"Discuss complex wound assessment and available care options.","generalImage":true},
 {"id":"botox-fillers","title":"Botox & fillers","category":"Hair & skin","group":"Non-Surgical Aesthetics","image":"clinical-skin-assessment.webp","subtitle":"Consultation-led facial aesthetics.","description":"Discuss concerns and whether injectable aesthetic treatments may be appropriate.","generalImage":true},
 {"id":"chemical-peels","title":"Chemical peels","category":"Hair & skin","group":"Non-Surgical Aesthetics","image":"clinical-skin-assessment.webp","subtitle":"Considered care for skin concerns.","description":"Discuss your skin concerns and the suitability of chemical peel treatment.","generalImage":true},
 {"id":"skin-boosters","title":"Skin boosters","category":"Hair & skin","group":"Non-Surgical Aesthetics","image":"clinical-skin-assessment.webp","subtitle":"Individualised skin consultation.","description":"Discuss your skin goals and available treatment options.","generalImage":true},
 {"id":"laser-resurfacing","title":"Laser resurfacing","category":"Hair & skin","group":"Non-Surgical Aesthetics","image":"clinical-skin-assessment.webp","subtitle":"Individual assessment of skin concerns.","description":"Discuss laser-based skin treatment options and individual suitability.","generalImage":true},
 {"id":"fat-grafting","title":"Fat grafting","category":"Body","group":"Body Contouring & Sculpting","image":"clinical-fat-grafting.webp","subtitle":"A surgical option to discuss with your surgeon.","description":"Review suitability, risks and expectations through an individual consultation."},
 {"id":"skin-treatment","title":"Skin & scar treatments","category":"Hair & skin","group":"Non-Surgical Aesthetics","image":"clinical-skin-assessment.webp","subtitle":"Consultation-led skin care.","description":"Discuss available non-surgical skin treatments and whether they suit your needs."}
];

const BASE=procedures.map(p=>({...p}));
const CATALOGUE_ILLUSTRATIONS=Object.freeze({"rhinoplasty":"clinical-rhinoplasty.webp","face-neck-lift":"clinical-face-neck-lift.webp","eyelid-surgery":"clinical-eyelid-surgery.webp","otoplasty":"catalogue-otoplasty.webp","thread-lifts":"catalogue-thread-lifts.webp","liposuction":"clinical-liposuction.webp","tummy-tuck":"clinical-abdominoplasty.webp","body-sculpting":"catalogue-body-sculpting.webp","mommy-makeover":"catalogue-mommy-makeover.webp","breast-augmentation":"catalogue-breast-augmentation.webp","breast-reduction":"catalogue-breast-reduction.webp","mastopexy":"catalogue-mastopexy.webp","post-cancer-breast-reconstruction":"catalogue-post-cancer-breast-reconstruction.webp","gynecomastia":"catalogue-gynecomastia.webp","male-body-contouring":"catalogue-male-body-contouring.webp","jawline-definition":"catalogue-jawline-definition.webp","hair-transplant":"clinical-fue.webp","prp-therapy":"catalogue-prp-therapy.webp","beard-eyebrow-restoration":"catalogue-beard-eyebrow-restoration.webp","post-trauma-reconstruction":"catalogue-post-trauma-reconstruction.webp","limb-salvage":"catalogue-limb-salvage.webp","microsurgery":"clinical-microsurgery.webp","cleft-lip-palate":"catalogue-cleft-lip-palate.webp","burns-reconstruction":"clinical-burn-reconstruction.webp","scar-revision":"clinical-scar-revision.webp","keloid-management":"catalogue-keloid-management.webp","hand-trauma":"catalogue-hand-trauma.webp","tendon-nerve-repair":"catalogue-tendon-nerve-repair.webp","congenital-hand-anomalies":"catalogue-congenital-hand-anomalies.webp","tumor-excision":"catalogue-tumor-excision.webp","skin-cancer-reconstruction":"catalogue-skin-cancer-reconstruction.webp","complex-wounds":"catalogue-complex-wounds.webp","botox-fillers":"catalogue-botox-fillers.webp","chemical-peels":"catalogue-chemical-peels.webp","skin-boosters":"catalogue-skin-boosters.webp","laser-resurfacing":"catalogue-laser-resurfacing.webp","fat-grafting":"clinical-fat-grafting.webp","skin-treatment":"clinical-skin-assessment.webp"});
const serviceGroups=[...new Set(BASE.map(p=>p.group))];
const defaultSettings={title:'The precision\nbehind\nevery procedure.',copy:'Plastic, aesthetic and reconstructive surgery, with an individual approach to every patient.',feature:3,interval:10,edits:{},heroImages:{},slideText:{},popupEnabled:true,popupDelay:4,acceptRequests:true,profile:{role:'Senior Consultant — Plastic & Aesthetic Surgery',bio:'MBBS, MS (General Surgery), DrNB (Plastic Surgery). With international fellowship training in plastic, reconstructive and facial aesthetic surgery, Dr. Sharma practises at Shalby Hospital, Mohali.',clinic:'Shalby Hospital, Mohali',phone:'+91 98778 58039'},faqs:[]};
const features=[
 {category:'Face',id:'rhinoplasty',photo:'practice-team.webp',action:'Explore rhinoplasty',inset:'clinical-rhinoplasty.webp',alt:'Illustrative rhinoplasty consultation and nasal profile assessment'},
 {category:'Body',id:'liposuction',photo:'practice-surgeon.webp',title:'Shape with\ncare and\nconsideration.',copy:'Explore individualised options for body contouring and aesthetic surgery.',action:'Explore liposuction',inset:'clinical-liposuction.webp',alt:'Illustrative body-contouring consultation with an anatomical model'},
 {category:'Reconstructive',id:'burns-reconstruction',photo:'practice-nzapscon-2025.webp',title:'Restore\nform and\nfunction.',copy:'An individual approach to reconstruction, recovery and restoring function.',action:'Explore reconstruction',inset:'clinical-burn-reconstruction.webp',alt:'Illustrative assessment of healed burn scarring and forearm movement'},
 {category:'Hair & skin',id:'hair-transplant',photo:'practice-formal.webp',title:'Personalised\ncare for\nhair & skin.',copy:'Explore options for hair restoration and skin concerns with your surgeon.',action:'Explore hair restoration',inset:'clinical-fue.webp',alt:'Illustrative scalp and hairline assessment for FUE hair restoration'}
];
// Display order is separate from stable specialty IDs used by saved admin content.
const heroOrder=Object.freeze([3,0,1,2]);
const heroPosition=i=>heroOrder.indexOf(i);
const adjacentHero=(i,delta)=>heroOrder[(heroPosition(i)+delta+heroOrder.length)%heroOrder.length];
const journeyStages=[
 {photo:'clinical-consultation.webp',alt:'Illustrative consultation with clinician and patient discussing an anatomical model',text:'Discuss goals, concerns and your medical history. Learn which options may be suitable and ask questions in an unhurried consultation.'},
 {photo:'clinical-planning.webp',alt:'Illustrative clinician and patient reviewing a treatment-planning sketch and tablet',text:'Review anatomy, expectations, potential benefits, alternatives and risks. Together with your surgeon, understand an individual treatment plan before deciding.'},
 {photo:'clinical-follow-up.webp',alt:'Illustrative post-procedure follow-up and recovery discussion',text:'Your surgical team will explain procedure preparation, post-procedure care, follow-up appointments and guidance specific to your recovery.'}
];
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DEFAULT_FAQS=$$('#faqs .faq-list details').map(d=>({q:d.querySelector('summary').textContent,a:d.querySelector('p').textContent}));
defaultSettings.faqs=DEFAULT_FAQS;
function mergePublishedContent(content={}){
 content={...content};
 if(content.title==='Artistry\nmeets\nanatomy.')delete content.title;
 if(content.copy==='Plastic, aesthetic and reconstructive surgery. Care centred on you.')delete content.copy;
 return {...defaultSettings,...content,edits:content.edits||{},heroImages:{},profile:{...defaultSettings.profile,...content.profile},faqs:content.faqs||DEFAULT_FAQS.map(f=>({...f}))};
}
let settings=mergePublishedContent(),contentState='loading',contentFailure='',siteReady=false;
function applyEdits(){for(let i=0;i<procedures.length;i++){const p=BASE[i];const e=settings.edits[p.id]||{};procedures[i]={...p,title:typeof e.title==='string'&&e.title.trim()?e.title.trim():p.title,subtitle:typeof e.subtitle==='string'&&e.subtitle.trim()?e.subtitle.trim():p.subtitle,description:typeof e.description==='string'&&e.description.trim()?e.description.trim():p.description,image:placement('proc|'+p.id+'|image',undefined,catalogueIllustration(p.id)),hero:placement('proc|'+p.id+'|hero',e.hero,p.hero||placement('proc|'+p.id+'|image',e.image,p.image))};}}
applyEdits();
let activeSlide=settings.feature,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,timer=null,category='All',showAll=false,activeProcedure=null,curatedPage=0,selectedStep=0,routeView='home';
const getProcedure=id=>procedures.find(p=>p.id===id);
// Only explicitly placed practice photography should represent a particular procedure.
// The previous generic illustrations remain in the admin library but are not public defaults.
function publishedProcedurePhoto(p,kind='image'){
 const photo=siteMedia.placements['proc|'+p.id+'|'+kind];
 const approved=file=>typeof file==='string'&&(/^(?:upload-|practice-|approved-)/.test(file))&&mediaCatalog.some(m=>m.file===file);
 if(approved(photo)||(kind==='hero'&&isIllustration(photo)&&mediaCatalog.some(m=>m.file===photo)))return photo;
 if(kind==='hero'&&approved(siteMedia.placements['proc|'+p.id+'|image']))return siteMedia.placements['proc|'+p.id+'|image'];
 return ({'hair-transplant':'approved-hairline-planning.webp','gynecomastia':'approved-chest-planning.webp'})[p.id]||'';
}
// The marketing catalogue uses unique AI-generated treatment illustrations.
// Detail heroes use the matching illustration unless the practice assigns a different image.
function catalogueIllustration(id){return CATALOGUE_ILLUSTRATIONS[id]}
function detailHeroPhoto(p){
 return placement('proc|'+p.id+'|hero',undefined,placement('proc|'+p.id+'|image',undefined,catalogueIllustration(p.id)));
}
function detailHeroVisual(){
 const profile=settings.profile;
 const portrait=placement('section|doctor',null,'practice-portrait.webp');
 return '<aside class="procedure-doctor-card" aria-label="Your surgeon"><img src="'+esc(mediaUrl(portrait))+'" alt="Dr. Samik Sharma" decoding="async"><div class="procedure-doctor-copy"><span class="eyebrow">YOUR SURGEON</span><h3>Dr. Samik<br>Sharma</h3><p>'+esc(profile.role)+'</p><small>'+esc(profile.clinic)+'</small></div></aside>';
}
function relatedProcedureCard(p){
 return '<a class="related-text-link" href="/procedures/'+esc(p.id)+'"><span>'+esc(p.title)+'</span><b aria-hidden="true">↗</b></a>';
}
function procedureCareCards(){
 return '<section class="procedure-care" aria-labelledby="care-journey-title"><div class="content-width"><div class="procedure-care-heading"><div><p class="eyebrow">YOUR CARE, THOUGHTFULLY CONSIDERED</p><h2 id="care-journey-title">A clear path<br><em>to consultation.</em></h2></div><p>Every patient’s needs are different. Your consultation is an opportunity to understand your concerns, options and next steps.</p></div><div class="procedure-care-cards"><article><span>01 /</span><h3>Understanding your concern</h3><p>Discuss your concerns and how they affect your daily life.</p></article><article><span>02 /</span><h3>Your consultation</h3><p>Review your medical history, assessment and possible care options with your surgeon.</p></article><article><span>03 /</span><h3>Recovery &amp; follow-up</h3><p>Your care team will explain guidance and follow-up relevant to your individual plan.</p></article></div></div></section>';
}

function isIllustration(file){return /^(?:catalogue-|clinical-|editorial-)/.test(file||'')}
function photoAlt(p,file){return isIllustration(file)?'AI-generated illustration of '+p.title+' consultation or treatment planning':('Practice-provided '+(p.id==='hair-transplant'?'hairline planning (technique not confirmed)':p.id==='gynecomastia'?'gynecomastia surgical planning':p.title)+' photograph')}
function cataloguePhoto(p,used){
 const assigned=siteMedia.placements['proc|'+p.id+'|image'];
 const fallback=catalogueIllustration(p.id);
 const candidate=assigned&&mediaCatalog.some(m=>m.file===assigned)&&!used.has(assigned)?assigned:fallback;
 used.add(candidate);return candidate;
}
function approvedJourneyPhoto(i){const file=siteMedia.placements['journey|'+i];return typeof file==='string'&&/^(?:upload-|approved-|practice-)/.test(file)&&mediaCatalog.some(m=>m.file===file)?file:''}
function renderJourneyPhoto(i,animate=false,direction=1){
 const photo=approvedJourneyPhoto(i),img=$('#journeyPhoto'),frame=img.parentElement;
 frame.classList.toggle('journey-text-panel',!photo);img.hidden=!photo;frame.closest('.journey-layout').classList.toggle('journey-no-photo',!photo);
 if(photo)swapEditorialImage(img,mediaUrl(photo),'Practice-provided care photograph',animate,direction);
 else{img.removeAttribute('src');img.alt='';}
}

function restartAnimation(el,className){el.classList.remove(className);void el.offsetWidth;el.classList.add(className)}
function heroText(i){const f=features[i],custom=settings.slideText?.[i];return i===0?{title:settings.title,copy:settings.copy}:{title:custom?.title||f.title,copy:custom?.copy||f.copy}}
function setHeading(i=activeSlide){const f=features[i],text=heroText(i),h=$('#heroTitle');h.replaceChildren();String(text.title).split('\n').slice(0,5).forEach((line,j)=>{const child=document.createElement(j===1?'em':'span');if(j===2)child.className='wine';child.textContent=line;h.append(child)});$('#heroCopy').textContent=text.copy;$('#heroSpecialty').textContent=f.category.toUpperCase()+' / PLASTIC & AESTHETIC SURGERY';$('#heroSpecialtyAction').textContent=f.action;$('#heroSpecialtyLink').href='/procedures/'+f.id;$('.hero-main').dataset.activeHero=String(i)}
function startTimer(){clearTimeout(timer);if(siteReady&&!paused&&!document.hidden&&routeView==='home')timer=setTimeout(()=>showSlide(adjacentHero(activeSlide,1)),settings.interval*1000)}
function renderPause(){const b=$('#pauseCarousel');b.textContent=paused?'▷':'Ⅱ';b.setAttribute('aria-label',paused?'Play slideshow':'Pause slideshow');b.title=b.getAttribute('aria-label');$('.hero-feature-tag').classList.toggle('paused',paused)}
const motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
const motionAllowed=()=>!motionQuery.matches;
let heroMotionTimer,curatedDirection=1;
function updateHeroLayers(i,previous,animate){
 clearTimeout(heroMotionTimer);
 const layers=$$('.hero-image'),moving=animate&&siteReady&&motionAllowed()&&i!==previous;
 layers.forEach((el,j)=>{
  el.classList.remove('motion-incoming','motion-outgoing','scene-enter');
  el.classList.toggle('chosen',i===j);
  const film=el.querySelector?.('video');
  if(j!==i&&film){film.pause();film.classList.remove('film-playing')}
  el.style.setProperty('--photo','url(assets/'+placement('hero|'+j+'|photo',settings.heroImages[j]?.photo,features[j].photo)+')');
 });
 if(moving){
  restartAnimation(layers[i],'scene-enter');
  heroMotionTimer=setTimeout(()=>layers[i].classList.remove('scene-enter'),650);
 }
}
// Keep the previously decoded photo visible while a new one loads. The
// request ticket also makes rapid specialty/stage clicks last-choice-wins.
const editorialImageTickets=new WeakMap();
function swapEditorialImage(img,src,alt,animate,direction=1){
 const ticket={};editorialImageTickets.set(img,ticket);
 const frame=img.parentElement;
 frame.querySelector('.motion-old-photo')?.remove();img.classList.remove('motion-new-photo');
 if(!animate||!siteReady||!motionAllowed()||img.getAttribute('src')===src){
  img.src=src;img.alt=alt;return;
 }
 const next=new Image();
 next.src=src;
 const commit=()=>{
  if(editorialImageTickets.get(img)!==ticket)return;
  const old=img.cloneNode(false);old.removeAttribute('id');old.alt='';old.setAttribute('aria-hidden','true');old.className='motion-old-photo';old.style.setProperty('--old-wipe-left',direction>0?'0%':'100%');old.style.setProperty('--old-wipe-right',direction>0?'100%':'0%');
  img.after(old);img.src=src;img.alt=alt;restartAnimation(img,'motion-new-photo');
  setTimeout(()=>{old.remove();if(editorialImageTickets.get(img)===ticket)img.classList.remove('motion-new-photo')},1050);
 };
 next.decode().then(commit,()=>{if(editorialImageTickets.get(img)===ticket){img.src=src;img.alt=alt}});
}
function moveSelection(container,selected){
 const list=$(container),choice=list?.querySelector(selected);
 if(!choice||!choice.offsetWidth||!motionAllowed())return;
 list.style.setProperty('--selection-x',choice.offsetLeft+'px');
 list.style.setProperty('--selection-y',choice.offsetTop+'px');
 list.style.setProperty('--selection-w',choice.offsetWidth+'px');
 list.style.setProperty('--selection-h',choice.offsetHeight+'px');
 list.classList.add('motion-selection');
}
function refreshSelections(){
 moveSelection('.index-list','.chosen');
 moveSelection('.filters','.selected');
 moveSelection('.detail-tabs','.selected');
}
window.addEventListener('resize',refreshSelections,{passive:true});
function showSlide(i,animate=true){
 const previous=activeSlide;activeSlide=i;const f=features[i];const p=getProcedure(f.id);
 updateHeroLayers(i,previous,animate);
 setHeading(i);if(animate&&i!==previous&&siteReady&&motionAllowed())restartAnimation($('.hero-copy'),'hero-copy-change');
 $$('.index-row').forEach(el=>{const selected=i===Number(el.dataset.feature);el.classList.toggle('chosen',selected);el.setAttribute('aria-pressed',String(selected))});
 const assignedInset=siteMedia.placements['hero|'+i+'|inset'];const insetPhoto=assignedInset&&mediaCatalog.some(m=>m.file===assignedInset)?assignedInset:catalogueIllustration(p.id);$('#insetLink').hidden=false;swapEditorialImage($('#insetPhoto'),mediaUrl(insetPhoto),photoAlt(p,insetPhoto),animate&&i!==previous,heroPosition(i)>heroPosition(previous)?1:-1);$('#insetTitle').textContent=p.title;$('#insetLink').href='/procedures/'+p.id;$('#insetLink').setAttribute('aria-label','Explore '+p.title);
 $('#heroEyebrow').textContent='FEATURED / '+f.category.toUpperCase();
 $('#featureTitle').textContent=p.title;$('#featureLink').href='/procedures/'+p.id;
 $('#featureNumber').textContent=String(heroPosition(i)+1).padStart(2,'0');
 const progress=$('#featureProgress');progress.style.setProperty('--duration',settings.interval+'s');restartAnimation(progress,'run');
 if(animate&&i!==previous){restartAnimation($('.index-feature'),'feature-change');restartAnimation($('.hero-inset'),'feature-change');restartAnimation($('#featureNumber'),'feature-change')}
 moveSelection('.index-list','.chosen');
 renderPause();startTimer();
}
$$('.index-row').forEach(b=>b.addEventListener('click',()=>{showSlide(Number(b.dataset.feature));}));
$('#heroPrev').onclick=()=>{showSlide(adjacentHero(activeSlide,-1))};
$('#heroNext').onclick=()=>{showSlide(adjacentHero(activeSlide,1))};
$('#pauseCarousel').onclick=()=>{paused=!paused;renderPause();if(!paused)restartAnimation($('#featureProgress'),'run');startTimer()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(timer);else startTimer()});
if(matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches){const box=$('.hero-main'),photo=$('#heroPortrait');box.addEventListener('pointermove',e=>{const r=box.getBoundingClientRect();photo.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5)*-20+'px');photo.style.setProperty('--my',((e.clientY-r.top)/r.height-.5)*-14+'px')});box.addEventListener('pointerleave',()=>{photo.style.setProperty('--mx','0px');photo.style.setProperty('--my','0px')})}
const curatedIds=[['rhinoplasty','liposuction','breast-augmentation'],['gynecomastia','hair-transplant','post-trauma-reconstruction'],['scar-revision','hand-trauma','tumor-excision'],['botox-fillers','face-neck-lift','tummy-tuck']];
function renderCurated(animate=true){
 const group=curatedIds[curatedPage],used=new Set();$('#curatedTrack').innerHTML=group.map((id,i)=>{const p=getProcedure(id),photo=cataloguePhoto(p,used);return '<a class="curated-card'+(photo?'':' curated-text-card')+(animate?' motion-curated-in':'')+'" style="--motion-delay:'+i*.085+'s;--motion-x:'+(curatedDirection*28)+'px" href="/procedures/'+p.id+'" aria-label="Explore '+esc(p.title)+'">'+(photo?'<img src="'+esc(mediaUrl(photo))+'" alt="'+esc(photoAlt(p,photo))+'" loading="lazy" decoding="async">':'')+'<div><span class="eyebrow">'+esc(p.group)+'</span><h3>'+esc(p.title)+'</h3><span class="curated-link">View procedure →</span></div></a>'}).join('');$('#curatedTrack').scrollLeft=0;$('#curatedIndex').textContent=String(curatedPage+1).padStart(2,'0')+' / '+String(curatedIds.length).padStart(2,'0');$('#curatedPrev').disabled=curatedPage===0;$('#curatedNext').disabled=curatedPage===curatedIds.length-1;
 if(siteReady&&routeView==='home')initializeReveals();
}
$('#curatedPrev').onclick=()=>{if(curatedPage>0){curatedDirection=-1;curatedPage--;renderCurated()}};$('#curatedNext').onclick=()=>{if(curatedPage<curatedIds.length-1){curatedDirection=1;curatedPage++;renderCurated()}};
function selectCategory(c){category=c;showAll=false;$$('[data-category]').forEach(b=>{const yes=b.dataset.category===c;b.classList.toggle('selected',yes);b.setAttribute('aria-pressed',String(yes))});moveSelection('.filters','.selected');renderGrid()}
function renderGrid(animate=true){
 const query=$('#procedureSearch').value.trim().toLowerCase();
 const all=procedures.filter(p=>(category==='All'||p.group===category||p.category===category)&&(!query||[p.title,p.category,p.group,p.subtitle,p.description].some(v=>v.toLowerCase().includes(query))));
 const visible=category==='All'&&!showAll&&!query?serviceGroups.map(group=>all.find(p=>p.group===group)).filter(Boolean):all;
 $('#resultCount').textContent=visible.length===all.length?all.length+' procedure'+(all.length!==1?'s':''):'Showing '+visible.length+' of '+all.length+' procedures';
 const grid=$('#procedureGrid');
 grid.innerHTML=visible.length?visible.map((p,i)=>'<a class="procedure-card procedure-editorial-row'+(animate?'':' static-card')+'" style="animation-delay:'+Math.min(i,6)*.065+'s" href="/procedures/'+esc(p.id)+'" aria-label="Explore '+esc(p.title)+'"><div class="card-copy"><span class="eyebrow">'+esc(p.group)+'</span><h3>'+esc(p.title)+'</h3><p>'+esc(p.subtitle)+'</p></div><span class="editorial-arrow" aria-hidden="true">↗</span></a>').join(''):'<div class="empty-results"><h3>No matching procedures</h3><p>Try a different search or clear the filters.</p><button class="button outline" id="clearSearch">Clear search</button></div>';
 $('#catalogueBtn').hidden=!!query||(category==='All'&&all.length<=serviceGroups.length);$('#catalogueBtn').textContent=category==='All'?(showAll?'Show featured procedures':'View all procedures'):'View all procedures';
 if($('#clearSearch'))$('#clearSearch').onclick=()=>{$('#procedureSearch').value='';selectCategory('All')};
 if(siteReady&&routeView==='home')initializeReveals();
}
$('.filters').innerHTML=['All',...serviceGroups].map(g=>'<button data-category="'+esc(g)+'" aria-pressed="'+(g==='All')+'" class="'+(g==='All'?'selected':'')+'">'+esc(g==='All'?'All procedures':g)+'</button>').join('');
$$('[data-category]').forEach(b=>b.onclick=()=>selectCategory(b.dataset.category));
$('#procedureSearch').addEventListener('input',renderGrid);
$('#catalogueBtn').onclick=()=>{if(category!=='All'){selectCategory('All');showAll=true}else showAll=!showAll;renderGrid()};
function selectStep(i){if(i===selectedStep)return;const previous=selectedStep;selectedStep=i;const stage=journeyStages[i];$$('.journey-step').forEach((b,j)=>{b.classList.toggle('chosen',i===j);b.setAttribute('aria-pressed',String(i===j))});$('#journeyDescription').textContent=stage.text;restartAnimation($('#journeyDescription'),'feature-change');renderJourneyPhoto(i,true,i>previous?1:-1);$('#journeyMarker').textContent=String(i+1).padStart(2,'0');restartAnimation($('#journeyMarker'),'feature-change')}
$$('.journey-step').forEach(b=>b.onclick=()=>selectStep(Number(b.dataset.step)));
function renderFAQs(){
 const list=$('#faqs .faq-list');list.innerHTML=settings.faqs.map(f=>'<details><summary>'+esc(f.q)+'</summary><p>'+esc(f.a)+'</p></details>').join('');
 list.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)list.querySelectorAll('details').forEach(other=>{if(other!==d)other.open=false})}));
}
function applyProfile(){
 const p=settings.profile;
 $$('[data-doctor-role]').forEach(el=>el.textContent=p.role);$$('[data-doctor-bio]').forEach(el=>el.textContent=p.bio);
 $$('[data-clinic-location]').forEach(el=>el.textContent=p.clinic);$$('[data-clinic-phone]').forEach(el=>el.textContent=p.phone);
 const digits=String(p.phone).replace(/\D/g,'');const number=String(p.phone).startsWith('+')?'+'+digits:digits;
 $$('[data-clinic-call]').forEach(el=>el.href='tel:'+number);$$('[data-clinic-whatsapp]').forEach(el=>el.href='https://wa.me/'+digits);
}
const tabNames=['Overview','Your consultation','Procedure','Recovery','Risks & FAQs'];
const tabTitles=['Every patient is different.','Your consultation.','Understand the procedure.','Plan your recovery.','Risks & frequently asked questions.'];
function detailContent(p,index){
 const copy=[p.description+' A consultation with Dr. Sharma can help you understand your options, goals and individual considerations.',journeyStages[0].text,'The approach varies depending on the procedure and individual circumstances. Your surgeon will explain the planned treatment, preparation, anaesthesia and follow-up before you decide.','Recovery varies among individuals and procedures. Your surgical team will explain care after the procedure, follow-up appointments, activity guidance and warning signs.','All surgical procedures carry risks. Your surgeon will explain potential complications, alternatives and realistic expectations based on your individual circumstances.'];
 const faq=index===4?'<div class="faq-list detail-questions"><details><summary>Is this procedure suitable for me?</summary><p>Suitability depends on your medical history, anatomy, concerns and expectations. Your surgeon will explain possible options and alternatives.</p></details><details><summary>How long does recovery take?</summary><p>Recovery is individual. Discuss the expected timeframe and restrictions specific to your treatment with your surgical team.</p></details></div>':'';
 const candidate=publishedProcedurePhoto(p),photo=index===2&&candidate&&candidate!==detailHeroPhoto(p)?candidate:'';
 return '<p class="eyebrow">'+esc(p.category.toUpperCase())+' / '+esc(tabNames[index].toUpperCase())+'</p><h2>'+esc(tabTitles[index])+'</h2><p>'+esc(copy[index])+'</p>'+faq+(photo?'<img src="'+esc(mediaUrl(photo))+'" alt="Practice-provided '+esc(p.id==='hair-transplant'?'hairline planning (technique not confirmed)':p.id==='gynecomastia'?'gynecomastia surgical planning':p.title)+' photograph">':'');
}
function selectDetailTab(index){$$('.detail-tabs button').forEach((b,i)=>{b.classList.toggle('selected',index===i);b.setAttribute('aria-selected',String(index===i));b.tabIndex=index===i?0:-1});const main=$('#detailMain');main.innerHTML=detailContent(activeProcedure,index);restartAnimation(main,'page-enter');moveSelection('.detail-tabs','.selected');revealSelectedTab()}
function syncNavigationHeight(){const nav=$('#header'),tabs=$('.detail-tabs');if(nav&&nav.offsetHeight)document.documentElement.style.setProperty('--site-nav-height',nav.offsetHeight+'px');if(tabs&&tabs.offsetHeight)document.documentElement.style.setProperty('--detail-tabs-height',tabs.offsetHeight+'px')}
window.addEventListener('resize',syncNavigationHeight,{passive:true});
if('ResizeObserver' in window)new ResizeObserver(syncNavigationHeight).observe($('#header'));
function revealSelectedTab(){const tabs=$('.detail-tabs'),selected=tabs?.querySelector('.selected');if(!selected||tabs.scrollWidth<=tabs.clientWidth)return;const target=selected.offsetLeft-(tabs.clientWidth-selected.offsetWidth)/2;tabs.scrollTo({left:Math.max(0,target),behavior:motionAllowed()?'smooth':'instant'})}
function renderDetail(p,animate=true){
 activeProcedure=p;
 const related=procedures.filter(r=>r.group===p.group&&r.id!==p.id).slice(0,3);
 $('#detailView').innerHTML='<section class="detail-hero'+(animate?' page-enter':'')+'"><div class="copy"><div class="breadcrumb"><a href="#procedures">Procedures</a> / '+esc(p.group)+' / '+esc(p.title)+'</div><span class="eyebrow">INDIVIDUALISED SURGICAL CARE</span><h1>'+esc(p.title)+'</h1><h2>'+esc(p.subtitle)+'</h2><p class="body-copy">'+esc(p.description)+'</p><div class="detail-hero-actions"><button class="button primary" data-book>Discuss your options</button><button type="button" class="text-link" data-jump-media>Videos &amp; results <span aria-hidden="true">↓</span></button></div><p class="source" style="margin:16px 0 0">Consultation with Dr. Samik Sharma · Mohali</p></div>'+detailHeroVisual()+'</section>'+procedureCareCards()+'<div class="detail-tabs" role="tablist" aria-label="Procedure information">'+tabNames.map((n,i)=>'<button role="tab" data-tab="'+i+'" aria-selected="'+(i===0)+'" tabindex="'+(i===0?0:-1)+'" class="'+(i===0?'selected':'')+'">'+n+'</button>').join('')+'</div><section class="detail-body"><div class="content-width detail-layout"><div class="detail-main" id="detailMain" role="tabpanel">'+detailContent(p,0)+'</div><aside class="consult-box"><h3>Your consultation.</h3><p>Goals and expectations</p><p>Anatomy and suitability</p><p>Risks and recovery</p><p>Individual treatment plan</p><button class="button primary" data-book>Request a consultation</button></aside></div></section>'+globalThis.practiceSEO.guide(p,procedures)+'<section class="treatment-media section" id="treatmentMedia" aria-labelledby="treatmentMediaTitle" data-treatment="'+esc(p.id)+'"><div class="content-width"><div class="treatment-media-head"><div><p class="eyebrow">THE PRACTICE &amp; PATIENT RESULTS</p><h2 id="treatmentMediaTitle">See the <em>real practice.</em></h2></div><p>Explore practice footage and approved case photographs relevant to your treatment, when available.</p></div><div id="treatmentVideos"></div><div id="treatmentResults"></div></div></section>'+(related.length?'<section class="related"><div class="content-width"><h2>Explore related procedures.</h2><div class="related-grid">'+related.map(q=>relatedProcedureCard(q)).join('')+'</div></div></section>':'')+'<section class="contact"><div class="content-width contact-layout"><div><p class="eyebrow">YOUR SURGICAL JOURNEY</p><h2>Care starts with<br><em>a conversation.</em></h2></div><div><p>Consultation with Dr. Samik Sharma.</p><div class="procedure-contact-actions"><button class="button light" data-book>Book consultation</button><a class="button procedure-whatsapp" data-clinic-whatsapp href="https://wa.me/919877858039" target="_blank" rel="noopener">WhatsApp</a></div></div></div></section>';
 $$('.detail-tabs button').forEach(b=>{b.onclick=()=>selectDetailTab(Number(b.dataset.tab));b.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const i=(Number(b.dataset.tab)+(e.key==='ArrowRight'?1:-1)+tabNames.length)%tabNames.length;selectDetailTab(i);$$('.detail-tabs button')[i].focus()}}});
 applyProfile();
 syncNavigationHeight();
 $('#detailView [data-jump-media]').onclick=()=>$('#treatmentMedia').scrollIntoView({block:'start',behavior:motionAllowed()?'smooth':'instant'});
 document.title=globalThis.practiceSEO.pageTitle(p);
 document.dispatchEvent(new Event('practice-detail-ready'));
 if(siteReady&&routeView==='detail')initializeReveals();
}
function applySharedImages({animate=siteReady,detail=true}={}){
 applyEdits();renderCurated(animate);renderGrid(animate);showSlide(activeSlide,false);
 renderJourneyPhoto(selectedStep,false);
 const practiceImages=[
  ['#practiceTeamPoster','section|theatre','practice-team.webp'],
  ['#practiceSurgeonPoster','section|practice-surgeon','practice-surgeon.webp'],
  ['#practiceConferencePoster','section|practice-conference','practice-conference.webp'],
  ['#practiceCongressPhoto','section|practice-congress','practice-congress.webp'],
  ['#practiceProfessionalPhoto','section|practice-professional','practice-professional.webp'],
  ['.doctor-portrait img','section|doctor','practice-portrait.webp'],
  ['#cinemaPortrait','section|doctor','practice-portrait.webp']
 ];
 for(const [selector,key,fallback] of practiceImages){const img=$(selector);if(img)img.src=mediaUrl(placement(key,null,fallback))}
 document.dispatchEvent(new Event('practice-media-ready'));
 const logo=mediaUrl(placement('section|logo',null,'ss-aesthetics-logo.svg'));$$('.brand-logo,.ad-brand-mark').forEach(el=>el.src=logo);
 $('link[rel="icon"]').href=logo;
 if(detail&&routeView==='detail'&&activeProcedure){const id=activeProcedure.id,tab=Number($('.detail-tabs .selected')?.dataset?.tab||0);renderDetail(getProcedure(id));selectDetailTab(tab)}
}
function applyPublishedContent(content){
 settings=mergePublishedContent(content);
 syncBookingMode();
 setHeading();renderFAQs();applyProfile();applySharedImages();
 if(routeView==='home')showSlide(settings.feature,false);
}
async function loadPublishedContent({signal}={}){
 try{const data=await mediaRequest('/api/content',{signal});settings=mergePublishedContent(data.content);contentState='ready';contentFailure='';}
 catch(e){contentState='error';contentFailure=e.message;}
}
async function savePublishedContent(patch,reset=false){
 const data=await mediaRequest('/api/content',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(reset?{action:'reset'}:{action:'save',patch})});
 applyPublishedContent(data.content);contentState='ready';contentFailure='';return data;
}
function currentRouteTag(){
 try{const slug=location.pathname.match(/^\/procedures\/([a-z-]+)\/?$/)?.[1];return decodeURIComponent(location.hash.slice(1)||(slug?'procedure/'+slug:'home'))}catch{return 'home'}
}
function route({initial=false}={}){
 if(!siteReady&&!initial)return;
 const tag=currentRouteTag();
 const detail=tag.startsWith('procedure/')?getProcedure(tag.split('/')[1]):null;const admin=tag==='admin'||tag.startsWith('admin/');const next=detail?'detail':admin?'admin':'home';const was=routeView;routeView=next;if(was==='admin'&&next!=='admin')publicEnteredAt=performance.now();document.body.classList.toggle('admin-mode',admin);document.querySelector('meta[name=robots]').content=admin?'noindex,nofollow':document.querySelector('meta[name=robots]').dataset.publicRobots||'noindex,nofollow';
 $('#homeView').hidden=next!=='home';$('#detailView').hidden=next!=='detail';$('#adminView').hidden=next!=='admin';setMobileMenu(false);
 if(detail){clearTimeout(timer);renderDetail(detail,!initial);window.scrollTo({top:0,behavior:'instant'})}else if(admin){clearTimeout(timer);clearTimeout(bookingAutoTimer);bookingAutoTimer=null;if(dialog.open)dialog.close();activeProcedure=null;document.title='Administration | Dr. Samik Sharma';const section=tag.split('/')[1]||'overview';if(!initial&&adminSession?.authenticated&&['overview','appointments','pending-payments'].includes(section)&&section!==activeAdminPage)appointmentState='idle';renderAdminWorkspace(section);window.scrollTo({top:0,behavior:'instant'})}else{activeProcedure=null;document.title='Plastic & Cosmetic Surgeon in Mohali | Dr. Samik Sharma';if(was!=='home'&&!initial){showSlide(settings.feature,false)}else startTimer();requestAnimationFrame(()=>{if(tag==='home'||tag.startsWith('procedure/'))window.scrollTo({top:0,behavior:!initial&&was==='home'&&motionAllowed()?'smooth':'instant'});else document.getElementById(tag)?.scrollIntoView({behavior:!initial&&was==='home'&&motionAllowed()?'smooth':'instant',block:'start'})})}
 if(!initial&&was!==next){initializeReveals();if(next!=='admin')refreshSelections()}
}
window.addEventListener('hashchange',route);
window.addEventListener('scroll',()=>{const top=window.scrollY;$('#header').classList.toggle('scrolled',top>12);const max=document.documentElement.scrollHeight-window.innerHeight;$('.scroll-progress').style.width=(max>0?Math.min(100,top/max*100):0)+'%';queueScrollReveals()},{passive:true});
window.addEventListener('resize',queueScrollReveals,{passive:true});
function setMobileMenu(open){
 const nav=$('.nav'),button=$('.menu-toggle');nav.classList.toggle('open',open);
 button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',open?'Close menu':'Open menu');
}
$('.menu-toggle').onclick=()=>setMobileMenu(!$('.nav').classList.contains('open'));
document.addEventListener('click',e=>{if($('.nav').classList.contains('open')&&(!e.target.closest('#header')||e.target.closest('.nav a,[data-book]')))setMobileMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('.nav').classList.contains('open')){setMobileMenu(false);$('.menu-toggle').focus({preventScroll:true})}});
const mobileNavigationQuery=matchMedia('(max-width:900px)');
const exitMobileMenu=e=>{if(!e.matches)setMobileMenu(false)};
if(mobileNavigationQuery.addEventListener)mobileNavigationQuery.addEventListener('change',exitMobileMenu);else mobileNavigationQuery.addListener?.(exitMobileMenu);

const dialog=$('#bookingDialog'), bookingForm=$('#bookingForm'), bookingName=$('#bookingName'), bookingPhone=$('#bookingPhone'), bookingMessage=$('#bookingMessage');
let bookingAutoTimer=null, bookingPresented=false, bookingBusy=false, bookingMode=false, publicEnteredAt=0, paymentReady=false, paymentConfigError=false;
let paymentFees={},paymentTestMode=false;
function updateBookingFee(){
 const category=$('#bookingCategory').value,amount=paymentFees[category];
 const label=Number.isSafeInteger(amount)?'₹'+(amount/100).toLocaleString('en-IN'):null;
 $('#bookingFeeLabel').textContent=(paymentTestMode?'TEST MODE — No real payment. ':'')+(label?'Consultation fee: '+label:'Select your patient category to see the fee.');
 if(paymentReady&&!bookingBusy)$('#bookingSubmit').textContent=label?'Pay '+label+' & Request Appointment':'Pay & Request Appointment';
}
$('#bookingCategory').addEventListener('change',updateBookingFee);
const paymentConfigPromise=fetch('/api/payments?op=config',{cache:'no-store',signal:AbortSignal.timeout(12000)}).then(r=>{if(!r.ok)throw new Error('Payment configuration unavailable');return r.json()}).then(c=>{paymentReady=Boolean(c?.enabled);paymentFees=c.fees||{};paymentTestMode=c.mode==='test';const box=$('#paidBookingFields');if(box)box.hidden=!paymentReady;const type=$('#bookingType');if(type)type.required=paymentReady;$('#bookingCategory').required=paymentReady;syncBookingMode();}).catch(()=>{paymentConfigError=true});
function syncBookingMode(){
 bookingMode=settings.acceptRequests!==false;
 if(!bookingBusy){$('#bookingSubmit').textContent=paymentReady?'Pay & Request Appointment':'Book Appointment';$('#bookingSubmit').disabled=!bookingMode;if(paymentReady)updateBookingFee();}
 $('#bookingIntro').textContent='Quick & easy plastic surgery consultation';
 $('#bookingConsentText').textContent='I am an adult or the patient’s parent/guardian and agree to share these details with the practice to arrange a consultation.';
 $('#bookingDataNote').textContent=bookingMode?(paymentReady?'Payment is processed by Razorpay. The practice will contact you to confirm availability.':'The practice will contact you to confirm availability. Your request is stored in the private appointment inbox.'):'Online appointment requests are paused. Please use Chat on WhatsApp or call the clinic directly.';
}
function bookingToday(){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
function resetBooking(){
 bookingForm.reset();bookingName.setCustomValidity('');bookingPhone.setCustomValidity('');$('#bookingConcern').setCustomValidity('');$('#bookingDate').min=bookingToday();bookingMessage.textContent='';bookingMessage.hidden=true;bookingMessage.classList.remove('booking-error');$('#bookingSubmit').hidden=false;syncBookingMode();
}
// Keep the native booking dialog inside the visible phone viewport, including
// when the on-screen keyboard reduces or shifts that viewport.
const bookingCompactViewport=window.matchMedia('(max-width: 760px), (max-width: 1000px) and (max-height: 500px) and (orientation: landscape)');
function syncBookingViewport(){
 if(!dialog.open||!bookingCompactViewport.matches||!window.visualViewport){
  dialog.style.removeProperty('--booking-viewport-height');
  dialog.style.removeProperty('--booking-viewport-top');return;
 }
 const viewport=window.visualViewport;
 dialog.style.setProperty('--booking-viewport-height',Math.round(viewport.height)+'px');
 dialog.style.setProperty('--booking-viewport-top',Math.max(0,Math.round(viewport.offsetTop))+'px');
}
function showBookingDialog(fresh=false){
 if(!dialog.open)dialog.showModal();
 syncBookingViewport();
 if(fresh)dialog.scrollTop=0;
 if(bookingCompactViewport.matches)dialog.querySelector('.booking-close').focus({preventScroll:true});
}
window.visualViewport?.addEventListener('resize',syncBookingViewport);
window.visualViewport?.addEventListener('scroll',syncBookingViewport);
window.addEventListener('resize',syncBookingViewport);
bookingCompactViewport.addEventListener?.('change',syncBookingViewport);
function openBooking(auto=false){
 if(!siteReady||dialog.open||bookingBusy||routeView==='admin')return;
 clearTimeout(bookingAutoTimer);bookingAutoTimer=null;bookingPresented=true;
 resetBooking();showBookingDialog(true);
 if(auto||bookingCompactViewport.matches)dialog.querySelector('.booking-close').focus({preventScroll:true});else bookingName.focus({preventScroll:true});
}
function scheduleBookingPopup(){
 if(!siteReady||!settings.popupEnabled||bookingPresented||bookingAutoTimer!==null||routeView==='admin'||document.hidden)return;
 bookingAutoTimer=setTimeout(()=>{
  bookingAutoTimer=null;
  if(settings.popupEnabled&&!bookingPresented&&routeView!=='admin'&&!document.hidden)openBooking(true);
 },Math.max(0,publicEnteredAt+settings.popupDelay*1000-performance.now()));
}
bookingName.addEventListener('input',()=>bookingName.setCustomValidity(''));
bookingPhone.addEventListener('input',()=>bookingPhone.setCustomValidity(''));
$('#bookingConcern').addEventListener('input',()=>$('#bookingConcern').setCustomValidity(''));
document.addEventListener('click',e=>{if(e.target.closest('[data-book]')&&!dialog.open)openBooking();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)scheduleBookingPopup();});
window.addEventListener('hashchange',scheduleBookingPopup);
bookingForm.onsubmit=async e=>{
 e.preventDefault();if(bookingBusy)return;
 bookingBusy=true;await paymentConfigPromise;bookingBusy=false;
 if(paymentConfigError){bookingMessage.textContent='Booking is temporarily unavailable. Please contact the clinic directly.';bookingMessage.classList.add('booking-error');bookingMessage.hidden=false;return;}
 const name=bookingName.value.trim(), number=bookingPhone.value.trim(), digits=number.replace(/\D/g,'');
 if(!name){bookingName.setCustomValidity('Please enter your full name.');bookingName.reportValidity();return;}
 if(!/^\+?[0-9 ()-]+$/.test(number)||digits.length<7||digits.length>15||/^([0-9])\1+$/.test(digits)){bookingPhone.setCustomValidity('Please enter a valid contact number.');bookingPhone.reportValidity();return;}
 if(!bookingForm.reportValidity())return;
 if(bookingCompactViewport.matches&&bookingForm.contains(document.activeElement))document.activeElement.blur();
 if(paymentReady){await submitPaidBooking();return;}
 const concern=$('#bookingConcern').value.trim();
 if(!concern){$('#bookingConcern').setCustomValidity('Please enter a brief consultation concern.');$('#bookingConcern').reportValidity();return;}
 if(!bookingMode){
  bookingMessage.textContent='Online appointment requests are paused. Please use Chat on WhatsApp or call the clinic directly.';bookingMessage.classList.add('booking-error');bookingMessage.hidden=false;return;
 }
 const age=$('#bookingAge').value===''?null:Number($('#bookingAge').value),preferredDate=$('#bookingDate').value||null;
 const b=$('#bookingSubmit');bookingBusy=true;b.disabled=true;b.textContent='Sending request…';bookingMessage.hidden=true;
 try{
  const data=await mediaRequest('/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'submit',name,phone:number,age,preferredDate,concern,consent:$('#bookingConsent').checked,website:$('#bookingWebsite').value})});
  bookingForm.reset();bookingMessage.textContent=data.message||'Your request has been received.';bookingMessage.classList.remove('booking-error');bookingMessage.hidden=false;b.hidden=true;
 }catch(err){bookingMessage.textContent=err.message+' You can also contact the clinic directly.';bookingMessage.classList.add('booking-error');bookingMessage.hidden=false;}
 finally{bookingBusy=false;b.disabled=!bookingMode;b.textContent='Book Appointment'}
};
// Load checkout before creating an order, so a blocked SDK cannot leave an orphan booking.
let checkoutScriptPromise;
function loadPaymentCheckout(){
 if(typeof window.Razorpay==='function')return Promise.resolve();
 if(!checkoutScriptPromise)checkoutScriptPromise=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  const fail=()=>{clearTimeout(timer);script.remove();reject(new Error('Payment checkout unavailable'))};
  const timer=setTimeout(fail,15000);
  script.src='https://checkout.razorpay.com/v1/checkout.js';
  script.onload=()=>{if(typeof window.Razorpay!=='function'){fail();return;}clearTimeout(timer);resolve()};
  script.onerror=fail;document.head.append(script);
 }).catch(error=>{checkoutScriptPromise=null;throw error});
 return checkoutScriptPromise;
}
async function paymentRequest(op,payload){
 const result=await fetch('/api/payments?op='+op,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(25000)});
 const data=await result.json();
 if(!result.ok){
  const error=new Error('Payment request failed');error.httpStatus=result.status;
  // Only show messages returned by our own payment endpoint. Never display raw provider responses.
  if(typeof data.error==='string'&&data.error.length<=250)error.publicMessage=data.error;
  throw error;
 }
 return data;
}
async function submitPaidBooking(){
 const button=$('#bookingSubmit'),requestId=crypto.randomUUID(),phone=bookingPhone.value.trim();
 bookingBusy=true;button.disabled=true;button.textContent='Preparing secure payment…';bookingMessage.hidden=true;
 let orderRequested=false,orderReady=false,settled=false,verifying=false,closing=false,failed=false;
 const show=(text,error=false)=>{bookingMessage.textContent=text;bookingMessage.classList.toggle('booking-error',error);bookingMessage.hidden=false};
 const savedRef=()=>{try{return sessionStorage.getItem('samik-payment-reference')}catch{return null}};
 const remember=id=>{try{if(id)sessionStorage.setItem('samik-payment-reference',id);else sessionStorage.removeItem('samik-payment-reference')}catch{}};
 const finish=(text,error=false,retry=false,paid=false)=>{
  if(settled)return;settled=true;show(text,error);
  if(!dialog.open)showBookingDialog();
  bookingBusy=false;button.disabled=!bookingMode;button.hidden=!retry;if(paid)remember(null);
  if(retry){button.textContent='Check & retry booking';}
  bookingMessage.scrollIntoView({block:'nearest'});
 };
 const dismiss=async()=>{
  if(settled||verifying||closing)return;closing=true;
  show('Checking payment status…');
  if(!dialog.open)showBookingDialog();
  try{
   const state=await paymentRequest('cancel',{requestId,phone});
   if(verifying)return;
   if(state.paymentStatus==='Paid'){finish(state.message,false,false,true);return;}
   if(state.retryAllowed){finish((failed?'Payment failed. ':'Payment cancelled. ')+'Start a new booking when ready. Do not use the previous payment QR.',true,true);return;}
   finish('Payment status needs review. Do not pay again; contact the clinic.',true);
  }catch(error){finish(error.publicMessage||'Payment status could not be confirmed. Do not pay again; contact the clinic.',true);}
 };
 try{
  const payload={requestId,name:bookingName.value.trim(),phone,age:$('#bookingAge').value===''?null:Number($('#bookingAge').value),preferredDate:$('#bookingDate').value||null,concern:$('#bookingConcern').value.trim(),consent:$('#bookingConsent').checked,website:$('#bookingWebsite').value,consultationType:$('#bookingType').value,patientCategory:$('#bookingCategory').value};
  await loadPaymentCheckout();
  // Internal browser reference only: re-check previous attempt before starting a fresh order.
  const previous=savedRef();
  if(previous){
   button.textContent='Checking previous payment…';
   try{
    const state=await paymentRequest('cancel',{requestId:previous,phone});
    if(state.paymentStatus==='Paid'){finish(state.message,false,false,true);return;}
    if(!state.retryAllowed){finish('The previous payment needs review. Please contact the clinic.',true);return;}
   }catch(error){
    if(error.httpStatus!==404){finish(error.publicMessage||'The previous payment could not be checked. Do not pay again; contact the clinic.',true);return;}
   }
  }
  orderRequested=true;remember(requestId);
  const order=await paymentRequest('start',payload);
  if(order.paymentStatus==='Paid'){finish(order.message,false,false,true);return;}
  if(!order.orderId||!order.keyId)throw new Error('Missing payment order');
  orderReady=true;
  const checkout=new window.Razorpay({key:order.keyId,order_id:order.orderId,amount:order.amount,currency:order.currency,name:'Dr. Samik Sharma',description:'Consultation request',theme:{color:'#781d3c'},retry:{enabled:false},modal:{ondismiss:dismiss},handler:async result=>{
   if(settled||verifying)return;verifying=true;
   show('Checking your payment. Please do not pay again.');if(!dialog.open)showBookingDialog();
   try{const verified=await paymentRequest('verify',{requestId,paymentId:result.razorpay_payment_id,signature:result.razorpay_signature});finish(verified.message,false,false,verified.paymentStatus==='Paid');}
   catch{finish('Payment could not be confirmed yet. Do not pay again; contact the clinic.',true)}
  }});
  checkout.on('payment.failed',()=>{failed=true;if(typeof checkout.close==='function'){try{checkout.close()}catch{}}dismiss()});
  dialog.close();checkout.open();
 }catch(error){
  if(!orderRequested)finish('Unable to load secure checkout. Please check your connection and try again, or contact the clinic.',true,true);
  else if(!orderReady&&error.publicMessage){if([400,403,409,429].includes(error.httpStatus))remember(null);finish(error.publicMessage,true,error.httpStatus===400||error.httpStatus===503);}
  else if(orderReady)await dismiss();
  else finish('Could not receive a response while preparing your payment. Please contact the clinic before trying again.',true);
 }
}
dialog.addEventListener('cancel',event=>{if(bookingBusy)event.preventDefault()});
dialog.querySelector('.booking-close').addEventListener('click',event=>{if(bookingBusy)event.preventDefault()});
dialog.addEventListener('close',()=>{syncBookingViewport();if(!bookingBusy&&!dialog.open)resetBooking()});
dialog.onclick=e=>{if(e.target===dialog&&!bookingBusy&&!bookingCompactViewport.matches)dialog.close()};
$('#privacyLink').onclick=e=>{e.preventDefault();$('#privacyDialog').showModal();};
$('#bookingPrivacy').onclick=e=>{e.preventDefault();$('#privacyDialog').showModal();};
$('#currentYear').textContent=String(new Date().getFullYear());
// Reversible scroll choreography. Only reset after a section has completely
// left the viewport, and use the side it left from to set its next entrance.
let revealNodes=[],scrollRevealFrame=0;
function updateRevealNode(el,rect,height,first=false){
 if(rect.height<=0)return;
 const classes=el.classList;
 const onscreen=rect.top<height&&rect.bottom>0;
 const outside=rect.bottom< -36||rect.top>height+36;
 if(first){
  classes.add('motion-reveal');
  if(el.matches('.curated-card,.procedure-card,.related-grid>a')){
   const siblings=Array.from(el.parentElement.children);
   el.style.setProperty('--reveal-delay',Math.min(siblings.indexOf(el)%3,2)*.08+'s');
  }
 }
 if(onscreen){
  if(!classes.contains('visible'))classes.add('visible');
 }else if(first||outside){
  const up=rect.bottom<=0,shift=up?'-30px':'30px';
  if(el.style.getPropertyValue('--reveal-shift')!==shift){
   el.style.setProperty('--reveal-shift',shift);el.style.setProperty('--reveal-heading-shift',up?'-16px':'16px');
  }
  if(!classes.contains('ready'))classes.add('ready');
  if(classes.contains('visible'))classes.remove('visible');
 }
 // Reversible, bounded image parallax; object-position preserves the frame
 // and never moves the image beyond its own bounds.
 if(el.matches('.journey-visual,.doctor-portrait')){
  const progress=Math.max(0,Math.min(1,(height-rect.top)/(height+rect.height)));
  const offset=(progress-.5)*(window.innerWidth<=760?12:18);
  const value=offset.toFixed(2)+'%';
  if(el.style.getPropertyValue('--scroll-photo-offset')!==value)el.style.setProperty('--scroll-photo-offset',value);
 }
}
function updateScrollReveals(){
 if(!motionAllowed()||routeView==='admin')return;
 // Measure first, then write styles, to avoid interleaved forced layouts.
 const height=window.innerHeight;
 const measured=revealNodes.filter(el=>el.isConnected).map(el=>[el,el.getBoundingClientRect()]);
 for(const [el,rect] of measured) updateRevealNode(el,rect,height,!el.classList.contains('motion-reveal'));
}
function queueScrollReveals(){
 if(!motionAllowed()||routeView==='admin'||!revealNodes.length||scrollRevealFrame)return;
 scrollRevealFrame=requestAnimationFrame(()=>{scrollRevealFrame=0;updateScrollReveals()});
}
function initializeReveals(){
 if(scrollRevealFrame){cancelAnimationFrame(scrollRevealFrame);scrollRevealFrame=0}
 revealNodes=[];
 if(routeView==='admin')return;
 const scope=routeView==='home'?$('#homeView'):$('#detailView');
 if(!motionAllowed()){
  scope.querySelectorAll('.motion-reveal').forEach(el=>{el.classList.remove('motion-reveal','ready','visible');el.style.removeProperty('--scroll-photo-offset')});
  return;
 }
 revealNodes=Array.from(scope.querySelectorAll('.reveal,.curated-card,.procedure-card,.detail-main,.consult-box,.related-grid>a,.related h2,#detailView .contact-layout'));
 updateScrollReveals();
}
const onMotionPreference=()=>initializeReveals();
if(motionQuery.addEventListener)motionQuery.addEventListener('change',onMotionPreference);else motionQuery.addListener?.(onMotionPreference);
function startEditorialMotion(){
 if(!motionAllowed()||routeView==='admin')return;
 refreshSelections();
 document.fonts?.ready.then(refreshSelections);
 const hero=routeView==='home'?(currentRouteTag()==='home'?$('.hero'):null):$('.detail-hero');
 if(!hero)return;
 hero.classList.add('motion-intro');
 $('#header').classList.add('motion-header-intro');
 setTimeout(()=>{hero.classList.remove('motion-intro');$('#header').classList.remove('motion-header-intro')},1650);
}
async function initializeSite(){
 const tag=currentRouteTag(),initialAdmin=tag==='admin'||tag.startsWith('admin/');
 const controller=new AbortController();
 const deadline=setTimeout(()=>controller.abort(),initialAdmin?5000:2200);
 const options={render:false,signal:controller.signal};
 try{
  // Load authoritative content and media together. The admin gate and first
  // appointment list are also resolved before showing an authenticated workspace.
  const jobs=[loadPublishedContent(options),loadSiteMedia(options)];
  // Both editorial faces are preloaded; give the font a bounded opportunity
  // to settle before first paint so fallback glyphs do not jump on refresh.
  if(document.fonts?.load)jobs.push(Promise.race([Promise.allSettled([document.fonts.load('24px Editorial'),document.fonts.load('italic 24px Editorial')]),new Promise(resolve=>setTimeout(resolve,350))]));
  if(initialAdmin){
   activeAdminPage=Object.hasOwn(adminPageBuilders,tag.split('/')[1])?tag.split('/')[1]:'overview';
   jobs.push((async()=>{await loadAdminSession(options);if(adminSession?.authenticated&&['overview','appointments','pending-payments'].includes(activeAdminPage))await loadAppointments(options);})());
  }
  await Promise.allSettled(jobs);
 }finally{
  clearTimeout(deadline);
  // One DOM commit, one route render; no rehydration-induced animation replay.
  activeSlide=settings.feature;
  setHeading();renderFAQs();applyProfile();syncBookingMode();applySharedImages({animate:false,detail:false});
  route({initial:true});
  siteReady=true;
  document.documentElement.removeAttribute('data-site-booting');
  // Reset after unlocking the document, before observing the first viewport.
  if(typeof reloadToTop!=='undefined'&&reloadToTop)window.scrollTo({top:0,left:0,behavior:'instant'});
  initializeReveals();
  // Give the visitor the full configured delay after the visible page is ready.
  publicEnteredAt=performance.now();
  if(typeof startupFailsafe!=='undefined')clearTimeout(startupFailsafe);
  startEditorialMotion();startTimer();scheduleBookingPopup();
 }
}
initializeSite();
