'use strict';
(() => {
 const home=document.getElementById('resultsGallery');
 let category='All',visibleCount=6;
 const selections=new Map();
 const publicCase=c=>c.published!==false&&c.consent!==false;
 const labelFor=c=>getProcedure(c.procedure)?.title||c.category;
 function comparison(c,key){
  const state=selections.get(key)||{mode:'split',position:50};selections.set(key,state);
  return '<article class="case-card" data-comparison="'+esc(key)+'"><div class="results-meta"><div><span class="eyebrow">'+esc(labelFor(c))+'</span><h3>'+esc(c.title)+'</h3></div>'+('<div class="results-mode" role="group" aria-label="Comparison layout"><button type="button" data-result-mode="split" aria-pressed="'+(state.mode==='split')+'">Side by side</button><button type="button" data-result-mode="wipe" aria-pressed="'+(state.mode==='wipe')+'">Slider</button></div>')+'</div>'+
   '<div class="results-visual '+(state.mode==='wipe'?(c.compare==='split'?'results-adjustable':'results-wipe'):'results-split')+'" style="--comparison:'+state.position+'%"><figure class="results-before"><img loading="lazy" src="'+esc(caseImageUrl(c.before))+'" alt="Before — anonymised photograph"><figcaption>Before</figcaption></figure><figure class="results-after"><img loading="lazy" src="'+esc(caseImageUrl(c.after))+'" alt="After — anonymised photograph"><figcaption>After</figcaption></figure>'+(state.mode==='wipe'?'<div class="results-divider" aria-hidden="true"><span>‹ ›</span></div><input class="results-range" type="range" min="0" max="100" value="'+state.position+'" aria-label="Drag to compare before and after">':'')+'</div>'+
   (c.compare==='split'?'<p class="case-angle-note">Different camera angles. Drag the slider to adjust the two independent photographs; this is not an aligned overlay.</p>':'')+(c.procedure&&getProcedure(c.procedure)&&key.startsWith('home:')?'<a class="case-link" href="/procedures/'+esc(c.procedure)+'">Explore '+esc(getProcedure(c.procedure).title)+' <span aria-hidden="true">↗</span></a>':'')+'</article>';
 }
 const note='<p class="case-disclaimer">Photographs shared with permission. Privacy cropping or blurring may be applied. Lighting, angle and healing may differ; individual results vary.</p>';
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
  home.querySelectorAll('[data-case-category]').forEach(b=>b.onclick=()=>{category=b.dataset.caseCategory;visibleCount=6;renderHome();Array.from(home.querySelectorAll('[data-case-category]')).find(btn=>btn.dataset.caseCategory===category)?.focus({preventScroll:true})});
  home.querySelector('[data-more-cases]')?.addEventListener('click',()=>{visibleCount+=6;renderHome()});
  wireComparisons(home);
 }
 const genericClips=[
  {title:'Inside the operating theatre',src:'assets/practice-team.mp4',poster:'assets/practice-team.webp'},
  {title:'A closer look at the surgical team',src:'assets/practice-surgeon.mp4',poster:'assets/practice-surgeon.webp'}
 ];
 function renderDetailMedia(resultsOnly=false){
  const root=document.querySelector('[data-treatment]'), videos=document.getElementById('treatmentVideos'),results=document.getElementById('treatmentResults');
  if(!root||!videos||!results)return;
  const procedure=root.dataset.treatment,p=getProcedure(procedure);if(!p)return;
  const clips=(siteMedia.clips||[]).filter(c=>publicCase(c)&&c.procedure===procedure);
  const cards=clips.length?clips.map(c=>({title:c.title,src:'/api/media?op=clip-asset&file='+encodeURIComponent(c.file)})):genericClips;
  // Do not imply general operating theatre footage shows the named treatment.
  if(resultsOnly!==true)videos.innerHTML='<div class="treatment-subhead"><h3>'+(clips.length?'Treatment videos':'Inside the practice')+'</h3><p>'+(clips.length?'Approved videos for '+esc(p.title)+'.':'Real practice footage, not a recording of this specific treatment.')+'</p></div><div class="treatment-video-grid">'+cards.map((c,i)=>'<article class="treatment-video-card"><div class="treatment-video-frame"><video controls playsinline preload="none" '+(c.poster?'poster="'+esc(c.poster)+'" ':'')+'src="'+esc(c.src)+'" aria-label="'+esc(c.title)+'"></video></div><h4>'+esc(c.title)+'</h4></article>').join('')+'</div>';
  const cases=(siteMedia.cases||[]).filter(c=>publicCase(c)&&c.procedure===procedure);
  const related=procedure==='rhinoplasty'?(siteMedia.cases||[]).filter(c=>publicCase(c)&&!c.procedure&&c.area==='nose'):[];
  results.innerHTML='<div class="treatment-subhead"><h3>Before &amp; after</h3><p>Selected patient photographs shared with permission.</p></div>'+(cases.length?'<div class="case-grid">'+cases.map(c=>comparison(c,'detail:'+c.id)).join('')+'</div>':'')+(related.length?'<div class="treatment-subhead related-case-head"><h3>Related nasal-area comparisons</h3><p>These photographs depict the nasal area. The specific operation has not been confirmed, so they are not presented as rhinoplasty outcomes.</p></div><div class="case-grid">'+related.map(c=>comparison(c,'detail:'+c.id)).join('')+'</div>':'')+(cases.length||related.length?note:'<div class="treatment-results-empty"><p>There are no published, verified comparisons for this treatment yet. Ask the practice to discuss relevant examples during your consultation.</p><button class="button outline" data-book>Book consultation</button></div>');
  wireComparisons(results);
  if(resultsOnly!==true)videos.querySelectorAll('video').forEach(video=>video.addEventListener('play',()=>videos.querySelectorAll('video').forEach(other=>{if(other!==video)other.pause()})));
 }
 document.addEventListener('practice-media-ready',()=>{renderHome();renderDetailMedia()});
 document.addEventListener('practice-detail-ready',renderDetailMedia);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)document.querySelectorAll('.treatment-video-card video').forEach(video=>video.pause())});
 renderHome();renderDetailMedia();
})();
