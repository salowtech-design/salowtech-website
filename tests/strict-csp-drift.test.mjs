// Strict-CSP drift guard (docs/STRICT-CSP-PLAN.md).
// The production script-src has no 'unsafe-inline': every inline executable script
// in dist must be byte-identical to the single allow-listed js-class bootstrap in
// src/layouts/Layout.astro, whose sha256 is pinned in public/_headers. Any new or
// reformatted inline script fails here instead of breaking the site at deploy time.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const JS_CLASS_B64 = 'ZnYJX5ypMaaAhxxWhSEjbMkhO2A9yPmbzEQH3LFaITA='; // sha256 of the Layout.astro bootstrap, raw bytes

function* htmlFiles(dir) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) yield* htmlFiles(p);
    else if (entry.endsWith('.html')) yield p;
  }
}

const SCRIPT_RE = /<script([^>]*)>([\s\S]*?)<\/script>/gi;

test('dist contains no inline executable script except the allow-listed js-class bootstrap', () => {
  const offenders = [];
  let bootstrapCount = 0;
  for (const file of htmlFiles(DIST)) {
    const html = readFileSync(file, 'utf8');
    for (const m of html.matchAll(SCRIPT_RE)) {
      const attrs = m[1];
      const body = m[2];
      if (/src\s*=/.test(attrs)) continue;
      if (/ld\+json/.test(attrs) || /application\/json/.test(attrs)) continue; // inert data blocks
      if (!body.trim()) continue;
      const b64 = createHash('sha256').update(body, 'utf8').digest('base64');
      if (b64 === JS_CLASS_B64) bootstrapCount++;
      else offenders.push(`${file.replace(DIST, '')}: sha256-${b64} ${JSON.stringify(body.slice(0, 60))}`);
    }
  }
  assert.deepEqual(offenders, [], `inline scripts outside the CSP allow-list:\n${offenders.join('\n')}`);
  assert.ok(bootstrapCount >= 20, `expected the js-class bootstrap on the pages, saw ${bootstrapCount}`);
});

test('dist HTML carries no inline event handlers or javascript: URLs', () => {
  const offenders = [];
  for (const file of htmlFiles(DIST)) {
    const html = readFileSync(file, 'utf8');
    const rel = file.replace(DIST, '');
    for (const m of html.matchAll(/<[a-zA-Z][^>]*\s(on[a-z]+)\s*=/gi)) offenders.push(`${rel}: handler ${m[1]}`);
    if (/href\s*=\s*["']\s*javascript:/i.test(html)) offenders.push(`${rel}: javascript: href`);
  }
  assert.deepEqual(offenders, [], `CSP-hostile markup:\n${offenders.join('\n')}`);
});

test('public/_headers script-src pins the js-class hash and drops unsafe-inline', () => {
  const headers = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8');
  const publicBlock = headers.split('\n/api/*')[0];
  const csp = publicBlock.split('\n').find((l) => l.includes('Content-Security-Policy')) || '';
  assert.ok(csp.length > 0, 'no CSP found in the /* block of public/_headers');
  const scriptSrc = csp.match(/script-src ([^;]+);/)?.[1] || '';
  assert.ok(!scriptSrc.includes("'unsafe-inline'"), `script-src still allows unsafe-inline: ${scriptSrc}`);
  assert.ok(scriptSrc.includes(`'sha256-${JS_CLASS_B64}'`), `script-src is missing the js-class hash: ${scriptSrc}`);
  assert.ok(scriptSrc.includes('https://challenges.cloudflare.com'), 'script-src must keep the Turnstile origin');
});

test('vercel.json CSP matches the strict script-src policy', () => {
  const vercel = readFileSync(new URL('../vercel.json', import.meta.url), 'utf8');
  const csp = JSON.parse(vercel).headers.flatMap((h) => h.headers).find((h) => h.key === 'Content-Security-Policy')?.value || '';
  const scriptSrc = csp.match(/script-src ([^;]+);/)?.[1] || '';
  assert.ok(!scriptSrc.includes("'unsafe-inline'"), `vercel.json script-src still allows unsafe-inline: ${scriptSrc}`);
  assert.ok(scriptSrc.includes(`'sha256-${JS_CLASS_B64}'`), 'vercel.json script-src is missing the js-class hash');
});
