'use strict';

const stages = [
  ['Ember Egg', 'Something moves beneath the shell. A thin seam of orange light appears.'],
  ['Matchspark', 'The shell cracks. A tiny dragon peeps out.'],
  ['Copperclaw', 'Copper scales grow across its back and its claws start to show.'],
  ['Cinder Scout', 'Small wings unfold and catch the warm air.'],
  ['Smokecrest', 'A crest rises. Its first puff of smoke curls into the night.'],
  ['Gilded Drake', 'The wings spread wide and a line of molten gold runs down its spine.'],
  ['Ashwind', 'The dragon grows into a glider with horns and a sweeping tail.'],
  ['Obsidian Wyvern', 'The scales darken, and a trail of sparks follows the tail.'],
  ['Storm of Embers', 'A fiery crown frames its horns and the valley glows below.'],
  ['Furnace King', 'Its chest rings like a furnace. One final evolution remains.'],
  ['Ashwing Ascendant', 'A massive, armoured dragon with wings of burning copper and a roar of fire.']
];

const legacyKey = 'ember-steps:v1';
const gym = document.querySelector('#dragon');
const motionButton = document.querySelector('#sensor');
const motionStatus = document.querySelector('#sensor-status');
const notice = document.querySelector('#notice');
const breath = document.querySelector('#breath');
const entry = document.querySelector('#entry');
const fmt = new Intl.NumberFormat();
const motionSupported = window.isSecureContext && typeof window.DeviceMotionEvent !== 'undefined';
let today = dateKey();
let viewedDate = today;
let sanctuary = {days:{}};
let partyDates = [];
let lastArchived = '';
const nativeStore = window.webkit?.messageHandlers?.sanctuaryStore;
const android = window.EmberAndroid;
let saved = true;
let counting = false;
let armed = false;
let baseline;
let envelope;
let peakTime = -Infinity;
let previousSample;
let sensorTimeout = 0;
let breathUntil = 0;

try {
  const raw = android?.getState() ?? window.emberNativeState ?? localStorage.getItem(sanctuaryKey);
  sanctuary = decodeState(raw);
  if (!raw) {
    const previous = Number(localStorage.getItem(legacyKey) || '0');
    if (Number.isSafeInteger(previous) && previous > 0) sanctuary.days[today] = previous;
    persist();
  }
} catch {
  saved = false;
}

function persist() {
  const raw = JSON.stringify(sanctuary);
  if (nativeStore) nativeStore.postMessage(raw);
  try {
    localStorage.setItem(sanctuaryKey,raw);
  } catch {
    saved = Boolean(nativeStore);
  }
}

const dateFormat = new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const shortDate = new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',timeZone:'UTC'});
const levelFor = day => Math.min(10, Math.floor((sanctuary.days[day] || 0) / 1000));
function dateTint(day) { return ((dayNumber(day) % 9) - 4) * 13; }

function refreshDate() {
  const next = dateKey();
  if (next === today) return;
  if (viewedDate === today) viewedDate = next;
  today = next;
  breathUntil = 0;
  render();
}

const list = document.querySelector('#milestones');
const labels = stages.map(([name], index) => {
  const row = document.createElement('li');
  row.textContent = fmt.format(index * 1000) + ' · ' + name;
  return row;
});
list.replaceChildren(...labels);

const roost = document.querySelector('#roost');
const partyButton = document.querySelector('#party');
const dialog = document.querySelector('#party-dialog');

function drawScene(time) {
  const yesterday = moveDate(today,-1);
  const greeter = viewedDate===today && levelFor(yesterday)>0
    ? {level:levelFor(yesterday),tint:dateTint(yesterday)} : null;
  scene(gym,levelFor(viewedDate),time,breathUntil,greeter,dateTint(viewedDate));
}

