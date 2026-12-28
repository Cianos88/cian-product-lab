const page = document.body.dataset.edition;
const form = document.querySelector('form');
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const preview = document.querySelector('#email-preview');
const status = document.querySelector('output');
const fileInput = form.elements.photo;
const original = new Image();
let petPhoto, card, textBody, lastRun = 0;
const accent = {'morning-tail':'#f3cc76','from-me-and-the-dog':'#efad91','dog-park-post':'#b0d0a1'}[page];

function dataFromForm() {
  return Object.fromEntries([...new FormData(form)].filter(([,value]) => typeof value === 'string'));
}

function wrapText(text, y, maxWidth, lineHeight, maxLines) {
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? line + ' ' + word : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  lines.slice(0, maxLines).forEach((value, i) => {
    if (i === maxLines - 1 && lines.length > maxLines) value += '…';
    ctx.fillText(value, 64, y + i * lineHeight, maxWidth);
  });
}

function draw(c, data) {
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 1000, 900);
  const picture = petPhoto || original;
  if (picture.naturalWidth) {
    const scale = Math.max(872 / picture.naturalWidth, 435 / picture.naturalHeight);
    const width = picture.naturalWidth * scale;
    const height = picture.naturalHeight * scale;
    ctx.save();
    ctx.beginPath();
    ctx.rect(64, 97, 872, 435);
    ctx.clip();
    ctx.drawImage(picture, 64 + (872 - width) / 2, 97 + (435 - height) * .41, width, height);
    ctx.restore();
  }
  ctx.fillStyle = '#26382c';
  ctx.font = 'bold 29px system-ui';
  ctx.fillText(document.querySelector('h1').textContent.toUpperCase(), 64, 65, 872);
  ctx.font = 'bold 63px Georgia';
  wrapText(c.headline, 610, 872, 65, 2);
  ctx.font = '34px system-ui';
  wrapText(c.line, 754, 872, 43, 2);
  ctx.font = 'bold 24px system-ui';
  ctx.fillText(c.dog + '  ·  ' + c.date, 64, 865, 872);
  canvas.setAttribute('aria-label', c.dog + ' morning card. ' + c.headline + '. ' + c.line);
  const paragraphs = [c.headline, c.line, 'Today’s dog: ' + c.dog];
  if (page === 'from-me-and-the-dog') {
    paragraphs.unshift('Good morning, ' + (data.recipient.trim() || 'friend') + '!');
    if (data.note.trim()) paragraphs.push(data.note.trim());
    if (data.sender.trim()) paragraphs.push('From ' + data.sender.trim());
  }
  if (page === 'dog-park-post' && data.story.trim()) {
    paragraphs.push('From the Dog Park', '“' + data.story.trim() + '” — ' + (data.contributor.trim() || 'A reader'));
  }
  textBody = paragraphs.join('\n\n');
  preview.textContent = textBody;
}

function render() {
  if (!form.checkValidity()) return;
  lastRun++;
  const data = dataFromForm();
  card = makeCard(data, page);
  draw(card, data);
}

function setReaderExample() {
  const day = editionNumber(form.elements.date.value);
  if (!Number.isFinite(day)) return;
  const [dog, reader, story] = dogParkEditions[day % dogParkEditions.length];
  form.elements.dog.value = dog;
  form.elements.contributor.value = reader;
  form.elements.story.value = story;
}

function download(name, blob) {
  const url = URL.createObjectURL(blob);
  const anchor = Object.assign(document.createElement('a'), {href:url, download:name});
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function mimeBase64(bytes) {
  let value = '';
  for (let i = 0; i < bytes.length; i += 8192) value += String.fromCharCode(...bytes.subarray(i, i+8192));
  return btoa(value).match(/.{1,76}/g)?.join('\r\n') || '';
}

form.elements.date.value = localDate();
if (page === 'dog-park-post') {
  setReaderExample();
  document.querySelector('#example').onclick = () => { setReaderExample(); render(); };
}
form.oninput = event => {
  if (event.target !== fileInput && form.checkValidity()) render();
};
form.onsubmit = event => { event.preventDefault(); render(); };
original.onload = () => card ? draw(card, dataFromForm()) : render();
original.src = '../assets/bichon.jpg';
render();

let photoVersion = 0;
fileInput.onchange = () => {
  const file = fileInput.files[0];
  const sequence = ++photoVersion;
  if (!file) { petPhoto = undefined; render(); return; }
  if (file.size > 12_000_000 || !['image/jpeg','image/png','image/webp'].includes(file.type)) {
    status.textContent = 'Choose a JPEG, PNG or WebP smaller than 12 MB.';
    return;
  }
  const photo = new Image();
  const url = URL.createObjectURL(file);
  photo.onload = () => {
    URL.revokeObjectURL(url);
    if (sequence !== photoVersion) return;
    petPhoto = photo;
    render();
    status.textContent = 'Photo loaded for this session.';
  };
  photo.onerror = () => {
    URL.revokeObjectURL(url);
    if (sequence === photoVersion) status.textContent = 'This image could not be read.';
  };
  photo.src = url;
};

document.querySelector('#png').onclick = () => canvas.toBlob(blob => {
  if (blob) download(page + '-' + card.date + '.png', blob);
}, 'image/png');

document.querySelector('#eml').onclick = () => canvas.toBlob(async blob => {
  if (!blob) return;
  const boundary = 'morning-card-' + crypto.getRandomValues(new Uint32Array(2)).join('-');
  const body = mimeBase64(new TextEncoder().encode(textBody));
  const attachment = mimeBase64(new Uint8Array(await blob.arrayBuffer()));
  const subject = document.querySelector('h1').textContent;
  const mail = [`Subject: ${subject}`, 'X-Unsent: 1', 'MIME-Version: 1.0',
    `Content-Type: multipart/mixed; boundary="${boundary}"`, '', `--${boundary}`,
    'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', '', body,
    `--${boundary}`, 'Content-Type: image/png; name="morning-card.png"',
    'Content-Disposition: attachment; filename="morning-card.png"',
    'Content-Transfer-Encoding: base64', '', attachment, `--${boundary}--`, ''].join('\r\n');
  download(page + '-' + card.date + '.eml', new Blob([mail], {type:'message/rfc822'}));
}, 'image/png');

document.querySelector('#ai').onclick = async event => {
  if (!form.reportValidity()) return;
  const button = event.currentTarget;
  const requestId = ++lastRun;
  const data = dataFromForm();
  button.disabled = true;
  status.textContent = 'Drafting a caption with local AI…';
  try {
    const response = await fetch('/caption', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({dog:data.dog, tone:data.tone, date:data.date})
    });
    if (!response.ok) throw new Error('Local model unavailable');
    const draft = await response.json();
    if (requestId !== lastRun) { status.textContent = 'Settings changed. Select Draft with local AI again.'; return; }
    card = {...makeCard(data, page), headline:draft.headline, line:draft.line};
    draw(card, data);
    status.textContent = 'Local caption ready. Review it before sharing.';
  } catch {
    status.textContent = 'Local AI is unavailable. See the setup guide, or use the built-in captions.';
  } finally {
    button.disabled = false;
  }
};
