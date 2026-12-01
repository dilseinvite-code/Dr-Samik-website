import { createHmac, createHash, randomBytes, timingSafeEqual } from 'node:crypto';
const COOKIE = '__Host-ss_admin';
const SESSION_SECONDS = 8 * 60 * 60;
const digest = value => createHash('sha256').update(value).digest();
const equal = (a,b) => typeof a === 'string' && typeof b === 'string' && timingSafeEqual(digest(a),digest(b));
const accessKey = env => (env.ADMIN_ACCESS_KEY || '').trim();
export const configured = (env=process.env) => /^[a-fA-F0-9]{64}$/.test(accessKey(env));
const configIssue = env => !accessKey(env) ? 'missing' : !configured(env) ? 'invalid-format' : null;
// Vercel OIDC is injected into the request headers at runtime, not process.env.
export const blobAuthOptions = (env=process.env,request) => {
  if (env.BLOB_READ_WRITE_TOKEN) return {token:env.BLOB_READ_WRITE_TOKEN};
  const oidcToken=request?.headers.get('x-vercel-oidc-token') || env.VERCEL_OIDC_TOKEN;
  return env.BLOB_STORE_ID && oidcToken ? {oidcToken,storeId:env.BLOB_STORE_ID} : null;
};
export const storageConfigured = (env=process.env,request) => Boolean(blobAuthOptions(env,request));
export const response = (data,status=200,headers={}) => Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers}});
export function sameOrigin(request) {
  return request.headers.get('origin') === new URL(request.url).origin && !['cross-site','same-site'].includes(request.headers.get('sec-fetch-site'));
}
function sign(payload, env) { return createHmac('sha256',accessKey(env)).update('samik-admin-v1:'+payload).digest('base64url'); }
export function authenticated(request,env=process.env) {
  if (!configured(env)) return false;
  const raw=(request.headers.get('cookie')||'').split(';').map(v=>v.trim()).find(v=>v.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);
  if (!raw || raw.length > 200) return false;
  const [exp,nonce,sig,...extra]=raw.split('.');
  if (extra.length || !/^\d{10}$/.test(exp||'') || !/^[\w-]{24}$/.test(nonce||'') || !sig) return false;
  const now=Math.floor(Date.now()/1000);
  return Number(exp)>now && Number(exp)<=now+SESSION_SECONDS && equal(sig,sign(exp+'.'+nonce,env));
}
const cookie=(value,seconds)=>`${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${seconds}`;
export async function sessionHandler(request,env=process.env) {
  if (request.method==='GET') return response({authenticated:authenticated(request,env),configured:configured(env),configurationIssue:configIssue(env),storageConfigured:storageConfigured(env,request)});
  if(request.method!=='POST')return response({error:'Method not allowed.'},405);
  if(!sameOrigin(request))return response({error:'Invalid origin.'},403);
  if(Number(request.headers.get('content-length')||0)>2048)return response({error:'Invalid request.'},413);
  let data;try{data=await request.json()}catch{return response({error:'Invalid request.'},400)};
  if(data?.action==='logout')return response({authenticated:false},200,{'Set-Cookie':cookie('',0)});
  if(!configured(env))return response({error:'Admin access is not configured.'},503);
  if(data?.action!=='login'||typeof data.key!=='string'||data.key.length!==64||!equal(data.key,accessKey(env)))return response({error:'Invalid access key.'},401);
  const payload=`${Math.floor(Date.now()/1000)+SESSION_SECONDS}.${randomBytes(18).toString('base64url')}`;
  return response({authenticated:true,configured:true,storageConfigured:storageConfigured(env,request)},200,{'Set-Cookie':cookie(`${payload}.${sign(payload,env)}`,SESSION_SECONDS)});
}
