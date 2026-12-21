/* Existing private site, backed by R2 for uploaded image objects and placement config. */
const STATIC=__ASSETS__;
const MAX_BYTES=8*1024*1024;
const UPLOAD=/^upload-[a-f0-9-]{36}\.(jpg|png|webp)$/;
const REAL_PROCS=["rhinoplasty","face-neck-lift","eyelid-surgery","otoplasty","thread-lifts","liposuction","tummy-tuck","body-sculpting","mommy-makeover","breast-augmentation","breast-reduction","mastopexy","post-cancer-breast-reconstruction","gynecomastia","male-body-contouring","jawline-definition","hair-transplant","prp-therapy","beard-eyebrow-restoration","post-trauma-reconstruction","limb-salvage","microsurgery","cleft-lip-palate","burns-reconstruction","scar-revision","keloid-management","hand-trauma","tendon-nerve-repair","congenital-hand-anomalies","tumor-excision","skin-cancer-reconstruction","complex-wounds","botox-fillers","chemical-peels","skin-boosters","laser-resurfacing","fat-grafting","skin-treatment"];
const VALID_SLOTS=new Set([
 ...Array.from({length:4},(_,i)=>['hero|'+i+'|photo','hero|'+i+'|inset']).flat(),
 ...REAL_PROCS.flatMap(id=>['proc|'+id+'|image','proc|'+id+'|hero']),
 'section|theatre','section|doctor','section|logo',...Array.from({length:3},(_,i)=>'journey|'+i)
]);
const info=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
function isImage(name){return UPLOAD.test(name)||(/^[-a-z0-9]+\.(webp|jpg|png|svg)$/.test(name)&&Object.hasOwn(STATIC,'/assets/'+name))}
function detect(b){if(b.length<12)return null;if(b[0]===255&&b[1]===216&&b[2]===255)return ['jpg','image/jpeg'];if(b.slice(0,8).join(',')==='137,80,78,71,13,10,26,10')return ['png','image/png'];if(String.fromCharCode(...b.slice(0,4))==='RIFF'&&String.fromCharCode(...b.slice(8,12))==='WEBP')return ['webp','image/webp'];return null}
function safeName(s){return String(s||'Uploaded image').replace(/[\u0000-\u001f\u007f]/g,' ').slice(0,120)}
async function listAll(bucket,prefix){let cursor;const out=[];do{const r=await bucket.list({prefix,cursor,include:['customMetadata','httpMetadata'],limit:100});out.push(...r.objects);cursor=r.truncated?r.cursor:undefined}while(cursor);return out}
async function state(bucket){const [images,slots]=await Promise.all([listAll(bucket,'uploads/'),listAll(bucket,'placements/')]);const uploads=images.map(o=>({file:o.key.slice('uploads/'.length),name:o.customMetadata?.name||'Uploaded photo',category:o.customMetadata?.category||'Custom',type:'Upload',size:o.size,uploaded:o.uploaded?.toISOString?.()||''})).filter(x=>UPLOAD.test(x.file)).sort((a,b)=>b.uploaded.localeCompare(a.uploaded));const placements={};for(const o of slots){const slot=decodeURIComponent(o.key.slice('placements/'.length));const file=o.customMetadata?.file;if(VALID_SLOTS.has(slot)&&isImage(file))placements[slot]=file}return {uploads,placements}}
function auth(request){return Boolean(request.headers.get('oai-authenticated-user-id'))}
function sourceAllowed(request){const origin=request.headers.get('origin');return !origin||origin===new URL(request.url).origin||request.headers.get('sec-fetch-site')==='same-origin'}
async function serve(request,env){
 const url=new URL(request.url); const path=url.pathname;
 if(path.startsWith('/api/media')){
   if(!env.BUCKET)return info({error:'Media storage is unavailable. Please try again later.'},503);
   if(path==='/api/media'&&request.method==='GET')return info(await state(env.BUCKET));
   if(!auth(request)||!sourceAllowed(request))return info({error:'Admin sign-in required.'},401);
   if(path==='/api/media/upload'&&request.method==='POST'){
     if(Number(request.headers.get('content-length')||0)>MAX_BYTES+65536)return info({error:'Upload exceeds 8 MB.'},413);
     let f;try{f=await request.formData()}catch{return info({error:'Choose a valid image.'},400)}
     const file=f.get('file');if(!file||typeof file.arrayBuffer!=='function'||file.size>MAX_BYTES||file.size===0)return info({error:'Choose a non-empty JPG, PNG or WebP image under 8 MB.'},400);
     const bytes=new Uint8Array(await file.arrayBuffer());const format=detect(bytes);if(!format)return info({error:'Only valid JPG, PNG or WebP images are supported.'},415);
     const name=safeName(f.get('name')||file.name), category=safeName(f.get('category')||'Custom').slice(0,48);
     const ref='upload-'+crypto.randomUUID()+'.'+format[0];
     await env.BUCKET.put('uploads/'+ref,bytes,{httpMetadata:{contentType:format[1]},customMetadata:{name,category}});
     return info({...await state(env.BUCKET),uploaded:ref},201);
   }
   if(path==='/api/media/placements'&&request.method==='POST'){
     let data;try{data=await request.json()}catch{return info({error:'Invalid image placement.'},400)}
     const entries=Object.entries(data?.placements||{});
     if(!entries.length||entries.length>VALID_SLOTS.size||entries.some(([k,v])=>!VALID_SLOTS.has(k)||!isImage(v)))return info({error:'Invalid image or placement.'},400);
     const unique=[...new Set(entries.map(([,v])=>v).filter(v=>UPLOAD.test(v)))];
     if((await Promise.all(unique.map(f=>env.BUCKET.head('uploads/'+f)))).some(x=>!x))return info({error:'One or more uploaded images no longer exist.'},404);
     await Promise.all(entries.map(([k,v])=>env.BUCKET.put('placements/'+encodeURIComponent(k),'',{customMetadata:{file:v}})));
     return info(await state(env.BUCKET));
   }
   return info({error:'Unknown media operation.'},404);
 }
 if(path.startsWith('/assets/upload-')){
   const file=path.slice('/assets/'.length);
   if(!UPLOAD.test(file)||!env.BUCKET)return new Response('Not found',{status:404});
   const o=await env.BUCKET.get('uploads/'+file);if(!o)return new Response('Not found',{status:404});
   return new Response(request.method==='HEAD'?null:o.body,{headers:{'Content-Type':o.httpMetadata?.contentType||'application/octet-stream','Cache-Control':'private, max-age=86400','X-Content-Type-Options':'nosniff'}});
 }
 const asset=STATIC[path==='/'?'/index.html':path];
 if(!asset)return new Response('Not found',{status:404});
 const bytes=Uint8Array.from(atob(asset[1]),c=>c.charCodeAt(0));
 return new Response(request.method==='HEAD'?null:bytes,{headers:{'Content-Type':asset[0],'Cache-Control':/\.(html|css|js)$/.test(path)||path==='/'?'no-cache':'private, max-age=3600','X-Content-Type-Options':'nosniff'}});
}
export default {async fetch(request,env){if(!['GET','HEAD','POST'].includes(request.method))return info({error:'Method not allowed.'},405);try{return await serve(request,env)}catch(e){console.error('Site media request failed',e?.message);return info({error:'Media storage request failed. Please try again.'},500)}}};
