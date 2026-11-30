import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
test('owner correction restores the exact verified tools section and footer controls',()=>{
 const source=readFileSync(new URL('../src/sections/home/HomeTechStack.astro',import.meta.url));
 const expected=readFileSync(new URL('./fixtures/home-tech-stack-7743.sha256',import.meta.url),'utf8').trim();
 assert.equal(createHash('sha256').update(source).digest('hex'),expected);
 // Fixture updated 2026-11-23 (strict-CSP externalization): the only Footer.astro change is the
 // brand-mark inline script moving verbatim to src/scripts/footer-mark.mjs plus the assets import.
 // Rendered footer markup and behavior are unchanged; any future design drift still fails here.
 const footer=readFileSync(new URL('../src/components/Footer.astro',import.meta.url));
 const footerExpected=readFileSync(new URL('./fixtures/footer-7743.sha256',import.meta.url),'utf8').trim();
 assert.equal(createHash('sha256').update(footer).digest('hex'),footerExpected);
});
