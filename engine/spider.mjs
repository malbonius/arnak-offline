// Twisted Paths pp. 4–5. Rows are numbered from camp, ledges from left.
export const spiderTrack={
 name:'Spider Temple',arrivals:[31,29,28,27],
 travel:['ship','car','car','boot boot','ship','ship','car','plane','ship ship','car ship','car car','boot car ship'],
 bridges:[
  ['compass arrowhead','boot tablet tablet'],
  ['discard arrowhead','jewel'],
  ['tablet jewel','tablet tablet arrowhead'],
  ['tablet arrowhead jewel','boot arrowhead jewel','compass tablet idol'],
  ['plane tablet arrowhead','tablet tablet jewel','coin tablet jewel'],
  ['boot coin tablet arrowhead','arrowhead jewel','coin arrowhead jewel'],
  ['coin arrowhead jewel','tablet arrowhead arrowhead'],['jewel jewel jewel']
 ],
 // Entries are [source column, destination column]. Multiple bridges can
 // reach a single ledge. Never charge for the unused bridge.
 paths:[
  [[0,0],[0,0]],[[0,0],[0,1]],[[0,0],[1,1]],[[0,0],[1,0],[1,1]],
  [[0,0],[0,1],[1,2]],[[0,0],[1,1],[2,1]],[[0,0],[1,0]],[[0,0]]
 ],
 bonuses:[[],[],[2,2],[2,2],[5,5,2],[],[3,2,2,4],[]],shared:[7],
 rows:{
  glass:['coin',['exile','dark'],['dark','compass'],['train','dark'],['draw','dark','train'],['exile dark','restoreBoon'],'dark','templeBonus'],
  book:['train',['draw','dark'],['train','train'],['volcano','lantern'],['upgrade','dark','compass compass'],['train','train'],'upgrade upgrade']
 },
 scores:{
  glass:[0,1,3,5,[8,9],[12,12,11],[14,15],20],
  book:[0,0,3,4,8,[11,11,12],[16,17],22]
 },
 costs:['coin tablet tablet','jewel','compass arrowhead']
}
export const atColumn=(value,col)=>Array.isArray(value)?value[col]:value
export const altarRows=[2,3,4,6,7],altarVP=[2,2,3,3,4]
export const penalties=[0,1,2,2,3,3,4,5]
export const campTravel=['car','car','plane','ship','ship']
export function spiderSetup(n,idols){
 return {spares:idols.slice(16),eruptions:[],altars:altarRows.map(()=>({id:null,counts:Array(n).fill(0)}))}
}
export const placedDark=g=>g.spider.altars.reduce((sum,a)=>sum+a.counts.reduce((x,y)=>x+y,0),0)
export const darkLeft=g=>7*g.players.length-placedDark(g)-g.players.reduce((n,p)=>n+p.dark,0)
export function darkPiles(g){
 const n=g.players.length,left=darkLeft(g)
 return Array.from({length:7},(_,i)=>Math.min(n,Math.max(0,left-(6-i)*n)))
}
export function darkScore(g,seat){
 const rate=penalties[Math.floor(placedDark(g)/g.players.length)]
 let used=0,altars=0
 const won=[]
 g.spider.altars.forEach(({counts},i)=>{
   used+=counts[seat]
   if(counts[seat]&&counts[seat]===Math.max(...counts)){
     altars+=altarVP[i];won.push(i+1)
   }
 })
 return {used,rate,won,altars,penalty:used&&rate?-(used*rate):0}
}
// p.tablet is total purchasing power. p.dark is its dark subset. Only
// regular tablets belong to the base resource pool.
const spending=new WeakMap()
export function beginPayment(g,amount){
 spending.set(g,{amount,spent:0,used:0})
}
export function payTablets(g,p,n){
 const plan=spending.get(g)
 const used=Math.min(n,p.dark,Math.max(0,n-(p.tablet-p.dark),(plan.amount||0)-plan.used))
 p.dark-=used
 p.tablet-=n
 g.supply.tablet+=n-used
 plan.spent+=n
 plan.used+=used
}
export function tabletChoice(before,after){
 const plan=spending.get(after)
 if(!plan?.spent)return null
 const p=before.players[before.active]
 const min=Math.max(0,plan.spent-(p.tablet-p.dark)),max=Math.min(p.dark,plan.spent)
 return min<max?{min,max,cost:plan.spent}:null
}
export function gainDark(g,p,api){
 if(darkLeft(g)>0){
   p.tablet++;p.dark++
   api.log(g,'Gained a dark tablet')
 }else{
   api.change(g,'tablet')
   api.log(g,'Dark supply empty · gained a regular tablet')
 }
}
export function darkArrival(g,type,i){
 if(!g.spider)return []
 const cost=type==='camp'?(i===2?'discard':null):({3:'coin',7:'fear',11:'free'})[i]
 return cost?[{op:'darkSite',cost,title:'Dark effect · '+(type==='camp'?'Tablet camp':'Site '+(i+1))}]:[]
}
export function altarActions(g,p,add,api,removeArchive){
 if(!g.spider||g.main||g.pending||!p.dark)return
 g.spider.altars.forEach((altar,i)=>{
   if(Math.max(p.glass,p.book)<altarRows[i]||altar.counts[g.active]>=3)return
   const cards=altar.id?[altar.id]:[...g.market.slice(0,g.staff).filter(Boolean),...(p.archive||[])]
   for(const id of cards){
     const archive=p.archive?.includes(id)
     add('altar:'+i+':'+id,'Altar '+(i+1)+' · '+(archive?'Archive · ':'')+api.name(id),()=>{
       g.main=true;g.lastMain=g.log.length-1;g.lastSite=null
       p.dark--;p.tablet--
       if(!altar.id){
         if(archive)removeArchive(g,p,id,api)
         else g.market[g.market.indexOf(id)]=null
         altar.id=id
       }
       altar.counts[g.active]++
       g.effects.unshift({op:'invoke',id,altar:i,title:'Altar '+(i+1)+' · Use '+api.name(id)+'?'})
     },id)
   }
 })
}
