import {onExile} from './shipment.mjs'
import {mechanicCard} from './mechanic.mjs'
import {journalistCard} from './journalist.mjs'
import {slotValues,pileSize,availableSnacks} from './paths.mjs'
// Expedition Leaders, pp. 4–17. Each group starts at its printed sheet index.
export const roles=['Captain','Falconer','Baroness','Professor','Explorer','Mystic']
export const availableRoles=me=>me?[...roles,'Journalist','Mechanic']:roles
const starters=[
 ['Mechanic',4,['Marine Mechanics','ship'],['Auto Mechanics','car'],['Tinkering','boot'],['Teamwork','boot']],
 ['Journalist',0,['Interview','ship'],['Exploration','car'],['Reporting','car'],['Investigation','ship']],
 ['Explorer',16,['Hike','ship'],['Scouting','car'],['Cartography','car'],['Funding','ship']],
 ['Mystic',0,['Divine Guidance','car'],['Meditation','ship'],['Worldly Goods','car'],['Blindsight','ship']],
 ['Captain',8,['Piloting','plane'],['Transmission','ship'],['Hidden Fear','boot'],['Funding','car']],
 ['Falconer',12,['Funding','car'],['Tracking','ship'],['Animal Bond','ship'],['Falconry','car']],
 ['Baroness',20,['Resourcefulness','plane'],['Research Notes','car'],['Connections','ship'],['Special Delivery','plane']],
 ['Professor',4,['Funding','ship'],['Linguistics','car'],['Preservation','ship'],['Arnakology','car']]
]
export const leaderCards=Object.fromEntries(starters.flatMap(([role,start,...cards])=>
 cards.map(([name,travel],i)=>[(['Journalist','Mechanic'].includes(role)?'me-':'el-')+'starter-'+(start+i),{name,travel,role}])))
