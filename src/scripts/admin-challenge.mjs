// Admin verification is loaded only after a deliberate sign-in submission.
let adminChallengeLoader=null;
export async function adminChallenge(form,{action='admin_login'}={}){
 const sitekey=document.querySelector('meta[name="turnstile-site-key"]')?.content;
 if(!sitekey||!form)throw Error('Sign-in security is unavailable.');
 const r=await fetch('/api/security-session',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(10000)}),s=await r.json();
 if(!r.ok||!/^[a-f0-9]{32}$/.test(s.nonce||''))throw Error('Sign-in security is unavailable.');
 if(!window.turnstile?.render){
  if(!adminChallengeLoader)adminChallengeLoader=new Promise((resolve,reject)=>{
   const script=document.createElement('script');let settled=false;
   const finish=ok=>{if(settled)return;settled=true;clearTimeout(timer);if(ok)resolve();else{script.remove();reject(Error('Security check did not load. Please retry.'));}};
   const timer=setTimeout(()=>finish(false),12000);
   script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;
   script.onload=()=>finish(!!window.turnstile?.render);script.onerror=()=>finish(false);document.head.append(script);
  }).catch(e=>{adminChallengeLoader=null;throw e;});
  await adminChallengeLoader;
 }
 const box=document.createElement('div');box.setAttribute('aria-label','Sign-in security verification');box.style.cssText='margin:12px 0;min-height:65px;max-width:100%';form.append(box);
 return new Promise((resolve,reject)=>{
  let widget,settled=false;
  const finish=token=>{if(settled)return;settled=true;clearTimeout(timer);if(widget!==undefined)window.turnstile.remove(widget);box.remove();if(token)resolve(token);else reject(Error('Security check ended. Please retry.'));};
  const timer=setTimeout(()=>finish(''),90000);
  try{widget=window.turnstile.render(box,{sitekey,action,cData:s.nonce,theme:'light',size:'flexible',callback:token=>finish(token),'error-callback':()=>finish(''),'expired-callback':()=>finish(''),'timeout-callback':()=>finish('')});if(settled&&widget!==undefined)window.turnstile.remove(widget);}catch{finish('');}
 });
}
