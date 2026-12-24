function weekly(){
 const weeklyOut=$('weekText')
 weeklyOut.value=''
 $('weekSum').textContent=''
 $('weekStatus').textContent=''
 $('weekCopy').disabled=$('weekSave').disabled=true
 const fail=msg=>{$('weekStatus').textContent=msg}
 if(!live)return fail('Check the single order and select a valid menu first.')
 if(!$('start').value)return fail('Choose a first delivery date.')
 const start=new Date($('start').value+'T12:00:00Z')
 if(isNaN(start)||start.getUTCFullYear()>9998)return fail('Check the first date.')
 const counts=$('weeks').value.split(',').map(t=>t.trim())
 if(!counts.length||counts.length>12||counts.some(c=>!/^\d{1,3}$/.test(c)||Number(c)>500))return fail('Use up to 12 whole numbers from 0 to 500, separated by commas.')
 const fee=Math.round(100*+$('fee').value),rate=Math.round(100*+$('r'+chosen).value),minimum=Math.round(100*+$('min').value)
 let total=0,heads=0,drops=0
 const list=[]
 for(const [i,x] of counts.entries()){
 const n=Number(x),day=new Date(start.getTime()+i*7*86400000).toLocaleDateString('en-IE',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
 if(!n){list.push(day+' · skipped');continue}
 if(guestLimit(n))return fail(day+' · '+guestLimit(n))
 if(n*rate<minimum)return fail(day+' is below the food minimum of '+eu(minimum)+'. Change that count or choose another menu.')
 const t=n*rate+fee
 total+=t;heads+=n;drops++
 list.push(day+' · '+n+' guests · '+eu(t))
 }
 if(!drops)return fail('Include at least one delivery.')
 const summary=drops+' deliveries · '+heads+' meals · '+eu(total)
 $('weekSum').textContent=summary
 weeklyOut.value=['Hi there,','Here’s an estimate for the weekly lunches using our '+live.name+' menu ('+menu[chosen][1]+'). We’ve allowed '+eu(rate)+' per guest and '+eu(fee)+' per delivery.',list.join('\n'),'Estimated total '+eu(total)+' for '+heads+' meals, including '+eu(drops*fee)+' delivery.','Could you confirm the delivery address, times, dietary counts and any allergies for each date? We’ll check availability and confirm the final price before booking.','Many thanks'].join('\n\n')
 $('weekCopy').disabled=$('weekSave').disabled=false
}
$('weekCopy').onclick=async()=>{try{await navigator.clipboard.writeText($('weekText').value);$('weekStatus').textContent='Copied'}catch{$('weekText').select();$('weekStatus').textContent='Selected. Copy the highlighted text.'}}
$('weekSave').onclick=()=>downloadFile('Weekly-estimate.txt',$('weekText').value,'text/plain')
$('weeks').oninput=$('start').oninput=weekly
$('weekSample').onclick=()=>{$('start').value='2027-01-07';$('weeks').value='30,45,0,38';weekly()}
