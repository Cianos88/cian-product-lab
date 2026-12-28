function ellipse(ctx,x,y,rx,ry,colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  ctx.fill();
}

function star(ctx,x,y,r,colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (let i=0; i<8; i++) {
    const angle = i*Math.PI/4 - Math.PI/2;
    const distance = i%2 ? r*.33 : r;
    ctx.lineTo(x+Math.cos(angle)*distance,y+Math.sin(angle)*distance);
  }
  ctx.closePath();
  ctx.fill();
}

function face(ctx,x,y,cheeks) {
  ellipse(ctx,x-23,y,5,7,'#203d36');
  ellipse(ctx,x+23,y,5,7,'#203d36');
  ctx.strokeStyle='#203d36';
  ctx.lineWidth=2;
  ctx.beginPath();
  ctx.arc(x,y+5,7,0,Math.PI);
  ctx.stroke();
  if (cheeks) {
    ellipse(ctx,x-36,y+12,9,4,'#e89b83');
    ellipse(ctx,x+36,y+12,9,4,'#e89b83');
  }
}

function hills(ctx, dark=false) {
  const gradient = ctx.createLinearGradient(0,0,0,420);
  gradient.addColorStop(0,dark?'#1a2e47':'#f7d68c');
  gradient.addColorStop(1,dark?'#657d83':'#fbedd2');
  ctx.fillStyle=gradient;
  ctx.fillRect(0,0,760,420);
  ellipse(ctx,602,94,47,47,dark?'#f4e3b1':'#fff3c9');
  ellipse(ctx,123,340,330,138,dark?'#405d67':'#c3d6a2');
  ellipse(ctx,588,360,360,146,dark?'#365764':'#a9c790');
  ellipse(ctx,335,415,500,130,dark?'#233f50':'#7da78c');
}

function pet(ctx, stage, scarf) {
  ellipse(ctx,367,349,134,20,'#63887b');
  const growth=1+stage*.11;
  ctx.save();
  ctx.translate(367,320);
  ctx.scale(growth,growth);
  if(stage){
    ellipse(ctx,-49,-132,28,38,'#4c9676');
    ellipse(ctx,42,-134,24,44,'#4c9676');
    ellipse(ctx,42,-138,15,34,'#77ad83');
  }
  if(stage>=3){
    for(let i=0;i<6;i++) {
      const angle=Math.PI*i/3;
      ellipse(ctx,Math.cos(angle)*16, -162+Math.sin(angle)*16,11,11,'#ebaa88');
    }
    ellipse(ctx,0,-162,9,9,'#f8db94');
  }
  ellipse(ctx,-55,-12,30,18,'#5e9d82');
  ellipse(ctx,55,-12,30,18,'#5e9d82');
  ellipse(ctx,0,-66,82,75,stage?'#a9d59c':'#c3dca5');
  ellipse(ctx,-59,-42,27,17,scarf);
  ellipse(ctx,0,-40,69,11,scarf);
  ellipse(ctx,45,-28,13,16,scarf);
  face(ctx,0,-80,stage>=2);
  ctx.restore();
  if(stage>=4) [160,208,526,564].forEach((x,i)=>star(ctx,x,146+(i%2)*68,12,'#fff2b0'));
}

function flower(ctx,x,y,stage,colour,seed) {
  if (!stage) {
    ellipse(ctx,x,y,8,4,'#926944');
    return;
  }
  const height = 32 + seed%4*11;
  ctx.lineWidth=4;
  ctx.strokeStyle='#356e57';
  ctx.beginPath();
  ctx.moveTo(x,y);
  ctx.lineTo(x,y-height);
  ctx.stroke();
  ellipse(ctx,x-9,y-height/2,11,5,'#61a16f');
  ellipse(ctx,x+8,y-height/2-7,10,5,'#61a16f');
  if(stage===1){
    ellipse(ctx,x,y-height,8,13,'#6fad73');
    return;
  }
  for(let i=0;i<6;i++){
    const angle=i*Math.PI/3;
    ellipse(ctx,x+Math.cos(angle)*12,y-height+Math.sin(angle)*12,8,8,colour);
  }
  ellipse(ctx,x,y-height,7,7,'#f7d681');
}

function garden(ctx, stage, completed, colour) {
  ctx.fillStyle='#be855c';
  ctx.fillRect(0,324,760,96);
  ellipse(ctx,378,348,335,29,'#976145');
  for(let i=0;i<14;i++){
    const x=70+i*48;
    flower(ctx,x,342+(i%3)*9,i<completed?stage:0,colour,i);
  }
  ellipse(ctx,597,270,42,38,'#f6ce85');
  ellipse(ctx,585,236,10,19,'#ecb968');
  ellipse(ctx,611,239,10,17,'#ecb968');
  ctx.save();
  ctx.translate(597,267);
  ctx.scale(.57,.57);
  face(ctx,0,0,stage>=2);
  ctx.restore();
}

function trail(ctx, stage, completed, colour) {
  const nodes=Array.from({length:14},(_,i)=>[65+i*48,291-Math.sin(i*.65)*47-i*5]);
  ctx.lineWidth=6;
  ctx.lineCap='round';
  ctx.strokeStyle='#bbc9af';
  ctx.setLineDash([5,12]);
  ctx.beginPath();
  nodes.forEach(([x,y])=>ctx.lineTo(x,y));
  ctx.stroke();
  ctx.setLineDash([]);
  nodes.forEach(([x,y],i)=>{
    if(i<completed) ellipse(ctx,x,y,16,16,'#bd9869');
    ellipse(ctx,x,y,7,7,i<completed?'#fff0ac':'#8baa9f');
  });
  const [x,y]=nodes[Math.max(0,Math.min(13,completed-1))];
  ellipse(ctx,x,y-50,24+stage*2,22+stage*2,colour);
  ctx.save();
  ctx.translate(x,y-48);
  ctx.scale(.38,.38);
  face(ctx,0,0,stage>=2);
  ctx.restore();
  star(ctx,x-34,y-75,8,'#f8eab2');
  star(ctx,x+33,y-61,6,'#f8eab2');
}

function paint(canvas,id,stage,completed,choice) {
  const ctx=canvas.getContext('2d');
  if(!ctx) return;
  const game=games[id];
  const colour=game.colours[choice];
  hills(ctx,id==='glow-trail');
  if(id==='pocket-sprout') pet(ctx,stage,colour);
  if(id==='window-garden') garden(ctx,stage,completed,colour);
  if(id==='glow-trail') trail(ctx,stage,completed,colour);
  canvas.setAttribute('aria-label',game.stages[stage]+' in '+document.querySelector('h1').textContent+'. '+completed+' goal days.');
}
