(function(root){
  const printers = [
    {id:'dublin',name:'Dublin print shop · simulated',print:10,ship:4.5,days:2,regions:['Ireland']},
    {id:'uk',name:'UK print shop · simulated',print:9,ship:4,days:3,regions:['UK']},
    {id:'us',name:'US print shop · simulated',print:10.5,ship:5,days:4,regions:['US']}
  ];
  function quote(o) {
    const p=printers.find(x=>x.id===o.printer);
    if(!p) throw Error('Choose a printer');
    for(const k of ['retail','qty','fee','vat','creator','reserve','ship','print','days']) {
      if(!Number.isFinite(o[k]) || o[k]<0) throw Error('Invalid '+k);
    }
    if(!Number.isInteger(o.qty)||o.qty<1||o.vat>100||o.fee>100||o.creator>100||o.days<1) throw Error('Check quantity, rates and delivery days');
    const gross=o.retail, net=gross/(1+o.vat/100), tax=gross-net;
    const fees=gross*o.fee/100, cost=o.print+o.ship+fees+o.reserve;
    const profit=net-cost, distributable=Math.max(0,profit);
    const creator=distributable*o.creator/100, operator=profit-creator;
    return {gross,net,tax,fees,cost,profit,creator,operator,total:operator*o.qty,local:p.regions.includes(o.region),fast:o.days<=2&&p.regions.includes(o.region)};
  }
  function defaults(id='dublin') {
    const p=printers.find(x=>x.id===id)||printers[0];
    return {printer:p.id,region:p.regions[0],retail:25,qty:20,fee:3,vat:23,creator:50,reserve:1,print:p.print,ship:p.ship,days:p.days};
  }
  const api={printers,quote,defaults};
  if(typeof module!=='undefined'&&module.exports) module.exports=api; else root.Merch=api;
})(typeof globalThis!=='undefined'?globalThis:this);
