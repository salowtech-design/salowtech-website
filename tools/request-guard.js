/** Shared request boundary for browser-facing APIs. Not a substitute for edge limits. */
function allowedOrigins(env=process.env) {
  return (env.LEAD_ALLOWED_ORIGINS || 'https://salowtech.com,https://www.salowtech.com').split(',').map(x=>x.trim()).filter(Boolean);
}
function requestError(req, {maxBytes=32768, requireOrigin=true}={}) {
  const origin=req.headers.origin;
  if(requireOrigin && !allowedOrigins().includes(origin)) return {status:403,error:'Origin not allowed'};
  if(String(req.headers['content-type']||'').toLowerCase().split(';')[0].trim()!=='application/json') return {status:415,error:'JSON content type required'};
  const length=Number(req.headers['content-length']||0);
  if(!Number.isFinite(length)||length<0||length>maxBytes)return {status:413,error:'Request too large'};
  try { if(Buffer.byteLength(typeof req.body==='string'?req.body:JSON.stringify(req.body||{}))>maxBytes)return {status:413,error:'Request too large'}; } catch {return {status:400,error:'Invalid payload'};}
  return null;
}
function clientIp(req) {
  // Vercel owns this header; untrusted arbitrary X-Forwarded-For is never an identity.
  if(process.env.VERCEL==='1') return String(req.headers['x-vercel-forwarded-for']||'unknown').split(',')[0].trim().slice(0,64);
  return String(req.socket?.remoteAddress||'unknown').slice(0,64);
}
module.exports={allowedOrigins,requestError,clientIp};
