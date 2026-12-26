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

if (typeof module !== 'undefined' && module.exports) module.exports = checks;
