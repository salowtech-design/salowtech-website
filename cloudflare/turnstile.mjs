const list=x=>String(x||'').split(',').map(s=>s.trim()).filter(Boolean);
export async function verifyTurnstile(token,hostname,nonce,env,fetcher=fetch,action='submit_lead'){
 if(!env.TURNSTILE_SECRET_KEY||!list(env.TURNSTILE_ALLOWED_HOSTNAMES).includes(hostname)||typeof token!=='string'||!token||token.length>2048)return false;
 try{
  const r=await fetcher('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({secret:env.TURNSTILE_SECRET_KEY,response:token}),signal:AbortSignal.timeout(8000)});if(!r.ok)return false;
  const j=await r.json(),age=Date.now()-Date.parse(j.challenge_ts);
  return j.success===true&&j.hostname===hostname&&j.action===action&&j.cdata===nonce&&nonce.length===32&&Number.isFinite(age)&&age>=-30000&&age<=300000;
 }catch{return false;}
}
