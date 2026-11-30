import test from 'node:test';
import assert from 'node:assert/strict';
import { handle, issueSession } from '../cloudflare/worker.mjs';
import { handleAdmin } from '../cloudflare/admin.mjs';

const origin = 'https://test.salowtech.invalid';
const base = {
  SESSION_SIGNING_SECRET: 'test-only-session-signing-secret-1234567890',
  LEAD_ALLOWED_ORIGINS: origin,
  ALLOWED_HOSTNAMES: 'test.salowtech.invalid',
  TURNSTILE_ALLOWED_HOSTNAMES: 'test.salowtech.invalid',
  TURNSTILE_SECRET_KEY: 'test-only',
  SUPABASE_URL: 'https://anxehjlbdpzxthpmacjt.supabase.co',
  SUPABASE_SECRET_KEY: 'sb_secret_test_only_broad',
  SUPABASE_ANON_KEY: 'test-only-publishable-key-1234567890',
  SUPABASE_APP_KEY: 'test-only-least-privilege-app-key-1234567890',
  ADMIN_ACCESS_KEY: 'test-only-admin-access-key-12345678901234567890',
  AUTH_RUNTIME_KEY: 'test-only-runtime-' + 'X'.repeat(48),
  AUTH_SEED_WRAP_KEY: 'test-only-seed-wrap-' + 'Y'.repeat(44),
  ADMIN_LIMITER: { limit: async () => ({ success: true }) },
  CHAT_LIMITER: { limit: async () => ({ success: true }) },
  FORM_LIMITER: { limit: async () => ({ success: true }) },
};
const factorsEnv = { ...base, AUTH_V2_ENABLED: 'true' };
const identityCookies = '__Host-salowtech_identity=' + 'a'.repeat(64) + '; __Host-salowtech_admin_device=' + 'b'.repeat(64);
const profile = { ok: true, username: 'test_owner', displayName: 'Test Owner', role: 'owner', avatarKey: 1, canViewLeads: true, canUpdateContacted: true, expiresIn: 1700 };

const get = (path, cookie = '') => new Request(origin + path, { method: 'GET', headers: { 'sec-fetch-site': 'same-origin', 'cf-connecting-ip': '192.0.2.1', cookie } });
const post = (path, body = {}) => new Request(origin + path, { method: 'POST', headers: { 'content-type': 'application/json', origin, 'sec-fetch-site': 'same-origin', 'cf-connecting-ip': '192.0.2.1' }, body: JSON.stringify(body) });

function leadsFetcher(calls) {
  return async (url, init = {}) => {
    calls.push({ url, apikey: init.headers?.apikey });
    if (url.includes('/rpc/salowtech_auth_session')) return Response.json(profile);
    if (url.includes('/rest/v1/leads')) return Response.json([]);
    return Response.json({ ok: false }, { status: 404 });
  };
}

test('factors routes are closed while the flag is off', async () => {
  const r = await handle(post('/api/admin/auth/login', { username: 'x', password: 'y', turnstileToken: 'z' }), base);
  assert.equal(r.status, 404);
});

test('factors mode closes the legacy shared-key endpoints only after retirement', async () => {
  const retired = { ...factorsEnv, AUTH_LEGACY_RETIRED: 'true' };
  for (const req of [post('/api/admin/login', { username: 'ayush', accessKey: 'x'.repeat(64) }), get('/api/admin/session'), post('/api/admin/logout', {})]) {
    assert.equal((await handleAdmin(req, retired)).status, 404);
  }
});

test('transition state keeps legacy owner access open while factors is live', async () => {
  // Flag on, not retired: legacy login/session/logout still behave exactly as legacy.
  // The 403 here is the legacy CSRF gate firing, which proves the request reached the legacy branch (not 404).
  const wrongKey = await handleAdmin(post('/api/admin/login', { username: 'ayush', accessKey: 'x'.repeat(64) }), factorsEnv);
  assert.equal(wrongKey.status, 403);
  const noCookie = await handleAdmin(get('/api/admin/session'), factorsEnv);
  assert.equal(noCookie.status, 401);
  const j = await noCookie.json();
  assert.equal(j.authenticated, false);
});

