const pounds = new Intl.NumberFormat('en-GB', {
  style: 'currency', currency: 'GBP', maximumFractionDigits: 0
});
const format = (value, suffix = '') => value === null ? 'No break-even' :
  value.toLocaleString('en-GB', { maximumFractionDigits: 1 }) + suffix;
const money = value => pounds.format(value);

const form = document.querySelector('form');
const output = document.querySelector('#output');
const defaults = {
  volume: 1000, beforeMinutes: 6, reviewMinutes: 2, exceptionRate: 20,
  exceptionMinutes: 5, hourlyRate: 30, unitCost: 0.05, monthlyCost: 150,
  setupCost: 1000, pilotQuality: 94, qualityFloor: 95
};

function readInputs() {
  return Object.fromEntries(Object.keys(defaults).map(key => [key, form.elements[key].valueAsNumber]));
}

function recalculate() {
  if (!form.checkValidity()) {
    output.hidden = true;
    return;
  }

  output.hidden = false;
  const data = readInputs();
  const result = calculate(data);
  const values = {
    hours: format(result.hours, ' h'),
    net: money(result.net),
    firstYear: money(result.firstYear),
    payback: result.payback === null ? 'No payback at this volume' : format(result.payback, ' months'),
    breakEven: format(result.breakEven, ' per month'),
    timing: format(result.before) + ' → ' + format(result.after) + ' min',
    gate: result.qualityPassed ? 'Quality threshold met' : 'Quality threshold missed',
    quality: format(data.pilotQuality, '%') + ' measured · ' + format(data.qualityFloor, '%') + ' required'
  };
  for (const [key, value] of Object.entries(values)) {
    output.querySelector('[data-result="' + key + '"]').textContent = value;
  }
  const scenario = calculate({...data, exceptionRate: Math.min(100, data.exceptionRate + 10)});
  output.querySelector('[data-result="stress"]').textContent =
    money(scenario.net) + ' per month if the exception rate rises by 10 percentage points (capped at 100%).';
  output.dataset.quality = result.qualityPassed ? 'pass' : 'hold';
}

form.addEventListener('submit', event => { event.preventDefault(); recalculate(); });
form.addEventListener('input', recalculate);
form.addEventListener('reset', () => queueMicrotask(recalculate));
recalculate();
