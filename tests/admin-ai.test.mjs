import test from 'node:test';
import assert from 'node:assert/strict';
import { issueSession } from '../cloudflare/worker.mjs';
import { handleAdmin } from '../cloudflare/admin.mjs';

const origin = 'https://test.salowtech.invalid';
const base = {
  SESSION_SIGNING_SECRET: 'test-only-session-signing-secret-1234567890',
  LEAD_ALLOWED_ORIGINS: origin,
  ALLOWED_HOSTNAMES: 'test.salowtech.invalid',
  SUPABASE_URL: 'https://anxehjlbdpzxthpmacjt.supabase.co',
  SUPABASE_ANON_KEY: 'test-only-publishable-key-1234567890',
  SUPABASE_APP_KEY: 'test-only-least-privilege-app-key-1234567890',
  ADMIN_ACCESS_KEY: 'test-only-admin-access-key-12345678901234567890',
  AUTH_RUNTIME_KEY: 'test-only-runtime-' + 'X'.repeat(48),
  AUTH_SEED_WRAP_KEY: 'test-only-seed-wrap-' + 'Y'.repeat(44),
  GROQ_API_KEY: 'gsk_test_only_fixture_key',
  ADMIN_LIMITER: { limit: async () => ({ success: true }) },
  CHAT_LIMITER: { limit: async () => ({ success: true }) },
  FORM_LIMITER: { limit: async () => ({ success: true }) },
  AUTH_V2_ENABLED: 'true',
  ADMIN_AI_ENABLED: 'true',
};
const identityCookies = '__Host-salowtech_identity=' + 'a'.repeat(64) + '; __Host-salowtech_admin_device=' + 'b'.repeat(64);
const owner = { ok: true, username: 'test_owner', displayName: 'Test Owner', role: 'owner', avatarKey: 1, canViewLeads: true, canUpdateContacted: true, expiresIn: 1700 };
const viewer = { ...owner, username: 'test_viewer', role: 'viewer', canUpdateContacted: false };

// Fixture rows carry PII on purpose: the assertions prove it never reaches the
// provider request even though the store returns it.
const leadRows = [
  { id: 'LEAD-1', created_at: '2026-11-22T10:00:00Z', service: 'AI Chatbots', status: 'new', contacted: false, name: 'Real Person One', email: 'person.one@example.com', phone: '+919111111111', message: 'private words one' },
  { id: 'LEAD-2', created_at: '2026-11-21T10:00:00Z', service: 'Custom websites', status: 'new', contacted: true, name: 'Real Person Two', email: 'person.two@example.com', phone: '+919222222222', message: 'private words two' },
];

function aiFetcher(calls, opts = {}) {
  const store = opts.store || new Map();
  return async (url, init = {}) => {
    const rec = { url, method: init.method || 'GET', apikey: init.headers?.apikey, body: init.body };
    calls.push(rec);
    if (url.includes('/rpc/salowtech_auth_session')) return Response.json(opts.profile === null ? { ok: false } : (opts.profile || owner));
    if (url.includes('/rpc/salowtech_admin_ai_propose')) {
      const b = JSON.parse(init.body);
      store.set(b.p_hash, { action: b.p_action, lead_id: b.p_lead_id, username: b.p_username, used: false });
      return Response.json(null);
    }
    if (url.includes('/rpc/salowtech_admin_ai_consume')) {
      const b = JSON.parse(init.body);
      const p = store.get(b.p_hash);
      if (!p || p.used || p.username !== b.p_username) return Response.json([]);
      p.used = true;
      return Response.json([{ action: p.action, lead_id: p.lead_id }]);
    }
    if (url.includes('/rpc/salowtech_admin_ai_complete')) return Response.json(null);
    if (url.includes('/rpc/salowtech_analytics_summary')) return Response.json({ days: 30, totalViews: 12, daily: [], topPages: [], topReferrers: [], devices: { desktop: 12 } });
    if (url.includes('/rest/v1/leads')) {
      if (init.method === 'PATCH') {
        const b = JSON.parse(init.body);
        const id = new URL(url).searchParams.get('id').slice(3);
        if (opts.failPatch) return Response.json({ message: 'raised' }, { status: 400 });
        return Response.json([{ id, contacted: b.contacted, contacted_at: b.contacted_at, contacted_by: b.contacted_by }]);
      }
      const select = new URL(url).searchParams.get('select') || '';
      if (select === 'id,contacted') {
        const id = new URL(url).searchParams.get('id').slice(3);
        const row = (opts.rows || leadRows).find(r => r.id === id);
        return Response.json(row ? [{ id: row.id, contacted: row.contacted }] : []);
      }
      return Response.json(opts.rows || leadRows);
    }
    if (url.includes('api.groq.com')) {
      if (opts.groqDown) return Response.json({}, { status: 500 });
      return Response.json({ choices: [{ message: { content: opts.reply || 'You have 2 enquiries, 1 not reviewed.' } }] });
    }
    return Response.json({ ok: false }, { status: 404 });
  };
}

