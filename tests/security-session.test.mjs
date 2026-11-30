import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {issueSession,readSession}=createRequire(import.meta.url)('../tools/security-session.js');
process.env.SESSION_SIGNING_SECRET='synthetic-random-key-at-least-32-characters';
test('cookie has secure host-only flags and cannot be read by script',()=>{const s=issueSession();assert.match(s.cookie,/^__Host-salowtech_security=/);for(const flag of ['Path=/','Secure','HttpOnly','SameSite=Strict','Max-Age=1800'])assert.ok(s.cookie.includes(flag));assert.ok(!s.cookie.includes('Domain='));assert.equal(readSession(s.cookie).nonce,s.nonce)});
test('session rejects tampering, expiration, future timestamps and duplicate cookies',()=>{const now=Date.now();const s=issueSession('',now);const cookie=s.cookie.split(';')[0];assert.equal(readSession(cookie,now+1800001),null);assert.equal(readSession(cookie,now-31000),null);assert.equal(readSession(cookie+'; '+cookie),null);assert.equal(readSession(cookie.slice(0,-1)+'!'),null);assert.equal(readSession(''),null)});
test('valid session is reused without sliding expiry',()=>{const s=issueSession();assert.equal(issueSession(s.cookie).cookie,null);assert.equal(issueSession(s.cookie).nonce,s.nonce)});
