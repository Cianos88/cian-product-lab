const form = document.querySelector('form');
const id = Number(form.dataset.app);
const fields = [...form.querySelectorAll('textarea')].slice(0, 4);
const result = document.querySelector('#result');
const status = document.querySelector('#status');
const ai = document.querySelector('#ai');
const money = amount => new Intl.NumberFormat('en-IE', {style:'currency', currency:'EUR'}).format(amount);
function number(text, max = 100000) {
  const value = Number(text);
  if (!Number.isFinite(value) || value < 0 || value > max) throw new Error('Enter a valid number between 0 and ' + max + '.');
  return value;
}
const workflows = [
  ([job,hours,rate,parts]) => ['Work completed',job,'Labour: '+money(number(hours)*number(rate)),'Parts: '+money(number(parts)),'Subtotal before tax: '+money(number(hours)*number(rate)+number(parts)),'Follow-up: Confirm any additional work separately.'],
  ([question,guide,channel]) => ['Question',question,'Property guide for review',guide,'Reply draft','Thanks for asking. Here are the details from the property guide: '+guide,'For anything else, please use this contact route: '+channel],
  ([goal,players,minutes,kit]) => {
    const total = number(minutes,180), count = number(players,100);
    if (!Number.isInteger(total) || total < 15 || !Number.isInteger(count) || count < 2) throw Error('Use whole numbers, with at least 2 players and 15 minutes.');
    const warm = Math.floor(total*.2), drill = Math.floor(total*.4), groups = Math.ceil(count/5);
    return [goal,kit,'Split '+count+' players into '+groups+' groups.','Warm-up ('+warm+' min): move and pass in groups.','Practice ('+drill+' min): rehearse the goal, then add opposition.','Game and review ('+(total-warm-drill)+' min): reward actions that support the goal.'];
  },
  ([request,placement,size,availability]) => ['Consultation brief',request,'Placement: '+placement,'Approximate size: '+size,'Availability: '+availability,'Ask about references and design flexibility. Confirm timing and deposit after reviewing the design.'],
  ([item,price,cost,fees]) => ['Listing draft',item,'Asking price: '+money(number(price)),'Estimated proceeds after costs: '+money(number(price)-number(cost)-number(fees)),'Add measurements, photos and any visible flaws before listing.'],
  ([topic,success,practice,time]) => ['Parent update','Today we worked on '+topic+'. Progress: '+success+'. Our next focus is '+practice+'.','Practice plan ('+time+')','Explain one example aloud. Try three similar examples. Mark anything you want to revisit together.'],
  ([note,minutes,rate,next]) => ['Owner update',note,'Visit length: '+number(minutes)+' minutes','Visit charge: '+money(number(minutes)*number(rate)/60),'Next visit: '+next],
  ([priorities,start,hours,moments]) => {
    if (!/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(start)) throw Error('Enter start time as HH:MM.');
    const [h,m] = start.split(':').map(Number);
    const end = h*60+m+Math.round(number(hours,24)*60);
    const time = [Math.floor(end/60)%24,end%60].map(n=>String(n).padStart(2,'0')).join(':');
    return ['Proposal outline',priorities,'Coverage: '+start+' to '+time+(end>=1440?' next day':''),'Must-capture moments: '+moments,'Confirm travel gaps, venue access and a family photo contact.'];
  },
  ([facts,support,follow,time]) => ['Visit time: '+time,'Observations',facts,'Support provided',support,'Handover for review',follow],
  ([item,price,cost,commission]) => {
    const sell = number(price), direct = number(cost), rate = number(commission,100);
    return [item,'Commission per item: '+money(sell*rate/100),'Contribution after listed costs: '+money(sell-direct-sell*rate/100),'Contribution without commission: '+money(sell-direct),'Before overhead and any tax effects.'];
  }
];
function draft() {
  return workflows[id](fields.map(field=>field.value.trim())).join('\n\n');
}
form.onsubmit = event => {
  event.preventDefault();
  try { result.value = draft(); status.textContent = 'Offline draft ready.'; }
  catch (error) { result.value = ''; status.textContent = error.message; }
};
ai.onclick = async () => {
  if (!form.reportValidity()) return;
  if (location.protocol === 'file:') { status.textContent = 'Start the local server to use AI.'; return; }
  ai.disabled = true;
  status.textContent = 'Preparing AI draft…';
  try {
    const text = draft() + '\n\nSource fields:\n' + fields.map(field=>field.parentElement.firstChild.textContent+': '+field.value).join('\n');
    const response = await fetch('/assist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,text})});
    if (!response.ok) throw Error('Check the local server and model, then try again.');
    result.value = await response.text();
    status.textContent = 'AI draft ready. Check against the source fields.';
  } catch(error) { status.textContent = error.message; }
  finally { ai.disabled = false; }
};
document.querySelector('#save').onclick = () => {
  if (!result.value.trim()) { status.textContent = 'Prepare a draft first.'; return; }
  const href = URL.createObjectURL(new Blob([result.value],{type:'text/plain'}));
  const link = document.createElement('a');
  link.href = href;
  link.download = document.title + '-draft.txt';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(href),1000);
};