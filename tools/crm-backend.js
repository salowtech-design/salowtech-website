const fs = require('fs');
const path = require('path');
const os = require('os');

let DATA_DIR = process.env.CRM_DATA_DIR || path.join(__dirname, '..', 'data');
let LEADS_FILE = path.join(DATA_DIR, 'leads.json');
let SETTINGS_FILE = path.join(DATA_DIR, 'crm-settings.json');

let memoryLeads = [];
let memorySettings = null;

const DEFAULT_SETTINGS = {
  adminPhone: '916351788935',
  adminFormatted: '+91 63517 88935',
  adminName: 'Salowtech Founder',
  notificationsEnabled: true,
  webhookVerifyToken: process.env.WEBHOOK_VERIFY_TOKEN || ''
};

function ensureDataFiles() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(LEADS_FILE)) {
      fs.writeFileSync(LEADS_FILE, '[]', 'utf8');
    }
    if (!fs.existsSync(SETTINGS_FILE)) {
      fs.writeFileSync(SETTINGS_FILE, JSON.stringify(DEFAULT_SETTINGS, null, 2), 'utf8');
    }
  } catch (err) {
    // Read-only filesystem (Vercel / Lambda) - attempt os.tmpdir() fallback
    try {
      DATA_DIR = path.join(os.tmpdir(), 'salowtech-data');
      LEADS_FILE = path.join(DATA_DIR, 'leads.json');
      SETTINGS_FILE = path.join(DATA_DIR, 'crm-settings.json');
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      if (!fs.existsSync(LEADS_FILE)) {
        fs.writeFileSync(LEADS_FILE, '[]', 'utf8');
      }
      if (!fs.existsSync(SETTINGS_FILE)) {
        fs.writeFileSync(SETTINGS_FILE, JSON.stringify(DEFAULT_SETTINGS, null, 2), 'utf8');
      }
    } catch (_) {
      // Memory-only fallback if even tmpdir is unavailable
    }
  }
}

function getSettings() {
  if (memorySettings) return memorySettings;
  try {
    ensureDataFiles();
    const raw = fs.readFileSync(SETTINGS_FILE, 'utf8');
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function saveSettings(settings) {
  const current = getSettings();
  const updated = { ...current, ...settings, updatedAt: new Date().toISOString() };
  memorySettings = updated;
  try {
    ensureDataFiles();
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(updated, null, 2), 'utf8');
  } catch (_) {}
  return updated;
}

function getLeads() {
  try {
    ensureDataFiles();
    const raw = fs.readFileSync(LEADS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch (_) {}
  return memoryLeads;
}

function saveLeads(leads) {
  memoryLeads = leads;
  try {
    ensureDataFiles();
    fs.writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2), 'utf8');
  } catch (_) {}
}

function cleanPhoneNumber(phone) {
  if (!phone) return '';
  const digits = String(phone).replace(/[^0-9]/g, '');
  if (digits.length === 10) return '91' + digits;
  if (digits.length === 11 && digits.startsWith('0')) return '91' + digits.slice(1);
  return digits;
}

function generateWhatsAppAlertUrl(lead, adminPhone) {
  const target = cleanPhoneNumber(adminPhone || getSettings().adminPhone);
  const now = new Date(lead.createdAt || Date.now());
  const dateStr = now.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric' });
  const timeStr = now.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });

  const recaptchaBadge = lead.recaptchaVerified ? `🛡️ *reCAPTCHA v3:* Verified Human (Score: ${lead.recaptchaScore ?? '1.0'})` : (lead.recaptchaScore !== null ? `⚠️ *reCAPTCHA v3:* Flagged (${lead.recaptchaScore})` : `🛡️ *reCAPTCHA v3:* Protected Form Submission`);
  const text = 
`🚀 *NEW SALOWTECH INBOUND LEAD*
━━━━━━━━━━━━━━━━━━━━━
👤 *Client Name:* ${lead.name || 'Not provided'}
📞 *Phone:* ${lead.phone || 'Not provided'}
📧 *Email:* ${lead.email || 'Not provided'}
💼 *Service:* ${lead.service || 'Enterprise Consultation'}
📄 *Source Page:* ${lead.sourcePage || 'Website'}
${recaptchaBadge}
⏰ *Received:* ${dateStr} at ${timeStr}

💬 *Requirement Message:*
"${lead.message || 'Quick Consultation Request'}"
━━━━━━━━━━━━━━━━━━━━━
👉 *Direct WhatsApp Chat with Client:*
https://wa.me/${cleanPhoneNumber(lead.phone)}?text=${encodeURIComponent('Hi ' + (lead.name || 'there') + ', this is Salowtech. Thank you for your inquiry regarding ' + (lead.service || 'our software services') + '!')}`;

  return `https://wa.me/${target}?text=${encodeURIComponent(text)}`;
}

