(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.FixtureDiff=factory()})(globalThis,function(){
 const columns=['id','club','date','time','venue','status'];
 const statuses=['active','postponed','cancelled'];
 const samples={
  before:'id,club,date,time,venue,status\nF101,Carrig U15,2026-12-20,10:00,East Pitch,active\nF102,Carrig U17,2026-12-20,12:00,West Pitch,active\nF103,Harbour U14,2026-12-20,11:00,Main Ground,active',
  after:'id,club,date,time,venue,status\nF101,Carrig U15,2026-12-20,10:30,East Pitch,active\nF102,Carrig U17,2026-12-20,12:00,West Pitch,postponed\nF103,Harbour U14,2026-12-20,11:00,Main Ground,active'
 };
 function csv(s){
  const rows=[];let row=[],cell='',quoted=false,closed=false;
  s=String(s).replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
  for(let i=0;i<s.length;i++){
   const ch=s[i];
   if(quoted){if(ch==='"'){if(s[i+1]==='"'){cell+='"';i++}else{quoted=false;closed=true}}else cell+=ch;continue}
   if(ch===','){row.push(cell.trim());cell='';closed=false}
   else if(ch==='\n'){row.push(cell.trim());if(row.some(Boolean))rows.push(row);row=[];cell='';closed=false}
   else if(ch==='"'&&!cell&&!closed)quoted=true;
   else if(closed||ch==='"')throw Error('Invalid CSV quoting');
   else cell+=ch;
  }
  if(quoted)throw Error('Unclosed quoted field');
  row.push(cell.trim());if(row.some(Boolean))rows.push(row);
  return rows;
 }
 function parse(s){
  const rows=csv(s),head=(rows.shift()||[]).map(x=>x.toLowerCase());
  if(head.length!==columns.length||new Set(head).size!==columns.length||columns.some(x=>!head.includes(x)))throw Error('Use exactly these columns: '+columns.join(', '));
  const map=new Map();
  rows.forEach((row,i)=>{
   if(row.length!==head.length)throw Error('Row '+(i+2)+': wrong number of columns');
   const o=Object.fromEntries(head.map((k,j)=>[k,row[j]]));o.status=o.status.toLowerCase();
   if(columns.some(k=>!o[k]))throw Error('Row '+(i+2)+': all fields are required');
   if(map.has(o.id))throw Error('Duplicate fixture ID: '+o.id);
   if(!/^\d{4}-\d{2}-\d{2}$/.test(o.date)||!Number.isFinite(Date.parse(o.date))||new Date(o.date).toISOString().slice(0,10)!==o.date)throw Error('Invalid date on row '+(i+2));
   if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(o.time))throw Error('Invalid time on row '+(i+2));
   if(!statuses.includes(o.status))throw Error('Invalid status on row '+(i+2));
   map.set(o.id,o);
  });
  return map;
 }
 function compare(before,after){
  const a=parse(before),b=parse(after),changes=[];
  for(const [id,n] of b){
   const old=a.get(id);
   if(!old){changes.push({id,kind:'New fixture',old:null,current:n,fields:[]});continue}
   const fields=columns.slice(1).filter(k=>old[k]!==n[k]);
   if(fields.length)changes.push({id,kind:'Changed fixture',old,current:n,fields});
  }
  for(const [id,old] of a)if(!b.has(id))changes.push({id,kind:'Missing from update',old,current:null,fields:[]});
  return changes;
 }
 function draft(changes,club){
  const items=changes.filter(c=>(c.current||c.old).club===club);
  const line=o=>o.date+' at '+o.time+', '+o.venue+' ('+o.status+')';
  return 'Subject: Fixture updates for '+club+'\n\nHi '+club+' secretary,\n\n'+items.map(c=>c.id+' — '+c.kind+'\n'+(c.old?'Previous: '+line(c.old)+'\n':'')+(c.current?'Updated: '+line(c.current):'Please confirm whether this fixture is still scheduled.')).join('\n\n')+'\n\nPlease confirm the details before sharing with your teams.\n\nThanks';
 }
 return {columns,samples,csv,parse,compare,draft};
});
