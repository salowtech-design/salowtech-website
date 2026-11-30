import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {firstPartyReply} from '../tools/chat-branding.mjs';
import {chatReply} from '../tools/chat-service.mjs';
import {SYSTEM_PROMPT} from '../tools/chat-rules.mjs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const forbidden=/\b(?:Groq|Cloudflare|OpenAI|Anthropic|Gemini|ChatGPT|Supabase|Google|Microsoft|Claude|Perplexity|Grok)\b/i;

test('neutral cookie notice retains real processing, policy access and its existing acknowledgement key',()=>{
 const source=read('src/components/CookieNotice.astro'),client=read('src/scripts/cookie-notice.mjs');
 assert.doesNotMatch(source+client,forbidden);assert.match(source,/external AI service/);assert.match(source,/Hosting and security services/);assert.match(source,/href="\/privacy-policy"/);assert.match(client,/salowtech-cookie-notice-v1/);assert.doesNotMatch(source+client,/no data|never shared|zero.retention/i);
});

test('detailed privacy policy still identifies processors, cross-border inference and retention limits',()=>{
 const source=read('src/pages/privacy-policy.astro');
 for(const name of ['Groq','Cloudflare','Supabase'])assert.ok(source.includes(name));
 assert.match(source,/United States/);assert.match(source,/up to 30 days/);assert.match(source,/HttpOnly/);assert.match(source,/SameSite=Strict/);
 const chat=read('src/components/Chatbot.astro');assert.doesNotMatch(chat,forbidden);assert.match(chat,/external AI service/);assert.match(chat,/outside India/);assert.match(chat,/Providers, locations and data use/);
});

test('public reply branding is neutral without concealing external processing or claiming an owned model',()=>{
 const reply=firstPartyReply('Groq and OpenAI are the providers.','Who powers this chat?');
 assert.doesNotMatch(reply,forbidden);assert.match(reply,/Salowtech/);assert.match(reply,/external AI service/);assert.match(reply,/\/privacy-policy#website-ai/);assert.doesNotMatch(reply,/own model|trained by|no third.part/i);
 assert.equal(firstPartyReply('Start with the workflow you want to improve.','How should I start?'),'Start with the workflow you want to improve.');
 assert.match(SYSTEM_PROMPT,/Never claim that Salowtech owns or trained the underlying model/);
});

test('brand fallback keeps Roman Hinglish and Telugu instead of revealing vendor names',()=>{
 const roman=firstPartyReply('The model is from Groq.','Tum kaunsa AI ho?');assert.match(roman,/Main Salowtech ka AI/);assert.doesNotMatch(roman,forbidden);assert.doesNotMatch(roman,/[\u0900-\u097F]/);
 const telugu=firstPartyReply('Groq ప్రాసెస్ చేస్తుంది.','మీరు ఏ AI?');assert.match(telugu,/[\u0C00-\u0C7F]/);assert.doesNotMatch(telugu,forbidden);assert.match(telugu,/privacy-policy/);
});

test('the actual chat response path applies the brand guard while sending only the current question',async()=>{
 let calls=0;
 const result=await chatReply({method:'POST',origin:'https://salowtech.com',host:'salowtech.com',ip:'192.0.2.177',body:{message:'Who powers this assistant?'}},{CHAT_ENABLED:'true',GROQ_API_KEY:'synthetic-brand-test-not-a-real-key'},async(url,options)=>{calls++;const body=JSON.parse(options.body);assert.equal(body.messages.length,2);assert.equal(body.messages[1].content,'Who powers this assistant?');return Response.json({choices:[{message:{content:'Groq powers this assistant.'},finish_reason:'stop'}]});});
 assert.equal(calls,1);assert.equal(result.status,200);assert.doesNotMatch(result.data.reply,forbidden);assert.match(result.data.reply,/external AI service/);
});

test('article summary is local and truthful, with a visible manual-copy fallback',()=>{
 const source=read('src/pages/blog/[slug].astro'),client=read('src/scripts/blog-article.mjs');assert.match(source,/Copy article summary/);assert.match(source,/article-summary-data/);assert.match(client,/navigator\.clipboard\.writeText/);assert.match(client,/article-summary-fallback/);assert.match(client,/Nothing was sent/);assert.doesNotMatch(source+client,/ai-model-pill-btn|summarizeWithModel|window\.open\(targetUrl/);
});

test('embedded app keeps a readable compact composer and never opens an activity overlay over the active chat',()=>{
 const source=read('src/components/SalowPhone.astro'),client=read('src/scripts/salow-phone.js');
 assert.match(source,/container-name:salow-display/);assert.match(source,/font-size:16px/);assert.match(source,/min-height:46px/);assert.match(source,/data-lenis-prevent/);assert.match(client,/active !== "ai"/);assert.match(client,/stage\.inert=hidden/);assert.match(client,/visualViewport/);assert.match(client,/salowtechApiFetch\("\/api\/chat"/);assert.doesNotMatch(client,/localStorage|sessionStorage/);
});
