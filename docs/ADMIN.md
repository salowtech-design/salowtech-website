# Owner admin operations

Production: https://salowtech.com/admin
Verified production release: 67485ed7-8ab6-49dc-b26f-71961f3a3889, 22 November 2026, 19:21 IST. Only the original public tools and footer components changed from c907; owner authentication is byte-identical.

## Current production scope

Production retains the cream/peach reference-based read-only dashboard and the previously verified owner-key authentication backend. The login uses the existing Salowtech logo/mascot and a static frosted-glass card, with sharp text, an opaque fallback and reduced-transparency support. Desktop production login/dashboard pixels were inspected on c907 at 18:56 IST. The current public-only correction had new desktop/360px tools/footer pixel checks.

This release also includes neutral first-party public/chat copy, truthful external-processing disclosure and links to the unchanged detailed privacy policy. Source citations and required security attribution remain. It does not change actual data recipients or claim Salowtech owns the external AI model.

The embedded app retains its design with responsive internal spacing, a 46px composer, 16px input, reachable tabs and an unobstructed mobile chat. Four local viewport cases, including a reduced-height focus simulation, passed. This is not physical-keyboard or physical-device certification. Blog summaries copy locally without sending an AI request.

The isolated /admin-verification page is now deployed. It accepts no owner credentials, creates no owner session and returns no enquiries. Synthetic provider success/failure and actual-CSP checks pass, but real provider success remains unproved. Mandatory admin CAPTCHA is still not enabled in owner sign-in.

Release checks passed lint, 92 automated tests, the 29-page build and a deployment dry-run. Independent deployment readback confirmed 100% activation. The exact account-scoped Workers Scripts Edit token was deleted and independently rejected with HTTP 401. No route operation or new deployment target was used.

This source package records this release. Backup validity is established separately by a dated upload/download/clean-restore receipt, not by this document. Previous verified c907 and 7743 recovery copies are retained locally. Use both ZIP parts and the latest verified receipt when restoring.

## Current production authentication

The existing owner username is ayush. The generated private access key is stored separately, never in source. ADMIN_ACCESS_KEY is an encrypted hosting secret. Preserve it until a tested replacement and recovery path are ready. Never enter a Google, Cloudflare or database password into this panel.

The server checks the owner session on every protected read. Its Secure, HttpOnly, SameSite=Strict cookie expires after 30 minutes without sliding renewal. The browser clears displayed records when the remaining lifetime ends. Sign-out clears the view and later protected reads require sign-in again. Neither enquiry details nor credentials are saved in browser storage.

The panel lists submitted enquiries, searches loaded records and loads older pages. It never contacts anyone or changes enquiry rows. Summary counts describe loaded records, not all-time visitors or customers.

## Request protection

A same-origin GET to /api/security-session issues or reuses a signed 30-minute HttpOnly security cookie and returns its nonce. Application POST requests must include that nonce in X-CSRF-Token. Host, HTTPS, origin and fetch-metadata checks are independent protections. Public submissions also require server-verified Turnstile. CSRF protection is not CAPTCHA, validation, consent or rate limiting.

Owner login and sign-out use the same CSRF helper. Login has a separate rate limiter. This is not a durable five-failure account lockout and this version does not claim MFA or separate team accounts. The isolated provider check has an independent bounded rate-limit key and accepts only a bounded CAPTCHA-token object, never credentials.

## Verification and unfinished work

The unchanged owner backend, tested on c907 at 18:56 IST, loaded exactly all seven baseline enquiry IDs through a real vaulted owner login, with seven rendered rows and a cleared key field. Final sign-out cleared all rows and the next protected read returned 401. Local and session storage remained empty. The earlier recovery archive restore passed 73 tests and a 28-page build. Verify the new pair against its separate dated restore receipt; local working-tree results alone do not prove a downloaded backup. These are bounded checks, not physical-device certification or proof against every attack.

The larger security audit is active. MFA, durable account lockout, narrower application credentials, audit logs, new-device email and three distinct team logins using the company notification email are not complete. No new team accounts or replacement passwords are established by the staged visual work. Ayush will choose all three final passwords through secure collection when the supported account path is ready. Profile photos and company-logo requirements remain owed with the broader CRM; do not assign a photo without grounded ownership.

A separate read-only backup credential, independently encrypted private company snapshot, isolated database restore and daily backup/upload verification exist for the current public-schema scope. Provider-managed auth/storage is excluded and must be revisited when features change.

The live public CSP still permits inline scripts. The newer strict-script CSP work is unfinished. Removing that allowance without migrating inline handlers and accommodating the hosting provider's injected challenge bootstrap can break forms or protection. The current Workers Free plan has a 100,000-request daily limit and 10ms CPU limit, so any HTML nonce middleware must preserve static-asset delivery and be tested for free-tier availability/performance effects. No upgrade is approved or required by this document.

Keep secrets and customer rows out of source archives. Restore both source ZIPs, install from the lockfile, run lint/tests/build, verify required hosting bindings, then verify production behavior before replacing a working release.
