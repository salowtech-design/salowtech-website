# Salowtech website

Astro website with a Cloudflare Workers API for enquiries and the website's AI project assistant. Production: https://salowtech.com/.

## Restore both ZIPs first

This source is Part1 of a two-part restore set. It is NOT complete on its own.

- Salowtech-source-Part1of2-REQUIRES-media-2026-11-22.zip
- salowtech-media.zip, Part2, six service showcase videos

Extract both into the same parent directory, merging their salowtech folders. See RESTORE-BOTH-ZIPS-FIRST.txt. Together the pair includes all13 videos, images, font licenses, source, tests and dependency lockfile. Secrets, dependencies, generated build output and private enquiry records are excluded.

## Build

Use Node.js22.12 or newer in the Node22 series.

```sh
npm ci
npm run lint
npm test
npm run build
npm run preview
```

The registered production Turnstile public site key is included in src/lib/public-config.mjs. A valid PUBLIC_TURNSTILE_SITE_KEY override is optional. Every build checks all 27 generated HTML pages for the resolved public key and fails if it is absent or inconsistent. Never put server secrets in PUBLIC_ variables. A static preview cannot validate a real enquiry submission. Existing production secret bindings are configured separately through the company hosting account.

## Project map

- src/pages and src/content/blog: routes and articles.
- src/layouts, src/components and src/sections: shared layout and UI.
- src/lib: metadata, structured data, FAQs and site configuration.
- src/scripts and src/styles: browser behavior and styles.
- tools/minify-assets.js: reproducible fingerprinted assets.
- cloudflare/worker.mjs: production API runtime.
- wrangler.jsonc: deployment configuration. Check exact hostname/origin lists before any deployment.
- tests: automated regressions. Mocked tests do not establish live provider health.
- api and tools/server.js: legacy/local adapters, not the current Cloudflare production runtime.
- supabase/migrations: historical schema. Do not apply blindly to an existing database; review and back up first.
- docs: software configuration, security and release checklist.

The latest release keeps the site light under either device setting and includes the approved founder portrait with its original source backed up. The chat has a reviewed, consent-based enquiry card using the protected lead endpoint. Its complete live save was verified after a visitor-side submission on November22: a current backend read confirmed the website-chat source and successful server security verification. The submitted row is preserved. The release checklist separates this live evidence from local mocked tests. Source has68 automated tests and builds28 pages. The owner admin is read-only. The22 November security patch adds signed-cookie CSRF checks, strict field validation and session-expiry clearing. The full security audit, team logins and requested admin design remain in progress. See docs/ADMIN.md. The November22 release checklist records measured checks and remaining limits. Google/Bing submissions have been accepted; daily processing/error follow-through continues, without claiming fresh indexing. A separately encrypted private database snapshot has passed an isolated restore and downloaded-byte verification; daily backup follow-through is arranged for the current public-schema application scope. The light-only declaration also opts out of supporting browsers' forced-dark conversion. Actual Vivo confirmation is still unverified. No ranking, legal-compliance or all-device performance guarantee is made.
