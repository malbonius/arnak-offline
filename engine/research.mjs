// Research granted by Journal, Inscribed Blade and Idol of Ara-Anu.
// Each entry gives the incoming bridge cost for a space, from left to right.
const bridges=[
 ['compass arrowhead','jewel'],
 ['jewel','tablet arrowhead'],
 ['tablet tablet arrowhead'],
 ['coin tablet arrowhead','tablet jewel','arrowhead arrowhead'],
 ['coin jewel'],
 ['compass jewel','tablet tablet arrowhead'],
 ['coin tablet arrowhead','tablet jewel'],
 ['coin compass jewel']
]
const offsets=[-1,0,2,3,6,7,9,-1]
const rows={
 glass:['coin','compass','compass','compass','compass','draw','compass','templeBonus'],
 book:['recruit','recruit','promote','promote','compass compass compass','freeArtefact','club']
}
const bonus=['exile','compass','draw','upgrade','coin','tablet']
const stacks=['coin tablet tablet jewel compass arrowhead','coin tablet tablet jewel','jewel compass arrowhead','coin tablet tablet','jewel','compass arrowhead']
function discounted(cost,op){
 const remove=op==='blade'?['arrowhead','tablet tablet']:op==='idolResearch'?['jewel']:['']
 if(op==='journal')return [[]]
 return [...new Set(remove.map(pattern=>{
   const due=cost.split(' ')
   for(const k of pattern.split(' '))if(due.includes(k))due.splice(due.indexOf(k),1)
   return due.join(' ')
 }))].map(s=>s?s.split(' '):[]).filter((a,i,options)=>!options.some(b=>b.length<a.length&&b.every(k=>a.filter(x=>x===k).length>=b.filter(x=>x===k).length)))
}
export function researchChoices(g,op,api,option,enqueue){
 const p=api.active(g)
 for(const token of ['glass','book']){
   if(op==='journal'&&token!=='book')continue
   const level=p[token],column=p[token+'Col']||0
   if(token==='book'&&(level>=p.glass||level>=7))continue
   const temple=level===8
   const destinations=temple?stacks:bridges[level]
   destinations.forEach((cost,i)=>{
     if(level===1&&column===1&&i===0||level===6&&column===0&&i===1||temple&&!g.temple[i].count)return
     for(const due of discounted(cost,op)){
       if(due.some(k=>due.filter(x=>x===k).length>p[k]))continue
       const target=temple?g.temple[i].points+' points · stack '+(i+1):(token==='glass'?'Glass':'Notebook')+' · row '+(level+1)+' · space '+(i+1)
       option(target+' · '+(due.length?api.describe(due.join(' ')):'free'),()=>{
         due.forEach(k=>api.change(g,k,-1))
         if(temple){
           g.temple[i].count--
           p.templeTiles.push(g.temple[i].points)
           return
         }
         p[token]++
         p[token+'Col']=i
         if(level===7)p.templeScore=[23,21,20,19][g.players.filter(x=>x.templeScore).length]
         const effect=rows[token][level],index=offsets[level]+i
         const tile=level>0&&level<7?g.research[index]:null
         if(!tile)enqueue(effect)
         else{
           g.research[index]=null
           enqueue({op:'order',row:effect,bonus:bonus[Number(tile.face.slice(-1))],image:tile.face})
         }
       })
     }
   })
 }
}
export function assistantPower(id,gold){
 const index=Number(id.slice(9))
 return [
   ['coin coin','coin coin coin'],['tablet','coin tablet'],['bootTrade','arrowhead'],
   ['coinTrade','coinChoice'],['exile','compass exile'],['drawDiscard','draw'],
   ['planeOption','planesOption'],['carOption','carsOption'],['shipOption','shipsOption'],
   ['discount','discount2'],['upgrade','compass upgrade'],['compass','compass compass']
 ][index][Number(gold)]
}
