const RepairRelay={
  samples:[
    {id:'RR-2048',title:'Kitchen tap leaking under sink',address:'Flat 3, 18 Willow Lane',tenant:'Ava Chen',age:'12 min ago',status:'review',priority:'soon',category:'Plumbing',access:'Tenant home after 16:00',message:'Hi, the kitchen tap is leaking under the sink again. I put a bowl there. I’m home after 4 if someone can come.'},
    {id:'RR-2047',title:'Heating stopped this morning',address:'2B, 41 Grove Street',tenant:'Niamh O’Connell',age:'48 min ago',status:'review',priority:'urgent',category:'Heating',access:'Call before arrival',message:'The heating has stopped and the flat is getting cold. The thermostat is on but the radiators are all cold.'},
    {id:'RR-2046',title:'Bedroom window will not close',address:'Flat 1, 6 Cedar Mews',tenant:'Lewis Grant',age:'Yesterday',status:'assigned',priority:'routine',category:'Windows',access:'Spare key with building manager',message:'Bedroom window is sticking and won’t shut fully. Could someone take a look this week?'},
    {id:'RR-2045',title:'Bathroom extractor fan noisy',address:'Flat 5, 18 Willow Lane',tenant:'Priya Shah',age:'Yesterday',status:'assigned',priority:'routine',category:'Electrical',access:'Tenant available Friday',message:'The bathroom fan has started making a rattling noise. It still turns on.'},
    {id:'RR-2042',title:'Dripping radiator valve',address:'4, 9 Orchard Walk',tenant:'Tom Reid',age:'Mon',status:'closed',priority:'routine',category:'Heating',access:'Key safe code on file',message:'A small drip from the radiator valve in the hall. The contractor fixed it.'}
  ],
  examples:{
    leak:'Hi, there is water dripping under the kitchen sink. I put a bowl there. I am home after 4pm today.',
    heating:'The heating has stopped this morning and the flat is getting cold. Thermostat is on but radiators are cold.',
    safety:'There is a strong smell like gas near the cooker. I have not touched anything. What should I do?'
  },
  classify(message){
    const text=message.toLowerCase();
    const includes=words=>words.some(w=>text.includes(w));
    let priority='routine',category='General repair',reason='No immediate safety wording detected. Confirm the issue and agree a suitable appointment.',safety='';
    if(includes(['gas smell','smell of gas','gas leak','carbon monoxide','co alarm','smoke','fire','sparks','burning smell','electric shock','water near socket','flooding through','ceiling coming down'])){
      priority='urgent';category='Safety escalation';reason='The message mentions a possible immediate safety hazard. Treat this as an escalation and verify the situation promptly.';
      safety='Possible immediate danger: follow local emergency guidance, contact the appropriate emergency service or qualified professional, and do not ask the tenant to investigate or repair it themselves.';
    }else if(includes(['no heating','heating stopped','no hot water','burst pipe','major leak','locked out','toilet overflowing','water pouring','power out','electricity out'])){
      priority='urgent';category=includes(['heat','hot water'])?'Heating and hot water':includes(['pipe','leak','water','overflowing'])?'Plumbing':'General repair';reason='The message describes a loss of an essential service or an active problem. Review promptly and confirm the impact with the tenant.';
    }else if(includes(['leak','drip','broken','not working','stuck','noise','crack','blocked'])){
      priority='soon';category=includes(['tap','sink','pipe','leak','drip','toilet','drain'])?'Plumbing':includes(['heat','radiator','boiler'])?'Heating':includes(['window','door','lock'])?'Windows and doors':'General repair';reason='A repair issue is reported. Confirm whether it is getting worse, then arrange the next available suitable visit.';
    }
    const property=text.includes('willow lane')?'Flat 3, 18 Willow Lane':text.includes('grove street')?'2B, 41 Grove Street':'Property to confirm';
    const access=includes(['after 4','after 16'])?'Tenant home after 16:00':includes(['friday'])?'Tenant available Friday':'Access details to confirm';
    const title=category==='Safety escalation'?'Possible safety hazard reported':category==='Heating and hot water'?'Heating or hot water not working':category==='Plumbing'?'Plumbing repair reported':category==='Windows and doors'?'Window or door repair reported':'Maintenance request for review';
    const reply=priority==='urgent'&&category==='Safety escalation'
      ?'Thanks for letting me know. Please follow the relevant emergency safety guidance now and contact the appropriate emergency service or qualified professional. Do not investigate or try to repair it yourself. Please confirm once you are safe; I am treating this as urgent.'
      :`Thanks for letting me know about this. I’ve logged it for review and will confirm the next step${access.includes('Tenant home')?' for the time you mentioned':''}. If the situation worsens or becomes an immediate safety concern, please follow local emergency guidance and let me know when it is safe to do so.`;
    return {title,property,category,priority,reason,access,safety,reply};
  }
};
let requests=structuredClone(RepairRelay.samples),activeResult=null;
const $=id=>document.getElementById(id);
function badge(r){return r.status==='closed'?'<span class="badge done">Closed</span>':r.priority==='urgent'?'<span class="badge urgent">Urgent review</span>':r.priority==='soon'?'<span class="badge soon">Review soon</span>':'<span class="badge routine">Routine</span>'}
function render(){
  const filter=$('filter').value;const visible=requests.filter(r=>filter==='all'||(filter==='review'&&r.status==='review')||(filter==='assigned'&&r.status==='assigned')||(filter==='closed'&&r.status==='closed'));
  $('requestList').innerHTML=visible.length?visible.map(r=>`<article class="request"><div class="req-head"><div><div class="req-title">${esc(r.title)}</div><div class="req-address">${esc(r.address)} · ${esc(r.tenant)}</div></div>${badge(r)}</div><div class="req-bottom"><span class="req-meta">${esc(r.category)} · ${esc(r.age)}</span><button class="text-btn" data-open="${r.id}">${r.status==='closed'?'View request':'Open request'} →</button></div></article>`).join(''):'<p class="muted">No requests in this view.</p>';
  const open=requests.filter(r=>r.status!=='closed').length,review=requests.filter(r=>r.status==='review').length,assigned=requests.filter(r=>r.status==='assigned').length;
  $('openCount').textContent=open;$('replyCount').textContent=review;$('assignedCount').textContent=assigned;
  document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>showExisting(b.dataset.open));
}
function showExisting(id){const r=requests.find(x=>x.id===id);const m=$('message');m.value=r.message;runReview(true)}
function runReview(fromExisting=false){
  const message=$('message').value.trim();if(!message){toast('Paste a tenant message first.');$('message').focus();return}
  const r=RepairRelay.classify(message);activeResult={...r,message};$('emptyDetail').classList.add('hidden');const out=$('result');out.classList.remove('hidden');
  out.innerHTML=`<div class="result-top"><h3>${esc(r.title)}</h3><span class="priority ${r.priority}">${r.priority==='urgent'?'Urgent · review now':r.priority==='soon'?'Review soon':'Routine'}</span></div><p class="why"><b>Why this priority:</b> ${esc(r.reason)}</p>${r.safety?`<div class="safe"><b>Safety escalation</b><br>${esc(r.safety)}</div>`:''}<div class="field-grid"><div><label for="property">Property</label><input id="property" value="${attr(r.property)}"></div><div><label for="category">Category</label><input id="category" value="${attr(r.category)}"></div></div><label for="access">Access notes</label><input id="access" value="${attr(r.access)}"><label for="reply">Draft tenant reply</label><textarea id="reply">${esc(r.reply)}</textarea><div class="result-actions"><button class="primary" id="assign">${fromExisting?'Save review':'Save to review queue'}</button><button class="secondary" id="copyReply">Copy reply</button></div><p class="hint">Review and edit everything before taking action. Nothing is sent automatically.</p>`;
  $('assign').onclick=()=>{
    const item={...activeResult,property:$('property').value,category:$('category').value,access:$('access').value,reply:$('reply').value};
    const old=requests.find(x=>x.message===message);
    if(old){old.title=item.title;old.address=item.property;old.category=item.category;old.priority=item.priority;old.status='review';old.access=item.access;old.reply=item.reply;old.age='Just now'}
    else{requests.unshift({id:`RR-${2049+requests.length}`,title:item.title,address:item.property,tenant:'New tenant request',age:'Just now',status:'review',priority:item.priority,category:item.category,access:item.access,message,reply:item.reply})}
    render();toast('Request saved to the review queue');
  };
  $('copyReply').onclick=async()=>{try{await navigator.clipboard.writeText($('reply').value);toast('Reply copied')}catch{toast('Select and copy the reply text')}};
  $('detailPanel').scrollIntoView({behavior:'smooth',block:'nearest'});
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}function attr(s){return esc(s)}
function toast(s){$('toast').textContent=s;$('toast').classList.add('on');setTimeout(()=>$('toast').classList.remove('on'),1900)}
document.querySelectorAll('[data-example]').forEach(b=>b.onclick=()=>{$('message').value=RepairRelay.examples[b.dataset.example];$('message').focus()});
$('reviewRequest').onclick=()=>runReview(false);$('newRequest').onclick=()=>{$('message').value='';$('message').focus();$('intakePanel')?.scrollIntoView({behavior:'smooth'});$('message').scrollIntoView({behavior:'smooth',block:'center'})};$('filter').onchange=render;render();
