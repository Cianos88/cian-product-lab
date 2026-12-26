const form = document.querySelector('form');
const status = document.querySelector('#status');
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
      body:JSON.stringify({mode,image,prompt:document.querySelector('#prompt').value})});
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