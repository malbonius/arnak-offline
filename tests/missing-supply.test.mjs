import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,actions,active,guardian,travel,targets,payments} from '../engine/field.mjs'
import {allCards,freeItem} from '../engine/catalogue.mjs'
import {assistantPower} from '../engine/research.mjs'
import {sets} from '../art-index.mjs'
import {validate,exportSave,readSave} from '../saves.mjs'
import {scoreExpedition} from '../engine/scoring.mjs'
const item=i=>'me-item-'+i,art=i=>'me-artefact-'+i
const pos=g=>({game:g,n:g.players.length,order:g.players.map(p=>p.colour),s:g.seed,i:g.active,view:'Board'})
function fresh(board='bird',opts={}){
 const g=start(2,42,undefined,board,{me:true,...opts})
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
test('Both independent supply choices, all seat counts and Snake rescues',()=>{
 for(const pool of ['base','el'])for(const board of ['bird','snake'])for(const n of [2,3,4]){
   const g=start(n,77,undefined,board,{pool,me:true})
   const el=pool==='el'
   assert.equal(g.items.length+5,el?79:61)
   assert.equal(g.artefacts.length+1,el?60:48)
   assert.equal(g.guardians.length,el?23:18)
   const sizes=g.assistants.map(s=>s.length)
   assert.equal(g.rescue.length,board==='snake'?n:0)
   assert.ok(Math.max(...sizes)-Math.min(...sizes)<=1)
   assert.equal(g.assistants.flat().length+g.rescue.length,el?19:16)
   assert.ok(!g.siteDecks.flat().some(id=>id.startsWith('me-')))
   validate(pos(g))
   delete g.options.me
   assert.throws(()=>validate(pos(g)))
 }
})
test('Costs, points, travel and timing transcribed from the 34 printed footers and corners',()=>{
 const rows=[
 ['21c','32pp','11ss','21ps','21cs','32c','21s','11c','31cc','32ss','22ss','31c','21pc','22cc','21s','33c','31bb','11cc','11s','11s','11p'],
 ['42p','31p','42p','31p','21p','32p','42p','31p','31p','41p','31p','31p','11p']]
 rows.forEach((list,k)=>list.forEach((reference,i)=>{
   const id=k?art(i):item(i),d=allCards[id]
   assert.equal(d.name,sets.me.parts[id].label)
   assert.equal(''+d.cost+d.points+travel(d).split(' ').map(s=>s[0]).join(''),reference,d.name)
   assert.equal(freeItem(d),!k&&[10,12,13,15].includes(i))
 }))
})
for(const board of ['bird','snake'])test('Buy and play every new card, restore choices and score · '+board,()=>{
 for(const d of Object.values(allCards).filter(x=>x.id.startsWith('me-'))){
   const {id,type,cost,currency}=d
   const g=fresh(board),slot=type==='item'?1:0
   takeCard(g,id)
   ;(slot?g.items:g.artefacts).push(g.market[slot])
   g.market[slot]=id
   const bought=step(g,'buy:'+id)
   assert.equal(active(bought)[currency],9-cost,d.name)
   assert.equal(scoreExpedition(active(bought)).points[slot?'items':'artefacts'],d.points)
   if(slot)assert.equal(active(bought).deck.at(-1).id,id)
   else{
     assert.equal(bought.pending.op,'first')
     assert.equal(active(bought).tablet,9)
     assert.ok(!actions(bought).some(a=>a.id.startsWith('variant:')))
   }
   finish(bought)
   const played=play(fresh(board),id)
   assert.equal(played.main,!freeItem(d),d.name)
   finish(played)
 }
})
test('The four printed idol effects resolve before the site and never consume hidden effects',()=>{
 const seen=new Set()
 for(let seed=0;seed<100&&seen.size<4;seed++){
   let g=start(2,seed,undefined,'bird',{me:true})
   const i=g.sites.findIndex(s=>s.level===2&&s.face.startsWith('me-')&&!seen.has(s.face))
   if(i<0)continue
   const face=g.sites[i].face;seen.add(face)
   win(g,'guardian0',true)
   const p=active(g);p.compass=10;p.coin=10
   const tile='site2-0',deck=g.siteDecks[1]
   deck.unshift(...deck.splice(deck.indexOf(tile),1))
   const t=targets(g).find(t=>t.type==='site'&&t.i===i)
   const payment=payments(g,t).findIndex(pay=>pay.ids.every(s=>s.startsWith('pilot')))
   g=step(g,{...t,payment})
   if(face!=='me-idol-3')assert.equal(g.sites[i].tile,null)
   g=finish(g)
   const a=active(g)
   assert.equal(a.idols,2)
   assert.equal(g.sites[i].tile,tile)
   assert.equal(a.deck.length,Number(face!=='me-idol-0'))
   assert.equal(a.templeTiles.length,Number(face==='me-idol-1'))
   assert.equal(a.won[0].used,face!=='me-idol-2')
   assert.equal(a.tablet,face==='me-idol-3'?2:0)
   assert.equal(g.fear,face==='me-idol-3'?14:15)
 }
 assert.equal(seen.size,4)
})
test('Silver choices, both gold benefits and the three printed guardian costs',()=>{
 for(const [i,pair] of [['upgradeShip','compass ship'],['tabletCar','compass car'],['exile','draw'],['compass','coin restoreBoon']].entries()){
   const id='me-assistant'+i
   assert.deepEqual([assistantPower(id,false),assistantPower(id,true)],pair)
   for(const gold of [false,true]){
     const g=fresh(),stack=g.assistants.find(s=>s.includes(id))
     stack.splice(stack.indexOf(id),1);active(g).assistants.push({id,gold,used:false})
     const h=finish(step(g,'assist:'+id))
     assert.ok(active(h).assistants[0].used)
     if(gold&&i<2)assert.deepEqual(active(h).travelPool,[i?'car':'ship'])
   }
 }
 for(const [i,cost] of ['arrowhead arrowhead','plane tablet tablet','discard compass compass'].entries()){
   const id='me-guardian-'+i
   assert.equal(guardian(id).cost,cost)
   const g=fresh();win(g,id)
   const a=actions(g).find(a=>a.id.startsWith(id+':'))
   assert.ok(a.free)
   const h=step(g,a.id)
   assert.equal(active(h).won[0].used,true)
   if(i===0)assert.equal(active(h).hand.length,6)
   else assert.equal(active(h)[i===1?'compass':'arrowhead'],10)
 }
})
test('The Loupe waits for a paid glass action and the Feather waits until after notebook rewards',async()=>{
 let g=play(fresh(),item(11))
 assert.equal(active(g).glassJewels,1)
 g=step(step(g,'end'),'pass')
 const a=active(g);a.jewel=0
 assert.ok(!actions(g).some(x=>x.id==='research:glass:1:1'))
 g=step(g,'research:glass:1:0')
 assert.equal(active(g).jewel,1)
 assert.equal(active(g).glassJewels,undefined)
 g=step(g,'end')
 g=finish(play(g,art(10)))
 assert.equal(active(g).bookTablets,1)
 g=step(g,'end')
 const held=active(g).tablet
 g=step(g,'research:book:1:0')
 assert.equal(g.pending.op,'recruit')
 assert.equal(active(g).tablet,held)
 g=(await readSave(new Blob([await exportSave(pos(g))]))).game
 g=finish(g)
 assert.equal(active(g).tablet,held+1)
 assert.equal(active(g).bookTablets,undefined)
})
test('Stacked Loupe rewards also pay out on a temple tile purchase',()=>{
 const g=fresh()
 Object.assign(active(g),{glass:8,templeScore:23,glassJewels:2})
 g.templeBonuses.pop()
 const h=step(g,'research:temple:3')
 assert.equal(active(h).jewel,11)
 assert.deepEqual(active(h).templeTiles,[2])
 validate(pos(h))
})
test('Spectacles buys an exiled artefact without changing the row, including its initial effect',()=>{
 let g=fresh()
 g.exile.push(takeCard(g,art(4)).id)
 g=step(step(play(g,item(9)),'end'),'pass')
 const row=g.market.slice(),coin=active(g).coin,compass=active(g).compass
 g=step(g,'buy:'+art(4))
 assert.equal(g.pending.op,'first')
 g=finish(g)
 assert.equal(active(g).coin,coin+2)
 assert.equal(active(g).compass,compass-2)
 assert.deepEqual(g.market,row)
 assert.ok(!g.exile.includes(art(4)))
 g=step(step(g,'end'),'pass')
 assert.ok(!g.players[0].spectacles)
})
test('Miner’s Helmet ignores only site Fear and continues to work after exile',()=>{
 let g=fresh()
 const s=g.sites[0]
 s.tile='site1-2';s.face=null;active(g).idols++
 g.siteDecks[0].splice(g.siteDecks[0].indexOf(s.tile),1)
 s.guardian=g.guardians.shift()
 g=play(g,item(15))
 const p=active(g)
 g.exile.push(p.play.pop().id)
 const fear=g.fear
 g=step(g,{type:'site',i:0,payment:0})
 assert.equal(g.fear,fear)
 assert.equal(active(g).jewel,10)
 g=step(step(step(g,'end'),'pass'),'pass')
 assert.equal(g.fear,fear-1)
 assert.ok(!active(g).helmet)
 validate(pos(g))
})
test('Dark Statuette protects Hidden Fear, locks free actions and survives mid-selection reload',async()=>{
 let g=fresh('bird',{pool:'el',leaders:['Captain','Mystic']})
 const p=active(g)
 p.deck.push(...p.hand.splice(0))
 p.hand.push(takeCard(g,item(10)))
 g=play(g,art(9))
 assert.equal(g.pending.op,'darkPick')
 assert.equal(active(g).deck.length,3)
 assert.ok(active(g).deck.some(c=>c.id==='el-starter-10'))
 assert.ok(!actions(g).some(a=>a.free))
 g=pick(g,/Keep/)
 assert.equal(g.pending.drawn.length,2)
 g=(await readSave(new Blob([await exportSave(pos(g))]))).game
 g=pick(g,/Keep/)
 assert.equal(active(g).play.length,2)
 assert.equal(active(g).hand.length,3)
 assert.ok(actions(g).some(a=>a.id==='use:'+item(10)))
 validate(pos(g))
})
test('Cursed Coin can retrieve Hidden Fear and the Diary never repeats a benefit',()=>{
 let g=fresh('bird',{pool:'el',leaders:['Captain','Mystic']})
 const p=active(g),zone=p.hand.some(c=>c.id==='el-starter-10')?p.hand:p.deck
 p.play.push(zone.splice(zone.findIndex(c=>c.id==='el-starter-10'),1)[0])
 g=pick(play(g,item(19)),/Hidden Fear/)
 assert.ok(active(g).hand.some(c=>c.id==='el-starter-10'))
 validate(pos(g))
 g=fresh()
 Object.assign(active(g),{book:3,glass:3})
 g=pick(play(g,item(3)),/Draw one/)
 g=pick(g,/Draw top/)
 assert.equal(g.pending.left,1)
 assert.ok(!choices(g).some(a=>a.label.includes('Draw')))
 g=pick(g,/compass/)
 assert.equal(g.pending,null)
 validate(pos(g))
})
test('Three hand-only artefact alternatives pay a tablet, exile their source and apply distinct rewards',()=>{
 let g=fresh()
 g=play(g,art(3),'variant:')
 assert.equal(g.pending.op,'freeArtefact')
 assert.equal(active(g).tablet,8)
 assert.ok(g.exile.includes(art(3)))
 const before=active(g).compass
 g=step(g,choices(g)[0].id)
 assert.equal(active(g).compass,before)
 assert.equal(g.pending.op,'first')
 finish(g)
 g=fresh()
 for(const id of g.guardians.slice(0,4))win(g,id,true)
 g=play(g,art(4),'variant:')
 g=finish(g)
 assert.deepEqual(active(g).won.map(w=>w.used),[false,false,false,true])
 g=fresh()
 g.camps[0].workers[0]=0;active(g).archaeologists--
 g.camps[0].guardian=g.guardians.shift()
 g=finish(play(g,art(12),'variant:'))
 assert.equal(active(g).coin,10)
 assert.equal(active(g).won.length,1)
})
test('The Calendar permits a pass after the camp and increases only the next opening hand',()=>{
 let g=play(fresh(),art(11))
 g=pick(g,/Two coins/)
 g=pick(g,/Pass this round/)
 g=step(g,'end')
 assert.deepEqual(g.passed,[0])
 g=finish(step(g,'pass'))
 assert.equal(g.players[0].hand.length,6)
 assert.equal(g.players[1].hand.length,5)
 assert.equal(g.players[0].calendar,undefined)
})
test('Confused Compass uses the bottom tile in place without gaining the camp reward, Walking Stick uses adjacent camps',()=>{
 let g=play(fresh(),item(17))
 const bottom=g.siteDecks[0].at(-1)
 g=step(g,choices(g).find(a=>a.trip?.target.i===0).id)
 assert.equal(active(g).coin,9)
 assert.equal(g.pending.tile,bottom)
 g=finish(g)
 assert.equal(g.siteDecks[0].at(-1),bottom)
 g=play(fresh(),item(16))
 g=step(g,choices(g).find(a=>a.trip?.target.i===1&&a.trip.target.slot===0).id)
 assert.equal(active(g).compass,11)
 assert.deepEqual(choices(g).slice(0,2).map(a=>a.label),['Two coins','Two tablets'])
 assert.equal(active(pick(g,/Two tablets/)).tablet,11)
})
test('Radio uses gold and rotates once. Gold travel lasts until the end of the turn',()=>{
 let g=fresh()
 const id='me-assistant0',stack=g.assistants.find(s=>s.includes(id)),j=g.assistants.indexOf(stack)
 stack.unshift(...stack.splice(stack.indexOf(id),1))
 g=play(g,item(4))
 const a=choices(g).find(a=>a.image===id)
 assert.ok(a.goldFace)
 g=step(g,a.id)
 assert.equal(g.assistants[j].at(-1),id)
 assert.deepEqual(active(g).travelPool,['ship'])
 assert.equal(active(g).compass,10)
 assert.deepEqual(step(g,'end').players[0].travelPool,[])
 validate(pos(g))
})
test('Branch converts travel into compasses and discard into draw, Origin spends any boon once',()=>{
 let g=fresh()
 win(g,'me-guardian-1')
 g=finish(play(g,art(5)))
 assert.equal(active(g).tablet,10)
 assert.equal(active(g).compass,10)
 assert.ok(active(g).won[0].used)
 g=fresh()
 win(g,'me-guardian-2')
 g=finish(play(g,art(5)))
 assert.equal(active(g).compass,11)
 assert.equal(active(g).hand.length,6)
 g=fresh()
 win(g,'guardian1')
 g=step(play(g,art(6)),'guardian1:tablet')
 assert.equal(active(g).tablet,9)
 assert.ok(active(g).won[0].used)
 assert.ok(!actions(g).some(a=>a.id==='guardian1:tablet'))
})
