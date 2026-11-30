import assert from 'node:assert/strict';
import { test, after } from 'node:test';
import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const temp = mkdtempSync(path.join(os.tmpdir(), 'salowtech-test-'));
process.env.CRM_DATA_DIR = temp;
process.env.NODE_ENV = 'production';
process.env.SUPABASE_URL = 'https://example.invalid';
process.env.SUPABASE_SECRET_KEY = 'test-only-key';
process.env.CRM_ADMIN_TOKEN = 'test-only-admin-token';
process.env.SESSION_SIGNING_SECRET = 'synthetic-session-signing-key-32-characters';
const {createRequire} = await import('node:module');
const {issueSession} = createRequire(import.meta.url)('../tools/security-session.js');
const session = issueSession();
process.env.TURNSTILE_SECRET_KEY = 'test-only-turnstile-key';
const { default: handler } = await import('../api/leads.js');
const { default: exportHandler } = await import('../api/leads/export.js');
const { default: settingsHandler } = await import('../api/crm/settings.js');
const nativeFetch = global.fetch;
let calls = [];
function mockFetch(status = 201, body = []) {
  calls = [];
  global.fetch = async (url, options) => { if (String(url).includes('/turnstile/')) return {ok:true,json:async()=>({success:true,hostname:'salowtech.com',action:'submit_lead',cdata:session.nonce,challenge_ts:new Date().toISOString()})}; calls.push({ url, options }); return { ok: status >= 200 && status < 300, status, json: async () => body, text: async () => '' }; };
}
function request(method, body = {}, admin = false) { return { method, body, url:'/api/leads', query:{}, socket:{remoteAddress:'127.0.0.1'}, headers: {cookie:session.cookie.split(';')[0],origin:'https://salowtech.com','content-type':'application/json',...(admin?{authorization:'Bearer test-only-admin-token'}:{})} }; }
function response() { return { headers:{}, setHeader(key,value) { this.headers[key]=value; }, status(code) { this.code=code;return this; }, json(body) { this.body=body;return this; }, send(body) {this.body=body;return this;}, end() { return this; } }; }
const valid = {turnstileToken:'synthetic-test-token',name:'Synthetic Test',phone:'9876543210',email:'test@example.invalid',message:'Synthetic test only'};
test('foreign browser origins are rejected before persistence',async()=>{mockFetch();const req=request('POST',valid);req.headers.origin='https://untrusted.invalid';const res=response();await handler(req,res);assert.equal(res.code,403);assert.equal(calls.length,0)});
test('oversized bodies are rejected',async()=>{mockFetch();const res=response();await handler(request('POST',{...valid,message:'x'.repeat(33000)}),res);assert.equal(res.code,413);assert.equal(calls.length,0)});
test('non JSON content is rejected',async()=>{mockFetch();const req=request('POST',valid);req.headers['content-type']='text/plain';const res=response();await handler(req,res);assert.equal(res.code,415);assert.equal(calls.length,0)});
test('admin data is denied without an explicit configured token', async () => {
  mockFetch(); const res=response();await handler(request('GET'),res);assert.equal(res.code,401);assert.equal(calls.length,0);
});
test('the old shared default admin token is rejected', async () => {
  mockFetch(); const req=request('GET');req.headers.authorization='Bearer obsolete-default';const res=response();await handler(req,res);assert.equal(res.code,401);assert.equal(calls.length,0);
});
test('invalid submissions do not reach the database',async()=>{
  mockFetch();const res=response();await handler(request('POST',{name:'A',phone:'no'}),res);assert.equal(res.code,400);assert.equal(calls.length,0);
});
test('honeypot submissions are discarded',async()=>{
  mockFetch();const res=response();await handler(request('POST',{...valid,_gotcha:'bot'}),res);assert.equal(res.code,200);assert.equal(calls.length,0);
});
test('a valid lead makes exactly one database write after server-verified Turnstile',async()=>{
  mockFetch();const res=response();await handler(request('POST',valid),res);assert.equal(res.code,201);assert.equal(calls.length,1);const payload=JSON.parse(calls[0].options.body);assert.equal(payload.recaptcha_verified,true);assert.equal(payload.recaptcha_score,null);assert.equal(res.headers['Cache-Control'],'no-store');
});
test('failed durable persistence cannot return a successful receipt',async()=>{
  mockFetch(500);const res=response();await handler(request('POST',valid),res);assert.equal(res.code,503);assert.notEqual(res.body.success,true);
});
test('required verification fails closed when the token is missing',async()=>{
  mockFetch();const res=response();await handler(request('POST',{...valid,turnstileToken:undefined}),res);assert.equal(res.code,400);assert.equal(calls.length,0);
});
test('authenticated list reads the durable database',async()=>{
  mockFetch(200,[{id:'TEST',name:'Synthetic Test',created_at:'2026-11-21',status:'New'}]);const res=response();await handler(request('GET',{},true),res);assert.equal(res.code,200);assert.equal(res.body.leads[0].id,'TEST');assert.equal(calls.length,1);
});
test('failed admin updates are not reported as durable success',async()=>{
  mockFetch(500);const req=request('PATCH',{id:'TEST',status:'Contacted'},true);const res=response();await handler(req,res);assert.equal(res.code,503);
});
test('failed admin deletes are not reported as durable success',async()=>{
  mockFetch(500);const req=request('DELETE',{},true);req.query.id='TEST';const res=response();await handler(req,res);assert.equal(res.code,503);
});
test('CSV export uses the durable source and neutralises spreadsheet formulas',async()=>{
  mockFetch(200,[{id:'TEST',name:'=1+1',created_at:'2026-11-21',status:'New'}]);const res=response();await exportHandler(request('GET',{},true),res);assert.equal(res.code,200);assert.ok(res.body.includes("'=1+1"));assert.equal(calls.length,1);
});
test('production settings cannot claim a temporary local file is permanent',async()=>{
  const res=response();await settingsHandler(request('POST',{},true),res);assert.equal(res.code,501);
});
after(()=>{global.fetch=nativeFetch;rmSync(temp,{recursive:true,force:true});});
