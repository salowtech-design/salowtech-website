import {chromium} from 'playwright';
const targets=['/','/contact-us/','/admin','/admin-verification'];
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
const report=[];
for(const t of targets){
 const ctx=await browser.newContext({viewport:{width:412,height:915}});const page=await ctx.newPage();
 const csp=[],errors=[],imm=[];
 page.on('console',m=>{const x=m.text();if(/Content Security Policy|Refused to|blocked by CSP/i.test(x))csp.push(x.slice(0,300));else if(m.type()==='error')errors.push(x.slice(0,200));});
 page.on('pageerror',e=>errors.push('pageerror:'+e.message.slice(0,200)));
 page.on('response',r=>{const u=new URL(r.url());if(u.pathname.includes('/imm/'))imm.push({path:u.pathname,cache:r.headers()['cache-control']||''});});
 const resp=await page.goto('http://localhost:8973'+t,{waitUntil:'load',timeout:30000}).catch(e=>null);
 await page.waitForTimeout(2500);
 const headers=resp?resp.headers():{};
 report.push({target:t,status:resp?resp.status():0,cspViolations:csp,pageErrors:errors,immCache:imm,hasCsp:!!headers['content-security-policy'],robots:headers['x-robots-tag']||null});
 await ctx.close();
}
await browser.close();
console.log(JSON.stringify(report,null,1));
