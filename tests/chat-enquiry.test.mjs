import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {validateChatEnquiry,isConfirmedChatEnquiry} from '../src/scripts/chat-enquiry.mjs';
import {handle,issueSession} from '../cloudflare/worker.mjs';

const draft={name:'Synthetic Chat QA',email:'qa@example.invalid',phone:'',message:'Synthetic project enquiry for automated testing only.',consent:true};
test('chat enquiry requires a valid contact and explicit visitor consent',()=>{
 assert.ok(validateChatEnquiry({...draft,consent:false}).error);
 assert.ok(validateChatEnquiry({...draft,email:''}).error);
 assert.ok(validateChatEnquiry({...draft,email:'not-email'}).error);
 assert.ok(validateChatEnquiry({...draft,phone:'1111111111'}).error);
 const result=validateChatEnquiry(draft);assert.equal(result.error,undefined);assert.equal(result.data.sourcePage,'website-chat');assert.equal(result.data.consent,true);
});
test('chat enquiry allows phone-only contact and bounds project details',()=>{
 assert.ok(validateChatEnquiry({...draft,email:'',phone:'+12025550123'}).data);
 assert.ok(validateChatEnquiry({...draft,message:'short'}).error);
 assert.ok(validateChatEnquiry({...draft,message:'x'.repeat(2001)}).error);
});
test('chat receipt requires confirmed durable storage and a returned lead reference',()=>{
 const good={success:true,database:{synced:true},lead:{id:'LEAD-test'}};
 assert.equal(isConfirmedChatEnquiry(201,good),true);
 for(const [status,value] of [[200,good],[503,good],[201,{...good,database:{synced:false}}],[201,{...good,lead:{}}],[201,{success:true}]])assert.equal(isConfirmedChatEnquiry(status,value),false);
});
test('reviewed contact fields never use the AI endpoint or browser persistence',()=>{
 const source=fs.readFileSync(new URL('../src/scripts/chat-enquiry.mjs',import.meta.url),'utf8');
 assert.match(source,/salowtechApiFetch\('\/api\/leads'/);assert.doesNotMatch(source,/\/api\/chat|localStorage|sessionStorage/);
 assert.match(source,/getTurnstileToken\(form\)/);
});
const origin='https://chat.salowtech.invalid',secret='synthetic-chat-session-secret-1234567890';
const env={SESSION_SIGNING_SECRET:secret,LEAD_ALLOWED_ORIGINS:origin,ALLOWED_HOSTNAMES:'chat.salowtech.invalid',TURNSTILE_ALLOWED_HOSTNAMES:'chat.salowtech.invalid',TURNSTILE_SECRET_KEY:'test-only',SUPABASE_URL:'https://database.invalid',SUPABASE_SECRET_KEY:'test-only',FORM_LIMITER:{limit:async()=>({success:true})}};
const csrfSession=await issueSession('',secret);
const req=(data,cookie=csrfSession.cookie)=>new Request(origin+'/api/leads',{method:'POST',headers:{origin,'content-type':'application/json','cf-connecting-ip':'192.0.2.25',cookie,'x-csrf-token':String(cookie).match(/__Host-salowtech_security=\d+\.([a-f0-9]{32})\./)?.[1]||''},body:JSON.stringify(data)});
test('backend rejects chat enquiries without consent before any provider call',async()=>{
 let calls=0;const r=await handle(req({...draft,sourcePage:'website-chat',consent:false}),env,async()=>{calls++;});assert.equal(r.status,400);assert.equal(calls,0);
});
test('consenting chat enquiry uses existing session and Turnstile before one durable write',async()=>{
 const s=await issueSession('',secret);let writes=0;
 const fetcher=async(url,opt)=>{
  if(url.includes('siteverify'))return Response.json({success:true,hostname:'chat.salowtech.invalid',action:'submit_lead',cdata:s.nonce,challenge_ts:new Date().toISOString()});
  writes++;const p=JSON.parse(opt.body);assert.equal(p.source_page,'website-chat');assert.equal(p.email,draft.email);assert.equal(p.recaptcha_verified,true);return Response.json([p],{status:201});
 };
 const r=await handle(req({...draft,sourcePage:'website-chat',turnstileToken:'test-only'},s.cookie),env,fetcher);const value=await r.json();assert.equal(r.status,201);assert.equal(writes,1);assert.equal(isConfirmedChatEnquiry(r.status,value),true);
});
