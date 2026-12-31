import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {start,step,actions,guardianReturns} from '../engine/field.mjs'
import {migrate} from '../engine/effects.mjs'
import {finalResults,scoreExpedition} from '../engine/scoring.mjs'
import {catalogue} from '../engine/catalogue.mjs'
import {researchPoints} from '../engine/research.mjs'

const end=(n=2)=>({...start(n,42),round:5,staff:5})
const finished=(n=2)=>({...end(n),done:true})
const card=id=>({id,type:catalogue[id].type})
const ranks=g=>finalResults(g).ranked.map(s=>[s.colour,s.rank,s.total])

test('Printed prices and points for all 75 supplied faces, in sheet order',()=>{
 // Two digits per face, cost followed by victory points.
 const rows={
   item:['31 22 42 22 43','33 33 31 41 21','11 33 31 11 41','22 11 22 41 41',
         '31 41 31 32 31','32 11 21 21 21','22 22 11 41 31','11 21 11 21 21'],
   artefact:['41 42 43 31 42','31 21 32 32 21','42 31 42 21 42','41 42 31 41 41',
             '32 41 42 31 21','42 31 21 31 42','31 31 41 32 42']
 }
 for(const type of Object.keys(rows)){
   const seen=Object.values(catalogue).filter(d=>d.type===type)
   seen.sort((a,b)=>a.id.localeCompare(b.id,'en',{numeric:true}))
   const expected=rows[type].join(' ').split(' ')
   assert.equal(seen.length,expected.length)
   for(const [i,d] of seen.entries()){
     assert.equal(String(d.cost)+d.points,expected[i],d.name)
     assert.equal(d.currency,type==='item'?'coin':'compass',d.name)
   }
 }
 const g=finished(),p=g.players[0]
 p.deck.push(...Object.keys(catalogue).map(card))
 const s=scoreExpedition(p)
 assert.equal(s.points.items,57)
 assert.equal(s.points.artefacts,51)
 assert.equal(s.total,116)
})
test('Starting cards, unused slots and Fear across all zones',()=>{
 const g=finished()
 const p=g.players[0]
 assert.equal(scoreExpedition(p).total,8)
 const fear=[...p.hand,...p.deck].filter(c=>c.type==='fear')
 p.deck=[fear[0],card('item-1-15')]
 p.hand=[fear[1],card('artefact-2-11')]
 p.play=[{id:'fear-1',type:'fear'},card('artefact-2-17'),card('item-0-8')]
 p.fearTiles=2
 p.won=[{id:'guardian1',used:true},{id:'guardian0',used:false}]
 p.slots=['tablet',null,'draw','jewel']
 p.idols=2
 Object.assign(p,{glass:8,templeScore:21,book:7,templeTiles:[11,6,2]})
 g.exile=['item-0-12']
 const s=scoreExpedition(p)
 assert.deepEqual(s.points,{glass:21,book:12,temple:19,idols:15,empty:2,guardians:10,
   items:3,artefacts:4,fear:-3,tiles:-4})
 assert.equal(s.total,79)
 assert.equal(s.research,33)
 assert.equal(researchPoints(p),52)
 assert.deepEqual(s.fearZones,{hand:1,play:1,deck:1})
 assert.deepEqual(s.cards.map(c=>c.zone),['hand','play','play','deck'])
})
test('Stone Key restores the exact slot and the idol still scores',()=>{
 let g=end(),p=g.players[0]
 p.slots=['pair','draw','tablet','arrowhead']
 p.hand.push(card('artefact-1-4'))
 p.tablet=1
 const before=scoreExpedition(p)
 g=step(g,'use:artefact-1-4')
 g=step(g,actions(g).find(a=>a.label==='Empty slot 3').id)
 const after=scoreExpedition(g.players[0])
 assert.equal(after.total,before.total+3)
 assert.equal(after.points.idols,12)
 assert.deepEqual(after.empty,[3])
 assert.equal(scoreExpedition(step(g,'slot:pair').players[0]).total,before.total)
})
test('Only current research rows count, including every Lost Temple footprint',()=>{
 const p=start(2,20).players[0]
 for(let i=0;i<8;i++){
   p.glass=p.book=i
   const s=scoreExpedition(p)
   assert.equal(s.points.glass,[0,1,2,4,6,9,12,16][i])
   assert.equal(s.points.book,[0,0,1,2,4,6,8,12][i])
 }
 p.glass=8
 for(const value of [23,21,20,19]){
   p.templeScore=value
   assert.equal(scoreExpedition(p).total,8+value+12)
 }
})
test('An earlier temple arrival beats a higher notebook score only on equal totals',()=>{
 const g=finished(3)
 Object.assign(g.players[0],{glass:8,templeScore:21,book:3})
 Object.assign(g.players[1],{glass:8,templeScore:23})
 Object.assign(g.players[2],{glass:7,book:4,idols:1})
 assert.deepEqual(ranks(g),[['Red',1,31],['Blue',2,31],['Green',3,31]])
 assert.equal(finalResults(g).reason,'arrival')
 g.players[2].idols++
 assert.equal(finalResults(g).reason,'points')
 assert.deepEqual(ranks(g)[0],['Green',1,34])
})
test('Highest combined research breaks a tie. Equal research shares the place',()=>{
 const g=finished(4)
 Object.assign(g.players[0],{glass:1,idols:1})
 Object.assign(g.players[1],{glass:3})
 Object.assign(g.players[2],{glass:2,book:2})
 assert.equal(finalResults(g).reason,'research')
 assert.deepEqual(ranks(g),[['Red',1,12],['Blue',2,12],['Green',3,11],['Yellow',4,8]])
 Object.assign(g.players[2],{glass:3,book:0})
 assert.deepEqual(finalResults(g).winners.map(s=>s.colour),['Red','Green'])
 assert.deepEqual(ranks(g).map(s=>s[1]),[1,1,3,4])
 const tied=finished(4)
 assert.equal(finalResults(tied).reason,'shared')
 assert.equal(finalResults(tied).winners.length,4)
})
test('Tie-break considers only expeditions tied on points',()=>{
 const g=finished(3)
 Object.assign(g.players[0],{glass:7,book:6})
 Object.assign(g.players[1],{glass:6,book:5,idols:2})
 Object.assign(g.players[2],{glass:8,templeScore:23})
 assert.deepEqual(ranks(g),[['Blue',1,32],['Red',2,32],['Green',3,31]])
 assert.equal(finalResults(g).reason,'research')
})
test('End of round V returns both workers, applies War Mask and skips round preparation',()=>{
 let g=end()
 const [a,b]=g.players
 a.archaeologists=0
 b.archaeologists=1
 b.mask=true
 a.assistants=[{id:'assistant0',gold:false,used:true}]
 Object.assign(g.sites[0],{worker:0,guardian:'guardian0'})
 Object.assign(g.camps[1],{workers:[0,1],guardian:'guardian1'})
 g.fear=1
 const saved=structuredClone(g)
 assert.deepEqual(guardianReturns(g),[2,1])
 assert.throws(()=>finalResults(g))
 g=step(step(g,'pass'),'pass')
 assert.equal(g.done,true)
 assert.equal(g.pending,null)
 assert.deepEqual(g.returns,[{cards:1,tiles:1,blocked:0},{cards:0,tiles:0,blocked:1}])
 assert.deepEqual(ranks(g),[['Red',1,8],['Blue',2,5]])
 assert.deepEqual(g.players.map(p=>p.archaeologists),[2,2])
 assert.deepEqual(guardianReturns(g),[0,0])
 for(const key of ['staff','round','first','market','items','artefacts','exile'])assert.deepEqual(g[key],saved[key])
 for(const key of ['hand','deck','assistants'])assert.deepEqual(g.players[0][key],saved.players[0][key])
 assert.equal(g.players[0].play.length,1)
 assert.deepEqual(actions(g),[])
 assert.throws(()=>step(g,'end'))
 assert.throws(()=>step(g,{type:'camp',i:1,payment:0}))
})
test('A simultaneous shortage suspends scoring and can resume after saving',()=>{
 let g=end(3)
 g.fear=2
 for(let i=0;i<3;i++)Object.assign(g.sites[i],{worker:i,guardian:'guardian'+i})
 g=step(step(step(g,'pass'),'pass'),'pass')
 assert.equal(g.pending.kind,'returnFear')
 assert.throws(()=>finalResults(g))
 assert.throws(()=>step(g,'pass'))
 g=step(g,'returnFear:1')
 assert.throws(()=>step(g,'returnFear:1'))
 assert.equal(actions(g).length,2)
 g=step(migrate(JSON.parse(JSON.stringify(g))),'returnFear:0')
 assert.equal(g.done,true)
 assert.deepEqual(g.players.map(p=>p.fearTiles),[0,0,1])
 assert.deepEqual(ranks(g),[['Blue',1,7],['Red',1,7],['Green',3,6]])
})
test('No card available means automatic Fear tiles, including before round V',()=>{
 let g=start(2,0)
 g.fear=0
 Object.assign(g.camps[0],{guardian:'guardian1',workers:[0,1]})
 g=step(step(g,'pass'),'pass')
 assert.equal(g.pending.kind,'keep')
 g=step(step(g,'keep'),'keep')
 assert.equal(g.round,2)
 assert.deepEqual(g.players.map(p=>p.fearTiles),[1,1])
})
test('Passing through a card ends the last turn after free actions',()=>{
 let g=end()
 g.players[1].hand.push(card('item-0-22'))
 g=step(step(g,'pass'),'passCard:item-0-22')
 assert.equal(g.forcePass,true)
 assert.equal(g.done,false)
 g=step(g,actions(g).find(a=>a.free).id)
 g=step(g,'end')
 assert.equal(g.done,true)
 assert.deepEqual(ranks(g),[['Red',1,9],['Blue',2,8]])
})
test('Existing v0.6 finished saves score repeatedly without reapplying Fear',()=>{
 const g=finished()
 g.version=6
 g.players[0].play.push({type:'fear',id:'fear-100'})
 const before=JSON.stringify(g)
 const result=finalResults(migrate(JSON.parse(before)))
 assert.deepEqual(finalResults(g),result)
 assert.equal(JSON.stringify(g),before)
 assert.equal(result.ranked[1].total,7)
})
test('Offline cache covers every results dependency',()=>{
 const sw=readFileSync(new URL('../sw.js',import.meta.url),'utf8')
 for(const name of ['results.mjs','engine/scoring.mjs','engine/research.mjs','engine/field.mjs','engine/catalogue.mjs','engine/effects.mjs','engine/market.mjs'])assert.ok(sw.includes("'"+name+"'"))
})
