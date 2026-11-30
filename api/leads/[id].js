/**
 * Dynamic Lead Parameter Forwarder
 * Purpose: Proxies parameterized Vercel serverless requests (/api/leads/:id) to the core leads handler.
 * Consumers: CRM dashboard and administrative lead detail queries.
 * Backend/API: api/leads.js.
 */
import leadsHandler from "../leads.js";

export default async function handler(req, res) {
  return leadsHandler(req, res);
}
