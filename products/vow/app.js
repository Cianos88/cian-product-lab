const $=s=>document.getElementById(s),money=n=>'€'+n.toLocaleString('en-IE'),fmt=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-IE',{dateStyle:'full',timeZone:'UTC'})
let v,p,summary
if(venues.length>1){
 $('picker').innerHTML='<label for="switcher">Preview a venue</label><select id="switcher"></select>'
 venues.forEach((a,i)=>$('switcher').add(new Option(a.name,i)))
 $('switcher').onchange=()=>load(+ $('switcher').value)
}
function load(i){
 v=venues[i];p=0
 document.title=v.name+' · Wedding estimate'
 document.querySelector('h1').textContent=v.name
 document.querySelector('.hero small').textContent=v.place
 document.querySelector('footer').innerHTML='<a target="_blank" rel="noopener" href="'+v.link+'">Venue brochure</a> · Independent prototype by Cian O’Sullivan. No affiliation or live availability. Your selections stay on this device.'
 $('room').replaceChildren(new Option('No ceremony fee added',0))
 v.rooms.forEach(([name,a,b,c],j)=>$('room').add(new Option(name+' · '+money(c),j+1)))
 $('plans').innerHTML=v.plans.map((a,j)=>'<button class="choice"><span>'+a.name+'<em>'+a.desc+'</em></span><b></b></button>').join('')
 document.querySelectorAll('.choice').forEach((b,j)=>b.onclick=()=>{p=j;draw()})
 $('hint').textContent=v.note
 $('extras').innerHTML=v.extras.length?'<h2>Optional extras</h2>'+v.extras.map(([name,cost,unit])=>'<label class="row"><div>'+name+'<span>'+money(cost)+(unit==='flat'?' once':' per '+unit)+'</span></div><input '+(['flat','guest'].includes(unit)?'type=checkbox':'type=number min=0 max=999 value=0')+'></label>').join(''):''
 $('note').value=''
 draw()
}
function draw(){
 let date=$('date').value,n=+$('guests').value,r=+$('room').value,x=Array.from($('extras').querySelectorAll('input'),el=>el.type==='checkbox'?+el.checked:el.valueAsNumber),q=price(v,date,n,p,r,x)
 document.querySelectorAll('.choice').forEach((b,j)=>{
 const a=v.plans[j]
 b.setAttribute('aria-pressed',j===p)
 b.querySelector('b').textContent=(a.season&&!date?'€'+a.off+'–'+a.rate:money(a.season?.includes(+date.slice(5,7))?a.off:a.rate))+' pp'
 })
 $('total').textContent=q.err?'Check details':money(q.total)
 $('when').textContent=date?fmt(date):'Date to confirm'
 let lines=[['Reception',v.plans[p].name],['Guests',n||'TBC'],['Ceremony',v.rooms[r-1]?.[0]||'Not selected'],...q.items.map(([k,c])=>[k,money(c)])]
 $('lines').innerHTML=lines.map(([k,c])=>'<div class="row"><span>'+k+'</span><b>'+c+'</b></div>').join('')
 $('tip').textContent=q.err||''
 if(date&&date.startsWith('2027-')){
 let best=null
 for(let t=Date.UTC(2027,0,1);t<Date.UTC(2028,0,1);t+=86400000){
 let iso=new Date(t).toISOString().slice(0,10),a=price(v,iso,n,p,r,x),gap=Math.abs(Date.parse(date)-t)
 if(a.err||(!q.err&&(a.total>=q.total||gap%604800000)))continue
 if(!best||gap<best.gap)best={iso,gap,total:a.total}
 }
 if(best){
 let btn=document.createElement('button')
 btn.textContent='Try '+fmt(best.iso)+' · '+money(best.total)
 btn.onclick=()=>{$('date').value=best.iso;draw()}
 $('tip').append(document.createTextNode(q.err?' Another date meets the published rules.':'Same weekday in low season could save '+money(q.total-best.total)+'.'),btn)
 }}
 summary='Hi '+v.name+' wedding team,\n\nCould you confirm availability and prices for '+$('when').textContent+'?\n\n'+lines.map(z=>z.join(': ')).join('\n')+'\n'+(q.err?'Could you suggest another arrangement? '+q.err:'Indicative total: '+money(q.total))+'\n\nAre there extra charges, room commitments or minimum stays?\n\nMany thanks,'
}
document.querySelector('section').oninput=draw
$('draft').onclick=()=>{$('note').value=summary;$('copy').textContent='Copy enquiry';$('modal').showModal()}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('note').value);$('copy').textContent='Copied'}catch{$('note').select();$('copy').textContent='Selected — copy manually'}}
load(0)
