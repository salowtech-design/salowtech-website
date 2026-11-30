/**
 * Leads Ingestion & Management Endpoint
 * Purpose: Handles POST submission of prospective client inquiries, Turnstile validation, and CRM persistence.
 * Consumers: QuoteForm.astro, PreviewSheetModal.astro, external CRM webhooks.
 * Backend/API: Supabase database (leads table), Turnstile server verification.
 */
import securitySession from '../tools/security-session.js';
import turnstileVerify from '../tools/turnstile-verify.js';
import backendConfig from '../tools/backend-config.js';
import crm from '../tools/crm-backend.js';
import requestGuard from '../tools/request-guard.js';
const {readSession} = securitySession;
const {verifyTurnstile} = turnstileVerify;
const {verifyAdminAuth, SUPABASE_URL, SUPABASE_KEY, supabaseHeaders} = backendConfig;
const {allowedOrigins, requestError, clientIp:trustedIp} = requestGuard;

// In-memory sliding window rate limiter
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 20;

function checkRateLimit(ip) {
  const now = Date.now();
  for (const [key, value] of rateLimitMap) if (now - value.firstSeen > RATE_LIMIT_WINDOW_MS) rateLimitMap.delete(key);
  if (!rateLimitMap.has(ip) && rateLimitMap.size >= 10000) return false;
  const record = rateLimitMap.get(ip) || { count: 0, firstSeen: now };
  if (now - record.firstSeen > RATE_LIMIT_WINDOW_MS) {
    record.count = 1;
    record.firstSeen = now;
    rateLimitMap.set(ip, record);
    return true;
  }
  if (record.count >= MAX_REQUESTS_PER_WINDOW) {
    return false;
  }
  record.count += 1;
  rateLimitMap.set(ip, record);
  return true;
}

function setCorsHeaders(req, res) {
  const origin = req.headers.origin || "";
  const origins = allowedOrigins();
  if (
    origins.includes(origin) ||
    (process.env.NODE_ENV !== "production" &&
      (origin.startsWith("http://localhost:") || origin.startsWith("http://127.0.0.1:")))
  ) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  } else {
    res.setHeader("Access-Control-Allow-Origin", "https://salowtech.com");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Admin-Token, apikey");
  res.setHeader("Access-Control-Max-Age", "86400");
}


function extractLeadId(req, data = {}) {
  if (req.query && req.query.id) return String(req.query.id).trim();
  if (data && data.id) return String(data.id).trim();
  try {
    const urlObj = new URL(req.url, "http://localhost");
    const paramId = urlObj.searchParams.get("id");
    if (paramId) return paramId.trim();
    const parts = urlObj.pathname.split("/").filter(Boolean);
    const lastPart = parts[parts.length - 1];
    if (lastPart && lastPart !== "leads" && /^[a-zA-Z0-9_-]+$/.test(lastPart)) {
      return lastPart.trim();
    }
  } catch (_) {}
  return null;
}

function sanitizeText(str, maxLength = 255) {
  if (typeof str !== "string") return "";
  return str.replace(/[<>]/g, "").trim().slice(0, maxLength);
}

function isValidPhone(phone) {
  if (!phone || typeof phone !== "string") return false;
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return false;
  if (/^(\d)\1+$/.test(digits)) return false; // Reject repeated digits like 0000000000
  return true;
}

function isValidEmail(email) {
  if (!email || typeof email !== "string") return false;
  const regex =
    /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  return regex.test(email) && email.length <= 100;
}

