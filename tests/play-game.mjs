import {darkScore} from '../engine/spider.mjs'
import {reviewStep,turnHistory} from '../turn-review.mjs'
import {occupants} from '../engine/paths.mjs'
import {bookLimit} from '../engine/temples.mjs'
import {income} from '../engine/leaders.mjs'
import {colours} from '../engine/setup.mjs'
import {validate,exportSave,readSave} from '../saves.mjs'
import assert from 'node:assert/strict'
import {start,step,actions,targets,payments} from '../engine/field.mjs'
import {finalResults} from '../engine/scoring.mjs'
// Independent score values read from the six boards, in movement order.
const printed={
 owl:[[0,1,2,3,4,8,11,16,20,25],[0,0,1,1,2,7,9,12,16,18]],
 tree:[[0,1,3,6,9,12,15,19],[0,0,1,3,5,6,10,13]],
 waterfall:[[0,1,3,3,5,8,10,13],[0,0,3,5,7,9,11,14,18]],
 bird:[[0,1,2,4,6,9,12,16],[0,0,1,2,4,6,8,12]],
 snake:[[0,1,2,3,4,5,10,15],[0,0,3,4,5,8,12,15]],
 monkey:[[0,1,3,4,5,8,9,15],[0,0,0,1,2,4,7,9,16]],
 lizard:[[0,1,2,3,4,8,12,20],[0,0,1,3,3,7,10,13]]
}
const restored=new Set()
function orderAfter(g,command,h){
 const n=g.players.length
 assert.equal(h.first,(h.round-1)%n)
 if(h.round!==g.round){
   assert.equal(h.round,g.round+1)
   assert.equal(h.active,h.pending?.kind==='widget'?h.players.findIndex(p=>p.machine):h.first)
   assert.deepEqual(h.passed,[])
 }else if(!h.done&&!['keep','returnFear'].includes(h.pending?.kind)){
   let expected=command?.startsWith?.('fitWidget:')&&g.pending.pair!==3?g.first:g.active
   if(command==='pass'||command==='end'){
     do{expected=(expected+1)%n}while(h.passed.includes(expected))
   }
   assert.equal(h.active,expected)
 }
}
function checkRankings(rows){
 const best=Math.max(...rows.map(s=>s.total))
 const top=rows.filter(s=>s.total===best)
 const tea=top.find(s=>s.cards.some(c=>c.name==='Fancy Tea Set'))
 if(tea)return [tea.seat]
 const arrival=Math.max(...top.map(s=>s.arrival))
 const metric=s=>arrival?s.arrival:s.points.glass+s.points.book+(s.points.lantern===undefined?0:s.points.lantern+s.points.temple)
 const tie=Math.max(...top.map(metric))
 return top.filter(s=>metric(s)===tie).map(s=>s.seat).sort()
}
import {allCards as catalogue} from '../engine/catalogue.mjs'
import {partsFor} from '../engine/modules.mjs'
function verify(g){
 validate({n:g.players.length,s:g.seed,i:g.active,order:g.players.map(p=>p.colour),view:"Board",game:g})
 const parts=partsFor(g.options)
 const total=(key,base,el,me,tp=0)=>base+(parts[key]&1?el:0)+(parts[key]&2?me:0)+(parts[key]&4?tp:0)
 const cardCount=total('items',40,18,21)+total('artefacts',35,12,13)+(parts.items&8?20:0)+(parts.items&16?2:0)+(parts.artefacts&8?30:0)+(parts.artefacts&16?2:0)
 for(const [key,total] of Object.entries({coin:27,compass:27,tablet:16,arrowhead:12,jewel:9})){
   const held=g.players.reduce((sum,p)=>sum+p[key]-(key==='tablet'?p.dark||0:0)+(key==='coin'?p.mine?.length||0:key==='tablet'?p.rubbing||0:0)+(p.suitcase?.[key]||0)+
     [2,3,4,5].filter(r=>r>g.round&&income(p,r)===key).length,0)
      const reserved=g.players.reduce((sum,p)=>sum+(key==='arrowhead'?p.bookArrows||0:key==='jewel'?p.glassJewels||0:key==='tablet'?p.bookTablets||0:0),0)+
     g.effects.filter(q=>q.op==='collectMarker'&&q.key===key).reduce((sum,q)=>sum+q.amount,0)
   assert.equal(g.supply[key]+held+reserved,total)
 }
 const owners=g.players.flatMap(p=>p.hand.concat(p.play,p.deck))
 const all=[...(g.spider?.altars.map(a=>a.id)||[]),g.monkeyArtefact,...g.players.flatMap(p=>p.archive||[]),...g.items,...g.artefacts,...g.market,...g.exile,...owners.map(c=>c.id),...(g.pending?.drawn||[]).map(c=>c.id)]
 const ids=all.filter(x=>catalogue[x])
 assert.equal(ids.length,cardCount)
 assert.equal(new Set(ids).size,cardCount)
 assert.equal(g.fear+g.players.reduce((s,p)=>s+(p.ritual?.cards||0),0)+owners.concat(g.pending?.drawn||[]).filter(c=>c.type==='fear').length,19)
 assert.equal(Number(!!g.lizard?.guardian)+(g.spider?.eruptions.filter(e=>e.guardian).length||0)+(g.lizard?.eruptions.filter(e=>e.guardian).length||0)+g.guardians.length+g.players.flatMap(p=>p.won).length+[...g.camps,...g.sites].filter(s=>s.guardian).length,total('guardians',15,5,3,4))
 const people=[...g.rescue,...g.assistants.flat(),...g.players.flatMap(p=>p.assistants.filter(a=>a.id!=='me-rusty').map(a=>a.id))]
 assert.equal(people.length,total('assistants',12,3,4,8))
 assert.equal(new Set(people).size,total('assistants',12,3,4,8))
 assert.ok(g.players.every(p=>p.book<=bookLimit(p)&&p.idols>=0))
 assert.equal(g.sites.reduce((n,s)=>n+(s.face?1+s.hidden.length:0),0)+g.players.reduce((n,p)=>n+p.idols+p.slots.filter(Boolean).length+(p.offered||0)+(p.sacrificed||0),0),g.owl?20+(g.players.length===4?3:2)-g.temple[4].count+g.owl.passages.slice(4).filter(x=>x!==null).length:16+(g.spider?.eruptions.length||0)+(g.lizard?.eruptions.length||0)+(g.tree?2*g.players.length-g.tree[3].hidden.length-g.tree[5].hidden.length:0))
 assert.equal(g.players.flatMap(p=>p.templeTiles).length+g.temple.reduce((n,t)=>n+(t.points?t.count:0),0),g.owl?[21,22,24][g.players.length-2]-g.owl.passages.slice(0,4).filter(x=>x===null).length:6*g.players.length)
 for(const [i,p] of g.players.entries()){
   assert.equal(p.archaeologists+Number(!!p.specialist)+g.camps.flatMap(c=>c.workers).filter(w=>w===i).length+g.sites.flatMap(occupants).filter(w=>w===i).length,p.role==='Captain'?3:p.role==='Explorer'?1:2)
   assert.ok(['coin','compass','jewel','tablet','arrowhead'].every(k=>p[k]>=0))
 }
}
// Reusable seeded playthrough. The same independent inventory and score checks
// apply to historic deals and the combined expansion review.
export async function playGame({n,seed,board,options,variant,series,interrupts=false}){
 const order=Array.from({length:n},(_,i)=>colours[(i+seed+variant)%4])
 let x=seed+1234,g=start(n,seed,order,board,options)
 if(series==='combined'){
   for(const [i,p] of g.players.entries())p.name='Player '+(i+1)+' · '+p.colour
   assert.deepEqual(g.players.map(p=>p.role??null),options.leaders)
   assert.equal(g.options.track,options.track)
   assert.equal(!!g.encounters,options.encounters)
   assert.equal(g.rescue.length,options.track==='snake'?n:0)
   verify(g)
 }
 assert.equal(g.active,g.pending?.kind==='widget'?options.leaders.indexOf('Mechanic'):0)
 assert.deepEqual(g.players.map(p=>p.colour),order)
 const next=()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296)
 const pick=list=>list[Math.floor(next()*list.length)]
 const history=turnHistory()
 for(let i=0;i<200*n&&!g.done;i++){
   const opts=actions(g)
   const free=opts.filter(a=>a.free)
   let command
   if(g.pending){
     const decisions=opts.filter(a=>!a.free)
     command=pick(interrupts&&free.length&&next()<.23?free:decisions).id
   }else if(free.length&&next()<.55)command=pick(free).id
   else if(g.main)command='end'
   else{
     const moves=targets(g).filter(t=>payments(g,t).length)
     const main=opts.filter(a=>!a.free&&a.id!=='pass')
     if(main.length&&(!moves.length||next()<.68))command=pick(main).id
     else if(moves.length){
       const t=pick(moves)
       command={...t,payment:Math.floor(next()*payments(g,t).length)}
     }else if(free.length)command=pick(free).id
     else command='pass'
   }
   const before=g
   g=step(g,command,{staged:series==='combined'})
   if(series==='combined'){
     const review=reviewStep(before,g,command)
     history.record(before,review)
     if(command==='end'||command==='pass'||g.active!==before.active||g.round!==before.round||
        g.done||g.players[before.active].deck.length<before.players[before.active].deck.length&&before.pending?.op!=='netTop'||
        (g.sites.some((s,j)=>s.tile&&!before.sites[j].tile)&&before.pending?.op!=='scoutPick')||
        (g.guardians.length<before.guardians.length&&!['trackPick','peekGuard'].includes(before.pending?.op))){
       assert.equal(history.options().step,false,'Undo must stop at a reveal or handover '+JSON.stringify([command,before.pending,g.pending]))
     }
     if(!review.lock){
       assert.equal(history.undo(),before)
       history.record(before,review)
     }
   }
   orderAfter(before,command,g)
   if(g.pending){
     const key=String(series)+g.options.track+'/'+(g.pending.op||g.pending.stage||g.pending.kind)
     if(!restored.has(key)){
       const record={n,s:seed,order,i:g.active,view:'Research',game:g}
       const reloaded=await readSave(new Blob([await exportSave(record)]))
       assert.deepEqual(reloaded.game,JSON.parse(JSON.stringify(g)))
       assert.deepEqual(actions(reloaded.game),actions(g))
       g=reloaded.game
       restored.add(key)
     }
   }
   verify(g)
 }
 assert.equal(g.done,true)
 const result=finalResults(g)
 if(series==='combined'){
   const saved=await exportSave({game:g,n,s:seed,order,i:g.active,view:'Research'})
   const restored=(await readSave(new Blob([saved]))).game
   assert.deepEqual(finalResults(restored),result)
 }
 assert.deepEqual(result,finalResults(JSON.parse(JSON.stringify(g))))
 assert.equal(result.ranked.length,n)
 assert.deepEqual(result.winners.map(s=>s.seat).sort(),checkRankings(result.ranked))
 assert.ok(result.winners.length>0)
 assert.equal(g.round,5)
 assert.equal(g.staff,5)
 assert.ok(g.players.every(p=>p.archaeologists===(p.role==='Captain'?3:p.role==='Explorer'?1:2)))
 assert.deepEqual(actions(g),[])
 for(const s of result.ranked){
   const p=g.players[s.seat-1]
   const held=[...p.hand,...p.play,...p.deck]
   const cardScore=held.reduce((sum,c)=>sum+(c.id==='el-starter-10'?-2:c.type==='fear'?-1:catalogue[c.id]?.points||0),0)
   const idols=p.idols+p.slots.filter(Boolean).length
   const values=p.role==='Journalist'?[2,3,4,0,0]:p.role==='Mystic'?[1,2,2,3,4]:[1,2,3,4]
   const unspent=values.reduce((sum,v,i)=>sum+(p.slots[i]?0:v),0)
   const [glass,book]=g.spider?[[0,1,3,5,[8,9][p.glassCol],[12,12,11][p.glassCol],[14,15][p.glassCol],20],[0,0,3,4,8,[11,11,12][p.bookCol],[16,17][p.bookCol],22]]:printed[g.options.track]
   assert.equal(s.points.glass,p.templeScore||glass[p.glass])
   assert.equal(s.points.book,book[p.book])
   const tiles=p.templeTiles.reduce((a,b)=>a+b,0)
   const expected=(p.templeScore||glass[p.glass])+book[p.book]+tiles+3*idols+unspent+5*p.won.length+cardScore-2*p.fearTiles
   const spider=g.spider?darkScore(g,p.seat-1):{penalty:0,altars:0}
   if(g.owl)assert.equal(s.points.lantern,glass[p.lantern||0])
   assert.equal(s.total,expected+spider.penalty+spider.altars+(g.owl?glass[p.lantern||0]:0))
   assert.ok(s.total<=result.winners[0].total)
 }
}
