import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,actions,active,guardian,travel,targets,payments} from '../engine/field.mjs'
import {allCards,freeItem} from '../engine/catalogue.mjs'
import {assistantPower} from '../engine/research.mjs'
import {sets} from '../art-index.mjs'
import {validate,exportSave,readSave} from '../saves.mjs'
import {scoreExpedition} from '../engine/scoring.mjs'
const item=i=>"ss-item-"+i,art=i=>"ss-artefact-"+i
const pos=g=>({game:g,n:g.players.length,order:g.players.map(p=>p.colour),s:g.seed,i:g.active,view:'Board'})
function fresh(board='bird',opts={}){
 const g=start(2,42,undefined,board,{parts:preset(24),...opts})
 Object.assign(active(g),{coin:9,tablet:9,compass:9,jewel:9,arrowhead:9})
 return g
}
function takeCard(g,id){
 const deck=allCards[id].type==='item'?g.items:g.artefacts
 if(g.market.includes(id))g.market[g.market.indexOf(id)]=deck.shift()
 else {assert.ok(deck.includes(id),id);deck.splice(deck.indexOf(id),1)}
 return {id,type:allCards[id].type}
}
function play(g,id,prefix='use:'){
 active(g).hand.push(takeCard(g,id))
 return step(g,prefix+id)
}
function win(g,id,used=false){
 assert.ok(g.guardians.includes(id))
 g.guardians.splice(g.guardians.indexOf(id),1)
 active(g).won.push({id,used})
}
const choices=g=>actions(g).filter(a=>!a.free)
function pick(g,re){
 const a=choices(g).find(a=>re.test(a.label))
 assert.ok(a,JSON.stringify([re.source,g.pending,choices(g).map(a=>a.label)]))
 return step(g,a.id)
}
function finish(g){
 for(let i=0;g.pending&&i<32;i++){
   validate(pos(g))
   g=step(JSON.parse(JSON.stringify(g)),choices(g)[0].id)
 }
 assert.equal(g.pending,null)
 validate(pos(g))
 return g
}
import {preset} from '../engine/modules.mjs'
import {shipmentCards} from '../engine/shipment.mjs'
import {finalResults} from '../engine/scoring.mjs'
import {reviewStep,turnHistory} from '../turn-review.mjs'
const promo='pr-artefact-1'
function row(g,id){
 const deck=allCards[id].type==='item'?g.items:g.artefacts
 const slot=deck===g.items?1:0
 takeCard(g,id)
 deck.push(g.market[slot]);g.market[slot]=id
}
for(const d of Object.values(shipmentCards)){
 test('Printed card, acquisition, play and save · '+d.name,()=>{
   const g=fresh()
   row(g,d.id)
   const owned=step(g,'buy:'+d.id)
   const paid=d.mixed?pick(owned,/Pay/):owned
   assert.equal(active(paid)[d.currency],9-d.cost)
   assert.equal(scoreExpedition(active(paid)).points[d.type+'s'],d.points)
   assert.equal(sets[d.id.slice(0,2)].parts[d.id].label,d.name)
   finish(paid)
   const used=play(fresh(),d.id)
   if(!d.effect.includes('extraAction'))assert.equal(used.main,!freeItem(d))
   finish(used)
 })
}
test('Both sets add only the selected types and replace just one site',()=>{
 for(const a of [0,8,16,24])for(const i of [0,8,16,24])for(const s of [0,8]){
   const g=fresh('bird',{parts:{...preset(0),items:i,artefacts:a,sites:s}})
   assert.equal(g.items.length,35+(i&8?20:0)+(i&16?2:0))
   assert.equal(g.artefacts.length,34+(a&8?30:0)+(a&16?2:0))
   assert.equal(g.siteDecks[0].length,10)
   assert.equal(g.siteDecks[0].includes('site1-3'),!s)
   assert.equal(g.siteDecks[0].includes('ss-site1-0'),!!s)
   assert.equal(g.siteDecks[1].length,s?8:6)
   validate(pos(g))
 }
})
test('Costs, travel and negative points match the four promos and two Shipment sheets',()=>{
 const data=[
  [item,'22cc 21ss 32c 21c 22s 21pp 11s 31s 11c 42cc 32cc 22ss 31c 21s 42cs 31ss 21s 21c 22ss 21c'],
  [art,'32p 31p 32p 32p 32p 22p 22p 42p 41p 31p 42p 21p 42p 31p 1-1p 2-2p 2-3p 42p 31p 32p 21p 31p 31p 31p 21p 31p 32p 32p 41p 21p'],
  [i=>'pr-item-'+i,'11cs 42sc'],[i=>'pr-artefact-'+i,'21p 31p']]
 for(const [id,values] of data)values.split(' ').forEach((value,i)=>{
   const d=allCards[id(i)]
   assert.equal(''+d.cost+d.points+travel(d).split(' ').map(v=>v[0]).join(''),value,d.name)
 })
})
test('Tribute supports all five splits including coins only, preserved during restore',async()=>{
 const g=fresh();row(g,art(8))
 const h=step(g,'buy:'+art(8))
 const restored=(await readSave(new Blob([await exportSave(pos(h))]))).game
 assert.equal(choices(restored).length,5)
 for(const [n,a] of choices(restored).entries()){
   const p=active(step(restored,a.id))
   assert.deepEqual([p.coin,p.compass],[9-n,5+n])
 }
})
test('Crossbow mixes exile and compass and stops at three guardians',()=>{
 const g=fresh()
 for(const id of g.guardians.slice(0,4))win(g,id)
 let h=pick(play(g,item(2)),/Exile/)
 h=pick(h,/Fear/)
 h=pick(pick(h,/compass/),/compass/)
 assert.equal(active(h).compass,11);assert.equal(h.pending,null)
 validate(pos(h))
})
test('Golden Wing lasts through multiple flights, then expires at round end',()=>{
 let h=play(fresh(),art(7))
 for(let i=0;i<2;i++){
   const t=targets(h={...h,main:false}).find(t=>t.type==='camp'&&t.i===i&&!t.slot)
   const payment=payments(h,t).findIndex(p=>p.ids[0]==='pilot0')
   const before=active(h).coin
   h=step(h,{type:'camp',i,slot:0,payment})
   assert.equal(active(h).coin,before-1+(i===0?2:0))
 }
 h=step(step(step(h,'end'),'pass'),'pass')
 assert.equal(h.players[0].wing,undefined)
})
test('Additional main action preserves travel and does not refill the row',()=>{
 const g=fresh();row(g,art(5))
 const h=pick(step(g,'buy:'+art(5)),/Use/)
 assert.equal(h.main,false);assert.equal(h.market[0],null)
 assert.deepEqual(active(h).travelPool,['ship','ship'])
 assert.ok(actions(h).some(a=>a.id==='end'))
 const t=targets(h).find(t=>t.type==='camp'&&t.slot===0)
 const payment=payments(h,t).findIndex(pay=>pay.ids.includes('pool0'))
 const dig=step(h,{type:'camp',i:t.i,slot:0,payment})
 assert.equal(dig.main,true);assert.equal(dig.additional,undefined)
 assert.ok(step(dig,'end').market[0])
})
test('Ominous Warpaint takes two Fear on Shovel exile and none on market removal',()=>{
 const g=fresh('bird',{parts:preset(25)});row(g,art(16))
 const h=finish(pick(play(g,'el-item-3'),/Ominous/))
 assert.equal(h.fear,g.fear-2);assert.ok(h.exile.includes(art(16)))
 const k=step(step(g,'pass'),'pass')
 assert.equal(k.fear,g.fear)
})
test('Fancy Tea Set wins a points tie even from the deck',()=>{
 const g=fresh()
 const p=active(g);p.deck.push(takeCard(g,item(4)))
 g.players[1].deck.push(takeCard(g,item(0)))
 g.done=true;g.round=5
 assert.equal(finalResults(g).reason,'tea')
 assert.equal(finalResults(g).winners[0].seat,1)
})
test('Runes disclose the chosen deck once and exile themselves, preserving the remaining order',()=>{
 const g=fresh(),other=g.players[1]
 other.deck.push(takeCard(g,'item-4-1'),...other.hand.splice(0,2))
 const before=other.deck.map(c=>c.id)
 const used=play(g,promo)
 const q=choices(used)[0]
 const seen=step(used,q.id)
 assert.ok(reviewStep(used,seen,q.id).lock)
 const id=choices(seen).find(a=>a.image==='item-4-1').id
 const copied=finish(pick(step(seen,id),/Copy/))
 assert.ok(copied.exile.includes(promo));assert.ok(!copied.exile.includes('item-4-1'))
 assert.deepEqual(copied.players[1].deck.map(c=>c.id),['item-4-1',before[0],...before.slice(2)])
})
test('Waystones moves only the two tiles then activates one',()=>{
 const g=fresh(),p=active(g)
 for(let i=0;i<2;i++){
   const s=g.sites[i]
   s.tile=g.siteDecks[0].shift();s.face=null;p.idols++
 }
 g.sites[0].guardian=g.guardians.shift();g.sites[1].worker=0;p.archaeologists--
 const h=pick(pick(play(g,art(28)),/Site 1 /),/Site 2 /)
 assert.equal(h.sites[0].tile,g.sites[1].tile);assert.equal(h.sites[0].guardian,g.sites[0].guardian)
 assert.equal(h.sites[1].worker,0);assert.equal(choices(h).length,2)
 finish(h)
})
test('Shipping Crate buys at a discount before drawing the bottom card, even with Landing Net',()=>{
 for(const useNet of [false,true]){
   const g=fresh()
   row(g,item(9))
   if(useNet)active(g).net=true
   const bottom=active(g).deck.at(-1).id
   let h=pick(play(g,item(15)),/Llama/)
   assert.equal(active(h).coin,7)
   assert.equal(active(h).deck.at(-1).id,item(9))
   if(useNet)h=pick(h,/on top/)
   h=pick(h,/Draw bottom/)
   assert.equal(active(h).hand.at(-1).id,useNet?bottom:item(9))
   if(!useNet)validate(pos(h))
 }
 const h=play(fresh(),item(15))
 assert.equal(step(h,choices(h).at(-1).id).pending.op,'bottom')
})
test('Each new site resolves after the idol and before revealing a guardian',()=>{
 for(const id of ['ss-site1-0','ss-site2-0','ss-site2-1']){
   const g=fresh(),level=id.includes('site1')?1:2,i=level===1?0:8,deck=g.siteDecks[level-1]
   deck.unshift(...deck.splice(deck.indexOf(id),1))
   let h=step(g,{type:'site',i,payment:0,slot:0},{staged:true})
   for(let j=0;j<8&&h.pending?.kind!=='discovery';j++)h=step(h,choices(h).at(-1).id)
   assert.equal(h.pending.stage,'idol')
   validate(pos(h))
   h=step(h,'reveal:idol')
   assert.equal(h.sites[i].tile,id)
   const {coin,compass,idols}=active(h)
   if(level===1){
     h=pick(h,/coin and 2/)
     assert.deepEqual([active(h).coin,active(h).compass],[coin+1,compass+2])
   }else{
     assert.equal(h.pending.op,'key')
     h=step(h,'slot:pair')
     assert.equal(active(h).idols,idols-1)
     h=pick(h,/Empty slot/)
     assert.equal(active(h).idols,idols)
     assert.equal(active(h).slots[0],null)
   }
   assert.equal(h.sites[i].guardian,null)
   validate(pos(h))
   h=step(h,'reveal:site')
   assert.equal(h.sites[i].guardian,g.guardians[0])
   finish(h)
 }
})
test('Rat returns a camp worker and Alicorn spends a coin and denies the boon while rewarding Plaster Casting',()=>{
 const g=fresh(),p=active(g)
 g.camps[0].workers[0]=0;p.archaeologists--
 const h=finish(play(g,'pr-item-0'))
 assert.equal(active(h).archaeologists,2)
 assert.equal(h.camps[0].workers[0],null)
 g.sites[0].tile=g.siteDecks[0].shift()
 g.sites[0].face=null;p.idols++
 g.sites[0].worker=0;p.archaeologists--
 g.sites[0].guardian=g.guardians.shift()
 const cast=play(g,item(12))
 cast.main=false
 const won=finish(play(cast,'pr-artefact-0'))
 assert.deepEqual(active(won).won,[{id:g.sites[0].guardian,used:true}])
 assert.equal(active(won).tablet,10)
 assert.equal(active(won).coin,8)
})
test('Saxophone uses each exposed assistant once and leaves the stacks untouched',()=>{
 let h=play(fresh(),'pr-item-1')
 const stacks=structuredClone(h.assistants)
 for(let i=0;i<3;i++){
   const opts=choices(h).filter(a=>a.label.startsWith('Silver'))
   assert.equal(opts.length,3-i)
   h=step(h,opts[0].id)
   while(h.pending&&h.pending.op!=='sax')h=step(h,choices(h)[0].id)
   validate(pos(h))
 }
 assert.ok(h.main);assert.ok(!h.pending)
 assert.deepEqual(h.assistants,stacks)
})
test('Runes keep the compass from Arnakology without borrowing the Professor’s archive',()=>{
 const g=fresh('bird',{leaders:['Falconer','Professor']})
 const owner=g.players[1]
 owner.deck.push(...owner.hand.splice(owner.hand.findIndex(c=>c.id==='el-starter-7'),1))
 let h=pick(play(g,promo),/Inspect/)
 const selected=pick(h,/Arnakology/)
 const back=choices(selected).find(a=>a.label.includes('another card'))
 h=step(selected,back.id)
 assert.ok(!reviewStep(selected,h,back.id).lock)
 h=finish(pick(pick(h,/Arnakology/),/Copy/))
 assert.equal(active(h).compass,10)
 assert.equal(h.players[1].deck[0].id,'el-starter-7')
 assert.deepEqual(h.players[1].archive,owner.archive)
})
test('Obsidian Feathers waits for notebook research and survives glass movement',()=>{
 let h=finish(play(fresh(),art(13)))
 assert.equal(active(h).bookArrows,1)
 h.main=false
 h=finish(step(h,'research:glass:1:0'))
 assert.equal(active(h).bookArrows,1)
 h.main=false
 const before=active(h).arrowhead
 h=step(h,'research:book:1:0')
 assert.equal(active(h).arrowhead,before-1) // Pay the bridge first.
 assert.equal(h.pending.op,'recruit')
 h=finish(h)
 assert.equal(active(h).bookArrows,undefined)
 assert.equal(active(h).arrowhead,before)
})
test('Runes resolve copies of every other market card with a save at each choice',()=>{
 for(const id of Object.keys(allCards)){
   if(id===promo)continue
   const g=fresh('bird',{parts:preset(id==='artefact-1-4'?30:31)})
   const owner=g.players[1]
   owner.deck.push(takeCard(g,id))
   const h=pick(play(g,promo),/Inspect/)
   const selected=step(h,choices(h).find(a=>a.image===id).id)
   for(const a of choices(selected).slice(0,-2)){
     const copied=finish(step(selected,a.id))
     assert.equal(copied.players[1].deck[0].id,id)
   }
 }
})
test('Runes can inspect all eight leaders and skip unavailable board powers',()=>{
 for(const opponent of ['Baroness','Professor','Mechanic','Journalist','Mystic','Captain','Explorer','Falconer']){
   const g=finish(fresh('bird',{leaders:[opponent==='Falconer'?'Journalist':'Falconer',opponent]}))
   assert.equal(g.active,0,opponent)
   active(g).tablet=9
   const owner=g.players[1]
   owner.deck.push(...owner.hand.filter(c=>c.id!=='el-starter-23'))
   owner.hand=owner.hand.filter(c=>c.id==='el-starter-23')
   const h=pick(play(g,promo),/Inspect/)
   for(const [i,c] of owner.deck.entries()){
     const selected=step(h,choices(h)[i].id)
     validate(pos(selected))
     if(opponent==='Mechanic')assert.equal(choices(selected).length,2)
     for(const a of choices(selected).slice(0,-1)){
       const copied=finish(step(selected,a.id))
       assert.equal(copied.players[1].deck[0].id,c.id)
     }
   }
 }
})

