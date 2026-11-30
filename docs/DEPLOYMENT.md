# Deployment configuration

Production: https://salowtech.com/.

The production runtime is cloudflare/worker.mjs with static assets and API routing defined in wrangler.jsonc. Only /api/* should run worker-first. Setting run_worker_first to true for every route can use additional function quota.

## Build-time public value

- PUBLIC_TURNSTILE_SITE_KEY is an optional override for the registered public widget key included in src/lib/public-config.mjs. The production default is used when no override is supplied. The post-build check validates every generated page and rejects missing or mismatched configuration. The server-side secret is separate.

## Server-only secret bindings

Set these through the hosting provider's secret interface, never in source control or PUBLIC_ variables:

- SESSION_SIGNING_SECRET, a securely generated signing value of at least32 characters.
- TURNSTILE_SECRET_KEY, matching the registered widget.
- SUPABASE_SECRET_KEY, server-only access for the configured database.
- GROQ_API_KEY, the website chatbot provider key.

- ADMIN_ACCESS_KEY, the existing generated owner access key. Preserve it through routine deployments until a verified replacement and recovery route exist.

## Non-secret variables

- SUPABASE_URL
- ALLOWED_HOSTNAMES
- LEAD_ALLOWED_ORIGINS
- TURNSTILE_ALLOWED_HOSTNAMES
- CHAT_ENABLED

Use exact origins and hostnames. Do not use wildcard origins, test tokens or CAPTCHA bypasses on production. The registered widget must allow the deployed hostname.

## Build and deployment

After restoring both ZIPs, install dependencies, run tests/lint and run npm run build. Supply a public-key override only when deliberately using another registered widget and matching server secret/hostname settings. The project deploy command is:

```sh
npx wrangler deploy --config wrangler.jsonc
```

Inspect the configuration and intended production target before running it. Preserve existing secret bindings and route/DNS settings. Keep a known-good recovery copy. Review deployments must remain noindex; do not copy review configuration over production.

Verify production pages, forms, chat, HTTPS/www redirects, canonical URLs, sitemap, robots,404 behavior and security headers after changes. A real form check must confirm a durable saved enquiry before claiming success. Preserve real enquiries. Provider and hosting quotas can interrupt API features; inspect current account limits before changing plans.

Google and Bing submissions have been accepted and are in daily processing/error follow-through. Submission acceptance is not proof of fresh indexing or ranking.

## References

- https://developers.cloudflare.com/workers/static-assets/binding/
- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/
