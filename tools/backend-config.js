/** Server-only configuration. No live-project credentials or default admin passwords. */
const { timingSafeEqual } = require('node:crypto');
const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const SUPABASE_KEY = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
function verifyAdminAuth(req) {
  const expected = process.env.CRM_ADMIN_TOKEN || '';
  const auth = req.headers.authorization;
  const token = typeof auth === 'string' && auth.startsWith('Bearer ')
    ? auth.slice(7).trim() : req.headers['x-admin-token'];
  if (!expected || typeof token !== 'string') return false;
  const a = Buffer.from(expected), b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}
function supabaseHeaders(extra = {}) {
  return { apikey: SUPABASE_KEY, ...(SUPABASE_KEY.startsWith('eyJ') ? { Authorization: `Bearer ${SUPABASE_KEY}` } : {}), ...extra };
}
module.exports = { SUPABASE_URL, SUPABASE_KEY, verifyAdminAuth, supabaseHeaders };
