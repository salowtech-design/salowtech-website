/**
 * Centralized SEO & Metadata Store
 * Purpose: Maintains canonical titles, meta descriptions, and Open Graph attributes for all routes.
 * Consumers: src/layouts/Layout.astro, src/pages/*.astro.
 * Backend/API: None.
 */

export interface PageSEO {
  title: string;
  description: string;
  canonicalPath: string;
  h1: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  keywords?: string;
  noindex?: boolean;
}

export const pagesSEO: Record<string, PageSEO> = {
  home: {
    title: "Salowtech | Salow Technologies - Software, CRM & ERP Development",
    description:
      "Salowtech (Salow Technologies) builds custom software, websites, mobile apps, CRM and ERP systems. Available 24/7 for enquiries and support.",
    canonicalPath: "/",
    h1: "Salow Technologies — Sovereign Enterprise Software Development",
    keywords:
      "Salow Technologies, Salowtech, Salow Tech, sovereign software engineering, custom CRM development, enterprise ERP development, Surat software company"
  },
  services: {
    title: "Sovereign Software Engineering Services | Salowtech",
    description:
      "Explore sovereign software engineering services by Salowtech. Custom ERP, CRM, native mobile apps, web platforms, AI voice agents, and technical SEO growth.",
    canonicalPath: "/services",
    h1: "Services"
  },
  crmDevelopment: {
    title: "Custom CRM Software Development & Automation | Salowtech",
    description:
      "Tailored CRM software built for multi-channel sales pipelines, lead tracking, automated quotations, and Messaging integration. Scale your sales operations.",
    canonicalPath: "/crm-development",
    h1: "CRM Development"
  },
  erpDevelopment: {
    title: "Enterprise Cloud ERP Development Services | Salowtech",
    description:
      "Sovereign cloud ERP systems integrating multi-warehouse inventory, double-entry accounting, and procurement. Automate your enterprise workflows.",
    canonicalPath: "/erp-development",
    h1: "ERP Development"
  },
  webDevelopment: {
    title: "Custom Web Development & Modern Web Apps | Salowtech",
    description:
      "High-performance web apps, custom SaaS portals, and scalable cloud architectures built for speed and security. Discuss your web architecture with us.",
    canonicalPath: "/web-development",
    h1: "Web Development"
  },
  mobileAppDevelopment: {
    title: "Native iOS & Android Mobile App Development | Salowtech",
    description:
      "Engineered native iOS, Android, and Flutter mobile applications with offline sync, clean UX, and planned store submissions. Build your custom mobile app.",
    canonicalPath: "/mobile-app-development",
    h1: "Mobile App Development"
  },
  hrmPayroll: {
    title: "Custom HRM & Payroll Software Development | Salowtech",
    description:
      "Automate biometric attendance, statutory tax calculations, leave workflows, and multi-tier salary disbursements. Book an HRM demo with Salowtech.",
    canonicalPath: "/hrm-payroll",
    h1: "HRM & Payroll"
  },
  aiVoiceAssistant: {
    title: "Conversational AI Voice Assistant Agents | Salowtech",
    description:
      "Low-latency conversational voice bots and automated call assistants for 24/7 customer support and inbound routing. Deploy your custom voice agent.",
    canonicalPath: "/ai-voice-assistant",
    h1: "AI Voice Assistant"
  },
  seoAndGrowth: {
    title: "Technical SEO & Search Growth Engineering | Salowtech",
    description:
      "Technical SEO, Core Web Vitals optimization, and structured search architecture to improve organic search and AI discoverability. Audit your search rank.",
    canonicalPath: "/seo-and-growth",
    h1: "SEO & Growth"
  },
  aboutUs: {
    title: "About Us | Salowtech",
    description:
      "Meet the software architects and systems engineers behind Salowtech. We build long-term sovereign digital infrastructure. Learn about our philosophy.",
    canonicalPath: "/about-us",
    h1: "About Us"
  },
  testimonials: {
    title: "Testimonials | Salowtech",
    description:
      "Client testimonials are coming soon. Contact Salowtech to discuss your software project.",
    canonicalPath: "/testimonials",
    h1: "Testimonials"
  },
  contactUs: {
    title: "Contact Us | Salowtech",
    description:
      "Direct access to Salowtech technical founders and architects. Discuss scope, timelines, and technical requirements. Request a direct consultation.",
    canonicalPath: "/contact-us",
    h1: "Contact Us"
  },
  blog: {
    title: "Engineering Architecture & Software Blog | Salowtech",
    description:
      "Technical guides, architectural blueprints, and engineering analyses on ERPs, CRMs, private AI, and modern web systems. Read our latest articles.",
    canonicalPath: "/blog",
    h1: "Blog"
  },
  salowOs: {
    title: "Salow OS & Salow Browser - First Public Build | Salowtech",
    description:
      "Download the first public build of Salow OS, our operating system built from zero, and Salow Browser. Early by design, with an honest list of what is not finished yet.",
    canonicalPath: "/salow-os",
    h1: "Salow OS & Salow Browser"
  },
  licences: {
    title: "Licences | Salowtech",
    description:
      "Open-source components and asset licences for Salow OS and Salow Browser public builds.",
    canonicalPath: "/licences",
    h1: "Licences"
  },
  privacyPolicy: {
    title: "Privacy Policy | Salowtech",
    description:
      "How this website handles enquiries, security checks, browser storage and optional AI-chat questions.",
    canonicalPath: "/privacy-policy",
    h1: "Privacy Policy"
  },
  termsAndConditions: {
    title: "Terms & Conditions | Salowtech",
    description:
      "Website service information and the project terms to agree before commissioning software work.",
    canonicalPath: "/terms-and-conditions",
    h1: "Terms & Conditions"
  },
  notFound: {
    title: "Page Not Found (404) | Salowtech",
    description:
      "The requested page could not be located on Salowtech. Return to the homepage or contact our engineering team for assistance.",
    canonicalPath: "/404",
    h1: "Woof! This page ran off.",
    noindex: true
  }
} as const;

