import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {start,actions,step,active,target,payments} from '../engine/field.mjs'
import {researchRoutes,spaceInfo,researchBreakdown} from '../engine/research.mjs'
import {scoreExpedition} from '../engine/scoring.mjs'
import {migrate} from '../engine/effects.mjs'
import {catalogue} from '../engine/catalogue.mjs'
import {discountedRoutes} from '../engine/travel.mjs'
import {snakeScan} from '../snake-art.mjs'
const snake=(n=2,seed=42)=>start(n,seed,undefined,'snake')
const rich=(n=2)=>{
 const g=snake(n)
 for(const p of g.players)Object.assign(p,{coin:10,compass:10,tablet:10,arrowhead:10,jewel:10,idols:2})
 return g
}
const decisions=g=>actions(g).filter(a=>!a.free)
const restore=g=>migrate(JSON.parse(JSON.stringify(g)))
const choose=(g,re)=>{
 const a=decisions(g).find(a=>re.test(a.label))
 assert.ok(a,JSON.stringify([re.source,decisions(g)]))
 return step(g,a.id)
}
function play(g,effect){
 const {id,type}=Object.values(catalogue).find(c=>c.effect===effect)
 active(g).hand.push({id,type})
 return step(g,'use:'+id)
}
for(const n of [2,3,4])test('Snake setup · '+n+' seats · 200 seeds',()=>{
 const tops=new Set()
 for(let seed=0;seed<200;seed++){
   const g=snake(n,seed)
   assert.deepEqual(g,snake(n,seed))
   assert.equal(g.rescue.length,n)
   tops.add(g.rescue[0])
   assert.deepEqual(g.assistants.map(s=>s.length),[3,3,6-n])
   assert.equal(new Set([...g.assistants.flat(),...g.rescue]).size,12)
   assert.equal(g.templeBonuses.length,n)
   assert.equal(g.research.map(x=>+!!x).join(''),['101110011101','111110011111','111111111111'][n-2])
   assert.equal(spaceInfo(g,7,0).choices.length,n===2?2:3)
   const all=[...g.templeBonuses,...g.research.filter(Boolean).map(t=>t.face)]
   assert.ok(all.every(x=>all.filter(y=>x===y).length<=3))
   assert.equal(g.camps.filter(c=>c.blocked).length,[5,3,0][n-2])
   const bird=start(n,seed)
   for(const k of ['market','siteDecks','guardians','sites','camps'])assert.deepEqual(g[k],bird[k])
 }
 assert.equal(tops.size,12)
})
test('Legacy saves stay on Bird Temple and preserve an outstanding decision',()=>{
 const g=start(3,215)
 g.version=7
 g.pending={kind:'keep'}
 delete g.rescue
 delete g.board
 g.players.forEach(p=>delete p.board)
 const h=restore(g)
 assert.equal(h.board,'bird')
 assert.equal(h.version,8)
 assert.equal(h.pending.kind,'keep')
 assert.deepEqual(h.assistants,g.assistants)
 assert.throws(()=>start(2,42,undefined,'invalid'))
 assert.equal(restore(snake()).board,'snake')
})
test('Each printed Snake Temple site cost before and after discovery',()=>{
 const g=snake()
 ;['car','car','ship','ship','car','boot boot','plane','ship','car car','boot plane','car ship','ship ship'].forEach((cost,i)=>{
   assert.equal(target(g,'site',i).cost,'compass '.repeat(i<8?3:6)+cost)
   g.sites[i].tile=i<8?'site1-2':'site2-0'
   assert.equal(target(g,'site',i).cost,cost)
 })
})
test('Mixed payments respect the hierarchy and never reuse an icon',()=>{
 const g=rich(),p=active(g)
 p.coin=0
 const can=(i,travelPool)=>{
   p.hand=[]
   p.travelPool=travelPool
   return payments(g,target(g,'site',i)).length>0
 }
 assert.ok(!can(10,['car','car']))
 assert.ok(!can(10,['ship','ship']))
 assert.ok(can(10,['ship','car']))
 assert.ok(can(10,['car','plane']))
 assert.ok(!can(9,['boot','boot']))
 assert.ok(!can(9,['car','ship']))
 assert.ok(!can(9,['plane']))
 assert.ok(can(9,['plane','boot']))
 assert.ok(can(9,['car','plane']))
 assert.ok(!can(6,['car','ship']))
 assert.ok(can(6,['plane']))
 p.travelPool=[]
 p.hand=[{id:'item-2-3',type:'item'}]
 assert.deepEqual(payments(g,target(g,'site',10)).map(x=>x.ids),[['item-2-3']])
 assert.throws(()=>step(g,{type:'site',i:9,payment:0}))
 p.coin=2
 g.sites[9].face='idol2'
 g.siteDecks[1][0]='site2-0'
 const h=step(g,{type:'site',i:9,payment:0})
 assert.equal(active(h).coin,0)
 assert.equal(active(h).compass,4)
 assert.equal(active(h).travelPool.length,1)
 assert.equal(active(h).play[0].id,'item-2-3')
})
test('Discounts cover either half of a mixed bridge and charge the rest',()=>{
 assert.deepEqual(discountedRoutes('car ship','plane',0).sort(),['car','ship'])
 assert.deepEqual(discountedRoutes('boot plane','boot boot',0),['plane'])
 assert.deepEqual(discountedRoutes('plane','car',0),['plane'])
 assert.deepEqual(discountedRoutes('boot boot','boot boot',0),[''])
 for(const [i,need] of [[9,'boot'],[10,'car'],[10,'ship']]){
   const g=rich(),p=active(g)
   p.hand=[]
   p.travelPool=[need]
   p.coin=0
   const h=choose(play(g,'aeroplane'),new RegExp('Site '+(i+1)+' · .*Travel · '+need))
   assert.equal(active(h).travelPool.length,0)
   assert.equal(active(h).archaeologists,1)
   assert.equal(h.sites[i].worker,0)
 }
})
test('Every path, bridge cost and scoring row for either research token',()=>{
 const costs=[['compass tablet tablet','jewel'],['coin compass arrowhead','tablet jewel','arrowhead arrowhead'],
   ['tablet tablet arrowhead','coin jewel'],['idol'],['arrowhead arrowhead','tablet jewel'],
   ['tablet jewel','compass tablet tablet tablet'],['coin tablet arrowhead'],['compass arrowhead jewel']]
 const links=[[[0,1]],[[0,1],[1,2]],[[0],[0,1],[1]],[[0],[0]],[[0,1]],[[0,1],[1]],[[0],[0]],[[0]]]
 for(const token of ['glass','book'])for(let i=0;i<(token==='glass'?8:7);i++){
   for(const [col,connected] of links[i].entries()){
     const g=rich(4),p=active(g)
     Object.assign(p,{glass:i+1,[token]:i,[token+'Col']:col})
     const routes=researchRoutes(g).filter(r=>r.token===token)
     assert.deepEqual(routes.map(r=>r.col),connected)
     for(const r of routes){
       assert.equal(r.due.join(' '),costs[i][r.col])
       const h=step(g,r.id),q=active(h)
       assert.equal(q[token],i+1)
       assert.equal(q[token+'Col'],r.col)
       assert.equal(researchBreakdown(q)[token],(token==='glass'?[1,2,3,4,5,10,15,23]:[0,3,4,5,8,12,15])[i])
     }
   }
 }
})
test('Rescue spends a reserve idol, keeps the remaining order and exhausts the chosen assistant',()=>{
 const g=rich(4),p=active(g)
 Object.assign(p,{glass:3,idols:0,slots:['tablet','draw']})
 assert.throws(()=>step(g,'research:glass:4:0'))
 p.idols=1
 const h=step(g,'research:glass:4:0')
 assert.equal(h.pending.op,'rescue')
 assert.equal(active(h).idols,0)
 assert.equal(active(h).sacrificed,1)
 assert.equal(scoreExpedition(active(h)).points.idols,6)
 assert.deepEqual(decisions(h).map(a=>a.image),g.rescue)
 const k=step(restore(h),decisions(h)[2].id)
 assert.deepEqual(k.rescue,g.rescue.filter((x,i)=>i!==2))
 assert.deepEqual(active(k).assistants,[{id:g.rescue[2],used:true,gold:false}])
 assert.throws(()=>step(k,'assist:'+g.rescue[2]))
 assert.equal(k.pending,null)
})
test('Glass promotion can refresh the rescued assistant or promote the earlier recruit',()=>{
 const g=rich()
 Object.assign(active(g),{glass:4,book:1,assistants:[{id:g.rescue.shift(),used:true,gold:false},{id:g.assistants[0].shift(),used:false,gold:false}]})
 const h=step(g,'research:glass:5:0')
 assert.equal(h.pending.op,'promote')
 assert.equal(decisions(h).length,2)
 const k=step(h,decisions(h)[0].id)
 assert.equal(active(k).assistants[0].gold,true)
 assert.equal(active(k).assistants[0].used,false)
})
test('Notebook also spends an unslotted idol. Journal bypasses the price without another rescue',()=>{
 const g=rich()
 Object.assign(active(g),{glass:4,book:3,idols:1})
 const h=step(g,'research:book:4:0')
 assert.equal(h.pending.op,'freeArtefact')
 assert.equal(active(h).idols,0)
 active(g).idols=0
 assert.throws(()=>step(g,'research:book:4:0'))
 const j=choose(play(g,'journal'),/Notebook/)
 assert.equal(j.pending.op,'freeArtefact')
 assert.deepEqual(j.rescue,g.rescue)
 assert.equal(active(j).sacrificed,undefined)
})
test('Row seven removes only the chosen bonus and still grants the row after depletion',()=>{
 let g=rich()
 for(const p of g.players)Object.assign(p,{glass:6,book:6})
 g.research[9]={face:'bonus5'}
 g.research[11]={face:'bonus4'}
 g=step(g,'research:glass:7:0')
 assert.equal(g.pending.op,'tales')
 assert.equal(decisions(g).length,2)
 g=choose(restore(g),/1 coin/)
 assert.equal(g.research[11],null)
 assert.ok(g.research[9])
 g=choose(g,/Bonus first/)
 assert.equal(active(g).coin,10)
 assert.equal(active(g).play.at(-1).type,'fear')
 g=step(step(g,'end'),'research:glass:7:0')
 g=choose(choose(g,/tablet/),/Row first/)
 assert.equal(active(g).tablet,10)
 g=step(step(g,'end'),'research:book:7:0')
 assert.equal(active(g).jewel,11)
 assert.equal(g.pending,null)
})
test('Dreadful Tales can create an exilable reserve tile. War Mask only protects against guardians',()=>{
 let g=rich()
 Object.assign(active(g),{glass:6,mask:true})
 g.fear=0
 g.research[9]={face:'bonus0'}
 g=choose(choose(step(g,'research:glass:7:0'),/Exile/),/Row first/)
 assert.equal(active(g).fearTiles,1)
 g=choose(g,/Exile a Fear tile/)
 assert.equal(active(g).fearTiles,0)
 assert.equal(g.pending,null)
})
test('Only visible supply assistants can be copied or exchanged',()=>{
 for(const effect of ['coin wine','coin coin coconut','horn']){
   const g=rich(4)
   active(g).assistants.push({id:g.assistants[0].shift(),used:false,gold:true})
   const h=play(g,effect)
   assert.deepEqual(decisions(h).map(a=>a.image).filter(Boolean),h.assistants.map(a=>a[0]))
   assert.deepEqual(h.rescue,g.rescue)
 }
})
test('Temple arrival and all six Snake stack combinations use the reverse board prices',()=>{
 const g=rich()
 g.templeBonuses=['bonus1','bonus5']
 Object.assign(active(g),{glass:7,book:7})
 const h=step(g,'research:glass:8:0')
 assert.equal(h.pending.op,'templeBonus')
 assert.equal(active(h).templeScore,23)
 assert.equal(active(h).coin,10)
 for(const k of ['compass','jewel','arrowhead'])assert.equal(active(h)[k],9)
 const prices=[[1,2,1,1,1],[1,2,1,0,0],[0,0,1,1,1],[1,2,0,0,0],[0,0,1,0,0],[0,0,0,1,1]]
 const k=step(step(step(h,decisions(h)[0].id),'end'),'pass')
 prices.forEach((cost,i)=>{
   const p=active(step(k,'research:temple:'+i))
   assert.deepEqual(['compass','tablet','jewel','coin','arrowhead'].map(x=>active(k)[x]-p[x]),cost)
 })
})
test('Relocation can use the second camp space while site-wide restrictions still apply',()=>{
 for(const effect of ['staff','sandals']){
   const g=rich(4)
   g.camps[0].workers[0]=1
   g.camps[1].workers[0]=0
   const h=play(g,effect)
   assert.ok(!decisions(h).some(a=>a.label.includes('→ Two compasses')))
   const k=choose(h,/→ Two coins · double/)
   assert.deepEqual(k.camps[0].workers,[1,0])
   assert.deepEqual(k.camps[1].workers,[null,null])
   assert.equal(active(k).coin,12)
   g.camps[0].blocked=true
   assert.ok(!decisions(play(g,effect)).some(a=>a.label.includes('→ Two coins')))
 }
})
test('Offline shell has both temples and rejects a different source image',async()=>{
 const sw=readFileSync(new URL('../sw.js',import.meta.url),'utf8')
 for(const file of ['engine/temples.mjs','engine/travel.mjs','snake-art.mjs'])assert.ok(sw.includes("'"+file+"'"))
 await assert.rejects(snakeScan(new Blob(['incorrect scan'])))
})
test('A complete ascent by both tokens can be saved after each decision',()=>{
 let g=snake(4)
 const p=active(g)
 Object.assign(p,{coin:30,arrowhead:30,jewel:30,tablet:30,compass:30,idols:2})
 for(let i=0;i<3;i++)g=step(g,'pass')
 Object.assign(active(g),{coin:30,arrowhead:30,jewel:30,tablet:30,compass:30,idols:2})
 function complete(id){
   g=step(g,id)
   for(let i=0;g.pending&&i<16;i++){
     const opts=decisions(restore(g))
     const pick=opts.find(a=>a.label.startsWith('Row first'))||opts.find(a=>a.label.startsWith('Skip'))||opts[0]
     g=step(restore(g),pick.id)
   }
   assert.equal(g.pending,null)
   g=step(restore(g),'end')
 }
 for(let row=1;row<=8;row++){
   complete('research:glass:'+row+':0')
   if(row<8)complete('research:book:'+row+':0')
   assert.equal(active(g).glass,row)
   assert.equal(active(g).book,Math.min(row,7))
 }
 complete('research:temple:0')
 assert.equal(active(g).assistants.length,2)
 assert.ok(active(g).assistants.every(a=>a.gold))
 assert.equal(active(g).sacrificed,2)
 assert.deepEqual(researchBreakdown(active(g)),{glass:23,book:15,temple:11})
 assert.equal(g.rescue.length,3)
 assert.equal(g.research.slice(9).filter(Boolean).length,1)
})
test('Each Dreadful Tales face resolves in either order for both tokens',()=>{
 for(const token of ['book','glass'])for(let i=0;i<6;i++)for(const first of [/Row first/,/Bonus first/]){
   let g=rich()
   Object.assign(active(g),{glass:token==='glass'?6:7,book:6})
   g.research[9]={face:'bonus'+i}
   const before=g.research[11].face
   g=step(g,'research:'+token+':7:0')
   g=choose(step(g,decisions(g)[0].id),first)
   for(let j=0;g.pending&&j<5;j++)g=step(restore(g),decisions(g).at(-1).id)
   assert.equal(g.pending,null)
   assert.equal(g.research[9],null)
   assert.equal(g.research[11].face,before)
   assert.equal(active(g).jewel,token==='glass'?10:11)
   assert.equal(active(g).play.filter(c=>c.type==='fear').length,token==='glass'?1:0)
 }
})
test('The spare travel icon can fund an assistant after a main action and expires on turn end',()=>{
 const g=rich()
 const p=active(g)
 p.hand=[{type:'item',id:'item-2-3'}]
 p.assistants=[{id:'assistant2',gold:false,used:false}]
 const h=step(g,{type:'camp',i:0,payment:0})
 assert.equal(active(h).travelPool.length,1)
 const k=choose(step(h,'assist:assistant2'),/Travel · /)
 assert.equal(active(k).arrowhead,11)
 assert.equal(active(k).travelPool.length,0)
 assert.equal(step(h,'end').players[0].travelPool.length,0)
})
