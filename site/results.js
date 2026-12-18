'use strict';
(() => {
 const gallery=document.getElementById('resultsGallery');
 let activeId=null,mode='split',position=50;
 const publicCase=c=>c.published!==false&&c.consent!==false;
 const render=()=>{
  const cases=(siteMedia.cases||[]).filter(publicCase);
  if(!cases.length){gallery.innerHTML='<div class="results-empty"><h3>Individual results, individual care.</h3><p>Ask the practice about relevant case examples during your consultation.</p></div>';return;}
  const c=cases.find(item=>item.id===activeId)||cases[0];activeId=c.id;
  gallery.innerHTML='<div class="results-meta"><div><span class="eyebrow">'+esc(c.category)+'</span><h3>'+esc(c.title)+'</h3></div><div class="results-mode" role="group" aria-label="Comparison layout"><button type="button" data-result-mode="split" aria-pressed="'+(mode==='split')+'">Side by side</button><button type="button" data-result-mode="wipe" aria-pressed="'+(mode==='wipe')+'">Slider</button></div></div>'+
   '<div class="results-visual '+(mode==='wipe'?'results-wipe':'results-split')+'" style="--comparison:'+position+'%"><figure class="results-before"><img loading="lazy" src="'+esc(caseImageUrl(c.before))+'" alt="Before — anonymised photograph"><figcaption>Before</figcaption></figure><figure class="results-after"><img loading="lazy" src="'+esc(caseImageUrl(c.after))+'" alt="After — anonymised photograph"><figcaption>After</figcaption></figure>'+(mode==='wipe'?'<div class="results-divider" aria-hidden="true"><span>‹ ›</span></div><input class="results-range" type="range" min="0" max="100" value="'+position+'" aria-label="Drag to compare before and after">':'')+'</div>'+
   '<div class="results-footer"><p>Photographs shared with permission. Privacy cropping or blurring may be applied. Lighting, angle and healing may differ; results vary.</p>'+(cases.length>1?'<div class="results-nav"><button type="button" data-case-prev aria-label="Previous case">‹</button><span>'+String(cases.indexOf(c)+1).padStart(2,'0')+' / '+String(cases.length).padStart(2,'0')+'</span><button type="button" data-case-next aria-label="Next case">›</button></div>':'')+'</div>';
  gallery.querySelectorAll('[data-result-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.resultMode;position=50;render();gallery.querySelector('[data-result-mode="'+mode+'"]')?.focus()});
  const range=gallery.querySelector('.results-range');
  if(range)range.oninput=()=>{position=Number(range.value);gallery.querySelector('.results-visual').style.setProperty('--comparison',position+'%')};
  gallery.querySelector('[data-case-prev]')?.addEventListener('click',()=>{activeId=cases[(cases.indexOf(c)+cases.length-1)%cases.length].id;position=50;render()});
  gallery.querySelector('[data-case-next]')?.addEventListener('click',()=>{activeId=cases[(cases.indexOf(c)+1)%cases.length].id;position=50;render()});
 };
 document.addEventListener('practice-media-ready',render);render();
})();
