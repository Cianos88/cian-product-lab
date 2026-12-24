const assert=require('node:assert/strict'),E=require('./engine.js');
let c={...E.samples[0]};assert.equal(E.check(c).issues,0);
c.script='No disclosure. guaranteed energy';assert.equal(E.check(c).issues,3);
c={...E.samples[0],limit:1};assert.equal(E.check(c).issues,1);
c={...E.samples[0]};c.review={decision:'Approved',snapshot:E.snapshot(c)};
assert.equal(E.status(c),'Approved');assert.match(E.draft(c),/approved by the reviewer/);
c.script+=' Edited';assert.equal(E.status(c),'Pending review');assert.doesNotMatch(E.draft(c),/approved by the reviewer/);
assert.ok(E.check(E.samples[1]).issues>0);
console.log('ReadCheck engine tests passed');
