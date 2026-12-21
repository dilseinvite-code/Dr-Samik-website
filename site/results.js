'use strict';
(() => {
 const home=document.getElementById('resultsGallery');
 let category='All',visibleCount=8;
 const selections=new Map();
 const publicCase=c=>c.published!==false&&c.consent!==false;
 const areaLabels={nose:'Nasal area','male-chest':'Male chest',thigh:'Thigh area','lower-face':'Lower face'};
 const relatedAreas={rhinoplasty:['nose'],gynecomastia:['male-chest'],'male-body-contouring':['male-chest'],liposuction:['thigh'],'body-sculpting':['thigh'],'face-neck-lift':['lower-face'],'thread-lifts':['lower-face'],'jawline-definition':['lower-face']};
 const labelFor=c=>getProcedure(c.procedure)?.title||areaLabels[c.area]||c.category;
 function comparison(c,key){
  const state=selections.get(key)||{mode:'split',position:50};selections.set(key,state);
  return '<article class="case-card" data-comparison="'+esc(key)+'"><div class="results-meta"><div><span class="eyebrow">'+esc(labelFor(c))+'</span><h3>'+esc(c.title)+'</h3></div>'+('<div class="results-mode" role="group" aria-label="Comparison layout"><button type="button" data-result-mode="split" aria-pressed="'+(state.mode==='split')+'">Side by side</button><button type="button" data-result-mode="wipe" aria-pressed="'+(state.mode==='wipe')+'">Slider</button></div>')+'</div>'+
   '<div class="results-visual '+(state.mode==='wipe'?(c.compare==='split'?'results-adjustable':'results-wipe'):'results-split')+'" style="--comparison:'+state.position+'%"><figure class="results-before"><img loading="lazy" src="'+esc(caseImageUrl(c.before))+'" alt="Before — anonymised photograph"><figcaption>Before</figcaption></figure><figure class="results-after"><img loading="lazy" src="'+esc(caseImageUrl(c.after))+'" alt="After — anonymised photograph"><figcaption>After</figcaption></figure>'+(state.mode==='wipe'?'<div class="results-divider" aria-hidden="true"><span>‹ ›</span></div><input class="results-range" type="range" min="0" max="100" value="'+state.position+'" aria-label="Drag to compare before and after">':'')+'</div>'+
   (c.compare==='split'?'<p class="case-angle-note">Different camera angles or framing may apply. Adjust the two independent photographs; this is not an aligned overlay.</p>':'')+(c.procedure&&getProcedure(c.procedure)&&key.startsWith('home:')?'<a class="case-link" href="/procedures/'+esc(c.procedure)+'">Explore '+esc(getProcedure(c.procedure).title)+' <span aria-hidden="true">↗</span></a>':'')+'</article>';
 }
 const note='<p class="case-disclaimer">Photographs shared with permission. Privacy cropping or blurring may be applied. Anatomical examples without a confirmed operation are not labelled as specific treatment outcomes. Lighting, angle and healing may differ; individual results vary.</p>';
 function wireComparisons(root){
  root.querySelectorAll('[data-comparison]').forEach(card=>{
   const key=card.dataset.comparison,state=selections.get(key);
   card.querySelectorAll('[data-result-mode]').forEach(b=>b.onclick=()=>{
    state.mode=b.dataset.resultMode;state.position=50;
    key.startsWith('home:')?renderHome():renderDetailMedia(true);
    const current=Array.from(root.querySelectorAll('[data-comparison]')).find(el=>el.dataset.comparison===key);
    current?.querySelector('[data-result-mode="'+state.mode+'"]')?.focus({preventScroll:true});
   });
   const range=card.querySelector('.results-range');
   if(range)range.oninput=()=>{state.position=Number(range.value);card.querySelector('.results-visual').style.setProperty('--comparison',state.position+'%')};
  });
 }
 function renderHome(){
  const cases=(siteMedia.cases||[]).filter(publicCase);
  if(!cases.length){home.innerHTML='<div class="results-empty"><h3>Individual results, individual care.</h3><p>Ask the practice about relevant case examples during your consultation.</p></div>';return}
  const cats=['All',...new Set(cases.map(c=>c.category))];if(!cats.includes(category))category='All';
  const filtered=cases.filter(c=>category==='All'||c.category===category);
  home.innerHTML='<div class="case-gallery-toolbar"><div class="case-filters" role="group" aria-label="Filter patient results">'+cats.map(cat=>'<button type="button" data-case-category="'+esc(cat)+'" aria-pressed="'+(cat===category)+'">'+esc(cat==='All'?'All results':cat)+'</button>').join('')+'</div><span aria-live="polite">'+filtered.length+' '+(filtered.length===1?'case':'cases')+'</span></div><div class="case-grid">'+filtered.slice(0,visibleCount).map(c=>comparison(c,'home:'+c.id)).join('')+'</div>'+(filtered.length>visibleCount?'<button class="button light case-more" data-more-cases>Show more results</button>':'')+note;
  home.querySelectorAll('[data-case-category]').forEach(b=>b.onclick=()=>{category=b.dataset.caseCategory;visibleCount=8;renderHome();Array.from(home.querySelectorAll('[data-case-category]')).find(btn=>btn.dataset.caseCategory===category)?.focus({preventScroll:true})});
  home.querySelector('[data-more-cases]')?.addEventListener('click',()=>{visibleCount+=8;renderHome()});
  wireComparisons(home);
 }
 const approvedClips=()=> (siteMedia.clips||[]).filter(c=>publicCase(c)&&((c.procedure&&getProcedure(c.procedure))||['hair','practice'].includes(c.area)));
 function videoCard(c,link=false){
  const url='/api/media?op=clip-asset&file='+encodeURIComponent(c.file),poster=clipPosterUrl(c.file);
  return '<article class="treatment-video-card"><div class="treatment-video-frame"><video controls playsinline preload="'+(poster?'none':'metadata')+'" '+(poster?'poster="'+esc(poster)+'" ':'')+'src="'+esc(url)+'" aria-label="'+esc(c.title)+'"></video>'+(poster?'<button type="button" class="clip-preview-play" aria-label="Play '+esc(c.title)+'"><span aria-hidden="true">▶</span></button>':'')+'</div><h4>'+esc(c.title)+'</h4>'+(link&&c.procedure&&getProcedure(c.procedure)?'<a class="case-link" href="/procedures/'+esc(c.procedure)+'">'+esc(getProcedure(c.procedure).title)+' ↗</a>':c.area==='hair'&&!c.procedure?'<p class="case-angle-note">Hairline planning; the specific technique is not confirmed.</p>':'')+'</article>';
 }
 function wireVideos(root){
  root.querySelectorAll('video').forEach(video=>{
   const play=video.parentElement.querySelector('.clip-preview-play');
   play?.addEventListener('click',()=>video.play().catch(()=>{play.hidden=false}));
   video.addEventListener('play',()=>{
    if(play)play.hidden=true;
    document.querySelectorAll('.treatment-video-card video').forEach(other=>{if(other!==video)other.pause()});
   });
  });
 }
 function renderHomeClips(){
  const root=document.getElementById('approvedTreatmentClips');if(!root)return;
  const clips=approvedClips();root.hidden=!clips.length;
  root.innerHTML=clips.length?'<div class="treatment-subhead"><h3>More original practice footage</h3></div><div class="treatment-video-grid">'+clips.map(c=>videoCard(c,true)).join('')+'</div>':'';
  wireVideos(root);
 }
 function renderDetailMedia(resultsOnly=false){
  const root=document.querySelector('[data-treatment]'),videos=document.getElementById('treatmentVideos'),results=document.getElementById('treatmentResults');
  if(!root||!videos||!results)return;
  const procedure=root.dataset.treatment,p=getProcedure(procedure);if(!p)return;
  const clips=approvedClips().filter(c=>c.procedure===procedure);
  const cases=(siteMedia.cases||[]).filter(c=>publicCase(c)&&c.procedure===procedure);
  const areas=relatedAreas[procedure]||[];
  const related=(siteMedia.cases||[]).filter(c=>publicCase(c)&&!c.procedure&&areas.includes(c.area));
  const relatedClips=approvedClips().filter(c=>!c.procedure&&c.area==='hair'&&procedure==='hair-transplant');
  const hasMedia=!!(clips.length||relatedClips.length||cases.length||related.length);
  root.classList.toggle('treatment-media-compact',!hasMedia);
  const heading=root.querySelector('.treatment-media-head');
  if(heading)heading.innerHTML=hasMedia?'<div><span class="eyebrow">PRACTICE MEDIA</span><h2 id="treatmentMediaTitle">See the <em>real practice.</em></h2></div><p>Approved media related to this treatment.</p>':'<div><span class="eyebrow">PATIENT RESULTS</span><h2 id="treatmentMediaTitle">Explore our <em>case gallery.</em></h2></div><p>Discuss relevant case examples with the practice during your consultation.</p>';
  const jump=document.querySelector('[data-jump-media]');
  if(jump)jump.innerHTML=(hasMedia?'Videos &amp; results':'Patient gallery')+' <span aria-hidden="true">↓</span>';
  if(resultsOnly!==true){
   videos.hidden=!(clips.length||relatedClips.length);
   videos.innerHTML=(clips.length?'<div class="treatment-subhead"><h3>Treatment videos</h3></div><div class="treatment-video-grid">'+clips.map(c=>videoCard(c)).join('')+'</div>':'')+(relatedClips.length?'<div class="treatment-subhead"><h3>Related hair-restoration footage</h3><p>Real scalp planning footage. The exact procedure or technique has not been confirmed.</p></div><div class="treatment-video-grid">'+relatedClips.map(c=>videoCard(c)).join('')+'</div>':'');
   wireVideos(videos);
  }
  results.hidden=hasMedia&&!cases.length&&!related.length;
  results.innerHTML=(cases.length?'<div class="treatment-subhead"><h3>Before &amp; after</h3><p>Selected patient photographs shared with permission.</p></div><div class="case-grid">'+cases.map(c=>comparison(c,'detail:'+c.id)).join('')+'</div>':'')+(related.length?'<div class="treatment-subhead related-case-head"><h3>Related '+esc(areaLabels[related[0].area]||'anatomical area')+' comparisons</h3><p>The specific operation has not been confirmed, so these photographs are not presented as '+esc(p.title)+' outcomes.</p></div><div class="case-grid">'+related.map(c=>comparison(c,'detail:'+c.id)).join('')+'</div>':'')+(cases.length||related.length?note:'')+(!hasMedia?'<a class="button outline" href="/#results">View patient result gallery ↗</a>':'');
  wireComparisons(results);
 }
 document.addEventListener('practice-media-ready',()=>{renderHome();renderHomeClips();renderDetailMedia()});
 document.addEventListener('practice-detail-ready',renderDetailMedia);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)document.querySelectorAll('.treatment-video-card video').forEach(video=>video.pause())});
 renderHome();renderHomeClips();renderDetailMedia();
})();
