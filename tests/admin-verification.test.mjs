import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {handle} from '../cloudflare/worker.mjs';
import {issueSession} from '../cloudflare/security-session.mjs';
const origin='https://verification.salowtech.invalid';
const env={ALLOWED_HOSTNAMES:'verification.salowtech.invalid',TURNSTILE_ALLOWED_HOSTNAMES:'verification.salowtech.invalid',TURNSTILE_SECRET_KEY:'synthetic-provider-key-not-production',SESSION_SIGNING_SECRET:'synthetic-verification-signing-secret-123456',ADMIN_ACCESS_KEY:'synthetic-admin-key-not-production-123456789012345',ADMIN_LIMITER:{limit:async()=>({success:true})}};
const session=await issueSession('',env.SESSION_SIGNING_SECRET);
const request=(body={turnstileToken:'synthetic-provider-token'},extra={})=>new Request(origin+'/api/admin/verification-check',{method:'POST',headers:{origin,'content-type':'application/json',cookie:session.cookie,'x-csrf-token':session.nonce,'cf-connecting-ip':'192.0.2.70',...extra},body:JSON.stringify(body)});
const proof=(extra={})=>Response.json({success:true,hostname:'verification.salowtech.invalid',action:'admin_login',cdata:session.nonce,challenge_ts:new Date().toISOString(),...extra});
test('verification success grants no session, account access or data read',async()=>{
 let calls=0;const response=await handle(request(),env,async(url,options)=>{calls++;assert.equal(url,'https://challenges.cloudflare.com/turnstile/v0/siteverify');assert.equal(options.method,'POST');return proof();});
 assert.equal(response.status,200);assert.deepEqual(await response.json(),{verified:true,grantsAccess:false});assert.equal(response.headers.get('set-cookie'),null);assert.match(response.headers.get('cache-control'),/no-store/);assert.equal(calls,1);
 const protectedRead=await handle(new Request(origin+'/api/admin/leads',{headers:{cookie:session.cookie}}),env,async()=>{throw Error('No data read expected');});assert.equal(protectedRead.status,401);
});
test('verification rejects origin, fetch metadata and CSRF failures before provider calls',async()=>{
 let calls=0;for(const extra of [{origin:'https://other.invalid'},{'sec-fetch-site':'cross-site'},{cookie:''},{'x-csrf-token':'b'.repeat(32)},{cookie:session.cookie+'; '+session.cookie}])assert.equal((await handle(request(undefined,extra),env,async()=>{calls++;return proof();})).status,403);assert.equal(calls,0);
});
test('verification rejects methods, absent edge identity and absent security bindings',async()=>{
 assert.equal((await handle(new Request(origin+'/api/admin/verification-check'),env)).status,405);
 for(const changed of [{...env,ADMIN_LIMITER:undefined},{...env,TURNSTILE_SECRET_KEY:undefined}])assert.equal((await handle(request(),changed)).status,503);
 assert.equal((await handle(request(undefined,{'cf-connecting-ip':''}),env)).status,503);
 assert.equal((await handle(request(),{...env,ALLOWED_HOSTNAMES:'other.invalid'})).status,403);
});
test('verification has an independent bounded rate-limit key and fails closed',async()=>{
 const local={...env,ADMIN_LIMITER:{limit:async({key})=>{assert.equal(key,'verification.salowtech.invalid:admin-verification:192.0.2.70');return {success:false};}}};const response=await handle(request(),local);assert.equal(response.status,429);assert.equal(response.headers.get('retry-after'),'60');
 assert.equal((await handle(request(),{...env,ADMIN_LIMITER:{limit:async()=>{throw Error('private detail');}}})).status,503);
});
test('verification accepts only a bounded token object, never credentials or oversized streams',async()=>{
 for(const body of [{},[],null,{turnstileToken:''},{turnstileToken:'x'.repeat(2049)},{turnstileToken:'synthetic',accessKey:'never accepted'},{turnstileToken:'synthetic',username:'never accepted'},{turnstileToken:'x'.repeat(5000)}])assert.equal((await handle(request(body),env)).status,400);
 assert.equal((await handle(request(undefined,{'content-type':'text/plain'}),env)).status,400);
});
test('verification binds provider success to hostname, admin action, nonce and freshness',async()=>{
 for(const bad of [{success:false},{hostname:'other.invalid'},{action:'submit_lead'},{cdata:'b'.repeat(32)},{challenge_ts:new Date(Date.now()-301000).toISOString()},{challenge_ts:new Date(Date.now()+31000).toISOString()}])assert.equal((await handle(request(),env,async()=>proof(bad))).status,400);
 const failure=await handle(request(),env,async()=>new Response('private provider detail',{status:500}));assert.equal(failure.status,400);assert.doesNotMatch(await failure.text(),/private provider detail/);
});
test('a duplicate provider token is not converted into an authenticated session',async()=>{
 let used=false;const provider=async()=>{const response=proof({success:!used});used=true;return response;};assert.equal((await handle(request(),env,provider)).status,200);const again=await handle(request(),env,provider);assert.equal(again.status,400);assert.equal(again.headers.get('set-cookie'),null);
});
test('verification page has no credentials, tracking widgets, inline event handlers or owner-login mutation',()=>{
 const page=fs.readFileSync(new URL('../src/pages/admin-verification.astro',import.meta.url),'utf8');assert.match(page,/noindex,nofollow,noarchive/);assert.doesNotMatch(page,/<input|onclick=|localStorage|sessionStorage|Chatbot|access-key|\/api\/admin\/login/);assert.match(fs.readFileSync(new URL('../src/scripts/admin-verification-client.mjs',import.meta.url),'utf8'),/grantsAccess!==false/);
 const headers=fs.readFileSync(new URL('../public/_headers',import.meta.url),'utf8');const policy=headers.split('\n/admin-verification\n')[1];assert.ok(policy);assert.match(policy,/script-src 'self' https:\/\/challenges\.cloudflare\.com;/);assert.match(policy,/frame-src https:\/\/challenges\.cloudflare\.com;/);
 assert.match(headers,/\/admin\n[\s\S]*?script-src 'self';/);
});
