(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.ReadCheck=factory()})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const lines=s=>String(s||'').split('\n').map(x=>x.trim()).filter(Boolean);
 const normal=s=>String(s||'').toLowerCase().replace(/[‘’]/g,"'").replace(/\s+/g,' ').trim();
 const words=s=>(String(s||'').trim().match(/\S+/g)||[]).length;
 function check(c){
  const script=normal(c.script), results=[];
  const add=(label,pass,detail)=>results.push({label,pass,detail});
  add('Script supplied',!!script,script?'Text available':'Paste a script');
  const limit=Number(c.limit);
  add('Word limit',Number.isInteger(limit)&&limit>0&&words(c.script)<=limit,words(c.script)+' / '+(limit||'invalid')+' words');
  for(const phrase of lines(c.required)) add('Required phrase',script.includes(normal(phrase)),phrase);
  for(const phrase of lines(c.forbidden)) add('Prohibited phrase',!script.includes(normal(phrase)),phrase);
  return {results,issues:results.filter(x=>!x.pass).length,wordCount:words(c.script)};
 }
 function snapshot(c){return JSON.stringify([c.name,c.script,c.required,c.forbidden,c.limit])}
 function status(c){return c.review && c.review.snapshot===snapshot(c)?c.review.decision:'Pending review'}
 function draft(c){
  const report=check(c), state=status(c);
  const intro=state==='Approved'&&report.issues===0?'The current script has been approved by the reviewer.':'The current script needs review before approval.';
  const issues=report.results.filter(x=>!x.pass).map(x=>'- '+x.label+': '+x.detail).join('\n');
  return 'Subject: '+c.name+' — script review\n\nHi,\n\n'+intro+'\n'+(issues?'\nItems to address:\n'+issues+'\n':'')+'\nReview status: '+state+'\n'+(c.review&&c.review.note&&c.review.snapshot===snapshot(c)?'Reviewer note: '+c.review.note+'\n':'')+'\nThanks';
 }
 const samples=[
  {name:'Pitchside Coffee · Episode 41',required:'This episode is sponsored by Pitchside Coffee.\nUse code MATCH at checkout.',forbidden:'cures fatigue\nguaranteed energy',limit:80,script:'This episode is sponsored by Pitchside Coffee. Their new matchday blend is available online. Use code MATCH at checkout. Your first order gets 10% off.'},
  {name:'Archive Audio · Episode 12',required:'This episode is sponsored by Archive Audio.\nVisit archive.example/scene.',forbidden:'guaranteed results',limit:60,script:'This episode is sponsored by Archive Audio. Their library has guaranteed results for every edit.'}
 ];
 return {lines,words,check,snapshot,status,draft,samples};
});
