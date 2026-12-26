const byId = id => document.getElementById(id);
const history = [];
const samples = ['You have organised your procrastination into a system. That is technically progress.', 'A colour-coded calendar for avoiding the one task you have to do? Immaculate commitment.', 'Your to-do list has a better support team than most Premier League clubs and still hasn’t won a match.'];

function show(speaker, content) {
  const row = document.createElement('p');
  const label = document.createElement('strong');
  label.textContent = speaker;
  row.append(label, document.createTextNode(content));
  byId('chat').append(row);
}

byId('sample').onclick = () => {
  show('Sample prompt', 'Roast my habit of organising my to-do list instead of doing it.');
  show('Sample reply', samples[byId('tone').selectedIndex]);
};
byId('clear').onclick = () => {
  history.length = 0;
  byId('chat').replaceChildren();
  byId('status').textContent = '';
};
document.querySelector('form').onsubmit = async event => {
  event.preventDefault();
  const input = byId('message');
  const content = input.value.trim();
  if (!content) return;
  const message = {role:'user', content};
  for (const id of ['send','clear','sample']) byId(id).disabled = true;
  byId('status').textContent = 'Waiting for the local model…';
  try {
    const response = await fetch('/chat', {method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({tone:byId('tone').selectedIndex, messages:[...history,message].slice(-11)})});
    if (!response.ok) throw Error('Start Ollama and check that the configured model is installed.');
    const reply = {role:'assistant',content:await response.text()};
    history.push(message, reply);
    if (history.length > 12) history.splice(0,2);
    show('You', content);
    show('Hot Take Chat', reply.content);
    if (input.value.trim() === content) input.value = '';
    byId('status').textContent = '';
  } catch (error) {
    byId('status').textContent = error.message;
  } finally {
    for (const id of ['send','clear','sample']) byId(id).disabled = false;
  }
};
