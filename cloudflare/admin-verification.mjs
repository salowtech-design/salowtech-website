import {validCsrf,readSession} from './security-session.mjs';
import {verifyTurnstile} from './turnstile.mjs';
const headers={'Cache-Control':'no-store, max-age=0','Pragma':'no-cache','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow, noarchive','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'};
const answer=(data,status=200,extra={})=>Response.json(data,{status,headers:{...headers,...extra}});
const denied=(status,error)=>answer({error},status);
async function payload(request){
 if(request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')throw Error('body');
 const declared=Number(request.headers.get('content-length')||0);if(!Number.isFinite(declared)||declared<0||declared>4096)throw Error('body');
 const reader=request.body?.getReader();if(!reader)throw Error('body');let bytes=0,text='';const decoder=new TextDecoder();
 while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>4096){await reader.cancel();throw Error('body');}text+=decoder.decode(value,{stream:true});}
 const value=JSON.parse(text+decoder.decode());
 if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).some(k=>k!=='turnstileToken')||typeof value.turnstileToken!=='string'||!value.turnstileToken||value.turnstileToken.length>2048)throw Error('body');
 return value;
}
// This diagnostic never issues an admin session, reads data or accepts credentials.
export async function handleAdminVerification(request,env,fetcher=fetch){
 const url=new URL(request.url);
 if(url.pathname!=='/api/admin/verification-check')return denied(404,'Not found');
 if(url.protocol!=='https:'||!String(env.ALLOWED_HOSTNAMES||'').split(',').map(x=>x.trim()).includes(url.hostname))return denied(403,'Host not allowed');
 if(request.method!=='POST')return answer({error:'Method not allowed'},405,{Allow:'POST'});
 const site=request.headers.get('sec-fetch-site');
 if(request.headers.get('origin')!==url.origin||(site&&site!=='same-origin'&&site!=='none'))return denied(403,'Origin not allowed');
 if(!await validCsrf(request,env))return denied(403,'Security session expired. Reload the page and retry.');
 const ip=request.headers.get('cf-connecting-ip');
 if(!env.ADMIN_LIMITER||!ip||!env.TURNSTILE_SECRET_KEY)return denied(503,'Verification is temporarily unavailable.');
 try{const limit=await env.ADMIN_LIMITER.limit({key:url.hostname+':admin-verification:'+ip});if(!limit.success)return answer({error:'Too many checks. Wait one minute.'},429,{'Retry-After':'60'});}catch{return denied(503,'Verification is temporarily unavailable.');}
 let body;try{body=await payload(request);}catch{return denied(400,'Invalid verification request.');}
 const session=await readSession(request.headers.get('cookie'),env.SESSION_SIGNING_SECRET);
 if(!session||!await verifyTurnstile(body.turnstileToken,url.hostname,session.nonce,env,fetcher,'admin_login'))return denied(400,'Verification did not pass. No sign-in was attempted.');
 return answer({verified:true,grantsAccess:false});
}
