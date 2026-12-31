import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,actions,active,guardianReturns,target,targets,payments} from '../engine/field.mjs'
import {spaceInfo,researchRoutes,researchBreakdown} from '../engine/research.mjs'
import {scoreExpedition} from '../engine/scoring.mjs'
import {allCards} from '../engine/catalogue.mjs'
import {validate,exportSave,readSave} from '../saves.mjs'

const fresh=(seed=1,n=2,board='bird',options={})=>start(n,seed,undefined,board,{pool:'el',track:'lizard',...options})
const position=g=>({game:g,n:g.players.length,i:g.active,s:g.seed,view:'Research',order:g.players.map(p=>p.colour)})
const resume=async g=>(await readSave(new Blob([await exportSave(position(g))]))).game
const options=g=>actions(g).filter(a=>!a.free)
const choose=(g,re)=>{
 const a=options(g).find(a=>re.test(a.label))
 assert.ok(a,JSON.stringify([re.source,g.pending,options(g).map(a=>a.label)]))
 return step(g,a.id)
}
function resolve(g){
 for(let i=0;g.pending&&i<30;i++){
   validate(position(g))
   g=step(g,options(g)[0].id)
 }
 assert.equal(g.pending,null)
 validate(position(g))
 return g
}
function row(g,glass,book=0,col=0){
 Object.assign(active(g),{glass,glassCol:col,book,bookCol:0,coin:8,tablet:8,compass:8,arrowhead:8,jewel:8})
 if(glass>=4)g.lizard.revealed=true
 g.main=false
 return g
}
function cleared(g=fresh()){
 row(g,4)
 active(g).won.push({id:g.lizard.guardian,used:false})
 g.lizard.guardian=null
 return g
}
function discover(g,i,tile,guard=true){
 const s=g.sites[i],deck=g.siteDecks[s.level-1]
 assert.ok(deck.includes(tile))
 s.tile=deck.splice(deck.indexOf(tile),1)[0]
 if(guard)s.guardian=g.guardians.shift()
 s.face=null
 s.hidden=[]
 active(g).idols+=s.level
 return s
}
function effect(g,op){
 g.pending={op,kind:'effect',title:op}
 return g
}
const fight={type:'templeGuard',i:4,payment:0}
test('Two islands, both staffs, one hidden guardian, four spare idols and seat-dependent shared bonuses',()=>{
 for(const island of ['bird','snake'])for(const staff of ['standard','red'])for(const n of [2,3,4]){
   const g=fresh(20,n,island,{staff})
   const plain=start(n,20,undefined,island,{pool:'el',staff})
   assert.equal(g.lizard.revealed,false)
   assert.equal(g.lizard.guardian,plain.guardians[0])
   assert.deepEqual(g.guardians,plain.guardians.slice(1))
   assert.deepEqual(g.sites,plain.sites)
   assert.deepEqual(g.assistants.map(s=>s.length),[5,5,5])
   assert.deepEqual(g.rescue,[])
   assert.equal(g.lizard.spares.length,4)
   assert.equal(g.research.filter(Boolean).length,5+2*n)
   assert.equal(g.templeBonuses.length,n)
   for(const r of [5,7])assert.equal(spaceInfo(g,r,0).choices.length,n)
   assert.ok(!spaceInfo(g,3,1).face)
   assert.ok(!targets(g).some(t=>t.type==='templeGuard'))
   assert.throws(()=>step(g,fight))
   validate(position(g))
 }
})
test('Lower bridge connections, boot payments and both glass rewards',()=>{
 let g=row(fresh(),0)
 const costs=()=>researchRoutes(g).filter(r=>r.token==='glass').map(r=>r.cost)
 assert.deepEqual(costs(),['boot tablet tablet','boot arrowhead','boot compass compass'])
 for(const [col,indices] of [[0,[0]],[1,[0,1]],[2,[1]]]){
   row(g,1,0,col)
   assert.deepEqual(costs(),indices.map(i=>['compass jewel','tablet jewel'][i]))
 }
 for(const col of [0,1]){
   row(g,2,0,col)
   assert.deepEqual(costs(),['arrowhead arrowhead','jewel','tablet tablet arrowhead'].slice(col,col+2))
 }
 g=step(row(g,0),'research:glass:1:1:pay0')
 assert.equal(active(g).hand.length,4)
 assert.equal(active(g).arrowhead,7)
 assert.equal(active(choose(g,/coin/)).coin,9)
 assert.equal(active(choose(g,/compass/)).compass,9)
 g.main=false;g.pending=null
 g=step(g,'research:glass:2:0')
 g=choose(g,/Row first/)
 assert.equal(g.pending.op,'coinOrCompass')
})
test('Notebook row 3 applies a two-compass discount without a deck peek',()=>{
 let g=row(fresh(),3,2)
 g=step(g,'research:book:3:1')
 assert.equal(g.pending.op,'templeBuy')
 const id=g.market[0],cost=allCards[id].cost
 assert.deepEqual(options(g).map(a=>a.image).filter(Boolean),[id])
 g=step(g,options(g)[0].id)
 assert.equal(active(g).compass,8-Math.max(0,cost-2))
 assert.equal(active(g).play.at(-1).id,id)
})
test('Row 4 reveals immediately, allows the notebook to catch up and bars every way through until defeated',async()=>{
 let g=step(row(fresh(),3,3),'research:glass:4:0')
 assert.ok(g.lizard.revealed)
 assert.equal(g.pending.op,'order')
 assert.equal(g.research[5],null)
 g=resolve(await resume(g))
 assert.throws(()=>step(g,fight))
 g.main=false
 assert.deepEqual(researchRoutes(g).map(r=>r.token),['book'])
 g=resolve(step(g,'research:book:4:0'))
 g.main=false
 for(const op of ['standard','blade','journal','idolResearch'])assert.deepEqual(researchRoutes(g,op),[])
 assert.throws(()=>step(g,'research:book:5:0'))
 assert.throws(()=>step(g,'research:glass:5:0'))
 assert.deepEqual(guardianReturns(g),[2,0])
 g.active=1
 assert.throws(()=>step(g,fight))
 g.active=0
 const arch=active(g).archaeologists
 g=step(await resume(g),fight)
 assert.equal(active(g).archaeologists,arch)
 assert.equal(active(g).won[0].id,'guardian14')
 assert.equal(active(g).won[0].used,false)
 assert.equal(scoreExpedition(active(g)).points.guardians,5)
 assert.equal(g.lizard.guardian,null)
 assert.deepEqual(guardianReturns(g),[0,0])
 assert.throws(()=>step(g,fight))
 g.main=false
 assert.ok(researchRoutes(g).some(r=>r.row===5))
 await resume(g)
})
test('All twenty guardian faces can be overcome at their printed cost, including discard and travel',()=>{
 const seen=new Set()
 for(let seed=0;seed<500&&seen.size<20;seed++){
   let g=row(fresh(seed),4)
   const id=g.lizard.guardian
   if(seen.has(id))continue
   const t=target(g,'templeGuard',4)
   const pay=payments(g,t)[0]
   assert.ok(pay)
   const before=active(g).hand.length
   g=step(g,fight)
   assert.equal(active(g).hand.length,before-pay.ids.filter(i=>i.startsWith('p1-')).length-Number(!!pay.discard))
   for(const k of Object.keys(g.supply))assert.equal(active(g)[k],8-pay.fixed.filter(x=>x===k).length-(k==='coin'?pay.ids.filter(x=>x.startsWith('pilot')).length*2:0))
   validate(position(g))
   seen.add(id)
 }
 assert.equal(seen.size,20)
})
test('War Club, Revolver, Bear Trap and Guardian’s Crown respect the research space',()=>{
 for(const op of ['club','revolver','trap','crown']){
   const g=effect(fresh(),op)
   const legal=()=>options(g).some(a=>a.label.includes('Lizard Temple'))
   assert.equal(legal(),false)
   row(g,4)
   assert.equal(legal(),op!=='crown')
   if(op!=='crown'){
     const won=choose(g,/Lizard Temple/)
     assert.equal(active(won).compass,op==='revolver'?7:8)
     assert.equal(won.lizard.guardian,null)
   }
   g.active=1
   assert.equal(legal(),false)
   row(g,4)
   assert.equal(legal(),op==='club'||op==='revolver')
 }
})
test('Mystic can pay for a four-Fear ritual with the temple guardian as the only target',()=>{
 let g=row(fresh(1,2,'bird',{leaders:['Mystic','Captain']}),4)
 active(g).ritual.tiles=4
 g=choose(effect(g,'ritual'),/Return 4/)
 g=choose(g,/Lizard Temple/)
 assert.equal(active(g).ritual.tiles,0)
 assert.equal(g.lizard.guardian,null)
 validate(position(g))
})
test('Fear per token each round, including final scoring and War Mask',()=>{
 const g=row(fresh(),4,4)
 g.active=1;row(g,4)
 g.round=g.staff=5
 assert.deepEqual(guardianReturns(g),[2,1])
 const finish=g=>step(step(g,'pass'),'pass')
 const scored=finish(g)
 assert.equal(scored.done,true)
 assert.equal(scored.fear,g.fear-3)
 assert.deepEqual(scored.returns.map(r=>r.cards),[2,1])
 g.players[0].mask=true
 const masked=finish(g)
 assert.equal(masked.fear,g.fear-1)
 assert.equal(masked.returns[0].blocked,2)
})
test('A captain can owe five Fear at once. The last card can be allocated after a backup',async()=>{
 let g=row(fresh(2,2,'bird',{leaders:['Captain','Mystic']}),4,4)
 const p=active(g)
 for(let i=0;i<3;i++){
   g.camps[i].workers[0]=0
   g.camps[i].guardian=g.guardians.shift()
 }
 p.archaeologists=0;p.grey='camp:2:0'
 while(g.fear>1){p.play.push({type:'fear',id:'fear-'+(++g.serial)});g.fear--}
 g.active=1;row(g,4)
 g=step(step(g,'pass'),'pass')
 assert.deepEqual(g.pending.needs,[5,1])
 g=step(await resume(g),'returnFear:1')
 assert.equal(g.returns[0].tiles,5)
 assert.equal(g.returns[1].cards,1)
 await resume(g)
})
test('Volcano honours occupancy, level and site choices before destruction. Rediscovery takes the new idol',async()=>{
 let g=row(cleared(),6,5)
 discover(g,0,'site1-3')
 const other=discover(g,1,'site1-1')
 other.worker=1;g.players[1].archaeologists--
 discover(g,8,'site2-0')
 const top=g.lizard.spares[0],guard=g.sites[0].guardian
 g=step(g,'research:book:6:0')
 assert.equal(active(g).sacrificed,1)
 assert.equal(active(g).tablet,6)
 assert.equal(options(g).length,1)
 g=choose(await resume(g),/Site 1 /)
 assert.equal(g.pending.op,'drawPile')
 assert.equal(g.sites[0].guardian,guard)
 assert.equal(g.lizard.spares.length,4)
 g=choose(await resume(g),/2 compasses/)
 assert.deepEqual(g.lizard.eruptions,[{i:0,tile:'site1-3',guardian:guard}])
 assert.equal(g.sites[0].face,top)
 assert.equal(g.sites[0].tile,null)
 assert.equal(active(g).compass,10)
 assert.equal(scoreExpedition(active(g)).points.guardians,5)
 g.main=false
 const t=target(g,'site',0)
 assert.equal(t.cost,'compass compass compass car')
 const deck=g.siteDecks[0].slice()
 g=resolve(step(await resume(g),{...t,payment:0}))
 assert.equal(g.sites[0].tile,deck[0])
 assert.ok(g.sites[0].guardian&&g.sites[0].guardian!==guard)
 assert.equal(g.sites[0].worker,0)
})
test('Eruption handles all four leftover idols at the same location and keeps removed tiles out of circulation',async()=>{
 let g=cleared(fresh(4,4))
 const spares=g.lizard.spares.slice()
 for(let i=0;i<4;i++){
   g.active=i;row(g,6,5)
   discover(g,0,['el-site1-2','site1-0','el-site1-1','site1-1'][i],i%2===0)
   g=resolve(step(g,'research:book:6:0'))
   assert.equal(g.sites[0].face,spares[i])
   assert.equal(g.lizard.spares.length,3-i)
   await resume(g)
 }
})
test('The idol bridge cannot take a slotted idol. With no valid site the volcano consumes no spare',()=>{
 const g=row(cleared(),6,5)
 active(g).slots[0]='pair'
 g.sites[0].face=null
 assert.throws(()=>step(g,'research:book:6:0'))
 const paid=step(g,'research:book:6:1:pay0')
 assert.equal(active(paid).jewel,7)
 assert.equal(active(paid).coin,7)
 assert.equal(paid.pending.op,'volcano')
 assert.match(options(paid)[0].label,/no eligible/)
 assert.equal(resolve(paid).lizard.spares.length,4)
})
test('Two shared rows have independent bonuses, row 7 gives two Fear and the temple has its own costs and scores',async()=>{
 let g=cleared(fresh(5,4))
 for(const level of [5,7]){
   row(g,level-1)
   const before=g.fear
   g=step(g,'research:glass:'+level+':0')
   assert.equal(g.pending.op,'tales')
   assert.equal(options(g).length,4)
   assert.equal(g.fear,before-(level===7?2:0))
   g=step(await resume(g),options(g)[2].id)
   assert.equal(spaceInfo(g,level,0).choices.length,3)
   if(level===5)g=choose(g,/Row first/)
   else assert.notEqual(g.pending?.op,'order')
   g=resolve(g)
 }
 for(let i=0;i<4;i++){
   g.active=i;row(g,7,7)
   assert.deepEqual(researchRoutes(g).filter(r=>r.stack).map(r=>r.col),[1,2,3,4,5])
   g=step(g,'research:glass:8:0')
   assert.equal(active(g).jewel,6)
   assert.deepEqual(researchBreakdown(active(g)),{glass:[28,26,25,24][i],book:13,temple:0})
   g=resolve(await resume(g))
 }
 g.main=false
 g=step(g,'research:temple:0')
 assert.equal(active(g).coin,7)
 assert.equal(active(g).compass,7)
 assert.equal(active(g).tablet,6)
 assert.equal(active(g).arrowhead,7)
 assert.deepEqual(active(g).templeTiles,[11])
})
test('Reject damaged spare stacks, guardian state, site removals and incorrect arrival scores',()=>{
 for(const corrupt of [g=>g.lizard.revealed=true,g=>g.lizard.guardian=g.guardians[0],g=>g.lizard.spares.pop(),g=>g.lizard.eruptions.push({i:0,tile:'site1-0'}),g=>row(g,5),g=>{row(cleared(g),8);active(g).templeScore=23}]){
   const g=fresh()
   corrupt(g)
   assert.throws(()=>validate(position(g)))
 }
})
test('A spent Explorer snack remains tied to the location when its unoccupied site erupts',async()=>{
 let g=cleared(fresh(1,2,'bird',{leaders:['Explorer','Mystic']}))
 row(g,6,5)
 discover(g,0,'site1-6')
 active(g).snacks[2]='site:0'
 g=choose(step(g,'research:book:6:0'),/Site 1 /)
 g.main=false
 g=await resume(g)
 assert.match(target(g,'site',0).reason,/snack/)
 g.active=1
 assert.equal(target(g,'site',0).reason,'')
})
test('The temple does not occupy an island site for Bow and Arrows. A won guardian counts once',()=>{
 for(const won of [false,true]){
   let g=row(fresh(),4)
   if(won)g=cleared(g)
   const card=Object.values(allCards).find(d=>d.effect==='bow')
   const i=g.items.indexOf(card.id)
   if(i>=0)g.items.splice(i,1)
   else g.market[g.market.indexOf(card.id)]=null
   active(g).hand.push({id:card.id,type:'item'})
   g=step(g,'use:'+card.id)
   assert.equal(active(g).compass,8+Number(won))
   validate(position(g))
 }
})
