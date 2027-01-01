import {occupants} from '../engine/paths.mjs'
import {bookLimit} from '../engine/temples.mjs'
import {income} from '../engine/leaders.mjs'
import {colours} from '../engine/setup.mjs'
import {validate,exportSave,readSave} from '../saves.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,actions,targets,payments} from '../engine/field.mjs'
import {finalResults} from '../engine/scoring.mjs'
// Independent score values read from the six boards, in movement order.
const printed={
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
 const arrival=Math.max(...top.map(s=>s.arrival))
 const metric=s=>arrival?s.arrival:s.points.glass+s.points.book
 const tie=Math.max(...top.map(metric))
 return top.filter(s=>metric(s)===tie).map(s=>s.seat).sort()
}
import {allCards as catalogue} from '../engine/catalogue.mjs'
function verify(g){
 validate({n:g.players.length,s:g.seed,i:g.active,order:g.players.map(p=>p.colour),view:"Board",game:g})
 const me=!!g.options.me
 const el=g.options.pool==='el'
 for(const [key,total] of Object.entries({coin:27,compass:27,tablet:16,arrowhead:12,jewel:9})){
   const held=g.players.reduce((sum,p)=>sum+p[key]+(key==='coin'?p.mine?.length||0:key==='tablet'?p.rubbing||0:0)+(p.suitcase?.[key]||0)+
     [2,3,4,5].filter(r=>r>g.round&&income(p,r)===key).length,0)
      const reserved=g.players.reduce((sum,p)=>sum+(key==='jewel'?p.glassJewels||0:key==='tablet'?p.bookTablets||0:0),0)+
     g.effects.filter(q=>q.op==='collectMarker'&&q.key===key).reduce((sum,q)=>sum+q.amount,0)
   assert.equal(g.supply[key]+held+reserved,total)
 }
 const owners=g.players.flatMap(p=>p.hand.concat(p.play,p.deck))
 const all=[g.monkeyArtefact,...g.players.flatMap(p=>p.archive||[]),...g.items,...g.artefacts,...g.market,...g.exile,...owners.map(c=>c.id),...(g.pending?.drawn||[]).map(c=>c.id)]
 const ids=all.filter(x=>catalogue[x])
 assert.equal(ids.length,(el?105:75)+(me?34:0))
 assert.equal(new Set(ids).size,(el?105:75)+(me?34:0))
 assert.equal(g.fear+g.players.reduce((s,p)=>s+(p.ritual?.cards||0),0)+owners.concat(g.pending?.drawn||[]).filter(c=>c.type==='fear').length,19)
 assert.equal(Number(!!g.lizard?.guardian)+(g.lizard?.eruptions.filter(e=>e.guardian).length||0)+g.guardians.length+g.players.flatMap(p=>p.won).length+[...g.camps,...g.sites].filter(s=>s.guardian).length,(el?20:15)+(me?3:0))
 const people=[...g.rescue,...g.assistants.flat(),...g.players.flatMap(p=>p.assistants.filter(a=>a.id!=='me-rusty').map(a=>a.id))]
 assert.equal(people.length,(el?15:12)+(me?4:0))
 assert.equal(new Set(people).size,(el?15:12)+(me?4:0))
 assert.ok(g.players.every(p=>p.book<=bookLimit(p)&&p.idols>=0))
 assert.equal(g.sites.reduce((n,s)=>n+(s.face?s.level:0),0)+g.players.reduce((n,p)=>n+p.idols+p.slots.filter(Boolean).length+(p.offered||0)+(p.sacrificed||0),0),16+(g.lizard?.eruptions.length||0)+(g.tree?2*g.players.length-g.tree[3].hidden.length-g.tree[5].hidden.length:0))
 assert.equal(g.players.flatMap(p=>p.templeTiles).length+g.temple.reduce((n,t)=>n+t.count,0),6*g.players.length)
 for(const [i,p] of g.players.entries()){
   assert.equal(p.archaeologists+Number(!!p.specialist)+g.camps.flatMap(c=>c.workers).filter(w=>w===i).length+g.sites.flatMap(occupants).filter(w=>w===i).length,p.role==='Captain'?3:p.role==='Explorer'?1:2)
   assert.ok(['coin','compass','jewel','tablet','arrowhead'].every(k=>p[k]>=0))
 }
}
const roster=['Captain','Falconer','Baroness','Professor','Explorer','Mystic']
function orders(n,available=roster){
 return n?available.flatMap(r=>orders(n-1,available.filter(x=>x!==r)).map(rest=>[r,...rest])):[[]]
}
for(const me of [false,true,'journalist','mechanic','standalone','falls','tree'])
for(const [pool,staff,seeds,roles,track] of ['falls','tree'].includes(me)?
 ['base','el'].flatMap(pool=>['standard','red'].flatMap(staff=>[false,true].map(roles=>[pool,staff,3,roles,me==='tree'?'tree':'waterfall']))):[['base','standard',12],['base','red',2],['el','standard',5],['el','red',5],['el','standard',null,true],['el','red',null,true],...['monkey','lizard'].flatMap(track=>['red','standard'].flatMap(staff=>[false,true].map(roles=>['el',staff,3,roles,track])))])