export default async function handler(req, res) {
  setCorsHeaders(req, res);
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (['POST','PATCH'].includes(req.method)) {
    const rejected=requestError(req,{requireOrigin:req.method==='POST'});
    if(rejected)return res.status(rejected.status).json({error:rejected.error});
  }
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    if (req.method !== "POST" && !verifyAdminAuth(req)) return res.status(401).json({ error: "Unauthorized" });
    return res.status(503).json({ error: "Lead storage is not configured. Please contact us directly." });
  }

  // 1. GET /api/leads — Protected Admin Endpoint
  if (req.method === "GET") {
    if (!verifyAdminAuth(req)) {
      return res.status(401).json({ error: "Unauthorized: Administrative access token required" });
    }

    try {
      if (SUPABASE_URL && SUPABASE_KEY) {
        const resp = await fetch(`${SUPABASE_URL}/rest/v1/leads?select=*&order=created_at.desc`, {
          signal: AbortSignal.timeout(8000),
          headers: supabaseHeaders()
        });
        if (resp.ok) {
          const leads = await resp.json();
          const normalizedLeads = leads.map((l) => ({
            id: l.id,
            createdAt: l.created_at,
            name: l.name,
            phone: l.phone,
            email: l.email,
            service: l.service,
            sourcePage: l.source_page || l.sourcePage,
            message: l.message,
            status: l.status,
            recaptchaVerified: l.recaptcha_verified,
            recaptchaScore: l.recaptcha_score,
            notes: l.notes || [],
            adminWhatsAppUrl: l.admin_whatsapp_url,
            clientChatUrl: l.client_chat_url
          }));

          const total = normalizedLeads.length;
          const newCount = normalizedLeads.filter((l) => l.status === "New").length;
          const contacted = normalizedLeads.filter((l) => l.status === "Contacted").length;
          const inDiscussion = normalizedLeads.filter((l) => l.status === "In Discussion").length;
          const closedWon = normalizedLeads.filter((l) => l.status === "Closed Won").length;
          const conversionRate = total > 0 ? ((closedWon / total) * 100).toFixed(1) : "0";

          return res.status(200).json({
            leads: normalizedLeads,
            stats: {
              total,
              newCount,
              contacted,
              inDiscussion,
              closedWon,
              conversionRate: `${conversionRate}%`
            },
            settings: crm.getSettings()
          });
        }
      }
    } catch (e) {
      console.warn("Supabase fetch failed, falling back to local CRM:", e.message);
    }

    if (process.env.NODE_ENV === "production") return res.status(503).json({ error: "Lead storage unavailable" });
    return res.status(200).json({
      leads: crm.getLeads(),
      stats: crm.getStats(),
      settings: crm.getSettings()
    });
  }

  // 2. POST /api/leads — Public Intake with Anti-Spam & Supabase Persistence
  if (req.method === "POST") {
    const clientIp = trustedIp(req);

    if (!checkRateLimit(clientIp)) {
      return res
        .status(429)
        .json({ error: "Too many requests. Please wait a few minutes before submitting another inquiry." });
    }

    let data = req.body || {};
    if (typeof req.body === "string") {
      try {
        data = JSON.parse(req.body);
      } catch (parseErr) {
        return res.status(400).json({ error: "Invalid JSON payload" });
      }
    }

    try {
      if (!data || typeof data !== "object" || Array.isArray(data)) return res.status(400).json({ error: "Invalid payload" });
      // Honeypot Trap Defense: Silently drop bot submissions
      const honeypot = data._gotcha || data.website_hp || data.company_url || data.bot_field || data.url2;
      if (honeypot && String(honeypot).trim().length > 0) {
        return res.status(200).json({ success: true, message: "Inquiry received" });
      }

      // Input Validation
      const rawName = sanitizeText(data.name, 100);
      const rawPhone = String(data.phone || "").trim();
      const rawEmail = String(data.email || "")
        .trim()
        .toLowerCase();
      const rawMessage = sanitizeText(data.message, 2000);
      const rawService = sanitizeText(data.service, 100) || "Enterprise Consultation";
      const rawSource = sanitizeText(data.sourcePage || data.source_page, 100) || "website";

      if (!rawName || rawName.length < 2) {
        return res.status(400).json({ error: "Valid Name is required (minimum 2 characters)" });
      }
      if (rawPhone && !isValidPhone(rawPhone)) {
        return res.status(400).json({ error: "Valid Phone Number is required (10-15 digits)" });
      }
      if (!rawPhone && !rawEmail) {
        return res.status(400).json({ error: "Either Phone or Email is required" });
      }
      if (rawEmail && !isValidEmail(rawEmail)) {
        return res.status(400).json({ error: "Valid Email Address format is required" });
      }

      let expectedHostname = '';
      try { expectedHostname = new URL(req.headers.origin).hostname; } catch { /* Denied below. */ }
      const session = readSession(req.headers.cookie);
      if (!session) return res.status(403).json({ error: 'Security session expired or cookies are blocked. Please retry.' });
      const recaptchaVerified = await verifyTurnstile(data.turnstileToken, expectedHostname, session.nonce);
      const recaptchaScore = null; // Legacy column, Turnstile does not issue a score.
      if (!recaptchaVerified) return res.status(400).json({ error: "Security verification failed. Please retry or contact us directly." });

      const payload = {
        name: rawName,
        phone: rawPhone,
        email: rawEmail,
        message: rawMessage,
        service: rawService,
        sourcePage: rawSource,
        recaptchaVerified,
        recaptchaScore
      };

      // Create lead via CRM helper
      let localResult;
      try {
        localResult = crm.createLead(payload);
      } catch (crmErr) {
        console.warn("Local CRM backend fallback:", crmErr.message);
        const fallbackLead = {
          id: `LEAD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
          createdAt: new Date().toISOString(),
          name: rawName,
          phone: rawPhone,
          email: rawEmail,
          message: rawMessage,
          service: rawService,
          sourcePage: rawSource,
          status: "New",
          recaptchaVerified,
          recaptchaScore,
          notes: []
        };
        localResult = {
          lead: fallbackLead,
          adminWhatsAppUrl: crm.generateWhatsAppAlertUrl(fallbackLead),
          clientChatUrl: crm.generateClientGreetingUrl(fallbackLead),
          adminPhone: "+91 63517 88935"
        };
      }

      const lead = localResult.lead;
      let supabaseSynced = false;
      let supabaseError = null;

      // Primary Persistence: Insert directly into Supabase 'leads' table
      if (SUPABASE_URL && SUPABASE_KEY) {
        try {
          const supabasePayload = {
            id: lead.id,
            created_at: lead.createdAt,
            name: lead.name,
            phone: lead.phone,
            email: lead.email || "",
            service: lead.service || "Enterprise Consultation",
            source_page: lead.sourcePage || "website",
            message: lead.message || "",
            status: "New",
            recaptcha_verified: lead.recaptchaVerified,
            recaptcha_score: lead.recaptchaScore,
            notes: lead.notes || [],
            admin_whatsapp_url: lead.adminWhatsAppUrl || "",
            client_chat_url: lead.clientChatUrl || ""
          };

          const supaRes = await fetch(`${SUPABASE_URL}/rest/v1/leads`, {
            method: "POST",
            signal: AbortSignal.timeout(8000),
          headers: supabaseHeaders({ "Content-Type": "application/json", Prefer: "return=representation" }),
            body: JSON.stringify(supabasePayload)
          });

          if (supaRes.ok) {
            supabaseSynced = true;
            console.log(`[Supabase] Lead ${lead.id} successfully recorded into database.`);
          } else {
            const errBody = await supaRes.text();
            supabaseError = errBody;
            console.error("[Supabase] Insert failed:", supaRes.status);
          }
        } catch (supaErr) {
          supabaseError = supaErr.message;
          console.error("[Supabase] Network/connection error:", supaErr.message);
        }
      }

      if (!supabaseSynced) return res.status(503).json({ error: "We could not save your inquiry. Please try again or contact us directly." });
      return res.status(201).json({
        success: true,
        database: {
          synced: supabaseSynced,
          error: supabaseError ? "Supabase write error" : null
        },
        recaptcha: { verified: recaptchaVerified, score: recaptchaScore },
        ...localResult
      });
    } catch (err) {
      console.error("Create lead error:", err);
      return res.status(500).json({ error: "Internal Server Error" });
    }
  }

  // 3. PATCH /api/leads — Protected Admin Endpoint
  if (req.method === "PATCH") {
    if (!verifyAdminAuth(req)) {
      return res.status(401).json({ error: "Unauthorized: Administrative access token required" });
    }

    try {
      let data = req.body;
      if (typeof req.body === "string") {
        try {
          data = JSON.parse(req.body);
        } catch (parseErr) {
          return res.status(400).json({ error: "Invalid JSON payload" });
        }
      }
      data = data || {};

      const rawId = extractLeadId(req, data);
      if (!rawId || !/^[a-zA-Z0-9_-]+$/.test(rawId)) {
        return res.status(400).json({ error: "Valid Lead ID required" });
      }

      const leadId = String(rawId).trim();
      let supaUpdated = false;
      let supaLead = null;

      if (SUPABASE_URL && SUPABASE_KEY) {
        const patchData = {};
        if (data.status) patchData.status = sanitizeText(data.status, 50);
        if (data.name) patchData.name = sanitizeText(data.name, 100);
        if (data.phone && isValidPhone(data.phone)) patchData.phone = String(data.phone).trim();
        if (data.email && isValidEmail(data.email)) patchData.email = String(data.email).trim().toLowerCase();
        if (data.note) {
          try {
            const getRes = await fetch(
              `${SUPABASE_URL}/rest/v1/leads?id=eq.${encodeURIComponent(leadId)}&select=notes`,
              {
                signal: AbortSignal.timeout(8000),
          headers: supabaseHeaders()
              }
            );
            if (getRes.ok) {
              const rows = await getRes.json();
              const existingNotes = (rows && rows[0] && rows[0].notes) || [];
              existingNotes.push({ date: new Date().toISOString(), text: sanitizeText(data.note, 500) });
              patchData.notes = existingNotes;
            }
          } catch (_) {}
        }

        try {
          const patchRes = await fetch(`${SUPABASE_URL}/rest/v1/leads?id=eq.${encodeURIComponent(leadId)}`, {
            method: "PATCH",
            signal: AbortSignal.timeout(8000),
          headers: supabaseHeaders({ "Content-Type": "application/json", Prefer: "return=representation" }),
            body: JSON.stringify(patchData)
          });
          if (patchRes.ok) {
            const updatedRows = await patchRes.json();
            if (updatedRows && updatedRows.length > 0) {
              supaUpdated = true;
              supaLead = updatedRows[0];
            }
          }
        } catch (supaErr) {
          console.warn("[Supabase PATCH error]:", supaErr.message);
        }
      }

      if (!supaUpdated && process.env.NODE_ENV === "production") return res.status(503).json({ error: "Lead update was not confirmed" });
      const updated = crm.updateLead(leadId, data);
      if (!updated && !supaUpdated) {
        return res.status(404).json({ error: "Lead not found" });
      }

      return res.status(200).json({ success: true, lead: updated || supaLead });
    } catch (err) {
      return res.status(500).json({ error: "Internal Server Error" });
    }
  }

  // 4. DELETE /api/leads — Protected Admin Endpoint
  if (req.method === "DELETE") {
    if (!verifyAdminAuth(req)) {
      return res.status(401).json({ error: "Unauthorized: Administrative access token required" });
    }

    try {
      const rawId = extractLeadId(req);
      if (!rawId || !/^[a-zA-Z0-9_-]+$/.test(rawId)) {
        return res.status(400).json({ error: "Valid Lead ID required" });
      }

      const leadId = String(rawId).trim();
      let supaDeleted = false;

      if (SUPABASE_URL && SUPABASE_KEY) {
        try {
          const delRes = await fetch(`${SUPABASE_URL}/rest/v1/leads?id=eq.${encodeURIComponent(leadId)}`, {
            method: "DELETE",
            signal: AbortSignal.timeout(8000),
          headers: supabaseHeaders({ Prefer: "return=representation" })
          });
          if (delRes.ok) {
            const deletedRows = await delRes.json();
            if (deletedRows && deletedRows.length > 0) {
              supaDeleted = true;
            }
          }
        } catch (supaErr) {
          console.warn("[Supabase DELETE error]:", supaErr.message);
        }
      }

      if (!supaDeleted && process.env.NODE_ENV === "production") return res.status(503).json({ error: "Lead deletion was not confirmed" });
      const localDeleted = crm.deleteLead(leadId);
      if (!localDeleted && !supaDeleted) {
        return res.status(404).json({ error: "Lead not found" });
      }

      return res.status(200).json({ success: true });
    } catch (err) {
      return res.status(500).json({ error: "Internal Server Error" });
    }
  }

  return res.status(405).json({ error: "Method Not Allowed" });
}

export { handler };
