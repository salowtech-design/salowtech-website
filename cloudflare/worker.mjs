import {verifyTurnstile} from './turnstile.mjs';
export {verifyTurnstile} from './turnstile.mjs';
import {chatReply} from '../tools/chat-service.mjs';
import {handleAdmin} from './admin.mjs';
import {handleAdminVerification} from './admin-verification.mjs';
import {handleIdentityAuth} from './worker-auth.mjs';
import {readSession,issueSession,validCsrf} from './security-session.mjs';
export {readSession,issueSession} from './security-session.mjs';
const json=(data,status=200,extra={})=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...extra}});
const fail=(status,error)=>json({error},status);
const list=x=>String(x||'').split(',').map(s=>s.trim()).filter(Boolean);
const clean=(x,n)=>typeof x==='string'?x.replace(/[<>]/g,'').trim().slice(0,n):'';
async function bodyOf(request,max){
 if(request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')throw {status:415,message:'JSON content type required'};
 const declared=Number(request.headers.get('content-length')||0);if(!Number.isFinite(declared)||declared<0||declared>max)throw {status:413,message:'Request too large'};
 const reader=request.body?.getReader();if(!reader)throw {status:400,message:'Invalid JSON'};let size=0;const chunks=[];
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();throw {status:413,message:'Request too large'};}chunks.push(value);}
 const all=new Uint8Array(size);let pos=0;for(const x of chunks){all.set(x,pos);pos+=x.length;}
 try{const body=JSON.parse(new TextDecoder().decode(all));if(!body||typeof body!=='object'||Array.isArray(body))throw 0;return body;}catch{throw {status:400,message:'Invalid JSON'};}
}

