// Admin verification is loaded only after a deliberate sign-in submission.
let adminChallengeLoader=null;
async function adminChallenge(form,{action='admin_login'}={}){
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

const $=id=>document.getElementById(id);
const login=$('login-panel'),panel=$('enquiries-panel'),status=$('status'),logout=$('logout');
// Default remains legacy until the integration owner explicitly enables the new backend.
const authFlow=document.body.dataset.authFlow;
const factorFlow=authFlow==='factors'||authFlow==='factors-transition';
const transitionFlow=authFlow==='factors-transition';
const sessionPath=factorFlow?'/api/admin/auth/session':'/api/admin/session';
const logoutPath=factorFlow?'/api/admin/auth/logout':'/api/admin/logout';
let recoveredSignIn=false;
const expandedIds=new Set();
let items=[],cursor=null,busy=false,epoch=0,expiryTimer=null,pendingTimer=null,session=null,recoveryMode=false,enrollmentRequired=false,authAttempt=0,saveBusy=false;
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const say=(message,error=false)=>{const place=!login.hidden?$('login-status-slot'):!panel.hidden?$('dashboard-status-slot'):document.body;place.append(status);status.textContent=message;status.setAttribute('role',error?'alert':'status');};
function armExpiry(seconds=1800){clearTimeout(expiryTimer);expiryTimer=setTimeout(()=>signedOut('Your sign-in has expired. Sign in again.'),Math.max(0,Math.min(1800,Number(seconds)||0))*1000);}
function eraseSecrets(){clearTimeout(pendingTimer);$('setup-key').textContent='';$('setup-account').textContent='';$('recovery-codes').replaceChildren();$('factor-code').value='';$('access-key').value='';$('access-key').type='password';$('codes-saved').checked=false;$('codes-continue').disabled=true;}
function clear(){expandedIds.clear();who(null);session=null;epoch++;items=[];cursor=null;$('enquiries').replaceChildren();$('search').value='';$('followup-filter').value='all';$('count').textContent='';$('loaded-at').textContent='';for(const id of ['metric-loaded','metric-chat','metric-verified'])$(id).textContent='0';$('more').hidden=true;if($('contact-confirm').open)$('contact-confirm').close('cancel');for(const id of ['analytics-total','analytics-mobile','analytics-desktop','analytics-tablet'])$(id).textContent='–';$('analytics-pages').replaceChildren();$('analytics-referrers').replaceChildren();$('analytics-note').textContent='Analytics load after sign-in.';const av=$('analytics-availability');if(av)av.textContent='Not connected';const log=$('ai-log');if(log)log.replaceChildren();const ap=$('ai-proposal');if(ap)ap.hidden=true;const an=$('ai-note');if(an)an.textContent='';}
function signedOut(message=''){authAttempt++;clearTimeout(expiryTimer);eraseSecrets();clear();panel.hidden=true;logout.hidden=true;login.hidden=false;$('admin-login').hidden=false;$('factor-panel').hidden=true;$('recovery-codes-panel').hidden=true;$('login-title').hidden=false;$('login-description').hidden=false;say(message);}
function date(value){if(!value)return 'Not recorded';const d=new Date(value);return Number.isNaN(d.getTime())?'Not recorded':d.toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});}
function contactState(row){return row.contacted===true?'Contacted':row.contacted===false?'Not yet contacted':'Not reviewed';}
function source(row){return [row.sourcePath||row.source_page||'Source not recorded',row.sourceSection||'Section not recorded'].join(' · ');}
// Only explicit international numbers are actionable. No inferred country prefix.
function internationalPhone(raw){if(typeof raw!=='string'||!/^\+[1-9][\d ()-]{6,24}$/.test(raw.trim()))return null;const clean=raw.replace(/[ ()-]/g,'');return /^\+[1-9]\d{6,14}$/.test(clean)?clean:null;}
// This URL is supplied by the reviewed backend link builder, not invented from a phone.
function whatsappLink(row,phone){if(!phone||typeof row.whatsappUrl!=='string')return null;try{const u=new URL(row.whatsappUrl);if(u.protocol!=='https:'||u.hostname!=='wa.me'||u.port||u.username||u.password||u.search||u.hash||u.pathname!=='/'+phone.slice(1))return null;return u.href;}catch{return null;}}
function who(v){
 const name=typeof v?.displayName==='string'?v.displayName.trim().slice(0,60):'';
 $('profile-name').textContent=name||'Signed-in account';$('who-name').textContent=name||'Signed in';
 // Asset keys are explicit server-side identity bindings, never derived from names.
 const assets={'1':'/assets/founder_1_blacktee.jpg','2':'/assets/founder_2_blacktee.jpg','3':'/assets/founder_3_blacktee.jpg'};
 document.querySelectorAll('.avatar').forEach(n=>{n.replaceChildren();const path=assets[String(v?.avatarKey)];if(path){const img=el('img');img.src=path;img.alt='';n.append(img);}else n.textContent=name?[...name][0].toUpperCase():'?';});
 const writable=v?.role==='owner'&&v?.canUpdateContacted===true;
 $('profile-role').textContent=v?.role==='owner'?'Owner':v?.role==='viewer'?'Team member · read-only':'Salowtech admin';
 $('access-tag').textContent=writable?'Manual follow-up':'Read-only';$('access-fact').textContent=v?.role==='owner'?'Owner':v?.role==='viewer'?'Read-only team member':'Read-only owner';$('records-fact').textContent=writable?'View + contact status':'View only';
 $('crm-help').hidden=!factorFlow;$('crm-availability').textContent=writable?'Available':'Read-only';
}
async function request(path,options={},stage=false){
 const send=options.method&&options.method!=='GET'?window.salowtechApiFetch:fetch;
 const r=await send(path,{...options,credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(12000)});let value;try{value=await r.json();}catch{throw Error('Unexpected response. Please try again.');}
 if(r.status===401&&!stage){signedOut('Your sign-in has ended. Sign in again.');throw Error('Sign in to continue.');}
 if(!r.ok){const err=Error(r.status===429?'Too many attempts. Wait before trying again.':value.error||'The request could not be completed.');err.status=r.status;throw err;}return value;
}
const post=(path,data,stage=false)=>request(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)},stage);
function confirmation(row,next){return new Promise(resolve=>{const dialog=$('contact-confirm');$('contact-confirm-title').textContent=next?'Mark as contacted?':'Mark as not yet contacted?';$('contact-confirm-description').textContent=(row.name||'This enquiry')+' will be marked '+(next?'contacted':'not yet contacted')+'.';const done=()=>{dialog.removeEventListener('close',done);resolve(dialog.returnValue==='confirm');};dialog.addEventListener('close',done);dialog.returnValue='cancel';dialog.showModal();});}
async function saveContact(row,button){
 if(saveBusy||session?.role!=='owner'||session?.canUpdateContacted!==true)return;
 const ownEpoch=epoch,next=row.contacted!==true;saveBusy=true;
 try{if(!await confirmation(row,next)||ownEpoch!==epoch)return;button.disabled=true;button.textContent='Saving…';
 const v=await request('/api/admin/leads/contacted',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:row.id,contacted:next})});
 if(ownEpoch!==epoch)return;
 // The persisted record must be confirmed by a fresh authorized read. No optimistic history.
 if(v?.error)throw Error('Status was not confirmed. Refresh and try again.');await load();if(items.find(x=>x.id===row.id)?.contacted===next)say('Contact status saved. The latest server records are shown.');else say('The save response arrived, but the refreshed status was not confirmed. Refresh before trying again.',true);
 }catch(e){if(ownEpoch===epoch)say(e.message,true);}finally{saveBusy=false;if(ownEpoch===epoch)render();}
}
function render(){
 const query=$('search').value.trim().toLowerCase(),filter=$('followup-filter').value;
 const found=items.filter(row=>Object.values(row).some(v=>String(v??'').toLowerCase().includes(query))&&(filter==='all'||(filter==='contacted'?row.contacted===true:filter==='pending'?row.contacted===false:row.contacted!==true&&row.contacted!==false)));
 const host=$('enquiries');
 if(!found.length){host.replaceChildren(el('p','tbl-empty',items.length?'No loaded enquiries match your search or filter.':'No enquiries to show.'));}
 else{
  const table=el('table','tbl'),head=table.createTHead().insertRow();
  for(const [label,cls] of [['Name',''],['Service','c-svc'],['Source','c-src'],['Received','c-date'],['Follow-up',''],['Details','c-act']]){const th=el('th',cls,label);th.scope='col';head.append(th);}
  const body=table.createTBody();
  for(const [index,row] of found.entries()){
   const tr=body.insertRow();tr.className='enq';
   tr.insertCell().className='c-name';tr.cells[0].textContent=row.name||'Name not supplied';
   const svc=tr.insertCell();svc.className='c-svc';svc.textContent=row.service||'Not supplied';
   const src=tr.insertCell();src.className='c-src';src.textContent=source(row);
   const when=tr.insertCell();when.className='c-date';when.textContent=date(row.created_at);
   const st=tr.insertCell();st.append(el('span','pill '+(row.contacted===true?'pill-contacted':row.contacted===false?'pill-pending':''),contactState(row)));
   const act=tr.insertCell();act.className='c-act';
   const detId='enq-detail-'+index,btn=el('button','exp','+');btn.type='button';btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls',detId);btn.setAttribute('aria-label','Show full details for '+(row.name||'this enquiry'));act.append(btn);
   const dr=body.insertRow();dr.className='det';dr.id=detId;dr.hidden=!expandedIds.has(row.id);btn.setAttribute('aria-expanded',String(!dr.hidden));btn.textContent=dr.hidden?'+':'−';const dc=dr.insertCell();dc.colSpan=6;const dl=document.createElement('dl');
   for(const [label,value,verified] of [['Received',date(row.created_at)],['Reference',row.id],['Phone',row.phone],['Email',row.email],['Service',row.service],['Source page',row.sourcePath||row.source_page||'Not recorded'],['Source section',row.sourceSection||'Not recorded'],['Project details',row.message],['Enquiry status',row.status],['Follow-up',contactState(row)],['Contacted at',date(row.contactedAt)],['Recorded by',row.contactedBy||'Not recorded'],['Security',row.recaptcha_verified===true?'Security verified':'Verification not recorded',row.recaptcha_verified===true]]){const dt=el('dt','',label),dd=el('dd','',value||'Not supplied');if(verified)dd.className='verified';dl.append(dt,dd);}
   dc.append(dl);
   const actions=el('div','followup-actions'),phone=internationalPhone(row.phone),wa=whatsappLink(row,phone);
   if(phone){const call=el('a','','Call');call.href='tel:'+phone;call.setAttribute('aria-label','Call the provided phone for '+(row.name||'this enquiry'));actions.append(call);}else{const b=el('button','','Call unavailable');b.disabled=true;actions.append(b);}
   if(wa){const a=el('a','','WhatsApp');a.href=wa;a.target='_blank';a.rel='noopener noreferrer';actions.append(a);}else{const b=el('button','','WhatsApp unavailable');b.disabled=true;actions.append(b);}
   if(session?.role==='owner'&&session?.canUpdateContacted===true){const save=el('button','save-contact',row.contacted===true?'Mark not yet contacted':'Mark as contacted');save.type='button';save.disabled=saveBusy;save.addEventListener('click',()=>saveContact(row,save));actions.append(save);}
   dc.append(actions,el('p','contact-history',phone?'Contact options do not update follow-up status. Confirm it separately after actual contact.':'An explicit international phone number and a verified WhatsApp link are needed for contact actions. The original number is shown above.'));
   btn.addEventListener('click',()=>{const open=btn.getAttribute('aria-expanded')!=='true';btn.setAttribute('aria-expanded',String(open));btn.textContent=open?'−':'+';dr.hidden=!open;if(open)expandedIds.add(row.id);else expandedIds.delete(row.id);});
  }
  host.replaceChildren(table);
 }
 $('metric-loaded').textContent=String(items.length);$('metric-chat').textContent=String(items.filter(x=>x.source_page==='website-chat').length);$('metric-verified').textContent=String(items.filter(x=>x.recaptcha_verified===true).length);$('count').textContent=found.length+' shown · '+items.length+' loaded'+(cursor?' · Older enquiries available':'');$('more').hidden=!cursor;
}
async function load(older=false){
 if(busy||session?.canViewLeads===false)return;const ownEpoch=epoch;busy=true;$('refresh').disabled=true;$('more').disabled=true;say('Loading enquiries…');
 try{const value=await request('/api/admin/leads'+(older&&cursor?'?cursor='+encodeURIComponent(cursor):''));if(ownEpoch!==epoch)return;if(!Array.isArray(value.leads))throw Error('Unexpected response.');items=older?[...items,...value.leads]:value.leads;cursor=value.nextCursor||null;render();$('loaded-at').textContent='Last loaded: '+date(new Date().toISOString())+' · loaded records only, not visitor analytics.';say(items.length?'Refresh to check for new enquiries.':'No enquiries found.');}
 catch(e){if(ownEpoch===epoch)say(e.message,true);}finally{busy=false;$('refresh').disabled=false;$('more').disabled=false;}
}
async function loadAnalytics(){
 const note=$('analytics-note');if(!note)return;
 const fill=(listId,rows,key)=>{const list=$(listId);list.replaceChildren();if(!rows.length){list.append(el('li','analytics-empty','No views recorded in this window yet.'));return;}for(const row of rows){const item=el('li');item.append(document.createTextNode(row[key]),el('span','',String(row.views)));list.append(item);}};
 try{
  const v=await request('/api/admin/analytics?days='+$('analytics-days').value);
  if(!v||!v.summary||typeof v.summary.totalViews!=='number')throw Error('Unexpected analytics response.');
  const s=v.summary;
  $('analytics-total').textContent=String(s.totalViews);
  $('analytics-mobile').textContent=String(s.devices?.mobile||0);
  $('analytics-desktop').textContent=String(s.devices?.desktop||0);
  $('analytics-tablet').textContent=String(s.devices?.tablet||0);
  fill('analytics-pages',s.topPages||[],'path');
  fill('analytics-referrers',s.topReferrers||[],'host');
  note.textContent='Pageviews in the last '+v.days+' days (UTC days), from the first-party beacon. Views, not unique visitors.';
  const av=$('analytics-availability');if(av)av.textContent='Live';
 }catch(e){note.textContent=e.status===401?'Sign in to view analytics.':'Analytics could not be loaded. Check the sign-in and retry.';}
}
async function enter(v){eraseSecrets();session=v;login.hidden=true;panel.hidden=false;logout.hidden=false;who(v);armExpiry(v.expiresIn??1800);if(v.canViewLeads===false){$('enquiries').replaceChildren(el('p','tbl-empty','This account cannot view enquiries.'));say('Enquiry access is not available for this account.');return;}await load();loadAnalytics();}
async function check(){
 const attempt=++authAttempt;clear();login.hidden=true;panel.hidden=true;logout.hidden=true;say('Checking sign-in…');
 try{const r=await fetch(sessionPath,{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(10000)});if(attempt!==authAttempt)return;if(r.status===401){if(transitionFlow){try{const lr=await fetch('/api/admin/session',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(10000)});if(attempt!==authAttempt)return;if(lr.ok){const lv=await lr.json();if(attempt!==authAttempt)return;if(lv&&lv.authenticated===true){await enter(lv);return;}}}catch{}}signedOut();return;}if(!r.ok)throw Error('Sign-in is temporarily unavailable.');const v=await r.json();if(attempt!==authAttempt)return;if(!v.authenticated){signedOut();return;}await enter(v);if(recoveredSignIn){say('You signed in with a one-time recovery code. That code cannot be used again. Your existing authenticator has not been reset.');recoveredSignIn=false;}}catch(e){if(attempt===authAttempt)signedOut(e.message);}
}
async function beginFactor(v,attempt){
 enrollmentRequired=v.enrollmentRequired===true;recoveryMode=false;$('admin-login').hidden=true;$('login-title').hidden=true;$('login-description').hidden=true;$('factor-panel').hidden=false;$('enrollment').hidden=true;setRecoveryMode(false);
 pendingTimer=setTimeout(()=>signedOut('Verification expired. Start sign-in again.'),Math.max(0,Math.min(300,Number(v.expiresIn)||0))*1000);
 if(enrollmentRequired){const setup=await post('/api/admin/auth/enroll',{},true);if(attempt!==authAttempt)return;if(typeof setup.setupKey!=='string'||!/^[A-Z2-7]{16,128}$/.test(setup.setupKey)||setup.algorithm!=='SHA1'||setup.digits!==6||setup.period!==30||setup.issuer!=='Salowtech')throw Error('Authenticator setup could not be verified. Start again.');$('setup-key').textContent=setup.setupKey;$('setup-account').textContent=setup.username||'Your admin account';$('enrollment').hidden=false;}
 $('use-recovery').hidden=enrollmentRequired;$('factor-title').focus();$('factor-code').focus();say(enrollmentRequired?'Add the setup key, then verify with your first code.':'Enter your authenticator code.');
}
function setRecoveryMode(enabled){recoveryMode=enabled;const field=$('factor-code');field.value='';field.inputMode=enabled?'text':'numeric';field.maxLength=enabled?46:6;field.pattern=enabled?'salow-[0-9a-f]{40}':'[0-9]{6}';field.classList.toggle('recovery-entry',enabled);field.autocapitalize='none';field.spellcheck=false;$('factor-code-label').textContent=enabled?'One-time recovery code':'Authenticator code';$('factor-title').textContent=enabled?'Recover your sign-in':'Verify your sign-in';$('factor-help').textContent=enabled?'Enter one unused recovery code you saved during setup.':'Enter the 6-digit code from your authenticator app.';$('use-recovery').textContent=enabled?'Use authenticator instead':'Use a recovery code instead';}
$('admin-login').addEventListener('submit',async event=>{
 event.preventDefault();const button=$('signin');if(button.disabled)return;const attempt=++authAttempt;button.disabled=true;button.textContent='Signing in…';say('');
 try{let turnstileToken;if(factorFlow)turnstileToken=await adminChallenge($('admin-login'));if(attempt!==authAttempt)return;const passwordValue=$('access-key').value;if(factorFlow&&!transitionFlow&&new TextEncoder().encode(passwordValue).length>72)throw Error('Password must be at most 72 UTF-8 bytes, not characters.');const payload=factorFlow?{username:$('username').value.trim(),password:passwordValue,turnstileToken}:{username:$('username').value.trim(),accessKey:passwordValue};const promise=post(factorFlow?'/api/admin/auth/login':'/api/admin/login',payload,true);$('access-key').value='';let v;try{v=await promise;}catch(e){if(transitionFlow&&e.status===401){try{const lv=await post('/api/admin/login',{username:$('username').value.trim(),accessKey:passwordValue},true);if(attempt!==authAttempt)return;if(lv&&lv.authenticated===true){await enter(lv);return;}}catch{}}throw e;}if(attempt!==authAttempt)return;
 if(factorFlow&&v.authenticated===false&&v.factorRequired===true)await beginFactor(v,attempt);else if(!factorFlow&&v.authenticated===true)await enter(v);else throw Error('Sign-in could not be verified. Start again.');
 }catch(e){if(attempt===authAttempt){eraseSecrets();$('factor-panel').hidden=true;$('admin-login').hidden=false;$('login-title').hidden=false;$('login-description').hidden=false;say(e.message||'Sign-in could not be completed.',true);}}finally{$('access-key').value='';button.disabled=false;button.textContent='Sign in';}
});
$('factor-form').addEventListener('submit',async event=>{
 event.preventDefault();const button=$('verify-factor');if(button.disabled)return;const attempt=authAttempt;button.disabled=true;say('Verifying…');
 try{const code=$('factor-code').value.trim();if(!(recoveryMode?/^salow-[0-9a-f]{40}$/:/^[0-9]{6}$/).test(code))throw Error('Check the code format and try again.');const promise=post('/api/admin/auth/verify',{code},true);$('factor-code').value='';const v=await promise;if(attempt!==authAttempt)return;if(v.authenticated!==true)throw Error('Verification was not accepted.');recoveredSignIn=v.usedRecoveryCode===true;eraseSecrets();if(Array.isArray(v.recoveryCodes)&&v.recoveryCodes.length){if(!enrollmentRequired||v.recoveryCodes.length!==10||!v.recoveryCodes.every(x=>typeof x==='string'&&/^salow-[0-9a-f]{40}$/.test(x)))throw Error('Recovery codes could not be displayed safely.');session=v;armExpiry(v.expiresIn??1800);$('factor-panel').hidden=true;$('recovery-codes-panel').hidden=false;for(const code of v.recoveryCodes)$('recovery-codes').append(el('li','',code));$('codes-title').focus();say('Save these codes before continuing.');}else await check();
 }catch(e){if(attempt===authAttempt)say(e.message,true);}finally{button.disabled=false;}
});
$('use-recovery').addEventListener('click',()=>{setRecoveryMode(!recoveryMode);$('factor-code').focus();});
$('factor-back').addEventListener('click',()=>{signedOut('Sign-in cancelled.');$('username').focus();});
$('copy-codes').addEventListener('click',async()=>{if($('recovery-codes-panel').hidden)return;try{await navigator.clipboard.writeText([...$('recovery-codes').children].map(x=>x.textContent).join('\n'));say('Codes copied. Store them privately and clear your clipboard when finished.');}catch{say('Clipboard unavailable. Select the codes to copy them, or write them down.',true);}});
$('codes-saved').addEventListener('change',()=>{$('codes-continue').disabled=!$('codes-saved').checked;});
$('codes-continue').addEventListener('click',async()=>{if(!$('codes-saved').checked)return;eraseSecrets();$('recovery-codes-panel').hidden=true;await check();});
logout.addEventListener('click',async()=>{logout.disabled=true;clear();eraseSecrets();panel.hidden=true;say('Signing out…');try{if(transitionFlow)await Promise.allSettled([post('/api/admin/auth/logout',{}),post('/api/admin/logout',{})]);else await post(logoutPath,{});signedOut('Signed out.');}catch{say('Sign-out could not be confirmed. Close this private browser window on a shared device.',true);}finally{logout.disabled=false;}});
$('refresh').addEventListener('click',()=>load());$('more').addEventListener('click',()=>load(true));$('search').addEventListener('input',render);$('followup-filter').addEventListener('change',render);$('analytics-days').addEventListener('change',loadAnalytics);

