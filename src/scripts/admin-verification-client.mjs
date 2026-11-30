
import './security-client.js';
import {adminChallenge} from './admin-challenge.mjs';
const button=document.getElementById('start-verification'),area=document.getElementById('verification-area'),status=document.getElementById('verification-status');
button.addEventListener('click',async()=>{
 if(button.disabled)return;button.disabled=true;status.setAttribute('role','status');status.textContent='Complete the security check below. No sign-in will be attempted.';
 try{
  const turnstileToken=await adminChallenge(area);
  const response=await window.salowtechApiFetch('/api/admin/verification-check',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({turnstileToken}),signal:AbortSignal.timeout(12000)});
  const result=await response.json();if(!response.ok||result.verified!==true||result.grantsAccess!==false)throw Error(result.error||'Verification did not pass. No sign-in was attempted.');
  status.textContent='Verification passed. No account access was granted and no sign-in was attempted.';
 }catch(error){status.setAttribute('role','alert');status.textContent=error.message||'Verification could not be completed. No sign-in was attempted.';}finally{button.disabled=false;}
});
