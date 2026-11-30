const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
async function verifyTurnstile(token, expectedHostname, expectedNonce) {
  const secret = process.env.TURNSTILE_SECRET_KEY || '';
  const allowed = (process.env.TURNSTILE_ALLOWED_HOSTNAMES || 'salowtech.com,www.salowtech.com').split(',').map(x => x.trim()).filter(Boolean);
  if (!secret || !allowed.includes(expectedHostname)) return false;
  if (typeof token !== 'string' || !token || token.length > 2048) return false;
  try {
    const response = await fetch(VERIFY_URL, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret, response: token }), signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) return false;
    const result = await response.json();
    const age = Date.now() - Date.parse(result.challenge_ts);
    return result.success === true && result.hostname === expectedHostname &&
      result.action === 'submit_lead' && typeof expectedNonce === 'string' && expectedNonce.length === 32 && result.cdata === expectedNonce && Number.isFinite(age) && age >= -30000 && age <= 300000;
  } catch { return false; }
}
module.exports = { verifyTurnstile };
