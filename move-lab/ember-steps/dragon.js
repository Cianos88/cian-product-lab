'use strict';

function shape(ctx, colour, commands, stroke, weight=2) {
  ctx.beginPath();
  for (const [command,...args] of commands) ctx[command](...args);
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
  if (stroke) {ctx.strokeStyle=stroke;ctx.lineWidth=weight;ctx.stroke();}
}

function oval(ctx,x,y,rx,ry,colour) {
  ctx.fillStyle=colour;
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  ctx.fill();
}

function sky(ctx, level) {
  const gradient=ctx.createLinearGradient(0,0,0,640);
  gradient.addColorStop(0,'#1b142b');
  gradient.addColorStop(.58,level>=8?'#913f42':'#59405b');
  gradient.addColorStop(1,'#291923');
  ctx.fillStyle=gradient;
  ctx.fillRect(0,0,1000,640);

  const halo=ctx.createRadialGradient(737,151,28,737,151,164);
  halo.addColorStop(0,'#ffc07c90');
  halo.addColorStop(1,'#ffc07c00');
  oval(ctx,737,151,164,164,halo);
  oval(ctx,737,151,61,61,'#f3b582');
  for(let i=0;i<36;i++) {
    oval(ctx,(i*133+67)%1000,17+(i*53)%248,i%5===0?2:1,1,'#fae2ac95');
  }
  shape(ctx,'#472e46', [['moveTo',0,407],['lineTo',141,269],['lineTo',250,414],['lineTo',423,231],['lineTo',546,399],['lineTo',685,248],['lineTo',860,422],['lineTo',1000,318],['lineTo',1000,640],['lineTo',0,640]]);
  shape(ctx,'#2b2239', [['moveTo',0,490],['lineTo',162,338],['lineTo',340,520],['lineTo',539,395],['lineTo',699,494],['lineTo',827,368],['lineTo',1000,489],['lineTo',1000,640],['lineTo',0,640]]);
  shape(ctx,'#201926', [['moveTo',0,584],['quadraticCurveTo',280,481,526,560],['quadraticCurveTo',852,599,1000,508],['lineTo',1000,640],['lineTo',0,640]]);
  oval(ctx,460,516,314,35,'#130e1980');
}

function egg(ctx) {
  const glow=ctx.createRadialGradient(475,390,40,475,390,172);
  glow.addColorStop(0,'#ffb5669b');
  glow.addColorStop(1,'#ffb56600');
  oval(ctx,475,390,172,172,glow);
  const shell=ctx.createLinearGradient(390,260,550,500);
  shell.addColorStop(0,'#ada3b1');
  shell.addColorStop(.56,'#5e526e');
  shell.addColorStop(1,'#302940');
  shape(ctx,shell,[['moveTo',469,237],['bezierCurveTo',515,233,566,325,566,402],['bezierCurveTo',568,475,530,501,477,503],['bezierCurveTo',421,503,381,473,381,414],['bezierCurveTo',381,340,425,247,469,237]],'#d4a0a5',4);
  ctx.strokeStyle='#ffb672';
  ctx.lineWidth=5;
  ctx.beginPath();
  ctx.moveTo(449,273);
  ctx.lineTo(479,333);
  ctx.lineTo(464,367);
  ctx.lineTo(502,415);
  ctx.lineTo(480,452);
  ctx.moveTo(464,367);
  ctx.lineTo(422,397);
  ctx.stroke();
}

function wings(ctx,level, colour) {
  const reach=135+level*14;
  const height=115+level*12;
  shape(ctx,'#361c39',[['moveTo',11,-106],['quadraticCurveTo',-76,-height,-reach,-height-16],
    ['quadraticCurveTo',-reach+88,-height+89,-reach+96,-height+115],
    ['quadraticCurveTo',-78,-158,28,-74]],'#201a2b',3);
  shape(ctx,colour,[['moveTo',6,-97],['quadraticCurveTo',28,-height,159,-height-13],
    ['quadraticCurveTo',112,-height+58,123,-height+95],
    ['quadraticCurveTo',73,-height+77,58,-height+136],
    ['quadraticCurveTo',38,-129,8,-86]],'#261729',3);
  if(level>=5) {
    ctx.strokeStyle='#ffc27a78';ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(16,-102);ctx.quadraticCurveTo(49,-height,153,-height-10);
    ctx.moveTo(25,-105);ctx.quadraticCurveTo(58,-height+59,118,-height+92);
    ctx.stroke();
  }
}

