import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { AVAILABILITY_LABEL, CONTACT_HOURS } from '../src/lib/business-hours.mjs';
import { COMPANY_KNOWLEDGE } from '../tools/chat-knowledge.mjs';

const read = name => fs.readFileSync(new URL('../' + name, import.meta.url), 'utf8');

test('owner-confirmed contact availability covers all seven full days without a response SLA', () => {
  assert.equal(AVAILABILITY_LABEL, 'Available 24/7');
  assert.deepEqual(CONTACT_HOURS.dayOfWeek, ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']);
  assert.equal(CONTACT_HOURS.opens, '00:00');
  assert.equal(CONTACT_HOURS.closes, '23:59');
  assert.equal(CONTACT_HOURS['@type'], 'OpeningHoursSpecification');
  assert.ok(Object.isFrozen(CONTACT_HOURS));
  assert.ok(COMPANY_KNOWLEDGE.includes(AVAILABILITY_LABEL));
  assert.match(COMPANY_KNOWLEDGE, /does not promise an instant response/);
});

test('visible contact availability and structured data use the company facts', () => {
  assert.match(read('src/components/Footer.astro'), /siteConfig\.contact\.availability/);
  assert.match(read('src/sections/contact/ContactSection.astro'), /Available 24\/7 for enquiries and support/);
  assert.match(read('src/lib/schema.ts'), /hoursAvailable: siteConfig\.contact\.hoursAvailable/);
  assert.match(read('package.json'), /verify-site-facts\.mjs/);
});

test('homepage has no article date claims while genuine blog publication dates remain', () => {
  const source = read('src/lib/schema.ts');
  const home = source.split('export function getHomeSchema()')[1].split('export function getServicesHubSchema()')[0];
  assert.doesNotMatch(home, /datePublished|dateModified|BlogPosting|NewsArticle/);
  assert.match(source, /datePublished:/);
  assert.match(source, /dateModified:/);
  assert.doesNotMatch(read('src/pages/index.astro'), /<time|article:published_time|datePublished|dateModified/);
});
