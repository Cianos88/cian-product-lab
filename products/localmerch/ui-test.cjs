const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/LocalMerch.html','utf8'), els={};
class Element{constructor(){this.value='';this.textContent='';this.innerHTML='';this.listeners={};}addEventListener(k,f){this.listeners[k]=f;}select(){}}
const document={getElementById(id){return els[id]??=new Element()}};
const ctx=vm.createContext({document,Intl,console,navigator:{clipboard:{writeText:async()=>{}}}});
for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx);
assert.match(els.profit.textContent,/4.08/);
assert.match(els.batch.textContent,/40.75/);
assert.match(els.email.value,/Hi Kevin and H. Foley/);
els.region.value='US';els.region.listeners.change();assert.match(els.tag.textContent,/Cross-border/);
els.retail.value='1';els.retail.listeners.input();assert.match(els.status.textContent,/Loss-making/);
els.retail.value='';els.retail.listeners.input();assert.match(els.tag.textContent,/Check inputs/);
console.log('UI initialization and 5 interaction checks passed');
