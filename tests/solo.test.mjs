import {sets} from "../art-index.mjs"
import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,sites,guardianReturns,actions} from '../engine/field.mjs'
import {jobs,lineUp,defaultLeft,resolveRival,direction,tileId} from '../engine/solo.mjs'
import {preset} from '../engine/modules.mjs'
import {allCards} from '../engine/catalogue.mjs'
import {scoreExpedition} from '../engine/scoring.mjs'
import {validate} from '../saves.mjs'
import {reviewStep} from '../turn-review.mjs'
const solo=(level=0)=>({level,goals:3,priority:true,left:defaultLeft,extra:'left'})
function fresh(level=0,track='bird'){
 const board=['owl','spider','snake'].includes(track)?track:'bird'
 return start(2,42,undefined,board,{parts:preset(31),track,solo:solo(level)})
}
function play(g,job,right=false){
 g.solo.stack=[job,right?'coin':'compass']
 g.active=0
 resolveRival(g,sites)
}
const pos=game=>({n:2,s:42,order:['Blue','Red'],game,i:game.active,view:'Board'})
test('The rival has six archaeologists, no private starter deck and no Fear',()=>{
 const g=fresh()
 const [p,h]=g.players
 assert.deepEqual([p.archaeologists,p.hand.length,p.deck.length,p.coin,p.compass,g.fear],[6,0,0,0,0,17])
 assert.deepEqual([h.coin,h.compass,h.hand.length],[1,1,5])
 assert.deepEqual(actions(g).map(a=>a.id),['rival:flip'])
 assert.throws(()=>step(g,'pass'))
 const after=step(g,'rival:flip')
 assert.deepEqual(reviewStep(g,after,'rival:flip'),{lock:true,ask:''})
 assert.equal(step(after,'rival:next').active,1)
})
test('Difficulty uses one face per pair and the right number of red or purple upgrades',()=>{
 for(let i=0;i<11;i++){
   const faces=Object.values(lineUp(solo(i),42))
   assert.equal(faces.length,5)
   assert.equal(faces.reduce((n,x)=>n+['green','red','purple'].indexOf(x),0),i)
   assert.ok(i<=5?!faces.includes('purple'):!faces.includes('green'))
 }
 assert.throws(()=>start(2,3,undefined,'bird',{solo:{...solo(),left:['coin']}}))
 assert.throws(()=>start(3,3,undefined,'bird',{solo:solo()}))
})
test('Highest matching row wins a dig. Last action uses the first played back',()=>{
 const g=fresh()
 for(const i of [1,4,5,7])g.sites[i].tile='site1-4'
 g.sites[7].worker=1
 g.solo.used=['tablet','jewel']
 g.solo.stack=['coin']
 resolveRival(g,sites)
 assert.equal(g.solo.last.arrow,'right')
 assert.equal(g.sites[5].worker,0)
 assert.equal(g.players[0].coin,0)
})
test('Discovery levels and guardians follow all three printed tiles in every round',()=>{
 for(const level of [0,5,10])for(let i=1;i<=5;i++){
   const g=fresh(level)
   g.round=i
   play(g,'discover',true)
   const site=g.sites.findIndex(t=>t.tile)
   assert.equal(site,level===0&&i===5?-1:i<4?3:11)
   if(site<0)continue
   assert.equal(!!g.sites[site].guardian,level===5?i%2===0:i%2===1)
   assert.equal(guardianReturns(g)[0],0)
   assert.equal(scoreExpedition(g.players[0]).points.idols,(i<4?3:5)+(level===10?(i<4?1:2):0))
 }
})
test('Green research and guardian skip round V. Purple research moves twice and removes one assistant',()=>{
 const g=fresh()
 g.round=5
 play(g,'guardian');play(g,'research')
 assert.equal(g.players[0].glass,0)
 const h=fresh(10)
 h.round=5
 play(h,'research')
 assert.equal(h.players[0].glass,2)
 assert.equal(h.solo.removed.length,1)
 play(h,'guardian')
 assert.deepEqual([h.players[0].glass,h.players[0].book,h.solo.removed.length],[3,1,1])
})
test('Snake rescue happens even during a fallback without a supply assistant',()=>{
 const g=fresh(5,'snake')
 Object.assign(g.players[0],{glass:3,glassCol:0})
 const rescue=g.rescue[0],stacks=structuredClone(g.assistants)
 play(g,'guardian')
 assert.deepEqual(g.solo.removed,[rescue])
 assert.deepEqual(g.assistants,stacks)
})
test('Lizard guardian stays secret, takes precedence over sites and can be passed by research',()=>{
 const g=fresh(5,'lizard')
 const id=g.lizard.guardian
 Object.assign(g.players[0],{glass:3,glassCol:1})
 play(g,'research')
 assert.equal(g.lizard.revealed,false)
 const h=structuredClone(g)
 play(h,'research')
 assert.equal(h.players[0].glass,5)
 assert.equal(h.lizard.guardian,id)
 g.sites[11].guardian=g.guardians.shift();g.sites[11].worker=0
 play(g,'guardian')
 assert.equal(g.players[0].won[0].id,id)
 assert.ok(g.sites[11].guardian)
 assert.equal(g.lizard.guardian,null)
})
test('Purple purchase uses points, takes both types and refills immediately',()=>{
 const g=fresh(10)
 const items=g.market.slice(1)
 const best=Math.max(...items.map(id=>allCards[id].points))
 const other=g.market[0]
 play(g,'item',true)
 assert.deepEqual(g.players[0].deck.map(c=>c.id),[items.findLast(id=>allCards[id].points===best),other])
 assert.ok(g.market.every(Boolean))
 assert.ok(!g.solo.objectives.some(a=>['item','artefact'].includes(a.job)))
})
test('Objectives exclude the opening action and allow two awards on one later discovery',()=>{
 const g=fresh(5)
 play(g,'item')
 assert.ok(!g.solo.objectives.some(x=>x.job==='item'))
 assert.equal(g.players[0].rival.points,0)
 g.solo.objectives=[{job:'discover',points:4,seat:null},{job:'workers',points:2,seat:null}]
 play(g,'coin');play(g,'tablet');play(g,'discover')
 assert.equal(g.players[0].rival.points,6)
 assert.equal(scoreExpedition(g.players[0]).points.objectives,6)
})
test('A human purchase denies an objective without generating human VP',()=>{
 let g=step(step(fresh(5),'rival:flip'),'rival:next')
 g.solo.objectives=[{job:'item',points:4,seat:null}]
 g.players[1].coin=10
 g=step(g,'buy:'+g.market[1])
 assert.equal(g.solo.objectives[0].seat,1)
 assert.equal(g.players[0].rival.points,0)
 assert.equal(scoreExpedition(g.players[1]).points.objectives,undefined)
})
test('Owl takes the lowest tile, marks a ten before taking it and uses the passage arrow',()=>{
 const g=fresh(5,'owl')
 play(g,'owl',true)
 assert.equal(g.temple[7].count,0)
 assert.equal(g.players[0].glass,1)
 for(const i of [6,8,9])g.temple[i].count=0
 play(g,'owl')
 assert.deepEqual(g.solo.marks,[10])
 assert.equal(g.players[0].glass,3)
 play(g,'owl')
 assert.equal(g.temple[10].count,0)
 assert.deepEqual(g.solo.marks,[])
 play(g,'research')
 assert.equal(g.players[0].passage,0)
 play(g,'research')
 assert.equal(g.players[0].lantern,1)
})
test('Spider uses the highest occupied altar before filling the lowest empty one',()=>{
 const g=fresh(5,'spider')
 g.players[0].glass=5
 g.round=4
 g.spider.altars[1].id=g.artefacts.shift()
 g.spider.altars[1].counts[1]=1
 play(g,'spider')
 assert.deepEqual(g.spider.altars.map(a=>a.counts[0]),[1,1,0,0,0])
 assert.ok(g.market.every(Boolean))
})
test('Runes offer only three rival purchases and keep the sample when changing selection',()=>{
 let g=step(step(fresh(5),'rival:flip'),'rival:next')
 const p=g.players[1],other=g.players[0],id='pr-artefact-1'
 while(other.deck.length<5)other.deck.push({type:'item',id:g.items.shift()})
 if(g.market.includes(id))g.market[g.market.indexOf(id)]=g.artefacts.shift()
 else g.artefacts.splice(g.artefacts.indexOf(id),1)
 p.tablet=1;p.hand.push({id,type:'artefact'})
 g=step(g,'use:'+id)
 const inspect=actions(g).find(a=>a.label.startsWith('Inspect'))
 const seen=step(g,inspect.id)
 assert.ok(reviewStep(g,seen,inspect.id).lock)
 const offered=actions(seen).filter(a=>!a.free)
 assert.equal(offered.length,3)
 const selected=step(seen,offered[0].id)
 const again=step(selected,actions(selected).find(a=>a.label==='Choose another card').id)
 assert.deepEqual(actions(again).filter(a=>!a.free).map(a=>a.image),offered.map(a=>a.image))
 validate(pos(again))
})
test('Saves reject changed stack order, invented points, or a rival outside solo play',()=>{
 const g=fresh()
 validate(pos(g))
 for(const change of [h=>h.solo.stack.reverse(),h=>h.players[0].rival.points++,h=>delete h.options.solo,h=>h.solo.stack.push(jobs[0])]){
   const h=structuredClone(g);change(h)
   assert.throws(()=>validate(pos(h)))
 }
})
test('The named backs in rival.zip agree with every face at all eleven levels',()=>{
 const seen=new Set()
 for(let i=0;i<11;i++){
  const g=fresh(i)
  assert.deepEqual(jobs.filter(j=>direction(g,j)==='left'),['compass','arrowhead','discover','guardian','artefact'])
  for(const j of jobs){
   const id=tileId(g,j)
   seen.add(id)
   const part=sets.solo.parts[id]
   assert.ok(part.source.toLowerCase().startsWith(direction(g,j)),part.source)
  }
 }
 assert.equal(seen.size,20)
})

test('Starting notebook follows purple actions even in low-level mixes and legacy saves',async()=>{
 const {rivalNotebook}=await import('../engine/solo.mjs')
 for(let level=0;level<=10;level++)assert.equal(rivalNotebook(solo(level)),level>5)
 for(let red=0;red<=5;red++)for(let purple=0;purple<=5-red;purple++){
   const options={...solo(red+purple*2),counts:[5-red-purple,red,purple],fixed:{}}
   assert.equal(rivalNotebook(options),Object.values(lineUp(options,42)).includes('purple'))
 }
})
