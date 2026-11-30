import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CONTACT_HOURS } from '../src/lib/business-hours.mjs';

function* files(root) {
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    const p = path.join(root, entry.name);
    if (entry.isDirectory()) yield* files(p);
    else if (entry.name.endsWith('.html')) yield p;
  }
}
function nodes(value) {
  if (!value || typeof value !== 'object') return [];
  return [value, ...Object.values(value).flatMap(item => Array.isArray(item) ? item.flatMap(nodes) : nodes(item))];
}
let pages = 0, articles = 0, organizations = 0;
for (const file of files('dist')) {
  const html = fs.readFileSync(file, 'utf8');
  if (!html.includes('id="main-footer"') && file !== path.join('dist', 'index.html')) continue;
  const structured = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].flatMap(match => nodes(JSON.parse(match[1])));
  if (!file.includes(path.sep + 'admin' + path.sep)) {
    assert.ok(html.includes('Available 24/7 for enquiries and support'), file + ': missing visible contact hours');
    pages++;
  }
  for (const node of structured) {
    if (node['@type'] === 'Organization' && node['@id'] === 'https://salowtech.com/#organization' && node.contactPoint) {
      assert.deepEqual(node.contactPoint[0].hoursAvailable, CONTACT_HOURS, file + ': inconsistent contact hours');
      organizations++;
    }
    if (node['@type'] === 'BlogPosting') {
      assert.ok(node.datePublished && !Number.isNaN(Date.parse(node.datePublished)), file + ': missing genuine publication date');
      articles++;
    }
  }
  if (file === path.join('dist', 'index.html')) {
    assert.doesNotMatch(html, /datePublished|dateModified|article:published_time|article:modified_time|<time\b/i, 'Homepage must not gain an article date');
    assert.ok(!structured.some(node => /^(Article|BlogPosting|NewsArticle)$/.test(node['@type'])), 'Homepage must not be an article');
    assert.ok(structured.some(node => node['@type'] === 'Organization' && node.contactPoint), 'Homepage organization is required');
  }
}
assert.ok(pages >= 20 && organizations > 0 && articles > 0, 'Expected public pages, company facts and genuine blog articles');
console.log(`Site facts verified: ${pages} public pages, ${organizations} organization records, ${articles} dated articles; homepage remains undated.`);
