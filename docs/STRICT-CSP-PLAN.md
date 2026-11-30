# Strict script CSP migration plan (staged, not deployed)

Status: ANALYSIS COMPLETE. Slices 1-2 LANDED (staged, not deployed):
1. ServiceVideoShowcase -> src/scripts/video-showcase.mjs (7 blocks out; real-Chrome proof:
   overlay click hides it and the video plays, zero page errors).
2. Blog articleSummary -> JSON data block + src/scripts/blog-article.mjs (12 blocks out;
   real-Chrome proof: clipboard receives the real summary, truthful status text, zero errors).
34 -> 15 unique inline scripts (275 instances); suite 120/120 after each slice.
Remaining: class A shared set (9 scripts x ~27 pages), class C one-offs (5),
then the drift guard and the CSP flip. Current production and staged CSP keep
`script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com`. This document is the
verified inventory and the stepwise plan to drop `'unsafe-inline'` from script-src.
Style-src `'unsafe-inline'` is out of scope for this item (separate, lower-risk assessment later).

## Verified current state (dist, Nov 23 00:13 IST)

- Inline event handler attributes (`onclick`/`onsubmit`/...): **0** in all 30 built pages.
  The 6748 inventory's 11 occurrences are already gone from the current tree; `core.js`
  binds the quote form (`initLeadForm`), promo overlay (`initPromoControls`) and keyboard
  activation via addEventListener. No handler migration remains.
- Unique inline executable scripts: **34** across 30 pages (hashes recomputed from dist).
- `<script type="application/ld+json">` data blocks are NOT script-src-restricted and stay inline.
- `<script is:inline src=...>` renders an EXTERNAL tag and is CSP-safe already
  (lenis, imm pipeline main/chat-enquiry).

## The 34, by class

A. Shared layout/component blocks, ~27 pages each (9 scripts):
   - Layout.astro:134 `document.documentElement.classList.add("js")` (45 B)
   - Layout.astro:283 GSAP-after-paint loader (1037 B)
   - Layout.astro:315 iframe sanitize (2521 B)
   - Navbar.astro:635 header scroll (764 B) and/or brand-mark (937 B)
   - CookieNotice.astro `<script>` (315 B module, Astro-inlined)
   - smooth-scroll.ts (929 B module, Astro-inlined)
   - page-animations.ts (3612 B module, Astro-inlined)
   - PreviewSheetModal.astro:830 nx-sheet-modal (13514 B)
   - InquiryCapture.astro:27 inquiry-dialog (2448 B)
B. Parameterized per-page blocks:
   - ServiceVideoShowcase: 7 blocks, one per service page, identical body except the
     `id` string (~1380 B each)
   - Blog articles: 12 blocks, identical body except the `articleSummary` JSON (~1.5 KB each)
C. One-off page blocks:
   - 404.astro (22337 B), blog index pills (6109 B), index badges (2715 B),
     index assets map (2325 B), ai-voice tools table (11536 B)

## Migration mechanics per class

A. Extract each body verbatim into `src/scripts/<name>.mjs`, add to the existing
   `tools/minify-assets.js` esbuild pipeline (content-hashed `/js/imm/` output), and replace
   the inline block with `<script is:inline src={assets["<name>"]} defer></script>`.
   For the two Astro-managed TS files (smooth-scroll, page-animations) either move them to
   the same pipeline (esbuild handles TS) or set `vite.build.assetsInlineLimit: 0` and verify
   no other inlining regresses (fonts/CSS data URLs) via a full dist diff. Prefer the pipeline
   move: one mechanism, no vite side effects. The 45 B js-class script must stay
   render-blocking early; an external defer changes timing, so instead fold its one statement
   into the top of the existing external `main` bundle (it guards `.js`-gated CSS only;
   verify no FOUC regression visually).
B. Convert configuration-by-interpolation into configuration-by-data:
   emit `<script type="application/json" class="video-showcase-config">{"id":"..."}</script>`
   (data blocks are CSP-free) or a `data-` attribute on the container, and ship ONE external
   script that reads it. Same pattern for articleSummary.
C. Same extraction as A, one pipeline entry per page script, referenced only by that page.

## CSP flip (after A+B+C all land)

`script-src 'self' https://challenges.cloudflare.com` (drop `'unsafe-inline'`).
Keep everything else in the existing policy unchanged. Admin pages already use a strict
policy (`default-src 'none'; script-src 'self'`) and are unaffected; the new /admin/setup
page complies (external bundle, inline style element covered by style-src).

## Verification gate before any deploy

1. Build + full node suite + lint.
2. New drift guard: a build-time assertion (tools/verify-public-config.mjs or a new test)
   that dist contains ZERO `<script>` blocks with non-whitespace body other than
   application/ld+json or application/json data blocks, and zero inline event handler
   attributes. This makes the CSP flip self-enforcing on future edits.
3. Local browser pass with the strict policy injected as a meta tag (or a local header-
   rewriting server): homepage promo video, quote form submit (Turnstile path), chat widget,
   blog article, one service page, 404. Zero CSP violation console messages; all interactions
   work. Attach screenshots at closeout.
4. Cloudflare edge check after deploy: confirm no edge-injected script (Turnstile challenge
   bootstrap, Zaraz/analytics if ever enabled) breaks; the docs warning about provider-
   injected bootstrap is why the first deploy keeps a rollback-ready `_headers` and is
   verified on the live site within minutes of release.
5. Workers Free limits: this plan adds NO worker middleware (pure static externalization),
   so the 100k req/day and 10 ms CPU constraints are unaffected. The nonce-middleware
   alternative was rejected for exactly those limits.

## Risks / honest limits

- Real-provider Turnstile rendering under the strict policy still needs live verification
  post-deploy (item 4); locally it is stubbed or fixture-based.
- Third-party pixels added later (none today) would each need script-src review.
- Reordering script loads can change behavior subtly; the browser pass in item 3 is the gate.

## Completion state (Nov 23 ~01:25 IST, staged only)

All inline executable scripts externalized into the immutable /js/imm/ pipeline (promo page uses a
versioned public/js/salowtech-promo.js). The single remaining inline script is the 57-byte js-class
bootstrap in src/layouts/Layout.astro, pinned as
'sha256-ZnYJX5ypMaaAhxxWhSEjbMkhO2A9yPmbzEQH3LFaITA=' in script-src. 'unsafe-inline' removed from
script-src in public/_headers and vercel.json; the Turnstile origin (challenges.cloudflare.com) is
kept for the admin-verification flow and any Cloudflare-injected challenge. style-src keeps
'unsafe-inline' deliberately: the Layout critical-CSS block and per-element style attributes rely on
it (scripts were the audit target).

Enforced-CSP browser proof (dist served locally with the strict header applied): home, blog,
about-us, promo, service, contact pages - zero CSP violations, zero page errors; personas lazy-load,
badge animation, blog pills, promo animation and contact forms all functional. Drift guard:
tests/strict-csp-drift.test.mjs pins the allow-list, the handler/URL ban, and header sync.
Suite 124/124. Ships with the next gated production release; production currently unchanged.