async function aiReq(path, body, { cookie = identityCookies, csrf = true } = {}) {
  const cs = await issueSession('', base.SESSION_SIGNING_SECRET);
  return new Request(origin + path, { method: 'POST', headers: { origin, 'content-type': 'application/json', 'sec-fetch-site': 'same-origin', 'cf-connecting-ip': '192.0.2.1', cookie: csrf ? cs.cookie + '; ' + cookie : cookie, ...(csrf ? { 'x-csrf-token': cs.nonce } : {}) }, body: JSON.stringify(body) });
}

async function legacyCookie() {
  const cs = await issueSession('', base.SESSION_SIGNING_SECRET);
  const login = new Request(origin + '/api/admin/login', { method: 'POST', headers: { origin, 'content-type': 'application/json', 'sec-fetch-site': 'same-origin', 'cf-connecting-ip': '192.0.2.1', cookie: cs.cookie, 'x-csrf-token': cs.nonce }, body: JSON.stringify({ username: 'ayush', accessKey: base.ADMIN_ACCESS_KEY }) });
  const r = await handleAdmin(login, base);
  assert.equal(r.status, 200);
  return r.headers.get('set-cookie');
}

test('admin AI routes are closed when factors mode is off, and disabled without the provider gate', async () => {
  const legacyEnv = { ...base }; delete legacyEnv.AUTH_V2_ENABLED;
  assert.equal((await handleAdmin(await aiReq('/api/admin/ai', { message: 'hi' }), legacyEnv)).status, 404);
  const gated = { ...base }; delete gated.ADMIN_AI_ENABLED;
  const calls = [];
  const r = await handleAdmin(await aiReq('/api/admin/ai', { message: 'hi' }), gated, aiFetcher(calls));
  assert.equal(r.status, 503);
  assert.match((await r.json()).error, /not enabled/);
  // the gate fires before any provider contact
  assert.equal(calls.filter(c => c.url.includes('api.groq.com')).length, 0);
  const rc = await handleAdmin(await aiReq('/api/admin/ai/confirm', { proposalId: crypto.randomUUID() }), gated, aiFetcher(calls));
  assert.equal(rc.status, 503);
});

test('admin AI chat requires a session, CSRF and same-origin', async () => {
  const calls = [];
  assert.equal((await handleAdmin(await aiReq('/api/admin/ai', { message: 'hi' }, { cookie: '' }), base, aiFetcher(calls))).status, 401);
  assert.equal((await handleAdmin(await aiReq('/api/admin/ai', { message: 'hi' }, { csrf: false }), base, aiFetcher(calls))).status, 403);
  const foreign = await aiReq('/api/admin/ai', { message: 'hi' });
  const bad = new Request(origin + '/api/admin/ai', { method: 'POST', headers: { origin: 'https://evil.invalid', 'content-type': 'application/json', 'sec-fetch-site': 'cross-site', cookie: foreign.headers.get('cookie'), 'x-csrf-token': foreign.headers.get('x-csrf-token') }, body: '{}' });
  assert.equal((await handleAdmin(bad, base, aiFetcher(calls))).status, 403);
  assert.equal(calls.filter(c => c.url.includes('api.groq.com')).length, 0);
});

test('admin AI answers from aggregate context and no PII reaches the provider', async () => {
  const calls = [];
  const r = await handleAdmin(await aiReq('/api/admin/ai', { message: 'How many enquiries need follow-up?' }), base, aiFetcher(calls));
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(j.answer, 'You have 2 enquiries, 1 not reviewed.');
  assert.equal(j.proposal, null);
  assert.equal(j.canMutate, true);
  const groq = calls.find(c => c.url.includes('api.groq.com'));
  assert.ok(groq, 'provider call made');
  assert.equal(groq.method, 'POST');
  // the aggregate-only contract: no PII field values anywhere in the provider body
  for (const pii of ['Real Person One', 'Real Person Two', 'person.one@example.com', 'person.two@example.com', '9111111111', '9222222222', 'private words']) {
    assert.ok(!groq.body.includes(pii), 'PII leaked to provider: ' + pii);
  }
  const parsed = JSON.parse(groq.body);
  const system = parsed.messages[0].content;
  assert.match(system, /2 total, 1 contacted, 1 not reviewed/);
  assert.match(system, /12 pageviews/);
  // the leads read asks the store for non-personal columns only
  const leads = calls.find(c => c.url.includes('/rest/v1/leads'));
  assert.equal(new URL(leads.url).searchParams.get('select'), 'id,created_at,service,status,contacted');
});

