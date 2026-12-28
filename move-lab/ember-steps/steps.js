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

const key = 'ember-steps:v1';
const gym = document.querySelector('#dragon');
const motionButton = document.querySelector('#sensor');
const motionStatus = document.querySelector('#sensor-status');
const notice = document.querySelector('#notice');
const breath = document.querySelector('#breath');
const entry = document.querySelector('#entry');
const fmt = new Intl.NumberFormat();
const motionSupported = window.isSecureContext && typeof window.DeviceMotionEvent !== 'undefined';
let steps = 0;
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
  const prior = Number(localStorage.getItem(key) || '0');
  if (Number.isSafeInteger(prior) && prior >= 0) steps = prior;
} catch {
  saved = false;
}

const stageIndex = () => Math.min(10, Math.floor(steps / 1000));
const list = document.querySelector('#milestones');
const labels = stages.map(([name], index) => {
  const row = document.createElement('li');
  row.textContent = fmt.format(index * 1000) + ' · ' + name;
  return row;
});
list.replaceChildren(...labels);

function render() {
  const level = stageIndex();
  document.querySelector('#steps').textContent = fmt.format(steps);
  document.querySelector('#progress').value = Math.min(steps, 10000);
  document.querySelector('#stage').textContent = stages[level][0];
  document.querySelector('#level').textContent = level;
  document.querySelector('#description').textContent = stages[level][1];
  document.querySelector('#next').textContent = level < 10
    ? fmt.format((level + 1) * 1000 - steps) + ' steps to ' + stages[level + 1][0] + '.'
    : 'Final form unlocked. Keep walking or let Ashwing breathe fire.';
  gym.setAttribute('aria-label', stages[level].join('. '));
  breath.hidden = level !== 10;
  labels.forEach((row, i) => {
    row.classList.toggle('unlocked', i <= level);
    if (i === level) row.setAttribute('aria-current','step');
    else row.removeAttribute('aria-current');
  });
  scene(gym, level, performance.now(), breathUntil);
}

function addSteps(amount, manual = false) {
  const before = stageIndex();
  steps = Math.min(Number.MAX_SAFE_INTEGER, steps + amount);
  try {
    localStorage.setItem(key, String(steps));
  } catch {
    saved = false;
  }
  const after = stageIndex();
  if (after === 10 && before < 10) breathUntil = performance.now() + 4200;
  render();
  if (after === 10 && before < 10 && !animation) animate(performance.now());
  if (after > before || manual) {
    notice.textContent = (after > before ? 'Unlocked ' + stages[after][0] + '!' :
      'Added ' + fmt.format(amount) + ' steps.') + (saved ? '' : ' Progress could not be saved in this browser.');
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

window.addEventListener('storage',event => {
  if (event.key !== key) return;
  const total = Number(event.newValue || '0');
  if (Number.isSafeInteger(total) && total >= 0) {steps = total; render();}
});

document.querySelector('#manual').onsubmit = event => {
  event.preventDefault();
  if (!entry.reportValidity() || !Number.isSafeInteger(entry.valueAsNumber)) return;
  addSteps(entry.valueAsNumber,true);
  entry.value = '';
};

const still = window.matchMedia('(prefers-reduced-motion: reduce)');
let animation = 0;

function animate(time) {
  scene(gym, stageIndex(), time, breathUntil);
  if (!still.matches && time < breathUntil) animation = requestAnimationFrame(animate);
  else animation = 0;
}

breath.onclick = () => {
  breathUntil = performance.now() + 4200;
  if (!animation) animate(performance.now());
};

render();
