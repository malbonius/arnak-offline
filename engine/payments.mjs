// Travel sources and payments are shared by sites, guardians and research.
import {tpGuardians} from './twisted.mjs'
import {gateNames} from './tree.mjs'
import {snackCost,snackLabel,availableSnacks,marked,location} from './paths.mjs'
import {leaderCards} from './leaders.mjs'
import {travelOptions,transport} from './travel.mjs'
import {allCards as catalogue} from './catalogue.mjs'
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
const missingGuardians=[
 ['arrowhead arrowhead','draw'],['plane tablet tablet','compass'],['discard compass compass','boot for an arrowhead']
].map(([cost,boon])=>({cost,boon}))
export const guardian=id=>id.startsWith('tp-')?tpGuardians[Number(id.at(-1))]:id.startsWith('me-')?missingGuardians[Number(id.at(-1))]:id.startsWith('el-')?extraGuardians[Number(id.at(-1))]:guardians[Number(id.slice(8))]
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
export function describe(text){
 if(text==='wreck')return '1 coin and 2 compasses or gain an item'
 if(text.endsWith(' key'))return describe(text.slice(0,-4))+' + recover a slotted idol'
 if(text==='choice')return '2 compasses or a free item'
 if(text==='discard')return 'Discard a card for a jewel (optional)'
 const words=text.split(' ')
 return [...new Set(words)].map(w=>{
   const n=words.filter(x=>x===w).length
   if(gateNames[w])return gateNames[w]
   if(/^encounter[1-5]$/.test(w))return 'Encounter '+w.at(-1)
   if(n>1)return n+' '+w+(w==='compass'?'es':'s')
   return ({coconut:'copy a silver supply assistant',wine:'copy a gold supply assistant',helmet:'ignore site Fear this round',motorcycle:'extra compass at a car site',dinghy:'extra compass at a ship site',exile:'exile a card',upgrade:'upgrade a resource',lantern:'activate a camp',net:'optional top placement this round',little:'optional item exile',fear:'Fear',discard:'discard a card',draw:'optional draw'})[w]||w
 }).join(' + ')
}
// Enumerate distinct payments. Spare icons expire on passing or ending the turn.
export function reservedCards(g){
 return Number(g.pending?.op==='mustDiscard')+g.effects.filter(e=>e.op==='resume'&&e.value.op==='mustDiscard').length
}
export function payments(g,t){
 if(t.reason)return []
 const p=g.players[g.active]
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
 const p=g.players[g.active],cost=t.cost.split(' '),route=cost.filter(x=>transport.includes(x))
 const fixed=cost.filter(x=>x in g.supply)
 if(fixed.some(k=>fixed.filter(x=>x===k).length>p[k]))return []
 const sources=p.hand.map(c=>({id:c.id,label:cardName(c),icons:travel(c).split(' ')}))
 for(const w of p.won){
   const {boon}=guardian(w.id)
   const icons=boon.split(' ')
   if(!w.used&&icons.every(icon=>transport.includes(icon)))sources.push({id:w.id,identity:w.id,label:'Boon · '+describe(boon),icons})
 }
 p.travelPool.forEach((icon,i)=>sources.push({id:'pool'+i,label:'Travel · '+icon,icons:[icon]}))
 if(p.flight)for(const source of sources)source.icons.fill('plane')
 const coins=p.coin-fixed.filter(k=>k==='coin').length
 for(let j=0;j<Math.min(route.length,Math.floor(coins/(p.wing?1:2)));j++)sources.push({id:'pilot'+j,label:p.wing?'Pilot · 1 coin':'Pilot · 2 coins',icons:['plane']})
 const reserve=reservedCards(g)
 const options=travelOptions(sources,route,fixed,describe(t.cost)).filter(o=>
   !reserve||p.hand.filter(c=>!o.ids.includes(c.id)).length>=reserve)
 if(!cost.includes('discard'))return options
 if(p.hand.length<=reserve)return []
 return options.flatMap(o=>{
   const remaining=p.hand.filter(c=>!o.ids.includes(c.id))
   if(remaining.length<=reserve)return []
   return remaining.map(c=>({...o,discard:c.id,label:'Discard '+cardName(c)}))
 })
}
