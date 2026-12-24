const fs=require('fs'),assert=require('node:assert/strict'),price=require('vm').runInNewContext(fs.readFileSync(__dirname+'/engine.js','utf8')+';price'),[a,b]=require('./venues.json')
let q=(...args)=>price(a,...args)
let tests=[['06-19',130,0,0,29900],['06-19',130,0,4,30850],['06-19',124,0,0,null],['06-18',110,1,0,23100],['06-18',109,1,0,null],['06-20',130,1,0,null],['03-18',40,2,2,8550],['03-18',51,2,0,null],['03-18',100,0,0,19500],['03-18',99,0,0,null],['11-01',200,0,0,39000],['12-01',200,0,0,46000],['06-19',130,1,5,null],['06-19',130,1,3,null],['06-19',125,1,3,27000],['06-19',201,0,0,null],['06-19',130.5,0,0,null],['06-19',30,2,0,null],['02-29',130,0,0,null]]
for(let [date,n,p,r,price] of tests)assert.equal(q('2027-'+date,n,p,r).total,price)
console.log(tests.length+' passed')
let t=[[99,0,[],null],[100,0,[],7500],[100,1,[1,2,3,4,5,6,1,1],8854],[130,1,[1,2],10980],[130,0,[-1],null],[120,0,[0,1.2],null],[120,0,[0,0,0,0,0,0,1,1],9160],[201,0,[],null]]
for(let [n,r,x,sum] of t)assert.equal(price(b,'2027-06-20',n,0,r,x).total,sum)
console.log(t.length+' more passed')
