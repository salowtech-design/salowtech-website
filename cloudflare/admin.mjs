import {validCsrf} from './security-session.mjs';
import {identitySession} from './worker-auth.mjs';
import {handleAdminAi} from './admin-ai.mjs';
const E=new TextEncoder();
const COOKIE='__Host-salowtech_admin';
const TTL=30*60*1000;
const headers={'Cache-Control':'no-store, max-age=0','Pragma':'no-cache','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'};
const response=(data,status=200,extra={})=>Response.json(data,{status,headers:{...headers,...extra}});
const deny=(status,error)=>response({error},status);
const enc=a=>btoa(String.fromCharCode(...new Uint8Array(a))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
const dec=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')+'='.repeat((4-s.length%4)%4)),x=>x.charCodeAt(0));
async function hkey(secret){return crypto.subtle.importKey('raw',E.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);}
function configured(env){return typeof env.ADMIN_ACCESS_KEY==='string'&&env.ADMIN_ACCESS_KEY.length>=40&&typeof env.SESSION_SIGNING_SECRET==='string'&&env.SESSION_SIGNING_SECRET.length>=32;}
async function sessionKey(env){
 const raw=await crypto.subtle.sign('HMAC',await hkey(env.SESSION_SIGNING_SECRET),E.encode('salowtech-admin-session-v1:'+env.ADMIN_ACCESS_KEY));
 return crypto.subtle.importKey('raw',raw,{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
}
export async function validAdmin(header,env,now=Date.now()){
 if(!configured(env))return false;
 try{
  const matches=String(header||'').split(';').map(x=>x.trim()).filter(x=>x.startsWith(COOKIE+'='));if(matches.length!==1)return false;
  const token=matches[0].slice(COOKIE.length+1);if(token.length>220)return false;
  const [issued,nonce,sig,extra]=token.split('.');if(extra||!/^\d{13}$/.test(issued)||!/^[A-Za-z0-9_-]{32}$/.test(nonce||'')||!/^[A-Za-z0-9_-]{43}$/.test(sig||''))return false;
  const age=now-Number(issued);if(age<0||age>TTL)return false;
  return await crypto.subtle.verify('HMAC',await sessionKey(env),dec(sig),E.encode('admin:'+issued+'.'+nonce));
 }catch{return false;}
}
async function issueAdmin(env,now=Date.now()){
 const nonce=enc(crypto.getRandomValues(new Uint8Array(24))),payload=now+'.'+nonce;
 const sig=enc(await crypto.subtle.sign('HMAC',await sessionKey(env),E.encode('admin:'+payload)));
 return COOKIE+'='+payload+'.'+sig+'; Path=/; Max-Age=1800; Secure; HttpOnly; SameSite=Strict';
}
async function loginBody(request){
 if(request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')throw Error('body');
 const size=Number(request.headers.get('content-length')||0);if(!Number.isFinite(size)||size>1024||size<0)throw Error('body');
 const reader=request.body?.getReader();if(!reader)throw Error('body');let n=0,all='';const decoder=new TextDecoder();
 while(true){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>1024){await reader.cancel();throw Error('body');}all+=decoder.decode(value,{stream:true});}
 const j=JSON.parse(all+decoder.decode());if(!j||typeof j!=='object'||Array.isArray(j))throw Error('body');return j;
}
function sameOrigin(request,url){return request.headers.get('origin')===url.origin;}
async function verifyCredential(given,expected,secret){
 // This is a vault-generated random access key, not a user-chosen password.
 // WebCrypto verifies HMAC in constant time; neither key is returned or logged.
 const k=await hkey(secret),signature=await crypto.subtle.sign('HMAC',k,E.encode(expected));
 return crypto.subtle.verify('HMAC',k,signature,E.encode(given));
}
function parseCursor(value){
 if(!value)return null;if(value.length>240)throw Error('cursor');
 const j=JSON.parse(new TextDecoder().decode(dec(value)));
 if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,6})?\+00:00$|^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,6})?Z$/.test(j.t||'')||!/^LEAD-[a-zA-Z0-9-]{1,80}$/.test(j.id||''))throw Error('cursor');
 return j;
}
async function readLeads(url,env,key,fetcher){
 let cursor;try{cursor=parseCursor(url.searchParams.get('cursor'));}catch{return deny(400,'Invalid page. Refresh the enquiry list.');}
 try{
  const db=new URL(env.SUPABASE_URL.replace(/\/$/,'')+'/rest/v1/leads');
  db.searchParams.set('select','id,created_at,name,email,phone,service,source_page,message,status,recaptcha_verified,contacted,contacted_at,contacted_by');db.searchParams.set('order','created_at.desc,id.desc');db.searchParams.set('limit','101');
  if(cursor)db.searchParams.set('or','(created_at.lt.'+cursor.t+',and(created_at.eq.'+cursor.t+',id.lt.'+cursor.id+'))');
  const h={apikey:key};if(key.startsWith('eyJ'))h.Authorization='Bearer '+key;
  const r=await fetcher(db.toString(),{method:'GET',headers:h,signal:AbortSignal.timeout(8000)});
  if(!r.ok)return deny(503,'Enquiries could not be loaded. Try refreshing.');
  const rows=await r.json();if(!Array.isArray(rows)||rows.length>101)return deny(503,'Unexpected storage response.');
  const fields=['id','created_at','name','email','phone','service','source_page','message','status','recaptcha_verified'];
  const leads=rows.slice(0,100).map(row=>{const o=Object.fromEntries(fields.map(f=>[f,row[f]??null]));o.contacted=row.contacted??null;o.contactedAt=row.contacted_at??null;o.contactedBy=row.contacted_by??null;return o;});
  const last=leads.at(-1);const nextCursor=rows.length>100&&last?enc(E.encode(JSON.stringify({t:last.created_at,id:last.id}))):null;
  return response({leads,nextCursor});
 }catch{return deny(503,'Enquiries could not be loaded. Try refreshing.');}
}
// Shared CRM follow-up status write: the manual button path and the admin-AI
// confirm path both call this. The app role's column grants restrict the write to
// the three CRM fields. source is 'manual' or 'admin_ai' for the audit trail.
async function updateContacted(env,fetcher,id,contacted,username,source){
 const db=new URL(env.SUPABASE_URL.replace(/\/$/,'')+'/rest/v1/leads');db.searchParams.set('id','eq.'+id);
 const h={apikey:env.SUPABASE_APP_KEY,'content-type':'application/json',Prefer:'return=representation'};if(env.SUPABASE_APP_KEY.startsWith('eyJ'))h.Authorization='Bearer '+env.SUPABASE_APP_KEY;
 let r;try{r=await fetcher(db.toString(),{method:'PATCH',headers:h,body:JSON.stringify({contacted,contacted_at:new Date().toISOString(),contacted_by:username}),signal:AbortSignal.timeout(8000)});}catch{return deny(503,'Enquiry storage is unavailable.');}
 if(!r.ok)return deny(503,'Status could not be saved. Try again.');
 let rows;try{rows=await r.json();}catch{return deny(503,'Unexpected storage response.');}
 if(!Array.isArray(rows)||rows.length!==1||rows[0]?.id!==id||rows[0]?.contacted!==contacted)return deny(503,'Status was not confirmed. Refresh and try again.');
 return response({lead:{id:rows[0].id,contacted:rows[0].contacted??null,contactedAt:rows[0].contacted_at??null,contactedBy:rows[0].contacted_by??null}});
}
export async function handleAdmin(request,env,fetcher=fetch){
 const url=new URL(request.url),path=url.pathname;
 if(!['/api/admin/login','/api/admin/session','/api/admin/leads','/api/admin/leads/contacted','/api/admin/analytics','/api/admin/ai','/api/admin/ai/confirm','/api/admin/logout'].includes(path))return deny(404,'Not found');
 if(env.AUTH_V2_ENABLED==='true'&&path.startsWith('/api/admin/ai')){
  // Admin AI assistant (staged, docs/ADMIN-AI-SCOPE.md): aggregate-only context to
  // the provider, proposal/confirm split, owner identity sessions only for mutations.
  return await handleAdminAi(request,env,fetcher,{validCsrf,identitySession,validAdmin,sameOrigin,updateContacted});
 }
 if(env.AUTH_V2_ENABLED!=='true'&&path.startsWith('/api/admin/ai'))return deny(404,'Not found');
 if(url.protocol!=='https:'||!String(env.ALLOWED_HOSTNAMES||'').split(',').map(x=>x.trim()).includes(url.hostname))return deny(403,'Host not allowed');
 if(env.AUTH_V2_ENABLED==='true'&&path==='/api/admin/leads'){
  // Factors mode: enquiries require an identity session and the least-privilege key.
  if(request.method!=='GET')return response({error:'Method not allowed'},405,{Allow:'GET'});
  const siteFactor=request.headers.get('sec-fetch-site');if(siteFactor&&siteFactor!=='same-origin'&&siteFactor!=='none')return deny(403,'Origin not allowed');
  let profile;try{profile=await identitySession(request,env,fetcher);}catch{return deny(503,'Sign-in is temporarily unavailable.');}
  if(!profile&&env.AUTH_LEGACY_RETIRED!=='true'){
   // Transition only: the existing authorized owner may still hold a legacy session,
   // validated by the unchanged legacy verifier. Reads still use the least-privilege
   // key; the broad key is never used in factors mode, and there is no unauthenticated fallback.
   if(await validAdmin(request.headers.get('cookie'),env))profile={username:'ayush',displayName:'Ayush',role:'owner',avatarKey:1,canViewLeads:true,canUpdateContacted:false,legacy:true};
  }
  if(!profile)return deny(401,'Sign in to view enquiries.');
  if(typeof env.SUPABASE_APP_KEY!=='string'||env.SUPABASE_APP_KEY.length<20)return deny(503,'Enquiry storage is unavailable.');
  return await readLeads(url,env,env.SUPABASE_APP_KEY,fetcher);
 }
 if(path==='/api/admin/analytics'){
  // Real analytics read (docs/ANALYTICS-DESIGN.md). Same audience as enquiries in
  // factors mode (identity session, or the transition legacy session), the legacy
  // owner session otherwise. Reads go through the app role's summary RPC only.
  if(request.method!=='GET')return response({error:'Method not allowed'},405,{Allow:'GET'});
  const siteAnalytics=request.headers.get('sec-fetch-site');if(siteAnalytics&&siteAnalytics!=='same-origin'&&siteAnalytics!=='none')return deny(403,'Origin not allowed');
  let allowed=false;
  if(env.AUTH_V2_ENABLED==='true'){
   let profile;try{profile=await identitySession(request,env,fetcher);}catch{return deny(503,'Sign-in is temporarily unavailable.');}
   if(!profile&&env.AUTH_LEGACY_RETIRED!=='true'&&await validAdmin(request.headers.get('cookie'),env))profile={role:'owner',canViewLeads:true,legacy:true};
   allowed=profile?.canViewLeads===true;
  }else{
   if(!configured(env))return deny(503,'Sign-in is temporarily unavailable.');
   allowed=await validAdmin(request.headers.get('cookie'),env);
  }
  if(!allowed)return deny(401,'Sign in to view analytics.');
  const daysParam=url.searchParams.get('days');const days=['7','30','90'].includes(daysParam)?Number(daysParam):30;
  if(typeof env.SUPABASE_APP_KEY!=='string'||env.SUPABASE_APP_KEY.length<20)return deny(503,'Analytics storage is unavailable.');
  const ah={apikey:env.SUPABASE_APP_KEY,'content-type':'application/json'};if(env.SUPABASE_APP_KEY.startsWith('eyJ'))ah.Authorization='Bearer '+env.SUPABASE_APP_KEY;
  let ar;try{ar=await fetcher(env.SUPABASE_URL.replace(/\/$/,'')+'/rest/v1/rpc/salowtech_analytics_summary',{method:'POST',headers:ah,body:JSON.stringify({p_days:days}),signal:AbortSignal.timeout(8000)});}catch{return deny(503,'Analytics could not be loaded. Try refreshing.');}
  if(!ar.ok)return deny(503,'Analytics could not be loaded. Try refreshing.');
  let data;try{data=await ar.json();}catch{return deny(503,'Unexpected storage response.');}
  if(!data||typeof data!=='object'||Array.isArray(data)||typeof data.totalViews!=='number'||!Array.isArray(data.daily)||!Array.isArray(data.topPages)||!Array.isArray(data.topReferrers)||!data.devices||typeof data.devices!=='object'||Array.isArray(data.devices))return deny(503,'Unexpected storage response.');
  return response({days,summary:data});
 }
 if(!configured(env))return deny(503,'Sign-in is temporarily unavailable.');
 if(env.AUTH_V2_ENABLED==='true'&&path==='/api/admin/leads/contacted'){
  // Factors mode only: CRM follow-up status writes. Owner identity session required;
  // the write goes through the app role whose column grants restrict it to the three CRM fields.
  if(request.method!=='PATCH')return response({error:'Method not allowed'},405,{Allow:'PATCH'});
  if(!sameOrigin(request,url))return deny(403,'Origin not allowed');
  const siteMark=request.headers.get('sec-fetch-site');if(siteMark&&siteMark!=='same-origin'&&siteMark!=='none')return deny(403,'Origin not allowed');
  if(!await validCsrf(request,env))return deny(403,'Security session expired. Reload the page and try again.');
  let marker;try{marker=await identitySession(request,env,fetcher);}catch{return deny(503,'Sign-in is temporarily unavailable.');}
  if(!marker)return deny(401,'Sign in to update enquiries.');
  if(marker.role!=='owner'||marker.canUpdateContacted!==true)return deny(403,'This account cannot update follow-up status.');
  if(typeof env.SUPABASE_APP_KEY!=='string'||env.SUPABASE_APP_KEY.length<20)return deny(503,'Enquiry storage is unavailable.');
  let j;try{j=await loginBody(request);}catch{return deny(400,'Invalid request.');}
  if(typeof j.id!=='string'||!/^LEAD-[a-zA-Z0-9-]{1,80}$/.test(j.id))return deny(400,'Invalid enquiry reference.');
  if(typeof j.contacted!=='boolean')return deny(400,'Invalid follow-up status.');
  return await updateContacted(env,fetcher,j.id,j.contacted,marker.username,'manual');
 }
 if(env.AUTH_V2_ENABLED!=='true'&&path==='/api/admin/leads/contacted')return deny(404,'Not found');
 if(env.AUTH_V2_ENABLED==='true'&&env.AUTH_LEGACY_RETIRED!=='true'&&['/api/admin/login','/api/admin/session','/api/admin/logout'].includes(path)){
  // Transition state: factors live, legacy owner access still open until the new owner
  // path is verified live and AUTH_LEGACY_RETIRED=true is set. Fall through to legacy.
 }else if(env.AUTH_V2_ENABLED==='true'){
  // Retired: legacy shared-key endpoints are closed.
  return deny(404,'Not found');
 }
 const isLogin=path.endsWith('/login'),isLogout=path.endsWith('/logout');
 if(request.method!==(isLogin||isLogout?'POST':'GET'))return response({error:'Method not allowed'},405,{Allow:isLogin||isLogout?'POST':'GET'});
 if((isLogin||isLogout)&&!sameOrigin(request,url))return deny(403,'Origin not allowed');
 const site=request.headers.get('sec-fetch-site');if(site&&site!=='same-origin'&&site!=='none')return deny(403,'Origin not allowed');
 if((isLogin||isLogout)&&!await validCsrf(request,env))return deny(403,'Security session expired. Reload the page and try again.');
 if(isLogin){
  if(!env.ADMIN_LIMITER||!request.headers.get('cf-connecting-ip'))return deny(503,'Sign-in security is unavailable.');
  try{const limit=await env.ADMIN_LIMITER.limit({key:url.hostname+':admin:'+request.headers.get('cf-connecting-ip')});if(!limit.success)return response({error:'Too many sign-in attempts. Wait one minute.'},429,{'Retry-After':'60'});}catch{return deny(503,'Sign-in security is unavailable.');}
  let j;try{j=await loginBody(request);}catch{return deny(400,'Invalid sign-in request.');}
  if(typeof j.accessKey!=='string'||j.accessKey.length<40||j.accessKey.length>128||j.username!=='ayush')return deny(401,'Check your username and access key.');
  if(!await verifyCredential(j.accessKey,env.ADMIN_ACCESS_KEY,env.SESSION_SIGNING_SECRET))return deny(401,'Check your username and access key.');
  return response({authenticated:true,expiresIn:1800},200,{'Set-Cookie':await issueAdmin(env)});
 }
 if(isLogout)return response({authenticated:false},200,{'Set-Cookie':COOKIE+'=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Strict'});
 const authenticated=await validAdmin(request.headers.get('cookie'),env);
 if(path.endsWith('/session')){const token=String(request.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='));const issued=authenticated?Number(token.slice(COOKIE.length+1).split('.')[0]):0;return response({authenticated,expiresIn:authenticated?Math.max(0,Math.ceil((TTL-Date.now()+issued)/1000)):0},authenticated?200:401);}
 if(!authenticated)return deny(401,'Sign in to view enquiries.');
 if(!env.SUPABASE_URL||!env.SUPABASE_SECRET_KEY)return deny(503,'Enquiry storage is unavailable.');
 return await readLeads(url,env,env.SUPABASE_SECRET_KEY,fetcher);
}
