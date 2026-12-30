// Bird Temple. Normal research and card effects share the same routes.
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
export const arrivals=[23,21,20,19]
const scores={glass:[0,1,2,4,6,9,12,16],book:[0,0,1,2,4,6,8,12]}
export function researchBreakdown(p){
 return {
   glass:p.templeScore||scores.glass[p.glass],
   book:scores.book[p.book],
   temple:p.templeTiles.reduce((a,b)=>a+b,0)
 }
}
export const researchPoints=p=>Object.values(researchBreakdown(p)).reduce((a,b)=>a+b,0)
export const rewardName=op=>({
 coin:'1 coin',compass:'1 compass',tablet:'1 tablet','compass compass compass':'3 compasses',
 draw:'Draw a card',exile:'Exile a card',upgrade:'Upgrade a resource',recruit:'Recruit a silver assistant',
 promote:'Upgrade and refresh an assistant',templeBonus:'Choose a face-down bonus',
 freeArtefact:'Take a free artefact',club:'Overcome a guardian at your site for free'
})[op]||op
export const bonusEffect=face=>bonus[Number(face.slice(-1))]
export function spaceInfo(g,row,col){
 const index=offsets[row-1]+col
 const face=row>1&&row<8?g.research[index]?.face:null
 const points=arrivals[g.players.filter(x=>x.templeScore).length]
 return {row,col,index,face,bonus:face?bonusEffect(face):null,cost:bridges[row-1][col],
   glass:rows.glass[row-1],book:rows.book[row-1],glassVP:row===8?points:scores.glass[row],bookVP:scores.book[row]}
}
export function stackInfo(g,col){
 return {col,stack:true,cost:stacks[col],...g.temple[col]}
}
// Include unaffordable routes for previews. Only the engine can authorise payment.
export function researchRoutes(g,op='standard'){
 const p=g.players[g.active],routes=[]
 for(const token of ['glass','book']){
   if(token==='book'?(p.book>=p.glass||p.book>=7):op==='journal')continue
   const level=p[token],column=p[token+'Col']||0
   const destinations=level===8?stacks:bridges[level]
   destinations.forEach((cost,col)=>{
     if(level===1&&column===1&&col===0||level===6&&column===0&&col===1)return
     const info=level===8?stackInfo(g,col):spaceInfo(g,level+1,col)
     if(info.stack&&!info.count)return
     for(const due of discounted(cost,op)){
       const missing=due.filter((key,i)=>due.slice(0,i).filter(k=>k===key).length>=p[key])
       const id='research:'+(info.stack?'temple':token+':'+info.row)+':'+col
       routes.push({...info,token,due,missing,id})
     }
   })
 }
 return routes
}
export function researchChoices(g,op,api,option,enqueue){
 const p=api.active(g)
 for(const r of researchRoutes(g,op)){
   if(r.missing.length)continue
   const target=r.stack?r.points+' points · stack '+(r.col+1):(r.token==='glass'?'Glass':'Notebook')+' · row '+r.row+' · space '+(r.col+1)
   const payment=r.due.length?api.describe(r.due.join(' ')):'free'
   const rewards=r.stack?'':' → '+rewardName(r[r.token])+(r.bonus?' + '+rewardName(r.bonus):'')
   option(target+' · '+payment+rewards,()=>{
     r.due.forEach(k=>api.change(g,k,-1))
     if(r.stack){
       g.temple[r.col].count--
       p.templeTiles.push(r.points)
       return
     }
     p[r.token]=r.row
     p[r.token+'Col']=r.col
     if(r.row===8){
       p.templeScore=r.glassVP
       api.log(g,'Discovered the Lost Temple · '+p.templeScore+' points')
     }
     const effect=r[r.token]
     if(!r.face)enqueue(effect)
     else{
       g.research[r.index]=null
       enqueue({op:'order',row:effect,bonus:r.bonus,image:r.face})
     }
   },op==='standard'?r.id:r.face)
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

export function assistantText(id,gold){
 const power=assistantPower(id,gold)
 return ({
   coinTrade:'Pay 1 coin for an arrowhead',coinChoice:'Pay 1 coin for an arrowhead or jewel',
   bootTrade:'Pay 1 boot for an arrowhead',drawDiscard:'Draw a card, then discard one',
   planeOption:'1 coin or 1 plane',planesOption:'2 coins or 2 planes',
   carOption:'1 compass or 1 car',carsOption:'1 coin + 1 compass or 2 cars',
   shipOption:'1 compass or 1 ship',shipsOption:'1 coin + 1 compass or 2 ships',
   discount:'Buy a card for 1 less',discount2:'Buy a card for 2 less',
   'coin coin':'2 coins','coin coin coin':'3 coins','coin tablet':'1 coin + 1 tablet',
   'compass compass':'2 compasses','compass exile':'1 compass + exile a card',
   'compass upgrade':'1 compass + upgrade a resource',arrowhead:'1 arrowhead'
 })[power]||rewardName(power)
}