test('transition state still routes enquiry reads through the identity session', async () => {
  assert.equal((await handleAdmin(get('/api/admin/leads'), factorsEnv)).status, 401);
  const calls = [];
  const r = await handleAdmin(get('/api/admin/leads', identityCookies), factorsEnv, leadsFetcher(calls));
  assert.equal(r.status, 200);
  const db = calls.find(c => c.url.includes('/rest/v1/leads'));
  assert.equal(db.apikey, base.SUPABASE_APP_KEY);
});

async function legacyCookie(env) {
  const csrf = await issueSession('', env.SESSION_SIGNING_SECRET);
  const login = new Request(origin + '/api/admin/login', { method: 'POST', headers: { origin, 'content-type': 'application/json', 'sec-fetch-site': 'same-origin', 'cf-connecting-ip': '192.0.2.1', cookie: csrf.cookie, 'x-csrf-token': csrf.nonce }, body: JSON.stringify({ username: 'ayush', accessKey: env.ADMIN_ACCESS_KEY }) });
  const r = await handleAdmin(login, env);
  assert.equal(r.status, 200);
  return r.headers.get('set-cookie');
}

test('transition state preserves owner enquiry access through the existing legacy session, least-privilege key only', async () => {
  const cookie = await legacyCookie(factorsEnv);
  const calls = [];
  const r = await handleAdmin(get('/api/admin/leads', cookie), factorsEnv, leadsFetcher(calls));
  assert.equal(r.status, 200);
  const db = calls.find(c => c.url.includes('/rest/v1/leads'));
  assert.equal(db.apikey, base.SUPABASE_APP_KEY);
  // No identity cookie was presented: the read must not have gone through the identity backend,
  // and the broad key must never appear in the factors path.
  assert(!calls.some(c => c.url.includes('/rpc/salowtech_auth_session')));
  assert(!JSON.stringify(calls).includes(base.SUPABASE_SECRET_KEY));
});

test('retirement closes the legacy-session enquiry fallback', async () => {
  const cookie = await legacyCookie(factorsEnv);
  const retired = { ...factorsEnv, AUTH_LEGACY_RETIRED: 'true' };
  const calls = [];
  const r = await handleAdmin(get('/api/admin/leads', cookie), retired, leadsFetcher(calls));
  assert.equal(r.status, 401);
  assert(!calls.some(c => c.url.includes('/rest/v1/leads')));
});

test('factors mode enquiry read does not require the legacy access key after retirement', async () => {
  const env = { ...factorsEnv, AUTH_LEGACY_RETIRED: 'true' };
  delete env.ADMIN_ACCESS_KEY;
  const calls = [];
  const r = await handleAdmin(get('/api/admin/leads', identityCookies), env, leadsFetcher(calls));
  assert.equal(r.status, 200);
  const db = calls.find(c => c.url.includes('/rest/v1/leads'));
  assert.equal(db.apikey, base.SUPABASE_APP_KEY);
});

function crmFetcher(calls, opts = {}) {
  return async (url, init = {}) => {
    calls.push({ url, method: init.method || 'GET', apikey: init.headers?.apikey, prefer: init.headers?.Prefer, body: init.body });
    if (url.includes('/rpc/salowtech_auth_session')) return Response.json(opts.profile || profile);
    if (url.includes('/rest/v1/leads')) {
      if (init.method === 'PATCH') {
        if (opts.failPatch) return Response.json({ message: 'raised' }, { status: 400 });
        const b = JSON.parse(init.body);
        return Response.json([{ id: 'LEAD-1', contacted: b.contacted, contacted_at: b.contacted_at, contacted_by: b.contacted_by }]);
      }
      return Response.json([]);
    }
    return Response.json({ ok: false }, { status: 404 });
  };
}

async function patchReq(body, { cookie = identityCookies, csrf = true, hdrs = {} } = {}) {
  const cs = await issueSession('', base.SESSION_SIGNING_SECRET);
  return new Request(origin + '/api/admin/leads/contacted', { method: 'PATCH', headers: { origin, 'content-type': 'application/json', 'sec-fetch-site': 'same-origin', 'cf-connecting-ip': '192.0.2.1', cookie: csrf ? cs.cookie + '; ' + cookie : cookie, ...(csrf ? { 'x-csrf-token': cs.nonce } : {}), ...hdrs }, body: JSON.stringify(body) });
}

