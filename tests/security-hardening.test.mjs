import test from 'node:test';
import assert from 'node:assert/strict';
import {handle,issueSession} from '../cloudflare/worker.mjs';
import {handleAdmin} from '../cloudflare/admin.mjs';
import {validCsrf} from '../cloudflare/security-session.mjs';
const origin='https://security.salowtech.invalid';
const secret='synthetic-csrf-regression-secret-not-production-12345';
const accessKey='synthetic-owner-key-not-production-12345678901234567890';
const env={SESSION_SIGNING_SECRET:secret,ADMIN_ACCESS_KEY:accessKey,ALLOWED_HOSTNAMES:'security.salowtech.invalid',LEAD_ALLOWED_ORIGINS:origin,TURNSTILE_ALLOWED_HOSTNAMES:'security.salowtech.invalid',TURNSTILE_SECRET_KEY:'synthetic',SUPABASE_URL:'https://database.invalid',SUPABASE_SECRET_KEY:'synthetic',FORM_LIMITER:{limit:async()=>({success:true})},CHAT_LIMITER:{limit:async()=>({success:true})},ADMIN_LIMITER:{limit:async()=>({success:true})}};
const session=await issueSession('',secret);
const adminCaptcha=async()=>Response.json({success:true,hostname:'security.salowtech.invalid',action:'admin_login',cdata:session.nonce,challenge_ts:new Date().toISOString()});
const post=(path,body={},extra={})=>new Request(origin+path,{method:'POST',headers:{origin,'content-type':'application/json','cf-connecting-ip':'192.0.2.61',cookie:session.cookie,'x-csrf-token':session.nonce,...extra},body:JSON.stringify(body)});
let providerCalls=0;
const noProvider=async()=>{providerCalls++;throw Error('Provider must not be called');};
test('security bootstrap is a rate-limited same-origin GET with HttpOnly cookie and no customer data',async()=>{
 const r=await handle(new Request(origin+'/api/security-session',{headers:{'cf-connecting-ip':'192.0.2.61','sec-fetch-site':'same-origin'}}),env,noProvider);
 assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');const body=await r.json();assert.match(body.nonce,/^[a-f0-9]{32}$/);assert.deepEqual(Object.keys(body),['nonce']);assert.match(r.headers.get('set-cookie'),/HttpOnly; SameSite=Strict/);
});
test('bootstrap rejects cross-site fetches, insecure transport, unsupported POST and wrong origin',async()=>{
 for(const [url,headers,status] of [[origin,{'sec-fetch-site':'cross-site'},403],['http://security.salowtech.invalid',{},403],[origin,{origin:'https://other.invalid'},403]]){
  assert.equal((await handle(new Request(url+'/api/security-session',{headers:{'cf-connecting-ip':'192.0.2.61',...headers}}),env,noProvider)).status,status);
 }
 assert.equal((await handle(post('/api/security-session'),env,noProvider)).status,405);
});
test('every public write rejects missing or mismatched CSRF before any provider work',async()=>{
 for(const path of ['/api/chat','/api/leads'])for(const headers of [{'x-csrf-token':''},{'x-csrf-token':'b'.repeat(32)},{cookie:''},{cookie:session.cookie+'; '+session.cookie}])assert.equal((await handle(post(path,{},headers),env,noProvider)).status,403);
 assert.equal(providerCalls,0);
});
test('CSRF token is bound to the signed session, rejects tampering and expiry',async()=>{
 assert.equal(await validCsrf(post('/api/leads'),env),true);
 const other=await issueSession('',secret);
 assert.equal(await validCsrf(post('/api/leads',{}, {cookie:other.cookie}),env),false);
 const expired=await issueSession('',secret,Date.now()-1801000);
 assert.equal(await validCsrf(post('/api/leads',{}, {cookie:expired.cookie,'x-csrf-token':expired.nonce}),env),false);
 assert.equal(await validCsrf(post('/api/leads'),{...env,SESSION_SIGNING_SECRET:secret+'rotated'}),false);
});
test('admin sign-in and sign-out require CSRF independently of origin and credentials',async()=>{
 for(const path of ['/api/admin/login','/api/admin/logout'])assert.equal((await handleAdmin(post(path,{username:'ayush',accessKey},{'x-csrf-token':''}),env,noProvider)).status,403);
 const r=await handleAdmin(post('/api/admin/login',{username:'ayush',accessKey,turnstileToken:'synthetic-admin-token'}),env,adminCaptcha);assert.equal(r.status,200);assert.equal((await r.json()).expiresIn,1800);
});
test('authenticated session returns remaining lifetime without sliding cookie expiry',async()=>{
 const login=await handleAdmin(post('/api/admin/login',{username:'ayush',accessKey,turnstileToken:'synthetic-admin-token'}),env,adminCaptcha);
 const r=await handleAdmin(new Request(origin+'/api/admin/session',{headers:{cookie:login.headers.get('set-cookie')}}),env,noProvider);
 const v=await r.json();assert.equal(v.authenticated,true);assert.ok(v.expiresIn>0&&v.expiresIn<=1800);assert.equal(r.headers.get('set-cookie'),null);
});
test('invalid field types, overlong fields and non-phone scripts are rejected before providers',async()=>{
 for(const body of [{name:{x:'a'},email:'synthetic@example.invalid'},{name:'A'.repeat(101),email:'synthetic@example.invalid'},{name:'Synthetic',phone:'javascript:1234567890'},{name:'Synthetic',email:'synthetic@example.invalid',message:'x'.repeat(2001)}])assert.equal((await handle(post('/api/leads',body),env,noProvider)).status,400);
 assert.equal(providerCalls,0);
});
test('correct CSRF does not replace CAPTCHA or storage confirmation',async()=>{
 const r=await handle(post('/api/leads',{name:'Synthetic',email:'synthetic@example.invalid',turnstileToken:'invalid'}),env,async()=>Response.json({success:false}));assert.equal(r.status,400);assert.ok(!(await r.text()).includes('synced'));
});
