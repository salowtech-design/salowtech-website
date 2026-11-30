import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const css=fs.readFileSync(new URL('../src/styles/site.css',import.meta.url),'utf8');

test('website stays light when the visitor device uses dark appearance',()=>{
 assert.match(css,/color-scheme:\s*only\s+light\s*;/);
 assert.doesNotMatch(css,/prefers-color-scheme\s*:\s*dark/i);
 assert.doesNotMatch(css,/color-scheme:\s*light\s+dark/);
});

test('forced-dark conversion is explicitly disabled before page paint',()=>{
 const layout=fs.readFileSync(new URL('../src/layouts/Layout.astro',import.meta.url),'utf8');
 const admin=fs.readFileSync(new URL('../src/pages/admin.astro',import.meta.url),'utf8');
 for(const page of [layout,admin])assert.match(page,/<meta name="color-scheme" content="only light"/);
 assert.match(layout,/scroll-padding-top:\s*96px/);
});

test('light brand palette and form public-configuration guard remain present',()=>{
 for(const value of ['--dm-page: #faf7f0','--dm-surface: #ffffff','--dm-ink: #111111'])assert.ok(css.includes(value));
 const pkg=JSON.parse(fs.readFileSync(new URL('../package.json',import.meta.url),'utf8'));
 assert.match(pkg.scripts.build,/verify-public-config\.mjs/);
});