test('factors mode CRM contact-status write requires owner identity, CSRF and a valid target', async () => {
  const calls = [];
  // no session
  assert.equal((await handleAdmin(await patchReq({ id: 'LEAD-1', contacted: true }, { cookie: '' }), factorsEnv, crmFetcher(calls))).status, 401);
  // viewer session cannot write
  const viewer = { ...profile, role: 'viewer', canUpdateContacted: false };
  assert.equal((await handleAdmin(await patchReq({ id: 'LEAD-1', contacted: true }), factorsEnv, crmFetcher(calls, { profile: viewer }))).status, 403);
  // missing CSRF
  assert.equal((await handleAdmin(await patchReq({ id: 'LEAD-1', contacted: true }, { csrf: false }), factorsEnv, crmFetcher(calls))).status, 403);
  // invalid id and invalid status
  assert.equal((await handleAdmin(await patchReq({ id: 'DROP TABLE', contacted: true }), factorsEnv, crmFetcher(calls))).status, 400);
  assert.equal((await handleAdmin(await patchReq({ id: 'LEAD-1', contacted: 'yes' }), factorsEnv, crmFetcher(calls))).status, 400);
  // storage failure stays generic
  assert.equal((await handleAdmin(await patchReq({ id: 'LEAD-1', contacted: true }), factorsEnv, crmFetcher(calls, { failPatch: true }))).status, 503);
  // only the storage-failure case may reach storage; every earlier rejection happens first
  assert.equal(calls.filter(c => c.method === 'PATCH').length, 1);
});

test('factors mode CRM contact-status write uses the app role with a restricted confirmed update', async () => {
  const calls = [];
  const r = await handleAdmin(await patchReq({ id: 'LEAD-1', contacted: true }), factorsEnv, crmFetcher(calls));
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(j.lead.id, 'LEAD-1');
  assert.equal(j.lead.contacted, true);
  assert.equal(j.lead.contactedBy, 'test_owner');
  assert.equal(typeof j.lead.contactedAt, 'string');
  const db = calls.find(c => c.method === 'PATCH');
  assert(db.url.includes('/rest/v1/leads') && db.url.includes('id=eq.LEAD-1'));
  assert.equal(db.apikey, base.SUPABASE_APP_KEY);
  assert.equal(db.prefer, 'return=representation');
  const sent = JSON.parse(db.body);
  assert.deepEqual(Object.keys(sent).sort(), ['contacted', 'contacted_at', 'contacted_by']);
  assert(!JSON.stringify(calls).includes(base.SUPABASE_SECRET_KEY));
});

test('legacy mode has no CRM contact-status endpoint', async () => {
  assert.equal((await handleAdmin(await patchReq({ id: 'LEAD-1', contacted: true }), base, crmFetcher([]))).status, 404);
});

function setupFetcher(calls, opts = {}) {
  return async (url, init = {}) => {
    calls.push({ url, body: init.body });
    if (url.includes('siteverify')) return Response.json({ success: true, hostname: 'test.salowtech.invalid', action: 'admin_setup', cdata: opts.nonce, challenge_ts: new Date().toISOString() });
    if (url.includes('/rpc/salowtech_auth_setup')) return Response.json(opts.rpc ?? { ok: true });
    return Response.json({ ok: false }, { status: 404 });
  };
}

async function setupReq(body, nonce) {
  const cs = await issueSession('', base.SESSION_SIGNING_SECRET);
  const req = new Request(origin + '/api/admin/auth/setup', { method: 'POST', headers: { origin, 'content-type': 'application/json', 'sec-fetch-site': 'same-origin', 'cf-connecting-ip': '192.0.2.1', cookie: cs.cookie, 'x-csrf-token': nonce || cs.nonce }, body: JSON.stringify(body) });
  return { req, nonce: cs.nonce };
}

test('factors mode setup route sets a password only through a verified tokened request', async () => {
  const { req, nonce } = await setupReq({ token: 'a'.repeat(64), password: 'Correct Horse Battery 9', turnstileToken: 'fixture' });
  const calls = [];
  const r = await handle(req, factorsEnv, setupFetcher(calls, { nonce }));
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ok: true });
  const rpc = calls.find(c => c.url.includes('/rpc/salowtech_auth_setup'));
  assert.deepEqual(JSON.parse(rpc.body), { p_token: 'a'.repeat(64), p_password: 'Correct Horse Battery 9' });
});

