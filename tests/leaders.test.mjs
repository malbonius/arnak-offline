import test from 'node:test'
import assert from 'node:assert/strict'
import {start,active,step,actions,travel,artId,guardianReturns} from '../engine/field.mjs'
import {hiddenFear,leaderCards,placed} from '../engine/leaders.mjs'
import {allCards} from '../engine/catalogue.mjs'
import {scoreExpedition} from '../engine/scoring.mjs'
import {exportSave,readSave,validate} from '../saves.mjs'
import {sets} from '../art-index.mjs'
const roles=['Captain','Falconer']
function game(first='Captain',seed=42,board='bird'){
 const leaders=first==='Captain'?[...roles]:[...roles].reverse()
 return start(2,seed,['Green','Yellow'],board,{pool:'el',leaders})
}
const pos=g=>({game:g,order:['Green','Yellow'],s:g.seed,n:2,i:g.active,view:'Hand'})
const reload=async g=>(await readSave(new Blob([await exportSave(pos(g))]))).game
const get=(g,prefix)=>actions(g).filter(a=>a.id.startsWith(prefix))
const decision=(g,n=0)=>step(g,actions(g).filter(a=>!a.free)[n].id)
const hand=g=>{
 const p=active(g)
 p.hand.push(...p.deck.splice(0))
 return p
}
const win=(g,id)=>{
 g.guardians.splice(g.guardians.indexOf(id),1)
 active(g).won.push({id,used:false})
}
function give(g,id){
 const deck=allCards[id].type==='item'?g.items:g.artefacts
 if(g.market.includes(id))g.market[g.market.indexOf(id)]=deck.shift()
 else deck.splice(deck.indexOf(id),1)
 active(g).hand.push({id,type:allCards[id].type})
}
function workers(g,n){
 for(let i=0;i<n;i++){
   const p=active(g)
   if(p.archaeologists===1)p.grey='camp:'+i+':0'
   p.archaeologists--;g.camps[i].workers[0]=g.active
 }
}
function nextRound(g){
 const r=g.round
 for(let j=0;j<20&&!g.done&&g.round===r;j++)g=step(g,g.pending?'keep':g.main?'end':'pass')
 return g
}
test('Both orderings use four unique printed cards per leader, plus two ordinary Fear',()=>{
 for(const leader of roles)for(const board of ['bird','snake']){
   const g=game(leader,92,board)
   assert.equal(g.options.leaders[0],leader)
   for(const p of g.players){
     const cards=[...p.hand,...p.deck]
     assert.equal(cards.filter(c=>c.type==='fear').length,2)
     assert.equal(p.hand.length,5)
     const starters=cards.filter(c=>c.type==='leader').sort((a,b)=>a.id.localeCompare(b.id,'en',{numeric:true}))
     assert.deepEqual(starters.map(travel),p.role==='Captain'?['plane','ship','boot','car']:['car','ship','ship','car'])
     for(const c of starters){
       assert.equal(leaderCards[c.id].role,p.role)
       assert.equal(artId(p,c),c.id)
       assert.equal(sets.el.parts[c.id].label,p.role+' · '+leaderCards[c.id].name)
     }
   }
   validate(pos(g))
 }
 for(const leaders of [['Captain','Captain'],['Captain',null],['Captain','Unknown'],[...roles,null]])
   assert.throws(()=>start(leaders.length,0,undefined,'bird',{pool:'el',leaders}))
 assert.throws(()=>start(2,0,undefined,'bird',{leaders:roles}))
})
test('Specialist copies a visible silver effect once without recruiting or counting as placed',async()=>{
 let g=game()
 const stock=structuredClone(g.assistants)
 assert.deepEqual(get(g,'specialist:').map(a=>a.image),stock.map(s=>s[0]))
 g=step(g,'specialist:assistant1')
 assert.equal(active(g).tablet,1)
 assert.equal(placed(active(g)),0)
 assert.equal(active(g).archaeologists,2)
 assert.equal(active(g).assistants.length,0)
 assert.deepEqual(g.assistants,stock)
 assert.equal(get(g,'leader:').filter(a=>a.image==='el-starter-9').length,0)
 g=await reload(g)
 g=step(step(g,'end'),'pass')
 assert.equal(get(g,'specialist:').length,0)
 g=nextRound(g)
 assert.equal(g.players[0].archaeologists,3)
 assert.equal(g.players[0].specialist,false)
 validate(pos(g))
})
test('Only placed figures count for Transmission and Theodolite',()=>{
 for(let n=0;n<=3;n++){
   let g=game()
   hand(g)
   workers(g,n)
   assert.equal(get(g,'leader:').filter(a=>a.image==='el-starter-9').length,n)
   give(g,'item-1-15')
   g=step(g,'use:item-1-15')
   assert.equal(active(g).compass,n)
   validate(pos(g))
 }
})
test('Piloting can fund two trips in one payment and unused planes expire',()=>{
 let g=game()
 hand(g)
 g=step(g,'leader:planes:el-starter-8')
 assert.equal(active(g).coin,1)
 assert.deepEqual(active(g).travelPool,['plane','plane'])
 assert.equal(g.main,false)
 g=step(g,'pass')
 assert.deepEqual(g.players[0].travelPool,[])
})
test('The third archaeologist remains grey through relocation and comes home on return',async()=>{
 let g=game()
 workers(g,2)
 g=step(g,{type:'camp',i:2,slot:0,payment:0})
 assert.equal(active(g).grey,'camp:2:0')
 g=await reload(g)
 g.main=false;active(g).tablet=2
 give(g,'el-artefact-10')
 g=step(g,'use:el-artefact-10')
 const move=actions(g).find(a=>a.label.startsWith('Two tablets')&&a.label.includes('Arrowhead'))
 g=step(g,move.id)
 assert.equal(active(g).grey,'camp:3:0')
 g.main=false
 give(g,'artefact-1-8')
 g=step(g,'use:artefact-1-8')
 g=step(g,actions(g).find(a=>a.label.includes('Arrowhead')).id)
 assert.equal(active(g).grey,null)
 assert.equal(active(g).archaeologists,1)
 validate(pos(g))
})
test('Hidden Fear scores separately and its exile pays exactly once, including a Fear shortage',()=>{
 for(const shortage of [false,true]){
   let g=game()
   const p=hand(g)
   assert.equal(scoreExpedition(p).points.hidden,-2)
   assert.equal(scoreExpedition(p).points.fear,-2)
   assert.ok(!actions(g).some(a=>a.image===hiddenFear))
   win(g,'guardian4')
   if(shortage)g.fear=0
   g=step(g,'guardian4:'+hiddenFear)
   assert.equal(active(g).compass,1)
   assert.equal(scoreExpedition(active(g)).points.hidden,0)
   assert.ok(g.exile.includes(hiddenFear))
   if(shortage)assert.equal(active(g).fearTiles,1)
   else{
     assert.equal(active(g).play.at(-1).type,'fear')
     validate(pos(g))
   }
 }
})
test('Hidden Fear triggers from an assistant or First Aid Kit, including an inspection save',async()=>{
 for(const aid of [true,false]){
   let g=game(),p=hand(g)
   if(aid){
     p.deck.push(p.hand.splice(p.hand.findIndex(c=>c.id===hiddenFear),1)[0])
     give(g,'el-item-14')
     g=await reload(step(g,'use:el-item-14'))
   }else{
     const s=g.assistants.find(a=>a.includes('assistant4'))
     s.splice(s.indexOf('assistant4'),1)
     p.assistants.push({id:'assistant4',used:false,gold:false})
     g=step(g,'assist:assistant4')
   }
   g=step(g,actions(g).find(a=>a.image===hiddenFear&&!a.label.startsWith('Keep')).id)
   assert.equal(active(g).compass,1)
   assert.equal(g.fear,14)
   validate(pos(g))
 }
})
test('Leader slots are independent. Standard benefits work on blue slots and the correct VP is lost',async()=>{
 for(const leader of roles){
   let g=game(leader)
   active(g).idols=2
   for(const t of g.sites.slice(0,2))t.face=null
   assert.equal(get(g,'slot:0:blue').length,0)
   assert.equal(get(g,'slot:2:blue').length,1)
   g=await reload(step(g,'slot:3:blue'))
   assert.equal(active(g).compass,1)
   if(leader==='Captain')assert.deepEqual(active(g).travelPool,['plane'])
   else assert.equal(active(g).eagle,2)
   assert.equal(scoreExpedition(active(g)).points.empty,6)
   assert.ok(!get(g,'slot:3:').length)
   g=step(g,'slot:2:tablet')
   assert.equal(scoreExpedition(active(g)).points.empty,3)
   assert.equal(active(g).tablet,2)
   validate(pos(g))
 }
})
test('Eagle carries over, advances at the beginning of each round, caps at four and returns for earlier rewards',()=>{
 let g=game('Falconer')
 for(const n of [1,2,3,4,4]){
   assert.equal(g.players[0].eagle,n)
   if(g.round<5)g=nextRound(g)
 }
 g=step(g,'eagle:2')
 assert.equal(active(g).eagle,0)
 assert.equal(active(g).tablet,1)
 assert.deepEqual(active(g).travelPool,['plane'])
 assert.ok(!g.main)
 g=nextRound(g)
 assert.ok(g.done)
 assert.equal(g.players[0].eagle,0)
})
test('Falconry, Animal Bond and boon substitution can all fly and return within one turn',()=>{
 let g=game('Falconer')
 hand(g)
 const count=()=>get(g,'leader:').filter(a=>a.image==='el-starter-14').length
 assert.equal(count(),1)
 win(g,'guardian0')
 assert.equal(count(),2)
 win(g,'guardian1');win(g,'guardian2')
 assert.equal(count(),3)
 for(const command of ['leader:fly:el-starter-15','guardian1:fly','leader:bond:el-starter-14']){
   g=step(g,'eagle:1')
   assert.equal(active(g).eagle,0)
   g=step(g,command)
   assert.equal(active(g).eagle,1)
 }
 assert.ok(active(g).won[1].used)
 assert.ok(!g.main)
 validate(pos(g))
})
test('Eagle can activate an occupied site without moving a worker or collecting its idol again',()=>{
 let g=game('Falconer'),p=active(g)
 for(const i of [1,8]){
   const site=g.sites[i],deck=g.siteDecks[site.level-1]
   site.tile=deck.splice(deck.indexOf(i===1?'site1-4':'site2-0'),1)[0]
   site.worker=1
   site.face=null;site.hidden=[]
   g.players[1].archaeologists--;g.players[1].idols+=site.level
 }
 p.eagle=3
 assert.equal(get(g,'eagle:4').length,0)
 p.eagle=4
 g=step(g,'eagle:4:8')
 assert.equal(active(g).archaeologists,2)
 assert.equal(active(g).jewel,1)
 assert.equal(active(g).eagle,0)
 assert.ok(g.main)
 assert.equal(g.sites[8].worker,1)
 validate(pos(g))
})
test('Tracking may be declined or used. The unchosen guardian goes to the bottom after a save',async()=>{
 for(const choice of [-1,0,1]){
   let g=game('Falconer')
   hand(g).compass=5
   const deck=g.guardians.slice()
   g=step(g,'leader:track:el-starter-13')
   g=step(g,{type:'site',i:0,payment:0})
   while(g.pending&&g.pending.op!=='trackOffer')g=decision(g)
   assert.equal(g.pending.op,'trackOffer')
   g=decision(await reload(g),choice<0?1:0)
   if(choice>=0)g=decision(await reload(g),choice)
   assert.equal(g.sites[0].guardian,deck[choice===1?1:0])
   assert.deepEqual(g.guardians,choice===-1?deck.slice(1):[...deck.slice(2),deck[1-choice]])
   assert.equal(guardianReturns(g)[0],1)
   validate(pos(g))
 }
})
test('Damaged leader state cannot replace a valid save',()=>{
 for(const change of [g=>g.players[1].eagle=5,g=>g.players[0].specialist=true,g=>g.players[0].grey='camp:0:0',g=>g.options.leaders.reverse()]){
   const g=game()
   change(g)
   assert.throws(()=>validate(pos(g)))
 }
})
