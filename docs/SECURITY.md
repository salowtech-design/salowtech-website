# Security notes

These notes describe Salowtech software, not a security certification. Live checkpoint: release7743bcb0-623d-4c49-8cee-1b15235e04ab, verified22November2026at17:47IST. The working source may include explicitly marked, unpublished changes.

## Runtime controls

- Enquiries are written server-side. A success response requires the database to return the expected inserted reference.
- A Secure, HttpOnly, SameSite=Strict, host-only signed security cookie binds submissions to their security-session nonce. All application POST routes also require the matching CSRF header.
- Public enquiry CAPTCHA checks provider success, hostname, action, nonce and challenge age. There is no production bypass.
- API requests have exact origin/host checks, fixed paths and methods, JSON-object validation and bounded bodies. Provider calls have timeouts and responses are non-cacheable.
- Cloudflare rate-limit bindings use the edge client IP and fail closed when required configuration is absent. Limits are approximate per location, not a globally exact counter or a durable five-failure account lockout.
- The Worker exposes public lead, security-session and chat routes, plus authenticated owner-session and enquiry-read routes. It does not expose an enquiry export, deletion or payment API.
- Protected administrator reads check authentication on the server. The current owner session lasts30minutes without sliding renewal. Browser expiry/sign-out clear displayed records. Credentials and enquiry details are not saved to browser storage.
- Static pages use CSP and other response headers. A private-looking administrator URL or noindex tag is not an authentication control.

## Administrator CAPTCHA staging and recovery

The bound admin_login challenge passed synthetic tests but real provider proof could not be obtained in two bounded browser-profile attempts on22November2026. This did not establish whether human users were affected. The new gate was rolled back to the exact previously tested owner-key, CSRF, rate-limit and session implementation. Public enquiry CAPTCHA is unchanged. The staged admin-challenge source is not bundled or called; it must be proven separately before it can become a required login gate. Point27remains unfinished. There is no runtime fallback or CAPTCHA-bypass switch.

## Database, backups and secrets

Keep production secrets in encrypted server bindings, never source archives or customer-facing code. The configuration template contains no secret values. The application still uses its earlier broad server database credential, which may bypass RLS. Reducing that credential is unfinished and is separate from the restricted backup-reader role.

All three current public application tables have RLS. Database TCP access is not restricted to private server addresses at this checkpoint. TLS and RLS do not make an internet-reachable database a private network.

A separate SELECT-only reader creates independently encrypted snapshots with certificate-verified TLS. The independent recovery key is stored separately from the database password and archives. Daily private upload/download verification is assigned, and an isolated PostgreSQL17 restore matched all seven records and the expected policies. This is a public-schema application backup, not provider-managed authentication/storage coverage or full-project point-in-time recovery. Review inventory and grants before new tables or authentication features are introduced.

See INCIDENT-RECOVERY.md for the current containment, code/data recovery, secret-rotation and reopening procedure. Never test data recovery against production.

Historical SQL migrations are not safe launch scripts for an existing database. Review current policies, take a backup and preserve real enquiries before changing schema or permissions. Source ZIPs must not contain customer exports, environment secrets, browser profiles, session material or the independent recovery secret.

## Remaining limits

The current owner login uses a generated access key. Chosen-password team authentication, MFA, durable lockout, role-based permissions, activity logs, new-device email and the full remaining admin feature set remain unfinished. The staged admin CAPTCHA is not an active live control.

Controls reduce risk. They do not prove legal compliance or prevent every attack. Provider quotas can interrupt forms/chat. Continuous uptime monitoring, durable server logging, provider settings, dependency updates and periodic reviews need their own accurately scoped checks. See the dated release checklist for measured behavior and untested limits.
