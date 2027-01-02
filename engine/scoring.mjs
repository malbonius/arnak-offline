// Base game pp. 11, 17–18 and 23. Scores are derived, never written back to a save.
import {darkScore} from './spider.mjs'
import {slotValues} from './paths.mjs'
import {hiddenFear} from './leaders.mjs'
import {allCards as catalogue} from './catalogue.mjs'
import {researchBreakdown} from './research.mjs'

export const categories=[
 ['glass','Glass'],['book','Notebook'],['temple','Temple tiles'],
 ['idols','Idols'],['empty','Empty slots'],['guardians','Guardians'],
 ['items','Items'],['artefacts','Artefacts'],['fear','Fear cards'],['tiles','Fear tiles']
]
const sum=values=>values.reduce((total,x)=>total+x,0)
export function scoreExpedition(p){
 const empty=p.rival?[]:slotValues(p).filter((value,i)=>!p.slots[i])
 const slotted=p.rival?0:slotValues(p).length-empty.length
 const cards=[],fearZones={hand:0,play:0,deck:0}
 for(const zone of Object.keys(fearZones))for(const c of p[zone]){
   if(c.type==='fear')fearZones[zone]++
   if(catalogue[c.id]){
     const {id,name,type,points}=catalogue[c.id]
     cards.push({id,name,type,zone,points})
   }
 }
 const cardPoints=kind=>sum(cards.filter(c=>c.type===kind).map(c=>c.points))
 const points={
   ...researchBreakdown(p),
   idols:3*(p.idols+slotted),empty:sum(empty),guardians:5*p.won.length,
   items:cardPoints('item'),artefacts:cardPoints('artefact'),
   fear:0-sum(Object.values(fearZones)),tiles:0-2*p.fearTiles
 }
 if(p.rival){
   points.idols=p.idols*(2+p.rival.bonus)+p.rival.unique.length
   points.objectives=p.rival.points
 }
 if(p.role==='Captain')points.hidden=[...p.deck,...p.hand,...p.play].some(c=>c.id===hiddenFear)?-2:0
 const total=sum(Object.values(points))
 return {...(p.role?{role:p.role}:{}),...(p.name?{name:p.name}:{}),colour:p.colour,seat:p.seat,points,total,empty,slotted,cards,fearZones,
   arrival:p.templeScore||0,research:points.glass+points.book+(p.board==='owl'?points.lantern+points.temple:0)}
}
// A higher footprint is an earlier arrival. Only compare the tied expeditions.
// Never use seat order to break a tie or add temple tiles a second time.
const tea=row=>Number(row.cards.some(c=>c.id==='ss-item-4'))
function compare(a,b){
 return b.total-a.total||tea(b)-tea(a)||b.arrival-a.arrival||b.research-a.research
}
export function finalResults(g){
 if(!g.done||g.pending||g.round!==5)throw new Error('Finish round V before scoring.')
 const ranked=g.players.map((p,i)=>{
   const row=scoreExpedition(p)
   if(g.spider){
     const score=darkScore(g,i)
     if(p.rival){score.rate=0;score.penalty=0}
     row.spider=score
     row.points.dark=score.penalty
     row.points.altars=score.altars
     row.total+=score.altars+score.penalty
   }
   return row
 }).sort(compare)
 ranked.forEach((s,i)=>s.rank=i&&compare(s,ranked[i-1])===0?ranked[i-1].rank:i+1)
 const best=ranked[0],contenders=ranked.filter(s=>s.total===best.total)
 const winners=ranked.filter(s=>s.rank===1)
 const reason=contenders.length===1?'points':tea(best)?'tea':best.arrival?'arrival':
   contenders.some(s=>s.research!==best.research)?'research':'shared'
 return {ranked,winners,contenders,reason}
}
