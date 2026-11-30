// Admin password setup: single-use token page, factors builds only. The password never
// leaves this page except in the one POST body; the field is a plain password input so
// the owner's password manager can generate and fill it.
import {adminChallenge} from './admin-challenge.mjs';

const flow=document.body?.dataset.authFlow;
const card=document.querySelector('#setup-card'),unavailable=document.querySelector('#setup-unavailable');
const form=document.querySelector('#setup-form'),input=document.querySelector('#setup-password');
const peek=document.querySelector('#toggle-setup-password'),statusEl=document.querySelector('#setup-status');
const done=document.querySelector('#setup-done'),submitBtn=document.querySelector('#setup-submit');

function status(message,state){statusEl.textContent=message;statusEl.dataset.state=state;}
function showUnavailable(){card.hidden=true;unavailable.hidden=false;}

const token=new URLSearchParams(window.location.search).get('token')||'';
if(!/^[0-9a-f]{64}$/.test(token)||!['factors','factors-transition'].includes(flow)){
 showUnavailable();
}else{
 history.replaceState(null,'',window.location.pathname);
 peek.addEventListener('click',()=>{
  const show=input.type==='password';
  input.type=show?'text':'password';
  peek.textContent=show?'Hide':'Show';
  peek.setAttribute('aria-pressed',String(show));
  peek.setAttribute('aria-label',show?'Hide password':'Show password');
 });
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  const password=input.value;
  if([...password].length<12||[...password].length>72){status('Password must be 12 to 72 characters.','error');return;}
  submitBtn.disabled=true;
  status('Verifying the security check…','info');
  try{
   const turnstileToken=await adminChallenge(form,{action:'admin_setup'});
   status('Saving…','info');
   const response=await window.salowtechApiFetch('/api/admin/auth/setup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,password,turnstileToken}),signal:AbortSignal.timeout(15000)});
   const data=await response.json().catch(()=>({}));
   if(response.ok&&data.ok===true){
    input.value='';
    form.hidden=true;
    status('','info');
    done.hidden=false;
   }else{
    status(typeof data.error==='string'?data.error:'Setup did not complete. Please retry.','error');
   }
  }catch(e){
   status(e?.message||'Setup did not complete. Please retry.','error');
  }finally{
   submitBtn.disabled=false;
  }
 });
}
