import {idolIndex} from '../engine/setup.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,actions,active} from '../engine/field.mjs'
import {spaceInfo,researchRoutes,researchBreakdown} from '../engine/research.mjs'
import {scoreExpedition} from '../engine/scoring.mjs'
import {allCards} from '../engine/catalogue.mjs'
import {validate,exportSave,readSave} from '../saves.mjs'

const fresh=(seed=42,n=4,config={},island='snake')=>start(n,seed,undefined,island,{me:true,track:'tree',...config})
const pos=g=>({game:g,n:g.players.length,i:g.active,s:g.seed,view:'Research',order:g.players.map(p=>p.colour)})
const choices=g=>actions(g).filter(a=>!a.free)
const routes=(g,token='glass',op)=>researchRoutes(g,op).filter(r=>r.token===token&&!r.stack)
async function restore(g){
 const h=(await readSave(new Blob([await exportSave(pos(g))]))).game
 assert.deepEqual(actions(h),actions(g))
 return h
}
function choose(g,pattern){
 const a=choices(g).find(a=>pattern.test(a.label))
 assert.ok(a,JSON.stringify([pattern.source,g.pending,choices(g).map(a=>a.label)]))
 return step(g,a.id)
}
function settle(g){
 for(let i=0;g.pending&&i<30;i++){
   validate(pos(g))
   g=step(g,choices(g).at(-1).id)
 }
 assert.equal(g.pending,null)
 validate(pos(g))
 return g
}
function at(g,glass,book=0){
 const p=active(g)
 for(const row of [3,5])if(p.book<row&&book>=row){
   g.tree[row].hidden.shift()
   p.idols++
 }
 Object.assign(p,{coin:12,compass:12,jewel:6,tablet:10,arrowhead:8,glass,glassCol:0,book,bookCol:0})
 g.main=false
 return g
}
function discover(g,i=0){
 const s=g.sites[i]
 s.tile=g.siteDecks[0].shift()
 s.face=null
 active(g).idols++
 return s
}
function card(g,zone){
 const id=g.artefacts.shift()
 active(g)[zone].push({id,type:'artefact'})
 return id
}
function lower(){
 const g=at(fresh(),2)
 discover(g)
 return step(g,'research:glass:3:0:bridge0')
}
function upper(right){
 const g=at(fresh(),4,3)
 if(right)active(g).won.push({id:g.guardians.shift(),used:false})
 return step(g,'research:glass:5:'+Number(right)+':pay0')
}
test('Both island sides, both pools and all seat counts deal the two stacks before island idols',()=>{
 for(const island of ['bird','snake'])for(const n of [2,3,4])for(const pool of ['base','el']){
   const g=fresh(11,n,{pool},island)
   const plain=start(n,11,undefined,island,{pool,me:true})
   const faces=x=>x.sites.flatMap(s=>[s.face,...s.hidden])
   assert.deepEqual([...g.tree[3].hidden,...g.tree[5].hidden,...faces(g)].slice(0,16),faces(plain))
   for(const row of [3,5]){
     assert.equal(g.tree[row].hidden.length,n)
     assert.deepEqual(g.tree[row].slots,[null,null,null,null])
   }
   assert.deepEqual(g.rescue,[])
   assert.deepEqual(g.siteDecks,plain.siteDecks)
   assert.equal(spaceInfo(g,2,0).choices.length,n===2?1:2)
   assert.deepEqual(spaceInfo(g,2,1).choices,[2])
   assert.equal(spaceInfo(g,4,0).choices.length,n)
   assert.equal(g.templeBonuses.length,n)
   validate(pos(g))
 }
})
test('Starting bridges stay on their ledges, row 3 merges, row 2 bonuses are local and copy no idol',async()=>{
 for(const col of [0,1]){
   let g=at(fresh(),1)
   active(g).glassCol=col
   assert.deepEqual(routes(g).map(r=>r.cost),[col?'tablet jewel':'tablet tablet arrowhead'])
   const sites=structuredClone(g.sites)
   g=step(g,'research:glass:2:'+col)
   assert.equal(choices(g).length,col?1:2)
   g=step(g,choices(g)[0].id)
   g=await restore(choose(g,/Row first/))
   assert.equal(g.pending.op,'treeCopy')
   g=settle(step(g,choices(g)[0].id))
   assert.deepEqual(g.sites,sites)
   assert.equal(active(g).idols,0)
   assert.equal(g.research.filter(Boolean).length,8)
   assert.deepEqual(routes(g).map(r=>r.cost),[col?'discard jewel':'coin compass arrowhead'])
   assert.equal(routes(g)[0].col,0)
 }
})
test('The glass offers only loose idols, optionally and once. Occupied pedestals stay taken',async()=>{
 const g=await restore(lower())
 assert.equal(choices(g).length,5)
 const skipped=settle(choose(g,/Skip/))
 assert.equal(active(skipped).idols,1)
 assert.ok(skipped.tree[3].slots.every(v=>v===null))
 const used=settle(choose(g,/Pedestal 2/))
 assert.equal(used.tree[3].slots[1],0)
 assert.equal(scoreExpedition(active(used)).points.idols,0)
 used.active=1
 at(used,2)
 discover(used,1)
 const h=await restore(step(used,'research:glass:3:0:bridge0'))
 assert.equal(choices(h).length,4)
 assert.ok(!choices(h).some(a=>/Pedestal 2/.test(a.label)))
 const p=active(used)
 p.idols--;p.slots[0]='coin'
 const blocked=step(used,'research:glass:3:0:bridge0')
 assert.equal(choices(blocked).length,1)
 assert.match(choices(blocked)[0].label,/no eligible/)
 assert.equal(active(settle(blocked)).slots[0],'coin')
})
test('Lower chamber guardian, discovered site and free artefact use normal effect choices',async()=>{
 const g=lower(),s=g.sites[0]
 s.guardian=g.guardians.shift()
 s.worker=0;active(g).archaeologists--
 const club=await restore(choose(g,/Pedestal 1/))
 assert.equal(club.pending.op,'club')
 const win=settle(choose(club,/Overcome/))
 assert.equal(active(win).won[0].id,s.guardian)
 assert.equal(win.sites[0].guardian,null)
 const site=choose(g,/Pedestal 2/)
 assert.ok(choices(site).some(a=>a.image===s.tile))
 const free=choose(g,/Pedestal 4/)
 const bought=await restore(step(free,choices(free)[0].id))
 assert.equal(active(bought).compass,active(g).compass)
 assert.equal(bought.pending.op,'first')
 assert.ok(active(bought).play.some(c=>c.id===g.market[0]))
})
test('Lower chamber item discount precedes the bottom draw. Either benefit can be skipped',async()=>{
 const g=choose(lower(),/Pedestal 3/)
 assert.equal(g.pending.op,'gear')
 const price=active(g).coin
 const a=choices(g)[0]
 const h=await restore(step(g,a.id))
 assert.equal(h.pending.op,'bottom')
 assert.equal(active(h).coin,price-Math.max(0,allCards[a.image].cost-2))
 assert.equal(active(h).deck.at(-1).id,a.image)
 assert.equal(active(choose(h,/Draw bottom/)).hand.at(-1).id,a.image)
 assert.equal(choose(g,/Skip/).pending.op,'bottom')
 assert.equal(active(settle(g)).coin,price)
})
test('Upper chamber payments discard or forfeit an unused boon without taking its effect',async()=>{
 const left=await restore(upper(false)),right=await restore(upper(true))
 assert.deepEqual([active(left).hand.length,active(left).tablet],[4,8])
 assert.deepEqual([active(right).hand.length,active(right).tablet],[5,8])
 assert.equal(active(right).won[0].used,true)
 assert.deepEqual(active(right).travelPool,[])
 assert.equal(choose(left,/Pedestal 1/).pending.op,'lantern')
 assert.equal(choose(choose(left,/Pedestal 1/),/Skip/).pending.op,'exile')
 assert.equal(choose(left,/Pedestal 2/).pending.op,'draw')
 assert.equal(active(settle(choose(right,/Pedestal 3/))).arrowhead,9)
 assert.equal(active(settle(choose(right,/Pedestal 4/))).jewel,7)
 assert.ok(!choices(left).some(a=>/Pedestal [34]/.test(a.label)))
 assert.ok(!choices(right).some(a=>/Pedestal [12]/.test(a.label)))
 const g=at(fresh(),4)
 active(g).won.push({id:g.guardians.shift(),used:true})
 assert.ok(routes(g)[1].missing.includes('turnBoon'))
 assert.throws(()=>step(g,'research:glass:5:1:pay0'))
})
test('The notebook takes one of the remaining idols on each visit, including duplicate faces and all eleven effects',async()=>{
 const seen=new Set()
 let duplicate=false
 for(let seed=1;seed<150&&(seen.size<13||!duplicate);seed++)for(const row of [3,5]){
   const g=at(fresh(seed,4,{pool:'el'}),row,row-1)
   const h=await restore(step(g,'research:book:'+row+':0:'+(row===3?'bridge0':'pay0')))
   const hidden=g.tree[row].hidden
   if(new Set(hidden).size<hidden.length)duplicate=true
   assert.equal(h.pending.op,'treeIdol')
   assert.deepEqual(choices(h).map(a=>a.image),hidden)
   for(const [i,a] of choices(h).entries()){
     seen.add(a.image)
     const next=step(h,a.id)
     assert.deepEqual(next.tree[row].hidden,hidden.filter((_,k)=>k!==i))
     assert.equal(active(next).idols,active(g).idols+1)
     assert.equal(scoreExpedition(active(next)).points.idols,3*active(next).idols)
     if(a.image==='me-idol-3'){
       assert.equal(active(next).tablet,active(h).tablet+2)
       assert.equal(next.fear,h.fear-1)
     }
     if(a.image==='me-idol-1')assert.equal(next.pending.op,'idolTile')
     if(next.pending)await restore(next)
     settle(next)
   }
 }
 assert.equal(seen.size,13)
 assert.equal(new Set([...seen].map(idolIndex)).size,11)
 assert.ok(duplicate)
})
test('Artefact gate accepts hand and play only, consumes the exact card once and applies discounts',async()=>{
 for(const token of ['glass','book']){
   const g=at(fresh(),token==='glass'?5:6,5)
   const deck=card(g,'deck')
   assert.ok(routes(g,token)[0].missing.includes('exileArtefact'))
   assert.throws(()=>step(g,'research:'+token+':6:0:pay0'))
   const hand=card(g,'hand'),play=card(g,'play')
   assert.deepEqual(routes(g,token)[0].fares.map(f=>f.ids[0]),[hand,play])
   assert.deepEqual(routes(g,token,'idolResearch')[0].due,['exileArtefact','coin'])
   for(const [i,id] of [hand,play].entries()){
     const h=await restore(step(g,'research:'+token+':6:0:pay'+i))
     const p=active(h)
     assert.deepEqual(h.exile,[id])
     assert.equal(p.coin,11);assert.equal(p.jewel,5)
     assert.ok(p.deck.some(c=>c.id===deck))
     assert.ok([...p.play,...p.hand].some(c=>c.id===(i?hand:play)))
     assert.equal(h.pending.op,token==='glass'?'bottom':'promote')
     settle(h)
   }
 }
})
test('Journal waives the gate and the Journalist can unlock both early tile levels with the notebook',async()=>{
 let g=at(fresh(1,2,{pool:'el',leaders:['Journalist','Captain']}),5,5)
 g.pending={op:'journal',kind:'effect',title:'Journal'}
 assert.deepEqual(routes(g,'book','journal')[0].due,[])
 g=settle(choose(g,/Notebook/))
 assert.equal(active(g).book,6)
 assert.equal(active(g).coin,12)
 assert.deepEqual(g.exile,[])
 const tiles=()=>researchRoutes(g).filter(r=>r.stack)
 assert.deepEqual(tiles().map(r=>r.points),[2,2,2])
 at(g,6,7)
 assert.deepEqual(tiles().map(r=>r.points),[6,6,2,2,2])
 const h=await restore(step(g,'research:temple:4:pay0'))
 assert.deepEqual(active(h).templeTiles,[2])
 assert.equal(active(h).tablet,9)
 assert.equal(active(h).coin,10)
})
test('Upper branches have separate bonuses. Arrival order awards 27, 25, 24 and 23 points',async()=>{
 let g=fresh()
 const branch=at(fresh(),6)
 active(branch).won.push({id:branch.guardians.shift(),used:true})
 const reward=choose(step(branch,'research:glass:7:1'),/Row first/)
 assert.equal(reward.pending.op,'restoreBoon')
 assert.equal(active(choose(reward,/Refresh|Restore/)).won[0].used,false)
 assert.ok(spaceInfo(reward,7,0).face&&!spaceInfo(reward,7,1).face)
 for(let i=0;i<4;i++){
   g.active=i;at(g,7,7)
   g=await restore(step(g,'research:glass:8:0'))
   assert.equal(g.pending.op,'templeBonus')
   assert.equal(researchBreakdown(active(g)).glass,[27,25,24,23][i])
   assert.equal(researchBreakdown(active(g)).book,13)
   g=settle(g)
 }
 assert.equal(g.templeBonuses.length,0)
 g.main=false
 const top=researchRoutes(g).find(r=>r.points===11)
 assert.equal(top.cost,'compass arrowhead plane tablet jewel')
 g=settle(step(g,top.id+':pay0'))
 assert.deepEqual(active(g).templeTiles,[11])
})
test('An Expedition Leaders Pedestal card remains separate from an occupied chamber',async()=>{
 let g=at(fresh(1,2,{pool:'el'}),2)
 discover(g);discover(g,1)
 active(g).idols--;active(g).slots[0]='coin'
 g=settle(choose(step(g,'research:glass:3:0:bridge0'),/Pedestal 2/))
 g.pending={op:'pedestal',kind:'effect',title:'Pedestal'}
 g=settle(choose(await restore(g),/Remove idol/))
 assert.equal(active(g).offered,1)
 assert.equal(active(g).sacrificed,1)
 assert.equal(g.tree[3].slots[1],0)
})
test('Invalid stacks, duplicate claims, wrong owners and invented pending choices fail validation',()=>{
 for(const change of [g=>g.tree[3].hidden.pop(),g=>g.tree[5].hidden.reverse(),
   g=>g.tree[3].slots[0]=0,g=>g.tree[3].slots[1]=1,g=>active(g).offered=0,
   g=>g.pending={kind:'effect',op:'treeIdol',row:5,title:'Fake'}]){
   const g=settle(choose(lower(),/Pedestal 2/))
   change(g)
   assert.throws(()=>validate(pos(g)))
 }
})
