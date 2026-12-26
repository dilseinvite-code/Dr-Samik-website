import {randomUUID} from 'node:crypto';
import {seedCaseImages} from './case-seed.mjs';
import {approvedCaseRows} from './approved-case-seed.mjs';
import {approvedClipRows,approvedClipFiles} from './approved-clip-seed.mjs';
import {approvedClipPosters} from './approved-clip-posters.mjs';
import {authenticated, sameOrigin, blobAuthOptions, response} from './admin-session.mjs';
const ROOT='samik-editorial/v1/';
const PREFIX=ROOT+'uploads/', META=ROOT+'metadata/', CONFIG=ROOT+'placements.json', CASES=ROOT+'cases.json', CASE_PREFIX=ROOT+'case-images/', CLIP_PREFIX=ROOT+'treatment-videos/';
const MAX_BYTES=4*1024*1024;
const UPLOAD=/^upload-[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.(jpg|png|webp)$/;
const BUILT_IN=new Set(["practice-nzapscon-2025.webp","catalogue-otoplasty.webp","catalogue-thread-lifts.webp","catalogue-body-sculpting.webp","catalogue-mommy-makeover.webp","catalogue-breast-augmentation.webp","catalogue-breast-reduction.webp","catalogue-mastopexy.webp","catalogue-post-cancer-breast-reconstruction.webp","catalogue-gynecomastia.webp","catalogue-male-body-contouring.webp","catalogue-jawline-definition.webp","catalogue-prp-therapy.webp","catalogue-beard-eyebrow-restoration.webp","catalogue-post-trauma-reconstruction.webp","catalogue-limb-salvage.webp","catalogue-cleft-lip-palate.webp","catalogue-keloid-management.webp","catalogue-hand-trauma.webp","catalogue-tendon-nerve-repair.webp","catalogue-congenital-hand-anomalies.webp","catalogue-tumor-excision.webp","catalogue-skin-cancer-reconstruction.webp","catalogue-complex-wounds.webp","catalogue-botox-fillers.webp","catalogue-chemical-peels.webp","catalogue-skin-boosters.webp","catalogue-laser-resurfacing.webp",'approved-hairline-planning.webp','approved-chest-planning.webp','practice-congress.webp','practice-professional.webp','practice-formal.webp','practice-theatre-detail.webp','practice-team.webp','practice-surgeon.webp','practice-conference.webp','practice-portrait.webp','editorial-face-assessment.webp','editorial-body-assessment.webp','editorial-reconstructive-assessment.webp','editorial-hair-assessment.webp','clinical-rhinoplasty.webp','clinical-liposuction.webp','clinical-abdominoplasty.webp','clinical-face-neck-lift.webp','clinical-scar-revision.webp','clinical-burn-reconstruction.webp','clinical-eyelid-surgery.webp','clinical-fat-grafting.webp','clinical-microsurgery.webp','clinical-fue.webp','clinical-skin-assessment.webp','clinical-consultation.webp','clinical-planning.webp','clinical-follow-up.webp','clinical-theatre.webp','doctor.webp','ss-aesthetics-logo.svg']);
import {PROCS,PROCEDURE_CATEGORY} from './procedure-catalog.mjs';
const SLOTS=new Set([...Array.from({length:4},(_,i)=>[`hero|${i}|photo`,`hero|${i}|inset`]).flat(),...PROCS.flatMap(id=>[`proc|${id}|image`,`proc|${id}|hero`]),'section|theatre','section|practice-surgeon','section|practice-conference','section|practice-congress','section|practice-professional','section|doctor','section|logo',...Array.from({length:3},(_,i)=>`journey|${i}`)]);
const CASE_UPLOAD=/^case-[a-f0-9-]{36}\.webp$/;
const SEED_CASES=[{id:'facial-case-01',title:'Facial case',category:'Face',area:'nose',compare:'wipe',before:'case-facial-before.webp',after:'case-facial-after.webp',published:true,consent:true},{id:'nasal-profile-02',title:'Nasal profile comparison',category:'Face',area:'nose',compare:'split',before:'case-nasal-profile-before.webp',after:'case-nasal-profile-after.webp',published:true,consent:true},...approvedCaseRows];
const CLIP_REF=/^clip-[a-f0-9-]{36}\.mp4$/;

const CASE_AREAS=new Set(['nose','male-chest','thigh','lower-face']);
const validClipRef=f=>typeof f==='string'&&(CLIP_REF.test(f)||Object.hasOwn(approvedClipFiles,f));
const CASE_CATEGORIES=['Face','Body','Reconstructive','Hair & skin'];
const validCaseRef=f=>typeof f==='string'&&(CASE_UPLOAD.test(f)||Object.hasOwn(seedCaseImages,f));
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
 let cases=Array.isArray(value)?value:Array.isArray(value?.cases)?value.cases:SEED_CASES.map(c=>({...c}));
 if(value&&Number(value.seedRevision||0)<2){
  cases=cases.map(c=>{const seed=SEED_CASES.find(x=>x.id===c.id&&x.before===c.before&&x.after===c.after);return seed?{...c,area:seed.area,compare:seed.compare}:c});
  if(!cases.some(c=>c.id===SEED_CASES[1].id))cases=[...cases,{...SEED_CASES[1]}];
 }
 let clips=Array.isArray(value?.clips)?value.clips:approvedClipRows.map(c=>({...c}));
 if(value&&Number(value.seedRevision||0)<3){
  cases=[...cases,...approvedCaseRows.filter(c=>!cases.some(x=>x.id===c.id)).map(c=>({...c}))];
  clips=[...clips,...approvedClipRows.filter(c=>!clips.some(x=>x.id===c.id)).map(c=>({...c}))];
 }
 return {cases,clips,etag};
}
const publicCases=cases=>cases.filter(c=>c.published===true&&c.consent===true).map(({id,title,category,before,after,procedure,area,compare})=>({id,title,category,before,after,procedure:PROCS.includes(procedure)?procedure:'',area:CASE_AREAS.has(area)?area:'',compare:compare==='split'?'split':'wipe'}));
const publicClips=clips=>clips.filter(c=>c.published===true&&c.consent===true&&(PROCS.includes(c.procedure)||['hair','practice'].includes(c.area))&&validClipRef(c.file)).map(({id,title,procedure,file,area})=>({id,title,procedure:PROCS.includes(procedure)?procedure:'',file,area:area||''}));
async function updateManifest(store,auth,key,change){
 for(let attempt=0;attempt<5;attempt++){
  const {cases,clips,etag}=await readCases(store,auth);
  const manifest={cases,clips,seedRevision:3};
  const next=change(manifest[key]);
  if(!next)return null;
  manifest[key]=next;
  try{await store.put(CASES,JSON.stringify(manifest),{...options(auth),contentType:'application/json',addRandomSuffix:false,allowOverwrite:Boolean(etag),...(etag?{ifMatch:etag}:{}),cacheControlMaxAge:60});return next}
  catch(e){if(attempt===4)throw e}
 }
}
const updateCases=(store,auth,change)=>updateManifest(store,auth,'cases',change);
function validMp4(bytes){
 if(bytes.length<32||String.fromCharCode(...bytes.slice(4,8))!=='ftyp')return false;
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 let offset=0,hasMoov=false,hasMdat=false;
 while(offset+8<=bytes.length){
  let size=view.getUint32(offset),name=String.fromCharCode(...bytes.slice(offset+4,offset+8));
  if(size<8||offset+size>bytes.length)return false;
  if(name==='moov')hasMoov=true;if(name==='mdat')hasMdat=true;
  offset+=size;
 }
 return offset===bytes.length&&hasMoov&&hasMdat;
}
async function clipResponse(request,stream){
 const bytes=Buffer.from(await new Response(stream).arrayBuffer()),size=bytes.length;
 const headers={'Content-Type':'video/mp4','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Accept-Ranges':'bytes'};
 const range=request.headers.get('range');
 if(range){
  const match=/^bytes=(\d*)-(\d*)$/.exec(range);
  if(!match||(!match[1]&&!match[2]))return new Response(null,{status:416,headers:{...headers,'Content-Range':'bytes */'+size}});
  const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2])),end=match[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1;
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=size||end<start)return new Response(null,{status:416,headers:{...headers,'Content-Range':'bytes */'+size}});
  return new Response(request.method==='HEAD'?null:bytes.subarray(start,end+1),{status:206,headers:{...headers,'Content-Range':`bytes ${start}-${end}/${size}`,'Content-Length':String(end-start+1)}});
 }
 return new Response(request.method==='HEAD'?null:bytes,{headers:{...headers,'Content-Length':String(size)}});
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
 const [{placements},{cases,clips}]=await Promise.all([readPlacements(store,auth),readCases(store,auth)]);
 if(!isAdmin)return {uploads:[...new Set(Object.values(placements).filter(f=>UPLOAD.test(f)))].map(file=>({file,name:'Published image',category:'Published',type:'Upload'})),placements,configured:true,cases:publicCases(cases),clips:publicClips(clips)};
 const objects=await listAll(store,META,auth),uploads=[];
 for(let i=0;i<objects.length;i+=10){
   const values=await Promise.all(objects.slice(i,i+10).map(x=>readJson(store,x.pathname,auth)));
   for(const {value:v} of values)if(v&&UPLOAD.test(v.file))uploads.push(v);
 }
 uploads.sort((a,b)=>String(b.uploaded).localeCompare(String(a.uploaded)));
 return {uploads,placements,configured:true,cases,clips};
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
   if(op==='clip-poster'&&['GET','HEAD'].includes(request.method)){
    const file=url.searchParams.get('file')||'';
    if(!auth||!Object.hasOwn(approvedClipPosters,file))return new Response('Not found',{status:404});
    if(!admin&&!publicClips((await readCases(store,auth)).clips).some(c=>c.file===file))return new Response('Not found',{status:404});
    return new Response(request.method==='HEAD'?null:Buffer.from(approvedClipPosters[file],'base64'),{headers:{'Content-Type':'image/webp','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
   }
   if(op==='clip-asset'&&['GET','HEAD'].includes(request.method)){
    const file=url.searchParams.get('file')||'';
    if(!auth||!validClipRef(file))return new Response('Not found',{status:404});
    if(!admin&&!publicClips((await readCases(store,auth)).clips).some(c=>c.file===file))return new Response('Not found',{status:404});
    if(Object.hasOwn(approvedClipFiles,file))return clipResponse(request,Buffer.from(approvedClipFiles[file],'base64'));
    const result=await store.get(CLIP_PREFIX+file,{...options(auth),useCache:false});
    if(!result||result.statusCode!==200||!result.stream)return new Response('Not found',{status:404});
    return clipResponse(request,result.stream);
   }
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
   if(op==='clip-upload'){
    if(Number(request.headers.get('content-length')||0)>MAX_BYTES+65536)return response({error:'Video exceeds 4 MB. Compress it first.'},413);
    let form;try{form=await request.formData()}catch{return response({error:'Choose a valid MP4 clip.'},400)}
    const file=form.get('file');
    if(!file||typeof file.arrayBuffer!=='function'||!file.size||file.size>MAX_BYTES)return response({error:'Choose a compressed MP4 under 4 MB.'},400);
    if(form.get('deidentified')!=='true')return response({error:'Confirm that identifiers and confidential details have been removed.'},400);
    const bytes=new Uint8Array(await file.arrayBuffer());
    if(!validMp4(bytes))return response({error:'Use a valid, non-fragmented MP4 video.'},415);
    const ref='clip-'+randomUUID()+'.mp4';
    await store.put(CLIP_PREFIX+ref,bytes,{...options(auth),contentType:'video/mp4',addRandomSuffix:false});
    return response({file:ref},201);
   }
   if(op==='clips'){
    if(Number(request.headers.get('content-length')||0)>16000)return response({error:'Request too large.'},413);
    let data;try{data=await request.json()}catch{return response({error:'Invalid video.'},400)}
    if(data.action==='remove'){
     const clips=await updateManifest(store,auth,'clips',items=>items.some(c=>c.id===data.id)?items.filter(c=>c.id!==data.id):null);
     return clips?response({clips}):response({error:'Video not found.'},404);
    }
    const c=data.clip;
    const seedClip=approvedClipRows.find(x=>x.id===c?.id&&x.file===c?.file);
    if(data.action!=='save'||!c||typeof c.title!=='string'||!c.title.trim()||c.title.trim().length>100||(!PROCS.includes(c.procedure)&&!(seedClip&&!c.procedure))||!validClipRef(c.file)||(!CLIP_REF.test(c.file)&&!seedClip)||typeof c.published!=='boolean'||typeof c.consent!=='boolean'||c.published&&!c.consent||c.id&&typeof c.id!=='string')return response({error:'Choose a confirmed treatment and a permitted video before publishing.'},400);
    if(!seedClip){const found=await store.get(CLIP_PREFIX+c.file,{...options(auth),useCache:false});
    if(!found||found.statusCode!==200)return response({error:'Video file missing.'},404);
    await found.stream?.cancel();}
    const id=c.id||randomUUID(),entry={id,title:clean(c.title.trim(),'Treatment video',100),procedure:c.procedure||'',area:seedClip?.area||'',file:c.file,published:c.published,consent:c.consent};
    const clips=await updateManifest(store,auth,'clips',items=>c.id&&!items.some(x=>x.id===id)||!c.id&&items.length>=40?null:c.id?items.map(x=>x.id===id?entry:x):[...items,entry]);
    return clips?response({clips}):response({error:'Video not found or gallery limit reached.'},404);
   }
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
    if(c?.procedure&&(!PROCS.includes(c.procedure)||PROCEDURE_CATEGORY[c.procedure]!==c.category))return response({error:'Choose a treatment matching the case category.'},400);
    if(data.action!=='save'||!c||typeof c.title!=='string'||!c.title.trim()||c.title.trim().length>100||!CASE_CATEGORIES.includes(c.category)||typeof c.published!=='boolean'||typeof c.consent!=='boolean'||c.published&&!c.consent||!validCaseRef(c.before)||!validCaseRef(c.after)||c.before===c.after)return response({error:'Provide two separate anonymised images, a case label, and patient consent before publishing.'},400);
    // Bundled pairs must remain matched; never combine different cases.
    const builtin=!CASE_UPLOAD.test(c.before)||!CASE_UPLOAD.test(c.after);
    const seed=SEED_CASES.find(x=>x.id===c.id&&x.before===c.before&&x.after===c.after);
    if(builtin&&!seed)return response({error:'Use the matched pair or upload both replacement photos.'},400);
    for(const file of [c.before,c.after].filter(f=>CASE_UPLOAD.test(f))){
     const found=await store.get(CASE_PREFIX+file,{...options(auth),useCache:false});if(!found||found.statusCode!==200)return response({error:'One or more comparison images are missing.'},404);
     await found.stream?.cancel();
    }
    if(c.id&&typeof c.id!=='string')return response({error:'Invalid case ID.'},400);
    const id=c.id||randomUUID(),entry={id,title:clean(c.title.trim(),'Case',100),category:c.category,procedure:c.procedure||'',area:seed?.area||'',compare:seed?.compare==='split'||c.compare==='split'?'split':'wipe',before:c.before,after:c.after,published:c.published,consent:c.consent};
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
