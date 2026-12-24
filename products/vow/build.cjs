const fs=require('fs'),read=f=>fs.readFileSync(__dirname+'/'+f,'utf8'),venues=JSON.parse(read('venues.json'))
for(let [name,list] of [['index',venues],...venues.map(v=>[v.id,[v]])]){
 const html=read('layout.html')+'<script>const venues='+JSON.stringify(list)+';\n'+read('engine.js')+read('app.js')+'</script></html>'
 fs.writeFileSync(__dirname+'/'+name+'.html',html)
}