async function lead(body,request,env,fetcher){
 for(const [field,max] of [['name',100],['phone',25],['email',100],['message',2000],['service',100],['sourcePage',100],['source_page',100]])if(body[field]!==undefined&&(typeof body[field]!=='string'||body[field].length>max))return fail(400,'Please check the form fields and their lengths.');
 const name=clean(body.name,100),phone=String(body.phone||'').trim(),email=String(body.email||'').trim().toLowerCase();
 const fromChat=(body.sourcePage||body.source_page)==='website-chat';
 if(fromChat&&body.consent!==true)return fail(400,'Please agree to save your enquiry details and be contacted about this request.');
 if(fromChat&&clean(body.message,2000).length<10)return fail(400,'Please describe your project in at least 10 characters.');
 if([body._gotcha,body.website_hp,body.company_url,body.bot_field,body.url2].some(x=>x&&String(x).trim()))return fail(400,'Please check the form and retry.');
 if(name.length<2)return fail(400,'Valid Name is required (minimum 2 characters)');
 const digits=phone.replace(/\D/g,'');if(phone&&(!/^\+?[0-9\s().-]+$/.test(phone)||digits.length<10||digits.length>15||/^(\d)\1+$/.test(digits)))return fail(400,'Valid Phone Number is required (10-15 digits)');
 if(!phone&&!email)return fail(400,'Either Phone or Email is required');
 if(email&&(!/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/.test(email)||email.length>100))return fail(400,'Valid Email Address format is required');
 const session=await readSession(request.headers.get('cookie'),env.SESSION_SIGNING_SECRET);if(!session)return fail(403,'Security session expired or cookies are blocked. Please retry.');
 const hostname=new URL(request.headers.get('origin')).hostname;
 if(!await verifyTurnstile(body.turnstileToken,hostname,session.nonce,env,fetcher))return fail(400,'Security verification failed. Please retry or contact us directly.');
 if(!env.SUPABASE_URL||!env.SUPABASE_SECRET_KEY)return fail(503,'The enquiry service is temporarily unavailable. Please contact the team.');
 const id='LEAD-'+crypto.randomUUID(),created_at=new Date().toISOString();
 const payload={id,created_at,name,phone,email,message:clean(body.message,2000),service:clean(body.service,100)||'Enterprise Consultation',source_page:clean(body.sourcePage||body.source_page,100)||'website',status:'New',recaptcha_verified:true,recaptcha_score:null,notes:[],admin_whatsapp_url:'',client_chat_url:''};
 try{
  const serverKey=env.SUPABASE_SECRET_KEY;
  const headers={apikey:serverKey,'Content-Type':'application/json',Prefer:'return=representation'};if(serverKey.startsWith('eyJ'))headers.Authorization='Bearer '+serverKey;
  const r=await fetcher(env.SUPABASE_URL.replace(/\/$/,'')+'/rest/v1/leads',{method:'POST',headers,body:JSON.stringify(payload),signal:AbortSignal.timeout(8000)});
  if(!r.ok)return fail(503,'We could not save your inquiry. Please try again or contact us directly.');
  const rows=await r.json();if(!Array.isArray(rows)||rows.length!==1||rows[0].id!==id)return fail(503,'Save confirmation was not received. Please contact the team before retrying.');
  return json({success:true,database:{synced:true,error:null},recaptcha:{verified:true,score:null},lead:{id,createdAt:created_at},adminPhone:'+91 63517 88935'},201);
 }catch{return fail(503,'We could not confirm your inquiry was saved. Please contact the team before retrying.');}
}
// First-party pageview beacon (docs/ANALYTICS-DESIGN.md). Anonymous by design:
// no cookie, no session, no CSRF (the write is unauthenticated telemetry; abuse is
// bounded by the shared limiter, strict shape checks and the validating SQL RPC).
// Analytics must never break a page: any failure still answers 204.
async function beacon(body,request,env,fetcher){
 try{
  const keys=Object.keys(body);if(keys.some(k=>!['path','referrer'].includes(k)))return json({error:'Invalid request.'},400);
  if(typeof body.path!=='string'||!/^\/[A-Za-z0-9\-_./~%]{0,179}$/.test(body.path)||body.path.includes('..'))return json({error:'Invalid request.'},400);
  let refHost=null;
  if(typeof body.referrer==='string'&&body.referrer){try{const h=new URL(body.referrer).hostname.toLowerCase();if(h.length<=120&&/^[a-z0-9][a-z0-9.-]*[a-z0-9]$/.test(h))refHost=h;}catch{}}
  const ua=request.headers.get('user-agent')||'';
  if(/bot|crawl|spider|slurp|preview|headless|lighthouse|insights|pingdom|uptime/i.test(ua))return new Response(null,{status:204});
  const device=/iPad|Tablet|PlayBook|Silk/i.test(ua)?'tablet':/Mobi|Android|iPhone/i.test(ua)?'mobile':'desktop';
  const cf=request.cf&&typeof request.cf.country==='string'&&/^[A-Z]{2}$/.test(request.cf.country)?request.cf.country:null;
  if(typeof env.SUPABASE_APP_KEY!=='string'||env.SUPABASE_APP_KEY.length<20)return new Response(null,{status:204});
  const h={apikey:env.SUPABASE_APP_KEY,'Content-Type':'application/json'};if(env.SUPABASE_APP_KEY.startsWith('eyJ'))h.Authorization='Bearer '+env.SUPABASE_APP_KEY;
  try{await fetcher(env.SUPABASE_URL.replace(/\/$/,'')+'/rest/v1/rpc/salowtech_analytics_record',{method:'POST',headers:h,body:JSON.stringify({p_path:body.path,p_referrer_host:refHost,p_device_class:device,p_country:cf}),signal:AbortSignal.timeout(5000)});}catch{}
  return new Response(null,{status:204});
 }catch{return new Response(null,{status:204});}
}
// Retention maintenance: the weekly cron trigger (wrangler.jsonc) calls scheduled(),
// which deletes analytics events older than 90 days through the prune RPC with the
// least-privilege app key. Exported for the staged gate, which invokes it directly
// against the real SQL path.
export async function scheduledPrune(env,fetcher=fetch){
 try{
  if(typeof env.SUPABASE_APP_KEY!=='string'||env.SUPABASE_APP_KEY.length<20)return {ok:false,removed:0};
  const h={apikey:env.SUPABASE_APP_KEY,'Content-Type':'application/json'};if(env.SUPABASE_APP_KEY.startsWith('eyJ'))h.Authorization='Bearer '+env.SUPABASE_APP_KEY;
  const r=await fetcher(env.SUPABASE_URL.replace(/\/$/,'')+'/rest/v1/rpc/salowtech_analytics_prune',{method:'POST',headers:h,body:JSON.stringify({p_keep_days:90}),signal:AbortSignal.timeout(8000)});
  if(!r.ok)return {ok:false,removed:0};
  const removed=await r.json();
  return {ok:true,removed:typeof removed==='number'?removed:0};
 }catch{return {ok:false,removed:0};}
}
export async function handle(request,env,fetcher=fetch){
 const url=new URL(request.url);
 if(url.pathname==='/api/admin/verification-check')return handleAdminVerification(request,env,fetcher);
 if(url.pathname.startsWith('/api/admin/auth/'))return handleIdentityAuth(request,env,fetcher);
 if(url.pathname.startsWith('/api/admin/'))return handleAdmin(request,env,fetcher);
 if(!url.pathname.startsWith('/api/')){
  // The testimonials page was removed (no client quotes exist yet). Old links and
  // search results go to the About page rather than a dead 404.
  if(url.pathname==='/testimonials'||url.pathname==='/testimonials/'){
   return Response.redirect(new URL('/about-us',url).toString(),301);
  }
  // Long-cache static assets: /_astro/* files are content-hashed (immutable);
  // /assets/* and root icons change rarely (one week). HTML keeps must-revalidate.
  if(url.pathname.startsWith('/_astro/')||url.pathname.startsWith('/assets/')||/^\/(favicon|apple-touch-icon|site\.webmanifest)/.test(url.pathname)){
   const res=await env.ASSETS.fetch(request);
   if(res.status!==200)return res;
   const h=new Headers(res.headers);
   h.set('Cache-Control',url.pathname.startsWith('/_astro/')?'public, max-age=31536000, immutable':'public, max-age=604800');
   return new Response(res.body,{status:res.status,headers:h});
  }
  return env.ASSETS.fetch(request);
 }
 if(!['/api/chat','/api/leads','/api/security-session','/api/analytics/beacon'].includes(url.pathname))return fail(404,'Not found');
 const isSession=url.pathname==='/api/security-session',isBeacon=url.pathname==='/api/analytics/beacon';
 if(request.method!==(isSession?'GET':'POST'))return json({error:'Method not allowed'},405,{Allow:isSession?'GET':'POST'});
 if(url.protocol!=='https:')return fail(403,'HTTPS required');
 const site=request.headers.get('sec-fetch-site');if(site&&site!=='same-origin'&&site!=='none')return fail(403,'Origin not allowed');
 const origin=request.headers.get('origin')||(isSession?url.origin:'');if(!origin||!list(env.LEAD_ALLOWED_ORIGINS).includes(origin))return fail(403,'Origin not allowed');
 try{if(new URL(origin).host!==url.host)return fail(403,'Origin not allowed');}catch{return fail(403,'Origin not allowed');}
 if(!list(env.ALLOWED_HOSTNAMES).includes(url.hostname))return fail(403,'Host not allowed');
 const isChat=url.pathname==='/api/chat',limiter=isChat?env.CHAT_LIMITER:env.FORM_LIMITER;
 if(!limiter)return fail(503,'Security check unavailable. Please contact us directly.');
 // Cloudflare overwrites this client header at its edge. Do not use arbitrary X-Forwarded-For.
 const ip=request.headers.get('cf-connecting-ip');if(!ip)return fail(503,'Security check unavailable. Please contact us directly.');
 try{
  const rate=await limiter.limit({key:url.hostname+':'+ip});if(!rate.success)return json({error:'Too many requests. Please wait a minute.'},429,{'Retry-After':'60'});
  if(isSession){const s=await issueSession(request.headers.get('cookie'),env.SESSION_SIGNING_SECRET);return json({nonce:s.nonce},200,s.cookie?{'Set-Cookie':s.cookie}:{});}
  if(isBeacon){const body=await bodyOf(request,1024);return await beacon(body,request,env,fetcher);}
  if(!await validCsrf(request,env))return fail(403,'Security session expired. Reload the page and try again.');
  const body=await bodyOf(request,isChat?6000:32768);
  if(isChat){const out=await chatReply({method:'POST',origin,host:url.origin,ip,body},{...env,CHAT_ALLOWED_ORIGINS:env.LEAD_ALLOWED_ORIGINS},fetcher);return json(out.data,out.status,out.status===429?{'Retry-After':'60'}:{});}
  return await lead(body,request,env,fetcher);
 }catch(e){return fail(e.status||503,e.status?e.message:'Security check unavailable. Please contact us directly.');}
}
export default {fetch(request,env){return handle(request,env);},scheduled(event,env,ctx){ctx.waitUntil(scheduledPrune(env));}};
