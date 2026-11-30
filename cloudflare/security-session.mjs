const COOKIE='__Host-salowtech_security';
const encoder=new TextEncoder();
function bytesToHex(a){return Array.from(a,x=>x.toString(16).padStart(2,'0')).join('');}
function base64url(a){return btoa(String.fromCharCode(...new Uint8Array(a))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');}
async function key(secret){if(typeof secret!=='string'||secret.length<32)throw new Error('unconfigured');return crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);}
async function signature(value,secret){return base64url(await crypto.subtle.sign('HMAC',await key(secret),encoder.encode(value)));}
export async function readSession(header,secret,now=Date.now()){
 try{
  const matches=String(header||'').split(';').map(s=>s.trim()).filter(s=>s.startsWith(COOKIE+'='));if(matches.length!==1)return null;
  const token=matches[0].slice(COOKIE.length+1);if(token.length>200)return null;
  const [issued,nonce,sig,extra]=token.split('.');if(extra||!/^\d{10,13}$/.test(issued)||!/^[a-f0-9]{32}$/.test(nonce||'')||!/^[A-Za-z0-9_-]{43}$/.test(sig||''))return null;
  const age=now-Number(issued);if(age < -30000||age>1800000)return null;
  const decoded=Uint8Array.from(atob(sig.replaceAll('-','+').replaceAll('_','/')+'='),c=>c.charCodeAt(0));
  if(!await crypto.subtle.verify('HMAC',await key(secret),decoded,encoder.encode(issued+'.'+nonce)))return null;
  return {nonce,token};
 }catch{return null;}
}
export async function issueSession(header,secret,now=Date.now()){
 const existing=await readSession(header,secret,now);if(existing)return {nonce:existing.nonce,cookie:null};
 const nonce=bytesToHex(crypto.getRandomValues(new Uint8Array(16))),payload=now+'.'+nonce;
 return {nonce,cookie:COOKIE+'='+payload+'.'+await signature(payload,secret)+'; Path=/; Max-Age=1800; Secure; HttpOnly; SameSite=Strict'};
}
export async function validCsrf(request,env){
 const session=await readSession(request.headers.get('cookie'),env.SESSION_SIGNING_SECRET),given=request.headers.get('x-csrf-token')||'';
 if(!session||!/^[a-f0-9]{32}$/.test(given))return false;
 const k=await key(env.SESSION_SIGNING_SECRET),sig=await crypto.subtle.sign('HMAC',k,encoder.encode(session.nonce));
 return crypto.subtle.verify('HMAC',k,sig,encoder.encode(given));
}
