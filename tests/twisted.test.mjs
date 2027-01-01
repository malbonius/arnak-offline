import test from 'node:test'
import assert from 'node:assert/strict'
import {start,actions,step,targets,payments,active} from '../engine/field.mjs'
import {assistantPower,assistantText,bonusEffect} from '../engine/research.mjs'
import {idolIndex,idolArt,idolEffects} from '../engine/setup.mjs'
import {twistedSupply} from '../engine/twisted-setup.mjs'
import {reviewStep} from '../turn-review.mjs'
import {validate,exportSave,readSave} from '../saves.mjs'
import {sets} from '../art-index.mjs'

const game=(seed=42,config={})=>start(2,seed,undefined,'bird',{tp:true,...config})
const record=g=>({game:g,s:g.seed,n:g.players.length,order:g.players.map(p=>p.colour),i:g.active,view:'Board'})
const resume=async g=>(await readSave(new Blob([await exportSave(record(g))]))).game
const decide=(g,i=0)=>step(g,actions(g).filter(a=>!a.free)[i].id)
const pending=(g,op)=>{g.pending={kind:'effect',op,title:op};return g}
function claim(g,id){
 const deck=g.assistants.find(s=>s.includes(id))||g.guardians
 assert.ok(deck.includes(id))
 deck.splice(deck.indexOf(id),1)
}
function win(g,i,used=false){
 const id='tp-guardian-'+i
 claim(g,id)
 active(g).won.push({id,used})
 return id
}
function ready(i,gold=false){
 const g=game(),id='tp-assistant'+i
 claim(g,id)
 active(g).assistants.push({id,gold,used:false})
 return g
}
const use=g=>step(g,'assist:'+active(g).assistants[0].id)
test('Twisted Paths is opt-in and off preserves the seeded base deal',()=>{
 const g=game(42,{tp:false})
 delete g.options.tp
 assert.deepEqual(g,start(2,42))
 assert.throws(()=>game(42,{tp:1}))
 assert.throws(()=>start(2,42,undefined,'bird',{tp:true,leaders:['Captain','Explorer']}))
})
test('The live supply matches the Spider preview with each combination of earlier packs',()=>{
 for(const pool of ['base','el'])for(const me of [false,true])for(const encounters of [false,true]){
   const g=game(137,{pool,me,encounters}),el=pool==='el'
   assert.equal(g.guardians.length,19+5*el+3*me)
   assert.equal(g.assistants.flat().length,20+3*el+4*me)
   assert.ok(Math.max(...g.assistants.map(s=>s.length))-Math.min(...g.assistants.map(s=>s.length))<=1)
   assert.deepEqual(g.siteDecks.map(s=>s.length),[12+5*el+4*encounters,8+3*el+Number(encounters)])
   const {idols,bonuses}=twistedSupply('spider',{pool,me})
   for(const id of g.sites.flatMap(s=>[s.face,...s.hidden])){
     assert.ok(idols.includes(id));idols.splice(idols.indexOf(id),1)
   }
   for(const id of [...g.templeBonuses,...g.research.filter(Boolean).map(r=>r.face)]){
     assert.ok(bonuses.includes(id));bonuses.splice(bonuses.indexOf(id),1)
   }
   validate(record(g))
 }
})
test('All eight assistants have two usable faces with matching artwork',()=>{
 const silver=['upgrade','compass','coinShip','compassBoot','coinBoot','coinCar','tablet','fear arrowhead']
 const gold=['tablet tablet','bottom','compassesShips','bootJewel','compass plane','compassesCars','arrowhead','tablet exile']
 for(let i=0;i<8;i++){
   const id='tp-assistant'+i
   assert.equal(sets.tp.parts[id].reverse,'tp-gold-assistant'+i)
   for(const side of [false,true]){
     assert.equal(assistantPower(id,side),(side?gold:silver)[i])
     const g=ready(i,side)
     active(g).tablet=1
     const a=actions(g).find(a=>a.id==='assist:'+id)
     assert.ok(a.free&&a.label.includes(assistantText(id,side)))
     const h=use(g)
     assert.ok(active(h).assistants[0].used&&!h.main)
     assert.ok(!actions(h).some(x=>x.id===a.id))
   }
 }
})
test('Assistant travel alternatives award exactly the printed resource or icons',()=>{
 for(const [i,gold,key,icon,n] of [[2,false,'coin','ship',1],[2,true,'compass','ship',2],[3,false,'compass','boot',1],
   [4,false,'coin','boot',1],[5,false,'coin','car',1],[5,true,'compass','car',2]]){
   const g=use(ready(i,gold))
   const cash=active(decide(g)),ride=active(decide(g,1))
   assert.equal(cash[key],active(g)[key]+n)
   assert.deepEqual(cash.travelPool,[])
   assert.deepEqual(ride.travelPool,Array(n).fill(icon))
   assert.equal(ride[key],active(g)[key])
 }
 const pilot=active(use(ready(4,true)))
 assert.deepEqual(pilot.travelPool,['plane'])
 assert.equal(pilot.compass,1)
})
test('Gold boot trade requires payment and cannot reuse spent travel',()=>{
 const g=ready(3,true),p=active(g)
 p.coin=0;p.hand=[]
 assert.ok(!actions(g).some(a=>a.id.startsWith('assist:')))
 p.travelPool=['boot']
 const result=active(decide(use(g)))
 assert.equal(result.jewel,1)
 assert.deepEqual(result.travelPool,[])
})
test('A bottom draw locks undo only after the actual draw',async()=>{
 const g=ready(1,true),h=use(g),last=active(g).deck.at(-1)
 assert.equal(reviewStep(g,h,'assist:tp-assistant1').lock,false)
 const restored=await resume(h),out=decide(restored)
 assert.deepEqual(active(out).hand.at(-1),last)
 assert.ok(reviewStep(restored,out,'resolve:bottom:0').lock)
 assert.equal(active(out).deck.length,0)
})
test('The eighth assistant gives Fear with an arrowhead or a tablet and optional exile',()=>{
 const h=use(ready(7))
 assert.equal(active(h).play.at(-1).type,'fear')
 assert.equal(active(h).arrowhead,1)
 const g=use(ready(7,true))
 assert.equal(active(g).tablet,1)
 assert.equal(g.pending.op,'exile')
 assert.equal(active(decide(g)).hand.length,4)
})
test('Both levels of supply sites grant their resources, copy a face and keep all stacks intact',()=>{
 for(const [tile,key,n,gold] of [['tp-site1-0','compass',1,true],['tp-site1-1','tablet',1,false],
   ['tp-site2-0','jewel',1,true],['tp-site2-1','arrowhead',2,false]]){
   const g=game(),id='tp-assistant6',i=tile.includes('site1')?0:8
   claim(g,id);g.assistants[0].unshift(id)
   Object.assign(g.sites[i],{tile,face:null,hidden:[]})
   active(g).travelPool=['plane','plane']
   const cmd=targets(g).find(t=>t.type==='site'&&t.i===i)
   const h=step(g,{...cmd,payment:0})
   assert.equal(h.pending.op,gold?'wine':'coconut')
   assert.equal(active(h)[key],active(g)[key]+n)
   if(i===0&&!gold)assert.equal(active(h).coin,active(g).coin+1)
   const copy=actions(h).find(a=>a.image===id&&!a.free)
   assert.equal(copy.goldFace,gold)
   const out=step(h,copy.id)
   const reward=gold?'arrowhead':'tablet'
   assert.equal(active(out)[reward],active(h)[reward]+1)
   assert.deepEqual(out.assistants,g.assistants)
   assert.equal(active(out).assistants.length,0)
 }
})
test('Guardian payments include the printed discard and travel requirements',()=>{
 for(const [i,cost] of ['car compass arrowhead','ship compass arrowhead','discard jewel','boot boot tablet'].entries()){
   const id='tp-guardian-'+i,g=game(),p=active(g)
   claim(g,id)
   Object.assign(g.sites[0],{guardian:id,tile:'site1-2',face:null,worker:0})
   p.archaeologists--
   Object.assign(p,{tablet:1,compass:1,arrowhead:1,jewel:1,travelPool:['plane','plane']})
   const t=targets(g).find(t=>t.type==='guard')
   assert.equal(t.cost,cost)
   const payment=payments(g,t).findIndex(o=>o.ids.every(id=>id.startsWith('pool')))
   assert.ok(payment>=0)
   const h=step(g,{...t,payment})
   assert.deepEqual(active(h).won,[{id,used:false}])
   assert.equal(active(h).play.length,i===2?1:0)
   if(i===2)assert.equal(active(h).jewel,0)
 }
})
test('A double travel boon pays two icons together or retains one until turn end',()=>{
 for(const [i,icon] of ['car','ship'].entries()){
   const g=game(),id=win(g,i),p=active(g)
   p.hand=[];p.coin=0
   const both=payments(g,{cost:icon+' '+icon})
   assert.deepEqual(both.map(o=>o.ids),[[id]])
   assert.deepEqual(both[0].spare,[])
   assert.equal(payments(g,{cost:i?'car':'ship'}).length,0)
   const t=targets(g).find(t=>t.type==='camp'&&t.i===0&&t.slot===0)
   const h=step(g,{...t,payment:0})
   assert.equal(active(h).won[0].used,true)
   assert.deepEqual(active(h).travelPool,[icon])
   assert.deepEqual(step(h,'end').players[0].travelPool,[])
 }
})
test('Coin and draw boons can be restored, and Burial Sands doubles both travel icons',()=>{
 for(const i of [2,3]){
   const g=game(),id=win(g,i)
   const used=step(g,id+(i===2?':draw':':gain'))
   assert.equal(i===2?active(used).hand.length:active(used).coin,i===2?6:3)
   assert.ok(active(used).won[0].used)
   assert.equal(active(decide(pending(used,'restoreBoon'))).won[0].used,false)
 }
 const g=game(12,{encounters:true})
 win(g,1)
 const out=decide(pending(g,'doubleBoon'))
 assert.deepEqual(active(out).travelPool,Array(4).fill('ship'))
 assert.ok(active(out).won[0].used)
})
test('Twisted idol and bonus identifiers do not collide with earlier tiles',()=>{
 for(const [i,op] of ['restoreBoon','fear arrowhead','coinOrCompass'].entries()){
   const face='tp-idol-'+i
   assert.equal(idolArt(idolIndex(face)),face)
   assert.equal(idolEffects[idolIndex(face)],op)
 }
 for(const [i,op] of ['coinOrCompass','restoreBoon','coconut'].entries())assert.equal(bonusEffect('tp-bonus-'+i),op)
 assert.equal(bonusEffect('bonus2'),'draw')
})
test('A staged discovery resumes after an idol choice and pauses again before the guardian',async()=>{
 for(let seed=1;seed<1000;seed++){
   const g=game(seed),i=g.sites.findIndex(s=>s.level===1&&s.face==='tp-idol-2')
   if(i<0||!g.siteDecks[0][0].startsWith('tp-'))continue
   active(g).compass+=3;g.supply.compass-=3
   const t=targets(g).find(t=>t.type==='site'&&t.i===i)
   if(!payments(g,t).length)continue
   const h=await resume(step(g,{...t,payment:0},{staged:true}))
   assert.equal(h.pending.op,'coinOrCompass')
   const paid=decide(h,1)
   assert.equal(paid.pending.stage,'idol')
   assert.equal(active(paid).compass,1)
   const site=await resume(step(paid,'reveal:idol'))
   assert.ok(['wine','coconut'].includes(site.pending.op))
   assert.ok(!site.sites[i].guardian)
   const skip=actions(site).find(a=>a.label==='Skip effect')
   const complete=step(site,skip.id)
   assert.equal(complete.pending.stage,'site')
   assert.ok(step(complete,'reveal:site').sites[i].guardian)
   return
 }
 assert.fail('Expected a seeded Twisted Paths discovery')
})
test('Saves reject changed component sets and substituted bonus tiles',()=>{
 const g=game()
 g.options.tp=false
 assert.throws(()=>validate(record(g)))
 const h=game()
 const tile=h.research.find(Boolean)
 tile.face=tile.face==='tp-bonus-2'?'tp-bonus-1':'tp-bonus-2'
 assert.throws(()=>validate(record(h)))
})
