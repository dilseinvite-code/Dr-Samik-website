'use strict';
// Run before the first body paint. Do not let the static homepage paint behind
// an admin route or let progressive API responses replay entrance animations.
document.documentElement.setAttribute('data-site-booting','');
const startupFailsafe=setTimeout(()=>{
 if(!document.documentElement.hasAttribute('data-site-booting'))return;
 const message=document.getElementById('startupStatus');
 if(message)message.textContent='The connection is taking longer than expected. Please reload the page.';
 const retry=document.getElementById('startupRetry');
 if(retry){retry.href=location.href;retry.hidden=false;}
},9000);
