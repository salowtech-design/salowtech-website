import test from 'node:test';
import assert from 'node:assert/strict';
import {handle} from '../cloudflare/worker.mjs';
import {handleAdmin} from '../cloudflare/admin.mjs';

const origin = 'https://test.salowtech.invalid';
const secret = 'test-only-session-signing-secret-1234567890';
const APP_KEY = 'sb_app_least_privilege_test_only';
const env = {
  SESSION_SIGNING_SECRET: secret,
  LEAD_ALLOWED_ORIGINS: origin,
  ALLOWED_HOSTNAMES: 'test.salowtech.invalid',
  SUPABASE_URL: 'https://database.invalid',
  SUPABASE_APP_KEY: APP_KEY,
  ADMIN_ACCESS_KEY: 'test-only-legacy-admin-key-' + 'k'.repeat(40),
  FORM_LIMITER: { limit: async () => ({ success: true }) },
  CHAT_LIMITER: { limit: async () => ({ success: true }) },
  ADMIN_LIMITER: { limit: async () => ({ success: true }) },
};
const beaconReq = (body, extra = {}) => new Request(origin + '/api/analytics/beacon', {
  method: 'POST',
  headers: { origin, 'content-type': 'application/json', 'cf-connecting-ip': '192.0.2.1', 'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) AppleWebKit Mobile Safari', ...extra },
  body: JSON.stringify(body),
});

test('beacon records a validated pageview through the app role RPC with no cookies or CSRF', async () => {
  let call = null;
  const r = await handle(beaconReq({ path: '/services/ai-ml-solutions/', referrer: 'https://www.google.com/search?q=private+query' }), env, async (url, opt) => { call = { url, opt }; return new Response('null', { status: 200 }); });
  assert.equal(r.status, 204);
  assert.equal(r.headers.get('set-cookie'), null);
  assert.ok(call.url.endsWith('/rest/v1/rpc/salowtech_analytics_record'));
  assert.equal(call.opt.headers.apikey, APP_KEY);
  const payload = JSON.parse(call.opt.body);
  assert.deepEqual(payload, { p_path: '/services/ai-ml-solutions/', p_referrer_host: 'www.google.com', p_device_class: 'mobile', p_country: null });
});

test('beacon rejects bad shapes and foreign origins before any storage call', async () => {
  let calls = 0;
  const fetcher = async () => { calls++; return new Response('null'); };
  assert.equal((await handle(beaconReq({ path: 'https://evil.invalid' }), env, fetcher)).status, 400);
  assert.equal((await handle(beaconReq({ path: '/ok', extra: 1 }), env, fetcher)).status, 400);
  assert.equal((await handle(beaconReq({ path: '/a/../b' }), env, fetcher)).status, 400);
  assert.equal((await handle(beaconReq({ path: '/ok' }, { origin: 'https://other.invalid' }), env, fetcher)).status, 403);
  assert.equal(calls, 0);
});

test('beacon silently ignores bots and never fails the page on storage errors', async () => {
  let calls = 0;
  const fetcher = async () => { calls++; throw new Error('storage down'); };
  const bot = await handle(beaconReq({ path: '/', referrer: '' }, { 'user-agent': 'Mozilla/5.0 (compatible; Googlebot/2.1)' }), env, fetcher);
  assert.equal(bot.status, 204);
  assert.equal(calls, 0);
  const down = await handle(beaconReq({ path: '/' }), env, fetcher);
  assert.equal(down.status, 204);
  assert.equal(calls, 1); // attempted, failure swallowed
});

