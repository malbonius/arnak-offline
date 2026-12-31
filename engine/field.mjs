import {snackCost,snackLabel,availableSnacks,marked,location,leave,whispers,slotValues,fearSlot,canInvoke,exileTile} from './paths.mjs'
import {capacity,leaderCards,exileCard,blue,blueBenefit,roleArt,fly,deploy,income,recoverDelivery,delivery,canDeliver} from './leaders.mjs'
import {travelOptions,transport} from './travel.mjs'
import {trackFor} from './temples.mjs'
import {allCards as catalogue} from './catalogue.mjs'
import {refill,shiftStaff,receiveItem} from './market.mjs'
import {cardActions,effectChoices,runEffects,migrate,interrupt} from './effects.mjs'
// Image IDs stay stable when decks are shuffled.
import {setup,idolNames,playerLabel} from './setup.mjs'
export const sites={
 'el-site1-0':'fear coin tablet arrowhead','el-site1-1':'fear draw jewel','el-site1-2':'arrowhead upgrade',
 'el-site1-3':'compass compass tablet','el-site1-4':'tablet tablet upgrade',
 'el-site2-0':'fear compass arrowhead jewel','el-site2-1':'coin tablet tablet lantern','el-site2-2':'coin arrowhead upgrade draw',
 'site1-0':'draw coin tablet','site1-1':'tablet arrowhead','site1-2':'fear tablet jewel',
 'site1-3':'choice','site1-4':'coin arrowhead','site1-5':'fear compass jewel',
 'site1-6':'jewel','site1-7':'draw arrowhead','site1-8':'compass arrowhead','site1-9':'coin tablet tablet',
 'site2-0':'arrowhead jewel','site2-1':'tablet tablet jewel','site2-2':'coin compass tablet arrowhead',
 'site2-3':'draw tablet jewel','site2-4':'fear tablet tablet arrowhead arrowhead','site2-5':'compass compass jewel'
}
const campRewards=['coin coin','compass compass','tablet tablet','arrowhead','discard']
export const guardians=[
 ['discard compass arrowhead','draw'],['tablet tablet tablet','plane'],['boot jewel','plane'],
 ['compass compass arrowhead','ship'],['boot boot compass','exile'],['plane arrowhead','exile'],
 ['discard coin arrowhead','exile'],['coin coin arrowhead','car'],['boot tablet arrowhead','exile'],
 ['car arrowhead','ship'],['ship arrowhead','car'],['boot coin arrowhead','car'],
 ['plane arrowhead','exile'],['coin coin coin coin','upgrade'],['compass coin arrowhead','ship']
].map(([cost,boon])=>({cost,boon}))
const extraGuardians=[
 ['ship arrowhead','discard for 2 tablets'],['car tablet tablet','discard for an arrowhead'],
 ['plane coin compass','boot for 2 planes'],['coin jewel','upgrade'],['compass tablet arrowhead','coin and boot']
].map(([cost,boon])=>({cost,boon}))
export const guardian=id=>id.startsWith('el-')?extraGuardians[Number(id.at(-1))]:guardians[Number(id.slice(8))]
const itemTravel={
 '0-6':'car','0-8':'ship','0-10':'car','0-11':'car','0-12':'plane plane','0-14':'car','0-15':'car car',
 '0-16':'car','0-17':'ship','0-18':'plane','0-22':'ship','0-23':'ship ship',
 '1-0':'ship ship','1-2':'car','1-9':'car car','1-10':'ship','1-11':'car car','1-12':'ship',
 '1-13':'car','1-14':'ship ship','1-15':'ship',
 '2-2':'car car','2-3':'car ship','2-4':'car','2-6':'car ship','2-9':'ship ship','2-13':'ship',
 '2-16':'ship','2-18':'car','2-19':'ship','2-20':'car','2-22':'ship',
 '3-2':'ship','3-4':'ship','3-8':'car car','3-15':'ship ship','3-19':'plane','3-23':'car','4-0':'car','4-1':'ship'
}
export const artId=(p,c)=>catalogue[c.id]||leaderCards[c.id]?c.id:c.type==='fear'?'fear':p.colour.toLowerCase()+c.id.split('-')[1]
export const travel=c=>leaderCards[c.id]?.travel||catalogue[c.id]?.icons||baseTravel(c)
const baseTravel=c=>c.type==='artefact'?(c.id==='artefact-1-8'?'plane plane':'plane'):c.type==='item'?itemTravel[c.id.slice(5)]:c.type==='fear'?'boot':Number(c.id.split('-')[1])%2?'ship':'car'
export const cardName=c=>(leaderCards[c.id]?.name||catalogue[c.id]?.name||({funding:'Funding',exploration:'Exploration',fear:'Fear'})[c.type])+' · '+travel(c)
export const roman=['','I','II','III','IV','V']
export function describe(text){
 if(text==='choice')return '2 compasses or a free item'
 if(text==='discard')return 'Discard a card for a jewel (optional)'
 const words=text.split(' ')
 return [...new Set(words)].map(w=>{
   const n=words.filter(x=>x===w).length
   if(n>1)return n+' '+w+(w==='compass'?'es':'s')
   return ({upgrade:'upgrade a resource',lantern:'activate a camp',net:'optional top placement this round',little:'optional item exile',fear:'Fear',discard:'discard a card',draw:'optional draw'})[w]||w
 }).join(' + ')
}
export function start(n,seed,order,board='bird',options={}){
 const g=setup(n,seed,order,undefined,board,options)
 Object.assign(g,{version:8,main:false,passed:[],first:0,pending:null,exile:[],serial:0,log:[],done:false})
 for(const p of g.players)Object.assign(p,{tablet:0,arrowhead:0,jewel:0,play:[],idols:0,slots:p.slots||[],won:[],fearTiles:0})
 for(const p of g.players)whispers(g,p)
 for(const c of g.camps)c.workers=[null,null]
 for(const s of g.sites)Object.assign(s,{worker:null,tile:null,guardian:null})
 return migrate(g)
}
const check=(v,msg='That action is unavailable')=>{if(!v)throw Error(msg)}
export const active=g=>g.players[g.active]
const log=(g,t)=>g.log.push(roman[g.round]+' · '+playerLabel(active(g))+' · '+t)
const change=(g,key,n=1)=>{
 const p=active(g)
 check(p[key]+n>=0)
 p[key]+=n
 g.supply[key]-=n
}
function take(list,id){
 const i=list.findIndex(c=>c.id===id)
 check(i>=0)
 return list.splice(i,1)[0]
}
function fear(g,p){
 if(g.fear){g.fear--;p.play.push({type:'fear',id:'fear-'+(++g.serial)})}
 else p.fearTiles++
}
function draw(p){if(p.deck.length)p.hand.push(p.deck.shift())}
function complete(g,i,discover){
 if(discover){
   const s=g.sites[i]
   if(active(g).tracking&&g.guardians.length>=2){
     g.pending={kind:'effect',op:'trackOffer',i,title:'Tracking · draw two guardians?'}
     return
   }
   s.guardian=g.guardians.shift()
   const {cost,boon}=guardian(s.guardian)
   log(g,'Guardian at site '+(i+1)+' · '+describe(cost)+' · Boon — '+boon)
 }
 g.pending=null
}
function reward(g,i,discover){
 const s=g.sites[i]
 if(discover){
   const deck=g.siteDecks[s.level-1]
   if(active(g).scouting&&deck.length>=2){
     g.pending={kind:'effect',op:'scoutOffer',i,title:'Scouting · reveal two sites?'}
     return
   }
   delete active(g).scouting
   s.tile=deck.shift()
 }
 const text=sites[s.tile]
 log(g,'Site '+(i+1)+' · '+describe(text))
 if(s.tile.startsWith('el-')){
   // Finish the reward (including camp choices) before revealing the guardian.
   g.effects.unshift(...text.split(' ').map(op=>({op})),{op:'siteEnd',i,discover})
   return
 }
 for(const w of text.split(' ')){
   if(w==='fear')fear(g,active(g))
   else if(w==='draw'||w==='choice')g.pending={kind:w,i,discover}
   else change(g,w)
 }
 if(!g.pending)complete(g,i,discover)
}
function uncover(g,i){
 const s=g.sites[i],p=active(g)
 p.idols+=s.level
 const face=Number(s.face.slice(-1))
 s.face=null
 s.hidden=[]
 log(g,'Collected '+s.level+' idol'+(s.level===2?'s':'')+' · '+idolNames[face])
 if(p.blindsight){
   delete p.blindsight
   g.pending={kind:'effect',op:'blindsight',face,i,title:'Blindsight · choose the idol effect'}
   return
 }
 resolveIdol(g,i,face)
}
function resolveIdol(g,i,face){
 const p=active(g)
 if(face===3||face===4){
   g.pending={kind:face===3?'exile':'upgrade',i,discover:true}
   return
 }
 if(face===5&&p.assistants.some(a=>a.used)){
   g.pending={kind:'idolRefresh',i,discover:true}
   return
 }
 if(face===6){fear(g,p);change(g,'arrowhead')}
 else if(face===5)log(g,'No exhausted assistant to refresh')
 else change(g,['coin','compass','tablet'][face])
 reward(g,i,true)
}
function recycle(p,seed){
 let state=seed>>>0
 for(let i=p.play.length-1;i>0;i--){
   state=(Math.imul(state,1664525)+1013904223)>>>0
   const j=Math.floor((state/4294967296)*(i+1))
   ;[p.play[i],p.play[j]]=[p.play[j],p.play[i]]
 }
 p.deck.push(...p.play.splice(0))
 while(p.deck.length&&p.hand.length<5)draw(p)
}
function cleanup(g){
 const n=g.players.length
 while(g.active<n&&!active(g).hand.some(c=>c.id!==delivery))g.active++
 if(g.active<n){g.pending={kind:'keep'};return}
 g.pending=null
 g.players.forEach((p,i)=>recycle(p,g.seed+Math.imul(g.round*4+i,0x9e3779b9)))
 shiftStaff(g)
 g.round++
 for(const p of g.players){
   whispers(g,p)
   if(p.role==='Falconer')fly(p)
   const k=income(p,g.round)
   if(!k)continue
   const dest=p.suitcase||p
   dest[k]++
   g.log.push(roman[g.round]+' · '+playerLabel(p)+' · Income · 1 '+k+(p.suitcase?' in suitcase':''))
 }

 g.first=(g.first+1)%n
 g.active=g.first
 g.passed=[]
 log(g,'Starts the new round')
}
function advance(g,pass){
 const n=g.players.length
 active(g).travelPool=[]
 delete active(g).tracking
 delete active(g).scouting
 delete active(g).blindsight
 if(pass||g.forcePass)g.passed.push(g.active)
 g.forcePass=false
 g.main=false
 if(g.passed.length<n){
   do{g.active=(g.active+1)%n}while(g.passed.includes(g.active))
   return
 }
 const needs=guardianReturns(g)
 g.returns=needs.map((n,i)=>({cards:0,tiles:0,blocked:g.players[i].mask?n:0}))
 for(const s of g.sites)s.worker=null
 for(const c of g.camps)c.workers=[null,null]
 for(const [i,p] of g.players.entries()){
   p.archaeologists=capacity(p)
   if(p.snacks)p.snacks.fill(null)
   if(p.role==='Captain'){p.specialist=false;p.grey=null}
   if(p.mask&&needs[i]){
     needs[i]=0
     g.log.push(roman[g.round]+' · '+playerLabel(p)+' · War Mask prevented guardian Fear')
   }
 }
 settleReturns(g,needs)
}
// A guardian at camp applies to every returning archaeologist there.
export function guardianReturns(g){
 const needs=g.players.map(()=>0)
 for(const s of g.sites)if(s.guardian&&s.worker!==null)needs[s.worker]++
 for(const c of g.camps)if(c.guardian)for(const i of c.workers)if(i!==null)needs[i]++
 return needs
}
function takeReturnFear(g,needs,i){
 const p=g.players[i],card=g.fear>0
 fear(g,p)
 needs[i]--
 g.returns[i][card?'cards':'tiles']++
 g.log.push(roman[g.round]+' · '+playerLabel(p)+' · Gained a Fear '+(card?'card':'tile')+' on return')
}
function settleReturns(g,needs){
 // Returns are simultaneous. Ask only if different allocations change who gets a tile.
 if(g.fear>0&&g.fear<needs.reduce((a,b)=>a+b,0)&&needs.filter(Boolean).length>1){
   g.pending={kind:'returnFear',needs,title:'Allocate remaining Fear cards'}
   return
 }
 g.pending=null
 for(const i of needs.keys())while(needs[i])takeReturnFear(g,needs,i)
 for(const p of g.players){
   delete p.net
   delete p.riders
   p.mask=false
   p.flight=false
   if(g.round<5)p.assistants.forEach(a=>a.used=false)
 }
 if(g.round===5){g.done=true;return}
 for(const p of g.players)if(p.role==='Baroness')recoverDelivery(g,p)
 g.active=0
 cleanup(g)
}
export function target(g,type,i,slot=0){
 const p=active(g),s=g.sites[i],c=g.camps[i]
 let cost,label,reason='',note='',image
 if(type==='camp'){
   check(c&&(slot===0||slot===1))
   label=c.name+' · '+(slot?'Double boot':'Single boot')
   cost=slot?'boot boot':'boot'
   note=describe(campRewards[i])
   if(slot&&c.blocked)reason='Blocked for this game'
   else if(c.workers[slot]!==null)reason='Occupied by '+playerLabel(g.players[c.workers[slot]])
 }else if(type==='campGuard'){
   check(c?.guardian)
   const guard=guardian(c.guardian)
   cost=guard.cost
   label='Overcome · '+c.name
   note='Boon · '+guard.boon+' · 5 points'
   image=c.guardian
   if(!c.workers.includes(g.active))reason='Your archaeologist must be here'
 }else if(type==='guard'){
   check(s?.guardian)
   const guard=guardian(s.guardian)
   cost=guard.cost
   label='Overcome · Site '+(i+1)
   note='Boon · '+guard.boon+' · 5 points'
   image=s.guardian
   if(s.worker!==g.active)reason='Your archaeologist must be here'
 }else{
   check(type==='site'&&s)
   const route=trackFor(g).travel[i]
   cost=[...Array(s.tile?0:s.level*3).fill('compass'),route].join(' ')
   label=(s.tile?'Dig':'Discover')+' · '+roman[s.level]+' · Site '+(i+1)
   note=s.tile?describe(sites[s.tile]):!s.face?'Resolve the idol before revealing the site':idolNames[Number(s.face.slice(-1))]+' idol'+(s.level===2?' + hidden idol':'')
   image=s.tile||s.face
   if(s.worker!==null)reason='Occupied by '+playerLabel(g.players[s.worker])
 }
 if(!reason&&(type==='camp'||type==='site')){
   if(marked(p,type,i))reason='Already marked by your snack'
   else if(!p.archaeologists){
     if(!p.snacks)reason='No archaeologist available'
     else if(location(g)===type+':'+i)reason='Your archaeologist is already here'
     else if(!availableSnacks(p,g.round).length)reason='No affordable snack for reuse'
     else note+=' · Spend a snack to move here'
   }
 }
 if(g.done||g.main||g.pending)reason='No main action available'
 return {type,i,slot,cost,label,note,reason,image}
}
// Enumerate distinct payments. Spare icons expire on passing or ending the turn.
function reservedCards(g){
 return Number(g.pending?.op==='mustDiscard')+g.effects.filter(e=>e.op==='resume'&&e.value.op==='mustDiscard').length
}
export function payments(g,t){
 if(t.reason)return []
 const p=active(g)
 if(p.snacks&&['camp','site'].includes(t.type)){
   if(marked(p,t.type,t.i))return []
   if(!p.archaeologists){
     if(location(g)===t.type+':'+t.i)return []
     return availableSnacks(p,g.round).flatMap(snack=>{
       const cost=[t.cost,snackCost[snack]].filter(Boolean).join(' ')
       return travelPayments(g,{...t,cost}).map(pay=>({...pay,snack,label:snackLabel[snack]+' · '+pay.label}))
     })
   }
 }
 return travelPayments(g,t)
}
function travelPayments(g,t){
 const p=active(g),cost=t.cost.split(' '),route=cost.filter(x=>transport.includes(x))
 const fixed=cost.filter(x=>x in g.supply)
 if(fixed.some(k=>fixed.filter(x=>x===k).length>p[k]))return []
 const sources=p.hand.map(c=>({id:c.id,label:cardName(c),icons:travel(c).split(' ')}))
 for(const w of p.won){
   const {boon}=guardian(w.id)
   if(!w.used&&transport.includes(boon))sources.push({id:w.id,label:'Boon · '+boon,icons:[boon]})
 }
 p.travelPool.forEach((icon,i)=>sources.push({id:'pool'+i,label:'Travel · '+icon,icons:[icon]}))
 if(p.flight)for(const source of sources)source.icons.fill('plane')
 const coins=p.coin-fixed.filter(k=>k==='coin').length
 for(let j=0;j<Math.min(route.length,Math.floor(coins/2));j++)sources.push({id:'pilot'+j,label:'Pilot · 2 coins',icons:['plane']})
 const reserve=reservedCards(g)
 const options=travelOptions(sources,route,fixed,describe(t.cost)).filter(o=>
   !reserve||p.hand.filter(c=>!o.ids.includes(c.id)).length>=reserve)
 return cost.includes('discard')?p.hand.flatMap(c=>options.map(o=>({...o,discard:c.id,label:'Discard '+cardName(c)}))):options
}
function payCost(g,pay){
 const p=active(g)
 for(const k of pay.fixed)change(g,k,-1)
 for(const id of pay.ids){
   if(id.startsWith('pilot'))change(g,'coin',-2)
   else if(id.startsWith('pool'))p.travelPool[Number(id.slice(4))]=null
   else if(/^(el-)?guardian/.test(id))p.won.find(w=>w.id===id).used=true
   else p.play.push(take(p.hand,id))
 }
 p.travelPool=p.travelPool.filter(Boolean)
 if(pay.spare)p.travelPool.push(...pay.spare)
 if(pay.discard)p.play.push(take(p.hand,pay.discard))
}
function commit(g,t,pay){
 const p=active(g),s=t.type==='campGuard'?g.camps[t.i]:g.sites[t.i]
 payCost(g,pay)
 if(!g.main)g.lastMain=g.log.length
 g.main=true
 g.lastSite=t.type.startsWith("camp")?null:t.i
 log(g,t.label+' · '+describe(t.cost)+(pay.label===describe(t.cost)?'':' · '+pay.label))
 if(t.type==='guard'||t.type==='campGuard'){
   p.won.push({id:s.guardian,used:false})
   s.guardian=null
   return
 }
 if(pay.snack!==undefined)leave(g,p,pay.snack)
 deploy(p,t.type==='camp'?'camp:'+t.i+':'+t.slot:'site:'+t.i)
 if(t.type==='camp'){
   g.camps[t.i].workers[t.slot]=g.active
   if(t.i===4)g.pending={kind:'discard'}
   else for(const k of campRewards[t.i].split(' '))change(g,k)
 }else{
   s.worker=g.active
   if(!s.tile)uncover(g,t.i)
   else reward(g,t.i,false)
 }
}
export function targets(g){
 return [...g.camps.flatMap((c,i)=>[target(g,'camp',i),target(g,'camp',i,1),...(c.guardian?[target(g,'campGuard',i)]:[])]),
 ...g.sites.flatMap((s,i)=>[target(g,'site',i),...(s.guardian?[target(g,'guard',i)]:[])])]
}
// The same choices drive the interface and validate replayed commands.
function choices(g){
 const p=active(g),q=g.pending,list=[]
 const add=(id,label,run,image=null,free=false,goldFace=false,trip)=>list.push({id,label,run,image,free,goldFace,...(trip?{trip}:{})})
 if(g.done)return list
 if(q?.kind==='returnFear'){
   q.needs.forEach((n,i)=>{
     if(n)add('returnFear:'+i,playerLabel(g.players[i])+' · '+n+' Fear still due',()=>{
       takeReturnFear(g,q.needs,i)
       settleReturns(g,q.needs)
     })
   })
   return list
 }
 if(q?.kind==='keep'){
   if(p.role!=='Baroness'||p.hand.length<=5)add('keep','Keep remaining cards',()=>{g.active++;cleanup(g)})
   for(const c of p.hand)if(c.id!==delivery)add('drop:'+c.id,'Discard '+cardName(c),()=>{p.play.push(take(p.hand,c.id));cleanup(g)},artId(p,c))
   add('dropAll',canDeliver(p)?'Keep Special Delivery only':'Discard all remaining cards',()=>{
     const held=p.hand.splice(0)
     for(const c of held)(c.id===delivery?p.hand:p.play).push(c)
     cleanup(g)
   })
   return list
 }
 function finish(){
   g.pending=null
   if(q.kind==='upgrade'||q.kind==='exile'||q.kind==='idolRefresh')reward(g,q.i,true)
   else if(q.kind!=='discard')complete(g,q.i,q.discover)
 }
 function exile(prefix,after,free){
   for(const zone of ['hand','play'])for(const c of p[zone]){
     add(prefix+c.id,'Exile '+cardName(c)+' · '+(zone==='play'?'in play':'hand'),()=>{
       take(p[zone],c.id)
       exileCard(g,p,c,api)
       after()
     },artId(p,c),free)
   }
   if(p.fearTiles)add(prefix+'reserve','Exile a Fear tile',()=>{exileTile(p);after()},null,free)
 }
 function trades(prefix,after,free){
   for(const [a,b] of [['tablet','arrowhead'],['arrowhead','jewel']])if(p[a])
     add(prefix+a,'Trade '+a+' for '+b,()=>{change(g,a,-1);change(g,b);after()},b,free)
 }
 if(q?.kind==='effect'){
   effectChoices(g,api,add)
   if(['keepOne','putBack','aidPick','aidReturn','netTop'].includes(q.op))return list
 }else if(q){
   if(q.kind==='idolRefresh')for(const a of p.assistants)if(a.used)add('refresh:'+a.id,'Refresh assistant',()=>{a.used=false;finish()},a.id,false,a.gold)
   if(q.kind==='exile')exile('exile:',finish,false)
   if(q.kind==='upgrade')trades('trade:',finish,false)
   if(q.kind==='discard')for(const c of p.hand)add('discard:'+c.id,'Discard '+cardName(c)+' for 1 jewel',()=>{
     p.play.push(take(p.hand,c.id));change(g,'jewel');finish()
   },artId(p,c))
   if(q.kind==='draw'&&p.deck.length)add('draw','Draw one card',()=>{draw(p);finish()})
   if(q.kind==='choice'){
     add('compasses','Gain 2 compasses',()=>{change(g,'compass',2);finish()},'compass')
     g.market.forEach((id,i)=>{
       if(i>=g.staff&&catalogue[id]?.type==='item')add('item:'+id,'Take '+catalogue[id].name+(p.net||canDeliver(p)?' · choose placement':' · bottom of deck'),()=>{
         receiveItem(g,p,{type:'item',id})
         g.market[i]=null
         finish()
       },id)
     })
   }else add('skip','Skip optional effect',finish)
 }else if(g.main)add('end','End turn',()=>{
   refill(g)
   advance(g,false)
 })
 else add('pass','Pass for this round',()=>advance(g,true))
 cardActions(g,api,add)
 for(const c of p.hand)if(['funding','exploration'].includes(c.type)){
   const key=c.type==='funding'?'coin':'compass'
   add('play:'+c.id,cardName(c)+' · gain 1 '+key,()=>{p.play.push(take(p.hand,c.id));change(g,key)},artId(p,c),true)
 }
 if(p.idols)for(let next=0;next<slotValues(p).length;next++){
   if(p.slots[next])continue
   const risk=fearSlot(p,next)
   const slot=(id,label,fn,image,free=true)=>add('slot:'+(p.role?next+':':'')+id,'Slot '+(next+1)+(risk?' · gain Fear':'')+' · '+label,()=>{
     p.idols--;p.slots[next]=id
     if(risk)fear(g,p)
     fn()
   },image,free)
   if(p.coin)slot('jewel','Pay 1 coin for 1 jewel',()=>{change(g,'coin',-1);change(g,'jewel')},'jewel')
   slot('arrowhead','Gain 1 arrowhead',()=>change(g,'arrowhead'),'arrowhead')
   slot('tablet','Gain 2 tablets',()=>change(g,'tablet',2),'tablet')
   slot('pair','Gain 1 coin and 1 compass',()=>{change(g,'coin');change(g,'compass')},'pair-'+p.colour)
   if(p.deck.length)slot('draw','Draw one card',()=>draw(p),'back')
   if(!p.role)break
   if(next>=2){
     slot('blue',p.ritual?'Exile a card and gain 1 arrowhead':blueBenefit(p),()=>blue(p,g,api),roleArt(p))
     if(p.ritual&&!g.main&&!q&&canInvoke(p,risk))slot('ritual','Exile a card and perform a ritual · main action',()=>{
       g.main=true;g.lastMain=g.log.length-1;g.lastSite=null
       interrupt(g,'exile ritual')
     },roleArt(p),false)
   }
 }
 for(const w of p.won){
   if(w.used)continue
   const {boon}=guardian(w.id),prefix=w.id+':'
   const use=()=>{w.used=true}
   if(p.role==='Falconer')add(prefix+'fly',p.eagle<4?'Spend boon to advance the eagle':'Spend boon · eagle already at the end',()=>{
     use();fly(p)
   },w.id,true)
   if(boon==='exile')exile(prefix,use,true)
   if(boon==='upgrade'||p.riders)trades(prefix,use,true)
   if(boon==='coin and boot')add(prefix+'gain','Boon · Gain 1 coin and 1 boot',()=>{
     use();change(g,'coin');p.travelPool.push('boot')
   },w.id,true)
   if(boon.startsWith('discard for'))for(const c of p.hand)add(prefix+c.id,'Discard '+cardName(c)+' for '+boon.slice(12),()=>{
     use();p.play.push(take(p.hand,c.id))
     if(boon.includes('tablets'))change(g,'tablet',2)
     else change(g,'arrowhead')
   },artId(p,c),true)
   if(boon==='boot for 2 planes')payments(g,{cost:'boot'}).forEach((pay,j)=>
     add(prefix+j,'Pay 1 boot for 2 planes · '+pay.label,()=>{
       use();payCost(g,pay);p.travelPool.push('plane','plane')
     },p.hand.some(c=>c.id===pay.ids[0])?artId(p,p.hand.find(c=>c.id===pay.ids[0])):w.id,true))
   if(boon==='draw'&&p.deck.length)add(prefix+'draw','Boon · Draw one card',()=>{draw(p);use()},w.id,true)
 }
 // Allow free actions between draw and discard only if every outstanding
 // compulsory discard can still be paid (including a suspended choice).
 const due=reservedCards(g)
 if(due&&p.hand.length<=due)return list.filter(a=>{
   if(!a.free)return true
   return !p.hand.some(c=>a.id.endsWith(':'+c.id))
 })
 return list
}
export const actions=g=>choices(g).map(({run,...a})=>a)
export function step(previous,command){
 const g=migrate(structuredClone(previous))
 check(!g.done)
 if(typeof command==='string'){
   const a=choices(g).find(a=>a.id===command)
   check(a)
   if(!command.startsWith('returnFear:'))log(g,(/^(el-)?guardian/.test(command)&&!a.label.startsWith('Boon')?'Guardian boon · ':'')+a.label)
   a.run()
 }else{
   const {type,i,slot,payment}=command
   check(Number.isInteger(i)&&Number.isInteger(payment))
   const t=target(g,type,i,slot)
   const pay=payments(g,t)[payment]
   check(pay)
   commit(g,t,pay)
 }
 runEffects(g,api)
 return g
}

const api={idolNames,resolveIdol,reward,interrupt,active,guardian,complete,log,change,take,fear,draw,cardName,artId,sites,describe,targets,payments,commit,travel,pay:payCost}
