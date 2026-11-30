/**
 * CRM Configuration & Preferences Endpoint
 * Purpose: Manages CRM notification preferences, status definitions, and API keys.
 * Consumers: CRM dashboard frontend.
 * Backend/API: Supabase database (crm_settings table).
 */
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { verifyAdminAuth } = require("../../tools/backend-config.js");
const crm = require("../../tools/crm-backend.js");



function setCorsHeaders(req, res) {
  const origin = req.headers.origin || "";
  const allowedOrigins = ["https://salowtech.com", "https://www.salowtech.com"];
  if (
    allowedOrigins.includes(origin) ||
    (process.env.NODE_ENV !== "production" &&
      (origin.startsWith("http://localhost:") || origin.startsWith("http://127.0.0.1:")))
  ) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  } else {
    res.setHeader("Access-Control-Allow-Origin", "https://salowtech.com");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Admin-Token");
  res.setHeader("Access-Control-Max-Age", "86400");
}


export default async function handler(req, res) {
  setCorsHeaders(req, res);
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "OPTIONS") return res.status(204).end();

  if (!verifyAdminAuth(req)) {
    return res.status(401).json({ error: "Unauthorized: Admin authentication token required" });
  }

  if (req.method === "GET") {
    return res.status(200).json(crm.getSettings());
  }

  if (req.method === "POST") {
    if (process.env.NODE_ENV === "production") return res.status(501).json({ error: "Settings persistence is local-only. Configure production values in environment variables." });
    let data = req.body || {};
    if (typeof req.body === "string") {
      try {
        data = JSON.parse(req.body);
      } catch (parseErr) {
        return res.status(400).json({ error: "Invalid settings payload" });
      }
    }

    try {
      const sanitized = {};
      if (data.adminPhone)
        sanitized.adminPhone = String(data.adminPhone)
          .replace(/[^\d+]/g, "")
          .slice(0, 20);
      if (data.adminFormatted) sanitized.adminFormatted = String(data.adminFormatted).slice(0, 30);
      if (data.adminName) sanitized.adminName = String(data.adminName).replace(/[<>]/g, "").slice(0, 50);
      if (typeof data.notificationsEnabled === "boolean") sanitized.notificationsEnabled = data.notificationsEnabled;
      if (data.webhookVerifyToken) sanitized.webhookVerifyToken = String(data.webhookVerifyToken).slice(0, 64);

      const updated = crm.saveSettings(sanitized);
      return res.status(200).json({ success: true, settings: updated });
    } catch (err) {
      return res.status(400).json({ error: "Invalid settings payload" });
    }
  }

  return res.status(405).json({ error: "Method Not Allowed" });
}
