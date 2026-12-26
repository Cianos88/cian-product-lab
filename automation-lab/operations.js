const controls = document.createElement('section');
controls.innerHTML = `<label>Import records <input id="import-records" type="file" accept=".txt,text/plain"></label>
<label>Auto-review interval <select id="interval"><option value="0">Off</option><option value="60000">Every minute</option><option value="900000">Every 15 minutes</option></select></label>
<button type="button" id="approve-review">Approve current review</button>
<button type="button" id="export-review">Export approved review</button>
<p id="operations-status" role="status"></p>`;
form.after(controls);
const control = key => controls.querySelector('#' + key);
const storeKey = 'automation-approved-' + id;
let timer;
control('import-records').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  if (file.size > 20000) {
    control('operations-status').textContent = 'Choose a file smaller than 20 KB.';
    return;
  }
  input.value = await file.text();
  form.requestSubmit();
};
control('interval').onchange = event => {
  clearInterval(timer);
  const delay = Number(event.target.value);
  if (delay) timer = setInterval(() => form.requestSubmit(), delay);
  control('operations-status').textContent = delay ? 'Auto-review is active while this tab is open.' : 'Auto-review is off.';
};
control('approve-review').onclick = () => {
  if (!result.textContent.trim()) return;
  try {
    localStorage.setItem(storeKey, JSON.stringify({approvedAt: new Date().toISOString(), review: result.textContent}));
    control('operations-status').textContent = 'Review approved and saved on this browser.';
  } catch {
    control('operations-status').textContent = 'This browser could not save the review.';
  }
};
control('export-review').onclick = () => {
  let approved;
  try { approved = localStorage.getItem(storeKey); } catch {}
  if (!approved) {
    control('operations-status').textContent = 'Approve a review before exporting.';
    return;
  }
  const url = URL.createObjectURL(new Blob([approved], {type:'application/json'}));
  const link = Object.assign(document.createElement('a'), {href:url,download:'approved-review.json'});
  link.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
};