export const delivery='el-starter-23'
export const canDeliver=p=>p.role==='Baroness'&&p.hand.some(c=>c.id===delivery)
export const income=(p,r)=>r<2||r>5?null:p.role==='Baroness'?'coin':p.suitcase?(r%2?'tablet':'compass'):null
export function pack(g,p,key){
 p.suitcase[key]++
 g.supply[key]--
}
export function recoverDelivery(g,p){
 if(canDeliver(p))return
 const i=g.exile.indexOf(delivery)
 if(i>=0)p.hand.push({id:g.exile.splice(i,1)[0],type:'leader'})
 else{
   const played=p.play.findIndex(c=>c.id===delivery)
   if(played<0)throw Error('Missing Special Delivery')
   p.hand.push(...p.play.splice(played,1))
 }
}
export const hiddenFear='el-starter-10'
export const capacity=p=>p.rival?6:p.role==='Captain'?3:p.role==='Explorer'?1:2
export const placed=p=>capacity(p)-p.archaeologists-Number(!!p.specialist)
export const roleKey=p=>(['Journalist','Mechanic'].includes(p.role)?'me':'el')
export const roleArt=p=>roleKey(p)+'-role-'+p.role.toLowerCase()
export const boardArt=p=>roleKey(p)+'-board-'+p.role.toLowerCase()
export const blueBenefit=p=>({
 Mechanic:'1 coin, 1 compass and a silver rotation',Journalist:'1 tablet and 1 plane',Explorer:'1 compass, 1 coin and 1 boot',Mystic:'Exile and gain an arrowhead, or exile and perform a ritual',
 Captain:'1 compass and 1 plane',Falconer:'1 compass and advance the eagle',
 Baroness:'1 coin and draw a card',Professor:'1 coin, upgrade a resource and pack 1 compass'
})[p.role]
export function fly(p){
 p.eagle=Math.min(4,p.eagle+1)
}
export function blue(p,g,api){
 if(p.machine){
   api.change(g,'coin');api.change(g,'compass');api.interrupt(g,'silverGear')
 }else if(p.role==='Journalist'){
   api.change(g,'tablet');p.travelPool.push('plane')
 }else if(p.role==='Mystic'){
   api.interrupt(g,'exile arrowhead')
 }else if(p.role==='Explorer'){
   api.change(g,'coin');api.change(g,'compass');p.travelPool.push('boot')
 }else if(p.role==='Professor'){
   api.change(g,'coin')
   pack(g,p,'compass')
   api.interrupt(g,'upgrade')
 }else if(p.role==='Baroness'){
   api.change(g,'coin')
   api.interrupt(g,'draw')
 }else{
   api.change(g,'compass')
   if(p.role==='Captain')p.travelPool.push('plane')
   else fly(p)
 }
}
export function initialise(p,role){
 p.role=role
 p.slots=Array(slotValues(p).length).fill(null)
 if(role==='Explorer'){p.archaeologists=1;p.snacks=[null,null,null]}
 if(role==='Mystic')p.ritual={cards:0,tiles:0}
 if(role==='Captain'){
   p.archaeologists=3
   p.specialist=false
   p.grey=null
 }else if(role==='Professor'){
   p.suitcase={compass:0,tablet:0}
   p.refilled=false
 }else if(role==='Falconer')p.eagle=1 // Flight at the start of round I.
}
// The grey figure is the last available figure to leave the tent.
export function deploy(p,where){
 if(p.role==='Captain'&&!p.grey&&p.archaeologists===1)p.grey=where
 p.archaeologists--
}
export function moveFigure(p,from,to=null){
 if(p.grey===from)p.grey=to
}
export function exileCard(g,p,c,api){
 if(c.type==='fear'){if(p.ritual)p.ritual.cards++;else g.fear++;return}
 g.exile.push(c.id)
 onExile(g,p,c.id,api)
 if(c.id===hiddenFear){
   api.fear(g,p)
   api.change(g,'compass')
   api.log(g,'Hidden Fear exiled · gained Fear and 1 compass')
 }
}
export function starterActions(g,p,api,add,interrupt,begin){
 for(const c of p.hand){
   const d=leaderCards[c.id]
   if(!d)continue
   const play=(key,label,apply,free=true)=>add('leader:'+key+':'+c.id,d.name+' · '+label,()=>{
     if(!free)begin(g)
     p.play.push(api.take(p.hand,c.id))
     apply()
   },c.id,free)
   const gain=k=>play(k,'Gain 1 '+k,()=>api.change(g,k))
   const main=!g.main&&!g.pending
   if(main&&p.ritual&&pileSize(p)>=2){
     add('leader:ritual:'+c.id,'Exile '+d.name+' to perform a ritual · main action',()=>{
       begin(g)
       exileCard(g,p,api.take(p.hand,c.id),api)
       interrupt(g,'ritual')
     },c.id)
   }
   if(p.machine){mechanicCard(g,p,api,d,c,play,gain,interrupt,begin,add);continue}
   if(p.press){journalistCard(g,p,api,d,play,gain,interrupt);continue}
   switch(d.name){
   case 'Hike':case 'Cartography':{
     const hike=d.name==='Hike'
     gain(hike?'compass':'coin')
     if(main&&availableSnacks(p,g.round).length)play('snack',hike?'Spend a snack to activate a camp':'Spend a snack for a tablet and a face-up idol effect',
       ()=>interrupt(g,hike?'snackHike':'snackMap'),false)
     break
   }
   case 'Scouting':case 'Blindsight':{
     const scout=d.name==='Scouting'
     play('prepare',scout?'Gain 1 compass and choose from two sites on discovery this turn':'Gain 1 compass and optionally replace an idol effect with exile this turn',()=>{
       api.change(g,'compass')
       p[scout?'scouting':'blindsight']=true
     })
     break
   }
   case 'Divine Guidance':case 'Meditation':
     gain(d.name==='Meditation'?'coin':'compass')
     play('exile','Exile a card',()=>interrupt(g,'exile'))
     break
   case 'Worldly Goods':
     gain('coin')
     if(p.deck.length)play('draw','Draw a card',()=>interrupt(g,'draw'))
     break
   case 'Funding':gain('coin');break
   case 'Resourcefulness':{
     const n=p.play.filter(x=>x.type==='item').length
     gain('coin')
     if(n)gain('compass')
     if(n>=3&&p.won.some(w=>w.used))play('restore','Restore a spent guardian boon',()=>interrupt(g,'restoreBoon'))
     break
   }
   case 'Research Notes':
     gain('compass')
     if(!g.main&&!g.pending&&p.coin>=2)play('jewel','Main action · pay 2 coins for 1 jewel',()=>{
       api.change(g,'coin',-2);api.change(g,'jewel')
     },false)
     break
   case 'Connections':
     play('connections','Gain 1 coin and optionally exile the leftmost item',()=>{
       api.change(g,'coin')
       if(g.market.slice(g.staff).some(Boolean))interrupt(g,'connections')
     })
     break
   case 'Linguistics':{
     const n=p.play.filter(x=>x.type==='artefact').length
     gain('coin')
     if(n)play('pack','Pack 1 compass',()=>pack(g,p,'compass'))
     if(n>=2)play('both','Pack 1 compass and 1 tablet',()=>{pack(g,p,'compass');pack(g,p,'tablet')})
     break
   }
   case 'Preservation':
     gain('compass')
     if(p.tablet||p.arrowhead)play('upgrade','Upgrade a resource',()=>interrupt(g,'upgrade'))
     break
   case 'Arnakology':
     play('swap','Gain 1 compass and optionally swap an archive artefact',()=>{
       api.change(g,'compass')
       if(p.archive.length&&g.market.slice(0,g.staff).some(Boolean))interrupt(g,'archiveSwap')
     })
     break
   case 'Piloting':
     gain('compass')
     if(p.coin)play('planes','Pay 1 coin for 2 planes this turn',()=>{
       api.change(g,'coin',-1);p.travelPool.push('plane','plane')
     })
     break
   case 'Transmission':
     for(const k of ['coin','compass','tablet'].slice(0,placed(p)))gain(k)
     break
   case 'Falconry':
     gain('compass')
     play('fly',p.eagle<4?'Advance the eagle':'Eagle already at the end · no advance',()=>fly(p))
     break
   case 'Tracking':
     play('track','Gain 1 compass and choose from two guardians on discovery this turn',()=>{
       api.change(g,'compass');p.tracking=true
     })
     break
   case 'Animal Bond':
     gain('coin')
     if(p.won.length)play('exile','Exile a card',()=>interrupt(g,'exile'))
     if(p.won.length>=3)play('bond','Gain 1 coin and advance the eagle',()=>{
       api.change(g,'coin');fly(p)
     })
     break
   }
 }
}
export function eagleActions(g,p,api,add,begin,activate){
 if(!p.eagle)return
 const reward=(n,text,apply,image,site='')=>add('eagle:'+n+site,'Return eagle · '+text,()=>{
   p.eagle=0
   if(n>=3)begin(g)
   apply()
 },image,n<3)
 reward(1,'Gain 1 coin',()=>api.change(g,'coin'),'coin')
 if(p.eagle>=2)reward(2,'Gain 1 tablet and 1 plane this turn',()=>{
   api.change(g,'tablet');p.travelPool.push('plane')
 },'tablet')
 if(g.main||g.pending)return
 g.sites.forEach((s,i)=>{
   if(!s.tile||p.eagle<s.level+2)return
   reward(s.level+2,'Activate site '+(i+1)+' · '+api.describe(api.sites[s.tile]),()=>{
     g.lastSite=i;activate(g,api,s)
   },s.tile,':'+i)
 })
}
