'use strict';
const $ = id => document.getElementById(id);
const meals = ['Breakfast','Lunch','Dinner'];
const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const key = 'no-gluten-no-cry:v2';
const stores = ['Aldi Ireland','Lidl Ireland','Dunnes Stores','Marks & Spencer Ireland','Tesco Ireland','SuperValu Ireland'];
let catalog, byId, active;
let saved = {};
try { saved = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch {}

function prefs() {
  return {
    people:$('people').valueAsNumber,
    profile:$('profile').value,
    diet:$('diet').value,
    speed:$('speed').value,
    dairy:$('dairy').checked,
    store:$('store').value
  };
}
function dietAllows(recipe,diet) {
  if (diet === 'any') return true;
  if (diet === 'vegan') return recipe.diet === 'vegan';
  if (diet === 'vegetarian') return recipe.diet === 'vegan' || recipe.diet === 'vegetarian';
  if (diet === 'pescatarian') return recipe.diet === 'vegan' || recipe.diet === 'vegetarian' || recipe.diet === 'fish';
  return true;
}
function pools(p) {
  return meals.map(meal => catalog.recipes.filter(r => r.meal === meal &&
    dietAllows(r,p.diet) && (!p.dairy || !r.dairy) && (p.speed !== 'quick' || r.minutes <= 30)));
}
function valid(plan,options) {
  return Array.isArray(plan) && plan.length === 7 && plan.every(day => Array.isArray(day) && day.length === 3 &&
    day.every((id,i) => options[i].some(r => r.id === id)));
}
function shuffled(values) {
  const result=[...values];
  for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}
  return result;
}
function localPlan(options) {
  if(options.some(lane=>lane.length===0)) return null;
  const lanes=options.map(shuffled);
  return days.map((_,d)=>lanes.map(lane=>lane[d%lane.length].id));
}
function write() {
  try { localStorage.setItem(key,JSON.stringify(active)); }
  catch { $('status').textContent += ' This browser could not save the plan.'; }
}
function setPlan(plan,p,source,checked=[]) {
  if(!plan){$('status').textContent='There are no recipes for that combination yet. Try a different food preference or cooking pace.';return;}
  active={plan,prefs:p,source,checked};
  $('status').textContent=source==='ai'?'AI plan ready. The plan uses only recipes in this checked library.':'Your week is ready. Tap any meal to see the recipe.';
  render();
  write();
}
function label(text,tag) {
  const el=document.createElement(tag);
  el.textContent=text;
  return el;
}
const nf=new Intl.NumberFormat('en-IE',{maximumFractionDigits:1});
function amount(quantity,unit) {
  return nf.format(quantity)+(unit==='each'?'':' '+unit);
}
function euro(value) { return new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR',minimumFractionDigits:2,maximumFractionDigits:2}).format(Math.round(value*10)/10); }
function packageCost(quantity,item) { const size=item.price.packageSize; const price=item.price.packagePrice; return size>0&&price>0?Math.ceil(quantity/size)*price:quantity*item.price.unitRate; }
function estimateCost(recipe,people=1) { return Object.entries(recipe.ingredients).reduce((sum,[index,quantity])=>{const item=catalog.ingredients[Number(index)],size=item.price.packageSize,price=item.price.packagePrice;return sum+(size>0&&price>0?quantity*people*price/size:quantity*people*item.price.unitRate);},0); }
function shoppingCost() { return totals().reduce((sum,[index,quantity])=>sum+packageCost(quantity,catalog.ingredients[index]),0); }
function recipeList(recipe,people) {
  return Object.entries(recipe.ingredients).map(([index,count])=>{
    const item=catalog.ingredients[Number(index)];
    return amount(count*people,item.unit)+' '+item.name+(item.check?' · check current gluten-free label':'');
  });
}
function openRecipe(recipe) {
  $('recipe-name').textContent=recipe.name;
  $('recipe-photo').className='recipe-photo recipe-photo-large '+recipe.imageClass;
  $('recipe-photo').setAttribute('aria-label','Finished '+recipe.name);
  $('recipe-cost').textContent='Approx. total cost of the ingredient amounts used: '+euro(estimateCost(recipe,active.prefs.people))+' for '+active.prefs.people+(active.prefs.people===1?' person':' people')+'. The shopping section estimates full packs for the whole week.';
  const sourceBox=$('recipe-source');sourceBox.replaceChildren();
  if(recipe.sources?.length){
    sourceBox.append(label('Original gluten-free adaptation, inspired by: ','span'));
    recipe.sources.forEach((source,i)=>{if(i)sourceBox.append(document.createTextNode(' · '));const link=label(source.label,'a');link.href=source.url;link.target='_blank';link.rel='noopener';sourceBox.append(link);});
  }
  $('recipe-method').textContent=recipe.minutes+' min · '+recipe.method;
  $('recipe-ingredients').replaceChildren(...recipeList(recipe,active.prefs.people).map(x=>label(x,'li')));
  $('recipe-profile-note').textContent=active.prefs.profile==='coeliac'
    ? 'Coeliac mode: check the current pack label and prevent cross-contact during storage and preparation.'
    : 'Sensitivity mode: recipes avoid gluten ingredients. Packaged items still need a current label check.';
  $('recipe').showModal();
}
function totals() {
  const sum=new Map();
  for(const id of active.plan.flat()) {
    for(const [index,quantity] of Object.entries(byId.get(id).ingredients)) {
      const number=Number(index);
      sum.set(number,(sum.get(number)||0)+quantity*active.prefs.people);
    }
  }
  return [...sum].sort(([a],[b])=>catalog.ingredients[a].name.localeCompare(catalog.ingredients[b].name));
}
function groceryGroups() {
  const groups=new Map();
  for(const [index,quantity] of totals()) {
    const item=catalog.ingredients[index];
    if(!groups.has(item.aisle))groups.set(item.aisle,[]);
    groups.get(item.aisle).push({index,item,quantity});
  }
  return [...groups].sort(([a],[b])=>a.localeCompare(b));
}
function renderGuides() {
  $('snack-list').replaceChildren(...catalog.snacks.map(item=>{
    const card=label('','article');card.className='guide-card';
    card.append(label(item.name,'h3'),label(item.when,'strong'),label(item.detail,'p'));
    return card;
  }));
  $('drink-list').replaceChildren(...catalog.drinks.map(item=>{
    const card=label('','article');card.className='guide-card';
    card.append(label(item.name,'h3'),label(item.when,'strong'),label(item.detail,'p'));
    return card;
  }));
  $('profile-note').textContent=active.prefs.profile==='coeliac'
    ? 'Coeliac mode is selected. This changes the safety reminders, not the recipes: use current labels and prevent cross-contact at every step.'
    : 'Gluten sensitivity/intolerance mode is selected. The recipes avoid gluten ingredients; packaged foods still need a current label check.';
}
function render() {
  $('week').replaceChildren(...active.plan.map((row,d)=>{
    const day=label('','article');day.className='day';day.append(label(days[d],'h3'));
    for(const [i,id] of row.entries()) {
      const r=byId.get(id),btn=label('','button');
      btn.type='button';btn.className='meal';
      const photo=label('','span');photo.className='recipe-photo '+r.imageClass;photo.setAttribute('aria-label','Finished '+r.name);
      btn.append(photo,label(meals[i]+' · '+r.minutes+' min','small'),label(r.name,'span'),label(euro(estimateCost(r,active.prefs.people))+' total ingredient cost · '+active.prefs.people+(active.prefs.people===1?' person':' people'),'small'));
      btn.onclick=()=>openRecipe(r);day.append(btn);
    }
    return day;
  }));
  $('servings').textContent='For '+active.prefs.people+(active.prefs.people===1?' person':' people')+' · shopping list for '+active.prefs.store+'. Estimated checkout for the full packs needed across this week: '+euro(shoppingCost())+'. Shared ingredients are counted once; this assumes you have none in your cupboard. The store setting organises the list, while prices are typical Irish shelf-price estimates, not live quotes for that shop; offers, brands and pack sizes vary.';
  $('groceries').replaceChildren(...groceryGroups().map(([aisle,items])=>{
    const group=label('','section');group.className='aisle';group.append(label(aisle,'h3'));
    for(const {index,item,quantity} of items) {
      const row=label('','label'),check=document.createElement('input');
      check.type='checkbox';check.checked=active.checked.includes(index);
      check.onchange=()=>{active.checked=active.checked.filter(x=>x!==index);if(check.checked)active.checked.push(index);write();};
      const packCount=Math.max(1,Math.ceil(quantity/item.price.packageSize));const packText=' · buy '+packCount+' × '+amount(item.price.packageSize,item.unit)+' '+item.name+' ('+euro(packCount*item.price.packagePrice)+')';row.append(check,label(amount(quantity,item.unit)+' '+item.name+packText+(item.check?' · check gluten-free label':''),'span'));
      group.append(row);
    }
    return group;
  }));
  renderGuides();
}
$('preferences').onsubmit=event=>{
  event.preventDefault();
  if(!$('preferences').reportValidity())return;
  const p=prefs(),options=pools(p);
  setPlan(localPlan(options),p,'offline');
};
$('ai').onclick=async()=>{
  if(!$('preferences').reportValidity())return;
  const value=$('endpoint').value.trim()||(location.hostname==='127.0.0.1'&&location.port==='8790'?'/plan':'');
  if(!value){$('ai-settings').open=true;$('status').textContent='Enter your AI server address, or make an offline plan.';return;}
  let url;
  try{url=new URL(value,location.href);}catch{$('status').textContent='Enter a valid AI server address.';return;}
  if(url.username||url.password||!(url.protocol==='https:'||(url.protocol==='http:'&&['127.0.0.1','localhost'].includes(url.hostname)&&url.origin===location.origin))){$('status').textContent='Use an HTTPS server address.';return;}
  const p=prefs(),options=pools(p),button=$('ai'),oldPlan=active;
  button.disabled=true;$('status').textContent='Pip is arranging the week…';
  try{
    const headers={'Content-Type':'application/json'},token=$('token').value.trim();
    if(token)headers.Authorization='Bearer '+token;
    const response=await fetch(url,{method:'POST',headers,body:JSON.stringify(p),redirect:'error',signal:AbortSignal.timeout(30000)});
    if(!response.ok)throw new Error('Planner request rejected');
    const {plan}=await response.json();
    if(!valid(plan,options))throw new Error('Unknown recipe');
    if(oldPlan!==active){$('status').textContent='Your newer meal plan was kept.';return;}
    setPlan(plan,p,'ai');
  }catch{$('status').textContent='AI is unavailable or returned an invalid plan. Your current week is still here.';}
  finally{button.disabled=false;}
};
$('copy').onclick=async()=>{
  const text='Shopping at '+active.prefs.store+'\n\n'+groceryGroups().map(([aisle,items])=>aisle+'\n'+items.map(({item,quantity})=>'- '+amount(quantity,item.unit)+' '+item.name+(item.check?' (check current gluten-free label)':'')).join('\n')).join('\n\n');
  try{if(window.NoGlutenAndroid)window.NoGlutenAndroid.copyShopping(text);else await navigator.clipboard.writeText(text);$('shop-status').textContent='Irish shopping list copied.';}
  catch{$('shop-status').textContent='Clipboard unavailable here. You can still use the checklist.';}
};

async function start() {
  try{
    const res=await fetch('catalog.json?v=20261229-12');if(!res.ok)throw new Error();
    catalog=await res.json();byId=new Map(catalog.recipes.map(r=>[r.id,r]));
    if(saved.prefs){
      $('people').value=Number.isInteger(saved.prefs.people)&&saved.prefs.people>=1&&saved.prefs.people<=8?saved.prefs.people:1;
      $('profile').value=['coeliac','sensitivity'].includes(saved.prefs.profile)?saved.prefs.profile:'coeliac';
      $('diet').value=['any','pescatarian','vegetarian','vegan'].includes(saved.prefs.diet)?saved.prefs.diet:'any';
      $('speed').value=saved.prefs.speed==='quick'?'quick':'simple';
      $('dairy').checked=Boolean(saved.prefs.dairy);
      $('store').value=stores.includes(saved.prefs.store)?saved.prefs.store:'Tesco Ireland';
    }else{$('store').value='Tesco Ireland';}
    const p=prefs(),options=pools(p);
    if(valid(saved.plan,options))setPlan(saved.plan,p,saved.source==='ai'?'ai':'offline',Array.isArray(saved.checked)?saved.checked:[]);
    else setPlan(localPlan(options),p,'offline');
  }catch{$('status').textContent='The recipe library didn’t load. Reopen the app or reload the page.';}
}

function paintPip() {
  const ctx=$('pip').getContext('2d');
  if(!ctx)return;
  function oval(x,y,rx,ry,colour){ctx.fillStyle=colour;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();}
  const soft=ctx.createRadialGradient(200,160,24,200,160,176);
  soft.addColorStop(0,'#fff9ef');soft.addColorStop(1,'#f3bfd7');
  oval(205,168,149,146,soft);oval(207,286,130,15,'#aa52752c');
  ctx.fillStyle='#b76a57';ctx.beginPath();ctx.moveTo(241,247);ctx.bezierCurveTo(368,241,368,129,316,105);
  ctx.bezierCurveTo(274,85,254,126,271,151);ctx.bezierCurveTo(293,175,300,199,241,211);ctx.fill();
  oval(206,214,64,69,'#c77c62');oval(216,224,47,55,'#f4c39f');
  oval(155,270,29,14,'#b76a57');oval(233,270,30,14,'#b76a57');
  oval(142,111,22,37,'#bf755e');oval(214,100,22,36,'#bf755e');
  oval(142,111,12,24,'#e393a3');oval(214,100,12,24,'#e393a3');
  oval(177,147,66,54,'#cd8469');oval(178,164,53,32,'#f7ceb0');
  oval(151,145,7,9,'#392c33');oval(205,143,7,9,'#392c33');
  oval(153,142,2,3,'white');oval(207,140,2,3,'white');
  oval(136,165,12,5,'#df8ca1');oval(218,163,12,5,'#df8ca1');
  oval(178,156,6,4,'#7a4553');ctx.strokeStyle='#79464e';ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(178,161,7,0,Math.PI);ctx.stroke();
  oval(165,212,23,13,'#c77c62');oval(225,212,23,13,'#c77c62');
  ctx.fillStyle='#cf5275';ctx.beginPath();ctx.moveTo(173,207);
  ctx.bezierCurveTo(164,184,199,181,207,194);ctx.bezierCurveTo(221,183,232,205,218,224);
  ctx.quadraticCurveTo(204,246,199,246);ctx.quadraticCurveTo(176,232,173,207);ctx.fill();
  oval(198,196,17,4,'#719562');oval(199,192,6,8,'#719562');
  for(const [x,y] of [[188,210],[206,210],[195,222],[206,228]])oval(x,y,2,3,'#ffc5bb');
  for(const [x,y] of [[78,178],[292,57],[334,188],[85,85]]){
    ctx.fillStyle='#bd5985';ctx.beginPath();ctx.moveTo(x,y-10);ctx.lineTo(x+3,y-3);
    ctx.lineTo(x+10,y);ctx.lineTo(x+3,y+3);ctx.lineTo(x,y+10);ctx.lineTo(x-3,y+3);
    ctx.lineTo(x-10,y);ctx.lineTo(x-3,y-3);ctx.fill();
  }
}
$('profile').onchange=()=>{const mode=$('profile').value;$('profile-note').textContent=mode==='coeliac'?'Coeliac mode: recipes stay gluten-free; check packaged labels and prevent cross-contact at every step.':'Sensitivity mode: recipes avoid gluten ingredients; packaged foods still need a current label check.';};
paintPip();
start();
