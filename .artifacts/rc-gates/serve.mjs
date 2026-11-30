import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const root='/downloads/salowtech-integration-perf/dist';
const rules=[];
{
 const lines=fs.readFileSync(path.join(root,'_headers'),'utf8').split('\n');
 let cur=null;
 for(const line of lines){
  if(!line.trim()||line.trim().startsWith('#'))continue;
  if(!/^\s/.test(line)){cur={pattern:line.trim(),headers:[]};rules.push(cur);}
  else if(cur){const t=line.trim();if(t.startsWith('!')){cur.headers.push({detach:true,name:t.slice(1).trim(),value:''});}else{const m=t.match(/^([^:]+):\s*(.*)$/);if(m)cur.headers.push({detach:false,name:m[1].trim(),value:m[2]});}}
 }
}
const match=(pat,p)=>pat.endsWith('/*')?p.startsWith(pat.slice(0,-1)):p===pat;
function headersFor(p){
 const acc=new Map();
 for(const r of rules){
  if(!match(r.pattern,p))continue;
  for(const h of r.headers){
   const k=h.name.toLowerCase();
   if(h.detach){acc.delete(k);continue;}
   if(!acc.has(k))acc.set(k,[]);
   acc.get(k).push(h.value);
  }
 }
 return Object.fromEntries([...acc].map(([k,v])=>[k,v.join(', ')]));
}
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.webm':'video/webm','.mp4':'video/mp4','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json','.txt':'text/plain','.ico':'image/x-icon'};
http.createServer((req,res)=>{
 let p=decodeURIComponent(new URL(req.url,'http://x').pathname);
 let f=path.join(root,p);
 if(p.endsWith('/'))f=path.join(f,'index.html');
 else if(!path.extname(p)&&fs.existsSync(f+'.html'))f=f+'.html';
 else if(!path.extname(p)&&fs.existsSync(path.join(f,'index.html')))f=path.join(f,'index.html');
 const h=headersFor(p);
 if(!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404,h);res.end('nf');return;}
 res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream',...h});
 fs.createReadStream(f).pipe(res);
}).listen(8973,()=>console.log('up'));
