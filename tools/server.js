const http = require('node:http');
const zlib = require('node:zlib');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.resolve(__dirname, '..', 'dist');
const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.webp':'image/webp', '.avif':'image/avif', '.png':'image/png', '.jpg':'image/jpeg', '.ico':'image/x-icon', '.mp4':'video/mp4', '.webm':'video/webm', '.woff2':'font/woff2', '.xml':'application/xml', '.txt':'text/plain' };
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname.startsWith('/api/')) {
      let file;
      if (url.pathname === '/api/leads/export') file = 'leads/export.js';
      else if (/^\/api\/leads(?:\/[^/]+)?$/.test(url.pathname)) file = 'leads.js';
      else if (url.pathname === '/api/security-session') file = 'security-session.js';
      else if (url.pathname === '/api/crm/settings') file = 'crm/settings.js';
      if (!file) { res.writeHead(404); return res.end(); }
      let raw = '';
      for await (const chunk of req) { raw += chunk; if (Buffer.byteLength(raw) > 32768) { res.writeHead(413); return res.end(); } }
      try { req.body = raw ? JSON.parse(raw) : {}; } catch { res.writeHead(400); return res.end('Invalid JSON'); }
      req.query = Object.fromEntries(url.searchParams);
      res.status = code => { res.statusCode = code; return res; };
      res.json = value => { res.setHeader('Content-Type','application/json'); res.end(JSON.stringify(value)); return res; };
      res.send = value => { res.end(value); return res; };
      const { default: handler } = await import(pathToFileURL(path.resolve(__dirname, '../api', file)).href);
      return await handler(req, res);
    }
    if (!['GET','HEAD'].includes(req.method)) { res.writeHead(405); return res.end(); }
    let file = path.resolve(root, '.' + decodeURIComponent(url.pathname));
    if (file !== root && !file.startsWith(root + path.sep)) { res.writeHead(403); return res.end(); }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file,'index.html');
    if (url.pathname === '/crm-dashboard') file = path.join(__dirname, 'crm-dashboard.html');
    if (!fs.existsSync(file)) { res.writeHead(404); return res.end('Not found'); }
    const size = fs.statSync(file).size;
    const headers = { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'X-Content-Type-Options':'nosniff', 'Cache-Control':'no-cache', 'Accept-Ranges':'bytes' };
    const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    let start = 0, end = size - 1, status = 200;
    if (range) { start=Number(range[1]); end=range[2] ? Math.min(Number(range[2]),end) : end; if (start>end || start>=size) {res.writeHead(416, {'Content-Range':`bytes */${size}`});return res.end();} status=206;headers['Content-Range']=`bytes ${start}-${end}/${size}`; }
    const gzip = !range && /\b(?:text|javascript|json|xml|svg)\b/.test(headers['Content-Type']) && /gzip/.test(req.headers['accept-encoding'] || '');
    if (gzip) { headers['Content-Encoding'] = 'gzip'; headers.Vary = 'Accept-Encoding'; }
    else headers['Content-Length']=end-start+1;
    res.writeHead(status,headers);
    if (req.method === 'HEAD') return res.end();
    const stream=fs.createReadStream(file,{start,end});stream.on('error',()=>res.destroy());res.on('close',()=>stream.destroy());if (gzip) stream.pipe(zlib.createGzip()).pipe(res); else stream.pipe(res);
  } catch (error) { console.error('Local server request failed'); if (!res.headersSent) res.writeHead(500); res.end(); }
});
server.listen(Number(process.env.PORT || 3000), '127.0.0.1', () => console.log(`Local preview: http://127.0.0.1:${server.address().port}`));