function renderArchive() {
  const streak = currentRun(sanctuary.days,today);
  const hatchRun = currentRun(sanctuary.days,today,1000);
  const finished = Object.keys(sanctuary.days).filter(key => sanctuary.days[key]>=targetSteps).length;
  partyDates = earnedParty(sanctuary.days,today);
  document.querySelector('#run').textContent =
    fmt.format(streak) + ' consecutive days at 10,000 steps · ' + fmt.format(finished) + ' fully grown in your sanctuary';
  document.querySelector('#run-progress').value=Math.min(streak,30);
  document.querySelector('#hatch-run').textContent = 'Hatch streak: ' + fmt.format(hatchRun) + ' days at 1,000 steps.';
  const yesterday = moveDate(today,-1);
  document.querySelector('#greeting').textContent = levelFor(yesterday)>0
    ? stages[levelFor(yesterday)][0] + ' from yesterday is here to greet today’s egg.'
    : 'Come back tomorrow to see the dragon you raise today. Even a small hatchling gets a place here.';
  partyButton.disabled = partyDates.length === 0;
  partyButton.textContent = partyDates.length ? 'See the dragon party' : 'Dragon party · unlock at 30 days';

  const dates = [today,...Object.keys(sanctuary.days).filter(key=>key<today).sort().reverse()];
  const stateKey = dates.map(date=>`${date}:${levelFor(date)}`).join(',') + '|' + viewedDate;
  if (stateKey === lastArchived) return;
  lastArchived=stateKey;
  const focusedDate=roost.contains(document.activeElement)?document.activeElement.dataset.date:null;
  roost.replaceChildren(...dates.map(day=>{
    const row=document.createElement('li');
    const button=document.createElement('button');
    const subtitle=document.createElement('small');
    const level=levelFor(day);
    button.type='button';
    button.dataset.date=day;
    button.textContent=day===today?'Today':shortDate.format(new Date(day+'T00:00:00Z'));
    button.classList.toggle('today',day===today);
    button.classList.toggle('complete',level===10);
    button.setAttribute('aria-pressed',String(day===viewedDate));
    subtitle.textContent=stages[level][0];
    button.append(subtitle);
    button.onclick=()=>{
      viewedDate=day;
      breathUntil=0;
      render();
    };
    row.append(button);
    return row;
  }));
  if (focusedDate) roost.querySelector('[data-date="'+focusedDate+'"]')?.focus({preventScroll:true});
}

function render() {
  const level=levelFor(viewedDate);
  const count=sanctuary.days[viewedDate] || 0;
  document.querySelector('#journey').textContent=viewedDate===today?'Today’s dragon':'Archived dragon';
  document.querySelector('#day-label').textContent=dateFormat.format(new Date(viewedDate+'T00:00:00Z'));
  document.querySelector('#steps').textContent=fmt.format(count);
  document.querySelector('#progress').value=Math.min(count,targetSteps);
  document.querySelector('#stage').textContent=stages[level][0];
  document.querySelector('#level').textContent=level;
  document.querySelector('#description').textContent=stages[level][1];
  document.querySelector('#next').textContent=level<10
    ? (viewedDate===today ? fmt.format((level+1)*1000-count)+' steps to '+stages[level+1][0]+'.'
      : 'This dragon is resting in the sanctuary.')
    : 'Ashwing Ascendant unlocked.';
  document.querySelector('#return-today').hidden=viewedDate===today;
  gym.setAttribute('aria-label',stages[level].join('. '));
  breath.hidden=level!==10;
  labels.forEach((row,i)=>{
    row.classList.toggle('unlocked',i<=level);
    if(i===level) row.setAttribute('aria-current','step');
    else row.removeAttribute('aria-current');
  });
  document.querySelector('#controls-today').hidden=viewedDate!==today;
  drawScene(performance.now());
  renderArchive();
}

function addSteps(amount,manual=false) {
  refreshDate();
  const before=levelFor(today);
  const priorParty=partyDates.at(-1);
  if (android) sanctuary = decodeState(android.addSteps(today, amount));
  else {
    sanctuary.days[today]=Math.min(Number.MAX_SAFE_INTEGER,(sanctuary.days[today]||0)+amount);
    persist();
  }
  const after=levelFor(today);
  if(after===10&&before<10&&viewedDate===today) breathUntil=performance.now()+4200;
  render();
  if(after===10&&before<10&&viewedDate===today&&!animation) animate(performance.now());
  if(after>before||manual) {
    notice.textContent=(after>before?'Unlocked '+stages[after][0]+'!':'Added '+fmt.format(amount)+' steps.')+
      (saved?'':' Progress could not be saved in this browser.');
  }
  if(partyDates.at(-1)&&partyDates.at(-1)!==priorParty) {
    notice.textContent='Thirty dragons have gathered. Your festival is ready!';
  }
}

function onMotion(event) {
  const vector = event.accelerationIncludingGravity;
  if (!vector || ![vector.x,vector.y,vector.z].every(Number.isFinite)) return;
  const now = performance.now();
  if (previousSample === undefined) {
    motionStatus.textContent = 'Counting in this visible tab. Keep the phone with you as you walk.';
    clearTimeout(sensorTimeout);
  }
  const magnitude = Math.hypot(vector.x,vector.y,vector.z);
  const gap = previousSample === undefined ? 0 : now - previousSample;
  previousSample = now;
  if (baseline === undefined || gap > 500) {
    baseline = magnitude;
    envelope = 0;
    armed = true;
    peakTime = now;
    return;
  }
  baseline += (magnitude - baseline) * (1 - Math.exp(-gap/450));
  envelope += (magnitude - baseline - envelope) * (1 - Math.exp(-gap/55));
  if (envelope < 0.25) armed = true;
  if (armed && envelope > 1.15 && now - peakTime >= 290) {
    peakTime = now;
    armed = false;
    addSteps(1);
  }
}

function stopMotion(message) {
  window.removeEventListener('devicemotion',onMotion);
  clearTimeout(sensorTimeout);
  counting = false;
  motionButton.textContent = 'Start motion counting';
  motionStatus.textContent = message;
}

