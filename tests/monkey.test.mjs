import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,actions,active,target} from '../engine/field.mjs'
import {bookPosition} from '../engine/temples.mjs'
import {researchRoutes,researchBreakdown,spaceInfo} from '../engine/research.mjs'
import {allCards} from '../engine/catalogue.mjs'
import {scoreExpedition} from '../engine/scoring.mjs'
import {exportSave,readSave,validate} from '../saves.mjs'

const setup=(seed=42,board='bird',n=2,options={})=>start(n,seed,undefined,board,{pool:'el',track:'monkey',...options})
const position=g=>({game:g,n:g.players.length,i:g.active,s:g.seed,view:'Research',order:g.players.map(p=>p.colour)})
const resume=async g=>(await readSave(new Blob([await exportSave(position(g))]))).game
const routes=(g,op='standard')=>researchRoutes(g,op)
const decisions=g=>actions(g).filter(a=>!a.free)
const choose=(g,pattern)=>{
 const choice=decisions(g).find(a=>pattern.test(a.label))
 assert.ok(choice,JSON.stringify([pattern.source,g.pending,decisions(g).map(a=>a.label)]))
 return step(g,choice.id)
}
function rich(glass,glassCol=0,book=0,bookCol=0,g=setup()){
 Object.assign(active(g),{glass,glassCol,book,bookCol,coin:8,tablet:8,arrowhead:8,jewel:8,compass:8})
 // Account for hidden bonuses already taken on the way to these positions.
 for(const row of [3,5]){
   const used=g.players.reduce((n,p)=>n+Number(p.glass>=row)+Number(p.book>=(row===3?3:6)),0)
   g.monkeyBonuses[row].splice(Math.max(0,g.players.length-used))
 }
 return g
}
function give(g,id){
 const stack=g.assistants.find(s=>s.includes(id))
 stack.splice(stack.indexOf(id),1)
 active(g).assistants.push({id,gold:false,used:true})
}
test('Monkey setup keeps island travel, removes rescue and reserves one seeded artefact before the archive',()=>{
 assert.throws(()=>start(2,1,undefined,'bird',{track:'monkey'}))
 assert.throws(()=>start(2,1,undefined,'monkey'))
 for(const board of ['snake','bird'])for(const n of [2,3,4])for(let seed=0;seed<12;seed++){
   const options={leaders:['Professor','Explorer','Mystic','Captain'].slice(0,n)}
   const g=setup(seed,board,n,options)
   assert.deepEqual(g,setup(seed,board,n,options))
   assert.equal(g.rescue.length,0)
   assert.deepEqual(g.assistants.map(s=>s.length),[5,5,5])
   assert.deepEqual([g.monkeyBonuses[3],g.monkeyBonuses[5],g.templeBonuses].map(s=>s.length),[n,n,n])
   const id=g.monkeyArtefact
   assert.equal(allCards[id].cost,3)
   assert.equal(allCards[id].type,'artefact')
   assert.ok(![...g.market,...g.artefacts,...active(g).archive].includes(id))
   const printed=start(n,seed,undefined,board,{pool:'el',...options})
   for(let i=0;i<12;i++)assert.equal(target(g,'site',i).cost,target(printed,'site',i).cost)
   validate(position(g))
 }
})
test('Exact bridge connections and both ways into the same hidden stack',()=>{
 const connected=(level,col)=>routes(rich(level,col)).filter(r=>r.token==='glass'&&!r.stack).map(r=>r.cost)
 assert.deepEqual(connected(0,0),['compass tablet tablet','jewel','compass arrowhead'])
 assert.deepEqual(connected(1,0),['coin jewel'])
 assert.deepEqual(connected(1,1),['coin jewel','compass tablet arrowhead'])
 assert.deepEqual(connected(1,2),['compass tablet arrowhead','tablet jewel'])
 assert.deepEqual(connected(2,0),['car arrowhead'])
 assert.deepEqual(connected(2,1),['car arrowhead','ship tablet tablet'])
 assert.deepEqual(connected(2,2),['ship tablet tablet'])
 assert.deepEqual(connected(6,0),['plane arrowhead arrowhead'])
 assert.deepEqual(connected(6,1),['plane arrowhead arrowhead','plane tablet jewel'])
 assert.deepEqual(connected(7,1),['coin coin tablet jewel'])
 assert.deepEqual(routes(rich(3,0,2,1),'journal').map(r=>r.due),[[]])
})
test('Glass and notebook can each take a tile. The same stack can then be crossed empty',async()=>{
 let g=rich(2,1,2,1)
 assert.equal(spaceInfo(g,3,0).face,undefined)
 assert.deepEqual(spaceInfo(g,3,0).choices,[])
 g=step(g,'research:glass:3:0:bridge0:pay0')
 assert.equal(active(g).arrowhead,7)
 assert.equal(active(g).play.length,1)
 assert.equal(g.pending.op,'monkeyBonus')
 g=choose(await resume(g),/tablet/)
 assert.deepEqual(g.monkeyBonuses[3],['bonus0'])
 g=choose(await resume(g),/Row first/)
 assert.equal(active(g).tablet,9)
 assert.equal(active(g).compass,9)
 g.main=false
 g=step(g,'research:book:3:0:bridge1:pay0')
 assert.equal(active(g).tablet,7)
 g=choose(choose(g,/Exile/),/Bonus first/)
 assert.equal(g.pending.op,'exile')
 g=choose(g,/Skip/)
 assert.equal(active(g).coin,11)
 assert.deepEqual(g.monkeyBonuses[3],[])
 g.main=false;g.active=1
 g=step(rich(2,0,0,0,g),'research:glass:3:0:bridge0:pay0')
 assert.equal(g.pending,null)
 assert.equal(active(g).compass,9)
 await resume(g)
})
test('The artefact stays on the board through activation or skipping, including round-long powers',async()=>{
 let g
 for(let seed=0;seed<500;seed++){
   g=setup(seed)
   if(allCards[g.monkeyArtefact].effect==='arrowhead mask')break
 }
 g=step(rich(3,0,0,0,g),'research:glass:4:0')
 assert.equal(active(g).tablet,6)
 assert.equal(g.pending.op,'fixedArtefact')
 assert.equal(choose(g,/Skip/).players[0].mask,undefined)
 g=choose(await resume(g),/Use/)
 assert.equal(active(g).mask,true)
 assert.equal(active(g).tablet,6)
 assert.equal(active(g).arrowhead,8)
 assert.equal(scoreExpedition(active(g)).points.artefacts,0)
 assert.equal(active(g).play.length,0)
 await resume(g)
})
test('Both notebook spaces fit beside the artefact, and the glass counts only once',async()=>{
 let g=rich(4,0,3)
 assert.throws(()=>step(g,'research:book:4:2'))
 g=step(g,'research:book:4:1')
 assert.equal(active(g).jewel,7)
 assert.equal(bookPosition(active(g)),'4a')
 g=choose(await resume(g),/Recruit/)
 g.main=false
 g=step(g,'research:book:4:2')
 assert.equal(bookPosition(active(g)),'4b')
 assert.equal(active(g).compass,9)
 assert.equal(active(g).arrowhead,7)
 assert.deepEqual(researchBreakdown(active(g)),{glass:5,book:4,temple:0})
 assert.ok(!routes(g).some(r=>r.token==='book'))
 g.main=false
 g=step(await resume(g),'research:glass:5:0')
 assert.equal(g.pending.stack,5)
 assert.equal(active(g).jewel,6)
 assert.equal(active(g).coin,7)
 assert.equal(active(g).tablet,6)
})
test('The notebook can activate an occupied level I site, leaving its worker in place',async()=>{
 let g=rich(5,0,5,2)
 const s=g.sites[0]
 s.tile=g.siteDecks[0].splice(g.siteDecks[0].indexOf('site1-6'),1)[0]
 s.face=null;s.worker=1
 g.players[1].archaeologists--;g.players[1].idols++
 g=step(g,'research:book:5:0')
 g=choose(choose(await resume(g),/coin/),/Row first/)
 assert.equal(g.pending.op,'binoculars')
 g=choose(await resume(g),/Site 1/)
 assert.equal(active(g).jewel,8)
 assert.equal(g.sites[0].worker,1)
 assert.equal(researchBreakdown(active(g)).book,7)
})
test('Use a supply assistant once, skip without rotating, and rotate a paid trade only on acceptance',async()=>{
 let g=step(rich(1,1),'research:glass:2:0')
 const stacks=structuredClone(g.assistants)
 assert.deepEqual(choose(g,/Skip/).assistants,stacks)
 const use=id=>step(g,decisions(g).find(a=>a.image===id).id)
 const simple=use('assistant1')
 assert.equal(simple.assistants[2].at(-1),'assistant1')
 assert.equal(active(simple).tablet,9)
 const paid=use('assistant2')
 assert.deepEqual(choose(paid,/Skip/).assistants,stacks)
 assert.equal(choose(await resume(paid),/arrowhead/).assistants[1].at(-1),'assistant2')
})
test('Discard is compulsory, and with two assistants only an upgrade is available',async()=>{
 let g=rich(5)
 give(g,'assistant1');give(g,'assistant2')
 const a=actions(g).filter(a=>a.id.startsWith('research:glass:6:0'))
 assert.equal(a.length,active(g).hand.length)
 g=step(g,a[2].id)
 assert.equal(active(g).play[0].id,a[2].trip.pay.discard)
 assert.equal(active(g).jewel,7)
 assert.equal(decisions(g).length,2)
 assert.ok(decisions(g).every(a=>a.label.startsWith('Upgrade')))
 g=choose(await resume(g),/Upgrade/)
 assert.equal(active(g).assistants[0].gold,true)
 assert.equal(active(g).assistants[0].used,false)
 const empty=rich(5)
 active(empty).hand=[]
 assert.ok(!actions(empty).some(a=>a.id.startsWith('research:glass:6:0')))
})
test('A free action between the two refreshes cannot refresh the same assistant twice',async()=>{
 let g=rich(6,1,6)
 give(g,'assistant1');give(g,'assistant2')
 g=step(g,'research:book:6:1')
 g=choose(g,/tablet/)
 g=step(g,'assist:assistant1')
 assert.equal(active(g).assistants[0].used,true)
 g=await resume(g)
 assert.deepEqual(decisions(g).map(a=>a.image).filter(Boolean),['assistant2'])
 g=choose(g,/Refresh/)
 assert.deepEqual(active(g).assistants.map(a=>a.used),[true,false])
})
test('Temple tiles unlock separately. A purchase leaves both tokens in place',()=>{
 for(const [row,columns] of [[5,[]],[6,[3,4,5]],[7,[1,2,3,4,5]],[8,[0,1,2,3,4,5]]]){
   const g=rich(row)
   assert.deepEqual(routes(g).filter(r=>r.stack).map(r=>r.col),columns)
   if(row===5)continue
   const paid=step(g,'research:temple:5')
   assert.equal(active(paid).glass,row)
   assert.equal(active(paid).coin,7)
   assert.equal(active(paid).arrowhead,7)
   assert.equal(paid.temple[5].count,1)
   assert.deepEqual(active(paid).templeTiles,[2])
   assert.throws(()=>step(paid,'research:temple:5'))
 }
})
test('A pilot, travel pool and discounted plane payments all respect the bridge cost',()=>{
 let g=rich(6,1)
 const flight=actions(g).find(a=>a.id.startsWith('research:glass:7:1')&&a.trip.pay.ids.includes('pilot0'))
 assert.equal(active(step(g,flight.id)).coin,6)
 active(g).coin=1
 assert.deepEqual(routes(g)[0].missing,['plane'])
 active(g).travelPool.push('plane')
 g.pending={op:'blade',kind:'effect',title:'Discount'}
 const a=decisions(g).find(a=>a.trip)
 g=step(g,a.id)
 assert.equal(active(g).arrowhead,7)
 assert.deepEqual(active(g).travelPool,[])
})
test('Four arrivals, notebook final step and separate scores survive a backup',async()=>{
 let g=setup(11,'snake',4)
 for(let i=0;i<4;i++){
   g.active=i;g.main=false
   g=step(rich(7,0,7,0,g),'research:book:7:0:pay0')
   assert.equal(bookPosition(active(g)),7)
   g=step(g,decisions(g)[0].id)
   g.main=false
   g=step(g,'research:glass:8:0')
   assert.equal(g.pending.op,'templeBonus')
   assert.deepEqual(researchBreakdown(active(g)),{glass:[23,21,20,19][i],book:16,temple:0})
   while(g.pending)g=step(await resume(g),decisions(g).at(-1).id)
 }
 assert.equal(g.templeBonuses.length,0)
 await resume(g)
})
test('Reject a substituted fixed card, extra bonuses or invalid notebook position',()=>{
 for(const corrupt of [g=>g.monkeyArtefact=g.artefacts[0],g=>g.monkeyBonuses[5].push('bonus0'),g=>active(g).bookCol=0,g=>active(g).book=6]){
   const g=rich(4,0,5,2)
   corrupt(g)
   assert.throws(()=>validate(position(g)))
 }
})
