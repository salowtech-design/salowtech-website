/**
 * Topic-specific original SVG heroes for blog posts.
 * Purpose: One illustrated, text-filled hero per post in the site palette.
 * Consumers: components/BlogHero.astro.
 */
const F = 'font-family="Hanken Grotesk, Arial, sans-serif"';
const INK = "#7D3024";
const GREEN = "#0F6848";
const DARK = "#3b2a24";

const t = (x: number, y: number, s: string, o: { size?: number; fill?: string; w?: number; anchor?: string } = {}) =>
  `<text x="${x}" y="${y}" ${F} font-size="${o.size ?? 22}" font-weight="${o.w ?? 600}" fill="${o.fill ?? DARK}"${o.anchor ? ` text-anchor="${o.anchor}"` : ""}>${s}</text>`;
const box = (x: number, y: number, w: number, h: number, fill: string, r = 22, stroke = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="3"` : ""}/>`;
const pill = (x: number, y: number, w: number, s: string, fill: string, ink = INK) =>
  box(x, y, w, 40, fill, 20) + t(x + w / 2, y + 27, s, { size: 20, fill: ink, w: 700, anchor: "middle" });
const tick = (x: number, y: number, fill = "#C8F0D0") =>
  `<circle cx="${x}" cy="${y}" r="16" fill="${fill}"/><path d="M${x - 7} ${y} l5 6 l10 -12" fill="none" stroke="${GREEN}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
const head = (x: number, y: number, w: number, s: string, fill = INK) =>
  `<rect x="${x}" y="${y}" width="${w}" height="64" rx="22" fill="${fill}"/><rect x="${x}" y="${y + 32}" width="${w}" height="32" fill="${fill}"/>` +
  t(x + 28, y + 42, s, { size: 26, fill: "#FFFFFF", w: 700 });
const arrow = (x: number, y: number) =>
  `<path d="M${x} ${y} h46" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${x + 32} ${y - 16} l18 16 l-18 16" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
const list = (x: number, y: number, items: string[], gap = 70, size = 24) =>
  items.map((s, i) => tick(x, y + i * gap) + t(x + 34, y + 8 + i * gap, s, { size })).join("");

const doodles = `<g fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"><path d="M520 540 q15 -14 30 0 t30 0 t30 0 t30 0"/><path d="M1136 505 l8 18 19 2 -14 12 5 19 -18 -10 -17 10 5 -19 -14 -12 19 -2z" transform="translate(-520 -480) scale(0.7)"/><path d="M26 30 v18 M17 39 h18 M180 22 q12 -10 24 2"/></g>`;
const wrap = (bg: string, a: string, b: string, inner: string) =>
  `<rect width="1200" height="560" fill="${bg}"/><circle cx="1110" cy="60" r="150" fill="${a}"/><circle cx="70" cy="520" r="130" fill="${b}"/>${inner}${doodles}`;

const scenes: Record<string, string> = {
  "ai-agents-crm-erp-safe-rollout": wrap("#E2DDFD", "#FFF4BE", "#FFD8EE",
    [["1", "Pilot one task", "Small and low risk"], ["2", "Human review", "People check the output"], ["3", "Widen access", "Only when it works"]]
      .map(([n, a, b], i) => {
        const x = 70 + i * 370;
        return box(x, 120, 340, 260, "#FFFFFF") + box(x + 28, 148, 46, 46, "#FFF4BE", 14) + t(x + 51, 181, n, { size: 28, fill: INK, w: 800, anchor: "middle" }) +
          t(x + 28, 252, a, { size: 28, fill: INK, w: 800 }) + t(x + 28, 292, b, { size: 21 }) + (i < 2 ? arrow(x + 346, 250) : "");
      }).join("") + pill(380, 430, 440, "Rollback plan ready before go-live", "#C8F0D0", GREEN)),

  "ai-voice-assistant-customer-support": wrap("#C8F0D0", "#FFF4BE", "#FFD8EE",
    box(80, 70, 520, 420, "#FFFFFF") + head(80, 70, 520, "Customer call") +
    box(110, 170, 330, 62, "#FAF5EB", 20) + t(134, 210, "Where is my order?", { size: 22 }) +
    box(190, 252, 380, 62, GREEN, 20) + t(214, 292, "Let me check the status.", { size: 22, fill: "#FFFFFF" }) +
    pill(190, 350, 300, "Hand over to a person", INK, "#FFFFFF") +
    box(660, 100, 470, 360, "#FFFFFF") + t(690, 160, "Common questions", { size: 28, fill: INK, w: 800 }) +
    list(702, 220, ["Order status", "Opening hours", "Booking a visit"], 70) + t(690, 430, "A person steps in for the rest", { size: 21, fill: GREEN, w: 700 })),

  "business-automation-repetitive-tasks": wrap("#FFF4BE", "#C8F0D0", "#FFD5C2",
    box(90, 70, 1020, 420, "#FFFFFF") + t(130, 130, "Which tasks are worth automating?", { size: 30, fill: INK, w: 800 }) +
    [["Send invoice reminders", "Automate", "#C8F0D0", GREEN], ["Copy orders to a sheet", "Automate", "#C8F0D0", GREEN], ["Weekly summary email", "Automate", "#C8F0D0", GREEN], ["Negotiate pricing", "Keep human", "#FFD8EE", INK]]
      .map(([s, tag, f, c], i) => box(130, 160 + i * 80, 940, 64, "#FAF5EB", 16) + t(160, 200 + i * 80, s, { size: 24 }) + pill(880, 172 + i * 80, 160, tag, f, c)).join("")),

  "cloud-erp-security-checklist": wrap("#E2DDFD", "#C8F0D0", "#FFF4BE",
    `<path d="M220 100 L350 148 V285 C350 372 290 425 220 462 C150 425 90 372 90 285 V148 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="8"/><path d="M165 280 l40 44 l70 -86" fill="none" stroke="${GREEN}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>` +
    box(470, 80, 670, 400, "#FFFFFF") + t(510, 145, "Security review checklist", { size: 30, fill: INK, w: 800 }) +
    list(526, 215, ["Role-based access", "Backups that are tested", "Audit log switched on", "MFA for admin accounts"], 75, 26)),

  "custom-crm-vs-zoho-hubspot-when-to-build": wrap("#FFD5C2", "#FFF4BE", "#E2DDFD",
    box(60, 90, 480, 390, "#FFFFFF") + head(60, 90, 480, "Ready-made CRM") + list(100, 220, ["Quick to set up", "Low cost to start", "Per-user fees add up"], 80) +
    box(660, 90, 480, 390, "#FFFFFF") + head(660, 90, 480, "Custom CRM", GREEN) + list(700, 220, ["Fits your process", "Your data rules", "Needs build effort"], 80) +
    `<circle cx="600" cy="285" r="44" fill="#FFF4BE" stroke="${INK}" stroke-width="4"/>` + t(600, 297, "vs", { size: 34, fill: INK, w: 800, anchor: "middle" })),

  "custom-software-cost-india-budget-framework": wrap("#FFF4BE", "#FFD8EE", "#C8F0D0",
    [["Scope", "#FFD8EE"], ["Design", "#E2DDFD"], ["Build", "#C8F0D0"], ["Testing", "#FFD5C2"], ["Support", "#FAF5EB"]]
      .map(([s, f], i) => box(90, 80 + i * 86, 400, 74, f as string, 18, INK) + t(290, 127 + i * 86, s as string, { size: 28, fill: INK, w: 800, anchor: "middle" })).join("") +
    box(580, 90, 540, 380, "#FFFFFF") + t(620, 155, "What drives the budget", { size: 30, fill: INK, w: 800 }) +
    list(636, 225, ["Features you need", "Integrations", "Team time", "Ongoing support"], 62)),

  "custom-vs-ready-made-mobile-app": wrap("#C8F0D0", "#E2DDFD", "#FFF4BE",
    [[200, "Ready-made app", ["Fixed screens", "Quick launch", "Limited changes"], INK], [680, "Custom app", ["Your workflow", "Your branding", "Room to grow"], GREEN]]
      .map(([x, title, rows, c]) => {
        const X = x as number;
        return box(X, 40, 320, 490, "#FFFFFF", 44, c as string) + box(X + 110, 56, 100, 12, "#E8E2D6", 6) + t(X + 160, 120, title as string, { size: 25, fill: c as string, w: 800, anchor: "middle" }) +
          (rows as string[]).map((r, i) => box(X + 26, 160 + i * 100, 268, 76, "#FAF5EB", 18) + t(X + 160, 206 + i * 100, r, { size: 22, anchor: "middle" })).join("");
      }).join("")),

  "erp-vs-crm-vs-hrm-guide": wrap("#FAF5EB", "#FFF4BE", "#FFD8EE",
    [["ERP", "Operations", "#FFF4BE", 220], ["CRM", "Customers", "#FFD8EE", 600], ["HRM", "People", "#E2DDFD", 980]]
      .map(([a, b, f, cx]) => `<circle cx="${cx}" cy="240" r="140" fill="${f}" stroke="${INK}" stroke-width="5"/>` + t(cx as number, 262, a as string, { size: 70, fill: INK, w: 800, anchor: "middle" }) + pill((cx as number) - 100, 410, 200, b as string, "#FFFFFF", INK)).join("") +
    t(600, 520, "Start with the system that fixes your biggest daily problem", { size: 24, fill: DARK, anchor: "middle" })),

  "google-seo-ranking-2026": wrap("#E2DDFD", "#C8F0D0", "#FFF4BE",
    box(100, 60, 1000, 84, "#FFFFFF", 42, INK) + `<circle cx="162" cy="100" r="16" fill="none" stroke="${INK}" stroke-width="5"/><path d="M174 112 l16 16" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>` + t(220, 112, "best CRM for a small business", { size: 28 }) +
    box(100, 180, 440, 310, "#C8F0D0") + t(130, 235, "Short answer", { size: 28, fill: GREEN, w: 800 }) +
    t(130, 285, "Start with a ready-made CRM.", { size: 23 }) + t(130, 322, "Build custom software only", { size: 23 }) + t(130, 359, "when it stops fitting.", { size: 23 }) + pill(130, 410, 250, "Clear, direct answer", "#FFFFFF", GREEN) +
    box(580, 180, 520, 310, "#FFFFFF") + t(610, 235, "Page checklist", { size: 28, fill: INK, w: 800 }) + list(626, 295, ["Title matches the question", "Answer near the top", "FAQ and schema added"], 68)),

  "high-converting-business-website": wrap("#FFD8EE", "#FFF4BE", "#C8F0D0",
    box(90, 60, 740, 440, "#FFFFFF") + box(90, 60, 740, 52, "#E8E2D6", 22) + `<circle cx="125" cy="86" r="8" fill="#FFD8EE"/><circle cx="153" cy="86" r="8" fill="#FFF4BE"/><circle cx="181" cy="86" r="8" fill="#C8F0D0"/>` +
    t(130, 190, "Your business, clearly explained", { size: 34, fill: INK, w: 800 }) + t(130, 232, "What you do, who it is for, what to do next.", { size: 22 }) + pill(130, 264, 200, "Get a quote", INK, "#FFFFFF") +
    ["Services", "Proof", "Contact"].map((s, i) => box(130 + i * 230, 350, 210, 110, "#FAF5EB", 18) + t(235 + i * 230, 413, s, { size: 25, fill: INK, w: 800, anchor: "middle" })).join("") +
    [["1  Land", "#FFF4BE"], ["2  Understand", "#E2DDFD"], ["3  Act", "#C8F0D0"]].map(([s, f], i) => box(880, 120 + i * 120, 250, 84, f as string, 20) + t(1005, 173 + i * 120, s as string, { size: 25, fill: INK, w: 800, anchor: "middle" })).join("")),

  "how-to-choose-web-development-company-india": wrap("#C8F0D0", "#FFF4BE", "#E2DDFD",
    box(80, 70, 700, 420, "#FFFFFF") + t(120, 135, "Buyer's checklist", { size: 32, fill: INK, w: 800 }) +
    list(136, 205, ["Work you can verify", "A clear written scope", "Support after launch", "Who owns the code"], 72, 26) +
    `<circle cx="950" cy="240" r="120" fill="#FFFFFF" stroke="${INK}" stroke-width="16"/><path d="M1036 326 l80 84" stroke="${INK}" stroke-width="22" stroke-linecap="round"/>` + tick(950, 240, "#FFF4BE")),

  "manage-customers-crm-pipeline": wrap("#FFF4BE", "#FFD5C2", "#E2DDFD",
    [["New", "#FFF4BE", ["Website form", "Phone call"]], ["Contacted", "#E2DDFD", ["Follow-up Thu"]], ["Quote sent", "#FFD5C2", ["Awaiting reply"]], ["Won", "#C8F0D0", ["Order confirmed"]]]
      .map(([s, f, cards], i) => {
        const x = 60 + i * 285;
        return box(x, 80, 265, 400, "#FFFFFF") + pill(x + 20, 100, 225, s as string, f as string) +
          (cards as string[]).map((c, j) => box(x + 20, 170 + j * 90, 225, 72, "#FAF5EB", 16) + t(x + 132, 215 + j * 90, c, { size: 21, anchor: "middle" })).join("");
      }).join("")),

  "omnichannel-customer-support-hub": wrap("#E2DDFD", "#C8F0D0", "#FFD8EE",
    [["WhatsApp", "#C8F0D0"], ["Voice calls", "#FFF4BE"], ["Email", "#FFD8EE"]].map(([s, f], i) =>
      box(70, 90 + i * 140, 380, 110, "#FFFFFF") + `<circle cx="130" cy="${145 + i * 140}" r="30" fill="${f}"/>` + t(185, 153 + i * 140, s as string, { size: 28, fill: INK, w: 800 }) + arrow(458, 145 + i * 140)).join("") +
    box(540, 90, 590, 380, "#FFFFFF") + head(540, 90, 590, "Support inbox", GREEN) + list(590, 220, ["One view of each customer", "Shared notes", "A named owner per case"], 80)),

  "postgresql-timescaledb-financial-vault": wrap("#FAF5EB", "#E2DDFD", "#C8F0D0",
    [0, 1, 2].map((i) => `<ellipse cx="240" cy="${390 - i * 96}" rx="140" ry="40" fill="${["#FFD5C2", "#FFF4BE", "#C8F0D0"][i]}" stroke="${INK}" stroke-width="5"/>`).join("") +
    `<rect x="100" y="198" width="280" height="196" fill="none"/>` + t(240, 228, "Records", { size: 30, fill: INK, w: 800, anchor: "middle" }) + t(240, 420, "PostgreSQL", { size: 24, fill: INK, w: 700, anchor: "middle" }) +
    box(500, 80, 640, 400, "#FFFFFF") + t(540, 140, "Time-series report", { size: 30, fill: INK, w: 800 }) +
    `<polyline points="550,400 660,340 760,370 870,270 980,300 1090,200" fill="none" stroke="${GREEN}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M550 430 H1090" stroke="#E8E2D6" stroke-width="4"/>` +
    t(550, 462, "Month by month", { size: 20 }) + pill(900, 100, 200, "Audit trail on", "#FFF4BE")),

  "what-is-hrm-software": wrap("#FFD5C2", "#FFF4BE", "#E2DDFD",
    [["Attendance", "Who is in today", "#FFF4BE"], ["Leave", "Requests and balances", "#E2DDFD"], ["Payroll", "Salary runs", "#C8F0D0"], ["Documents", "Offer and joining letters", "#FFD8EE"]]
      .map(([a, b, f], i) => {
        const x = 110 + (i % 2) * 500, y = 80 + Math.floor(i / 2) * 220;
        return box(x, y, 470, 190, "#FFFFFF") + `<circle cx="${x + 70}" cy="${y + 95}" r="40" fill="${f}" stroke="${INK}" stroke-width="4"/>` + t(x + 140, y + 92, a as string, { size: 32, fill: INK, w: 800 }) + t(x + 140, y + 132, b as string, { size: 21 });
      }).join(""))
};

const services: Record<string, string> = {
  web: wrap("#FFF4BE", "#C8F0D0", "#FFD8EE",
    box(80, 70, 700, 420, "#FFFFFF") + box(80, 70, 700, 50, "#E8E2D6", 22) + `<circle cx="112" cy="95" r="8" fill="#FFD8EE"/><circle cx="138" cy="95" r="8" fill="#FFF4BE"/><circle cx="164" cy="95" r="8" fill="#C8F0D0"/>` +
    ["Home", "Services", "Contact"].map((s, i) => pill(420 + i * 120 - 40, 80, 110, s, "#FFFFFF")).join("").replace(/y="80"/g, 'y="75"') +
    t(120, 210, "A website built to load fast", { size: 34, fill: INK, w: 800 }) + t(120, 252, "Clear pages, simple forms, found on search.", { size: 22 }) + pill(120, 284, 200, "Request a quote", INK, "#FFFFFF") +
    ["Fast", "Secure", "Searchable"].map((s, i) => box(120 + i * 215, 370, 195, 90, "#FAF5EB", 18) + t(217 + i * 215, 424, s, { size: 25, fill: INK, w: 800, anchor: "middle" })).join("") +
    box(850, 110, 250, 380, "#FFFFFF", 40, INK) + box(930, 124, 90, 10, "#E8E2D6", 5) + t(975, 190, "Mobile ready", { size: 23, fill: INK, w: 800, anchor: "middle" }) +
    [0, 1, 2].map((i) => box(872, 220 + i * 78, 206, 60, ["#FFF4BE", "#E2DDFD", "#C8F0D0"][i], 14)).join("")),
  crm: wrap("#E2DDFD", "#FFF4BE", "#C8F0D0",
    [["Leads", "Every enquiry saved", "#FFF4BE"], ["Follow-ups", "Next date on each lead", "#FFD8EE"], ["Customers", "History in one place", "#C8F0D0"]]
      .map(([a, b, f], i) => { const x = 70 + i * 380; return box(x, 120, 320, 250, "#FFFFFF") + box(x + 26, 146, 80, 40, f as string, 20) + t(x + 26, 236, a as string, { size: 32, fill: INK, w: 800 }) + t(x + 26, 280, b as string, { size: 21 }) + (i < 2 ? arrow(x + 328, 245) : ""); }).join("") +
    ["Pipeline view", "Reminders", "Reports"].map((s, i) => pill(190 + i * 290, 420, 230, s, "#FFFFFF")).join("")),
  erp: wrap("#C8F0D0", "#FFF4BE", "#E2DDFD",
    [["Inventory", 120, 90], ["Orders", 850, 90], ["Accounts", 120, 390], ["Reports", 850, 390]].map(([s, x, y]) => `<path d="M${(x as number) + 115} ${(y as number) + 35} L600 280" stroke="${INK}" stroke-width="4" stroke-dasharray="4 12" stroke-linecap="round"/>` + box(x as number, y as number, 230, 80, "#FFFFFF") + t((x as number) + 115, (y as number) + 51, s as string, { size: 27, fill: INK, w: 800, anchor: "middle" })).join("") +
    `<circle cx="600" cy="280" r="110" fill="#FFFFFF" stroke="${INK}" stroke-width="6"/>` + t(600, 272, "One", { size: 38, fill: INK, w: 800, anchor: "middle" }) + t(600, 316, "system", { size: 38, fill: INK, w: 800, anchor: "middle" })),
  hrm: wrap("#FFD5C2", "#E2DDFD", "#FFF4BE",
    box(80, 80, 480, 400, "#FFFFFF") + `<circle cx="160" cy="170" r="44" fill="#E2DDFD" stroke="${INK}" stroke-width="4"/>` + t(230, 165, "Employee profile", { size: 28, fill: INK, w: 800 }) + t(230, 200, "Role, team, documents", { size: 21 }) +
    list(124, 290, ["Attendance marked", "Leave approved", "Payroll ready"], 62, 24) +
    box(620, 80, 500, 400, "#FFFFFF") + t(660, 140, "Leave calendar", { size: 28, fill: INK, w: 800 }) +
    Array.from({ length: 21 }, (_, i) => `<rect x="${660 + (i % 7) * 62}" y="${170 + Math.floor(i / 7) * 80}" width="52" height="62" rx="12" fill="${[4, 5, 12, 16].includes(i) ? "#FFD8EE" : [8, 9].includes(i) ? "#C8F0D0" : "#FAF5EB"}"/>`).join("")),
  mobile: wrap("#C8F0D0", "#FFF4BE", "#FFD8EE",
    [["Home", 150, "#FFF4BE"], ["Orders", 440, "#E2DDFD"], ["Profile", 730, "#FFD5C2"]].map(([s, x, f]) => {
      const X = x as number; return box(X, 40, 250, 490, "#FFFFFF", 40, INK) + box(X + 80, 54, 90, 10, "#E8E2D6", 5) + t(X + 125, 118, s as string, { size: 26, fill: INK, w: 800, anchor: "middle" }) +
        [0, 1, 2].map((i) => box(X + 22, 150 + i * 90, 206, 72, i === 0 ? (f as string) : "#FAF5EB", 16)).join("") + box(X + 22, 440, 206, 60, INK, 30) + t(X + 125, 478, "Continue", { size: 22, fill: "#FFFFFF", w: 700, anchor: "middle" });
    }).join("") + pill(1000, 100, 150, "iOS", "#FFFFFF") + pill(1000, 160, 150, "Android", "#FFFFFF")),
  voice: wrap("#E2DDFD", "#C8F0D0", "#FFF4BE",
    box(70, 90, 500, 380, "#FFFFFF") + head(70, 90, 500, "Incoming call", GREEN) + box(100, 190, 320, 62, "#FAF5EB", 20) + t(124, 230, "Can I book a visit?", { size: 22 }) +
    box(170, 272, 370, 62, GREEN, 20) + t(194, 312, "Yes. What day suits you?", { size: 22, fill: "#FFFFFF" }) + pill(170, 372, 280, "Hand over to a person", INK, "#FFFFFF") +
    Array.from({ length: 22 }, (_, i) => `<rect x="${640 + i * 22}" y="${280 - [30, 70, 40, 110, 60, 90, 130, 50, 100, 35, 120, 75, 55, 105, 45, 85, 125, 40, 95, 65, 30, 60][i] / 2}" width="12" rx="6" height="${[30, 70, 40, 110, 60, 90, 130, 50, 100, 35, 120, 75, 55, 105, 45, 85, 125, 40, 95, 65, 30, 60][i]}" fill="${i % 3 ? INK : GREEN}" opacity="0.85"/>`).join("") + t(880, 440, "Answers common questions", { size: 24, fill: INK, w: 800, anchor: "middle" })),
  seo: wrap("#FFF4BE", "#E2DDFD", "#C8F0D0",
    box(90, 60, 1020, 84, "#FFFFFF", 42, INK) + `<circle cx="152" cy="102" r="16" fill="none" stroke="${INK}" stroke-width="5"/><path d="M164 114 l16 16" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>` + t(210, 114, "web development company near me", { size: 28 }) +
    [["Search", "Clear titles", "#FFD8EE"], ["Answers", "Direct replies", "#C8F0D0"], ["AI search", "Structured facts", "#E2DDFD"]].map(([a, b, f], i) => { const x = 90 + i * 215; return box(x, 190, 195, 150, "#FFFFFF") + box(x + 20, 208, 56, 30, f as string, 15) + t(x + 20, 280, a as string, { size: 26, fill: INK, w: 800 }) + t(x + 20, 314, b as string, { size: 19 }); }).join("") +
    box(760, 190, 350, 290, "#FFFFFF") + t(790, 235, "Growth over time", { size: 24, fill: INK, w: 800 }) + `<polyline points="790,430 860,390 920,405 990,340 1050,350 1085,285" fill="none" stroke="${GREEN}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` +
    t(90, 430, "Work that earns trust: real pages, real answers.", { size: 24, fill: DARK, w: 700 }))
};

export function getServiceScene(key: string): string | null {
  return services[key] ?? null;
}

export function getTopicHero(slug: string): string | null {
  return scenes[slug] ?? null;
}
