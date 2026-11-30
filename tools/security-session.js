const {createHmac, randomBytes, timingSafeEqual} = require('node:crypto');
const COOKIE = '__Host-salowtech_security';
const MAX_AGE = 1800;
function sign(value) {
  const secret = process.env.SESSION_SIGNING_SECRET || '';
  if (secret.length < 32) throw new Error('Security session is not configured');
  return createHmac('sha256', secret).update(value).digest('base64url');
}
function readSession(cookieHeader = '', now = Date.now()) {
  try {
    const cookies = String(cookieHeader).split(';').map(x => x.trim());
    const matches = cookies.filter(x => x.startsWith(COOKIE + '='));
    if (matches.length !== 1) return null;
    const token = matches[0].slice(COOKIE.length + 1);
    if (token.length > 200) return null;
    const [issued, nonce, signature, extra] = token.split('.');
    if (extra || !/^\d{10,13}$/.test(issued) || !/^[a-f0-9]{32}$/.test(nonce || '') || !/^[A-Za-z0-9_-]{43}$/.test(signature || '')) return null;
    const age = now - Number(issued);
    if (age < -30000 || age > MAX_AGE * 1000) return null;
    const a = Buffer.from(signature), b = Buffer.from(sign(issued + '.' + nonce));
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
    return {nonce, issued: Number(issued), token};
  } catch { return null; }
}
function issueSession(cookieHeader = '', now = Date.now()) {
  const existing = readSession(cookieHeader, now);
  if (existing) return {nonce:existing.nonce, cookie:null};
  const nonce = randomBytes(16).toString('hex');
  const payload = now + '.' + nonce;
  return {nonce, cookie: COOKIE + '=' + payload + '.' + sign(payload) + '; Path=/; Max-Age=' + MAX_AGE + '; Secure; HttpOnly; SameSite=Strict'};
}
module.exports = {COOKIE, MAX_AGE, readSession, issueSession};