motionButton.onclick = async () => {
  if (android) {
    if (android.active()) android.stop(); else android.start();
    return;
  }
  if (counting) return stopMotion('Motion counting is off.');
  if (!motionSupported) {
    motionStatus.textContent = 'Phone motion needs a compatible browser on HTTPS. Manual logging works here.';
    return;
  }
  motionButton.disabled = true;
  try {
    if (typeof DeviceMotionEvent.requestPermission === 'function' &&
        await DeviceMotionEvent.requestPermission() !== 'granted') {
      motionStatus.textContent = 'Phone motion permission was not granted. You can still add steps manually.';
      return;
    }
    if (document.hidden) return;
    previousSample = baseline = undefined;
    counting = true;
    window.addEventListener('devicemotion',onMotion);
    motionButton.textContent = 'Stop motion counting';
    motionStatus.textContent = 'Waiting for phone motion…';
    sensorTimeout = setTimeout(() => {
      if (previousSample === undefined) stopMotion('No motion data received. Try a supported phone or log steps manually.');
    },6000);
  } catch {
    stopMotion('Phone motion is unavailable. You can still add steps manually.');
  } finally {
    motionButton.disabled = false;
  }
};

document.addEventListener('visibilitychange',() => {
  if (document.hidden && counting) stopMotion('Counting paused while the page was hidden. Start it again when you’re ready.');
});

window.addEventListener('storage',event=>{
  if(event.key!==sanctuaryKey) return;
  try {sanctuary=decodeState(event.newValue); render();} catch {}
});

document.querySelector('#return-today').onclick=()=>{
  viewedDate=today;
  render();
};

let partyAnimation=0;
let partyStarted=0;
function openParty(dragons, preview=false) {
  if(dragons.length!==30) return;
  dialog.showModal();
  document.querySelector('#party-kicker').textContent=preview?'Sample festival · 30 dragons':'30 dragons · 30 days';
  document.querySelector('#party-summary').textContent=preview
    ? 'A preview of what your sanctuary can unlock. Your real dragons will take these places.'
    : 'Your thirty Ashwings, from '+shortDate.format(new Date(dragons[0]+'T00:00:00Z'))+
      ' to '+shortDate.format(new Date(dragons.at(-1)+'T00:00:00Z'))+'. The party stays unlocked.';
  partyStarted=performance.now();
  function draw(time) {
    const moving=!still.matches&&time-partyStarted<5500;
    partyScene(document.querySelector('#party-scene'),dragons,time,moving);
    if(moving&&dialog.open) partyAnimation=requestAnimationFrame(draw);
  }
  draw(partyStarted);
}
partyButton.onclick=()=>openParty(partyDates);
document.querySelector('#preview-party').onclick=()=>
  openParty(Array.from({length:30},(_,index)=>moveDate(today,index-29)),true);
dialog.addEventListener('close',()=>cancelAnimationFrame(partyAnimation));

document.querySelector('#manual').onsubmit = event => {
  event.preventDefault();
  if (!entry.reportValidity() || !Number.isSafeInteger(entry.valueAsNumber)) return;
  addSteps(entry.valueAsNumber,true);
  entry.value = '';
};

const still = window.matchMedia('(prefers-reduced-motion: reduce)');
let animation = 0;

function animate(time) {
  drawScene(time);
  if (!still.matches && time < breathUntil) animation = requestAnimationFrame(animate);
  else animation = 0;
}

breath.onclick = () => {
  breathUntil = performance.now() + 4200;
  if (!animation) animate(performance.now());
};

render();

setInterval(refreshDate,1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden) refreshDate();});

if (!android && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  navigator.serviceWorker.register('./worker.js').catch(()=>{});
}
const install = document.querySelector('#install');
window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();
  install.hidden=false;
  install.onclick=async()=>{
    install.hidden=true;
    await event.prompt();
  };
});

if (android) {
  document.querySelector('#tracker-hint').textContent =
    'Start a walk session to count steps with the phone’s step detector, even with the screen locked.';
  document.querySelector('#install-help').hidden = true;
  document.querySelector('#browser-help').textContent =
    'Android counts steps after you start a session. Stop counting from this screen or from the walk notification if notifications are enabled. Only add steps that weren’t already logged.';
  let previousState = android.getState();
  setInterval(() => {
    const next = android.getState();
    if (next !== previousState) {
      previousState = next;
      const before = levelFor(today);
      sanctuary = decodeState(next);
      render();
      const after = levelFor(today);
      if (after > before) {
        notice.textContent = 'Unlocked ' + stages[after][0] + '!';
        if (after === 10 && viewedDate === today) {
          breathUntil = performance.now() + 4200;
          if (!animation) animate(performance.now());
        }
      }
    }
    motionButton.textContent = android.active() ? 'Stop counting' : 'Start step counting';
    motionStatus.textContent = android.status();
  }, 750);
}
