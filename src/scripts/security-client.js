// Security-session bootstrap is a same-origin GET with no customer data.
(function(){
 let pending=null;
 window.salowtechApiFetch=async function(input,options={}){
  const url=new URL(input,window.location.href);
  if(url.origin!==window.location.origin||!url.pathname.startsWith('/api/'))throw Error('Invalid API destination');
  if(!pending)pending=fetch('/api/security-session',{method:'GET',credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(10000)}).then(async r=>{const j=await r.json();if(!r.ok||!/^[a-f0-9]{32}$/.test(j.nonce||''))throw Error('Security session unavailable');return j.nonce;}).finally(()=>{pending=null;});
  const nonce=await pending,headers=new Headers(options.headers);headers.set('X-CSRF-Token',nonce);
  return fetch(url.pathname+url.search,{...options,headers,credentials:'same-origin',cache:'no-store'});
 };
})();
