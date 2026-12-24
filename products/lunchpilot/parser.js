// Local extraction only. Unknown values are intentionally null for manual review.
function parseLunch(text) {
  const raw=String(text??'').replace(/\s+/g,' ').trim()
  const notes=[]
  const words='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ')
  const tens='twenty thirty forty fifty sixty seventy eighty ninety'.split(' ')
  const ones=words.slice(1,10).join('|')
  const amounts=new RegExp('\\b(?:('+tens.join('|')+')(?:[ -]('+ones+'))?|('+words.join('|')+'|no|none))\\b','gi')
  const s=raw.toLowerCase().replace(/\bno (headcount|numbers)\b/g,'unknown $1').replace(/,(?=\d+\s*veg)/g,', ').replace(amounts,(m,t,u,v)=>{
    if(t)return String(10*(2+tens.indexOf(t))+(u?words.indexOf(u):0))
    return String(Math.max(words.indexOf(v),0))
  })
  function count(unit,label,extra=[]) {
    const re=[
      new RegExp('(?<![€£$.,\\d])\\b(\\d{1,5})\\s*(?:(?:x|are|of whom are|of them are|will be|need|require)\\s+)?(?:'+unit+')\\b','g'),
      new RegExp('\\b(?:'+unit+')\\s*(?:[:=x-]|for|of)\\s*(\\d{1,5})\\b(?![.:]\\d|\\s*(?:veg|[ap]m\\b))','g'),...extra]
    const nums=new Set(re.flatMap(r=>Array.from(s.matchAll(r),m=>Number(m[1]))))
    if(nums.size>1)notes.push('Check conflicting '+label+' counts.')
    return nums.size===1?[...nums][0]:null
  }
  let guests=count('people|persons?|guests?|staff(?: members?)?|attendees?|employees?|pax|colleagues?|delegates?|heads?|covers?|adults?|lunches|team members?|portions?|headcount|numbers','guest',[
    /\b(?:for|team of|group of|party of|there (?:are|will be)|we are|we're)\s+(\d{1,5})(?![.:]\d)(?=\s*(?:$|[.,!?;]|on\b|at\b|next\b|this\b|of us\b|including\b|tomorrow\b|today\b))/g,
    /\b(?:make that|make it|actually|now) (\d+)\b(?![.:]\d|\s*veg)/g,
    /\b(\d+)\s+(?:of us|in total|in the office)\b/g])
  let veg=count('vegetarians?|veggies?|veg','vegetarian'), vegan=count('vegans?','vegan')
  if(/\b0 (?:vegetarians?|veggies?|veg) (?:or|and) vegans?\b/.test(s))vegan=0
  if(/\b[1-9]\d* (?:vegetarians?|veggies?|veg) (?:or|and|\/) vegans?\b/.test(s))veg=vegan=null
  if(/\b\d+\s*(?:-|–|to|or)\s*\d+\s*(?:vegetarians?|veggies?|veg)\b/.test(s)){veg=null;notes.push('Confirm vegetarian count.')}
  if(/\b\d+\s*(?:-|–|to|or)\s*\d+\s*vegans?\b/.test(s)){vegan=null;notes.push('Confirm vegan count.')}
  if(/\b(?:between \d+ and|\d+\s*(?:-|–|to|or))\s*\d+\s*(?:people|staff|guests?|pax|attendees?|colleagues|employees|delegates)\b|\b(?:lunch for|headcount (?:changed )?from) \d+\s*(?:-|–|to|or)\s*\d+\b/.test(s)){
    guests=null
    notes.push('Confirm the final headcount.')
  }
  if(/\b(?:vegetarians?|veggies?|veg)\b.{0,30}\b(?:including|of (?:whom|which|these)|includes?)\b.{0,20}\bvegans?\b/.test(s)){
    veg=null
    notes.push('Confirm vegetarian numbers excluding vegans.')
  }
  if(guests!==null && veg+vegan>guests)notes.push('Diet counts exceed the headcount.')
  if(/\b(?:allerg\w*|intoleran\w*|coeliac\w*|celiac\w*|nuts?|peanuts?|gluten|dairy|lactose|sesame|shellfish|halal|kosher|pescatarians?|dietary|egg[- ]free|wheat|soy|soya|without|free from)\b/.test(s))
    notes.push('Review dietary or allergen requirements with the kitchen before quoting.')
  if((veg===null&&/\b(?:vegetarians?|veggies?|veg)\b/.test(s))||(vegan===null&&/\bvegans?\b/.test(s)))notes.push('Verify uncounted dietary requests.')
  const money='(\\d{1,3}(?:,\\d{3})+|\\d+)([.,]\\d{1,2})?(?![\\d]|[.,]\\d)'
  let prices=[...s.matchAll(new RegExp('(?:€|\\beur(?:os?)?\\s*)\\s*'+money,'g')),...s.matchAll(new RegExp('\\b'+money+'\\s*(?:eur|euros?)\\b','g'))]
  if(!prices.length)prices=[...s.matchAll(new RegExp('\\bbudget(?: is| of)?[:= ]+'+money,'g'))]
  let budget=null,perHead=null
  if(prices.length===1){
    const m=prices[0]
    budget=Number(m[1].replace(/,/g,'')+(m[2]||'').replace(',','.'))
    if(/^(?:\s*)(?:each|pp|p\.p\.?|per (?:person|head|guest)|a head|\/\s*(?:person|head))\b/.test(s.slice(m.index+m[0].length))||/per (?:person|head)\s*(?:budget)?(?: is)?[: ]*$/.test(s.slice(0,m.index))){
      perHead=budget
      budget=guests?Math.round(budget*100)*guests/100:null
      notes.push('Per-person budget. Check whether delivery is included.')
    }
  }else if(prices.length>1)notes.push('Several prices found. Confirm the total budget.')
  if(/(?:€\s*|budget )\d+(?:[.,]\d+)?\s*(?:-|–|to|or)\s*\d+/.test(s)){budget=perHead=null;notes.push('Confirm budget range.')}
  if(/[£$]|\b(?:gbp|usd)\b/.test(s)){budget=perHead=null;notes.push('Confirm currency and budget in euros.')}
  const dates=[...raw.matchAll(/\b(?:(?:(?:next|this|coming) )?(?:mon(?:day)?|tue(?:s(?:day)?)?|wed(?:nesday)?|thu(?:rs(?:day)?)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)|today|tomorrow|\d{4}-\d{2}-\d{2}|(?:0?[1-9]|[12]\d|3[01])[\/-](?:0?[1-9]|1[0-2])(?:[\/-]\d{2,4})?(?!\s*(?:people|guests?|staff|pax|veg))|\d{1,2}(?:st|nd|rd|th)? (?:of )?(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:,? \d{4})?)\b/gi)]
  if(dates.length>1)notes.push('Confirm the requested delivery date.')
  const date=dates.length>1 && !dates.some(m=>/^\d/.test(m[0]))?null:dates.find(m=>/^\d/.test(m[0]))?.[0]??dates[0]?.[0]??null
  const time=raw.match(/\b(?:at|by|for)\s+(\d{1,2}[:.]\d{2}(?:\s*[ap]m)?|\d{1,2}\s*[ap]m)\b/i)?.[1]
  return {guests,veg,vegan,budget,perHead,date:time?[date,time].filter(Boolean).join(' '):date,notes}
}
if(typeof module!=='undefined'&&module.exports)module.exports={parseLunch}
