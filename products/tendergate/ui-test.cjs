const {spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'tendergate-test-'));
const chrome=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless','--disable-gpu','--disable-background-networking','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{let ws;try{
 for(let i=0;i<100&&!fs.existsSync(path.join(dir,'DevToolsActivePort'));i++)await sleep(100);
 const port=fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8').split('\n')[0];
 const tab=await(await fetch('http://127.0.0.1:'+port+'/json/new?'+encodeURIComponent('file://'+path.join(__dirname,'TenderGate.html')),{method:'PUT'})).json();
 ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
 let id=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id)}};
 const evaluate=expression=>new Promise(resolve=>{const n=++id;pending.set(n,m=>resolve(m.result?.result?.value));ws.send(JSON.stringify({id:n,method:'Runtime.evaluate',params:{expression,returnByValue:true}}))});
 for(let i=0;i<80;i++){if(await evaluate("document.getElementById('result')?.textContent.includes('2 mandatory gaps')"))break;await sleep(100)}
 assert.equal(await evaluate("document.querySelectorAll('#rows tr').length"),4);
 assert.match(await evaluate("document.getElementById('result').textContent"),/2 mandatory gaps/);
 await evaluate("document.getElementById('add').click()");
 assert.equal(await evaluate("document.querySelectorAll('#rows tr').length"),5);
 await evaluate("document.getElementById('reset').click()");
 assert.equal(await evaluate("document.querySelectorAll('#rows tr').length"),4);
 await evaluate("document.querySelector('#rows input[type=text]').dispatchEvent(new Event('input'))");
 assert.match(await evaluate("document.getElementById('result').textContent"),/3 mandatory gaps/);
 console.log('Browser smoke tests passed');
 }finally{ws?.close();chrome.kill();await sleep(400);fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
