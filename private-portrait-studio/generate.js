const form = document.querySelector('form');
const status = document.querySelector('#status');
const brush = document.querySelector('#brush');
const mask = document.createElement('canvas');
const ink = mask.getContext('2d');
const view = brush.getContext('2d');
let source, previous, painted = false, uploadVersion = 0;
function preview() {
  view.globalAlpha = 1;
  view.drawImage(source, 0, 0, brush.width, brush.height);
  view.globalAlpha = 0.38;
  view.drawImage(mask, 0, 0);
  view.globalAlpha = 1;
}
document.querySelector('#photo').onchange = async event => {
  const version = ++uploadVersion;
  const file = event.target.files[0];
  brush.hidden = document.querySelector('#mask-controls').hidden = true;
  source = null;
  painted = false;
  if (!file) return;
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (version !== uploadVersion) return;
    source = image;
    const scale = Math.min(1, 720 / Math.max(image.width, image.height));
    brush.width = mask.width = Math.max(1, Math.round(image.width * scale));
    brush.height = mask.height = Math.max(1, Math.round(image.height * scale));
    brush.hidden = document.querySelector('#mask-controls').hidden = false;
    preview();
  } catch { status.textContent = 'Could not open that photo.'; }
  finally { URL.revokeObjectURL(url); }
};
function paint(event) {
  const rect = brush.getBoundingClientRect();
  const point = [(event.clientX - rect.left) * brush.width / rect.width,
                 (event.clientY - rect.top) * brush.height / rect.height];
  ink.strokeStyle = '#ff784c';
  ink.lineWidth = Math.max(14, brush.width * .045);
  ink.lineCap = 'round';
  ink.beginPath();
  ink.moveTo(...(previous || [point[0] - .1, point[1]]));
  ink.lineTo(...point);
  ink.stroke();
  previous = point;
  painted = true;
  preview();
}
brush.onpointerdown = event => { brush.setPointerCapture(event.pointerId); paint(event); };
brush.onpointermove = event => { if (brush.hasPointerCapture(event.pointerId)) paint(event); };
brush.onlostpointercapture = () => { previous = undefined; };
document.querySelector('#reset-mask').onclick = () => {
  ink.clearRect(0, 0, mask.width, mask.height);
  painted = false;
  preview();
};
const result = document.querySelector('#result');
form.onsubmit = async event => {
  event.preventDefault();
  const photo = document.querySelector('#photo').files[0];
  const mode = document.querySelector('#mode').value;
  if (photo.size > 12000000) { status.textContent = 'Choose a photo under 12 MB.'; return; }
  const button = form.querySelector('button');
  button.disabled = true;
  result.replaceChildren();
  status.textContent = 'Generating locally. This can take several minutes.';
  try {
    const image = await new Promise((resolve,reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(photo);
    });
    const response = await fetch('/generate',{method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({mode,image,mask:painted && mode === 'photo' ? mask.toDataURL('image/png').split(',')[1] : null,prompt:document.querySelector('#prompt').value})});
    if (!response.ok) throw Error(await response.text());
    const url = URL.createObjectURL(await response.blob());
    const preview = document.createElement(mode === 'video' ? 'video' : 'img');
    preview.src = url;
    preview.controls = mode === 'video';
    preview.alt = 'Generated portrait';
    const link = document.createElement('a');
    link.href = url;
    link.download = response.headers.get('X-Output-Name') || 'portrait';
    link.textContent = 'Download result';
    if (result.dataset.url) URL.revokeObjectURL(result.dataset.url);
    result.dataset.url = url;
    result.append(preview,link);
    status.textContent = 'Generation finished.';
  } catch (error) { status.textContent = error.message; }
  finally { button.disabled = false; }
};
