import test from 'node:test';
import assert from 'node:assert/strict';
import {chatReply} from '../tools/chat-service.mjs';
test('chat does not publish generated commercial ownership promises',async()=>{
 const result=await chatReply({method:'POST',origin:'https://test.invalid',host:'https://test.invalid',ip:'192.0.2.77',body:{message:'Describe a CRM project'}},{CHAT_ALLOWED_ORIGINS:'https://test.invalid',CHAT_ENABLED:'true',GROQ_API_KEY:'test-key'},async()=>Response.json({choices:[{message:{content:'Hosting gives you full source-code ownership.'},finish_reason:'stop'}]}));
 assert.equal(result.status,200);assert.match(result.data.reply,/must be agreed in writing/);assert.doesNotMatch(result.data.reply,/gives you full/);
});
