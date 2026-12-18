import {randomUUID} from 'node:crypto';
import {seedCaseImages} from './case-seed.mjs';
import {authenticated, sameOrigin, blobAuthOptions, response} from './admin-session.mjs';
const ROOT='samik-editorial/v1/';
const PREFIX=ROOT+'uploads/', META=ROOT+'metadata/', CONFIG=ROOT+'placements.json', CASES=ROOT+'cases.json', CASE_PREFIX=ROOT+'case-images/';
const MAX_BYTES=4*1024*1024;
const UPLOAD=/^upload-[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.(jpg|png|webp)$/;
const BUILT_IN=new Set(['practice-formal.webp','practice-theatre-detail.webp','practice-team.webp','practice-surgeon.webp','practice-conference.webp','practice-portrait.webp','editorial-face-assessment.webp','editorial-body-assessment.webp','editorial-reconstructive-assessment.webp','editorial-hair-assessment.webp','clinical-rhinoplasty.webp','clinical-liposuction.webp','clinical-abdominoplasty.webp','clinical-face-neck-lift.webp','clinical-scar-revision.webp','clinical-burn-reconstruction.webp','clinical-eyelid-surgery.webp','clinical-fat-grafting.webp','clinical-microsurgery.webp','clinical-fue.webp','clinical-skin-assessment.webp','clinical-consultation.webp','clinical-planning.webp','clinical-follow-up.webp','clinical-theatre.webp','doctor.webp','ss-aesthetics-logo.svg']);
const PROCS=['rhinoplasty','liposuction','tummy-tuck','face-neck-lift','scar-revision','burns-reconstruction','eyelid-surgery','fat-grafting','microsurgery','hair-transplant','skin-treatment'];
const SLOTS=new Set([...Array.from({length:4},(_,i)=>[`hero|${i}|photo`,`hero|${i}|inset`]).flat(),...PROCS.flatMap(id=>[`proc|${id}|image`,`proc|${id}|hero`]),'section|theatre','section|practice-surgeon','section|practice-conference','section|doctor','section|logo',...Array.from({length:3},(_,i)=>`journey|${i}`)]);
const CASE_UPLOAD=/^case-[a-f0-9-]{36}\.webp$/;
const SEED_CASE={id:'facial-case-01',title:'Facial case',category:'Face',before:'case-facial-before.webp',after:'case-facial-after.webp',published:true,consent:true};
const CASE_CATEGORIES=['Face','Body','Reconstructive','Hair & skin'];
const validCaseRef=f=>typeof f==='string'&&(CASE_UPLOAD.test(f)||f===SEED_CASE.before||f===SEED_CASE.after);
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
async function readCases(store,auth){
 const {value,etag}=await readJson(store,CASES,auth);
 const cases=Array.isArray(value)?value:[{...SEED_CASE}];
 return {cases,etag};
}
const publicCases=cases=>cases.filter(c=>c.published===true&&c.consent===true).map(({id,title,category,before,after})=>({id,title,category,before,after}));
async function updateCases(store,auth,change){
 for(let attempt=0;attempt<5;attempt++){
  const {cases,etag}=await readCases(store,auth);
  const next=change(cases);
  if(!next)return null;
  try{await store.put(CASES,JSON.stringify(next),{...options(auth),contentType:'application/json',addRandomSuffix:false,allowOverwrite:Boolean(etag),...(etag?{ifMatch:etag}:{}),cacheControlMaxAge:60});return next}
  catch(e){if(attempt===4)throw e}
 }
}
function cleanWebp(bytes){
 if(format(bytes)?.[0]!=='webp')return false;
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 if(view.getUint32(4,true)+8!==bytes.length)return false;
 let offset=12;
 while(offset+8<=bytes.length){
  const kind=String.fromCharCode(...bytes.slice(offset,offset+4));
  const n=view.getUint32(offset+4,true);
  if(kind==='EXIF'||kind==='XMP ')return false;
  offset+=8+n+(n%2);
 }
 return offset===bytes.length;
}
async function getState(store,auth,isAdmin){
 const [{placements},{cases}]=await Promise.all([readPlacements(store,auth),readCases(store,auth)]);
 if(!isAdmin)return {uploads:[...new Set(Object.values(placements).filter(f=>UPLOAD.test(f)))].map(file=>({file,name:'Published image',category:'Published',type:'Upload'})),placements,configured:true,cases:publicCases(cases)};
 const objects=await listAll(store,META,auth),uploads=[];
 for(let i=0;i<objects.length;i+=10){
   const values=await Promise.all(objects.slice(i,i+10).map(x=>readJson(store,x.pathname,auth)));
   for(const {value:v} of values)if(v&&UPLOAD.test(v.file))uploads.push(v);
 }
 uploads.sort((a,b)=>String(b.uploaded).localeCompare(String(a.uploaded)));
 return {uploads,placements,configured:true,cases};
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
   if(op==='case-asset'&&['GET','HEAD'].includes(request.method)){
    const file=url.searchParams.get('file')||'';
    if(!auth||!validCaseRef(file))return new Response('Not found',{status:404});
    if(!admin&&!publicCases((await readCases(store,auth)).cases).some(c=>c.before===file||c.after===file))return new Response('Not found',{status:404});
    if(Object.hasOwn(seedCaseImages,file))return new Response(request.method==='HEAD'?null:Buffer.from(seedCaseImages[file],'base64'),{headers:{'Content-Type':'image/webp','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
    const result=await store.get(CASE_PREFIX+file,{...options(auth),useCache:false});
    if(!result||result.statusCode!==200||!result.stream)return new Response('Not found',{status:404});
    return new Response(request.method==='HEAD'?null:result.stream,{headers:{'Content-Type':'image/webp','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
   }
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
   if(op==='case-upload'){
    if(Number(request.headers.get('content-length')||0)>MAX_BYTES+65536)return response({error:'Upload exceeds 4 MB.'},413);
    let form;try{form=await request.formData()}catch{return response({error:'Choose a valid image.'},400)}
    const file=form.get('file');
    if(!file||typeof file.arrayBuffer!=='function'||!file.size||file.size>MAX_BYTES)return response({error:'Choose a de-identified image under 4 MB.'},400);
    const bytes=new Uint8Array(await file.arrayBuffer());
    if(!cleanWebp(bytes))return response({error:'Use a metadata-free WebP image prepared by the results editor.'},415);
    const ref='case-'+randomUUID()+'.webp';
    await store.put(CASE_PREFIX+ref,bytes,{...options(auth),contentType:'image/webp',addRandomSuffix:false});
    return response({file:ref},201);
   }
   if(op==='cases'){
    if(Number(request.headers.get('content-length')||0)>16000)return response({error:'Request too large.'},413);
    let data;try{data=await request.json()}catch{return response({error:'Invalid comparison.'},400)}
    if(data.action==='remove'){
     const next=await updateCases(store,auth,cases=>cases.some(c=>c.id===data.id)?cases.filter(c=>c.id!==data.id):null);
     if(!next)return response({error:'Case not found.'},404);
     return response({cases:next});
    }
    const c=data.case;
    if(data.action!=='save'||!c||typeof c.title!=='string'||!c.title.trim()||c.title.trim().length>100||!CASE_CATEGORIES.includes(c.category)||typeof c.published!=='boolean'||typeof c.consent!=='boolean'||c.published&&!c.consent||!validCaseRef(c.before)||!validCaseRef(c.after)||c.before===c.after)return response({error:'Provide two separate anonymised images, a case label, and patient consent before publishing.'},400);
    // The bundled sample is a single matched pair, never combine it with a different case.
    const builtin=!CASE_UPLOAD.test(c.before)||!CASE_UPLOAD.test(c.after);
    if(builtin&&(c.before!==SEED_CASE.before||c.after!==SEED_CASE.after||c.id!==SEED_CASE.id))return response({error:'Use the matched pair or upload both replacement photos.'},400);
    for(const file of [c.before,c.after].filter(f=>CASE_UPLOAD.test(f))){
     const found=await store.get(CASE_PREFIX+file,{...options(auth),useCache:false});if(!found||found.statusCode!==200)return response({error:'One or more comparison images are missing.'},404);
     await found.stream?.cancel();
    }
    if(c.id&&typeof c.id!=='string')return response({error:'Invalid case ID.'},400);
    const id=c.id||randomUUID(),entry={id,title:clean(c.title.trim(),'Case',100),category:c.category,before:c.before,after:c.after,published:c.published,consent:c.consent};
    const next=await updateCases(store,auth,cases=>{
     const exists=cases.some(item=>item.id===id);
     if(c.id&&!exists||!exists&&cases.length>=40)return null;
     return exists?cases.map(item=>item.id===id?entry:item):[...cases,entry];
    });
    if(!next)return response({error:'Case not found or gallery limit reached.'},404);
    return response({cases:next});
   }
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
