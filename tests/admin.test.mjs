import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {handleAdmin,validAdmin} from '../cloudflare/admin.mjs';
import {issueSession} from '../cloudflare/worker.mjs';
const key='synthetic-access-key-for-automated-tests-only-1234567890';
const env={ADMIN_ACCESS_KEY:key,SESSION_SIGNING_SECRET:'synthetic-admin-signing-secret-not-production-1234',ALLOWED_HOSTNAMES:'salowtech.invalid',SUPABASE_URL:'https://database.invalid',SUPABASE_SECRET_KEY:'synthetic-db-key',ADMIN_LIMITER:{limit:async()=>({success:true})}};
const origin='https://salowtech.invalid';
const csrfSession=await issueSession('',env.SESSION_SIGNING_SECRET);
const req=(path,options={})=>new Request(origin+'/api/admin/'+path,options);
const post=(data,extra={})=>({method:'POST',headers:{origin,'content-type':'application/json','cf-connecting-ip':'192.0.2.15',cookie:csrfSession.cookie,'x-csrf-token':csrfSession.nonce,...extra},body:JSON.stringify(data)});
const signIn=()=>handleAdmin(req('login',post({username:'ayush',accessKey:key})),env);
async function cookie(){const r=await signIn();assert.equal(r.status,200);return r.headers.get('set-cookie');}
test('admin fails closed without configuration or authentication and never reads storage',async()=>{
 let calls=0;const f=async()=>{calls++;};
 assert.equal((await handleAdmin(req('leads'),{},f)).status,403);
 assert.equal((await handleAdmin(req('leads'),{ALLOWED_HOSTNAMES:'salowtech.invalid'},f)).status,503);
 for(const headers of [{},{authorization:'Bearer '+key},{cookie:'__Host-salowtech_admin=fake'},{'cf-access-jwt-assertion':'fake'}])assert.equal((await handleAdmin(req('leads',{headers}),env,f)).status,401);
 assert.equal(calls,0);
});
test('admin login rejects cross-origin, wrong credentials, unsupported methods and oversized JSON',async()=>{
 assert.equal((await handleAdmin(req('login',post({username:'ayush',accessKey:key},{origin:'https://other.invalid'})),env)).status,403);
 for(const data of [{username:'other',accessKey:key},{username:'ayush',accessKey:key+'wrong'},{username:'ayush',accessKey:'short'}])assert.equal((await handleAdmin(req('login',post(data)),env)).status,401);
 assert.equal((await handleAdmin(req('login'),env)).status,405);
 assert.equal((await handleAdmin(req('login',post({username:'ayush',accessKey:'x'.repeat(1300)})),env)).status,400);
 assert.equal((await handleAdmin(req('unknown'),env)).status,404);
});
test('admin login is rate limited and requires edge client identity',async()=>{
 const limited={...env,ADMIN_LIMITER:{limit:async()=>({success:false})}};const r=await handleAdmin(req('login',post({username:'ayush',accessKey:key})),limited);assert.equal(r.status,429);assert.equal(r.headers.get('retry-after'),'60');
 assert.equal((await handleAdmin(req('login',post({username:'ayush',accessKey:key})),{...env,ADMIN_LIMITER:undefined})).status,503);
});
test('admin issues a private short-lived cookie without echoing credentials',async()=>{
 const r=await signIn(),c=r.headers.get('set-cookie');assert.equal(r.status,200);
 for(const value of ['__Host-salowtech_admin=','HttpOnly','Secure','SameSite=Strict','Path=/','Max-Age=1800'])assert.ok(c.includes(value));
 assert.equal(await validAdmin(c,env),true);assert.ok(!c.includes(key));assert.ok(!(await r.text()).includes(key));
 assert.equal(r.headers.get('cache-control'),'no-store, max-age=0');
});
test('admin rejects tampered, expired, future, duplicate and rotated-key sessions',async()=>{
 const c=await cookie();assert.equal(await validAdmin(c.replace('__Host-salowtech_admin=','__Host-salowtech_admin=x'),env),false);
 assert.equal(await validAdmin(c,env,Date.now()+1801000),false);assert.equal(await validAdmin(c,env,Date.now()-60000),false);
 assert.equal(await validAdmin(c+'; '+c,env),false);assert.equal(await validAdmin(c,{...env,ADMIN_ACCESS_KEY:key+'rotated'}),false);
 const publicSession=await issueSession('',env.SESSION_SIGNING_SECRET);assert.equal(await validAdmin(publicSession.cookie,env),false);
});
test('authenticated read uses a fixed GET-only projection and does not expose storage credentials',async()=>{
 const c=await cookie();let calls=0;
 const f=async(url,options)=>{calls++;const u=new URL(url);assert.equal(u.origin,'https://database.invalid');assert.equal(u.pathname,'/rest/v1/leads');assert.equal(options.method,'GET');assert.equal(u.searchParams.get('limit'),'101');assert.ok(!u.searchParams.get('select').includes('notes'));return Response.json([{id:'LEAD-synthetic',name:'Test',notes:['private'],provider_secret:'never return',recaptcha_verified:true}]);};
 const r=await handleAdmin(req('leads',{headers:{cookie:c,'sec-fetch-site':'same-origin'}}),env,f);assert.equal(r.status,200);const text=await r.text();assert.ok(!text.includes('provider_secret'));assert.ok(!text.includes('private'));assert.ok(!text.includes(env.SUPABASE_SECRET_KEY));assert.equal(calls,1);
 assert.equal((await handleAdmin(req('leads',{method:'DELETE',headers:{cookie:c}}),env,f)).status,405);assert.equal(calls,1);
});
test('storage failure stays generic, with no provider response or secrets returned',async()=>{
 const r=await handleAdmin(req('leads',{headers:{cookie:await cookie()}}),env,async()=>new Response('private provider detail',{status:500}));assert.equal(r.status,503);assert.ok(!(await r.text()).includes('private provider detail'));
});
test('admin pagination is bounded and cursor-validated',async()=>{
 const c=await cookie(),rows=Array.from({length:101},(_,i)=>({id:'LEAD-'+i,created_at:'2026-11-22T09:20:29.785+00:00',name:'Synthetic'}));
 let r=await handleAdmin(req('leads',{headers:{cookie:c}}),env,async()=>Response.json(rows));const v=await r.json();assert.equal(v.leads.length,100);assert.ok(v.nextCursor);
 r=await handleAdmin(req('leads?cursor='+encodeURIComponent(v.nextCursor),{headers:{cookie:c}}),env,async url=>{assert.ok(new URL(url).searchParams.get('or').includes('created_at.lt.'));return Response.json([]);});assert.equal(r.status,200);
 let calls=0;assert.equal((await handleAdmin(req('leads?cursor=invalid',{headers:{cookie:c}}),env,async()=>{calls++;})).status,400);assert.equal(calls,0);
});
test('session and logout endpoints keep private data behind authentication and same-origin',async()=>{
 assert.equal((await handleAdmin(req('session'),env)).status,401);
 assert.equal((await handleAdmin(req('session',{headers:{cookie:await cookie()}}),env)).status,200);
 assert.equal((await handleAdmin(req('logout',post({},{origin:'https://other.invalid'})),env)).status,403);
 const r=await handleAdmin(req('logout',post({})),env);assert.equal(r.status,200);assert.ok(r.headers.get('set-cookie').includes('Max-Age=0'));
});
test('owner UI uses text-only rendering, no persistent storage, and only the scoped manual status mutation',()=>{
 const s=fs.readFileSync(new URL('../src/scripts/admin.mjs',import.meta.url),'utf8');assert.ok(s.includes('.textContent'));assert.doesNotMatch(s,/innerHTML|localStorage|sessionStorage|mailto:|method:\s*['"](?:DELETE|PUT)/);
 assert.match(s,/session\?\.role!==?'owner'/);assert.match(s,/canUpdateContacted/);assert.match(s,/internationalPhone/);assert.match(s,/whatsappLink/);assert.match(s,/confirmation\(row,next\)/);
 const page=fs.readFileSync(new URL('../src/pages/admin.astro',import.meta.url),'utf8');assert.match(page,/noindex,nofollow,noarchive/);assert.match(page,/autocomplete="current-password"/);assert.ok(!page.includes('supabase.co'));
});

test('admin visual shell keeps sign-in errors visible and does not invent identity',()=>{
 const script=fs.readFileSync(new URL('../src/scripts/admin.mjs',import.meta.url),'utf8'),page=fs.readFileSync(new URL('../src/pages/admin.astro',import.meta.url),'utf8');
 assert.match(page,/id="login-status-slot"/);assert.match(page,/id="dashboard-status-slot"/);assert.match(script,/place\.append\(status\)/);assert.doesNotMatch(page,/value="ayush"/);assert.match(script,/Signed-in account/);assert.match(script,/typeof v\?\.displayName==='string'/);
});

test('legacy remains the default and the challenge runs only within explicit factor mode',()=>{
 const script=fs.readFileSync(new URL('../src/scripts/admin.mjs',import.meta.url),'utf8');
 const builder=fs.readFileSync(new URL('../tools/minify-assets.js',import.meta.url),'utf8');
 const page=fs.readFileSync(new URL('../src/pages/admin.astro',import.meta.url),'utf8');
 assert.match(page,/data-auth-flow=\{authFlow\}/);assert.match(page,/\['factors','factors-transition'\]\.includes\(import\.meta\.env\.PUBLIC_AUTH_FLOW\)/);assert.match(script,/if\(factorFlow\)turnstileToken=await adminChallenge/);assert.match(script,/factorFlow\?'\/api\/admin\/auth\/login':'\/api\/admin\/login'/);
 const built=fs.existsSync(new URL('../dist/admin/index.html',import.meta.url))?fs.readFileSync(new URL('../dist/admin/index.html',import.meta.url),'utf8'):'';if(built)assert.match(built,/data-auth-flow="legacy"/);
 assert.doesNotMatch(builder,/src\/scripts\/admin-challenge/);
 assert.match(script,/window\.salowtechApiFetch/);
});

test('the duplicated challenge helper stays in sync with the shared source',()=>{
 // Deliberate duplication: the admin bundle is built by string concatenation (no import resolution),
 // so admin.mjs carries an inline copy while admin-challenge.mjs is the exported source for the
 // admin-verification bundle. This guard fails if either copy is edited without the other.
 const inline=fs.readFileSync(new URL('../src/scripts/admin.mjs',import.meta.url),'utf8');
 const shared=fs.readFileSync(new URL('../src/scripts/admin-challenge.mjs',import.meta.url),'utf8');
 const norm=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'').replace(/\s+/g,'');
 const sharedBody=norm(shared).replace('exportasyncfunction','asyncfunction');
 assert.ok(norm(inline).includes(sharedBody),'admin.mjs inline adminChallenge drifted from src/scripts/admin-challenge.mjs; edit both copies together');
});
