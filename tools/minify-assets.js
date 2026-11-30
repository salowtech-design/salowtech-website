const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const esbuild = require('esbuild');
const root = path.resolve(__dirname, '..');
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8');
const manifest = {};
function emit(kind, name, code) {
  const hash = crypto.createHash('sha256').update(code).digest('hex').slice(0, 12);
  // Content-hashed assets live under imm/ so _headers can cache them immutably.
  const dir = path.join(root, 'public', kind, 'imm');
  fs.mkdirSync(dir, { recursive: true });
  for (const old of fs.readdirSync(dir)) if (old.startsWith(`${name}.`) && /\.[a-f0-9]{12}\.(css|js)$/.test(old)) fs.unlinkSync(path.join(dir, old));
  const file = `${name}.${hash}.${kind === 'css' ? 'css' : 'js'}`;
  fs.writeFileSync(path.join(dir, file), code);
  manifest[name] = `/${kind}/imm/${file}`;
  console.log(`${name}: ${Buffer.byteLength(code)} bytes`);
}
async function main() {
  // Preserve the supplied cascade order. Do not purge runtime classes or alter motion rules.
  const css = ['fonts.css', 'tailwind.css', 'site.css'].map(file => read(`src/styles/${file}`)).join('\n');
  emit('css', 'site', (await esbuild.transform(css, { loader: 'css', minify: true, legalComments: 'none' })).code);
  for (const [name, file] of [['main','src/scripts/core.js'],['personas-desktop','tools/personas-desktop.src.js'],['personas-mobile','tools/personas-mobile.src.js']]) {
    emit('js', name, (await esbuild.transform((name==='main'?read('src/scripts/security-client.js')+'\n':'')+read(file), { loader: 'js', minify: true, legalComments: 'none', target: ['es2020'] })).code);
  }
  // The enquiry card is a separate reviewed, protected write, never an AI action.
  emit('js', 'chat-enquiry', (await esbuild.transform(read('src/scripts/chat-enquiry.mjs'), { loader: 'js', format: 'iife', minify: true, legalComments: 'none', target: ['es2020'] })).code);
  // Admin code is loaded only by the isolated owner page.
  emit('js', 'admin', (await esbuild.transform(read('src/scripts/security-client.js')+'\n'+read('src/scripts/admin.mjs'), { loader: 'js', format: 'iife', minify: true, legalComments: 'none', target: ['es2020'] })).code);
  const verification = await esbuild.build({ entryPoints: [path.join(root, 'src/scripts/admin-verification-client.mjs')], bundle: true, write: false, minify: true, format: 'iife', target: ['es2020'] });
  emit('js', 'admin-verification', verification.outputFiles[0].text);
  // Token-gated owner setup page: security bootstrap plus the setup flow and its challenge helper.
  const setup = await esbuild.build({ stdin: { contents: read('src/scripts/security-client.js') + '\n' + read('src/scripts/admin-setup.mjs'), loader: 'js', resolveDir: path.join(root, 'src/scripts') }, bundle: true, write: false, minify: true, format: 'iife', target: ['es2020'] });
  emit('js', 'admin-setup', setup.outputFiles[0].text);
  // Shared service-page video player (externalized from the component inline script).
  emit('js', 'video-showcase', (await esbuild.transform(read('src/scripts/video-showcase.mjs'), { loader: 'js', minify: true, legalComments: 'none', target: ['es2020'] })).code);
  // Blog article copy-summary button (externalized from the per-article inline script).
  emit('js', 'blog-article', (await esbuild.transform(read('src/scripts/blog-article.mjs'), { loader: 'js', minify: true, legalComments: 'none', target: ['es2020'] })).code);
  // Strict-CSP externalization: former layout/component inline scripts, byte-identical bodies.
  for (const name of ['gsap-loader', 'iframe-sanitize', 'navbar-scroll', 'nx-sheet-modal', 'inquiry-dialog', 'footer-mark', 'persona-loader', 'home-badges', 'blog-index', 'about-us', 'analytics-beacon']) {
    emit('js', name, (await esbuild.transform(read(`src/scripts/${name}.mjs`), { loader: 'js', minify: true, legalComments: 'none', target: ['es2020'] })).code);
  }
  // Former module scripts keep their module scoping via an IIFE wrap.
  for (const name of ['cookie-notice', 'smooth-scroll', 'page-animations']) {
    const ext = name === 'cookie-notice' ? 'mjs' : 'ts';
    emit('js', name, (await esbuild.transform(read(`src/scripts/${name}.${ext}`), { loader: ext === 'ts' ? 'ts' : 'js', minify: true, legalComments: 'none', target: ['es2020'], format: 'iife' })).code);
  }
  fs.mkdirSync(path.join(root, 'src/generated'), { recursive: true });
  fs.writeFileSync(path.join(root, 'src/generated/assets.json'), JSON.stringify(manifest, null, 2) + '\n');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
