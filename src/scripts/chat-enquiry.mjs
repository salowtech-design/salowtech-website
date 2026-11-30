export function validateChatEnquiry(input) {
  const data={name:String(input.name||'').trim(),phone:String(input.phone||'').trim(),email:String(input.email||'').trim().toLowerCase(),message:String(input.message||'').trim(),consent:input.consent===true};
  if(data.name.length<2||data.name.length>100)return {error:'Enter your name, between 2 and 100 characters.'};
  const digits=data.phone.replace(/\D/g,'');
  if(!data.phone&&!data.email)return {error:'Enter a phone number or email so the team can reply.'};
  if(data.phone&&(digits.length<10||digits.length>15||/^(\d)\1+$/.test(digits)))return {error:'Check your phone number, including its country code.'};
  if(data.email&&(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)||data.email.length>100))return {error:'Check your email address.'};
  if(data.message.length<10||data.message.length>2000)return {error:'Describe your project in 10 to 2000 characters.'};
  if(!data.consent)return {error:'Please confirm that Salowtech may save these details and contact you about this enquiry.'};
  return {data:{...data,service:'Website chat enquiry',sourcePage:'website-chat',_gotcha:''}};
}
export function isConfirmedChatEnquiry(status,result){return status===201&&result?.success===true&&result?.database?.synced===true&&typeof result?.lead?.id==='string'&&result.lead.id.startsWith('LEAD-');}

function initChatEnquiry(){
 const root=document.getElementById('chatbot-window'),messages=document.getElementById('chatbot-messages'),open=document.getElementById('chatbot-enquiry-open');
 if(!root||!messages||!open)return;
 let card=null;
 const show=()=>{
  if(card?.isConnected&&!card.dataset.complete){card.querySelector('input')?.focus();return;}
  card=document.createElement('section');card.className='chatbot-enquiry-card';card.setAttribute('aria-label','Save an enquiry');
  card.innerHTML=`<h4>Send your project enquiry</h4><p>Review the details below. They go to Salowtech, not the AI provider. Your chat history is not included.</p>
  <form class="chatbot-enquiry-form">
   <label>Your name<input name="name" autocomplete="name" maxlength="100" required /></label>
   <label>Phone, optional if email is entered<input name="phone" type="tel" autocomplete="tel" maxlength="25" /></label>
   <label>Email, optional if phone is entered<input name="email" type="email" autocomplete="email" maxlength="100" /></label>
   <label>Project details<textarea name="message" rows="3" minlength="10" maxlength="2000" required></textarea></label>
   <label class="chatbot-enquiry-consent"><input type="checkbox" name="consent" required /><span>I agree to Salowtech saving these details and contacting me about this enquiry.</span></label>
   <p class="chatbot-enquiry-privacy">Do not send passwords or sensitive records. <a href="/privacy-policy#website-ai" target="_blank" rel="noopener">Privacy details</a>. A Cloudflare security check runs before saving.</p>
   <button type="submit">Save my enquiry</button><p class="chatbot-enquiry-status" role="status" aria-live="polite"></p>
  </form>`;
  const current=card,form=card.querySelector('form'),status=card.querySelector('.chatbot-enquiry-status'),button=form.querySelector('button');
  form.addEventListener('submit',async event=>{
   event.preventDefault();if(form.dataset.sending==='true'||current.dataset.complete)return;
   const parsed=validateChatEnquiry({name:form.elements.name.value,phone:form.elements.phone.value,email:form.elements.email.value,message:form.elements.message.value,consent:form.elements.consent.checked});
   if(parsed.error){status.textContent=parsed.error;status.setAttribute('role','alert');return;}
   form.dataset.sending='true';button.disabled=true;button.textContent='Checking and saving…';status.textContent='';
   try{
    if(typeof window.getTurnstileToken!=='function')throw Error('Security unavailable');
    const turnstileToken=await window.getTurnstileToken(form);
    const response=await window.salowtechApiFetch('/api/leads',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...parsed.data,turnstileToken}),signal:AbortSignal.timeout(15000)});
    const result=await response.json();if(!isConfirmedChatEnquiry(response.status,result))throw Error('Save not confirmed');
    current.dataset.complete='true';for(const field of form.elements)field.disabled=true;
    button.textContent='Enquiry saved';status.setAttribute('role','status');status.textContent='Your enquiry is saved for the Salowtech team. Reference: '+result.lead.id;
   }catch{
    status.setAttribute('role','alert');status.textContent='The save could not be confirmed. Your details are kept here. Contact the team before retrying if unsure, to avoid a duplicate request.';button.disabled=false;button.textContent='Try saving again';
   }finally{delete form.dataset.sending;}
  });
  messages.appendChild(card);messages.scrollTop+=card.getBoundingClientRect().top-messages.getBoundingClientRect().top;form.elements.name.focus({preventScroll:true});
 };
 open.addEventListener('click',show);window.addEventListener('salowtech:open-enquiry',show);
}
if(typeof window!=='undefined'&&typeof document!=='undefined'){
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initChatEnquiry,{once:true});else initChatEnquiry();
}
