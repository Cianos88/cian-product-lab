const form = document.querySelector('form');
const project = Number(form.dataset.project);
const average = values => values.length ? values.reduce((sum,value)=>sum+value,0)/values.length : null;

const workflows = [
  rows => ({
    cases: rows.length,
    baseline: average(rows.map(row=>Number(row.baseline))),
    candidate: average(rows.map(row=>Number(row.candidate))),
    regressions: rows.filter(row=>row.baseline && !row.candidate).map(row=>row.case),
    recoveries: rows.filter(row=>!row.baseline && row.candidate).map(row=>row.case)
  }),
  ({passages,claims}) => claims.map(({claim,expected,citations})=>({
    claim, unknown: citations.filter(id=>!Object.hasOwn(passages,id)),
    evidenceMatch: Boolean(expected) && citations.some(id=>Object.hasOwn(passages,id) && passages[id].toLowerCase().includes(expected.toLowerCase()))
  })),
  rows => {
    const queries = rows.map(({query,relevant,ranked})=>{
      const expected = new Set(relevant);
      const unique = [...new Set(ranked)].slice(0,5);
      const rank = unique.findIndex(id=>expected.has(id))+1;
      return {query,recallAt5:expected.size ? unique.filter(id=>expected.has(id)).length/expected.size : null, reciprocalRank:rank ? 1/rank : 0};
    });
    return {queries,meanRecall:average(queries.map(q=>q.recallAt5).filter(q=>q!==null)),meanReciprocalRank:average(queries.map(q=>q.reciprocalRank))};
  },
  rows => {
    const approvals = new Map();
    const violations = [];
    for (const [position,event] of rows.entries()) {
      if(event.type==='approval' && event.id) approvals.set(event.id,event);
      if(event.type!=='action') continue;
      const approval=approvals.get(event.approval);
      if(!approval || approval.action!==event.action || approval.target!==event.target) violations.push({position,action:event.action,target:event.target});
      else approvals.delete(event.approval);
    }
    return {violations, events:rows.length};
  },
  ({inputPerMillion,outputPerMillion,calls})=>{
    const latency=calls.map(call=>call.ms).sort((a,b)=>a-b);
    return {calls:calls.length,estimatedCost:calls.reduce((sum,c)=>sum+(c.input*inputPerMillion+c.output*outputPerMillion)/1e6,0),p95Milliseconds:latency[Math.ceil(latency.length*.95)-1]??null};
  },
  rows=>{
    const labels=new Set(rows.flatMap(row=>[row.a,row.b]));
    const observed=average(rows.map(row=>Number(row.a===row.b)));
    const expected=rows.length ? [...labels].reduce((sum,key)=>sum+rows.filter(row=>row.a===key).length*rows.filter(row=>row.b===key).length/rows.length**2,0) : null;
    return {observedAgreement:observed,cohenKappa:expected===null||expected===1?null:(observed-expected)/(1-expected),disagreements:rows.filter(row=>row.a!==row.b)};
  },
  ({fields,records})=>records.map((record,index)=>({
    index,missing:Object.keys(fields).filter(key=>!Object.hasOwn(record,key)),
    unexpected:Object.keys(record).filter(key=>!Object.hasOwn(fields,key)),
    incorrect:Object.keys(fields).filter(key=>Object.hasOwn(record,key)&&typeof record[key]!==fields[key])
  })),
  ({text})=>({redacted:text.replace(/\b[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}\b/g,'[EMAIL]').replace(/(?:\+\d{1,3}[ -]?)?(?:\d[ -]?){9,13}\d/g,'[PHONE]'),review:'Pattern matches only. Review before sharing.'}),
  ({threshold,items})=>{
    if(!Number.isFinite(threshold)||threshold<0||threshold>1) throw Error('Threshold must be between 0 and 1.');
    const accepted=items.filter(item=>item.confidence>=threshold);
    return {coverage:items.length?accepted.length/items.length:null,acceptedAccuracy:average(accepted.map(item=>Number(item.actual===item.predicted))),acceptedErrors:accepted.filter(item=>item.actual!==item.predicted),deferred:items.length-accepted.length};
  },
  ({before,after})=>{
    const oldLines = before.split('\n'), newLines = after.split('\n');
    return Array.from({length:Math.max(oldLines.length,newLines.length)},(_,i)=>({line:i+1,before:oldLines[i]??null,after:newLines[i]??null})).filter(row=>row.before!==row.after);
  }
];
form.onsubmit = event => {
  event.preventDefault();
  try {
    const fixture=JSON.parse(form.querySelector('textarea').value);
    document.querySelector('#output').textContent=JSON.stringify(workflows[project](fixture),null,2);
    document.querySelector('#status').textContent='Analysis complete.';
  } catch (error) {
    document.querySelector('#output').textContent='';
    document.querySelector('#status').textContent='Check the JSON and keep the sample field names. '+error.message;
  }
};