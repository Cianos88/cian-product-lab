const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
$('rates').innerHTML=menu.map(([name,desc,price],i)=>`<fieldset><legend>Menu ${i+1}</legend><label>Menu name<input maxlength=48 id=name${i} value="${name}"></label><label>Description<input maxlength=150 id=desc${i} value="${desc}"></label><div class=fields><label>Price / guest (€)<input type=number step=.01 min=.01 max=1000000 id=r${i} value=${price}></label><label>Cost / guest (€)<input type=number step=.01 min=0 max=1000000 id=cost${i} placeholder=Optional></label></div></fieldset>`).join('')
function validLimits(p){
 return [p.low,p.high].every(v=>typeof v==='string'&&/^[0-9]+$/.test(v)&&+v>=1&&+v<=500)&&+p.low<=+p.high
}
function guestLimit(n){
 const min=+$('low').value,max=+$('high').value
 return n<min?'Delivery needs at least '+min+' guests. Short by '+(min-n)+'.':n>max?'Delivery capacity is '+max+' guests. Over by '+(n-max)+'.':''
}
const fields=['low','high','fee','min','dispatch',...menu.flatMap((_,i)=>['name','desc','r','cost'].map(k=>k+i))]
function downloadFile(name,content,type){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function profile(){
 return Object.fromEntries(fields.map(id=>[id,$(id).value.trim()]))
}
function validProfile(p){
 if(!p||typeof p!=='object'||!validLimits(p))return false
 return fields.every(id=>{
 const x=$(id),s=p[id]
 if(typeof s!=='string'||s!==s.trim()||/[\r\n]/.test(s))return false
 if(x.type==='text')return !!s&&s.length<=x.maxLength
 if(!s)return id.startsWith('cost')||id==='dispatch'
 const test=x.cloneNode();test.value=s
 return test.value!==''&&test.validity.valid&&+s<=1000000
 })&&new Set([p.name0,p.name1,p.name2].map(s=>s.toLowerCase())).size===3
}
$('exportMenu').onclick=()=>{
 const data=profile()
 if(!validProfile(data))return $('saved').textContent='Check menu names, descriptions and prices. Each menu needs a different name.'
 downloadFile('LunchPilot-menu-private.json',JSON.stringify({version:2,data},null,2),'application/json')
 $('saved').textContent='Private settings exported, including costs. No customer details included.'
}
$('importMenu').onclick=()=>$('upload').click()
$('upload').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 e.target.value=''
 try{
 if(file.size>24000)throw Error()
 const {version,data}=JSON.parse(await file.text())
 if(version===1){data.low='1';data.high='500'}
 if(![1,2].includes(version)||!validProfile(data))throw Error()
 for(const id of fields)$(id).value=data[id]
 $('saved').textContent='Menu loaded. Check the updated quote before sharing.'
 baseline=null;edits.clear();draw()
 }catch{$('saved').textContent='Could not load this settings file. Your previous menu is unchanged.'}
}
function showMargin(n,t){
 const cost=$('cost'+chosen).value,dispatch=$('dispatch').value
 if(!cost||!dispatch){$('margin').textContent='Enter both the selected menu’s cost per guest and the dispatch cost under Menu settings. Use 0 where applicable.';return}
 const expense=Math.round(+cost*100)*n+Math.round(+dispatch*100)
 $('margin').textContent=menu[chosen][0]+' · Cost '+eu(expense)+' · Contribution '+eu(t-expense)+' ('+((t-expense)*100/t).toFixed(1)+'%)'
}
