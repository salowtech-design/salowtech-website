import fs from 'node:fs';
import path from 'node:path';
import { resolveTurnstileSiteKey } from '../src/lib/public-config.mjs';
const expected = resolveTurnstileSiteKey(process.env.PUBLIC_TURNSTILE_SITE_KEY);
let checked = 0;
function walk(dir) {
  for (const item of fs.readdirSync(dir, {withFileTypes: true})) {
    const file = path.join(dir, item.name);
    if (item.isDirectory()) { walk(file); continue; }
    if (!file.endsWith('.html')) continue;
    const html = fs.readFileSync(file, 'utf8');
    const meta = html.match(/<meta\s+name="turnstile-site-key"\s+content="([^"]*)"/);
    if (meta) {
      if (meta[1] !== expected) throw new Error(`Missing or mismatched public widget key in ${file}`);
      checked++;
    } else if (/handleQuoteFormSubmit|handleClientTestimonialSubmit/.test(html)) {
      throw new Error(`Form page has no public widget key: ${file}`);
    }
  }
}
walk('dist');
if (!checked) throw new Error('No generated pages with public widget configuration were found.');
console.log(`Public form configuration verified on ${checked} generated HTML pages.`);
