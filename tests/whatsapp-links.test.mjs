import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { canonicalWhatsAppLink, WHATSAPP_NUMBER } from '../src/lib/whatsapp.mjs';

// Expected values verified against the canonical WhatsApp link tool output on 2026-11-22.
const VERIFIED = {
  discuss: 'https://wa.me/916351788935?text=Hi+Salowtech%2C+I+want+to+discuss+a+project',
  preview: 'https://wa.me/916351788935?text=Hi+Salowtech%2C+I+would+like+to+get+a+free+homepage+preview',
  multiline:
    'https://wa.me/916351788935?text=Hi+Salowtech%2C+I%27d+like+to+get+a+free+homepage+preview%21%0A%0A%2AEnquiry+For%3A%2A+Business+Website%0A%2AMy+Name%3A%2A+Test+User',
};

test('canonical generator matches the verified tool output', () => {
  assert.equal(canonicalWhatsAppLink('Hi Salowtech, I want to discuss a project'), VERIFIED.discuss);
  assert.equal(canonicalWhatsAppLink('Hi Salowtech, I would like to get a free homepage preview'), VERIFIED.preview);
  assert.equal(
    canonicalWhatsAppLink("Hi Salowtech, I'd like to get a free homepage preview!\n\n*Enquiry For:* Business Website\n*My Name:* Test User"),
    VERIFIED.multiline
  );
  assert.equal(canonicalWhatsAppLink(), 'https://wa.me/916351788935');
  assert.equal(canonicalWhatsAppLink(''), 'https://wa.me/916351788935');
});

test('site config derives WhatsApp links from the canonical generator', () => {
  const site = fs.readFileSync(new URL('../src/lib/site.ts', import.meta.url), 'utf8');
  assert.match(site, /import \{ canonicalWhatsAppLink, WHATSAPP_NUMBER \} from "\.\/whatsapp\.mjs";/);
  assert.match(site, /url: canonicalWhatsAppLink\("Hi Salowtech, I want to discuss a project"\)/);
  assert.match(site, /directUrl: canonicalWhatsAppLink\(\)/);
  assert.match(site, /number: WHATSAPP_NUMBER/);
  assert.equal(WHATSAPP_NUMBER, '916351788935');
});

test('PreviewSheetModal inline copy stays in sync with the shared generator', () => {
  // Deliberate duplication: the modal script is a plain external bundle (no import resolution),
  // so it carries an inline copy while src/lib/whatsapp.mjs is the exported source. This guard
  // fails if either copy is edited without the other.
  const inline = fs.readFileSync(new URL('../src/scripts/nx-sheet-modal.mjs', import.meta.url), 'utf8');
  const shared = fs.readFileSync(new URL('../src/lib/whatsapp.mjs', import.meta.url), 'utf8');
  const norm = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '').replace(/\s+/g, '');
  const expectedInline = norm(shared)
    .replace('exportconstWHATSAPP_NUMBER="916351788935";', 'constSALOWTECH_WHATSAPP_NUMBER="916351788935";')
    .replace('exportfunctioncanonicalWhatsAppLink', 'functioncanonicalWhatsAppLink')
    .replace(/\$\{WHATSAPP_NUMBER\}/, '${SALOWTECH_WHATSAPP_NUMBER}');
  assert.ok(expectedInline.includes('functioncanonicalWhatsAppLink'), 'test setup: shared body not found');
  assert.ok(
    norm(inline).includes(expectedInline),
    'PreviewSheetModal inline canonicalWhatsAppLink drifted from src/lib/whatsapp.mjs; edit both copies together'
  );
});

test('every wa.me link in source is canonical or an allowlisted validator', async () => {
  const { execSync } = await import('node:child_process');
  const out = execSync(
    "grep -rn 'wa\\.me' src --include='*.astro' --include='*.ts' --include='*.mjs' | grep -v 'src/lib/whatsapp.mjs' | grep -v 'src/scripts/admin.mjs' || true",
    { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8' }
  );
  for (const line of out.split('\n').filter(Boolean)) {
    assert.ok(
      line.includes('canonicalWhatsAppLink') ||
        line.includes('SALOWTECH_WHATSAPP_NUMBER') ||
        line.includes(VERIFIED.preview) ||
        line.includes('siteConfig.contact.whatsapp'),
      `non-canonical wa.me link: ${line}`
    );
  }
});