test('beacon derives device class server-side and drops malformed referrers', async () => {
  const seen = [];
  const fetcher = async (url, opt) => { seen.push(JSON.parse(opt.body)); return new Response('null'); };
  await handle(beaconReq({ path: '/', referrer: 'not a url' }, { 'user-agent': 'Mozilla/5.0 (iPad; CPU OS 17_0)' }), env, fetcher);
  await handle(beaconReq({ path: '/', referrer: '' }, { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) Firefox' }), env, fetcher);
  assert.equal(seen[0].p_device_class, 'tablet');
  assert.equal(seen[0].p_referrer_host, null);
  assert.equal(seen[1].p_device_class, 'desktop');
});

async function legacyCookie(env) {
  // Sign in through the real legacy login to obtain a genuine session cookie.
  const { issueSession } = await import('../cloudflare/security-session.mjs');
  const csrf = await issueSession('', secret);
  const nonce = csrf.nonce;
  const r = await handle(new Request(origin + '/api/admin/login', {
    method: 'POST',
    headers: { origin, 'content-type': 'application/json', 'cf-connecting-ip': '192.0.2.1', cookie: csrf.cookie, 'x-csrf-token': nonce },
    body: JSON.stringify({ username: 'ayush', accessKey: env.ADMIN_ACCESS_KEY }),
  }), env, async () => { throw new Error('unexpected'); });
  assert.equal(r.status, 200);
  return r.headers.get('set-cookie').split(';')[0];
}

test('admin analytics read is session-gated and proxies the app-role summary RPC', async () => {
  const cookie = await legacyCookie(env);
  let call = null;
  const summary = { days: 30, totalViews: 42, daily: [{ day: '2026-11-22', views: 42 }], topPages: [{ path: '/', views: 40 }], topReferrers: [{ host: '(direct)', views: 30 }], devices: { mobile: 40, desktop: 2 } };
  const r = await handle(new Request(origin + '/api/admin/analytics?days=7', { headers: { origin, cookie } }), env, async (url, opt) => { call = { url, opt }; return Response.json(summary); });
  assert.equal(r.status, 200);
  const body = await r.json();
  assert.equal(body.days, 7);
  assert.equal(body.summary.totalViews, 42);
  assert.ok(call.url.endsWith('/rest/v1/rpc/salowtech_analytics_summary'));
  assert.equal(JSON.parse(call.opt.body).p_days, 7);
  assert.equal(call.opt.headers.apikey, APP_KEY);
});

test('admin analytics read denies without a session and validates the RPC shape', async () => {
  let calls = 0;
  const fetcher = async () => { calls++; return Response.json({ nope: true }); };
  assert.equal((await handle(new Request(origin + '/api/admin/analytics', { headers: { origin } }), env, fetcher)).status, 401);
  assert.equal(calls, 0);
  const cookie = await legacyCookie(env);
  const bad = await handle(new Request(origin + '/api/admin/analytics', { headers: { origin, cookie } }), env, fetcher);
  assert.equal(bad.status, 503);
  const down = await handle(new Request(origin + '/api/admin/analytics', { headers: { origin, cookie } }), env, async () => new Response('x', { status: 500 }));
  assert.equal(down.status, 503);
});

test('scheduled retention prune calls the prune RPC with the app key and a 90-day floor', async () => {
  let call = null;
  const { scheduledPrune } = await import('../cloudflare/worker.mjs');
  const out = await scheduledPrune(env, async (url, opt) => { call = { url, opt }; return Response.json(3); });
  assert.equal(out.ok, true);
  assert.equal(out.removed, 3);
  assert.ok(call.url.endsWith('/rest/v1/rpc/salowtech_analytics_prune'));
  assert.deepEqual(JSON.parse(call.opt.body), { p_keep_days: 90 });
  assert.equal(call.opt.headers.apikey, APP_KEY);
});

test('scheduled retention prune never throws: provider down or key missing yields a quiet failure', async () => {
  const { scheduledPrune } = await import('../cloudflare/worker.mjs');
  assert.deepEqual(await scheduledPrune(env, async () => { throw new Error('down'); }), { ok: false, removed: 0 });
  assert.deepEqual(await scheduledPrune(env, async () => new Response('x', { status: 500 })), { ok: false, removed: 0 });
  assert.deepEqual(await scheduledPrune({ ...env, SUPABASE_APP_KEY: 'short' }, async () => { throw new Error('must not be called'); }), { ok: false, removed: 0 });
});
