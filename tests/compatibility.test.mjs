import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {start,step,actions} from '../engine/field.mjs'
import {finalResults} from '../engine/scoring.mjs'
import {validate,exportSave,readSave} from '../saves.mjs'
const order=['Blue','Red','Green','Yellow']
// Complete JSON deals from 1.0.4 with seed 42, normal colour order and 2, 3 and 4 seats.
const legacy={
  "bird": [
    "7187127b71f1414c3e75b7f074beee92331c45830cc793acb05cc3b21b5c1f07",
    "0ffba16836d0460c08a6cd3dee429826c90c6cb7b9a42249386e94f144678c56",
    "c2d791311bfba3ec64f30a452db3272b541eb4172b5d06d9c6a1dece49a87840"
  ],
  "snake": [
    "d38b5bb3614424e4a00e4ee9e67bb54f9497fd431e59e186df95131f512e04b3",
    "e28a0581aba06bf5550e902725c6c21f0820f593a60b869248c1a7669f313431",
    "be76d9188a96772355792884bdc02f7f17c98ae6ac88de51659e2bf4f10affed"
  ]
}
for(const board of Object.keys(legacy))for(const n of [2,3,4]){
 test('Original '+board+' deal · '+n+' players',()=>{
   const {options,...deal}=start(n,42,order.slice(0,n),board)
   assert.equal(options.pool,'base')
   assert.equal(createHash('sha256').update(JSON.stringify(deal)).digest('hex'),legacy[board][n-2])
 })
}
for(const track of ['bird','snake','monkey','lizard']){
 const board=track==='bird'?'bird':'snake'
 const create=()=>start(2,42,order.slice(0,2),board,{pool:'el',track})
 const inspect=g=>validate({game:g,n:2,s:42,i:0,order:order.slice(0,2),view:'Board'})
 const first=track==='lizard'?28:23
 test(track+' · reject spurious arrivals, duplicate scores and extra bonuses',()=>{
   const g=create()
   inspect(g)
   g.players[0].templeScore=first
   assert.throws(()=>inspect(g))
   delete g.players[0].templeScore
   g.templeBonuses.push('bonus1')
   assert.throws(()=>inspect(g))
   g.templeBonuses.pop()
   if(g.research.some(Boolean)){
     const token=g.research.find(Boolean),face=token.face
     token.face=face==='bonus1'?'bonus0':'bonus1'
     assert.throws(()=>inspect(g))
     token.face=face
   }
   if(g.lizard){
     g.players[0].won.push({id:g.lizard.guardian,used:false})
     Object.assign(g.lizard,{guardian:null,revealed:true})
   }
   g.players.forEach((p,i)=>Object.assign(p,{glass:8,glassCol:0,templeScore:first-2*i}))
   g.templeBonuses=[]
   if(g.monkeyBonuses)g.monkeyBonuses={3:[],5:[]}
   inspect(g)
   g.players[1].templeScore=first
   assert.throws(()=>inspect(g))
 })
 test(track+' · exact tie, research points and footprint priority',()=>{
   const g=create()
   g.round=5
   g.done=true
   const [a,b]=g.players
   assert.equal(finalResults(g).winners.length,2)
   a.glass=2
   b.templeTiles=[track==='monkey'?3:2]
   assert.equal(finalResults(g).reason,'research')
   assert.equal(finalResults(g).winners[0].seat,1)
   Object.assign(a,{glass:8,templeScore:first-2,templeTiles:[2]})
   Object.assign(b,{glass:8,templeScore:first,templeTiles:[]})
   assert.equal(finalResults(g).reason,'arrival')
   assert.equal(finalResults(g).winners[0].seat,2)
 })
}

test('A pending shared bonus cannot switch rows or take the same tile twice',()=>{
 const g=start(2,42,order.slice(0,2),'snake',{pool:'el'})
 const indices=g.research.map((face,i)=>face?i:null).filter(i=>i!==null).slice(-2)
 g.pending={kind:'effect',op:'tales',indices,title:'Choose a research bonus',row:'fear'}
 const inspect=()=>validate({game:g,n:2,s:42,i:0,order:order.slice(0,2),view:'Research'})
 inspect()
 g.pending.indices=[indices[0],indices[0]]
 assert.throws(inspect)
 g.pending.indices=[0,1]
 assert.throws(inspect)
})

for(const track of ['bird','snake','monkey','lizard','waterfall','tree']){
 test(track+' · a hidden temple bonus may only leave its stack on arrival',()=>{
   const board=track==='snake'?'snake':'bird'
   const g=start(3,62,undefined,board,{pool:'el',track,me:true,encounters:true})
   const check=()=>validate({game:g,n:3,s:62,i:0,order:order.slice(0,3),view:'Research'})
   check()
   const tile=g.templeBonuses.pop()
   assert.throws(check)
   g.templeBonuses.push(tile)
   g.pending={op:'templeBonus',kind:'effect',title:'Choose a tile'}
   assert.throws(check)
 })
}
for(const board of ['bird','snake']){
 test(board+' · reject invalid columns even when research is unavailable',()=>{
   const g=start(2,42,undefined,board)
   const check=()=>validate({game:g,n:2,s:42,i:0,order:order.slice(0,2),view:'Research'})
   const p=g.players[1]
   p.glass=1;p.book=1
   check()
   for(const token of ['glass','book']){
     for(const bad of [2,-1,null,'0']){
       p[token+'Col']=bad
       assert.throws(check)
     }
     p[token+'Col']=1
     check()
   }
 })
}
test('Monkey Temple · count both tokens and reject a bonus from another row',()=>{
 const g=start(2,42,undefined,'bird',{pool:'el',track:'monkey'})
 const check=()=>validate({game:g,n:2,s:42,i:0,order:order.slice(0,2),view:'Research'})
 const tile=g.monkeyBonuses[3].pop()
 assert.throws(check)
 g.monkeyBonuses[3].push(tile)
 Object.assign(g.players[0],{glass:3,glassCol:0})
 g.pending={kind:'effect',op:'monkeyBonus',stack:3,row:'compass',title:'Choose a tile'}
 check()
 g.pending.stack=5
 assert.throws(check)
 g.pending.stack=3
 g.pending.row='coin coin coin'
 assert.throws(check)
})
test('Lost Temple · restore a suspended claim and take exactly one bonus',async()=>{
 let g=start(2,42,undefined,'bird')
 const pos=()=>({game:g,n:2,s:42,i:0,order:order.slice(0,2),view:'Research'})
 Object.assign(g.players[0],{glass:7,glassCol:0,compass:1,jewel:1})
 g=step(g,'research:glass:8:0')
 assert.equal(g.pending.op,'templeBonus')
 assert.equal(g.templeBonuses.length,2)
 const take=actions(g).find(a=>!a.free).id
 const original=g.pending
 g.pending={kind:'effect',op:'exile',title:'Exile a card'}
 g.effects=[{op:'resume',value:original}]
 g=(await readSave(new Blob([await exportSave(pos())]))).game
 g=step(g,actions(g).find(a=>!a.free&&/Skip/.test(a.label)).id)
 assert.deepEqual(g.pending,original)
 g=step(g,take)
 assert.equal(g.templeBonuses.length,1)
 validate(pos())
 g.templeBonuses.pop()
 assert.throws(()=>validate(pos()))
})
