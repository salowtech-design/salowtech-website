# November 22 release changes

Current production release: 669bf032. See RELEASE-CHECKLIST-2026-11-22.md for evidence and limits.

- Removed automatic dark appearance. The site keeps its light palette under either device setting, with the existing motion and media.
- Published the exact approved v5 founder portrait. Preserved the original at src/assets/originals/founder_1_blacktee-original.jpg.
- Added the reviewed chat enquiry card with name, phone or email, project details and explicit consent. Contact fields use /api/leads, not /api/chat; chat history is not included.
- Added backend consent/message validation for website-chat submissions. Kept the existing security session, Turnstile, origin checks, rate limits and durable-save requirements. No new database schema or outbound notification was added.
- Success requires a 201 response, explicit storage confirmation and a returned lead reference. Failures keep the draft and do not claim success. The new card has consent, failed-save, confirmed mocked-save and repeat-submit checks.
- Source has 49 tests and builds 27 pages. The public Turnstile default and generated-page guard remain included.
- Chromium, Firefox and WebKit passed 24 live route/width/engine cases with paired light/dark device comparisons. The site remains light. No page-script error, missing image or measured horizontal overflow was found in these checks.
- The live protected chat save is verified by a visitor-side submission at14:50 IST on November22 and a current backend read confirming the website-chat source and server verification=true. That submitted row is preserved. Earlier test-browser challenge timeouts did not create rows, claim success or bypass protection. The current total is seven, with no database writes made during verification.
- The earlier protected Contact test succeeded before this release. The labelled test row was removed then, without changing original enquiries. This is not proof of the new chat save.
- Earlier polish retained: clearer service-card phone strokes, moving beam effects, restored showcase videos, navigation CTA, menu scrolling, footer motion, self-hosted fonts and no-JavaScript fallback.
- Restore requires both ZIPs. The current downloaded pair passes a fresh install, lint, 49 tests, a 27-page build and the public-key guard. All 13 source videos are present.

Lighthouse values in the checklist are older measurements, not benchmarks rerun after this release. Direct physical Oppo/Apple testing and authenticated Search Console setup remain unverified.
