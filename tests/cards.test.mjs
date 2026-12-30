import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,actions,active,travel,target,payments} from '../engine/field.mjs'
import {cards} from '../engine/cards.mjs'
import {catalogue,freeItem} from '../engine/catalogue.mjs'
import {offers,refill} from '../engine/market.mjs'
import {migrate} from '../engine/effects.mjs'
const defs=Object.values(catalogue)
function fixture(board='bird'){
 const g=start(2,42,undefined,board)
 Object.assign(active(g),{coin:9,compass:9,tablet:9,arrowhead:9,jewel:9})
 return g
}
function add(g,name,zone='hand'){
 const {id,type}=defs.find(d=>name===d.name)
 active(g)[zone].push({id,type})
 return id
}
function play(g,name){return step(g,'use:'+add(g,name))}
function choose(g,match){
 const a=actions(g).find(a=>!a.free&&match.test(a.label))
 assert.ok(a,JSON.stringify([match.source,g.pending,actions(g).map(a=>a.label)]))
 return step(g,a.id)
}
function resolve(g){
 for(let i=0;i<30&&g.pending;i++){
   const a=actions(g).find(x=>!x.free)
   assert.ok(a,'Unresolved '+JSON.stringify(g.pending))
   g=step(JSON.parse(JSON.stringify(g)),a.id)
 }
 assert.equal(g.pending,null)
 assert.deepEqual(g.effects,[])
 return g
}
for(const board of ['bird','snake']){
test(board+' · Every market face has a cost, a travel value, an effect and a purchase route',()=>{
 assert.deepEqual(Object.keys(catalogue).sort(),[...Object.keys(cards.item),...Object.keys(cards.artefact)].sort())
 for(const d of defs){
   const g=fixture(board),index=d.type==='item'?1:0
   g.market[index]=d.id
   assert.equal(d.name,cards[d.type][d.id])
   assert.ok(d.cost>0&&d.points>0)
   assert.ok(travel(d))
   const bought=step(g,'buy:'+d.id)
   assert.equal(active(bought)[d.currency],9-d.cost)
   assert.equal(bought.market[index],null)
   assert.equal(active(bought).tablet,9)
   assert.equal(active(bought)[index?'deck':'play'].at(-1).id,d.id)
   if(!index){
     assert.equal(bought.pending.op,'first')
     const skipped=choose(bought,/Skip/)
     assert.equal(skipped.pending,null)
     assert.equal(active(skipped).tablet,9)
   }
   const end=step(resolve(bought),'end')
   assert.ok(end.market.every(Boolean))
   assert.equal(end.market.length,6)
 }
})
test(board+' · Every printed hand effect resolves after a JSON round trip',()=>{
 for(const d of defs){
   const g=fixture(board),p=active(g)
   p.deck.push(...p.hand.splice(0,2))
   p.slots=['pair'];p.glass=1
   p.assistants=[{id:'assistant2',gold:false,used:true}]
   Object.assign(g.sites[0],{tile:'site1-4',worker:0,guardian:'guardian0'})
   p.archaeologists=1
   const h=play(g,d.name)
   assert.equal(h.main,!freeItem(d),d.name)
   if(d.type==='artefact')assert.equal(active(h).tablet,d.name==='Runes of the Dead'?11:8,d.name)
   if(d.mode==='exile')assert.ok(h.exile.includes(d.id))
   else assert.equal(active(h).play.some(c=>c.id===d.id),true,d.name)
   resolve(h)
 }
})
}
test('No purchase or paid replay without currency, no second main action, travel has no tablet fee',()=>{
 const g=start(2,42)
 const id=add(g,'Guardian’s Ocarina')
 assert.throws(()=>step(g,'use:'+id))
 assert.throws(()=>step(g,'buy:'+g.market[0]))
 const t=target(g,'camp',1)
 const j=payments(g,t).findIndex(a=>a.ids.includes(id))
 assert.ok(j>=0)
 const h=step(g,{type:'camp',i:1,payment:j})
 assert.equal(active(h).tablet,0)
 assert.throws(()=>step(h,'buy:'+g.market[5]))
 assert.equal(active(h).flight,undefined)
})
test('Market slides towards the staff from each side, even with multiple gaps',()=>{
 const g=fixture()
 g.staff=3;g.market=['a',null,'b','c',null,null]
 g.artefacts=['x'];g.items=['y','z']
 refill(g)
 assert.deepEqual(g.market,['x','a','b','c','y','z'])
 g.market[4]=null;refill(g)
 assert.equal(g.market[4],null)
})
test('Precision Compass reveals and can decline or buy a top artefact at a discount',()=>{
 const g=fixture(),id=g.artefacts[0],cost=catalogue[id].cost
 const h=play(g,'Precision Compass')
 const declined=choose(h,/Skip/)
 assert.deepEqual(declined.artefacts,g.artefacts)
 const bought=choose(h,/Deck ·/)
 assert.equal(active(bought).compass,9-Math.max(cost-3,0))
 assert.equal(bought.pending.op,'first')
 assert.equal(bought.artefacts.length,33)
 assert.deepEqual(bought.market,g.market)
 assert.equal(active(bought).play.at(-1).id,id)
})
test('Hand, top, bottom and exile destinations',()=>{
 const g=fixture()
 const item=g.market[1],name=catalogue[item].name
 let h=choose(play(g,'Airdrop'),new RegExp(name))
 assert.equal(active(h).hand.at(-1).id,item)
 h=choose(play(fixture(),'Monkey Medallion'),new RegExp(name))
 assert.equal(active(h).deck[0].id,item)
 h=play(fixture(),'Ornate Hammer')
 const right=h.exile.at(-1)
 assert.equal(h.market.at(-1),null)
 h=choose(h,/Recover/)
 assert.equal(active(h).deck.at(-1).id,right)
 assert.equal(h.exile.includes(right),false)
})
test('Crystal and Obsidian Earrings preserve order and move leftovers to play',()=>{
 for(const name of ['Crystal Earring','Obsidian Earring']){
   const g=fixture(),p=active(g)
   add(g,'Torch','deck');add(g,'Dog','deck');add(g,'Axe','deck')
   let h=play(g,name)
   if(name.startsWith('Crystal')){
     h=choose(h,/Draw 3/);h=choose(h,/Keep Dog/);h=choose(h,/Return to top · Torch/)
     assert.equal(active(h).deck[0].id,'item-2-22')
     assert.equal(active(h).deck.at(-1).id,'item-0-8')
   }else{
     h=choose(h,/Draw 2/);h=choose(h,/Keep Dog/)
     assert.equal(active(h).play.at(-1).id,'item-0-8')
   }
   assert.equal(active(h).hand.at(-1).id,'item-0-16')
   assert.equal(active(h).play.length,2)
 }
})
test('Card effects preserve the outstanding choice when interrupted by a free action',()=>{
 let g=fixture()
 const free=add(g,'Hat')
 g=play(g,'Army Knife')
 g=step(g,'use:'+free)
 assert.equal(g.pending.op,'knife')
 g=choose(g,/Choose coin/)
 assert.equal(actions(g).some(a=>a.label==='Choose coin'),false)
 g=choose(g,/Choose tablet/)
 assert.equal(active(g).coin,11)
 assert.equal(active(g).tablet,10)
})
test('Watch and Chronometer provide distinct free and pass routes',()=>{
 for(const name of ['Watch','Chronometer']){
   const g=fixture(),id=add(g,name)
   const free=step(g,'use:'+id)
   assert.equal(free.main,false)
   const passed=step(step(g,'passCard:'+id),'end')
   assert.deepEqual(passed.passed,[0])
   assert.equal(passed.players[0][name==='Watch'?'coin':'compass'],12)
 }
})
test('Journal recruits a silver assistant without overtaking the glass',()=>{
 const g=fixture()
 const blocked=play(g,'Journal')
 assert.equal(actions(blocked).filter(a=>!a.free).length,1)
 const h=fixture()
 active(h).glass=1
 let result=choose(play(h,'Journal'),/Notebook/)
 assert.equal(result.pending.op,'recruit')
 result=choose(result,/Recruit/)
 assert.equal(active(result).book,1)
 assert.equal(active(result).assistants.length,1)
 assert.equal(result.assistants.flat().length,11)
})
test('Card movement, guardian transfer, and protection from round-end Fear',()=>{
 const g=fixture()
 Object.assign(g.sites[0],{tile:'site1-0',guardian:'guardian2',worker:0})
 active(g).archaeologists=1
 const h=choose(play(g,'Guardian’s Crown'),/Two coins/)
 assert.equal(h.camps[0].guardian,'guardian2')
 assert.equal(h.sites[0].guardian,null)
 assert.equal(active(h).coin,11)
 const r=choose(play(g,'Pathfinder’s Sandals'),/Two coins/)
 assert.equal(r.sites[0].worker,null)
 assert.equal(r.camps[0].workers[0],0)
 let m=step(play(g,'War Mask'),'end')
 m=step(step(m,'pass'),'pass')
 assert.equal(m.fear,g.fear)
 assert.equal(m.players[0].mask,false)
})
test('Older saved positions retain hidden order and pending choices',()=>{
 const g=fixture()
 g.pending={kind:'discard'}
 delete g.effects
 for(const p of g.players){delete p.assistants;delete p.travelPool;delete p.templeTiles}
 const restored=migrate(structuredClone(g))
 assert.deepEqual(restored.siteDecks,g.siteDecks)
 assert.deepEqual(restored.pending,g.pending)
 assert.ok(actions(restored).some(a=>a.id==='skip'))
})
test('Staff movement and two-sided refill preserve the correct edges',()=>{
 const g=fixture()
 const next=g.artefacts.slice(0,2),old=g.market.slice()
 let h=step(step(g,'pass'),'pass')
 while(h.pending)h=step(h,'keep')
 assert.deepEqual(h.market,[next[1],next[0],...old.slice(2)])
 assert.deepEqual(h.exile,old.slice(0,2))
})
test('Double travel and extra effects do not leak across turns or rounds',()=>{
 let h=resolve(play(fixture(),'Guardian’s Ocarina'))
 const p=active(h)
 assert.equal(p.flight,true)
 h=step(step(h,'end'),'pass')
 const opts=payments(h,target(h,'site',2))
 assert.ok(opts.some(o=>o.label==='Fear · boot'))
 h=step(h,'pass')
 while(h.pending)h=step(h,'keep')
 assert.equal(h.players[0].flight,false)
})
test('Discounted expedition plus a pending idol still completes site and guardian',()=>{
 const g=fixture()
 g.sites[0].face='idol3'
 g.siteDecks[0][0]='site1-4'
 let h=play(g,'Hot Air Balloon')
 h=choose(h,/Discover .*Site 1$/)
 assert.equal(h.pending.kind,'exile')
 assert.equal(h.sites[0].tile,null)
 assert.equal(active(h).compass,9)
 h=step(h,'skip')
 assert.ok(h.sites[0].guardian)
 assert.equal(active(h).archaeologists,1)
 assert.equal(active(h).hand.length,5)
})
test('A later artefact play pays a tablet and drawing it does not buy it again',()=>{
 let h=fixture()
 const id=add(h,'Serpent Idol')
 h=step(h,'use:'+id)
 assert.equal(active(h).tablet,8)
 assert.equal(active(h).jewel,10)
 assert.equal(active(h).play.at(-1).type,'fear')
 assert.equal(h.fear,14)
 assert.throws(()=>step(h,'use:'+id))
})
