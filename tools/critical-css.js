// Critical CSS extraction for the monolithic site bundle.
// Design: the extracted critical subset is INLINED in <head>; the full original
// stylesheet is served UNCHANGED and loaded deferred (preload + onload swap).
// Duplication (not removal) keeps cascade order byte-identical in the sheet,
// so equal-specificity outcomes cannot change. No-JS gets a <noscript> link.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

function classTokensFrom(text) {
  const out = new Set();
  // class="..." and class='...' static attributes
  for (const m of text.matchAll(/class\s*=\s*["'`]([^"'`]*)["'`]/g))
    for (const tok of m[1].split(/\s+/)) if (/^[a-zA-Z0-9_\-\[\]#%():.\/!]+$/.test(tok)) out.add(tok);
  // identifier assignments like bodyClass = "..." / headerClass = '...'
  for (const m of text.matchAll(/\w*[Cc]lass\w*\s*=\s*["'`]([^"'`]+)["'`]/g))
    for (const tok of m[1].split(/\s+/)) if (/^[a-zA-Z0-9_\-\[\]#%():.\/!]+$/.test(tok)) out.add(tok);
  return out;
}

function collectCriticalClasses() {
  const files = [
    'src/layouts/Layout.astro',
    'src/components/Navbar.astro',
    'src/components/Footer.astro',
    'src/components/Chatbot.astro',
    'src/components/CookieNotice.astro',
    'src/sections/home/HomeHero.astro',
  ];
  const set = new Set();
  const read = f => { try { return fs.readFileSync(path.join(root, f), 'utf8'); } catch { return ''; } };
  for (const f of files) for (const t of classTokensFrom(read(f))) set.add(t);
  // Every page's above-fold region: markup up to the first </section> (or first 20KB).
  for (const f of fs.readdirSync(path.join(root, 'src/pages'))) {
    if (!f.endsWith('.astro')) continue;
    const text = read('src/pages/' + f);
    const cut = text.indexOf('</section>');
    const region = text.slice(0, cut === -1 ? 8000 : Math.min(cut + 10, 8000));
    for (const t of classTokensFrom(region)) set.add(t);
  }
  return set;
}

function escapeRegExp(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

// Split css into top-level blocks; return only the critical subset as text.
function stripComments(css) {
  // remove /* ... */ outside of quoted strings
  let out = '', i = 0;
  while (i < css.length) {
    const ch = css[i];
    if (ch === '/' && css[i + 1] === '*') {
      const e = css.indexOf('*/', i + 2);
      i = e === -1 ? css.length : e + 2;
    } else if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < css.length && css[j] !== ch) { if (css[j] === '\\') j++; j++; }
      out += css.slice(i, j + 1); i = j + 1;
    } else { out += ch; i++; }
  }
  return out;
}

function extractCritical(css, critSet) {
  css = stripComments(css);
  const alts = [...critSet].map(escapeRegExp);
  const classRe = alts.length ? new RegExp('\\.(?:' + alts.join('|') + ')(?![\\w\\-])') : /$./;
  const selectorIsCritical = sel => {
    const unescaped = sel.replace(/\\(.)/g, '$1');
    if (!unescaped.includes('.')) return true; // element/pseudo/base selectors stay critical
    return classRe.test(unescaped);
  };
  function blocks(s) {
    const out = [];
    let i = 0, depth = 0, start = 0, header = '';
    while (i < s.length) {
      const ch = s[i];
      if (ch === '/' && s[i + 1] === '*') { const e = s.indexOf('*/', i + 2); i = e === -1 ? s.length : e + 2; continue; }
      if (ch === '{') {
        if (depth === 0) { header = s.slice(start, i).trim(); start = i; }
        depth++; i++;
      } else if (ch === '}') {
        depth--; i++;
        if (depth === 0) { out.push([header, s.slice(start, i)]); start = i; }
      } else if (ch === ';' && depth === 0) { i++; start = i; } else i++;
    }
    return out;
  }
  function keepBlock(header, body) {
    if (header.startsWith('@font-face') || header.startsWith('@keyframes') || header.startsWith('@-webkit-keyframes')) return header + body;
    if (header.startsWith('@media') || header.startsWith('@supports') || header.startsWith('@layer')) {
      const inner = body.slice(1, -1);
      const kept = blocks(inner).map(([h, b]) => keepBlock(h, b)).filter(Boolean).join('');
      return kept ? header + '{' + kept + '}' : '';
    }
    if (header.startsWith('@')) return '';
    // regular rule: keep only the critical selectors; the unchanged full sheet
    // still carries every selector, so dropping non-critical ones here changes nothing.
    const sels = header.split(',').map(x => x.trim()).filter(selectorIsCritical);
    return sels.length ? sels.join(',') + body : '';
  }
  return blocks(css).map(([h, b]) => keepBlock(h, b)).filter(Boolean).join('\n');
}

module.exports = { collectCriticalClasses, extractCritical };

if (require.main === module) {
  const read = r => fs.readFileSync(path.join(root, r), 'utf8');
  const css = ['fonts.css', 'tailwind.css', 'site.css'].map(f => read(`src/styles/${f}`)).join('\n');
  const crit = collectCriticalClasses();
  const out = extractCritical(css, crit);
  console.log(`critical classes: ${crit.size}`);
  console.log(`critical css: ${(out.length / 1024).toFixed(1)} KiB of ${(css.length / 1024).toFixed(1)} KiB source`);
}