function dragon(ctx, level, x=453, y=495, scale=1, variation=0) {
  const size=(.48+level*.084)*scale;
  ctx.save();
  ctx.translate(x,y);
  if (variation) ctx.filter = `hue-rotate(${variation}deg)`;
  ctx.scale(size,size);
  const body=['','#ba765e','#b36b59','#ad654f','#a6604d','#a15e48','#955b49','#704b4a','#784448','#84434a','#984737'][level];
  const copper=level>=7?'#d37653':'#f0aa76';
  if(level>=3) wings(ctx,level,level>=8?'#d3684f':'#a44f59');
  shape(ctx,body,[['moveTo',-66,-82],['bezierCurveTo',-133,-36,-225,-18,-251,-67],
    ['bezierCurveTo',-272,-105,-235,-125,-210,-104],['bezierCurveTo',-252,-124,-255,-50,-183,-56],
    ['quadraticCurveTo',-119,-65,-41,-123]],'#2c1822',4);
  shape(ctx,'#673844',[['moveTo',-75,-65],['quadraticCurveTo',-93,-28,-74,1],
    ['lineTo',-11,1],['quadraticCurveTo',-9,-14,-47,-19],['lineTo',-36,-70]],'#2c1822',4);
  shape(ctx,body,[['moveTo',-115,-97],['bezierCurveTo',-83,-152,14,-167,62,-139],
    ['bezierCurveTo',82,-134,94,-178,122,-184],['quadraticCurveTo',155,-194,167,-161],
    ['lineTo',200,-151],['quadraticCurveTo',221,-140,212,-121],['lineTo',184,-113],
    ['lineTo',145,-116],['quadraticCurveTo',122,-78,91,-57],['quadraticCurveTo',42,-30,-44,-42],
    ['quadraticCurveTo',-103,-44,-115,-97]],'#2c1822',4);
  shape(ctx,copper,[['moveTo',40,-106],['quadraticCurveTo',100,-108,134,-149],
    ['quadraticCurveTo',142,-122,124,-97],['quadraticCurveTo',82,-52,39,-53],['quadraticCurveTo',-12,-56,40,-106]]);
  shape(ctx,body,[['moveTo',45,-90],['quadraticCurveTo',81,-99,85,-78],
    ['lineTo',72,-27],['quadraticCurveTo',111,-20,107,0],['lineTo',48,0],['quadraticCurveTo',28,-10,45,-90]],'#2c1822',4);
  for(let i=0;i<Math.max(1,level-1);i++) {
    const x=-107+i*15;
    const top=-118-Math.sin(i*.27)*32;
    shape(ctx,copper,[['moveTo',x,top],['lineTo',x-11,top-16-level],['lineTo',x+17,top+3]],'#66373b');
  }
  if(level>=2) {
    shape(ctx,'#ffe0ab',[['moveTo',133,-175],['quadraticCurveTo',119,-184,103,-217-level*2],
      ['quadraticCurveTo',140,-202,152,-178]],'#70424b');
  }
  if(level>=6) {
    shape(ctx,'#ffd3a0',[['moveTo',156,-174],['quadraticCurveTo',172,-189,178,-220],
      ['quadraticCurveTo',190,-193,169,-170]],'#70424b');
  }
  if(level>=5) {
    for(let i=0;i<level;i++) oval(ctx,-88+i*16,-123+Math.sin(i*.8)*11,8,3,'#ffb07895');
  }
  oval(ctx,155,-151,8,6,'#ffe29e');
  oval(ctx,157,-151,2.4,5,'#2d1e26');
  oval(ctx,203,-137,3,2,'#321c23');
  ctx.beginPath();ctx.moveTo(211,-123);ctx.quadraticCurveTo(191,-117,170,-122);
  ctx.strokeStyle='#472537';ctx.lineWidth=3;ctx.stroke();
  ctx.restore();
}

function flame(ctx,time) {
  ctx.save();
  ctx.translate(727,334);
  const wave=Math.sin(time/69)*11;
  const gradient=ctx.createLinearGradient(0,0,280,0);
  gradient.addColorStop(0,'#fff5b9');
  gradient.addColorStop(.35,'#ffaf58');
  gradient.addColorStop(.8,'#e95745bb');
  gradient.addColorStop(1,'#e9574500');
  shape(ctx,gradient,[['moveTo',0,0],['quadraticCurveTo',64,-87+wave,120,-44],
    ['quadraticCurveTo',205,-82-wave,290,-65],['quadraticCurveTo',196,-25,248,-13],
    ['quadraticCurveTo',173,17,238,32+wave],['quadraticCurveTo',125,57,79,31],
    ['quadraticCurveTo',36,29,0,0]]);
  shape(ctx,'#ffe58f',[['moveTo',0,0],['quadraticCurveTo',71,-38,169,-26],
    ['quadraticCurveTo',129,0,192,11+wave],['quadraticCurveTo',100,26,0,0]]);
  for(let i=0;i<15;i++) {
    const x=(time*.16+i*19)%270;
    oval(ctx,x,Math.sin(i*12+time*.008)*(8+x*.25),2+i%3,2,'#ffc475b0');
  }
  ctx.restore();
}

function scene(canvas,level,time,breathUntil,greeter=null,variation=0) {
  const ctx=canvas.getContext('2d');
  if(!ctx) return;
  sky(ctx,level);
  if(greeter && greeter.level>0) {
    dragon(ctx,greeter.level,level>=7?243:230,413,.54,greeter.tint);
  }
  if(level===0) egg(ctx);
  else dragon(ctx,level,453,495,1,variation);
  if(level>=7) {
    for(let i=0;i<20;i++) oval(ctx,210+(i*53)%545,165+(i*83)%290,1+i%3,1.5,'#ffb57991');
  }
  if(level===10) flame(ctx,time<breathUntil?time:0);
}


function partyScene(canvas, dates, epoch, animateFire) {
  const ctx=canvas.getContext('2d');
  if(!ctx) return;
  sky(ctx,10);
  const colours=['#ffbe77','#e8a9cd','#ffe1a3','#fe8f78','#e6ceff'];
  for(let i=0;i<60;i++) {
    const x=(i*167+38)%970;
    const wave=animateFire?Math.sin(epoch/700+i)*9:0;
    oval(ctx,x,32+(i*79)%570+wave,2+i%4,1+i%3,colours[i%colours.length]);
  }
  for(const [index,date] of dates.entries()) {
    const row=Math.floor(index/6);
    const x=94+(index%6)*162+(row%2?7:-7);
    const y=188+row*104;
    const bounce=animateFire?Math.sin(epoch/300+index*.8)*4:0;
    dragon(ctx,10,x,y+bounce,.24+(row*.008),dateTint(date));
  }
}
