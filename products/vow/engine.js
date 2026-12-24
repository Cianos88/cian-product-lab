function price(v,date,n,p,r,x=[]){
 const d=new Date(date+'T12:00:00Z'),a=v.plans[p],day=d.getUTCDay(),room=v.rooms[r-1],bad=err=>({total:null,err,items:[]})
 if(!/^2027-\d\d-\d\d$/.test(date)||isNaN(d)||d.toISOString().slice(0,10)!==date)return bad('Choose a date in 2027.')
 if(!Number.isInteger(n)||n<1||n>v.max)return bad('Enter 1–'+v.max+' guests for this preview.')
 if(!a||!Number.isInteger(r)||r<0||r>v.rooms.length)return bad('Check package and room.')
 const min=a.mins[day],rate=a.season?.includes(d.getUTCMonth()+1)?a.off:a.rate
 if(min==null)return bad('Minimum numbers for this day are unpublished. Check with the venue.')
 if(!min)return bad('This package is unavailable on that weekday.')
 if(n<min)return bad('This date requires at least '+min+' guests.')
 if(n>a.limit)return bad('This package allows up to '+a.limit+' guests.')
 if(a.allowed&&!a.allowed.includes(r))return bad('Choose a ceremony space within the Grainstore.')
 if(room&&(n<room[1]||n>room[2]))return bad('This space covers '+room[1]+'–'+room[2]+' guests.')
 const items=[[n+' × €'+rate,n*rate]]
 if(room)items.push([room[0],room[3]])
 for(let [i,[label,cost,unit]] of v.extras.entries()){
 let count=x[i]??0,flag=['guest','flat'].includes(unit)
 if(!Number.isInteger(count)||count<0||count>(flag?1:999))return bad('Check the quantity for '+label+'.')
 if(count)items.push([label+(flag?'':' × '+count),cost*(unit==='guest'?n:count)])
 }
 return {items,total:items.reduce((s,i)=>s+i[1],0),rate}
}
