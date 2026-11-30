import assert from 'node:assert/strict';
import { test, after } from 'node:test';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { verifyTurnstile } = require('../tools/turnstile-verify.js');
const nonce='a'.repeat(32);
const nativeFetch = global.fetch;
let calls=0;
process.env.TURNSTILE_SECRET_KEY='synthetic-only';
process.env.TURNSTILE_ALLOWED_HOSTNAMES='salowtech.com';
function response(changes={}) { return { success:true,hostname:'salowtech.com',action:'submit_lead',cdata:nonce,challenge_ts:new Date().toISOString(),...changes }; }
function mock(result,ok=true) { calls=0;global.fetch=async()=>{calls++;return{ok,json:async()=>result}}; }
test('missing/oversize tokens fail without contacting provider',async()=>{mock(response());assert.equal(await verifyTurnstile('','salowtech.com',nonce),false);assert.equal(await verifyTurnstile('x'.repeat(2049),'salowtech.com',nonce),false);assert.equal(calls,0)});
test('unlisted host and missing key fail closed',async()=>{mock(response());assert.equal(await verifyTurnstile('valid','untrusted.invalid'),false);delete process.env.TURNSTILE_SECRET_KEY;assert.equal(await verifyTurnstile('valid','salowtech.com',nonce),false);process.env.TURNSTILE_SECRET_KEY='synthetic-only';assert.equal(calls,0)});
test('provider must confirm success, matching action, exact host, and fresh timestamp',async()=>{for(const changes of [{cdata:'b'.repeat(32)},{success:false},{action:'login'},{hostname:'www.salowtech.com'},{challenge_ts:'bad'},{challenge_ts:new Date(Date.now()-301000).toISOString()},{challenge_ts:new Date(Date.now()+40000).toISOString()}]){mock(response(changes));assert.equal(await verifyTurnstile('valid','salowtech.com',nonce),false)}});
test('provider failures fail closed',async()=>{mock({},false);assert.equal(await verifyTurnstile('valid','salowtech.com',nonce),false);global.fetch=async()=>{throw new Error('offline')};assert.equal(await verifyTurnstile('valid','salowtech.com',nonce),false)});
test('only fully valid verification succeeds',async()=>{mock(response());assert.equal(await verifyTurnstile('valid','salowtech.com',nonce),true);assert.equal(calls,1)});
after(()=>{global.fetch=nativeFetch});
