<div align="center">

<img src="https://raw.githubusercontent.com/salowtech-design/salowtech-website/main/assets/readme/header.svg?v=2" alt="Salowtech - Your growth, our engineering" width="100%"/>

**The source behind [salowtech.com](https://salowtech.com) - the Salowtech studio site.**

![Astro](https://img.shields.io/badge/Astro-7.4-7D3024?logo=astro&logoColor=white)
![Node](https://img.shields.io/badge/Node-22.x-1C1713?logo=nodedotjs&logoColor=white)
![Cloudflare Workers](https://img.shields.io/badge/API-Cloudflare%20Workers-A4503A?logo=cloudflare&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-7D3024?logo=typescript&logoColor=white)

</div>

---

## What this is

Salowtech is a software engineering studio in Surat, Gujarat, India - websites, mobile apps, CRM, HRM and ERP systems, AI chat and voice assistants, and search optimization. This repository holds the full source of the company's public website: the pre-rendered frontend, the serverless API behind its forms and AI assistant, and the content pipeline for its engineering blog.

Production: **https://salowtech.com**

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | Astro 7 (static pre-render), TypeScript, vanilla JS modules |
| Hosting | Vercel (CDN + redirects + security headers via `vercel.json`) |
| API | Cloudflare Workers (`/api/chat`, `/api/leads`, CRM, security session) |
| Database | Supabase (Postgres, migrations in `supabase/migrations`) |
| Protection | Cloudflare Turnstile on every public form |
| Measurement | Google Tag Manager (`GTM-PNTMRLZJ`) |

## What's inside

- **30 pre-rendered routes** - home, about, contact, testimonials, legal, 7 service pages, and a blog with 12 dated engineering articles, all served as static HTML readable without JavaScript.
- **Unified JSON-LD entity graph** (`src/lib/schema.ts`) - Organization, WebSite, Service, BlogPosting, BreadcrumbList, and FAQPage schemas with stable `@id`s, generated per route and serialized into SSR HTML.
- **FAQ system** (`src/lib/faqs.ts`) - one canonical FAQ repository driving both the visible accordions and the matching FAQPage schema, kept verbatim-in-sync by construction.
- **Enquiry + AI assistant pipeline** - Turnstile-protected quote and contact forms posting to the Workers API, plus the website's AI project assistant.
- **Build-time verification** - every build runs `verify-public-config` (form/Turnstile config on all 30 pages) and `verify-site-facts` (page counts, dated articles) and fails loudly on drift.

## Build

Requires Node.js 22.x.

```bash
npm ci
npm run lint
npm test
npm run build    # minify assets, astro build, then both verifiers
npm run preview
```

The registered production Turnstile public site key ships in `src/lib/public-config.mjs`; a valid `PUBLIC_TURNSTILE_SITE_KEY` override is optional.

## Restore note

This source is Part 1 of a two-part restore set. The media archive (Part 2 - service showcase videos, images, font licenses) lives outside this repository. See `RESTORE-BOTH-ZIPS-FIRST.txt`.

---

<div align="center">

**Salowtech** · Varachha, Surat, Gujarat, India · [contact@salowtech.com](mailto:contact@salowtech.com) · [salowtech.com](https://salowtech.com)

</div>
