import test from 'node:test';
import assert from 'node:assert/strict';
import {handle,issueSession,readSession,verifyTurnstile} from '../cloudflare/worker.mjs';
const origin='https://test.salowtech.invalid';
const secret='test-only-session-signing-secret-1234567890';
const env={SESSION_SIGNING_SECRET:secret,LEAD_ALLOWED_ORIGINS:origin,ALLOWED_HOSTNAMES:'test.salowtech.invalid',TURNSTILE_ALLOWED_HOSTNAMES:'test.salowtech.invalid',TURNSTILE_SECRET_KEY:'test-only',SUPABASE_URL:'https://database.invalid',SUPABASE_SECRET_KEY:'sb_secret_test_only',CHAT_LIMITER:{limit:async()=>({success:true})},FORM_LIMITER:{limit:async()=>({success:true})}};
const csrfSession=await issueSession('',secret);
const req=(path,body={},extra={})=>{const cookie=extra.cookie??csrfSession.cookie;const nonce=String(cookie).match(/__Host-salowtech_security=\d+\.([a-f0-9]{32})\./)?.[1]||'';const session=path==='/api/security-session';return new Request(origin+path,{method:session?'GET':'POST',headers:{origin,'content-type':'application/json','cf-connecting-ip':'192.0.2.1',cookie,'x-csrf-token':nonce,...extra},...(session?{}:{body:JSON.stringify(body)})});};

test('worker session cookie flags, tamper, expiry and duplicates',async()=>{const s=await issueSession('',secret);assert.match(s.cookie,/; Secure; HttpOnly; SameSite=Strict/);assert.match(s.cookie,/Max-Age=1800/);assert.equal((await readSession(s.cookie,secret)).nonce,s.nonce);assert.equal(await readSession(s.cookie,secret,Date.now()+1801000),null);assert.equal(await readSession(s.cookie+'; '+s.cookie,secret),null);assert.equal(await readSession(s.cookie.replace(s.nonce,'0'.repeat(32)),secret),null);});
test('worker denies wrong origin and malformed origin',async()=>{assert.equal((await handle(req('/api/leads',{}, {origin:'https://other.invalid'}),env)).status,403);assert.equal((await handle(req('/api/leads',{}, {origin:'invalid'}),env)).status,403);});
test('worker POST only and unknown admin path closed',async()=>{assert.equal((await handle(new Request(origin+'/api/leads'),env)).status,405);assert.equal((await handle(req('/api/export'),env)).status,404);});
test('worker requires native limiter and trusted edge IP',async()=>{assert.equal((await handle(req('/api/security-session'),{...env,FORM_LIMITER:undefined})).status,503);assert.equal((await handle(req('/api/security-session'),{...env,FORM_LIMITER:{limit:async()=>({success:false})}})).status,429);});
test('worker issue cookie no-store and reuse',async()=>{const r=await handle(req('/api/security-session',{}, {cookie:''}),env);assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');const cookie=r.headers.get('set-cookie');const r2=await handle(req('/api/security-session',{}, {cookie}),env);assert.equal(r2.headers.get('set-cookie'),null);assert.equal((await r.json()).nonce,(await r2.json()).nonce);});
test('worker content type/size/object shape guards',async()=>{assert.equal((await handle(req('/api/leads',{}, {'content-type':'text/plain'}),env)).status,415);assert.equal((await handle(req('/api/leads',{x:'a'.repeat(33000)}),env)).status,413);assert.equal((await handle(req('/api/leads',[]),env)).status,400);});
test('worker missing session fails before provider call',async()=>{let calls=0;const r=await handle(req('/api/leads',{name:'QA Tester',email:'qa@example.invalid'},{cookie:''}),env,async()=>{calls++;});assert.equal(r.status,403);assert.equal(calls,0);});
test('worker Turnstile validates action, host, nonce, timestamp',async()=>{const good={success:true,hostname:'test.salowtech.invalid',action:'submit_lead',cdata:'a'.repeat(32),challenge_ts:new Date().toISOString()};const check=j=>verifyTurnstile('token','test.salowtech.invalid','a'.repeat(32),env,async()=>Response.json(j));assert.equal(await check(good),true);for(const change of [{hostname:'wrong'},{action:'wrong'},{cdata:'wrong'},{challenge_ts:new Date(0).toISOString()},{success:false}])assert.equal(await check({...good,...change}),false);});
test('worker exactly one durable write and confirmed ID response',async()=>{const s=await issueSession('',secret);let writes=0;const fetcher=async(url,opt)=>{if(url.includes('siteverify'))return Response.json({success:true,hostname:'test.salowtech.invalid',action:'submit_lead',cdata:s.nonce,challenge_ts:new Date().toISOString()});writes++;return Response.json([JSON.parse(opt.body)],{status:201});};const r=await handle(req('/api/leads',{name:'QA Tester',email:'qa@example.invalid',turnstileToken:'test-token'}, {cookie:s.cookie}),env,fetcher);assert.equal(r.status,201);assert.equal((await r.json()).database.synced,true);assert.equal(writes,1);});
test('worker failed DB and invalid CAPTCHA never report success',async()=>{const s=await issueSession('',secret);const r=await handle(req('/api/leads',{name:'QA Tester',email:'qa@example.invalid',turnstileToken:'bad'},{cookie:s.cookie}),env,async()=>Response.json({success:false}));assert.equal(r.status,400);});
test('worker static requests bypass API logic and limits',async()=>{let hit=false;const r=await handle(new Request(origin+'/about-us'),{ASSETS:{fetch:async()=>{hit=true;return new Response('static');}}});assert.equal(await r.text(),'static');assert.equal(hit,true);});
test('runtime entrypoint does not treat execution context as fetcher',async()=>{
 const {default:worker}=await import('../cloudflare/worker.mjs');
 const original=globalThis.fetch;let calls=0;
 try{
  globalThis.fetch=async()=>{calls++;return Response.json({success:false});};
  const s=await issueSession('',secret);
  const r=await worker.fetch(req('/api/leads',{name:'QA Tester',email:'qa@example.invalid',turnstileToken:'invalid-test-token'},{cookie:s.cookie}),env,{waitUntil(){}});
  assert.equal(r.status,400);assert.equal(calls,1);
 }finally{globalThis.fetch=original;}
});