// Assistant (docs/ADMIN-AI-SCOPE.md): aggregate-only answers; a proposal is only
// ever prepared server-side and saved when the owner confirms the exact change.
let aiProposal=null,aiBusy=false;
function aiSay(text,who){const log=$('ai-log');const div=el('div','ai-msg '+who);div.textContent=text;log.append(div);log.scrollTop=log.scrollHeight;}
function aiShowProposal(p){
 aiProposal=p;const box=$('ai-proposal');
 if(!p){box.hidden=true;$('ai-proposal-text').textContent='';return;}
 $('ai-proposal-text').textContent=(p.action==='mark_contacted'?'Mark as contacted: ':'Mark as not reviewed: ')+p.label+' - only this enquiry changes, and it is logged.';
 box.hidden=false;
}
async function aiSend(message){
 if(aiBusy)return;aiBusy=true;$('ai-send').disabled=true;$('ai-note').textContent='';
 aiSay(message,'user');
 try{
  const v=await post('/api/admin/ai',{message});
  aiSay(v.answer||'No answer.','bot');
  aiShowProposal(v.proposal||null);
  if(v.canMutate===false)$('ai-note').textContent='This sign-in is read-only for assistant changes.';
 }catch(e){aiSay((e.status===404||e.status===503)&&/not enabled|Not found/.test(e.message||'')?'The assistant is not enabled yet.':(e.message||'The assistant could not answer.'),'bot');}
 finally{aiBusy=false;$('ai-send').disabled=false;}
}
$('ai-form').addEventListener('submit',event=>{event.preventDefault();const input=$('ai-input');const message=input.value.trim();if(!message)return;input.value='';aiSend(message);});
$('ai-cancel').addEventListener('click',()=>{aiShowProposal(null);aiSay('Change cancelled. Nothing was saved.','bot');});
$('ai-confirm').addEventListener('click',async()=>{
 if(!aiProposal||aiBusy)return;aiBusy=true;$('ai-confirm').disabled=true;
 try{
  const v=await post('/api/admin/ai/confirm',{proposalId:aiProposal.proposalId});
  aiSay('Saved: '+(aiProposal.action==='mark_contacted'?'marked contacted':'marked not reviewed')+' ('+aiProposal.label+').','bot');
  aiShowProposal(null);load();
 }catch(e){
  if(e.status===409){aiSay('That enquiry is already in that state. Nothing was changed.','bot');aiShowProposal(null);}
  else aiSay(e.message||'The change could not be saved.','bot');
 }finally{aiBusy=false;$('ai-confirm').disabled=false;}
});
window.addEventListener('pagehide',()=>{authAttempt++;clear();eraseSecrets();panel.hidden=true;});window.addEventListener('pageshow',event=>{if(event.persisted)check();});
$('toggle-key').addEventListener('click',()=>{const k=$('access-key'),b=$('toggle-key'),show=k.type==='password';k.type=show?'text':'password';b.textContent=show?'Hide':'Show';b.setAttribute('aria-pressed',String(show));b.setAttribute('aria-label',show?'Hide password':'Show password');});
if(factorFlow){$('access-key').minLength=12;$('access-key').maxLength=transitionFlow?128:72;$('access-key').placeholder=transitionFlow?'Password or owner access key':'Password';document.querySelector('label[for="access-key"]').textContent=transitionFlow?'Password or owner access key':'Password';$('toggle-key').setAttribute('aria-label','Show password');$('key-help').textContent=transitionFlow?'Use your own admin password. The existing owner access key still works during the changeover.':'Use your own admin password, not your email or hosting password. Authenticator verification follows.';}
check();
