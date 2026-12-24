const assert=require('node:assert/strict')
const {parseLunch}=require('./parser')
const tests=[
 ['Please provide 30 lunches for 12.30 on Friday. €14 per head',{guests:30,date:'Friday 12.30',budget:420,perHead:14}],
 ['Budget €15 per person',{guests:null,budget:null,perHead:15}],
 ['Budget €500',{budget:500,perHead:null}],
 ['Lunch for 45 people next Tuesday. Five vegetarians, three vegans. Budget €600.',{guests:45, date:'next Tuesday',veg:5,vegan:3,budget:600,notes:[]}],
 ['45 guests, five of whom are vegetarian and three vegan',{guests:45,veg:5,vegan:3}],
 ['20 staff. 2 veggie lunches and 1 vegan lunch.',{guests:20,veg:2,vegan:1}],
 ['Lunch for 30,4 veggie,2 vegan, €12.50 a head',{guests:30, veg:4,vegan:2,budget:375}],
 ['20 staff. 3 vegetarians including 2 vegans.',{veg:null,vegan:2},/excluding/],
 ['45 people, 2-3 vegetarian and no vegans.',{guests:45,veg:null,vegan:0,date:null},/vegetarian/],
 ['22 people, 3 vegetarian or vegan meals',{veg:null,vegan:null},/diet/i],
 ['Headcount: 36. Vegetarian: 6. Vegan: 2.',{guests:36,veg:6,vegan:2}],
 ['Lunch for 25. No vegetarians or vegans.',{guests:25,veg:0,vegan:0}],
 ['30 employees; 2 x veg, 3x vegan',{guests:30,veg:2,vegan:3}],
 ['Lunch for forty-five people. 5 are vegetarian. One vegan.',{guests:45,veg:5,vegan:1}],
 ['Lunch for 35 people. Actually 40 guests now.',{guests:null},/conflict/],
 ['Lunch for 35 people. Actually make that 42.',{guests:null},/conflict/],
 ['Headcount changed from 35 to 42. €10 per head.',{guests:null,budget:null},/headcount/],
 ['20-30 guests. €1,100.00 delivery 03/04/27',{guests:null,budget:1100,date:'03/04/27'},/headcount/],
 ['Between 20 and 30 colleagues for lunch.',{guests:null},/headcount/],
 ['Lunch for 25–30. €12 per head.',{guests:null,budget:null},/headcount/],
 ['25 staff, €12 to 15 per person',{guests:25,budget:null},/budget/],
 ['30 staff, €300–€450',{budget:null},/budget/],
 ['20 pax, €12,50 per head',{guests:20,budget:250}],
 ['20 people, 12.50 euros each',{guests:20,budget:250}],
 ['Lunch for 10 staff. €12.50/person',{budget:125}],
 ['Budget per head is €10.50 for 22 people',{guests:22,budget:231}],
 ['€15pp for 35 people',{guests:35,budget:525}],
 ['Budget €18 per guest. No headcount yet.',{guests:null,budget:null}],
 ['Lunch for 20 on 2027-04-10. Budget €1,000.',{date:'2027-04-10',budget:1000, guests:20}],
 ['15 staff, £200 total, one coeliac',{budget:null,guests:15},/allergen/],
 ['Lunch for 3 guests, 2 vegetarian, 2 vegans.',{guests:3,veg:2,vegan:2},/exceed the/],
 ['Lunch for 20 people on Friday. Change to Monday instead.',{date:null},/date/],
 ['Lunch please',{guests:null,date:null,budget:null,veg:null,vegan:null}],
]
let failed=0
for(const [text,fields,note] of tests){
 const r=parseLunch(text)
 try{
  for(const k of Object.keys(fields))assert.deepEqual(r[k],fields[k],k)
  if(note)assert.match(r.notes.join(' '),note)
 }catch(e){failed++;console.log(text,e.message.split('\n')[0],JSON.stringify(r))}
}
console.log(tests.length-failed,'passed;',failed,'failed')
if(failed)process.exitCode=1