test('factors mode setup route maps policy rejections and invalid links without leaking state', async () => {
  const { req: policy, nonce } = await setupReq({ token: 'a'.repeat(64), password: 'Correct Horse Battery 9', turnstileToken: 'fixture' });
  const r1 = await handle(policy, factorsEnv, setupFetcher([], { nonce, rpc: { ok: false, reason: 'password_policy' } }));
  assert.equal(r1.status, 400);
  assert.match((await r1.json()).error, /policy/i);
  const { req: used, nonce: n2 } = await setupReq({ token: 'b'.repeat(64), password: 'Correct Horse Battery 9', turnstileToken: 'fixture' });
  const r2 = await handle(used, factorsEnv, setupFetcher([], { nonce: n2, rpc: { ok: false } }));
  assert.equal(r2.status, 401);
  assert.doesNotMatch((await r2.json()).error, /password/i);
});

test('factors mode setup route validates fields before any storage call', async () => {
  const calls = [];
  const { req: badToken, nonce } = await setupReq({ token: 'not-hex', password: 'Correct Horse Battery 9', turnstileToken: 'fixture' });
  assert.equal((await handle(badToken, factorsEnv, setupFetcher(calls, { nonce }))).status, 400);
  const { req: shortPw, nonce: n2 } = await setupReq({ token: 'a'.repeat(64), password: 'short', turnstileToken: 'fixture' });
  assert.equal((await handle(shortPw, factorsEnv, setupFetcher(calls, { nonce: n2 }))).status, 400);
  const { req: extra, nonce: n3 } = await setupReq({ token: 'a'.repeat(64), password: 'Correct Horse Battery 9', turnstileToken: 'fixture', evil: true });
  assert.equal((await handle(extra, factorsEnv, setupFetcher(calls, { nonce: n3 }))).status, 400);
  assert(!calls.some(c => c.url.includes('/rpc/salowtech_auth_setup')));
});

test('factors mode setup route is closed while the flag is off', async () => {
  const { req, nonce } = await setupReq({ token: 'a'.repeat(64), password: 'Correct Horse Battery 9', turnstileToken: 'fixture' });
  assert.equal((await handle(req, base, setupFetcher([], { nonce }))).status, 404);
});

test('factors mode rejects enquiry reads without an identity session', async () => {
  assert.equal((await handleAdmin(get('/api/admin/leads'), factorsEnv)).status, 401);
  assert.equal((await handleAdmin(get('/api/admin/leads', '__Host-salowtech_identity=' + 'a'.repeat(64)), factorsEnv)).status, 401);
});

test('factors mode enquiry read uses the identity session and the least-privilege key only', async () => {
  const calls = [];
  const r = await handleAdmin(get('/api/admin/leads', identityCookies), factorsEnv, leadsFetcher(calls));
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.deepEqual(j, { leads: [], nextCursor: null });
  const db = calls.find(c => c.url.includes('/rest/v1/leads'));
  assert.equal(db.apikey, base.SUPABASE_APP_KEY);
  assert(!JSON.stringify(calls).includes(base.SUPABASE_SECRET_KEY));
});

test('factors mode fails closed when the least-privilege key is missing', async () => {
  const env = { ...factorsEnv, SUPABASE_APP_KEY: '' };
  const r = await handleAdmin(get('/api/admin/leads', identityCookies), env, leadsFetcher([]));
  assert.equal(r.status, 503);
});

test('factors mode fails closed when the identity backend is malformed', async () => {
  const fetcher = async (url) => url.includes('/rpc/salowtech_auth_session') ? Response.json({ ok: true, role: 'owner' }) : Response.json([]);
  const r = await handleAdmin(get('/api/admin/leads', identityCookies), factorsEnv, fetcher);
  assert.equal(r.status, 503);
});

test('factors mode rejects non-GET enquiry calls and cross-site metadata', async () => {
  assert.equal((await handleAdmin(post('/api/admin/leads', {}), factorsEnv)).status, 405);
  const cross = new Request(origin + '/api/admin/leads', { method: 'GET', headers: { 'sec-fetch-site': 'cross-site', cookie: identityCookies } });
  assert.equal((await handleAdmin(cross, factorsEnv)).status, 403);
});

test('legacy mode enquiry read still uses the existing broad key path unchanged', async () => {
  const calls = [];
  // No valid legacy admin cookie here: must 401 before any storage call.
  const r = await handleAdmin(get('/api/admin/leads'), base, leadsFetcher(calls));
  assert.equal(r.status, 401);
  assert.equal(calls.length, 0);
});
