// Inquiry dialog behavior (externalized from the component inline script, strict-CSP plan).
(function(){
  const dialog=document.getElementById('inquiry-dialog');
  const form=document.getElementById('inquiry-capture-form');
  const notice=document.getElementById('inquiry-result');
  let sourceInput=null;
  let service='Website inquiry';
  window.saveSalowtechInquiry=async function(payload){
    const turnstileToken=await window.getTurnstileToken(form);
    const response=await window.salowtechApiFetch('/api/leads',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...payload,turnstileToken}),signal:AbortSignal.timeout(15000)});
    const result=await response.json();
    if(response.status!==201||result.success!==true||result.database?.synced!==true)throw new Error('Durable save not confirmed');
    return result;
  };
  window.openInquiryCapture=function(message,kind,input){
    if(form.dataset.saving==='true')return;
    form.elements.message.value=String(message||'').slice(0,2000);
    service=kind||'Website inquiry';sourceInput=input||null;notice.textContent='';
    notice.removeAttribute('role');dialog.showModal();
  };
  document.getElementById('inquiry-close').addEventListener('click',()=>dialog.close());
  form.addEventListener('submit',async function(event){
    event.preventDefault();if(form.dataset.saving==='true'||!form.reportValidity())return;
    form.dataset.saving='true';const button=form.querySelector('button[type=submit]');button.disabled=true;notice.textContent='Saving...';
    try{
      await window.saveSalowtechInquiry({name:form.elements.name.value.trim(),email:form.elements.email.value.trim(),phone:'',message:form.elements.message.value.trim(),service,sourcePage:location.pathname,_gotcha:form.elements._gotcha.value});
      notice.setAttribute('role','status');notice.textContent='Your inquiry was saved for the team. This is not a live chat reply.';
      if(sourceInput)sourceInput.value='';form.reset();
    }catch(_){notice.setAttribute('role','alert');notice.textContent='Your inquiry could not be saved. Your text is still here. Please retry or contact us directly.';}
    finally{delete form.dataset.saving;button.disabled=false;}
  });
  window.handleAiSubmit=function(event){event.preventDefault();const input=event.target.querySelector('#ai-input-text');if(input?.value.trim())window.openInquiryCapture(input.value,'Mobile demo inquiry',input);};
  window.sendAiPrompt=function(text){window.openInquiryCapture(text,'Mobile demo inquiry');};
})();
