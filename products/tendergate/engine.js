(function(root){
function inspect(rows,deadline,reviewDate){
 const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
 if(!validDate(deadline)||!validDate(reviewDate))throw Error('Enter valid dates.');
 if(!Array.isArray(rows)||!rows.length)throw Error('Add at least one requirement.');
 const ids=new Set();
 const checks=rows.map(r=>{
  if(!r.id||ids.has(r.id)||!r.requirement?.trim())throw Error('Requirements need unique IDs and a description.');
  ids.add(r.id);
  const complete=Boolean(r.owner?.trim()&&r.evidence?.trim()&&r.reviewed===true);
  return {...r,complete};
 });
 const blockers=checks.filter(r=>r.mandatory&&!r.complete);
 const days=Math.round((Date.parse(deadline)-Date.parse(reviewDate))/86400000);
 return {checks,blockers,days,ready:!blockers.length&&days>=0};
}
const sample=[
 {id:'R1',requirement:'Provide current insurance certificate',mandatory:true,owner:'Operations',evidence:'Insurance certificate, page 1',reviewed:true},
 {id:'R2',requirement:'Include two comparable project references',mandatory:true,owner:'Bid lead',evidence:'',reviewed:false},
 {id:'R3',requirement:'Describe mobilisation approach',mandatory:true,owner:'Delivery',evidence:'Mobilisation plan, section 2',reviewed:false},
 {id:'R4',requirement:'Provide optional innovation example',mandatory:false,owner:'Delivery',evidence:'',reviewed:false}
];
const api={inspect,sample};if(typeof module==='object'&&module.exports)module.exports=api;else root.TenderGate=api;
})(globalThis);
