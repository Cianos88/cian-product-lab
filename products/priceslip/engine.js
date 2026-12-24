(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.PriceSlip=factory()})(globalThis,function(){
const header=['supplier','sku','item','pack_qty','unit','pack_price','packs_bought'];
function csv(s){
 const rows=[];let row=[],cell='',quoted=false,closed=false;
 s=s.replace(/^\uFEFF/,'');
 for(let i=0;i<s.length;i++){const c=s[i];
  if(quoted){if(c==='"'){if(s[i+1]==='"'){cell+='"';i++}else{quoted=false;closed=true}}else cell+=c;continue}
  if(c==='"'){if(cell||closed)throw Error('Unexpected quote');quoted=true}
  else if(c===','||c==='\n'||c==='\r'){row.push(cell);cell='';closed=false;if(c!==','){if(c==='\r'&&s[i+1]==='\n')i++;if(row.some(x=>x.trim()))rows.push(row);row=[]}}
  else {if(closed)throw Error('Unexpected text after quote');cell+=c}
 }
 if(quoted)throw Error('Unclosed quote');row.push(cell);if(row.some(x=>x.trim()))rows.push(row);return rows;
}
function parse(s){
 const rows=csv(s);if(!rows.length||rows[0].map(x=>x.trim()).join(',')!==header.join(','))throw Error('Use the exact CSV header shown.');
 const map=new Map();
 rows.slice(1).forEach((r,i)=>{
  if(r.length!==7)throw Error('Wrong column count on row '+(i+2));
  const [supplier,sku,item,q,unit,price,n]=r.map(x=>x.trim());
  const num=x=>/^\d+(\.\d+)?$/.test(x)?Number(x):NaN;
  const pack=num(q),cost=num(price),count=num(n);
  if(!supplier||!sku||!item||!['kg','L','each'].includes(unit)||![pack,cost,count].every(Number.isFinite)||pack<=0||cost<=0||count<=0)throw Error('Invalid values on row '+(i+2));
  const key=JSON.stringify([supplier.toLowerCase(),sku.toLowerCase()]);
  if(map.has(key))throw Error('Duplicate supplier / SKU on row '+(i+2));
  map.set(key,{supplier,sku,item,pack,unit,cost,count,per:cost/pack});
 });return map;
}
function compare(before,after,threshold=5){
 if(!Number.isFinite(threshold)||threshold<0)throw Error('Threshold must be non-negative.');
 const a=parse(before),b=parse(after),out=[];
 for(const [key,v] of b){
  const old=a.get(key);
  if(!old||old.unit!==v.unit){out.push({...v,status:old?'Unit changed':'New item',old:null,pct:null,impact:null});continue}
  const pct=(v.per/old.per-1)*100,impact=(v.per-old.per)*v.pack*v.count;
  out.push({...v,old:old.per,pct,impact,status:pct>1e-8&&pct+1e-8>=threshold?'Increase':pct< -1e-8?'Decrease':'Within threshold'});
 }
 for(const [key,v] of a)if(!b.has(key))out.push({...v,status:'Missing in latest',old:v.per,pct:null,impact:null});
 return out.sort((x,y)=>(y.impact??-Infinity)-(x.impact??-Infinity));
}
function exportCSV(rows){
 const esc=v=>{let s=String(v??'');if(/^[=+@\-\t\r]/.test(s)&&!/^[-+]?\d+(\.\d+)?$/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
 return [['Supplier','SKU','Item','Status','Unit','Old EUR/unit','New EUR/unit','Change %','Impact EUR'],...rows.map(r=>[r.supplier,r.sku,r.item,r.status,r.unit,r.old?.toFixed(4),r.per.toFixed(4),r.pct?.toFixed(2),r.impact?.toFixed(2)])].map(r=>r.map(esc).join(',')).join('\n');
}
const samples={
 before:header.join(',')+'\nCork Foods,MILK,Whole milk,12,L,15.60,4\nCork Foods,COFFEE,House beans,1,kg,19.00,6\nGreen Farm,BUTTER,Butter,5,kg,37.50,3\nGreen Farm,EGGS,Eggs,30,each,9.00,4',
 after:header.join(',')+'\nCork Foods,MILK,Whole milk,12,L,17.40,5\nCork Foods,COFFEE,House beans,2,kg,38.00,4\nGreen Farm,BUTTER,Butter,5,kg,36.00,3\nGreen Farm,EGGS,Eggs,30,each,9.30,4\nGreen Farm,OATS,Oats,5,kg,12.00,2'
};
return {csv,parse,compare,exportCSV,samples};
});
