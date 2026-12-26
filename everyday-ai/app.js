const $=id=>document.getElementById(id)
const input=$('input'), output=$('output')
const rows=()=>input.value.trim().split(/\n+/).map(s=>s.trim()).filter(Boolean)
function dated(line){
 const s=line.match(/\b\d{4}-\d\d-\d\d\b/)?.[0]
 return s && !isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s)?s:''
}
function save(name,text){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([text],{type:name.endsWith('.ics')?'text/calendar':'text/plain'}))
 link.download=name
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
function calendar(){
 const events=rows().filter(dated).map(line=>{
 const date=dated(line).replaceAll('-','')
 const title=line.replace(dated(line),'').trim().replace(/[\\,;]/g,'\\$&')
 return ['BEGIN:VEVENT','UID:'+crypto.randomUUID()+'@everyday.local','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART;VALUE=DATE:'+date,'SUMMARY:'+(title||nameOfApp),'TRANSP:TRANSPARENT','END:VEVENT']
 })
 if(!events.length)return say('Add a date like 2027-01-12 first.')
 save(nameOfApp+'.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Everyday//EN',...events.flat(),'END:VCALENDAR',''].join('\r\n'))
 say(events.length+' dated entries exported. Check the dates before importing.')
}
function calculate(){
 const lines=rows(), s=input.value.trim()
 const dates=lines.map(l=>(dated(l)||'Undated')+'   '+l.replace(dated(l),'').trim()).sort()
 switch(id){
 case 0:{
 const flags=[[/https?:|www\.|bit\.ly/i,'External link'],[/urgent|now|today|immediately|cancel/i,'Time pressure'],[/pay|refund|fee|bank|£|€|gift card/i,'Money request'],[/password|pin\b|code|login/i,'Account details or code']]
 return [...flags.filter(([r])=>r.test(s)).map(([r,t])=>t+' — “'+s.match(r)[0]+'”'),'These checks cannot establish authenticity. Verify through a contact you already trust.'].join('\n\n')}
 case 1:{
 const controls={quick:'Short cycle',cotton:'Cotton programme',start:'Begin the selected programme',pause:'Temporarily stop',eco:'Economy mode',timer:'Timing control',input:'Source selection',mute:'Silence sound',defrost:'Thawing mode'}
 return Object.entries(controls).filter(([k])=>s.toLowerCase().includes(k)).map(([k,v])=>k.toUpperCase()+' — '+v).join('\n')||'Include the printed button labels or use AI with a photo.'}
 case 2:return lines.map(l=>'□ '+l+(dated(l)?'':'  ·  Confirm date')).join('\n')
 case 3:{
 let sum=0,total=null,n=0, notes=[]
 for(const l of lines){
 const m=l.match(/(-?\d+(?:\.\d{1,2})?)\s*$/)
 if(!m||l.includes(',')){notes.push('Check manually — '+l);continue}
 const amount=Math.round(Number(m[1])*100)
 if(/^total\b/i.test(l))total=amount
 else{sum+=amount;n++}
 }
 return [n+' items · '+(sum/100).toFixed(2),total===null?'No stated total':'Stated total minus items = '+((total-sum)/100).toFixed(2),...notes,'Ask what the price includes and whether tax and disposal are covered.'].join('\n')}
 case 4:return (/no signal/i.test(s)?['Find Source or Input on the remote.','Compare the displayed input with the label beside the connected cable.','Select the matching input.']:/wi-?fi|internet/i.test(s)?['Check whether another device can connect.','Open network settings and check the selected network.']:['Write down the exact message and device model.','Check the device’s built-in Help menu.']).map((x,i)=>(i+1)+'. '+x).join('\n\n')
 case 5:return dates.join('\n\n')
 case 6:return 'A memory in my own words\n\n'+s+'\n\nWhat happened next? What would you like someone reading this years from now to know?'
 case 7:{
 const groups=new Map(), seen=new Set(), results=[]
 for(const l of lines){
 if(/^date,merchant,amount$/i.test(l))continue
 const [d,k,a,...rest]=l.split(',').map(x=>x.trim())
 if(!k||!d||dated(d)!==d||!/^(\d+)(\.\d{1,2})?$/.test(a)||rest.length){results.push('Skipped — '+l);continue}
 const key=k.toLowerCase()+' · '+Number(a).toFixed(2)
 if(seen.has(d+key))results.push('Possible duplicate — '+l)
 seen.add(d+key)
 if(!groups.has(key))groups.set(key,new Set())
 groups.get(key).add(d)
 }
 for(const [k,days] of groups)if(days.size>1)results.push(k+' on '+[...days].sort().join(', '))
 return results.join('\n')||'No exact repeats detected.'}
 case 8:{
 const groups={Calendar:[],Shopping:[],Tasks:[]}
 lines.forEach(l=>groups[dated(l)?'Calendar':/buy|shop|grocer/i.test(l)?'Shopping':'Tasks'].push(l))
 return Object.entries(groups).map(([k,v])=>k+'\n'+(v.join('\n')||'—')).join('\n\n')}
 case 9:{
 const budget=s.match(/[€£$]\s*(\d+(?:\.\d+)?)/)
 const mins=Number(s.match(/(\d+)\s*hour/i)?.[1]||2)*60
 return [s,'Suggested '+mins+' minute plan',...['Travel out','Main activity','Café break','Return'].map((x,i)=>x+' · '+Math.floor(mins*[.2,.4,.2,.2][i])+' min'+(budget?' · cap '+budget[0][0]+Math.floor(Number(budget[1])*[.2,.3,.3,.2][i]):'')),'Check opening times, step-free routes, seating, fares and accessible toilets with the venue.'].join('\n')}
 }
}
function say(t){$('status').textContent=t}
$('example').onclick=()=>{input.value=sample;$('photo').value='';$('local').click()}
$('local').onclick=()=>{if(!rows().length)return say('Enter some text first.');output.value=calculate();say('Offline result from your text. Edit below.')}
$('save').onclick=()=>output.value?save(nameOfApp+'.txt',output.value):say('Create a result first.')
$('calendar').onclick=calendar
$('print').onclick=()=>window.print()
$('csv').onchange=async e=>{if(e.target.files.length)input.value=await e.target.files[0].text()}
$('voice').onclick=()=>{
 const Voice=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!Voice)return say('Use your keyboard microphone or type here.')
 if(!confirm('Your browser may send audio to its speech service. Continue?'))return
 const r=new Voice()
 r.lang='en-IE'
 r.onresult=e=>{input.value+=(input.value?'\n':'')+e.results[0][0].transcript;say('Check the wording.')}
 r.onerror=()=>say('Speech unavailable. Type instead.')
 r.start();say('Listening…')
}
$('ai').onclick=async()=>{
 try{
 if(location.protocol==='file:')return say('Start the local AI server as described in the README.')
 const file=$('photo').files[0]
 if(file&&file.size>4000000)return say('Choose an image under 4 MB.')
 if(!file&&!rows().length)return say('Add text or an image first.')
 $('ai').disabled=true;say('Working with the local model…')
 const image=file?await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.onerror=reject;r.readAsDataURL(file)}):null
 const response=await fetch('/assist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,text:input.value,image})})
 if(!response.ok)throw Error()
 output.value=await response.text();say('AI draft. Check facts and dates. Calendar export reads the original input.')
 }catch{say('Check the local server and model. Photos require a vision model. Offline tools still work.')}
 finally{$('ai').disabled=false}
}