import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DEFAULT_TURNSTILE_SITE_KEY, resolveTurnstileSiteKey} from '../src/lib/public-config.mjs';

test('normal builds include the configured public widget without a private env file', () => {
  assert.match(DEFAULT_TURNSTILE_SITE_KEY, /^0x[A-Za-z0-9_-]{20,64}$/);
  assert.equal(resolveTurnstileSiteKey(), DEFAULT_TURNSTILE_SITE_KEY);
  assert.equal(resolveTurnstileSiteKey(''), DEFAULT_TURNSTILE_SITE_KEY);
  assert.equal(resolveTurnstileSiteKey('   '), DEFAULT_TURNSTILE_SITE_KEY);
});

test('invalid public widget overrides fail instead of silently shipping a broken form', () => {
  for (const value of ['invalid', '1x00000000000000000000AA', '<script>']) {
    assert.throws(() => resolveTurnstileSiteKey(value), /public Turnstile site key/);
  }
});

test('shared layout uses resolved configuration and every production build checks its output', () => {
  const layout = fs.readFileSync(new URL('../src/layouts/Layout.astro', import.meta.url), 'utf8');
  assert.match(layout, /resolveTurnstileSiteKey\(import\.meta\.env\.PUBLIC_TURNSTILE_SITE_KEY\)/);
  assert.match(layout, /name="turnstile-site-key" content=\{turnstileSiteKey\}/);
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  for (const key of ['build', 'vercel-build']) assert.match(pkg.scripts[key], /verify-public-config\.mjs/);
});
