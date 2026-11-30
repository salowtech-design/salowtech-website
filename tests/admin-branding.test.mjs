import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {transform} from 'esbuild';

const page=readFileSync(new URL('../src/pages/admin.astro',import.meta.url),'utf8');
const css=page.match(/<style(?:\s[^>]*)?>([\s\S]*?)<\/style>/)?.[1];

test('admin glass remains a standard static backdrop after CSS minification',async()=>{
 assert.ok(css);
 const compiled=(await transform(css,{loader:'css',minify:true})).code;
 assert.match(compiled,/(?<!-)backdrop-filter:blur\(12px\) saturate\(1\.1\)/);
 assert.doesNotMatch(compiled,/(?<!-)filter:blur\(/);
 assert.doesNotMatch(compiled,/@keyframes[^}]*backdrop-filter/);
});

test('admin glass retains an opaque base and reduced-transparency fallback',async()=>{
 const compiled=(await transform(css,{loader:'css',minify:true})).code;
 assert.match(compiled,/\.login-card\{background:#fffaf4;/);
 assert.match(compiled,/@supports\s*\(backdrop-filter:blur\(1px\)\)/);
 assert.match(compiled,/@media\(prefers-reduced-transparency:reduce\)\{\.login-card\{background:#fffaf4;backdrop-filter:none\}\}/);
});

test('admin branding uses the existing lightweight local logo and mascot',()=>{
 for(const name of ['salowtech_logo_square.png','salowtech_mascot_3d.png']){
  assert.ok(page.includes('/assets/'+name));
  assert.ok(statSync(new URL('../public/assets/'+name,import.meta.url)).size<100000);
 }
 assert.match(page,/class="login-mascot"[^>]*aria-hidden="true"/);
});
