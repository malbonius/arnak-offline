import {bookLimit} from '../engine/temples.mjs'
import {income} from '../engine/leaders.mjs'
import {validate} from '../saves.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,actions,targets,payments} from '../engine/field.mjs'
import {finalResults} from '../engine/scoring.mjs'
import {researchPoints} from '../engine/research.mjs'
import {allCards as catalogue} from '../engine/catalogue.mjs'
function verify(g){
 validate({n:g.players.length,s:g.seed,i:g.active,order:g.players.map(p=>p.colour),view:"Board",game:g})
 const el=g.options.pool==='el'
 for(const [key,total] of Object.entries({coin:27,compass:27,tablet:16,arrowhead:12,jewel:9})){
   const held=g.players.reduce((sum,p)=>sum+p[key]+(p.suitcase?.[key]||0)+
     [2,3,4,5].filter(r=>r>g.round&&income(p,r)===key).length,0)
   assert.equal(g.supply[key]+held,total)
 }
 const owners=g.players.flatMap(p=>p.hand.concat(p.play,p.deck))
 const all=[g.monkeyArtefact,...g.players.flatMap(p=>p.archive||[]),...g.items,...g.artefacts,...g.market,...g.exile,...owners.map(c=>c.id),...(g.pending?.drawn||[]).map(c=>c.id)]
 const ids=all.filter(x=>catalogue[x])
 assert.equal(ids.length,el?105:75)
 assert.equal(new Set(ids).size,el?105:75)
 assert.equal(g.fear+g.players.reduce((s,p)=>s+(p.ritual?.cards||0),0)+owners.concat(g.pending?.drawn||[]).filter(c=>c.type==='fear').length,19)
 assert.equal(Number(!!g.lizard?.guardian)+(g.lizard?.eruptions.filter(e=>e.guardian).length||0)+g.guardians.length+g.players.flatMap(p=>p.won).length+[...g.camps,...g.sites].filter(s=>s.guardian).length,el?20:15)
 const people=[...g.rescue,...g.assistants.flat(),...g.players.flatMap(p=>p.assistants.map(a=>a.id))]
 assert.equal(people.length,el?15:12)
 assert.equal(new Set(people).size,el?15:12)
 assert.ok(g.players.every(p=>p.book<=bookLimit(p)&&p.idols>=0))
 assert.equal(g.sites.reduce((n,s)=>n+(s.face?s.level:0),0)+g.players.reduce((n,p)=>n+p.idols+p.slots.filter(Boolean).length+(p.sacrificed||0),0),16+(g.lizard?.eruptions.length||0))
 assert.equal(g.players.flatMap(p=>p.templeTiles).length+g.temple.reduce((n,t)=>n+t.count,0),6*g.players.length)
 for(const [i,p] of g.players.entries()){
   assert.equal(p.archaeologists+Number(!!p.specialist)+g.camps.flatMap(c=>c.workers).filter(w=>w===i).length+g.sites.filter(t=>t.worker===i).length,p.role==='Captain'?3:p.role==='Explorer'?1:2)
   assert.ok(['coin','compass','jewel','tablet','arrowhead'].every(k=>p[k]>=0))
 }
}
const roster=['Captain','Falconer','Baroness','Professor','Explorer','Mystic']
function orders(n,available=roster){
 return n?available.flatMap(r=>orders(n-1,available.filter(x=>x!==r)).map(rest=>[r,...rest])):[[]]
}
for(const [pool,staff,seeds,roles,track] of [['base','standard',12],['base','red',2],['el','standard',5],['el','red',5],['el','standard',null,true],['el','red',null,true],...['monkey','lizard'].flatMap(track=>['red','standard'].flatMap(staff=>[false,true].map(roles=>['el',staff,3,roles,track])))])
for(const board of ['bird','snake'])for(const n of [2,3,4])test((track||'Printed')+' · '+(roles?'Leaders · ':'')+pool+' · '+staff+' · '+board+' · Market and field actions over five rounds · '+n+' players',()=>{
 // Every ordered pair plus every 3- and 4-leader group, rotating first seat.
 const selections=orders(n).filter(row=>n===2||row.every(r=>roster.indexOf(r)<4)||row.every((r,i)=>!i||roster.indexOf(row[i-1])<roster.indexOf(r)))
 if(n>2)selections.forEach((row,i)=>{
   const shift=row.every(r=>roster.indexOf(r)<4)?0:(i+Number(board==='snake')+2*Number(staff==='red'))%n
   row.push(...row.splice(0,shift))
 })
 for(let seed=0;seed<(seeds??selections.length);seed++){
   const options={pool,staff}
   if(track)options.track=track
   if(roles)options.leaders=track?Array.from({length:n},(_,i)=>roster[(seed*2+i)%6]):selections[seed]
   let x=seed+1234,g=start(n,seed,undefined,board,options)
   const next=()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296)
   const pick=list=>list[Math.floor(next()*list.length)]
   for(let i=0;i<200*n&&!g.done;i++){
     const opts=actions(g)
     const free=opts.filter(a=>a.free)
     let command
     if(g.pending){
       const decisions=opts.filter(a=>!a.free)
       command=pick(decisions).id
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
     g=step(g,command)
     verify(g)
   }
   assert.equal(g.done,true)
   const result=finalResults(g)
   assert.deepEqual(result,finalResults(JSON.parse(JSON.stringify(g))))
   assert.equal(result.ranked.length,n)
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
     const values=p.role==='Mystic'?[1,2,2,3,4]:[1,2,3,4]
     const unspent=values.reduce((sum,v,i)=>sum+(p.slots[i]?0:v),0)
     const expected=researchPoints(p)+3*idols+unspent+5*p.won.length+cardScore-2*p.fearTiles
     assert.equal(s.total,expected)
     assert.ok(s.total<=result.winners[0].total)
   }
 }
})