if(['falls','tree'].includes(me)||(me==='standalone'?pool==='base':typeof me!=='string'||roles))for(const board of ['bird','snake'])for(const n of [2,3,4])test((me==='tree'?'Tree · ':me==='falls'?'Waterfall · ':me==='standalone'?'Standalone · ':me==='mechanic'?'Mechanic · ':me==='journalist'?'Journalist · ':me?'ME · ':'')+(track||'Printed')+' · '+(roles?'Leaders · ':'')+pool+' · '+staff+' · '+board+' · Market and field actions over five rounds · '+n+' players',async()=>{
 // Every ordered pair plus every 3- and 4-leader group, rotating first seat.
 const selections=orders(n).filter(row=>n===2||row.every(r=>roster.indexOf(r)<4)||row.every((r,i)=>!i||roster.indexOf(row[i-1])<roster.indexOf(r)))
 if(n>2)selections.forEach((row,i)=>{
   const shift=row.every(r=>roster.indexOf(r)<4)?0:(i+Number(board==='snake')+2*Number(staff==='red'))%n
   row.push(...row.splice(0,shift))
 })
 // On each overlay cover every ordered pair on each island and staff.
 // Spread all larger groups across the four combinations, retaining the original seeds.
 const variant=Number(board==='snake')+2*Number(staff==='red')
 const extra=roles&&track&&n>2?orders(n).filter(row=>row.every((r,i)=>!i||roster.indexOf(row[i-1])<roster.indexOf(r))).filter((_,i)=>i%4===variant):[]
 const count=typeof me==='string'?3:me?2:roles&&track&&n===2?30:(seeds??selections.length)+extra.length
 for(let seed=0;seed<count;seed++){
   const options={pool,staff}
   if(me){options.me=true;options.encounters=true}
   if(track)options.track=track
   if(roles){
     if(me)options.leaders=Array.from({length:n},(_,i)=>roster[(3*seed+i+variant)%6])
     else if(!track||n===2)options.leaders=selections[seed]
     else if(seed<3)options.leaders=Array.from({length:n},(_,i)=>roster[(seed*2+i)%6])
     else {
       const team=extra[seed-3],rotate=(variant+seed)%n
       options.leaders=team.slice(rotate).concat(team.slice(0,rotate))
     }
   }
   if(me==='journalist')options.leaders[(seed+variant)%n]='Journalist'
   if(me==='mechanic')options.leaders[(seed+variant)%n]='Mechanic'
   if(['falls','tree'].includes(me)){
     options.encounters=seed!==0
     if(roles&&pool==='el'&&seed<2)options.leaders[(seed+variant)%n]=seed?'Mechanic':'Journalist'
   }
   if(me==='standalone'||['falls','tree'].includes(me)&&roles&&pool==='base'){
     options.leaders=['Journalist','Mechanic',...(seed%2?['Traveller','Prospector']:['Prospector','Traveller'])].slice(0,n)
     options.leaders.push(...options.leaders.splice(0,(seed+variant)%n))
   }
   const order=Array.from({length:n},(_,i)=>colours[(i+seed+variant)%4])
   let x=seed+1234,g=start(n,seed,order,board,options)
   assert.equal(g.active,g.pending?.kind==='widget'?options.leaders.indexOf('Mechanic'):0)
   assert.deepEqual(g.players.map(p=>p.colour),order)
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
     const before=g
     g=step(g,command)
     orderAfter(before,command,g)
     if(g.pending){
       const key=String(me)+g.options.track+'/'+(g.pending.op||g.pending.kind)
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
     const [glass,book]=printed[g.options.track]
     assert.equal(s.points.glass,p.templeScore||glass[p.glass])
     assert.equal(s.points.book,book[p.book])
     const tiles=p.templeTiles.reduce((a,b)=>a+b,0)
     const expected=(p.templeScore||glass[p.glass])+book[p.book]+tiles+3*idols+unspent+5*p.won.length+cardScore-2*p.fearTiles
     assert.equal(s.total,expected)
     assert.ok(s.total<=result.winners[0].total)
   }
 }
})
