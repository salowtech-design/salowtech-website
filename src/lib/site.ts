/**
 * Site Global Configuration
 * Purpose: Holds domain constants, founder profiles, social links, contact info, and navigation items.
 * Consumers: Layouts, headers, footers, schema generators, and sitemaps.
 * Backend/API: None.
 */

import { AVAILABILITY_LABEL, CONTACT_HOURS } from "./business-hours.mjs";
import { canonicalWhatsAppLink, WHATSAPP_NUMBER } from "./whatsapp.mjs";

export const siteConfig = {
  name: "Salow Technologies",
  brandName: "Salowtech",
  legalName: "Salow Technologies",
  alternateNames: ["Salowtech", "Salow Tech", "Salow Technologies India"],
  tagline: "Sovereign Software Platforms for India",
  siteUrl: "https://salowtech.com",
  contact: {
    availability: AVAILABILITY_LABEL,
    hoursAvailable: CONTACT_HOURS,
    email: "contact@salowtech.com",
    phone: "+91 63517 88935",
    phoneRaw: "+916351788935",
    phoneTel: "tel:+916351788935",
    address: {
      city: "Surat",
      state: "Gujarat",
      country: "India",
      countryCode: "IN"
    },
    whatsapp: {
      number: WHATSAPP_NUMBER,
      url: canonicalWhatsAppLink("Hi Salowtech, I want to discuss a project"),
      directUrl: canonicalWhatsAppLink()
    }
  },
  social: {
    youtube: "https://youtube.com/@salowtech",
    linkedin: "https://linkedin.com/company/salowtech",
    x: "https://x.com/salowtech",
    github: "https://github.com/salowtech-design",
    githubRepo: "https://github.com/salowtech-design/salow-tech",
    instagram: "https://instagram.com/salowtechnologies",
    clutch: "https://clutch.co/profile/salowtech",
    goodfirms: "https://www.goodfirms.co/company/salow-technologies",
    themanifest: "https://themanifest.com/company/salowtech",
    capterra: "https://www.capterra.com/p/10299537/Salowtech/",
    getapp: "https://www.getapp.com/all-software/a/salowtech/",
    trustpilot: "https://www.trustpilot.com/review/salowtech.com",
    techbehemoths: "https://techbehemoths.com/company/salowtech"
  },
  meta: {
    defaultTitle: "Salowtech | Salow Technologies - Software Platforms & Enterprise Systems",
    defaultDescription:
      "Salowtech (also searched as Salotech, Solotech or Salow Tech) builds custom software, websites, mobile apps, CRM and ERP systems. Available 24/7 for enquiries and support.",
    defaultKeywords:
      "Salow Technologies, Salowtech, Salow Tech, custom software development company India, enterprise ERP software development, custom CRM development, HRM payroll software India, native mobile app development, conversational AI voice assistant, enterprise software architecture, Surat, Bangalore",
    defaultOgImage: "https://salowtech.com/assets/salowtech_logo_square.png"
  }
} as const;

export default siteConfig;
