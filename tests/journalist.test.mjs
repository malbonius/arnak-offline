import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,actions,active,guardianReturns,payments,target,targets} from '../engine/field.mjs'
import {researchRoutes} from '../engine/research.mjs'
import {scoreExpedition} from '../engine/scoring.mjs'
import {written,articleCosts} from '../engine/journalist.mjs'
import {validate,exportSave,readSave} from '../saves.mjs'

const deal=(seed=2,island='bird',track=island,n=2)=>start(n,seed,undefined,island,
 {pool:'el',me:true,leaders:['Journalist','Captain','Explorer','Professor'].slice(0,n),track})
const pos=g=>({game:g,n:g.players.length,s:g.seed,i:g.active,order:g.players.map(p=>p.colour),view:'Board'})
async function restore(g){
 const d=await readSave(new Blob([await exportSave(pos(g))]))
 assert.deepEqual(actions(d.game),actions(g))
 return d.game
}
const offers=(g,id)=>actions(g).filter(o=>o.id.startsWith(id))
function settle(g){
 for(let j=0;g.pending&&j<20;j++)g=step(g,actions(g).filter(o=>!o.free).at(-1).id)
 assert.ok(!g.pending)
 return g
}
function ready(g,n){
 const a=active(g).press
 for(let j=0;j<n;j++){a.ready.push(a.sites[j]);a.sites[j]=null}
 return a
}
function rich(g){
 Object.assign(active(g),{coin:9,tablet:8,arrowhead:7,jewel:6,compass:9})
 return g
}
const faces=new Map()
for(let seed=1;seed<201&&faces.size<8;seed++){
 const g=deal(seed)
 faces.set(active(g).press.papers[0],seed)
}
test('Journalist setup · distinct newspapers, seed, supply, starters and seat counts',async()=>{
 assert.equal(faces.size,8)
 for(const n of [2,3,4]){
   const g=deal(2,'bird','bird',n),p=active(g),a=p.press
   assert.equal(a.sites.length,12)
   assert.equal(a.features.length,n===2?3:2)
   assert.equal(new Set([...a.sites,...a.features]).size,n===2?15:14)
   assert.notEqual(a.papers[0][0],a.papers[1][0])
   assert.deepEqual(a,active(deal(2,'bird','bird',n)).press)
   assert.deepEqual([...p.hand,...p.deck].map(c=>c.type).sort(),['fear','fear','leader','leader','leader','leader'])
   assert.ok(g.players.slice(1).every(q=>!q.press))
   await restore(g)
 }
 assert.throws(()=>start(2,2,undefined,'bird',{pool:'el',leaders:['Journalist','Captain']}))
})
test('Interview rotates a single supply stack without gaining its effect and can be declined',async()=>{
 const initial=deal(),g=await restore(step(initial,'leader:interview:me-starter-0'))
 const [first,...rest]=initial.assistants[0]
 const moved=step(g,offers(g,'resolve:interview:')[0].id)
 assert.deepEqual(moved.assistants,[[...rest,first],...initial.assistants.slice(1)])
 assert.deepEqual(active(moved),active(g))
 assert.equal(active(moved).coin,active(initial).coin+1)
 assert.deepEqual(settle(g).assistants,initial.assistants)
 assert.equal(moved.main,false)
})
test('Investigation · pay once after reloading, skip or run out of features',async()=>{
 const first=deal(),c=active(first).coin,q=await restore(step(first,'leader:investigate:me-starter-3'))
 assert.equal(active(q).compass,active(first).compass+1)
 assert.equal(active(settle(q)).press.features.length,3)
 const r=step(q,actions(q).find(o=>o.trip?.pay.ids.includes('pilot0')).id)
 assert.equal(active(r).coin,c-2)
 assert.equal(active(r).press.ready[0],active(first).press.features[0])
 assert.equal(r.main,false)
 await restore(r)
 const a=active(first).press
 a.ready.push(...a.features.splice(0))
 assert.ok(!step(first,'leader:investigate:me-starter-3').pending)
})
test('Reporting · all five thresholds include published articles',()=>{
 for(const n of [0,1,2,4,5]){
   const g=deal(),a=ready(g,n)
   for(let j=0;j<n;j++)a.printed[j]=a.ready.shift()
   validate(pos(g))
   const options=actions(g).filter(o=>o.id.endsWith(':me-starter-2'))
   assert.deepEqual(options.map(o=>o.id.split(':')[1]),n<2?['coin']:n<5?['coin','tablet']:['report'])
   for(const o of options){
     const p=active(step(g,o.id))
     assert.equal(p.coin-active(g).coin,Number(!o.id.includes(':tablet:')))
     assert.equal(p.tablet-active(g).tablet,Number(!o.id.includes(':coin:')))
   }
 }
})
test('Double travel pays for discovery and one article at the site, even after the main action',async()=>{
 const g=rich(deal()),p=active(g),id='item-0-15'
 assert.ok(g.items.includes(id))
 g.items.splice(g.items.indexOf(id),1)
 p.hand.push({id,type:'item'})
 assert.equal(offers(g,'write:').length,0)
 const payment=payments(g,target(g,'site',0)).findIndex(o=>o.ids.includes(id))
 const at=await restore(settle(step(g,{type:'site',i:0,payment})))
 assert.ok(at.main)
 const spare=offers(at,'write:0:').find(o=>o.trip.pay.ids.includes('pool0'))
 assert.ok(spare.free)
 const h=step(at,spare.id)
 assert.equal(active(h).press.ready[0],p.press.sites[0])
 assert.equal(active(h).travelPool.length,0)
 assert.equal(offers(h,'write:').length,0)
 await restore(h)
})
test('Mixed route · pay either icon or a single plane, never pay both',()=>{
 const g=deal(2,'snake'),p=active(g),s=g.sites[10]
 s.tile=g.siteDecks[1].shift();s.face=null;s.hidden=[];p.idols+=2;s.worker=0;p.archaeologists--
 p.travelPool=['ship','car','plane']
 assert.deepEqual(articleCosts(g,10).sort(),['car','ship'])
 const opts=offers(g,'write:10:').filter(o=>o.trip.pay.ids.some(id=>id.startsWith('pool')))
 assert.equal(opts.length,3)
 for(const o of opts)assert.equal(active(step(g,o.id)).travelPool.length,2)
})
// Independent timing from the lightning marks on each face.
for(const [face,timing] of Object.entries({'1a':'FFMFM','1b':'FFFMM','2a':'FFFMM','2b':'FFFMM','3a':'MFFFM','3b':'FMFFM','4a':'FFFFM','4b':'FMFFM'})){
 for(let i=0;i<5;i++)test('Publish '+face+' space '+(i+1)+' · timing, locks, cost and single use',async()=>{
   const g=rich(deal(faces.get(face))),a=ready(g,6),p=active(g),prefix='publish:'+i+':'
   g.camps[0].workers[0]=0;p.archaeologists--;g.camps[0].guardian=g.guardians.shift()
   p.won.push({id:g.guardians.shift(),used:false})
   const prior=2*Math.floor(i/2)
   for(let j=0;j<prior;j++){
     assert.equal(offers(g,prefix).length,0)
     a.printed[j]=a.ready.shift()
   }
   const o=offers(g,prefix)[0],free=timing[i]==='F'
   assert.equal(o.free,free)
   assert.equal(offers({...g,main:true},prefix).length>0,free)
   const result=step(g,o.id),q=active(result)
   assert.equal(q.press.printed[i],a.ready[0])
   assert.equal(written(q.press),6)
   assert.equal(result.main,!free)
   if(['1a4','2b4'].includes(face+i))assert.equal(q.compass,p.compass-1)
   if(['4b1','2b3'].includes(face+i))assert.equal(q.hand.length,p.hand.length-1)
   if(face+i==='2a3')assert.equal(q.won[0].used,true)
   const h=settle(await restore(result))
   assert.equal(offers({...h,main:false},prefix).length,0)
 })
}
test('Blue slots unlock across both papers, award a tablet and plane, and carry no extra empty points',async()=>{
 let g=deal()
 const a=ready(g,9),p=active(g)
 assert.equal(scoreExpedition(p).points.empty,9)
 p.idols++;g.sites[0].face=null;g.sites[0].tile=g.siteDecks[0].shift()
 assert.equal(offers(g,'slot:2:blue').length,1)
 for(const j of [0,1,2,3,4,5])a.printed[j]=a.ready.shift()
 assert.equal(offers(g,'slot:3:').length,0)
 a.printed[6]=a.ready.shift()
 assert.ok(offers(g,'slot:3:').length)
 assert.equal(offers(g,'slot:4:').length,0)
 a.printed[7]=a.ready.shift();a.printed[8]=a.ready.shift()
 g=step(g,'slot:4:blue')
 assert.equal(active(g).tablet,p.tablet+1)
 assert.deepEqual(active(g).travelPool,['plane'])
 assert.equal(scoreExpedition(active(g)).points.empty,9)
 await restore(g)
})
test('Notebook may lead by one printed row, including both halves of Monkey row 4',()=>{
 for(const island of ['bird','snake']){
   const g=deal(2,island),p=active(g)
   const book=()=>researchRoutes(g).filter(r=>r.token==='book')
   assert.ok(book().length)
   p.book=1
   assert.equal(book().length,0)
   p.glass=1
   assert.ok(book().length)
 }
 const g=deal(2,'bird','monkey'),p=active(g)
 Object.assign(p,{glass:3,glassCol:0,book:4,bookCol:1})
 assert.deepEqual(researchRoutes(g).filter(r=>r.token==='book').map(r=>[r.row,r.col]),[[4,2]])
 p.book=5;p.bookCol=2
 g.monkeyBonuses[3]=[]
 validate(pos(g))
 assert.ok(!researchRoutes(g).some(r=>r.token==='book'))
 p.glass=4
 assert.ok(researchRoutes(g).some(r=>r.token==='book'&&r.row===5))
})
test('Lizard · notebook risks Fear without revealing, then another glass enables its challenge',async()=>{
 let g=rich(deal(2,'bird','lizard'))
 Object.assign(active(g),{glass:3,glassCol:1,book:3,bookCol:0})
 g=await restore(settle(step(g,'research:book:4:0')))
 assert.equal(g.lizard.revealed,false)
 assert.deepEqual(guardianReturns(g),[1,0])
 g.main=false
 assert.ok(!targets(g).some(t=>t.type==='templeGuard'))
 Object.assign(g.players[1],{glass:3,glassCol:1,coin:8,compass:8,tablet:8,arrowhead:8,jewel:8})
 g.active=1
 g=settle(step(g,'research:glass:4:0'))
 g.main=false;g.active=0
 assert.ok(g.lizard.revealed)
 assert.equal(target(g,'templeGuard',4).reason,'')
 assert.deepEqual(guardianReturns(g),[1,1])
 active(g).glass=4;active(g).glassCol=0
 assert.ok(!researchRoutes(g).some(r=>r.row===5))
 active(g).glass=3;active(g).glassCol=1
 g=step(g,{type:'templeGuard',i:4,payment:0})
 assert.deepEqual(guardianReturns(g),[0,0])
 await restore(g)
})
test('Save validation rejects duplicate, invented or misplaced articles and a two-row lead',()=>{
 for(const change of [a=>a.ready.push(a.ready[0]),a=>a.papers.reverse(),a=>a.printed[0]=0,
   a=>a.printed[2]=a.ready.pop(),a=>a.features.reverse(),(a,p)=>p.book=2]){
   const g=deal(),a=ready(g,2)
   change(a,active(g))
   assert.throws(()=>validate(pos(g)))
 }
})
