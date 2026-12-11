/**
 * Canonical FAQ Repository
 * Purpose: Single source of truth for visible page FAQs and matching FAQPage JSON-LD schemas.
 * Consumers: Service pages, src/sections/faq/FaqSection.astro, src/lib/schema.ts.
 * Backend/API: None.
 */

export interface FAQEntry {
  question: string;
  answer: string;
}

export const faqsData: Record<string, FAQEntry[]> = {
  home: [
    {
      question: "Is Salowtech affiliated with any other software company?",
      answer: "No. Salowtech (Salow Technologies) is an independent software studio based in Surat, India. Other companies trade under similar-sounding names, and we are not affiliated with any of them."
    },
    {
      question: "What services do you offer?",
      answer: "Websites, mobile apps, CRM, HRM and ERP software, AI chat and voice assistants, and search optimization are available to discuss. Features are agreed for each project."
    },
    {
      question: "What is the difference between CRM, HRM and ERM?",
      answer: "CRM organizes customers, leads and sales. HRM supports people processes such as attendance and payroll. ERP connects business operations such as inventory, accounts and reporting. The appropriate scope depends on your workflow."
    },
    {
      question: "What will the AI and Voice Assistant do for my business?",
      answer: "An assistant can help answer routine questions, collect project details or route requests to staff. Integrations, operating hours and approval rules need to be agreed and tested. AI can make mistakes."
    },
    {
      question: "How much time and cost will my project need?",
      answer: "After requirements are reviewed, the proposal sets out scope, estimates, fees and assumptions. Changes and third-party costs should be agreed before additional work."
    },
    {
      question: "Will the mobile app work on both Android and iOS?",
      answer: "Native and cross-platform options can be discussed for Android and iOS. Device coverage, store requirements and release plans depend on the chosen approach."
    },
    {
      question: "Is my data safe?",
      answer: "Access controls, encryption and backups should be scoped and tested for each deployment. No system can be promised completely secure."
    },
    {
      question: "Do you provide support after launch?",
      answer: "Support, fixes, training and future changes can be included in the project agreement. Confirm coverage, hours, fees and response targets before starting."
    }
  ],
  "ai-voice-assistant": [
    {
      question: "What can Salowtech AI Voice and Chat Assistants do for enterprise operations?",
      answer: "AI chat and voice assistants can support routine questions, lead qualification and handoff workflows. Calendar, CRM or ERP access needs appropriate permissions and testing; important actions should have human approval."
    },
    {
      question: "How human-like is the voice assistant, and what is the latency during phone conversations?",
      answer: "Voice quality and response time depend on the speech models, network, integrations and device. A pilot should test accents, interruptions and handoff before rollout; no fixed latency is guaranteed."
    },
    {
      question: "How is the AI trained on our company's proprietary products and policies?",
      answer: "Retrieval can use approved company documents to help ground answers. It does not eliminate mistakes. Important answers need testing and human review, and private sources need access controls."
    },
    {
      question: "Does the AI Voice Assistant support multiple languages and regional accents?",
      answer: "Language and accent support depends on the selected speech services. Test the languages, vocabulary and accents your users actually use before confirming coverage."
    },
    {
      question: "Can the AI Voice Assistant dial outbound calls for payment reminders or lead qualification?",
      answer: "Outbound calling needs consent, approved scripts, telecom/provider eligibility and applicable legal review. Features, schedules and opt-out handling must be agreed before enabling campaigns."
    },
    {
      question: "How do you prevent data leaks and protect caller confidentiality?",
      answer: "Encryption, transcript retention, redaction and access controls must be specified for the selected providers and deployment. Do not assume recordings are private or that every sensitive detail will be detected automatically."
    }
  ],
  "crm-development": [
    {
      question: "How does a custom Salowtech CRM differ from SaaS tools like Salesforce or HubSpot?",
      answer: "A custom CRM can fit your workflow and offer different ownership and licensing options. Compare implementation, hosting, maintenance and third-party costs with subscription products before deciding."
    },
    {
      question: "Can our custom CRM integrate with Messaging, email, telephony, and accounting systems?",
      answer: "Email, messaging, telephony and accounting integrations can be scoped where providers support them. Availability depends on APIs, permissions, subscriptions and the existing systems."
    },
    {
      question: "How does the CRM help sales teams close deals faster?",
      answer: "Lead scoring, pipeline boards, reminders, quotations and follow-up workflows are options to discuss. Their usefulness depends on data quality and how your team uses them; sales results are not guaranteed."
    },
    {
      question: "What security measures protect our client contact list and deal financials?",
      answer: "CRM controls can include role-based access, encryption and audit records. The exact controls, export permissions and backup plan need to be documented and tested."
    },
    {
      question: "How long does custom CRM deployment take, and how do we migrate existing data?",
      answer: "Timing depends on features, data quality and integrations. Review migration samples, backups, reconciliation and rollback before setting a launch date. Some migrations need a maintenance window."
    },
    {
      question: "Do we own the full source code and data after launch?",
      answer: "Source-code rights, data access, hosting responsibility and third-party licenses are defined in the project agreement. Confirm the handover scope and ongoing costs before starting."
    }
  ],
  "erp-development": [
    {
      question: "What modules are included in a custom Salowtech ERP system?",
      answer: "ERP scope can include inventory, procurement, manufacturing, accounting and reporting. Modules and integrations are selected after reviewing your operations."
    },
    {
      question: "Can the ERP handle multi-branch, multi-warehouse, and multi-currency operations?",
      answer: "Multi-branch, warehouse and currency requirements can be included in scoping. Confirm accounting rules, reconciliation and reporting needs before implementation."
    },
    {
      question: "How do you connect the ERP with factory floor IoT and barcode scanners?",
      answer: "Barcode, RFID, printer and industrial-device integrations depend on the actual hardware, protocols and vendor access. A proof of concept should confirm compatibility."
    },
    {
      question: "How should statutory reporting requirements be reviewed?",
      answer: "Tax and reporting workflows need current requirements, testing and review by qualified advisers. Software alone does not establish legal or accounting compliance."
    },
    {
      question: "What is the typical timeline and methodology for enterprise ERP implementation?",
      answer: "ERP timing depends on modules, data migration, training and dependencies. A phased rollout with acceptance checks can reduce risk; dates are confirmed in the project plan."
    },
    {
      question: "What disaster recovery and backup safeguards are built in?",
      answer: "Backup frequency, recovery objectives, failover and restore testing need to be agreed for the deployment and hosting plan. No universal uptime or recovery SLA is included by default."
    }
  ],
  "hrm-payroll": [
    {
      question: "How does Salowtech HRM automate monthly payroll and tax deductions?",
      answer: "Payroll can support salary rules, deductions, payslips and bank export files. Calculations require current configuration, reconciliation and review by your payroll or tax adviser."
    },
    {
      question: "Can the HRM integrate with biometric fingerprint and facial recognition attendance hardware?",
      answer: "Biometric and mobile attendance integrations depend on device APIs, data access and privacy requirements. Confirm hardware support and employee-data handling before rollout."
    },
    {
      question: "What self-service features are available for employees?",
      answer: "Employee self-service can include payslips, leave, expenses and profile updates. Access roles and approval steps are defined for the project."
    },
    {
      question: "How does the system handle complex shift scheduling and leave policies?",
      answer: "Shift, overtime, leave and approval rules can be configured after your policies are reviewed. Edge cases should be tested with payroll staff before launch."
    },
    {
      question: "How is confidential employee salary and personal data secured?",
      answer: "Payroll access should be restricted by role, with appropriate encryption, audit records and retention controls. The deployed safeguards need verification; no system is risk-free."
    },
    {
      question: "Can the HRM system scale as our workforce expands from 50 to 5,000+ employees?",
      answer: "Capacity depends on architecture, hosting, data volume and workload. Agree a realistic load test and capacity plan rather than assuming a particular employee count will work without degradation."
    }
  ],
  "mobile-app-development": [
    {
      question: "Do you build native iOS, native Android, or cross-platform mobile apps?",
      answer: "Native iOS/Android and cross-platform approaches can be discussed. The choice depends on required hardware access, platform features, maintenance and budget. Frame rates vary by device and workload."
    },
    {
      question: "How do you manage mobile app stores submission and approvals?",
      answer: "Submission preparation can include signing, store metadata, privacy disclosures and review responses. App-store operators decide approvals; no clearance or release date can be guaranteed."
    },
    {
      question: "Can the app function offline with background data synchronization?",
      answer: "Offline storage and synchronization can be designed for suitable workflows. Conflict resolution, retries and duplicate prevention need explicit rules and testing; not every action can safely run offline."
    },
    {
      question: "How do you ensure enterprise-grade mobile security and data privacy?",
      answer: "Mobile controls can include encrypted storage, secure transport, biometric access and threat testing. The right safeguards depend on the app; implementation is not a security certification."
    },
    {
      question: "What backend architecture powers your mobile applications?",
      answer: "Backend choices depend on integrations, data, operational skills and budget. Hosting, database, caching and notification services are agreed for each project."
    },
    {
      question: "What post-launch maintenance and OS update support do you provide?",
      answer: "Maintenance can cover OS changes, API changes, crash review and security fixes. Support hours, response targets, exclusions and fees belong in the project agreement."
    }
  ],
  "seo-and-growth": [
    {
      question: "What does Salowtech's Technical & Organic SEO service encompass?",
      answer: "Search work can include crawlability checks, useful content, metadata, internal links, performance and appropriate structured data. Search engines decide eligibility, indexing and rankings."
    },
    {
      question: "How long does it take to see measurable ranking and organic traffic improvements?",
      answer: "Search changes may take time to be crawled and assessed. Timing and results vary by competition, content and search-engine decisions; no improvement deadline is guaranteed."
    },
    {
      question: "Do you guarantee first-page search rankings for our business?",
      answer: "No. We do not guarantee a search position, traffic level, AI citation or number of leads. Work should be measured with transparent reporting and realistic goals."
    },
    {
      question: "How do you optimize for Core Web Vitals and page experience?",
      answer: "Performance work can address loading, interaction and layout stability. Test agreed pages under stated conditions; scores vary with devices, networks and third-party services."
    },
    {
      question: "Can you help our local business dominate map services and local search?",
      answer: "Local discovery work can include accurate business information, eligible business profiles and useful local content. Profile eligibility, verification and ranking are controlled by the platform."
    },
    {
      question: "What reporting and analytics transparency do you provide?",
      answer: "Reporting can use owner-approved analytics and webmaster tools. Agree the metrics, data access, privacy notices and reporting schedule. This website does not currently enable advertising or analytics trackers."
    }
  ],
  "web-development": [
    {
      question: "What types of websites and web platforms does Salowtech build?",
      answer: "Websites, business web apps, customer portals and commerce workflows can be scoped around your requirements. Technology and design decisions are agreed for each project."
    },
    {
      question: "How do you improve page speed and Core Web Vitals?",
      answer: "We optimize page loading, interaction and layout stability, then test agreed pages and devices. Lighthouse scores and real-user performance vary; no universal score or load-time guarantee applies."
    },
    {
      question: "Will our website be fully responsive and accessible across all devices?",
      answer: "Responsive layouts and accessibility should be tested against an agreed browser/device matrix and accessibility target. No claim of universal compatibility or certification follows from a limited test sample."
    },
    {
      question: "Do you integrate custom APIs, CRM, ERP, and payment gateways?",
      answer: "API and payment integrations can be discussed where vendors support the required access. Eligibility, provider costs, security and testing requirements must be confirmed."
    },
    {
      question: "How long does a custom web development project take to launch?",
      answer: "Launch dates depend on requirements, feedback, integrations and content readiness. The proposal should set milestones, dependencies and acceptance criteria."
    },
    {
      question: "Do we own the full source code and intellectual property?",
      answer: "Ownership, handover, pre-existing components, open-source licenses and ongoing costs are set out in the signed project agreement. Do not assume all third-party rights can be transferred."
    }
  ],
  surat: [
    {
      question: "Can we meet in person if our business is in Surat?",
      answer:
        "Yes, a meeting in Surat can be arranged by appointment. Day-to-day work runs remotely with calls and screen sharing, which is usually faster than travelling for each review. Visits are agreed per project rather than promised on demand."
    },
    {
      question: "Do you only work with businesses in Surat?",
      answer:
        "No. Salowtech is based in Varachha, Surat, and works with businesses across India and overseas. Being in the same city mainly helps with meeting in person and understanding how local trade and manufacturing businesses operate."
    },
    {
      question: "How much does custom software cost for a small business?",
      answer:
        "It depends on how much of the workflow the system has to hold. A first version that replaces a few spreadsheets costs far less than a multi-branch ERP. After a call you get a written scope, milestones and a quote, and third-party costs such as hosting or payment gateways are listed separately."
    },
    {
      question: "Can you work with the software and records we already use?",
      answer:
        "Usually yes, where the current system can export data or offers an API. Tally exports, Excel sheets, Google Sheets and most accounting or e-commerce platforms can be read. What can and cannot be migrated is checked before the scope is fixed."
    }
  ],
  services: [
    {
      question: "What services does Salowtech offer?",
      answer:
        "Salowtech works on seven areas: web development, mobile apps, CRM, ERP, HRM and payroll, AI voice assistants, and technical SEO. Each project is scoped separately, so a typical engagement starts with one or two of these and grows from there."
    },
    {
      question: "Where is Salowtech based, and do you work with clients outside Surat?",
      answer:
        "Salowtech (Salow Technologies) is based in Varachha, Surat, Gujarat, India. Work is done remotely for businesses across India and overseas, with calls and screen sharing for reviews. On-site visits are arranged separately when a project needs them."
    },
    {
      question: "How much does custom software cost?",
      answer:
        "There is no fixed price list, because two projects with the same page count can differ by years of maintenance. After a discovery call you get a written scope, timeline and quote. Hosting, domains, payment gateway fees and app store accounts are usually billed by those providers directly."
    },
    {
      question: "How long does a project take?",
      answer:
        "Timelines depend on scope, integrations, content readiness and how quickly feedback comes back. The proposal sets milestones and what each one depends on, so the launch date is tied to agreed work rather than a guess."
    },
    {
      question: "Who owns the code and the data?",
      answer:
        "Ownership, handover and any third-party or open-source components are set out in the signed project agreement. Where a service runs on your own accounts, those accounts stay in your name."
    },
    {
      question: "How do I start a project with Salowtech?",
      answer:
        "Send a short brief through the contact page or WhatsApp, including what the software should do and any deadline. You get a reply with the questions that matter, then a call, then a written proposal."
    }
  ],
  testimonials: [
    {
      question: "What services do you offer?",
      answer: "Websites, mobile apps, CRM, HRM and ERP software, AI chat and voice assistants, and search optimization are available to discuss. Features are agreed for each project."
    },
    {
      question: "How do you verify the authenticity of client testimonials and metrics?",
      answer: "Client identities, quotes and results require the relevant client permission before publication. A website statement is not independent verification of a result."
    },
    {
      question: 'What does control over custom software involve?',
      answer: "Custom software can offer control over code, data and hosting. Ownership, licenses, access and infrastructure responsibilities depend on the signed agreement and third-party terms."
    },
    {
      question: "How long does an enterprise migration or project kickoff typically take?",
      answer: "Kickoff and migration dates depend on scope, data, integrations and approvals. The project plan should include validation and rollback; zero downtime is not guaranteed."
    },
    {
      question: "Can we connect Salowtech's platforms with our existing hardware and APIs?",
      answer: "Hardware and API connections need compatibility and access checks. Confirm the actual devices, providers and permissions before committing to an integration."
    },
    {
      question: "Is our enterprise client and financial data secure?",
      answer: "Appropriate access roles, encryption, backups and audit records should be agreed and verified for each deployment. Legal requirements need qualified review; a marketing claim is not compliance certification."
    },
    {
      question: "Do you provide support and SLAs after launch?",
      answer: "Post-launch support can be agreed, including hours, response targets, training and change fees. No universal SLA or quarterly upgrade entitlement applies without a project agreement."
    }
  ]
};

export function getFAQPageSchema(pageKey: string, pageUrl: string) {
  const items = faqsData[pageKey];
  if (!items || items.length === 0) return null;

  return {
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer
      }
    }))
  };
}

export default faqsData;