export const blogArticlesSEO: Record<string, { seoTitle: string; seoDescription?: string }> = {
  "ai-agents-crm-erp-safe-rollout": { seoTitle: "AI Agents for CRM & ERP: Safe Rollout | Salowtech", seoDescription: "A practical AI agent rollout plan for Indian businesses: choose a CRM or ERP workflow, limit access, add human approval, and test failure cases." },
  "ai-voice-assistant-customer-support": {
    seoTitle: "Enterprise AI Voice Assistant Support Guide | Salowtech",
    seoDescription:
      "Plan speech recognition, voice quality, latency tests and human handoff for a business voice-assistant pilot."
  },
  "business-automation-repetitive-tasks": {
    seoTitle: "Business Workflow Automation Systems Guide | Salowtech",
    seoDescription:
      "Practical workflow recipes to automate invoice OCR, lead routing, customer onboarding, and report generation with custom scripts and webhooks."
  },
  "cloud-erp-security-checklist": {
    seoTitle: "Cloud ERP Ledger Security & Compliance Guide | Salowtech",
    seoDescription:
      "Role-Based Access Control (RBAC), immutable audit logging, and cryptographic database vaults engineered for financial and operational resilience."
  },
  "custom-software-cost-india-budget-framework": { seoTitle: "Custom Software Cost in India: Budget Framework | Salowtech", seoDescription: "Size a custom software project before asking for quotes: eight cost drivers, a simple scorecard, milestone payments and a one-page brief." },
  "custom-vs-ready-made-mobile-app": {
    seoTitle: "Custom vs Ready-Made Mobile Apps | Salowtech",
    seoDescription:
      "Compare total cost of ownership, offline performance, hardware integrations, and App Store dominance between bespoke code and template apps."
  },
  "erp-vs-crm-vs-hrm-guide": {
    seoTitle: "ERP vs CRM vs HRM Enterprise Software Guide | Salowtech",
    seoDescription:
      "Confused between supply chain backbones, revenue accelerators, and workforce engines? Here is our comprehensive architectural decision framework."
  },
  "google-seo-ranking-2026": {
    seoTitle: "Modern Website SEO & AI Search Ranking Guide | Salowtech",
    seoDescription:
      "Review crawlability, useful content, metadata and honest measurement for search and AI-search discovery."
  },
  "high-converting-business-website": {
    seoTitle: "High-Converting Business Website Architecture | Salowtech",
    seoDescription:
      "Plan clear service content, usable enquiry forms, accessibility checks and measured website performance."
  },
  "manage-customers-crm-pipeline": {
    seoTitle: "How to Manage Customers with Modern CRM | Salowtech",
    seoDescription:
      "Convert more leads with automated Messaging alerts, instant telephony sync, and predictive pipeline visibility engineered for modern sales squads."
  },
  "omnichannel-customer-support-hub": {
    seoTitle: "Unified Omnichannel Customer Support Hub Guide | Salowtech",
    seoDescription:
      "Break down departmental silos by consolidating client chats, inbound telephony recordings, and email threads into a centralized sovereign timeline."
  },
  "postgresql-timescaledb-financial-vault": {
    seoTitle: "PostgreSQL & TimescaleDB Financial Ledgers | Salowtech",
    seoDescription:
      "Plan transaction safety, audit records, workload tests and recovery for financial workflows."
  },
  "what-is-hrm-software": {
    seoTitle: "What is HRM Software? Complete Enterprise Guide | Salowtech",
    seoDescription:
      "Manual spreadsheets drain hours each month. Discover how sovereign HRM software automates attendance, tax filings, and payroll for growing teams."
  }
};

export default pagesSEO;