function generateClientGreetingUrl(lead) {
  const clientPhone = cleanPhoneNumber(lead.phone);
  if (!clientPhone) return '';
  const text = `Hi ${lead.name || 'there'}, thank you for contacting Salowtech. We received your request regarding ${lead.service || 'your project'}. When is a good time for a quick 10-minute discovery call?`;
  return `https://wa.me/${clientPhone}?text=${encodeURIComponent(text)}`;
}

function createLead(leadData) {
  const leads = getLeads();
  const settings = getSettings();
  const now = new Date().toISOString();
  const id = `LEAD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

  const newLead = {
    id,
    createdAt: now,
    name: (leadData.name || '').trim(),
    phone: (leadData.phone || '').trim(),
    email: (leadData.email || '').trim().toLowerCase(),
    message: (leadData.message || '').trim(),
    service: leadData.service || 'Enterprise Consultation',
    sourcePage: leadData.sourcePage || 'website',
    status: 'New',
    recaptchaVerified: typeof leadData.recaptchaVerified === 'boolean' ? leadData.recaptchaVerified : false,
    recaptchaScore: typeof leadData.recaptchaScore === 'number' ? leadData.recaptchaScore : null,
    notes: []
  };

  const adminWhatsAppUrl = generateWhatsAppAlertUrl(newLead, settings.adminPhone);
  const clientChatUrl = generateClientGreetingUrl(newLead);

  newLead.adminWhatsAppUrl = adminWhatsAppUrl;
  newLead.clientChatUrl = clientChatUrl;

  leads.unshift(newLead);
  saveLeads(leads);

  return {
    lead: newLead,
    adminWhatsAppUrl,
    clientChatUrl,
    adminPhone: settings.adminFormatted
  };
}

function updateLead(id, updates) {
  if (!id || !updates || typeof updates !== 'object') return null;
  const leads = getLeads();
  const idx = leads.findIndex(l => l.id === id);
  if (idx === -1) return null;

  if (updates.status !== undefined) leads[idx].status = String(updates.status).trim();
  if (updates.note !== undefined && updates.note !== null) {
    const noteText = String(updates.note).trim();
    if (noteText) {
      if (!leads[idx].notes) leads[idx].notes = [];
      leads[idx].notes.push({
        date: new Date().toISOString(),
        text: noteText
      });
    }
  }
  if (updates.name !== undefined) leads[idx].name = String(updates.name).trim();
  if (updates.phone !== undefined) {
    leads[idx].phone = String(updates.phone).trim();
    leads[idx].clientChatUrl = generateClientGreetingUrl(leads[idx]);
  }
  if (updates.email !== undefined) leads[idx].email = String(updates.email).trim().toLowerCase();

  saveLeads(leads);
  return leads[idx];
}

function deleteLead(id) {
  if (!id) return false;
  const leads = getLeads();
  const filtered = leads.filter(l => l.id !== id);
  if (filtered.length === leads.length) return false;
  saveLeads(filtered);
  return true;
}

function getStats() {
  const leads = getLeads();
  const total = leads.length;
  const newCount = leads.filter(l => l.status === 'New').length;
  const contacted = leads.filter(l => l.status === 'Contacted').length;
  const inDiscussion = leads.filter(l => l.status === 'In Discussion').length;
  const closedWon = leads.filter(l => l.status === 'Closed Won').length;
  const conversionRate = total > 0 ? ((closedWon / total) * 100).toFixed(1) : '0';

  return {
    total,
    newCount,
    contacted,
    inDiscussion,
    closedWon,
    conversionRate: `${conversionRate}%`
  };
}

function sanitizeCsvCell(val) {
  if (val === null || val === undefined) return '""';
  let str = String(val).replace(/"/g, '""');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = "'" + str;
  }
  return `"${str}"`;
}

function exportCsv() {
  const leads = getLeads();
  const headers = ['ID', 'Date (UTC)', 'Name', 'Phone', 'Email', 'Service', 'Source Page', 'Status', 'Message'];
  const rows = leads.map(l => [
    sanitizeCsvCell(l.id),
    sanitizeCsvCell(l.createdAt),
    sanitizeCsvCell(l.name),
    sanitizeCsvCell(l.phone),
    sanitizeCsvCell(l.email),
    sanitizeCsvCell(l.service),
    sanitizeCsvCell(l.sourcePage),
    sanitizeCsvCell(l.status),
    sanitizeCsvCell(l.message)
  ]);

  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
}

module.exports = {
  getSettings,
  saveSettings,
  getLeads,
  createLead,
  updateLead,
  deleteLead,
  getStats,
  exportCsv,
  generateWhatsAppAlertUrl,
  generateClientGreetingUrl
};
