'use strict';

const sanctuaryKey = 'ember-steps:v2';
const targetSteps = 10000;
const dayMs = 86400000;

function dateKey(now = new Date()) {
  return String(now.getFullYear()) + '-' + String(now.getMonth()+1).padStart(2,'0') +
    '-' + String(now.getDate()).padStart(2,'0');
}

function dayNumber(key) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return NaN;
  const time = Date.parse(key + 'T00:00:00Z');
  return Number.isFinite(time) && new Date(time).toISOString().slice(0,10) === key ? time / dayMs : NaN;
}

function moveDate(key, amount) {
  return new Date((dayNumber(key) + amount) * dayMs).toISOString().slice(0,10);
}

function decodeState(raw) {
  const clean = {days:{}};
  const source = JSON.parse(raw || 'null');
  for (const [key, count] of Object.entries(source?.days || {})) {
    if (Number.isFinite(dayNumber(key)) && Number.isSafeInteger(count) && count > 0) clean.days[key] = count;
  }
  return clean;
}

function consecutive(days, end, threshold=targetSteps) {
  let size = 0;
  while ((days[moveDate(end, -size)] || 0) >= threshold) size++;
  return size;
}

function currentRun(days, today, threshold=targetSteps) {
  const end = (days[today] || 0) < threshold ? moveDate(today,-1) : today;
  return consecutive(days,end,threshold);
}

function earnedParty(days, today) {
  const completed = Object.keys(days).filter(key => key <= today && days[key] >= targetSteps).sort();
  let run = [];
  let earned = [];
  for (const day of completed) {
    if (run.length && moveDate(run.at(-1),1) !== day) run = [];
    run.push(day);
    if (run.length % 30 === 0) earned = run.slice(-30);
  }
  return earned;
}