test('admin AI stores a single-use proposal for an unambiguous owner request', async () => {
  const calls = [];
  const label = 'AI Chatbots · 2026-11-22 · not reviewed';
  const reply = 'Marking that one is a good idea.\nACTION {"action":"mark_contacted","label":"' + label + '"}';
  const r = await handleAdmin(await aiReq('/api/admin/ai', { message: 'mark the chatbot enquiry contacted' }), base, aiFetcher(calls, { reply }));
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(j.answer, 'Marking that one is a good idea.');
  assert.ok(j.proposal);
  assert.equal(j.proposal.action, 'mark_contacted');
  assert.equal(j.proposal.leadId, 'LEAD-1');
  assert.match(j.proposal.proposalId, /^[0-9a-f-]{36}$/);
  const propose = calls.find(c => c.url.includes('/rpc/salowtech_admin_ai_propose'));
  const pb = JSON.parse(propose.body);
  assert.match(pb.p_hash, /^[0-9a-f]{64}$/);
  assert.equal(pb.p_username, 'test_owner');
  assert.equal(pb.p_lead_id, 'LEAD-1');
  assert.equal(pb.p_ttl_seconds, 300);
});

test('admin AI never stores a proposal for ambiguous or unknown labels', async () => {
  const dup = [
    { id: 'LEAD-1', created_at: '2026-11-22T10:00:00Z', service: 'AI Chatbots', status: 'new', contacted: false, name: 'A One', email: 'a@x.invalid', phone: '1', message: 'm1' },
    { id: 'LEAD-9', created_at: '2026-11-22T11:00:00Z', service: 'AI Chatbots', status: 'new', contacted: false, name: 'B Two', email: 'b@x.invalid', phone: '2', message: 'm2' },
  ];
  const label = 'AI Chatbots · 2026-11-22 · not reviewed';
  const reply = 'Sure.\nACTION {"action":"mark_contacted","label":"' + label + '"}';
  const calls = [];
  const r = await handleAdmin(await aiReq('/api/admin/ai', { message: 'mark the chatbot one done' }), base, aiFetcher(calls, { reply, rows: dup }));
  const j = await r.json();
  assert.equal(j.proposal, null);
  assert.match(j.answer, /could not pin that to exactly one enquiry/);
  assert.equal(calls.filter(c => c.url.includes('/rpc/salowtech_admin_ai_propose')).length, 0);
  const unknown = [];
  const r2 = await handleAdmin(await aiReq('/api/admin/ai', { message: 'x' }), base, aiFetcher(unknown, { reply: 'Sure.\nACTION {"action":"mark_contacted","label":"No such · 2020-01-01 · not reviewed"}' }));
  assert.equal((await r2.json()).proposal, null);
  assert.equal(unknown.filter(c => c.url.includes('/rpc/salowtech_admin_ai_propose')).length, 0);
});

test('viewer and legacy sessions can ask but never receive or confirm proposals', async () => {
  const label = 'AI Chatbots · 2026-11-22 · not reviewed';
  const reply = 'Sure.\nACTION {"action":"mark_contacted","label":"' + label + '"}';
  const vCalls = [];
  const rv = await handleAdmin(await aiReq('/api/admin/ai', { message: 'mark it contacted' }), base, aiFetcher(vCalls, { reply, profile: viewer }));
  const jv = await rv.json();
  assert.equal(jv.canMutate, false);
  assert.equal(jv.proposal, null);
  assert.equal(vCalls.filter(c => c.url.includes('/rpc/salowtech_admin_ai_propose')).length, 0);
  // legacy transition session: chat answers, mutations closed
  const legacy = await legacyCookie();
  const lCalls = [];
  const rl = await handleAdmin(await aiReq('/api/admin/ai', { message: 'mark it contacted' }, { cookie: legacy }), base, aiFetcher(lCalls, { reply, profile: null }));
  const jl = await rl.json();
  assert.equal(jl.canMutate, false);
  assert.equal(jl.proposal, null);
  // and the confirm path itself denies both before any consume
  const pid = crypto.randomUUID();
  assert.equal((await handleAdmin(await aiReq('/api/admin/ai/confirm', { proposalId: pid }), base, aiFetcher([], { profile: viewer }))).status, 403);
  const cCalls = [];
  assert.equal((await handleAdmin(await aiReq('/api/admin/ai/confirm', { proposalId: pid }, { cookie: legacy }), base, aiFetcher(cCalls, { profile: null }))).status, 403);
  assert.equal(cCalls.filter(c => c.url.includes('/rpc/salowtech_admin_ai_consume')).length, 0);
});

async function proposeOne(calls, store) {
  const label = 'AI Chatbots · 2026-11-22 · not reviewed';
  const reply = 'Ready.\nACTION {"action":"mark_contacted","label":"' + label + '"}';
  const r = await handleAdmin(await aiReq('/api/admin/ai', { message: 'mark it' }), base, aiFetcher(calls, { reply, store }));
  return (await r.json()).proposal;
}

