(function(root){
function date(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('Use an ISO date');const d=new Date(s+'T00:00:00Z');if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==s)throw Error('Invalid date');return d}
function review(rows,today){const now=date(today);const ids=new Set();return rows.map(r=>{
 if(!r.id||ids.has(r.id)||!r.owner||!r.name)throw Error('Each row needs a unique ID, name and owner');ids.add(r.id);
 if(!Number.isInteger(r.days)||r.days<0||r.days>365||!Number.isFinite(r.value)||r.value<0)throw Error('Invalid notice days or annual value');
 const end=date(r.end),deadline=new Date(+end-r.days*86400000),left=Math.round((deadline-now)/86400000);
 return {...r,deadline:deadline.toISOString().slice(0,10),left,status:left<0?'Past notice':left<=30?'Act now':left<=60?'Review soon':'Later'}
 }).sort((a,b)=>a.left-b.left)}
const sample=[{id:'A1',name:'Hosting support',owner:'Operations',end:'2027-02-28',days:30,value:2400},{id:'A2',name:'Design software',owner:'Studio lead',end:'2027-01-15',days:30,value:1200},{id:'A3',name:'Analytics tools',owner:'Account lead',end:'2027-05-01',days:60,value:1800}];
const api={review,sample};if(typeof module==='object'&&module.exports)module.exports=api;else root.NoticeQueue=api;
})(globalThis);
