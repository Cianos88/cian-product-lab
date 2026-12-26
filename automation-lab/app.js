const form = document.querySelector('form');
const id = Number(form.dataset.id);
const input = form.querySelector('textarea');
const result = document.querySelector('#result');
const status = document.querySelector('#status');
const checks = [
  rows => rows.filter(row => /^unconfirmed$/i.test(row[2])).map(([time, service]) => time + ' · ' + service + ' · Draft: Can you confirm your appointment?'),
  rows => {
    const counts = new Map();
    for (const [sku, reason] of rows) {
      if (!sku || !reason) continue;
      const key = sku.toUpperCase() + ' · ' + reason.toLowerCase();
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return [...counts].sort((a,b) => b[1]-a[1]).map(([key, count]) => key + ' · ' + count);
  },
  rows => rows.filter(row => row[1]?.toLowerCase() !== 'complete').map(([site, state]) => site + ' · ' + (state || 'Check status')),
  rows => rows.filter(([,stock,min]) => stock && min && Number(stock) <= Number(min)).map(([sku, stock, min]) => sku + ' · ' + stock + ' available · reorder level ' + min),
  rows => rows.filter(([,prior,current]) => !current || !prior || !Number.isFinite(Number(current)) || !Number.isFinite(Number(prior)) || Number(current) < Number(prior)).map(([site, prior, current]) => site + ' · Verify reading (' + (prior || 'missing') + ' → ' + (current || 'missing') + ')'),
  ([header,...rows]) => {
    const date = /^\d{4}-\d{2}-\d{2}$/;
    if (!date.test(header?.[0] || '')) return ['Enter the review date on the first line as YYYY-MM-DD.'];
    return rows.filter(([,due,state]) => date.test(due || '') && due < header[0] && /^out$/i.test(state)).map(([item,due]) => item + ' · Due ' + due + ' · Draft: Can you confirm when you can return this item?');
  }
];
form.onsubmit = event => {
  event.preventDefault();
  const rows = input.value.trim().split(/\n+/).map(line=>line.split('|').map(field=>field.trim()));
  const entries = checks[id](rows);
  result.textContent = entries.join('\n') || 'No records flagged. Check for missing fields before acting.';
  status.textContent = 'Offline review';
};
document.querySelector('#ai').onclick = async event => {
  if (!form.reportValidity()) return;
  const button = event.currentTarget;
  button.disabled = true;
  status.textContent = 'Drafting locally…';
  try {
    const response = await fetch('/assist', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,text:input.value})});
    if (!response.ok) throw new Error();
    result.textContent = await response.text();
    status.textContent = 'Review the draft against your records.';
  } catch { status.textContent = 'Start the local server and model to use AI drafting.'; }
  finally { button.disabled = false; }
};

const operationsScript = document.createElement("script");
operationsScript.src = "../operations.js";
document.head.append(operationsScript);
