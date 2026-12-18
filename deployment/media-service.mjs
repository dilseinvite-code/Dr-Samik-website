import {randomUUID} from 'node:crypto';
import {authenticated, sameOrigin, blobAuthOptions, response} from './admin-session.mjs';
const ROOT='samik-editorial/v1/';
const PREFIX=ROOT+'uploads/', META=ROOT+'metadata/', CONFIG=ROOT+'placements.json';
const MAX_BYTES=4*1024*1024;
const UPLOAD=/^upload-[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.(jpg|png|webp)$/;
const BUILT_IN=new Set(['practice-team.webp','practice-surgeon.webp','practice-conference.webp','practice-portrait.webp','editorial-face-assessment.webp','editorial-body-assessment.webp','editorial-reconstructive-assessment.webp','editorial-hair-assessment.webp','clinical-rhinoplasty.webp','clinical-liposuction.webp','clinical-abdominoplasty.webp','clinical-face-neck-lift.webp','clinical-scar-revision.webp','clinical-burn-reconstruction.webp','clinical-eyelid-surgery.webp','clinical-fat-grafting.webp','clinical-microsurgery.webp','clinical-fue.webp','clinical-skin-assessment.webp','clinical-consultation.webp','clinical-planning.webp','clinical-follow-up.webp','clinical-theatre.webp','doctor.webp','ss-aesthetics-logo.svg']);
const PROCS=['rhinoplasty','liposuction','tummy-tuck','face-neck-lift','scar-revision','burns-reconstruction','eyelid-surgery','fat-grafting','microsurgery','hair-transplant','skin-treatment'];
const SLOTS=new Set([...Array.from({length:4},(_,i)=>[`hero|${i}|photo`,`hero|${i}|inset`]).flat(),...PROCS.flatMap(id=>[`proc|${id}|image`,`proc|${id}|hero`]),'section|theatre','section|practice-surgeon','section|practice-conference','section|doctor','section|logo',...Array.from({length:3},(_,i)=>`journey|${i}`)]);
const validFile=f=>typeof f==='string'&&(UPLOAD.test(f)||BUILT_IN.has(f));
const clean=(s,fallback,max)=>String(s||fallback).replace(/[\u0000-\u001f\u007f]/g,' ').slice(0,max);
function format(bytes){
 if(bytes.length<12)return null;
 if(bytes[0]===255&&bytes[1]===216&&bytes[2]===255)return ['jpg','image/jpeg'];
 if(bytes.slice(0,8).join(',')==='137,80,78,71,13,10,26,10')return ['png','image/png'];
 if(String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WEBP')return ['webp','image/webp'];
 return null;
}
function options(auth){return {access:'private',...auth}}
async function readJson(store,path,auth){
 const result=await store.get(path,{...options(auth),useCache:false});
 if(!result)return {value:null,etag:null};
 if(result.statusCode!==200||!result.stream)throw Error('Unexpected storage response');
 return {value:await new Response(result.stream).json(),etag:result.blob.etag};
}
async function readPlacements(store,auth){
 const {value,etag}=await readJson(store,CONFIG,auth);
 const placements=Object.fromEntries(Object.entries(value||{}).filter(([k,v])=>SLOTS.has(k)&&validFile(v)));
 return {placements,etag};
}
async function listAll(store,prefix,auth){
 const blobs=[];let cursor;
 do {const r=await store.list({...auth,prefix,limit:100,cursor});blobs.push(...r.blobs);cursor=r.hasMore?r.cursor:undefined}while(cursor);
 return blobs;
}
async function getState(store,auth,isAdmin){
 const {placements}=await readPlacements(store,auth);
 if(!isAdmin)return {uploads:[...new Set(Object.values(placements).filter(f=>UPLOAD.test(f)))].map(file=>({file,name:'Published image',category:'Published',type:'Upload'})),placements,configured:true};
 const objects=await listAll(store,META,auth),uploads=[];
 for(let i=0;i<objects.length;i+=10){
   const values=await Promise.all(objects.slice(i,i+10).map(x=>readJson(store,x.pathname,auth)));
   for(const {value:v} of values)if(v&&UPLOAD.test(v.file))uploads.push(v);
 }
 uploads.sort((a,b)=>String(b.uploaded).localeCompare(String(a.uploaded)));
 return {uploads,placements,configured:true};
}
async function writePlacements(store,auth,entries){
 for(let attempt=0;attempt<4;attempt++){
   const {placements,etag}=await readPlacements(store,auth);
   try {await store.put(CONFIG,JSON.stringify({...placements,...Object.fromEntries(entries)}),{...options(auth),contentType:'application/json',addRandomSuffix:false,allowOverwrite:Boolean(etag),...(etag?{ifMatch:etag}:{}),cacheControlMaxAge:60});return}
   catch(e){if(attempt===3)throw e;}
 }
}
export function createMediaHandler(store,env=process.env){
 return async request=>{
  const url=new URL(request.url),op=url.searchParams.get('op')||({ '/api/media/upload':'upload','/api/media/placements':'placements' }[url.pathname])||(url.pathname.startsWith('/assets/upload-')?'asset':'state');
  const admin=authenticated(request,env);
  const auth=blobAuthOptions(env,request);
  try{
   if(op==='state'&&request.method==='GET'){
    if(!auth)return response({uploads:[],placements:{},configured:false});
    return response(await getState(store,auth,admin));
   }
   if(op==='asset'&&['GET','HEAD'].includes(request.method)){
    const file=url.searchParams.get('file')||url.pathname.split('/').pop();
    if(!auth||!UPLOAD.test(file))return new Response('Not found',{status:404});
    if(!admin&&!Object.values((await readPlacements(store,auth)).placements).includes(file))return new Response('Not found',{status:404});
    const result=await store.get(PREFIX+file,{...options(auth),useCache:false});
    if(!result||result.statusCode!==200||!result.stream)return new Response('Not found',{status:404});
    const mime={jpg:'image/jpeg',png:'image/png',webp:'image/webp'}[file.split('.').pop()];
    return new Response(request.method==='HEAD'?null:result.stream,{headers:{'Content-Type':mime,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
   }
   if(request.method!=='POST')return response({error:'Method not allowed.'},405);
   if(!admin||!sameOrigin(request))return response({error:'Admin sign-in required.'},401);
   if(!auth)return response({error:'Image storage is not configured.'},503);
   if(op==='upload'){
    if(Number(request.headers.get('content-length')||0)>MAX_BYTES+65536)return response({error:'Upload exceeds 4 MB.'},413);
    let form;try{form=await request.formData()}catch{return response({error:'Choose a valid image.'},400)};
    const file=form.get('file');
    if(!file||typeof file.arrayBuffer!=='function'||!file.size||file.size>MAX_BYTES)return response({error:'Choose a JPEG, PNG or WebP image under 4 MB.'},400);
    const bytes=new Uint8Array(await file.arrayBuffer()),detected=format(bytes);
    if(!detected)return response({error:'Only valid JPG, PNG or WebP images are supported.'},415);
    const ref='upload-'+randomUUID()+'.'+detected[0];
    await store.put(PREFIX+ref,bytes,{...options(auth),contentType:detected[1],addRandomSuffix:false});
    const metadata={file:ref,name:clean(form.get('name')||file.name,'Uploaded photo',120),category:clean(form.get('category'),'Custom',48),type:'Upload',size:file.size,uploaded:new Date().toISOString()};
    await store.put(META+ref+'.json',JSON.stringify(metadata),{...options(auth),contentType:'application/json',addRandomSuffix:false});
    return response({...await getState(store,auth,true),uploaded:ref},201);
   }
   if(op==='placements'){
    if(Number(request.headers.get('content-length')||0)>20000)return response({error:'Invalid image placement.'},413);
    let data;try{data=await request.json()}catch{return response({error:'Invalid image placement.'},400)};
    const entries=Object.entries(data?.placements||{});
    if(!entries.length||entries.length>SLOTS.size||entries.some(([k,v])=>!SLOTS.has(k)||!validFile(v)))return response({error:'Invalid image or placement.'},400);
    const refs=[...new Set(entries.map(([,v])=>v).filter(v=>UPLOAD.test(v)))];
    for(const ref of refs)if(!(await readJson(store,META+ref+'.json',auth)).value)return response({error:'One or more images no longer exist.'},404);
    await writePlacements(store,auth,entries);
    return response(await getState(store,auth,true));
   }
   return response({error:'Unknown media operation.'},404);
  }catch(error){console.error('Media storage error:',error?.name||'Error');return response({error:'Media storage request failed. Please try again.'},503)}
 };
}
