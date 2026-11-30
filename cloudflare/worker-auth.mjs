// Auth adapter for the factors flow. Routed only at /api/admin/auth/* and fail-closed:
// every route 404s unless AUTH_V2_ENABLED='true' is set at the coordinated cutover.
import {validCsrf,readSession} from './security-session.mjs';
import {verifyTurnstile} from './turnstile.mjs';
const PENDING='__Host-salowtech_auth_pending',SESSION='__Host-salowtech_identity',DEVICE='__Host-salowtech_admin_device';
const baseHeaders={'Cache-Control':'no-store, max-age=0','Pragma':'no-cache','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow, noarchive','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Content-Type':'application/json; charset=utf-8'};
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const token=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
function cookie(name,value,seconds){return name+'='+value+'; Path=/; Max-Age='+seconds+'; Secure; HttpOnly; SameSite=Strict';}
function answer(data,status=200,cookies=[]){const h=new Headers(baseHeaders);for(const c of cookies)h.append('Set-Cookie',c);return new Response(JSON.stringify(data),{status,headers:h});}
const deny=(status,error)=>answer({error},status);
function readCookie(request,name){const raw=request.headers.get('cookie')||'';if(raw.length>16384)return null;const parts=raw.split(';').map(x=>x.trim()).filter(x=>x.startsWith(name+'='));if(parts.length!==1)return null;const value=parts[0].slice(name.length+1);return /^[a-f0-9]{64}$/.test(value)?value:null;}
function configured(env){return /^https:\/\/[a-z0-9]{20}\.supabase\.co\/?$/.test(env.SUPABASE_URL||'')&&typeof env.SUPABASE_ANON_KEY==='string'&&env.SUPABASE_ANON_KEY.length>=20&&typeof env.AUTH_RUNTIME_KEY==='string'&&env.AUTH_RUNTIME_KEY.length>=40&&typeof env.AUTH_SEED_WRAP_KEY==='string'&&env.AUTH_SEED_WRAP_KEY.length>=40&&typeof env.SESSION_SIGNING_SECRET==='string'&&env.SESSION_SIGNING_SECRET.length>=32;}
class InvalidBody extends Error{}
async function payload(request,fields){try{
 if(request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')throw Error('body');
 const declared=Number(request.headers.get('content-length')||0);if(!Number.isFinite(declared)||declared<0||declared>4096)throw Error('body');
 const reader=request.body?.getReader();if(!reader)throw Error('body');let bytes=0,text='';const d=new TextDecoder('utf-8',{fatal:true});
 while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>4096){await reader.cancel();throw Error('body');}text+=d.decode(value,{stream:true});}
 const body=JSON.parse(text+d.decode());if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).some(k=>!fields.includes(k)))throw Error('body');return body;
}catch{throw new InvalidBody();}}
async function rpc(env,fetcher,name,body){
 const headers={apikey:env.SUPABASE_ANON_KEY,'Content-Type':'application/json','x-salowtech-runtime-key':env.AUTH_RUNTIME_KEY,'x-salowtech-seed-key':env.AUTH_SEED_WRAP_KEY};
 if(env.SUPABASE_ANON_KEY.startsWith('eyJ'))headers.Authorization='Bearer '+env.SUPABASE_ANON_KEY;
 const r=await fetcher(env.SUPABASE_URL.replace(/\/$/,'')+'/rest/v1/rpc/salowtech_auth_'+name,{method:'POST',headers,body:JSON.stringify(body),signal:AbortSignal.timeout(8000)});
 if(!r.ok)throw Error('auth-storage-unavailable');const j=await r.json();if(!j||typeof j!=='object'||Array.isArray(j)||typeof j.ok!=='boolean')throw Error('auth-storage-unavailable');return j;
}
async function digestDevice(value){return hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)));}
export async function identitySession(request,env,fetcher=fetch){
 if(env.AUTH_V2_ENABLED!=='true'||!configured(env))return null;
 const session=readCookie(request,SESSION),device=readCookie(request,DEVICE);if(!session||!device)return null;
 const j=await rpc(env,fetcher,'session',{p_session:session,p_device_hash:await digestDevice(device)});
 if(!j.ok)return null;
 if(typeof j.username!=='string'||!['owner','viewer'].includes(j.role)||typeof j.displayName!=='string'||!Number.isInteger(j.avatarKey)||j.avatarKey<1||j.avatarKey>3||j.canViewLeads!==true||j.canUpdateContacted!==(j.role==='owner')||!Number.isInteger(j.expiresIn)||j.expiresIn<0||j.expiresIn>1800)throw Error('auth-storage-unavailable');
 return {username:j.username,displayName:j.displayName,role:j.role,avatarKey:j.avatarKey,canViewLeads:true,canUpdateContacted:j.role==='owner',expiresIn:j.expiresIn};
}
export async function handleIdentityAuth(request,env,fetcher=fetch){
 const url=new URL(request.url),route=url.pathname.split('/').at(-1);
 if(env.AUTH_V2_ENABLED!=='true'||url.pathname!=='/api/admin/auth/'+route||!['login','enroll','verify','session','logout','setup'].includes(route))return deny(404,'Not found');
 if(url.protocol!=='https:'||!String(env.ALLOWED_HOSTNAMES||'').split(',').map(x=>x.trim()).includes(url.hostname))return deny(403,'Host not allowed');
 const method=route==='session'?'GET':'POST';if(request.method!==method){const out=deny(405,'Method not allowed');out.headers.set('Allow',method);return out;}
 const site=request.headers.get('sec-fetch-site'),origin=request.headers.get('origin');if((site&&site!=='same-origin'&&site!=='none')||(origin&&origin!==url.origin)||(method==='POST'&&origin!==url.origin))return deny(403,'Origin not allowed');
 if(!configured(env))return deny(503,'Sign-in is temporarily unavailable.');
 if(method==='POST'&&!await validCsrf(request,env))return deny(403,'Security session expired. Reload the page and retry.');
 try{
  if(route==='session'){const who=await identitySession(request,env,fetcher);return answer(who?{authenticated:true,...who}:{authenticated:false},who?200:401);}
  if(route==='logout'){
   await payload(request,[]);const s=readCookie(request,SESSION);const clear=[cookie(SESSION,'',0),cookie(PENDING,'',0)];
   try{if(s&&!(await rpc(env,fetcher,'logout',{p_session:s})).ok)throw Error('logout');}catch{return answer({authenticated:false,error:'Browser signed out. Server revocation could not be confirmed.'},503,clear);}
   return answer({authenticated:false},200,clear);
  }
  const ip=request.headers.get('cf-connecting-ip');if(!ip||!env.ADMIN_LIMITER)return deny(503,'Sign-in security is unavailable.');
  const limited=await env.ADMIN_LIMITER.limit({key:url.hostname+':identity-auth:'+ip});if(!limited.success){const out=deny(429,'Too many sign-in attempts. Wait one minute.');out.headers.set('Retry-After','60');return out;}
  if(route==='login'){
   const j=await payload(request,['username','password','turnstileToken']);
   if(typeof j.username!=='string'||!/^[a-z][a-z0-9._-]{2,31}$/.test(j.username)||typeof j.password!=='string'||[...j.password].length<12||/[\u0000-\u001f\u007f]/.test(j.password)||new TextEncoder().encode(j.password).length>72||typeof j.turnstileToken!=='string'||!j.turnstileToken||j.turnstileToken.length>2048)return deny(400,'Check the sign-in fields.');
   const security=await readSession(request.headers.get('cookie'),env.SESSION_SIGNING_SECRET);
   if(!security||!await verifyTurnstile(j.turnstileToken,url.hostname,security.nonce,env,fetcher,'admin_login'))return deny(400,'Security verification did not pass. Please retry.');
   const result=await rpc(env,fetcher,'begin',{p_username:j.username,p_password:j.password});
   if(!result.ok)return deny(401,'Sign-in did not pass. Check your details or try again later.');
   if(!/^[a-f0-9]{64}$/.test(result.challenge||'')||result.factorRequired!==true||typeof result.enrollmentRequired!=='boolean')throw Error('auth-storage-unavailable');
   const old=readCookie(request,SESSION);if(old&&!(await rpc(env,fetcher,'logout',{p_session:old})).ok)throw Error('auth-storage-unavailable');
   const device=readCookie(request,DEVICE),cookies=[cookie(PENDING,result.challenge,300),cookie(SESSION,'',0)];if(!device)cookies.push(cookie(DEVICE,token(),31536000));
   return answer({authenticated:false,factorRequired:true,enrollmentRequired:result.enrollmentRequired,expiresIn:300},200,cookies);
  }
  if(route==='setup'){
   const j=await payload(request,['token','password','turnstileToken']);
   if(typeof j.token!=='string'||!/^[0-9a-f]{64}$/.test(j.token)||typeof j.password!=='string'||[...j.password].length<12||/[\u0000-\u001f\u007f]/.test(j.password)||new TextEncoder().encode(j.password).length>72||typeof j.turnstileToken!=='string'||!j.turnstileToken||j.turnstileToken.length>2048)return deny(400,'Check the setup fields.');
   const security=await readSession(request.headers.get('cookie'),env.SESSION_SIGNING_SECRET);
   if(!security||!await verifyTurnstile(j.turnstileToken,url.hostname,security.nonce,env,fetcher,'admin_setup'))return deny(400,'Security verification did not pass. Please retry.');
   const result=await rpc(env,fetcher,'setup',{p_token:j.token,p_password:j.password});
   if(result.ok!==true)return result.reason==='password_policy'?deny(400,'Password does not meet the policy: 12 to 72 characters, not a single repeated character, no control characters.'):deny(401,'This setup link is invalid, already used or expired. Request a fresh one.');
   return answer({ok:true});
  }
  const challenge=readCookie(request,PENDING);if(!challenge)return deny(401,'Restart sign-in to continue.');
  if(route==='enroll'){
   await payload(request,[]);const j=await rpc(env,fetcher,'enroll',{p_challenge:challenge});if(!j.ok)return deny(401,'Setup is unavailable. Restart sign-in.');
   if(!/^[A-Z2-7]{32}$/.test(j.setupKey||'')||typeof j.username!=='string'||j.issuer!=='Salowtech'||j.algorithm!=='SHA1'||j.digits!==6||j.period!==30)throw Error('auth-storage-unavailable');
   return answer({setupKey:j.setupKey,username:j.username,issuer:'Salowtech',algorithm:'SHA1',digits:6,period:30});
  }
  const j=await payload(request,['code']),device=readCookie(request,DEVICE);if(!device)return deny(401,'Restart sign-in to continue.');
  if(typeof j.code!=='string'||j.code.length>80)return deny(400,'Enter an authenticator or recovery code.');
  const code=j.code.trim().toLowerCase();if(!/^(?:[0-9]{6}|salow-[0-9a-f]{40})$/.test(code))return deny(400,'Enter an authenticator or recovery code.');
  const result=await rpc(env,fetcher,'finish',{p_challenge:challenge,p_code:code,p_device_hash:await digestDevice(device)});
  if(!result.ok)return deny(401,'Sign-in did not pass. Check your code or restart sign-in.');
  if(!/^[a-f0-9]{64}$/.test(result.session||'')||result.expiresIn!==1800||typeof result.usedRecoveryCode!=='boolean'||typeof result.newDevice!=='boolean')throw Error('auth-storage-unavailable');
  const out={authenticated:true,expiresIn:1800,usedRecoveryCode:result.usedRecoveryCode,newDevice:result.newDevice};
  if(result.recoveryCodes!==undefined){if(result.usedRecoveryCode||!Array.isArray(result.recoveryCodes)||result.recoveryCodes.length!==10||new Set(result.recoveryCodes).size!==10||result.recoveryCodes.some(c=>typeof c!=='string'||!/^salow-[0-9a-f]{40}$/.test(c)))throw Error('auth-storage-unavailable');out.recoveryCodes=result.recoveryCodes;}
  if(result.newDevice||result.usedRecoveryCode)out.securityNotificationStatus='pending';
  return answer(out,200,[cookie(SESSION,result.session,1800),cookie(PENDING,'',0)]);
 }catch(e){return e instanceof InvalidBody?deny(400,'Invalid sign-in request.'):deny(503,'Sign-in could not be completed. Please retry.');}
}
