import test from 'node:test'
import assert from 'node:assert/strict'
import {start,active,step,sites,guardians,actions,targets,target,payments,travel} from '../engine/field.mjs'
import {cards} from '../engine/cards.mjs'
const move=(type,i,payment=0,slot=0)=>({type,i,payment,slot})
function pay(g,type,i,pattern,slot=0){
 const paymentsHere=payments(g,target(g,type,i,slot))
 const j=paymentsHere.findIndex(a=>pattern.test(a.label))
 assert.ok(j>=0,JSON.stringify(paymentsHere))
 return step(g,move(type,i,j,slot))
}
function rich(encounters=false){
 const g=start(4,42,undefined,'bird',{encounters})
 Object.assign(active(g),{coin:10,compass:10,tablet:10,arrowhead:10,jewel:10})
 return g
}
test('Travel costs, pilots, blocked and occupied spaces, immutable preview',()=>{
 let g=start(2,42)
 const before=JSON.stringify(g)
 assert.deepEqual(payments(g,target(g,'camp',0,1)),[])
 assert.throws(()=>step(g,move('camp',0,0,1)))
 assert.throws(()=>step(g,move('site',0)))
 assert.equal(JSON.stringify(g),before)
 g=pay(g,'camp',0,/Pilot/)
 assert.equal(active(g).coin,2)
 assert.equal(active(g).hand.length,5)
 assert.throws(()=>step(g,move('camp',1)))
 g=step(g,'end')
 assert.throws(()=>step(g,move('camp',0)))
 g=rich()
 const opts=payments(g,target(g,'site',8))
 assert.ok(opts.every(o=>!o.label.includes('ship')&&!o.label.includes('boot')))
 assert.ok(opts.some(o=>o.label==='Pilot · 2 coins + Pilot · 2 coins'))
 assert.ok(payments(g,target(g,'site',10)).every(o=>!o.label.includes('car')))
 g=pay(g,'camp',2,/Fear .*Fear/,1)
 assert.equal(active(g).tablet,12)
 assert.equal(active(g).play.length,2)
})
test('All starter and item travel sources, two icons cover one or two spaces',()=>{
 for(const id of Object.keys(cards.item))assert.ok(travel({type:'item',id}),id)
 for(const i of [0,2,8,10]){
   const g=rich()
   active(g).hand=[{type:'item',id:'item-0-12'}]
   assert.equal(payments(g,target(g,'site',i))[0].ids.length,1)
   assert.equal(active(pay(g,'site',i,/Aeroplane/)).play.length,1)
 }
})
test('Exile idol precedes discovery and optional site draw precedes guardian',()=>{
 let g=rich()
 g.sites[0].face='idol3'
 g.siteDecks[0][0]='site1-0'
 g=pay(g,'site',0,/Funding/)
 assert.equal(g.sites[0].tile,null)
 assert.equal(g.pending.kind,'exile')
 assert.equal(g.guardians.length,15)
 assert.throws(()=>step(g,'end'))
 g=step(g,'slot:pair')
 g=step(JSON.parse(JSON.stringify(g)),'exile:p1-4')
 assert.equal(g.fear,12)
 assert.equal(g.sites[0].tile,'site1-0')
 assert.equal(g.pending.kind,'draw')
 assert.equal(g.sites[0].guardian,null)
 g=step(g,'draw')
 assert.equal(g.guardians.length,14)
 assert.equal(active(g).deck.length,0)
})
test('Level II uses only the visible idol, even if the hidden one would exile',()=>{
 let g=rich()
 Object.assign(g.sites[8],{face:'idol4',hidden:['idol3']})
 g.siteDecks[1][0]='site2-0'
 g=step(g,move('site',8))
 assert.equal(active(g).compass,4)
 assert.equal(active(g).idols,2)
 g=step(g,'trade:tablet')
 assert.equal(active(g).tablet,9)
 assert.equal(active(g).arrowhead,12)
 assert.equal(g.pending,null)
 assert.equal(g.siteDecks[1].length,5)
})
test('Every tile resolves, re-digging never charges discovery or awakens a second guardian',()=>{
 for(const [id,effects] of Object.entries(sites)){
   const lvl=Number(id.replace(/^(el|me|tp|ss)-/,'')[4]),i=lvl===1?0:8
   let g=rich(id.startsWith('me-'))
   g.siteDecks[lvl-1][0]=id
   g.sites[i].face='idol5'
   g=step(g,move('site',i))
   while(g.pending)g=step(g,g.pending.kind==='choice'?'compasses':g.pending.kind==='effect'?actions(g).filter(a=>!a.free).at(-1).id:'skip')
   assert.equal(g.sites[i].tile,id)
   if(effects.includes('fear'))assert.ok(active(g).play.some(c=>c.id==='fear-1'))
   const original=g.sites[i].guardian
   g.sites[i].worker=null
   g.main=false
   active(g).compass=0
   g=step(g,move('site',i))
   while(g.pending)g=step(g,g.pending.kind==='choice'?'compasses':g.pending.kind==='effect'?actions(g).filter(a=>!a.free).at(-1).id:'skip')
   assert.equal(g.sites[i].guardian,original)
   assert.equal(g.guardians.length,14)
 }
})
test('Free item enters deck bottom and market refills on end turn',()=>{
 let g=rich()
 g.siteDecks[0][0]='site1-3'
 g.sites[0].face='idol5'
 const id=g.market[3],top=g.items[0]
 g=step(step(g,move('site',0)),'item:'+id)
 assert.equal(active(g).deck.at(-1).id,id)
 assert.equal(g.market[3],null)
 g=step(g,'end')
 assert.equal(g.market[5],top)
 assert.equal(g.market.length,6)
})
test('Every guardian requires presence and pays a single-use boon',()=>{
 for(const [i,{boon}] of guardians.entries()){
   let g=rich()
   const id='guardian'+i
   Object.assign(g.sites[0],{tile:'site1-0',guardian:id,worker:1})
   assert.throws(()=>step(g,move('guard',0)))
   g.sites[0].worker=0
   g=step(g,move('guard',0))
   assert.equal(g.sites[0].guardian,null)
   assert.equal(active(g).won.length,1)
   if(['plane','car','ship'].includes(boon)){
     g=step(g,'end')
     for(let j=0;j<3;j++)g=step(g,'pass')
     g=pay(g,'camp',1,/Boon/)
   }else{
     const act=actions(g).find(a=>a.id.startsWith(id+':'))
     assert.ok(act,id)
     g=step(g,act.id)
     assert.throws(()=>step(g,act.id))
   }
   assert.equal(active(g).won[0].used,true)
 }
})
test('Five idol options, four slots, no double spending',()=>{
 let g=rich()
 active(g).idols=5
 assert.equal(actions(g).filter(a=>a.id.startsWith('slot:')).length,5)
 for(const id of ['draw','pair','tablet','arrowhead'])g=step(g,'slot:'+id)
 assert.equal(active(g).idols,1)
 assert.throws(()=>step(g,'slot:jewel'))
})
test('Five rounds for each count, player rotation, market and Fear',()=>{
 for(const n of [2,3,4]){
   let g=start(n,42)
   for(let r=1;r<=5;r++){
     assert.equal(g.round,r)
     assert.equal(g.active,(r-1)%n)
     assert.equal(g.market.filter(x=>cards.artefact[x]).length,r)
     assert.equal(g.market.length,6)
     Object.assign(g.sites[0],{worker:0,guardian:'guardian0',tile:'site1-0'})
     for(let i=0;i<n;i++)g=step(g,'pass')
     while(g.pending)g=step(g,'dropAll')
     assert.equal(g.fear,19-2*n-r)
     assert.equal(g.sites[0].worker,null)
   }
   assert.equal(g.done,true)
   assert.throws(()=>step(g,'pass'))
 }
})
test('Five rounds of legal play preserve components for every seat count',()=>{
 for(const n of [2,3,4])for(let s=0;s<12;s++){
   let g=start(n,s)
   for(let turn=0;turn<250&&!g.done;turn++){
     if(g.pending){
       g=step(g,g.pending.kind==='keep'?'dropAll':actions(g)[0].id)
     }else if(g.main)g=step(g,'end')
     else{
       const moves=targets(g).filter(t=>payments(g,t).length)
       const m=moves[(s+turn)%moves.length]
       const free=actions(g).find(a=>a.free)
       g=m?step(g,move(m.type,m.i,0,m.slot)):step(g,free?.id||'pass')
     }
     for(const [i,p] of g.players.entries()){
       assert.equal(p.archaeologists+g.camps.flatMap(c=>c.workers).filter(w=>w===i).length+g.sites.filter(t=>t.worker===i).length,2)
       assert.ok(['coin','compass','jewel','tablet','arrowhead'].every(k=>p[k]>=0))
     }
     assert.equal(g.fear+g.players.flatMap(p=>[...p.hand,...p.play,...p.deck]).filter(c=>c.type==='fear').length,19)
     assert.equal(g.guardians.length+g.players.flatMap(p=>p.won).length+g.sites.filter(s=>s.guardian).length,15)
   }
   assert.ok(g.done)
 }
})

