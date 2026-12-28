const id = document.body.dataset.game;
const game = games[id];
const key = 'move-lab:v1:' + id;
const isoDay = /^\d{4}-\d{2}-\d{2}$/;
const status = document.querySelector('#status');
const goal = document.querySelector('#goal');
const logged = document.querySelector('#manual-minutes');
const choice = document.querySelector('#choice');
const clock = document.querySelector('#clock');
const timerButton = document.querySelector('#timer');
const finish = document.querySelector('#finish');
let activeDate = localDay();
let storageAvailable = true;

function readState() {
  const fallback = {goal:5, choice:0, days:{}, timer:{startedAt:null, elapsed:0}};
  try {
    const data = JSON.parse(localStorage.getItem(key) || 'null');
    if (!data || typeof data !== 'object') return fallback;
    const days = Object.fromEntries(Object.entries(data.days || {}).filter(([date, value]) =>
      isoDay.test(date) && Number.isInteger(value?.goal) && value.goal >= 1 && value.goal <= 60 &&
      Number.isFinite(value?.minutes) && value.minutes > 0
    ));
    const elapsed = data.timer?.elapsed;
    const started = data.timer?.startedAt;
    return {
      goal: Number.isInteger(data.goal) && data.goal >= 1 && data.goal <= 60 ? data.goal : fallback.goal,
      choice: Number.isInteger(data.choice) && data.choice >= 0 && data.choice < game.choices.length ? data.choice : 0,
      days,
      timer: {
        elapsed: Number.isFinite(elapsed) && elapsed >= 0 ? Math.min(elapsed, 7200000) : 0,
        startedAt: Number.isFinite(started) && started > 0 ? started : null
      }
    };
  } catch {
    return fallback;
  }
}

const state = readState();

function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    storageAvailable = false;
  }
}

function say(message) {
  status.textContent = message + (storageAvailable ? '' : ' This browser could not save progress beyond this page.');
}

const totalTime = () => Math.min(7200000, state.timer.elapsed +
  (state.timer.startedAt === null ? 0 : Math.max(0, Date.now() - state.timer.startedAt)));

function showTimer() {
  const seconds = Math.floor(totalTime() / 1000);
  clock.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2,'0');
  timerButton.textContent = state.timer.startedAt !== null ? 'Pause' : seconds ? 'Resume' : 'Start timer';
  finish.disabled = seconds < 1;
  document.querySelector('#clear-timer').disabled = seconds < 1 && state.timer.startedAt === null;
}

function render() {
  activeDate = localDay();
  const day = state.days[activeDate] || {goal:state.goal, minutes:0};
  const result = progress(state.days, game);
  const fmt = new Intl.NumberFormat(undefined, {maximumFractionDigits:2});
  const meter = document.querySelector('progress');
  meter.max = day.goal;
  meter.value = Math.min(day.goal,day.minutes);
  document.querySelector('#today').textContent = fmt.format(day.minutes) + ' / ' + day.goal + ' min today';
  document.querySelector('#days').textContent = result.completed + (result.completed === 1 ? ' goal day' : ' goal days');
  document.querySelector('#lifetime').textContent = fmt.format(result.minutes) + ' min total';
  document.querySelector('#stage').textContent = game.stages[result.stage];
  document.querySelector('#next').textContent = result.stage + 1 < game.stages.length
    ? 'Next: ' + game.stages[result.stage + 1] + ' at ' + game.thresholds[result.stage + 1] + ' goal days.'
    : 'All stages unlocked. Keep moving when it suits you.';
  goal.value = day.goal;
  goal.disabled = day.minutes >= day.goal;
  document.querySelector('#goal-hint').textContent = goal.disabled
    ? 'Today’s goal is complete. You can set a new goal tomorrow.'
    : 'Choose 1–60 minutes. Every session counts toward today.';
  const history = document.querySelector('#history');
  const recent = Object.entries(state.days).sort(([a],[b]) => b.localeCompare(a)).slice(0,7);
  history.replaceChildren(...recent.map(([date, log]) => {
    const row = document.createElement('li');
    row.textContent = date + ' · ' + fmt.format(log.minutes) + ' min' + (log.minutes >= log.goal ? ' · goal met' : '');
    return row;
  }));
  document.querySelector('#empty').hidden = recent.length > 0;
  paint(document.querySelector('canvas'),id,result.stage,result.completed,state.choice);
  showTimer();
}

function addMinutes(minutes) {
  const date = localDay();
  const day = state.days[date] || {goal:state.goal, minutes:0};
  const wasComplete = day.minutes >= day.goal;
  day.minutes = (Math.round(day.minutes * 60) + Math.round(minutes * 60)) / 60;
  state.days[date] = day;
  save();
  render();
  say(!wasComplete && day.minutes >= day.goal
    ? 'You reached today’s goal.'
    : 'Movement logged. Every bit adds up.');
}

for (const [index, label] of game.choices.entries()) {
  choice.add(new Option(label,index,index===state.choice,index===state.choice));
}
document.querySelector('#choice-label').textContent = game.optionLabel;
document.querySelector('#reward').textContent = game.reward;
document.querySelector('#prompt').textContent = game.prompt;
goal.onchange = () => {
  if (!goal.reportValidity()) return;
  const day = state.days[localDay()];
  if (day && day.minutes >= day.goal) { render(); return; }
  state.goal = goal.valueAsNumber;
  if (day) day.goal = state.goal;
  save();
  render();
  if (day && day.minutes >= day.goal) say('Your logged movement meets your updated goal.');
};
choice.onchange = () => {
  state.choice = Number(choice.value);
  save();
  render();
};

document.querySelector('#log').onsubmit = event => {
  event.preventDefault();
  if (!logged.reportValidity()) return;
  addMinutes(logged.valueAsNumber);
  logged.value = '';
};
timerButton.onclick = () => {
  if (state.timer.startedAt === null) {
    state.timer.startedAt = Date.now();
  } else {
    state.timer.elapsed = totalTime();
    state.timer.startedAt = null;
  }
  save();
  showTimer();
};
finish.onclick = () => {
  const seconds = Math.floor(totalTime() / 1000);
  if (!seconds) return;
  state.timer = {startedAt:null, elapsed:0};
  addMinutes(seconds / 60);
};
document.querySelector('#clear-timer').onclick = () => {
  state.timer = {startedAt:null, elapsed:0};
  save();
  showTimer();
  say('Timer cleared.');
};
render();
setInterval(() => {
  if (localDay() !== activeDate) render();
  else showTimer();
}, 300);
