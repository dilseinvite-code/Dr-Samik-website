'use strict';
// Run before the first body paint. Do not let the static homepage paint behind
// an admin route or let progressive API responses replay entrance animations.
document.documentElement.setAttribute('data-site-booting','');
// A refresh is a new visit, not a request to restore the previous scroll.
// Keep intentional incoming section links and all admin/procedure routes.
const reloadToTop=performance.getEntriesByType?.('navigation')?.[0]?.type==='reload'||performance.navigation?.type===1;
if(reloadToTop){
 try{
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  if(/^#(?:home|procedures|journey|about|faqs|contact)$/.test(location.hash)){
   history.replaceState(history.state,'',location.pathname+location.search);
  }
 }catch{/* A restricted history environment should not block startup. */}
 window.scrollTo({top:0,left:0,behavior:'instant'});
}
const startupFailsafe=setTimeout(()=>{
 if(!document.documentElement.hasAttribute('data-site-booting'))return;
 const message=document.getElementById('startupStatus');
 if(message)message.textContent='The connection is taking longer than expected. Please reload the page.';
 const retry=document.getElementById('startupRetry');
 if(retry){retry.href=location.href;retry.hidden=false;}
},9000);