test('A collected idol can be inspected before the tile reveal and after a reload',()=>{
 let game=start(2,1)
 game=step(game,move('camp',1))
 game=step(game,'play:p1-2')
 game=step(step(game,'end'),'pass')
 game=step(game,move('site',6))
 assert.equal(game.pending.kind,'exile')
 assert.equal(game.sites[6].face,null)
 assert.equal(game.sites[6].tile,null)
 const saved=JSON.parse(JSON.stringify(game))
 const where=targets(saved).find(t=>t.type==='site'&&t.i===6)
 assert.match(where.note,/idol/)
 assert.deepEqual(payments(saved,where),[])
 const result=step(saved,'skip')
 assert.ok(result.sites[6].tile&&result.sites[6].guardian)
 assert.equal(result.players[0].idols,1)
 assert.deepEqual(result,step(game,'skip'))
})

test('The combined idol action uses the player mat and awards both resources for every colour',()=>{
 const g=start(4,42)
 for(let i=0;i<4;i++){
   g.active=i
   const player=g.players[i]
   player.idols=1
   const action=actions(g).find(a=>a.id==='slot:pair')
   assert.equal(action.image,'pair-'+player.colour)
   const result=step(g,action.id).players[i]
   assert.equal(result.coin,player.coin+1)
   assert.equal(result.compass,player.compass+1)
   assert.equal(result.idols,0)
   assert.deepEqual(result.slots,['pair'])
 }
})
