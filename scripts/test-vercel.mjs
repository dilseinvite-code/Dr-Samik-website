import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {sessionHandler, authenticated} from '../deployment/admin-session.mjs';
import {createMediaHandler} from '../deployment/media-service.mjs';
class MockBlob {
 constructor(){this.files=new Map()}
 async get(path){const v=this.files.get(path);if(!v)return null;return {statusCode:200,stream:new Response(v.bytes).body,blob:{etag:v.etag,contentType:v.type}}}
 async list({prefix}){return {blobs:[...this.files.keys()].filter(k=>k.startsWith(prefix)).map(pathname=>({pathname})),hasMore:false}}
 async put(path,body,{contentType,allowOverwrite=false,ifMatch}){const prev=this.files.get(path);if(prev&&!allowOverwrite||ifMatch&&prev?.etag!==ifMatch)throw Error('conflict');const bytes=typeof body==='string'?Buffer.from(body):Buffer.from(body);const etag=createHash('sha256').update(bytes).digest('hex');this.files.set(path,{bytes,type:contentType,etag});return {pathname:path,etag}}
}
const env={ADMIN_ACCESS_KEY:'f'.repeat(64),BLOB_READ_WRITE_TOKEN:'mock-only'};
const store=new MockBlob(),media=createMediaHandler(store,env),origin='https://preview.example';
const request=(path,opts={})=>new Request(origin+path,opts);
const json=async(method,path,body,cookie,extra={})=>{const headers={...(body?{'Content-Type':'application/json'}:{}),...(cookie?{cookie}:{}),origin,'sec-fetch-site':'same-origin',...extra};return media(request(path,{method,headers,...(body?{body:JSON.stringify(body)}:{})}))};
assert.deepEqual(await (await createMediaHandler(store,{})(request('/api/media'))).json(),{uploads:[],placements:{},configured:false});
assert.equal((await sessionHandler(request('/api/admin-session'),env)).status,200);
const oidcEnv={ADMIN_ACCESS_KEY:env.ADMIN_ACCESS_KEY+'\n',BLOB_STORE_ID:'store_mock'};
const oidcHeader={'x-vercel-oidc-token':'mock-request-token'};
assert.deepEqual(await (await sessionHandler(request('/api/admin-session',{headers:oidcHeader}),oidcEnv)).json(),{authenticated:false,configured:true,configurationIssue:null,storageConfigured:true});
assert.equal((await (await sessionHandler(request('/api/admin-session'),{ADMIN_ACCESS_KEY:'invalid'})).json()).configurationIssue,'invalid-format');
assert.equal((await (await sessionHandler(request('/api/admin-session'),{})).json()).configurationIssue,'missing');
const oidcCalls=[];
const oidcStore={get:async(path,opts)=>{oidcCalls.push(opts);return null}};
assert.equal((await (await createMediaHandler(oidcStore,oidcEnv)(request('/api/media',{headers:oidcHeader}))).json()).configured,true);
assert.equal(oidcCalls.length,1);
assert.equal(oidcCalls[0].oidcToken,oidcHeader['x-vercel-oidc-token']);
assert.equal(oidcCalls[0].storeId,oidcEnv.BLOB_STORE_ID);
assert.equal((await (await createMediaHandler(oidcStore,oidcEnv)(request('/api/media'))).json()).configured,false);
const login=(key,src=origin)=>sessionHandler(request('/api/admin-session',{method:'POST',headers:{origin:src,'Content-Type':'application/json'},body:JSON.stringify({action:'login',key})}),env);
assert.equal((await login('bad')).status,401);
assert.equal((await login(env.ADMIN_ACCESS_KEY,'https://cross.example')).status,403);
const signed=await login(env.ADMIN_ACCESS_KEY);
assert.equal(signed.status,200);const set=signed.headers.get('set-cookie');assert.ok(set.includes('HttpOnly')&&set.includes('Secure')&&set.includes('SameSite=Strict'));
const cookie=set.split(';')[0];
assert.equal(authenticated(request('/api/media',{headers:{cookie}}),env),true);
assert.equal(authenticated(request('/api/media',{headers:{cookie:cookie+'bad'}}),env),false);
assert.equal(authenticated(request('/api/media',{headers:{'oai-authenticated-user-id':'forged'}}),env),false);
assert.equal((await json('POST','/api/media/placements',{placements:{'hero|0|photo':'doctor.webp'}})).status,401);
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aS2kAAAAASUVORK5CYII=','base64');
const form=()=>{const f=new FormData();f.append('file',new Blob([png],{type:'image/png'}),'test.png');f.append('name','Private test image');return f};
assert.equal((await media(request('/api/media?op=upload',{method:'POST',headers:{origin},body:form()}))).status,401);
const upload=await media(request('/api/media?op=upload',{method:'POST',headers:{origin,cookie},body:form()}));assert.equal(upload.status,201);
const {uploaded,uploads}=await upload.json();assert.equal(uploads[0].name,'Private test image');assert.ok(uploaded.startsWith('upload-'));
const publicBefore=await (await media(request('/api/media'))).json();assert.equal(publicBefore.uploads.length,0);
assert.equal((await media(request('/assets/'+uploaded))).status,404);
const pre=await media(request('/api/media?op=asset&file='+uploaded,{headers:{cookie}}));assert.equal(pre.status,200);assert.deepEqual(Buffer.from(await pre.arrayBuffer()),png);
assert.equal((await json('POST','/api/media?op=placements',{placements:{invalid:uploaded}},cookie)).status,400);
assert.equal((await json('POST','/api/media?op=placements',{placements:{'hero|0|photo':'upload-00000000-0000-0000-0000-000000000000.png'}},cookie)).status,404);
assert.equal((await json('POST','/api/media?op=placements',{placements:{'hero|0|photo':uploaded}},cookie,{origin:'https://bad.example'})).status,401);
assert.equal((await json('POST','/api/media?op=placements',{placements:{'hero|0|photo':uploaded}},cookie)).status,200);
const state=await (await media(request('/api/media'))).json();assert.equal(state.placements['hero|0|photo'],uploaded);assert.equal(state.uploads[0].name,'Published image');
const publicImg=await media(request('/assets/'+uploaded));assert.equal(publicImg.status,200);assert.deepEqual(Buffer.from(await publicImg.arrayBuffer()),png);
const [a,b]=await Promise.all([json('POST','/api/media?op=placements',{placements:{'hero|0|photo':'editorial-face-assessment.webp'}},cookie),json('POST','/api/media?op=placements',{placements:{'section|logo':'ss-aesthetics-logo.svg'}},cookie)]);assert.equal(a.status,200);assert.equal(b.status,200);
const latest=await (await createMediaHandler(store,env)(request('/api/media'))).json();assert.equal(latest.placements['hero|0|photo'],'editorial-face-assessment.webp');assert.equal(latest.placements['section|logo'],'ss-aesthetics-logo.svg');
assert.equal((await media(request('/assets/'+uploaded))).status,404);
const logout=await sessionHandler(request('/api/admin-session',{method:'POST',headers:{origin,cookie,'Content-Type':'application/json'},body:JSON.stringify({action:'logout'})}),env);assert.ok(logout.headers.get('set-cookie').includes('Max-Age=0'));
const html=await readFile('vercel-public/index.html','utf8');assert.ok(html.includes('bookingDialog')&&html.includes('admin.js'));
console.log('Passed Vercel build, fail-closed admin session, forged credentials, same-origin enforcement, upload and private/public image delivery, placement restoration, concurrent saves, and logout.');
