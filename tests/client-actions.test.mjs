import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const root=new URL('../',import.meta.url);
const source=fs.readFileSync(new URL('src/scripts/core.js',root),'utf8');
function definition(name){const start=source.indexOf('function '+name+'(');assert.ok(start>=0);const end=source.indexOf('\n}\n',start);assert.ok(end>start);return source.slice(start,end+3);}
function walk(url){return fs.readdirSync(url,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(new URL(e.name+'/',url)):[new URL(e.name,url)]);}
test('all prior inline event attributes are removed without removing the nine lead forms',()=>{
 const files=walk(new URL('src/',root)).filter(u=>u.pathname.endsWith('.astro'));
 let markers=0;
 for(const file of files){const text=fs.readFileSync(file,'utf8');assert.doesNotMatch(text,/\son(?:submit|click|keydown)\s*=/i,file.pathname);markers+=(text.match(/data-salow-lead-form/g)||[]).length;}
 assert.equal(markers,9);
 assert.match(source,/safeInit\(initLeadForm/);
 assert.match(source,/safeInit\(initPromoControls/);
});
test('lead listener binds once, prevents navigation and dispatches exactly one explicit submission',()=>{
 const listeners=[];let submits=0,prevented=0;
 const form={id:'',classList:{contains:()=>false},querySelector:()=>null,getAttribute:()=>null,hasAttribute:n=>n==='data-salow-lead-form',addEventListener:(type,fn)=>listeners.push({type,fn})};
 const context={document:{querySelectorAll:selector=>{assert.ok(selector.includes('form[data-salow-lead-form]'));return[form];}},window:{handleQuoteFormSubmit:f=>{assert.equal(f,form);submits++;}}};
 vm.runInNewContext(definition('initLeadForm')+';initLeadForm();initLeadForm();',context);
 assert.equal(listeners.length,1);assert.equal(listeners[0].type,'submit');assert.equal(submits,0);
 listeners[0].fn({preventDefault:()=>prevented++});assert.equal(submits,1);assert.equal(prevented,1);
});
test('promo controls bind once and retain click, Enter and Space activation only',()=>{
 const listeners={};let calls=0,prevented=0;
 const overlay={addEventListener:(type,fn)=>{assert.equal(listeners[type],undefined);listeners[type]=fn;}};
 const context={document:{getElementById:id=>{assert.equal(id,'videoPlayOverlay');return overlay;}},startPromoVideo:()=>calls++};
 vm.runInNewContext(definition('initPromoControls')+';initPromoControls();initPromoControls();',context);
 assert.equal(calls,0);listeners.click();assert.equal(calls,1);
 for(const key of ['Enter',' ','Tab'])listeners.keydown({key,preventDefault:()=>prevented++});
 assert.equal(calls,3);assert.equal(prevented,2);
});
