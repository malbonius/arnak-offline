import test from 'node:test'
import assert from 'node:assert/strict'
import {start,active,actions,target,payments,guardianReturns,step,travel} from '../engine/field.mjs'
import {availableSnacks,pileSize} from '../engine/paths.mjs'
import {leaderCards} from '../engine/leaders.mjs'
import {scoreExpedition} from '../engine/scoring.mjs'
import {allCards} from '../engine/catalogue.mjs'
import {sets} from '../art-index.mjs'
import {validate,exportSave,readSave} from '../saves.mjs'

const game=(mystic=false,seed=0,n=2)=>start(n,seed,undefined,'bird',{pool:'el',leaders:[...(mystic?['Mystic','Explorer']:['Explorer','Mystic']),'Captain','Professor'].slice(0,n)})
const pos=g=>({game:g,order:g.players.map(p=>p.colour),n:g.players.length,i:g.active,s:g.seed,view:'Hand'})
const reload=async g=>(await readSave(new Blob([await exportSave(pos(g))]))).game
const has=(g,id)=>actions(g).some(a=>a.id===id)
const options=g=>actions(g).filter(a=>!a.free)
const choose=(g,re)=>step(g,options(g).find(a=>re.test(a.label)).id)
const effect=(g,op)=>{g.pending={kind:'effect',op,title:op};return g}
function all(g){
 const p=active(g)
 p.hand.push(...p.deck.splice(0))
 return p
}
function takeIdol(g){
 const s=g.sites.find(s=>s.level===1&&s.face)
 s.face=null
 active(g).idols++
}
function finish(g){
 const r=g.round
 for(let i=0;i<30&&g.round===r&&!g.done;i++)g=step(g,g.pending?'dropAll':g.main?'end':'pass')
 return g
}
function move(g,type,i,snack,slot=0){
 const t=target(g,type,i,slot),opts=payments(g,t)
 const payment=opts.findIndex(o=>o.snack===snack)
 assert.ok(payment>=0,t.reason||'No payment')
 return step(g,{type,i,slot,payment})
}
function ritualPile(g,n){
 active(g).ritual.cards+=n
 g.fear-=n
}
function placed(g){
 active(g).archaeologists--
 g.camps[0].workers[0]=g.active
}
test('Both new leaders use the printed cards, travel icons and starting figures',()=>{
 const g=game()
 for(const p of g.players){
   const starter=[...p.hand,...p.deck].filter(c=>c.type==='leader').sort((a,b)=>a.id.localeCompare(b.id))
   assert.deepEqual(starter.map(travel),p.snacks?['ship','car','car','ship']:['car','ship','car','ship'])
   for(const c of starter)assert.equal(sets.el.parts[c.id].label,p.role+' · '+leaderCards[c.id].name)
 }
 const [e,m]=g.players
 assert.deepEqual([e.archaeologists,e.hand.length,m.archaeologists,m.hand.length,g.fear],[1,5,2,6,14])
 assert.deepEqual(availableSnacks(e,1),[2,1])
 validate(pos(g))
})
test('Explorer pays for reuse before the destination reward. Both spaces are barred only to her',async()=>{
 let g=game(false,0,4)
 placed(g)
 assert.match(target(g,'camp',0,1).reason,/already/)
 const t=target(g,'camp',1)
 assert.deepEqual([...new Set(payments(g,t).map(x=>x.snack))],[2,1])
 assert.ok(!payments(g,t).some(x=>x.snack===1&&x.ids.includes('pilot0')))
 g=await reload(move(g,'camp',1,1))
 assert.deepEqual(active(g).snacks,[null,'camp:0',null])
 assert.deepEqual([active(g).coin,active(g).compass,active(g).archaeologists],[1,2,0])
 assert.equal(g.camps[0].workers[0],null)
 assert.ok(!target(step(g,'end'),'camp',0).reason)
 g.main=false
 for(const slot of [0,1])assert.match(target(g,'camp',0,slot).reason,/marked/)
 assert.ok(!options(effect(g,'sandals')).some(a=>a.label.includes('→ Two coins')))
 g=choose(g,/→ Two tablets/)
 assert.deepEqual(active(g).snacks,[null,'camp:0',null])
 g=choose(effect(g,'return'),/Return/)
 assert.equal(active(g).archaeologists,1)
 assert.match(target(g,'camp',0).reason,/marked/)
 assert.ok(payments(g,target(g,'camp',1)).every(o=>o.snack===undefined))
 validate(pos(g))
})
test('Leaving a guardian costs no Fear. The old site stays marked until the round ends',async()=>{
 let g=game(),p=active(g),s=g.sites[0]
 p.archaeologists=0;p.idols=1
 Object.assign(s,{tile:g.siteDecks[0].shift(),worker:0,face:null,guardian:g.guardians.shift()})
 assert.equal(guardianReturns(g)[0],1)
 g=await reload(move(g,'camp',1,2))
 assert.equal(guardianReturns(g)[0],0)
 assert.equal(g.fear,14)
 assert.equal(g.sites[0].worker,null)
 assert.equal(active(g).snacks[2],'site:0')
 g=finish(g)
 assert.deepEqual(g.players[0].snacks,[null,null,null])
 assert.equal(g.returns[0].cards,0)
 assert.deepEqual(availableSnacks(g.players[0],g.round),[2,1])
 g=finish(g)
 assert.equal(g.round,3)
 assert.deepEqual(availableSnacks(g.players[0],g.round),[2,1,0])
 validate(pos(g))
})
test('A compass snack adds to a discovery cost and is independent of travel discounts',()=>{
 const g=finish(finish(game()))
 placed(g)
 const p=active(g)
 p.travelPool=['plane']
 p.compass=3
 const t=target(g,'site',0)
 assert.ok(!payments(g,t).some(x=>x.snack===0))
 p.compass=4
 assert.equal(payments(g,t).find(x=>x.snack===0).fixed.length,4)
 p.compass=1
 const discounted=options(effect(g,'balloon')).find(a=>a.trip?.target.type==='site'&&a.trip.target.i===0&&a.trip.pay.snack===0)
 assert.deepEqual(discounted.trip.pay.fixed,['compass'])
 const next=step(g,discounted.id)
 assert.equal(active(next).snacks[0],'camp:0')
 assert.equal(next.sites[0].worker,0)
})
test('Shell can reuse an archaeologist. A snack still costs its printed resource',()=>{
 const g=game()
 placed(g)
 const a=options(effect(g,'shell')).find(a=>a.label.includes('Two tablets')&&a.image==='el-snack-1')
 const next=step(g,a.id)
 assert.equal(active(next).coin,1)
 assert.equal(active(next).tablet,2)
 assert.equal(active(next).snacks[1],'camp:0')
 assert.equal(next.pending.op,'twice')
 validate(pos(next))
})
test('Hike and Cartography spend tokens on their own cards, even when the cards are exiled',async()=>{
 let g=game()
 g=await reload(step(g,'leader:snack:el-starter-16'))
 assert.ok(g.main)
 g=choose(g,/Free snack/)
 g=choose(g,/Two compasses/)
 assert.equal(active(g).compass,2)
 assert.equal(active(g).archaeologists,1)
 g=choose(effect(g,'exile'),/In play · Hike/)
 assert.equal(active(g).snacks[2],'el-starter-16')
 g=step(step(g,'end'),'pass')
 g=step(g,'leader:snack:el-starter-18')
 assert.equal(options(g).length,1)
 g=await reload(choose(g,/Coin snack/))
 const sites=structuredClone(g.sites)
 assert.equal(active(g).tablet,1)
 g=choose(g,/Site 1 · Compass/)
 assert.equal(active(g).compass,3)
 assert.equal(active(g).idols,0)
 assert.deepEqual(g.sites,sites)
 assert.deepEqual(active(g).snacks,[null,'el-starter-18','el-starter-16'])
 const next=finish(g)
 assert.deepEqual(next.players[0].snacks,[null,null,null])
 validate(pos(next))
})
test('Scouting waits until after the idol and puts only the rejected tile on the bottom',async()=>{
 let g=game()
 const p=all(g)
 p.compass=2;p.travelPool=['plane']
 const original=g.siteDecks[0].slice()
 g=step(g,'leader:prepare:el-starter-17')
 g=await reload(move(g,'site',0))
 assert.equal(g.pending.op,'scoutOffer')
 assert.equal(active(g).compass,1)
 assert.equal(g.sites[0].tile,null)
 const single=choose(g,/as usual/)
 assert.deepEqual(single.siteDecks[0],original.slice(1))
 g=await reload(choose(g,/Reveal two/))
 for(const j of [0,1]){
   const next=step(g,options(g)[j].id)
   assert.equal(next.sites[0].tile,original[j])
   assert.deepEqual(next.siteDecks[0],[...original.slice(2),original[1-j]])
   assert.equal(active(next).scouting,undefined)
   validate(pos(next))
 }
})
test('Explorer blue slot supplies a coin, compass and boot usable this turn',()=>{
 const g=game()
 takeIdol(g)
 const next=step(g,'slot:3:blue')
 assert.deepEqual([active(next).coin,active(next).compass,...active(next).travelPool],[3,1,'boot'])
 assert.equal(next.main,false)
 validate(pos(next))
})
test('Whispers comes after drawing and stops if the deck is empty. No round VI income',()=>{
 let g=game(true)
 for(let r=1;r<=5;r++){
   assert.equal(g.players[0].hand.length,6)
   assert.equal(g.fear,15-r)
   assert.equal(g.players[0].hand.at(-1).type,'fear')
   g=finish(g)
 }
 assert.ok(g.done)
 assert.equal(g.fear,10)
 g=game(true)
 ritualPile(g,g.fear)
 g=finish(g)
 assert.equal(g.players[0].hand.length,5)
 assert.equal(g.players[0].fearTiles,0)
 validate(pos(g))
})
test('Five independent Mystic slots score 1, 2, 2, 3 and 4. Only slots 1 and 3 give Fear',()=>{
 for(let mask=0;mask<32;mask++){
   let g=game(true),vp=12,spent=0,fear=0
   for(let j=0;j<5;j++)if(mask&(1<<j)){
     takeIdol(g)
     g=step(g,'slot:'+j+':pair')
     vp-=[1,2,2,3,4][j];spent++
     if(j===0||j===2)fear++
   }
   const score=scoreExpedition(active(g))
   assert.deepEqual([score.points.empty,score.points.idols,score.slotted,g.fear],[vp,3*spent,spent,14-fear])
   validate(pos(g))
 }
})
test('A marked blue slot can immediately exile its own Fear, either free or to pay for a ritual',async()=>{
 let g=game(true)
 ritualPile(g,1)
 takeIdol(g)
 const extra=step(g,'slot:2:blue')
 assert.equal(extra.main,false)
 const free=choose(extra,/In play · Fear/)
 assert.equal(pileSize(active(free)),2)
 assert.equal(active(free).arrowhead,1)
 g=await reload(step(g,'slot:2:ritual'))
 assert.ok(g.main)
 g=await reload(choose(g,/In play · Fear/))
 assert.equal(g.pending.op,'ritual')
 assert.equal(pileSize(active(g)),2)
 g=choose(g,/Return 2/)
 assert.deepEqual([active(g).coin,active(g).compass,g.fear],[3,1,14])
 assert.equal(active(g).ritual.cards,0)
 assert.ok(!actions(g).some(a=>a.id.includes(':ritual')))
 validate(pos(g))
})
test('Exiling a starter normally never invokes a ritual. Only the dedicated action spends the card',async()=>{
 let g=game(true)
 all(g)
 assert.ok(!has(g,'leader:ritual:el-starter-0'))
 g=choose(step(g,'leader:exile:el-starter-0'),/Hand · Fear/)
 g=choose(step(g,'leader:exile:el-starter-1'),/Hand · Fear/)
 assert.equal(active(g).ritual.cards,2)
 const next=choose(effect(structuredClone(g),'exile'),/Worldly Goods/)
 assert.equal(next.pending,null)
 assert.equal(pileSize(active(next)),2)
 g=await reload(step(g,'leader:ritual:el-starter-2'))
 assert.ok(g.exile.includes('el-starter-2')&&g.main)
 assert.equal(g.pending.op,'ritual')
 assert.ok(!actions(g).some(a=>a.id.startsWith('leader:ritual:')))
})
test('Three Fear buys from the row with 3 off. Four can overcome only a guardian at your location',async()=>{
 const g=game(true)
 all(g);ritualPile(g,4)
 const ritual='leader:ritual:el-starter-1'
 assert.ok(!options(step(g,ritual)).some(a=>a.label.startsWith('Return 4')))
 placed(g)
 g.camps[0].guardian=g.guardians.shift()
 g.camps[1].guardian=g.guardians.shift()
 const ready=step(g,ritual)
 const guard=await reload(choose(ready,/Return 4/))
 assert.ok(!options(guard).some(a=>a.label.includes('Two compasses')))
 const won=choose(guard,/Two coins/)
 assert.equal(active(won).won[0].id,g.camps[0].guardian)
 assert.equal(won.fear,14)
 const purchase=await reload(choose(ready,/Return 3/))
 const [id]=g.market
 const due=Math.max(0,allCards[id].cost-3)
 active(purchase).compass=due
 assert.equal(options(purchase).filter(a=>a.image).length,1)
 const bought=step(purchase,options(purchase)[0].id)
 assert.equal(active(bought).compass,0)
 assert.equal(active(bought).ritual.cards,1)
 assert.equal(bought.pending.op,'first')
 validate(pos(bought))
})
test('Blindsight keeps the idol and offers exile instead of the printed benefit',async()=>{
 let g=game(true)
 const p=all(g)
 p.travelPool=['plane'];p.compass=2
 g=step(g,'leader:prepare:el-starter-3')
 g=await reload(move(g,'site',0))
 assert.equal(g.pending.op,'blindsight')
 const normal=choose(g,/Use the idol/)
 const changed=choose(choose(g,/Exile instead/),/Fear/)
 assert.equal(active(changed).compass,active(normal).compass-1)
 assert.equal(active(changed).idols,1)
 assert.equal(active(changed).ritual.cards,1)
 assert.equal(changed.sites[0].tile,normal.sites[0].tile)
 validate(pos(changed))
})
test('Cursed Idol permits a ritual inside an existing main action and spent tiles never create Fear cards',async()=>{
 let g=game(true)
 g.main=true
 ritualPile(g,2)
 active(g).fearTiles=1
 g=choose(effect(g,'idolBenefit'),/perform a ritual/)
 g=await reload(choose(g,/Fear tile/))
 assert.equal(pileSize(active(g)),3)
 const spent=choose(g,/Return 2 Fear .*1 tile/)
 assert.deepEqual(active(spent).ritual,{cards:1,tiles:0})
 assert.equal(spent.fear,13)
 const cards=choose(g,/Return 2 Fear .*0 tiles/)
 assert.deepEqual(active(cards).ritual,{cards:0,tiles:1})
 assert.equal(cards.fear,14)
 validate(pos(spent))
})
test('Reject foreign role state, impossible tokens, an invalid ritual pile and mismatched slots',()=>{
 for(const bad of [
   p=>p.snacks=['camp:0',null,null],p=>p.snacks=[null,'site:8',null],p=>p.ritual={cards:0,tiles:0},
   p=>p.snacks=[null,'camp:2','camp:2'],p=>p.archaeologists=2,p=>p.scouting='yes'
 ]){
   const g=game();bad(active(g));assert.throws(()=>validate(pos(g)))
 }
 for(const bad of [p=>p.ritual.cards++,p=>p.ritual.tiles=-1,p=>p.slots.pop(),p=>p.snacks=[]]){
   const g=game(true);bad(active(g));assert.throws(()=>validate(pos(g)))
 }
})
test('The Mystic can exile a drawn Fear with First Aid Kit and return to the same decision offline',async()=>{
 const g=game(true)
 const p=all(g)
 p.deck.push(p.hand.splice(p.hand.findIndex(c=>c.type==='fear'),1)[0],p.hand.pop())
 const id='el-item-14'
 if(g.market.includes(id))g.market[g.market.indexOf(id)]=g.items.shift()
 else g.items.splice(g.items.indexOf(id),1)
 p.hand.push({id,type:'item'})
 const revealed=step(g,'use:'+id)
 const next=await reload(choose(revealed,/Exile Fear/))
 assert.equal(active(next).ritual.cards,1)
 assert.equal(next.fear,g.fear)
 assert.equal(next.pending.op,'aidPick')
})
test('With no Fear cards left, a marked slot gives a tile that can be exiled immediately',async()=>{
 const g=game(true)
 ritualPile(g,g.fear)
 takeIdol(g)
 const placed=step(g,'slot:2:blue')
 assert.equal(active(placed).fearTiles,1)
 const exiled=await reload(choose(placed,/Exile a Fear tile/))
 assert.equal(active(exiled).fearTiles,0)
 assert.equal(active(exiled).ritual.tiles,1)
 assert.equal(exiled.fear,0)
 assert.equal(active(exiled).arrowhead,1)
})
