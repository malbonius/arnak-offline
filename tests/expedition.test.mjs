import test from 'node:test'
import assert from 'node:assert/strict'
import {sets} from '../art-index.mjs'
import {start,active,actions,step,travel,guardian} from '../engine/field.mjs'
import {allCards,freeItem} from '../engine/catalogue.mjs'
import {assistantPower} from '../engine/research.mjs'
import {shiftStaff} from '../engine/market.mjs'
import {validate,exportSave,readSave} from '../saves.mjs'

const expanded=(board='bird',n=2,seed=42)=>start(n,seed,undefined,board,{pool:'el',staff:'red'})
const position=g=>({game:g,n:g.players.length,order:g.players.map(p=>p.colour),s:g.seed,i:g.active,view:'Board'})
const decisions=g=>actions(g).filter(a=>!a.free)
const choose=(g,re)=>{
 const a=decisions(g).find(a=>re.test(a.label))
 assert.ok(a,JSON.stringify([re.source,g.pending,decisions(g).map(a=>a.label)]))
 return step(g,a.id)
}
function resolve(g){
 for(let i=0;g.pending&&i<32;i++){
   validate(position(g))
   g=step(JSON.parse(JSON.stringify(g)),decisions(g)[0].id)
 }
 assert.equal(g.pending,null)
 validate(position(g))
 return g
}
function rich(board='bird'){
 const g=expanded(board)
 Object.assign(active(g),{coin:12,compass:12,tablet:12,arrowhead:12,jewel:12,glass:5})
 return g
}
function row(g,id,slot=allCards[id].type==='item'?1:0){
 const deck=allCards[id].type==='item'?g.items:g.artefacts
 const list=g.market.includes(id)?g.market:deck
 list[list.indexOf(id)]=g.market[slot]
 g.market[slot]=id
}
function hand(g,id){
 const deck=allCards[id].type==='item'?g.items:g.artefacts
 if(g.market.includes(id))g.market[g.market.indexOf(id)]=deck.shift()
 else deck.splice(deck.indexOf(id),1)
 active(g).hand.push({id,type:allCards[id].type})
}
function play(g,id){
 hand(g,id)
 return step(g,'use:'+id)
}
test('Leader board edges preserve the full Mystic and trim only the five padded boards',()=>{
 const boards=Object.values(sets.el.parts).filter(d=>d.group==='Leader boards')
 assert.equal(boards.length,6)
 for(const d of boards)assert.deepEqual(d.output,[d.label==='Mystic'?1270:980,328])
})
test('Expanded setup has one replacement each, rescue order and only 16 of 20 idols',()=>{
 for(const n of [2,3,4])for(const board of ['bird','snake']){
   const g=expanded(board,n),pool=[...g.market,...g.artefacts,...g.items],assistants=[...g.assistants.flat(),...g.rescue]
   assert.equal(pool.filter(id=>allCards[id].type==='item').length,58)
   assert.equal(pool.filter(id=>allCards[id].type==='artefact').length,47)
   assert.ok(pool.includes('el-artefact-7')&&!pool.includes('artefact-1-4'))
   assert.ok(assistants.includes('el-assistant3')&&!assistants.includes('assistant0'))
   assert.deepEqual(g.assistants.map(a=>a.length),board==='bird'?[5,5,5]:[4,4,7-n])
   assert.equal(g.rescue.length,board==='bird'?0:n)
   assert.equal(g.guardians.length,20)
   assert.deepEqual(g.siteDecks.map(a=>a.length),[15,9])
   assert.equal(g.sites.flatMap(s=>[s.face,...s.hidden]).length,16)
   validate(position(g))
   const clone=structuredClone(g)
   clone.options.pool='base'
   assert.throws(()=>validate(position(clone)))
 }
 const max=Array(7).fill(0)
 for(let s=0;s<100;s++){
   const faces=expanded('bird',2,s).sites.flatMap(t=>[t.face,...t.hidden])
   max.forEach((v,i)=>max[i]=Math.max(v,faces.filter(id=>id.endsWith(i)).length))
 }
 assert.deepEqual(max,[3,3,4,4,2,2,2])
})
test('Red staff takes one and two, then two on each side, skipping gaps without crossing sides',()=>{
 const g=expanded(),first=g.market.slice()
 shiftStaff(g)
 assert.deepEqual(g.exile,first.slice(0,3))
 assert.deepEqual(g.market.slice(2,5),first.slice(3))
 const second=g.market.slice()
 shiftStaff(g)
 assert.deepEqual(g.exile.slice(3).sort(),second.slice(0,4).sort())
 g.market[2]=null;g.market[3]=null;g.market[5]=null
 g.items=[];g.artefacts=[]
 const left=g.market.filter(Boolean)
 shiftStaff(g)
 assert.deepEqual(g.exile.slice(7).sort(),left.sort())
 assert.ok(g.market.every(x=>x===null))
})
test('Market audit in sheet order covers prices, points, printed travel, names and timing',()=>{
 for(const [type,costs,vp,icons] of [
   ['item','334141312223132221','121121111112121211','cs c cs cc ss c c p ss s cc pp bb s cs s c bb'.split(' ')],
   ['artefact','3432342334222','1211221212111',Array(13).fill('p')]
 ])for(let i=0;i<costs.length;i++){
   const id='el-'+type+'-'+i,d=allCards[id]
   assert.equal(sets.el.parts[id].label.replace(' (replacement)',''),d.name)
   assert.equal(d.cost,+costs[i],id)
   assert.equal(d.points,+vp[i],id)
   assert.equal(travel(d).split(' ').map(x=>x[0]).join(''),icons[i])
   assert.equal(freeItem(d),type==='item'&&[8,11,12,15].includes(i))
 }
})
async function restoreSequence(g){
 for(let i=0;g.pending&&i<32;i++){
   const file=await exportSave(position(g))
   const restored=(await readSave(new Blob([file]))).game
   assert.deepEqual(restored,JSON.parse(JSON.stringify(g)))
   assert.deepEqual(actions(restored),actions(g))
   g=step(restored,decisions(restored)[0].id)
 }
 assert.equal(g.pending,null)
 validate(position(g))
}
for(const board of ['bird','snake'])test(board+' · Buy and play all 31 expansion market faces with saves at each choice',async()=>{
 for(const d of Object.values(allCards).filter(x=>x.id.startsWith('el-'))){
   const g=rich(board)
   row(g,d.id)
   const bought=step(g,'buy:'+d.id)
   assert.equal(active(bought)[d.currency],12-d.cost)
   assert.equal(active(bought).tablet,12)
   await restoreSequence(bought)
   active(g).deck.push(...active(g).hand.splice(0,3))
   const played=play(g,d.id)
   assert.equal(played.main,!freeItem(d))
   if(d.type==='artefact')assert.equal(active(played).tablet,d.id==='el-artefact-6'?13:11,d.name)
   await restoreSequence(played)
 }
})
test('First Aid Kit locks free actions, restores a four-card inspection and allows two exiles',async()=>{
 let g=rich()
 active(g).deck.push(...active(g).hand.splice(0,3))
 g=play(g,'el-item-14')
 assert.equal(g.pending.drawn.length,4)
 assert.ok(actions(g).every(a=>!a.free))
 g=(await readSave(new Blob([await exportSave(position(g))]))).game
 g=choose(g,/^Exile/)
 assert.ok(!decisions(g).some(a=>a.label.startsWith('Keep')))
 g=choose(g,/^Exile/)
 const [a,b]=g.pending.drawn
 g=choose(g,/Place on top/)
 assert.ok(actions(g).every(a=>!a.free))
 g=choose(g,/Place on top/)
 assert.deepEqual(active(g).deck,[b,a])
 validate(position(g))
})
test('Tool Box exiles itself for Hot Air Balloon, leaving the original in place',()=>{
 let g=rich()
 row(g,'item-0-18')
 g=choose(play(g,'el-item-0'),/Hot Air Balloon/)
 assert.equal(g.pending.op,'balloon')
 assert.ok(g.exile.includes('el-item-0'))
 assert.equal(g.market[1],'item-0-18')
 resolve(g)
})
test('Army Belt and Hand Lens let you draw before picking another distinct benefit',()=>{
 for(const id of ['el-item-2','el-item-16']){
   let g=play(rich(),id)
   const n=active(g).hand.length
   g=choose(choose(g,/Draw/),/Draw/)
   assert.equal(active(g).hand.length,n+1)
   assert.ok(!decisions(g).some(a=>/Draw/.test(a.label)))
   resolve(g)
 }
})
test('Camera sees the same horizontal level I row only, including the occupied site',()=>{
 const g=rich()
 for(const i of [1,2,5,7])g.sites[i].tile=g.siteDecks[0].shift()
 active(g).archaeologists--
 g.sites[2].worker=0
 const next=play(g,'el-item-4')
 assert.deepEqual(decisions(next).filter(a=>a.image).map(a=>a.image),[g.sites[1].tile,g.sites[2].tile])
 resolve(next)
})
test('Landing Net survives exile and can change a gained item’s destination',()=>{
 let g=play(rich(),'el-item-8')
 const p=active(g)
 p.play.pop();g.exile.push('el-item-8')
 g=play(g,'item-3-19')
 const id=decisions(g)[0].image
 g=step(g,decisions(g)[0].id)
 assert.equal(g.pending.op,'netTop')
 g=choose(g,/on top/)
 assert.equal(active(g).deck[0].id,id)
 validate(position(g))
})
test('Shovel resolves the artefact before exiling it and never grants hand-only alternatives',()=>{
 let g=rich()
 row(g,'el-artefact-11')
 g=choose(play(g,'el-item-3'),/Ruby Candleholder/)
 assert.ok(!actions(g).some(a=>a.id.startsWith('candle:')))
 g=choose(g,/Use Ruby/)
 assert.equal(g.pending.op,'exile')
 assert.ok(active(g).play.some(c=>c.id==='el-artefact-11'))
 g=choose(g,/Skip/)
 assert.ok(g.exile.includes('el-artefact-11'))
 assert.equal(active(g).coin,13)
 validate(position(g))
})
test('Rod of Division permits only the new cards as payment, including exile of the discarded one',()=>{
 let g=rich()
 active(g).deck.push(active(g).hand.shift())
 g=play(g,'el-artefact-5')
 g=choose(choose(g,/Draw/),/Draw/)
 assert.equal(decisions(g).filter(a=>a.image).length,2)
 const id=g.pending.ids[0]
 g=choose(g,/Discard/)
 assert.equal(active(g).play.at(-1).id,id)
 g=step(g,decisions(g).filter(a=>/In play/.test(a.label)).at(-1).id)
 assert.ok(!active(g).play.some(c=>c.id===id))
 validate(position(g))
 assert.equal(active(g).coin,13)
})
test('Friendship Medallion uses different visible assistants on opposite sides in either order',()=>{
 for(const gold of [false,true]){
   let g=play(rich(),'el-artefact-1')
   const a=decisions(g).find(a=>a.image&&a.goldFace===gold)
   g=step(g,a.id)
   while(g.pending.op!=='friendship')g=step(g,decisions(g).at(-1).id)
   const remaining=decisions(g).filter(a=>a.image)
   assert.equal(remaining.length,2)
   assert.ok(remaining.every(b=>b.image!==a.image&&b.goldFace!==gold))
   resolve(g)
 }
})
test('Both faces of each assistant work, including the miner, and guardian payments are unique',()=>{
 for(let i=0;i<4;i++)for(const gold of [false,true]){
   const g=rich(),id='el-assistant'+i
   const stack=g.assistants.find(s=>s.includes(id))
   stack.splice(stack.indexOf(id),1)
   active(g).assistants.push({id,used:false,gold})
   const next=resolve(step(g,'assist:'+id))
   assert.ok(active(next).assistants[0].used)
   if(i===3)assert.equal(assistantPower(id,gold),gold?'coin coin coin':'coin boot')
 }
 for(let i=0;i<5;i++){
   const g=rich(),id='el-guardian-'+i
   g.guardians.splice(g.guardians.indexOf(id),1)
   active(g).won.push({id,used:false})
   assert.ok(guardian(id).cost)
   const next=step(g,actions(g).find(a=>a.id.startsWith(id+':')).id)
   assert.ok(active(next).won[0].used)
   assert.ok(!actions(next).some(a=>a.id.startsWith(id+':')))
   validate(position(next))
 }
})
test('Sieve permits free cards between draw and discard without spending the last payment',()=>{
 let g=rich()
 const p=active(g)
 p.deck.unshift(...p.hand.splice(0))
 p.deck.sort((a,b)=>Number(a.type==='fear')-Number(b.type==='fear'))
 g=choose(play(g,'el-item-5'),/Draw/)
 assert.equal(active(g).hand.length,1)
 assert.ok(!actions(g).some(a=>a.id.startsWith('play:')))
 g=choose(g,/Discard/)
 assert.equal(g.pending.op,'drawDiscard')
 resolve(g)
})
test('Candleholders offer their exile choice only when played from hand',()=>{
 for(const id of ['el-artefact-11','el-artefact-12']){
   let g=rich()
   hand(g,id)
   g=step(g,'candle:'+id)
   assert.equal(active(g).tablet,11)
   assert.ok(g.exile.includes(id))
   if(id.endsWith('11'))assert.equal(active(g).jewel,13)
   else assert.deepEqual([active(g).compass,active(g).arrowhead],[13,13])
   validate(position(g))
 }
})
test('The Fear idol applies only when visible, even at level II',()=>{
 for(const visible of [true,false]){
   let g=rich()
   Object.assign(g.sites[8],{face:visible?'el-idol-6':'idol0',hidden:[visible?'idol0':'el-idol-6']})
   g.siteDecks[1][0]='site2-1'
   g=step(g,{type:'site',i:8,payment:0})
   assert.equal(active(g).idols,2)
   assert.equal(g.fear,visible?14:15)
   assert.equal(active(g).arrowhead,visible?13:12)
 }
})
test('The camp reward at an expanded site finishes before its guardian is revealed',()=>{
 let g=rich()
 g.sites[8].face='idol0'
 g.siteDecks[1][0]='el-site2-1'
 g=step(g,{type:'site',i:8,payment:0})
 assert.equal(g.pending.op,'lantern')
 assert.ok(!g.sites[8].guardian)
 g=choose(g,/Two compasses/)
 assert.ok(g.sites[8].guardian)
 assert.equal(active(g).compass,8)
})
test('Divine Riders lets a player use a travel boon to upgrade, then restore it with the Lute',()=>{
 const g=rich(),p=active(g)
 g.guardians.splice(g.guardians.indexOf('guardian1'),1)
 p.won.push({id:'guardian1',used:false})
 let next=play(g,'el-artefact-6')
 next=step(next,'guardian1:tablet')
 assert.ok(active(next).won[0].used)
 assert.equal(active(next).arrowhead,13)
 next.main=false
 next=choose(play(next,'el-artefact-2'),/Skip/)
 next=choose(next,/Restore/)
 assert.equal(active(next).won[0].used,false)
 validate(position(next))
})
