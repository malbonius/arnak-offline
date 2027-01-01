import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,actions,active,travel,payments} from '../engine/field.mjs'
import {rightSide,installed,rusty} from '../engine/mechanic.mjs'
import {scoreExpedition} from '../engine/scoring.mjs'
import {validate,exportSave,readSave} from '../saves.mjs'

const core=['Mechanic','Journalist']
const startME=(seed=2,leaders=core)=>start(leaders.length,seed,undefined,'bird',{me:true,leaders})
const pos=game=>({game,n:game.players.length,i:game.active,order:game.players.map(p=>p.colour),s:game.seed,view:'Board'})
async function restore(g){
 const d=await readSave(new Blob([await exportSave(pos(g))]))
 assert.deepEqual(actions(d.game),actions(g))
 assert.deepEqual(d.game,JSON.parse(JSON.stringify(g)))
 return d.game
}
const decisions=g=>actions(g).filter(a=>!a.free)
const byID=(g,id)=>actions(g).filter(o=>o.id.startsWith(id))
const first=g=>step(g,decisions(g)[0].id)
const fit=(g,k=0)=>step(first(g),'fitWidget:'+k)
const deal=()=>fit(startME())
const prompt=(g,op)=>({...g,pending:{kind:'effect',op,title:op}})
function round(n){
 let g=deal()
 for(let i=0;i<60&&g.round<n;i++){
   g=step(g,g.pending?.kind==='keep'?'dropAll':g.pending?.kind==='widget'?actions(g)[0].id:'pass')
 }
 assert.equal(g.round,n)
 return g
}
function assistants(g,count){
 const p=active(g)
 for(let i=0;i<count;i++)p.assistants.push({id:g.assistants[i].shift(),used:false,gold:false})
 return p
}
function hand(p,id){
 const i=p.deck.findIndex(c=>c.id===id)
 if(i>=0)p.hand.push(p.deck.splice(i,1)[0])
 assert.ok(p.hand.some(c=>c.id===id))
}
test('Machine setup · all eight widgets, two hidden per pair, choose again and resume at the real first seat',async()=>{
 const g=startME(7,core.slice().reverse()),m=active(g).machine
 assert.equal(g.active,1)
 assert.deepEqual(m.pairs.flat().sort(),[1,2,3,4,5,6,7,8])
 assert.deepEqual(m,active(startME(7,core.slice().reverse())).machine)
 assert.deepEqual(actions(g).map(a=>a.image),m.pairs[0].map(id=>'me-widget-'+id))
 assert.throws(()=>step(g,'pass'))
 const choice=await restore(first(g))
 assert.equal(byID(choice,'fitWidget:').length,4)
 const back=step(choice,'changeWidget')
 const other=step(back,actions(back)[1].id)
 for(let slot=0;slot<4;slot++){
   const h=await restore(step(other,'fitWidget:'+slot))
   assert.equal(h.active,0)
   assert.equal(h.players[1].machine.slots[slot],m.pairs[0][1])
   assert.equal(h.players[1].machine.pairs[0],null)
   assert.equal(h.main,false)
 }
})
test('Round I, III and V after drawing · no replacement, no early Rusty, no spare pair on II or IV',async()=>{
 for(const r of [2,3,4,5]){
   const g=await restore(round(r)),p=g.players[0]
   assert.equal(p.hand.length,5)
   assert.equal(p.assistants.some(a=>a.id===rusty),r>=3)
   if(r%2===0){assert.equal(g.pending,null);continue}
   assert.equal(g.pending.pair,(r-1)/2)
   assert.throws(()=>step(first(g),'fitWidget:0'))
   const h=await restore(fit(g,3))
   assert.equal(h.active,h.first)
   assert.equal(installed(h.players[0].machine),(r+1)/2)
   assert.ok(h.players[0].machine.pairs[3])
 }
})
test('Starter travel, quarter-turn direction and visible choices on four successive turns',async()=>{
 let g=fit(round(3),1)
 for(const i of [4,5,7])hand(active(g),'me-starter-'+i)
 const p=active(g)
 assert.deepEqual([4,5,6,7].map(n=>travel({id:'me-starter-'+n})),['ship','car','boot','boot'])
 const original=structuredClone(p.machine)
 assert.deepEqual(rightSide(p.machine),['coin','ship'])
 const turns=[['car','coin'],['compass','car'],['ship','compass'],['coin','ship']]
 for(const [i,sides] of turns.entries()){
   const q=await restore(step(g,['leader:silver:me-starter-7','leader:gold:me-starter-4','leader:gold:me-starter-5','assist:me-rusty'][i]))
   assert.deepEqual(rightSide(active(q).machine),sides)
   assert.equal(actions(q).length,2)
   assert.ok(actions(q).every(a=>!a.free))
   assert.equal(active(q).machine.slots[(i+1)%4],original.slots[0])
   g=first(q)
   assert.equal(g.main,false)
 }
 assert.equal(active(g).machine.turns,0)
 assert.deepEqual(active(g).travelPool,['car','ship'])
})
test('Gold rotation over a fitted widget · either silver order gives both effects once',async()=>{
 const g=deal(),q=await restore(step(g,'leader:gold:me-starter-4'))
 assert.equal(actions(q).length,3)
 assert.deepEqual(actions(q).slice(1).map(a=>a.label),['Both silver · car then coin','Both silver · coin then car'])
 for(const a of actions(q).slice(1)){
   const h=step(q,a.id)
   assert.deepEqual(active(h).travelPool,['car'])
   assert.equal(active(h).coin,active(g).coin+1)
   assert.equal(active(h).machine.turns,1)
 }
})
const seeds=new Map()
for(let i=0;i<120&&seeds.size<8;i++)for(const id of active(startME(i)).machine.pairs[0])seeds.set(id,i)
for(let id=1;id<=8;id++)test('Widget '+id+' · printed effect, backup and one rotation',async()=>{
 const g=step(step(startME(seeds.get(id)),'chooseWidget:'+id),'fitWidget:0'),p=active(g)
 hand(p,'me-starter-4')
 if(!p.deck.length)p.deck.push(p.hand.splice(p.hand.findIndex(c=>c.type==='fear'),1)[0])
 if(id===5)p.tablet=1
 const q=await restore(step(g,'leader:gold:me-starter-4'))
 assert.equal(actions(q)[0].image,'me-widget-'+id)
 let h=await restore(first(q))
 const expected=[null,'machineIdol','exile',null,'bottom','upgrade',null,null,'draw'][id]
 assert.equal(h.pending?.op??null,expected)
 if(id===1){
   assert.equal(active(h).coin,p.coin+1)
   assert.equal(decisions(h).length,13)
   h=step(h,decisions(h).at(-1).id)
 }else if(expected)h=first(h)
 const v=active(h)
 if(id===2)assert.equal(h.exile.length+h.fear-g.fear,1)
 if([2,3,7].includes(id))assert.equal(v.tablet,1)
 if(id===3)assert.deepEqual(v.travelPool,['plane'])
 if(id===4||id===8)assert.equal(v.hand.at(-1).id,id===4?p.deck.at(-1).id:p.deck[0].id)
 if(id===5||id===7)assert.equal(v.compass,p.compass+1)
 if(id===5||id===6)assert.equal(v.arrowhead,1)
 if(id===8)assert.deepEqual(v.travelPool,['boot'])
 assert.equal(v.machine.turns,1)
 await restore(h)
})
test('Rusty occupies his own space, can refresh and promote, and is absent from every exchange',async()=>{
 let g=fit(round(3),1)
 const p=assistants(g,1)
 assert.equal(p.assistants.length,2)
 const choices=decisions(prompt(g,'train'))
 assert.equal(choices.filter(o=>o.label.startsWith('Recruit')).length,3)
 assert.ok(choices.some(o=>o.image===rusty&&o.goldFace))
 g=first(prompt(g,'train'))
 assert.equal(active(g).assistants.length,3)
 assert.ok(!decisions(prompt(g,'train')).some(o=>o.label.startsWith('Recruit')))
 for(const a of decisions(prompt(g,'horn'))){
   if(!a.image)continue
   const h=await restore(step(prompt(g,'horn'),a.id))
   assert.equal(active(h).assistants[0].id,rusty)
 }
 g=step(g,'assist:me-rusty')
 assert.equal(g.pending.op,'silverGear')
 g=first(g)
 assert.equal(byID(g,'assist:me-rusty').length,0)
 g=first(prompt(g,'refresh'))
 assert.ok(!active(g).assistants[0].used)
 g=first(step(g,'assist:me-rusty'))
 g=await restore(first(prompt(g,'promote')))
 assert.deepEqual(active(g).assistants[0],{id:rusty,gold:true,used:false})
 assert.equal(step(g,'assist:me-rusty').pending.op,'goldGear')
})
test('Teamwork · three assistants, exile for a main action, fourth pair, occupied sockets and recovery',async()=>{
 const g=fit(round(3),1),p=assistants(g,1)
 hand(p,'me-starter-7')
 const id='leader:teamwork:me-starter-7'
 assert.throws(()=>step(g,id))
 p.assistants.push({id:g.assistants[1].shift(),gold:false,used:false})
 assert.throws(()=>step({...g,main:true},id))
 assert.equal(step({...g,main:true},'leader:silver:me-starter-7').pending.op,'silverGear')
 const q=await restore(step(g,id))
 assert.equal(q.pending.pair,3)
 assert.ok(q.main&&q.exile.includes('me-starter-7'))
 const h=await restore(first(q))
 assert.equal(byID(h,'fitWidget:').length,2)
 const r=await restore(step(h,'fitWidget:3'))
 assert.equal(installed(active(r).machine),3)
 assert.equal(active(r).machine.pairs[3],null)
 assert.ok(r.main)
})
test('Tinkering · benefit thresholds and blue slot with an interrupted decision',async()=>{
 for(const [g,n] of [[deal(),1],[fit(round(3),2),2],[fit(round(5),3),3]]){
   const p=active(g)
   hand(p,'me-starter-6')
   const keys=actions(g).filter(a=>a.id.endsWith(':me-starter-6')).map(a=>a.id.split(':')[1])
   assert.deepEqual(keys,['coin','silver','gold'].slice(0,n))
 }
 const g=deal(),p=active(g)
 p.idols++;g.sites[0].face=null;g.sites[0].tile=g.siteDecks[0].shift()
 const q=await restore(step(prompt(g,'upgrade'),'slot:2:blue'))
 assert.equal(active(q).coin,p.coin+1)
 assert.equal(active(q).compass,p.compass+1)
 assert.equal(q.pending.op,'silverGear')
 assert.equal(first(q).pending.op,'upgrade')
})
test('Invalid saves · invented or duplicated widgets, wrong seats, early Rusty and illegal blue slot',()=>{
 for(const mutate of [m=>m.turns=4,m=>m.slots[1]=m.slots[0],m=>m.pairs[3].reverse(),m=>m.slots[0]=null,
   (m,p)=>p.assistants.push({id:rusty,gold:false,used:false}),(m,p,g)=>g.players[1].machine=m]){
   const g=deal()
   mutate(active(g).machine,active(g),g)
   assert.throws(()=>validate(pos(g)))
 }
 const g=fit(startME(2,[...core,'Prospector']))
 g.players[2].slots[2]='blue';g.sites[0].tile=g.siteDecks[0].shift();g.sites[0].face=null
 assert.throws(()=>validate(pos(g)))
})
test('Simple leaders · pay for mixed travel, choose any ordinary slot and score or exile real items',async()=>{
 for(const role of ['Prospector','Traveller']){
   let g=fit(startME(3,[role,...core])),p=active(g)
   assert.equal(scoreExpedition(p).points.items,2)
   p.hand.push(...p.deck.splice(0))
   p.idols++;g.sites[0].face=null;g.sites[0].tile=g.siteDecks[0].shift()
   assert.ok(payments(g,{cost:'car ship'}).some(o=>o.ids.length===2))
   assert.ok(actions(g).every(a=>!a.id.endsWith(':blue')))
   g=await restore(step(g,'slot:3:pair'))
   assert.equal(scoreExpedition(active(g)).points.empty,6)
   const q=prompt(g,'exile'),item=p.hand.find(c=>c.type==='item')
   const h=await restore(step(q,actions(q).find(a=>a.image===item.id&&!a.free).id))
   assert.equal(scoreExpedition(active(h)).points.items,1)
 }
})
