const get = id => document.getElementById(id);
const canvas = get('preview');
const context = canvas.getContext('2d');
let photo, recorder, frame, stream, cancelled = false, loadId = 0;
const settings = ['photo','preset','light','contrast','zoom','motion','still','video'];

function draw(progress = 0, animate = false) {
  const {width, height} = canvas;
  context.fillStyle = '#100d13';
  context.fillRect(0,0,width,height);
  if (!photo) return;
  const preset = get('preset').value;
  const movement = get('motion').value;
  const shift = movement === 'pull' ? 1-progress : progress;
  const scale = Math.max(width/photo.width,height/photo.height) * Number(get('zoom').value)/100 *
    (animate ? movement === 'drift' ? 1.16 : 1+shift*.17 : 1);
  const w = photo.width*scale, h = photo.height*scale;
  const drift = animate && movement === 'drift' ? (progress-.5)*width*.13 : 0;
  context.save();
  context.filter = 'brightness('+get('light').value+'%) contrast('+get('contrast').value+'%) '+
    ({natural:'',amber:'sepia(30%) saturate(120%)',noir:'grayscale(100%)'}[preset]);
  context.drawImage(photo,(width-w)/2+drift,(height-h)/2,w,h);
  context.restore();
  if (preset !== 'natural') {
    const shade = context.createRadialGradient(width/2,height*.42,width*.23,width/2,height*.48,height*.68);
    shade.addColorStop(0,'transparent');
    shade.addColorStop(1,'rgba(18,7,15,.52)');
    context.fillStyle=shade;
    context.fillRect(0,0,width,height);
  }
}

function download(blob, filename) {
  const url=URL.createObjectURL(blob);
  const link=document.createElement('a');
  link.href=url;
  link.download=filename;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),5000);
}

get('photo').onchange = async event => {
  const file=event.target.files[0], request=++loadId;
  if (!file) return;
  const url=URL.createObjectURL(file);
  try {
    const image=new Image();
    image.src=url;
    await image.decode();
    if(request!==loadId) return;
    photo=image;
    draw();
    get('still').disabled=get('video').disabled=false;
    get('status').textContent='Photo ready.';
  } catch {
    if(request===loadId) get('status').textContent='Could not open that image. Try JPG or PNG.';
  } finally { URL.revokeObjectURL(url); }
};
for(const id of ['preset','light','contrast','zoom']) get(id).oninput=()=>draw();
get('still').onclick=()=>canvas.toBlob(blob=>{
  if(blob) download(blob,'portrait.png');
},'image/png');

function unlock() {
  cancelAnimationFrame(frame);
  stream?.getTracks().forEach(track=>track.stop());
  for(const id of settings) get(id).disabled=false;
  get('cancel').hidden=true;
  draw();
}
get('cancel').onclick=()=>{
  cancelled=true;
  if(recorder?.state==='recording') recorder.stop();
};
get('video').onclick=()=>{
  if(!window.MediaRecorder || !canvas.captureStream) {
    get('status').textContent='Video export needs a browser with canvas recording support.';
    return;
  }
  try {
    const mime=['video/mp4','video/webm;codecs=vp9','video/webm'].find(type=>MediaRecorder.isTypeSupported(type));
    cancelled=false;
    draw(0,true);
    stream=canvas.captureStream(30);
    recorder=new MediaRecorder(stream,mime ? {mimeType:mime} : undefined);
    const chunks=[];
    recorder.ondataavailable=e=>{if(e.data.size) chunks.push(e.data)};
    recorder.onerror=()=>{
      cancelled=true;
      unlock();
      get('status').textContent='Recording failed.';
    };
    recorder.onstop=()=>{
      unlock();
      if(!cancelled && chunks.length) {
        const type=recorder.mimeType||'video/webm';
        download(new Blob(chunks,{type}),'portrait-motion.'+(type.includes('mp4')?'mp4':'webm'));
      }
      get('status').textContent=cancelled?'Export cancelled.':chunks.length?'Clip exported.':'No video frames were recorded.';
    };
    for(const id of settings) get(id).disabled=true;
    get('cancel').hidden=false;
    recorder.start();
    const start=performance.now();
    function render(now) {
      if(recorder.state!=='recording') return;
      const elapsed=Math.min((now-start)/1000,30);
      draw(elapsed/30,true);
      get('status').textContent='Recording '+Math.floor(elapsed)+' of 30 seconds. Keep this tab visible.';
      if(elapsed>=30) recorder.stop();
      else frame=requestAnimationFrame(render);
    }
    frame=requestAnimationFrame(render);
  } catch {
    unlock();
    get('status').textContent='This browser could not start the recorder.';
  }
};