test('confirm consumes the proposal, revalidates, writes through the shared path and audits', async () => {
  const calls = [];
  const store = new Map();
  const proposal = await proposeOne(calls, store);
  const r = await handleAdmin(await aiReq('/api/admin/ai/confirm', { proposalId: proposal.proposalId }), base, aiFetcher(calls, { store }));
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(j.lead.id, 'LEAD-1');
  assert.equal(j.lead.contacted, true);
  assert.equal(j.lead.contactedBy, 'test_owner');
  // order: consume happened, then a status re-read, then the PATCH, then the audit complete
  const consume = calls.findIndex(c => c.url.includes('/rpc/salowtech_admin_ai_consume'));
  const recheck = calls.findIndex(c => c.url.includes('/rest/v1/leads') && new URL(c.url).searchParams.get('select') === 'id,contacted');
  const patch = calls.findIndex(c => c.method === 'PATCH');
  const complete = calls.findIndex(c => c.url.includes('/rpc/salowtech_admin_ai_complete'));
  assert.ok(consume > -1 && recheck > consume && patch > recheck && complete > patch, 'call order: consume, revalidate, write, audit');
  const pb = JSON.parse(calls[patch].body);
  assert.equal(pb.contacted, true);
  assert.equal(pb.contacted_by, 'test_owner');
});

test('confirm rejects replays, unknown proposals and no-op targets', async () => {
  const calls = [];
  const store = new Map();
  const proposal = await proposeOne(calls, store);
  // replay: the first confirm consumed it, so the second finds nothing
  await handleAdmin(await aiReq('/api/admin/ai/confirm', { proposalId: proposal.proposalId }), base, aiFetcher(calls, { store }));
  const replay = await handleAdmin(await aiReq('/api/admin/ai/confirm', { proposalId: proposal.proposalId }), base, aiFetcher(calls, { store }));
  assert.equal(replay.status, 400);
  assert.match((await replay.json()).error, /expired or was already used/);
  // unknown id
  assert.equal((await handleAdmin(await aiReq('/api/admin/ai/confirm', { proposalId: crypto.randomUUID() }), base, aiFetcher(calls, { store }))).status, 400);
  // no-op: target already in the requested state at execution time
  const store2 = new Map();
  const calls2 = [];
  const p2 = await proposeOne(calls2, store2);
  const noop = await handleAdmin(await aiReq('/api/admin/ai/confirm', { proposalId: p2.proposalId }), base, aiFetcher(calls2, { store: store2, rows: leadRows.map(r => r.id === 'LEAD-1' ? { ...r, contacted: true } : r) }));
  assert.equal(noop.status, 409);
  assert.equal((await noop.json()).already, true);
  assert.equal(calls2.filter(c => c.method === 'PATCH').length, 0);
});

test('secret-paste refusal and provider failure stay safe', async () => {
  const calls = [];
  const r = await handleAdmin(await aiReq('/api/admin/ai', { message: 'use gsk_abc123def456 please' }), base, aiFetcher(calls));
  assert.equal(r.status, 200);
  assert.match((await r.json()).answer, /do not paste secrets/);
  assert.equal(calls.filter(c => c.url.includes('api.groq.com')).length, 0);
  const down = await handleAdmin(await aiReq('/api/admin/ai', { message: 'hi' }), base, aiFetcher([], { groqDown: true }));
  assert.equal(down.status, 503);
  const noKey = { ...base }; delete noKey.GROQ_API_KEY;
  assert.equal((await handleAdmin(await aiReq('/api/admin/ai', { message: 'hi' }), noKey, aiFetcher([]))).status, 503);
});

test('limited PII pattern check blocks typed contact details before any provider call', async () => {
  for (const message of [
    'what about the enquiry from rahul.sharma@gmail.com',
    'call +91 87650 85491 about the redesign',
    'the number 9876543210 asked twice',
  ]) {
    const calls = [];
    const r = await handleAdmin(await aiReq('/api/admin/ai', { message }), base, aiFetcher(calls));
    assert.equal(r.status, 200);
    assert.match((await r.json()).answer, /do not include personal contact details/);
    assert.equal(calls.filter(c => c.url.includes('api.groq.com')).length, 0);
  }
  // Limited means limited: a name alone is NOT blocked (documented, not a guarantee).
  const calls = [];
  const ok = await handleAdmin(await aiReq('/api/admin/ai', { message: 'how many enquiries are not reviewed?' }), base, aiFetcher(calls));
  assert.equal(ok.status, 200);
  assert.equal(calls.filter(c => c.url.includes('api.groq.com')).length, 1);
});
