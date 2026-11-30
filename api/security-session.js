import session from '../tools/security-session.js';
import guard from '../tools/request-guard.js';
const {issueSession} = session;
const {requestError} = guard;
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method !== 'POST') return res.status(405).json({error:'Method not allowed'});
  const rejected = requestError(req, {maxBytes:1024});
  if (rejected) return res.status(rejected.status).json({error:rejected.error});
  try {
    const session = issueSession(req.headers.cookie);
    if (session.cookie) res.setHeader('Set-Cookie', session.cookie);
    return res.status(200).json({nonce:session.nonce});
  } catch { return res.status(503).json({error:'Security check unavailable. Please contact us directly.'}); }
}
