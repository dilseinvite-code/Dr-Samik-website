'use strict';
/* Authentic footage is a progressive enhancement. The poster remains visible
   on limited-bandwidth devices, with reduced motion, or when playback fails. */
(() => {
 const films=[document.getElementById('heroFilm'),document.getElementById('heroFilmBody')].filter(Boolean);
 const home=document.getElementById('homeView');
 const player=document.getElementById('practiceFilmPlayer');
 const modal=document.getElementById('practiceFilmDialog');
 const title=document.getElementById('practiceFilmTitle');
 const motionEnabled=matchMedia('(prefers-reduced-motion: no-preference)');
 let inView=false, savedData=navigator.connection?.saveData===true;
 const sync=()=>{
  const ready=!document.documentElement.hasAttribute('data-site-booting');
  for(const film of films){
   const layer=film.closest('.hero-image'),i=Number(layer.dataset.photo);
   const defaultPhoto=placement('hero|'+i+'|photo',settings.heroImages[i]?.photo,features[i].photo)===features[i].photo;
   const shouldPlay=ready&&motionEnabled.matches&&!savedData&&defaultPhoto&&!home.hidden&&inView&&!document.hidden&&!document.querySelector('dialog[open]')&&layer.classList.contains('chosen')&&!document.querySelector('.hero-feature-tag').classList.contains('paused');
   if(shouldPlay){if(!film.getAttribute('src'))film.src=film.dataset.src;film.play().catch(()=>{})}
   else film.pause();
   if(!layer.classList.contains('chosen')||!defaultPhoto||!motionEnabled.matches||savedData)film.classList.remove('film-playing');
  }
 };
 for(const film of films){film.addEventListener('playing',()=>{if(film.closest('.hero-image').classList.contains('chosen'))film.classList.add('film-playing');else{film.pause();film.classList.remove('film-playing')}});film.addEventListener('error',()=>film.classList.remove('film-playing'))}
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync()},{threshold:.15}).observe(document.querySelector('.hero-main'));
 else inView=true;
 const observer=new MutationObserver(sync);
 films.forEach(film=>observer.observe(film.closest('.hero-image'),{attributes:true,attributeFilter:['class']}));
 observer.observe(home,{attributes:true,attributeFilter:['hidden']});
 observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-site-booting']});
 observer.observe(document.querySelector('.hero-feature-tag'),{attributes:true,attributeFilter:['class']});
 document.querySelectorAll('dialog').forEach(d=>observer.observe(d,{attributes:true,attributeFilter:['open']}));
 document.addEventListener('practice-media-ready',sync);
 document.addEventListener('visibilitychange',sync);
 motionEnabled.addEventListener?.('change',sync);
 const clips={
  team:{src:'assets/practice-team.mp4',poster:'assets/practice-team.webp',title:'Inside the operating theatre'},
  surgeon:{src:'assets/practice-surgeon.mp4',poster:'assets/practice-surgeon.webp',title:'Attention to detail'}
 };
 document.querySelectorAll('[data-practice-film]').forEach(button=>button.addEventListener('click',()=>{
  const clip=clips[button.dataset.practiceFilm];
  if(!clip||modal.open)return;
  player.poster=clip.poster;title.textContent=clip.title;player.src=clip.src;
  modal.showModal();player.play().catch(()=>{});
 }));
 modal.addEventListener('close',()=>{player.pause();player.removeAttribute('src');player.load()});
 modal.addEventListener('click',event=>{if(event.target===modal)modal.close()});
 const booking=document.getElementById('bookingDialog');
 new MutationObserver(()=>{if(booking.open&&modal.open)modal.close()}).observe(booking,{attributes:true,attributeFilter:['open']});
 window.addEventListener('hashchange',()=>{if(modal.open)modal.close();sync()});
 sync();
})();
