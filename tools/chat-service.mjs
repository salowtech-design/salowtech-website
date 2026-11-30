import { createHash } from 'node:crypto';
import { SYSTEM_PROMPT } from './chat-rules.mjs';
import { firstPartyReply } from './chat-branding.mjs';
const buckets = new Map();
const fallback = 'AI is unavailable or its free allowance is busy. You can still use Save an enquiry to send reviewed project details. Nothing has been saved by this AI reply.';
export async function chatReply({method, origin, host, ip, body}, env=process.env, request=fetch) {
  if(method!=='POST') return {status:405,data:{error:'Method not allowed'}};
  const allowed=(env.CHAT_ALLOWED_ORIGINS||'https://salowtech.com,https://www.salowtech.com').split(',').map(x=>x.trim());
  if(!origin || !allowed.includes(origin)) return {status:403,data:{error:'Origin not allowed'}};
  if(!env.GROQ_API_KEY || env.CHAT_ENABLED!=='true') return {status:503,data:{error:fallback}};
  if(typeof body!=='object'||!body || typeof body.message!=='string' || !body.message.trim() || body.message.length>1200 || JSON.stringify(body).length>6000) return {status:400,data:{error:'Enter a question of 1 to 1200 characters without personal details.'}};
  const now=Date.now();for(const [k,v] of buckets)if(v.until<now)buckets.delete(k);
  const key=createHash('sha256').update(String(ip||'unknown')).digest('hex');
  const b=buckets.get(key)||{n:0,until:now+60000};
  if(b.n>=5 || buckets.size>5000)return {status:429,data:{error:'Too many messages. Please wait a minute or use the contact form.'}};
  b.n++;buckets.set(key,b);
  const text=body.message.trim();
  if(/\b(?:gsk_[\w]+|sk-[\w-]{15,}|password|otp|api.?key|credit.?card|aadhaar|private.?key)\b/i.test(text))return {status:200,data:{reply:'Please do not send passwords, OTPs, payment details or other secrets. If a real secret was exposed, change it. Describe your software need without private records.'}};
  if(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|(?:\+?\d[\s()-]*){10,}/i.test(text))return {status:200,data:{reply:'Please put contact details in Save an enquiry, not AI messages. That card sends reviewed details directly to Salowtech after your consent and a security check. Nothing has been saved by this reply.'}};
  try {
    const r=await request('https://api.groq.com/openai/v1/chat/completions',{method:'POST',signal:AbortSignal.timeout(18000),headers:{Authorization:`Bearer ${env.GROQ_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({model:'openai/gpt-oss-120b',messages:[{role:'system',content:SYSTEM_PROMPT + (/^[\x00-\x7F\s]*$/.test(text) ? '\nThe visitor used Roman script. Reply entirely in Roman script, including Hindi/Hinglish terms. Do not mix Devanagari, unless they explicitly ask for Hindi script. Explicit Telugu or other script requests override this.' : '')},{role:'user',content:text}],max_completion_tokens:260,temperature:0.2,reasoning_effort:'low',include_reasoning:false,stream:false})});
    if(!r.ok)return {status:r.status===429?429:503,data:{error:fallback}};
    const j=await r.json();const reply=j.choices?.[0]?.message?.content;
    if(typeof reply!=='string'||!reply.trim())return {status:503,data:{error:fallback}};
    if(/gsk_[a-zA-Z0-9]{10,}|(?:lead|inquiry|request) (?:has been |was |is )?(?:saved|submitted)|I (?:have )?(?:sent|saved|booked|emailed)/i.test(reply))return {status:200,data:{reply:'AI text cannot confirm a save or send a message. Use Save an enquiry in the chat to review your details and submit them securely; wait for the separate saved receipt.'}};
    if (/(?:Salowtech|our team|we) (?:often |typically |usually )?(?:uses?|speciali[sz]es? in|has delivered|have delivered)\b/i.test(reply)) return {status:200,data:{reply:'The team can discuss the right approach for your requirements, but its technology stack and specific integrations need confirmation. Please describe the workflow you want to improve, or use /contact-us for a project discussion.'}};
    if (/ownership|intellectual property|\bNDA\b|lifetime|guarantee|zero (?:recurring|fees|latency)|within 24 hours/i.test(reply)) return {status:200,data:{reply:'Salowtech can discuss your project requirements. Code rights, third-party licenses, hosting costs, support and delivery terms must be agreed in writing for the specific project. This chat cannot promise legal protection, outcomes or commercial terms. Use /contact-us for a scoped discussion.'}};
    let cleaned=reply.trim();
    if(j.choices?.[0]?.finish_reason==='length') {
      const boundary=cleaned.lastIndexOf('\n\n');
      if(boundary>120)cleaned=cleaned.slice(0,boundary).trim();
    }
    return {status:200,data:{reply:firstPartyReply(cleaned.slice(0,4200),text)}};
  }catch{return {status:503,data:{error:fallback}};}
}