import {ensureParts} from '../engine/modules.mjs'
import {unpickPayment,paymentStep} from '../payment-picker.mjs'
test('Surveyor’s Set reduces compass cost alone, including three-icon Spider travel',()=>{
 for(const [board,i,cost] of [['snake',5,'compass boot boot'],['owl',4,'compass coin coin boot boot'],
    ['spider',3,'compass boot boot'],['spider',11,'compass compass compass compass boot car ship']]){
   const h=play(fresh(board,{parts:ensureParts(preset(31),board,2)}),item(18))
   const trips=choices(h).filter(a=>a.trip?.target.type==='site'&&a.trip.target.i===i)
   assert.ok(trips.length)
   for(const {trip} of trips)assert.equal(trip.target.cost,cost)
 }
})
test('Copied Metal Detector offers coins or a discount with all three Tribute splits',async()=>{
 const g=fresh('bird',{parts:preset(31)})
 row(g,item(10));row(g,art(8))
 const h=play(g,'el-item-0')
 assert.equal(active(pick(h,/Metal Detector.*gain/)).coin,12)
 const d=pick(h,/Metal Detector.*buy/)
 const pay=pick(d,/Grand Tribute/)
 assert.equal(pay.pending.cost,2)
 assert.equal(reviewStep(d,pay,choices(d)[0].id).lock,false)
 const restored=(await readSave(new Blob([await exportSave(pos(pay))]))).game
 assert.equal(choices(restored).length,3)
 for(const [i,a] of choices(restored).entries()){
   const paid=step(restored,a.id),p=active(paid)
   assert.deepEqual([p.coin,p.compass],[9-i,7+i])
   finish(paid)
 }
})
test('Tool Box can copy either side of the pass decision for both timepieces',()=>{
 for(const [id,key] of [['item-0-22','coin'],['item-2-9','compass']]){
   const g=fresh('bird',{parts:preset(31)})
   row(g,id)
   const h=play(g,'el-item-0'),normal=pick(h,/Copy (Watch|Chronometer)/)
   assert.ok(!normal.forcePass)
   assert.deepEqual([active(normal).coin,active(normal).compass],key==='coin'?[11,9]:[10,10])
   const last=pick(h,/pass for this round/)
   assert.ok(last.forcePass)
   assert.equal(active(last)[key],12)
   assert.deepEqual(step(last,'end').passed,[0])
 }
})
test('Runes copying Tool Box exile only the Runes and do not reveal the same deck twice',()=>{
 const g=fresh('bird',{parts:preset(31)}),owner=g.players[1]
 row(g,'item-2-13')
 owner.deck.push(takeCard(g,'el-item-0'))
 const order=owner.deck.map(c=>c.id)
 const seen=pick(play(g,promo),/Inspect/)
 const selected=pick(seen,/Tool Box/)
 const again=choices(selected).find(a=>a.label==='Choose another card')
 const returned=step(selected,again.id)
 assert.equal(reviewStep(selected,returned,again.id).lock,false)
 const box=pick(pick(returned,/Tool Box/),/Copy/)
 const target=choices(box).find(a=>a.image==='item-2-13')
 const done=finish(step(box,target.id))
 assert.ok(done.exile.includes(promo))
 assert.ok(done.market.includes('item-2-13'))
 assert.deepEqual(done.players[1].deck.map(c=>c.id),['el-item-0',...order.slice(0,-1)])
})
test('A suspended compulsory discard reserves the last hand card even inside an exile choice',async()=>{
 const g=fresh(),p=active(g)
 p.play.push(...p.hand.splice(0))
 for(const id of ['assistant4','assistant5']){
   const s=g.assistants.find(a=>a.includes(id))
   s.splice(s.indexOf(id),1)
   p.assistants.push({id,gold:false,used:false})
 }
 const due=pick(step(g,'assist:assistant5'),/Draw a card/)
 assert.equal(due.pending.op,'mustDiscard')
 const h=step(due,'assist:assistant4')
 assert.ok(!choices(h).some(a=>a.zone==='hand'))
 const next=step(h,choices(h).find(a=>a.zone==='play').id)
 const restored=(await readSave(new Blob([await exportSave(pos(next))]))).game
 assert.equal(restored.pending.op,'mustDiscard')
 assert.equal(choices(restored).length,1)
 assert.equal(active(finish(restored)).hand.length,0)
})
test('Identical ship boons can be spent independently, including discounted trips',()=>{
 const g=fresh()
 for(const id of ['guardian3','guardian9'])win(g,id)
 const ids=payments(g,{cost:'ship'}).flatMap(o=>o.ids).filter(id=>id.startsWith('guardian'))
 assert.deepEqual(ids,['guardian3','guardian9'])
 const h=play(g,item(18))
 const trips=choices(h).filter(a=>a.trip?.pay.ids.join()==='guardian3')
 assert.ok(trips.length)
 for(const {trip:{target:t}} of trips){
   const b=choices(h).find(a=>a.trip?.pay.ids.join()==='guardian9'&&a.trip.target.type===t.type&&a.trip.target.i===t.i)
   assert.ok(b)
   assert.deepEqual(active(step(h,b.id)).won.map(w=>w.used),[false,true])
 }
})
test('Changing one travel source keeps the others and closes gaps in pilot numbers',()=>{
 const chosen=Object.freeze(['pilot0','guardian9','pilot1'])
 const kept=unpickPayment(chosen,'pilot0')
 assert.deepEqual(kept,['guardian9','pilot0'])
 const row={pay:{ids:['guardian9','pilot0','pilot1']}}
 assert.deepEqual(paymentStep([row],kept).next,['pilot1'])
 assert.deepEqual(paymentStep([row],[...kept,'pilot1']).ready,[row])
 assert.deepEqual(unpickPayment(chosen,'guardian9'),['pilot0','pilot1'])
})
test('Shipping Crate can undo a visible purchase but protects every hidden bottom draw',()=>{
 for(const mode of ['buy','skip','netLeave','netMove']){
   const g=fresh(),history=turnHistory()
   row(g,item(9))
   if(mode.startsWith('net'))active(g).net=true
   let state=play(g,item(15))
   function run(re){
     const cmd=choices(state).find(a=>re.test(a.label)).id
     const next=step(state,cmd)
     const review=reviewStep(state,next,cmd,history)
     history.record(state,review)
     state=next
     return review
   }
   run(mode==='skip'?/Skip/:/Llama/)
   if(mode.startsWith('net'))run(mode==='netLeave'?/Leave at the bottom/:/on top/)
   const before=state
   const draw=run(/Draw bottom/)
   const hidden=mode==='skip'||mode==='netMove'
   assert.equal(draw.lock,hidden,mode)
   assert.equal(!!draw.ask,hidden)
   assert.equal(history.undo(),hidden?undefined:before)
   assert.ok(reviewStep(before,state,'draw',turnHistory()).lock)
 }
})
