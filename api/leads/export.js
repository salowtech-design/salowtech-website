import leadsHandler from '../leads.js';
export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method Not Allowed' });
  const capture = { setHeader() {}, status(code) { this.code = code; return this; }, json(data) { this.data = data; return this; } };
  await leadsHandler(req, capture);
  if (capture.code !== 200) return res.status(capture.code || 500).json(capture.data || { error: 'Export unavailable' });
  const fields = ['id','createdAt','name','phone','email','service','status','message'];
  const escape = value => {
    let text = String(value ?? '');
    if (/^[=+@\-\t\r]/.test(text)) text = "'" + text;
    return '"' + text.replaceAll('"','""') + '"';
  };
  const csv = [fields.join(','), ...capture.data.leads.map(lead => fields.map(field => escape(lead[field])).join(','))].join('\r\n');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="salowtech-leads.csv"');
  return res.status(200).send(csv);
}
