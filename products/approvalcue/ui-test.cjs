const {spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'approvalcue-test-'));
const chrome=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless','--disable-gpu','--disable-background-networking','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{let ws;try{
 for(let i=0;i<100&&!fs.existsSync(path.join(dir,'DevToolsActivePort'));i++)await sleep(100);
 const port=fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8').split('\n')[0];
 const tab=await(await fetch('http://127.0.0.1:'+port+'/json/new?'+encodeURIComponent('file://'+path.join(__dirname,'ApprovalCue.html')),{method:'PUT'})).json();
 ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});let id=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id)}};
 const evaluate=expression=>new Promise(resolve=>{const n=++id;pending.set(n,m=>resolve(m.result?.result?.value));ws.send(JSON.stringify({id:n,method:'Runtime.evaluate',params:{expression,returnByValue:true}}))});
 for(let i=0;i<80;i++){if(await evaluate("document.querySelectorAll('.row').length===4"))break;await sleep(100)}
 assert.equal(await evaluate("document.querySelectorAll('.row').length"),4);assert.match(await evaluate("document.querySelector('.stat:nth-child(2) strong').textContent"),/1/);
 await evaluate("document.querySelector('[data-approve=\\\"AC-104\\\"]').click()");await evaluate("document.getElementById('decisionNote').value='Approved after final review'");await evaluate("document.getElementById('save').click()");
 assert.match(await evaluate("document.querySelector('[data-filter=none]')?.textContent||document.querySelector('.stat:nth-child(4) strong').textContent"),/2/);
 await evaluate("document.getElementById('addBtn').click()");await evaluate("document.getElementById('save').click()");
 assert.equal(await evaluate("document.querySelectorAll('.row').length"),5);assert.match(await evaluate("document.getElementById('stats').textContent"),/Awaiting sign-off/);
 await evaluate("document.getElementById('filter').value='approved';document.getElementById('filter').dispatchEvent(new Event('change'))");assert.equal(await evaluate("document.querySelectorAll('.row').length"),2);
 console.log('Browser smoke tests passed: render, approve, add, filter');
 }finally{ws?.close();chrome.kill();await sleep(400);fs.rmSync(dir,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exitCode=1});
