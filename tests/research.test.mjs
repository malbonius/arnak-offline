import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,actions,active,payments,target} from '../engine/field.mjs'
import {researchPoints,researchRoutes} from '../engine/research.mjs'
import {catalogue} from '../engine/catalogue.mjs'
import {migrate} from '../engine/effects.mjs'

const rich=(n=2)=>{
 const g=start(n,42)
 for(const p of g.players)Object.assign(p,{coin:9,tablet:9,jewel:9,compass:9,arrowhead:9})
 return g
}
const ids=g=>actions(g).map(a=>a.id)
const options=g=>actions(g).filter(a=>!a.free)
const choose=(g,re)=>{
 const a=options(g).find(a=>re.test(a.label))
 assert.ok(a,JSON.stringify([re.source,options(g)]))
 return step(g,a.id)
}
function give(g,i,gold=false,used=false){
 const id='assistant'+i
 const stack=g.assistants.find(s=>s.includes(id))
 stack.splice(stack.indexOf(id),1)
 active(g).assistants.push({id,gold,used})
 return 'assist:'+id
}
function play(g,effect){
 const {id,type}=Object.values(catalogue).find(d=>d.effect===effect)
 active(g).hand.push({id,type})
 return step(g,'use:'+id)
}

test('Research previews do not commit. The payment must precede all rewards',()=>{
 const g=start(2,42),p=active(g)
 Object.assign(p,{glass:3,glassCol:0,tablet:1,coin:0,arrowhead:1})
 g.research[3]={face:'bonus4'}
 const copy=structuredClone(g)
 assert.deepEqual(researchRoutes(g)[0].missing,['coin'])
 assert.throws(()=>step(g,'research:glass:4:0'))
 assert.deepEqual(g,copy)
 const paid=step(step(g,'play:p1-1'),'research:glass:4:0')
 assert.equal(active(paid).coin,0)
 assert.equal(paid.pending.op,'order')
 assert.equal(paid.main,true)
 assert.equal(paid.research[3],null)
 assert.throws(()=>step(paid,'end'))
 assert.throws(()=>step(paid,'research:book:1:0'))
 const done=choose(paid,/Bonus first/)
 assert.equal(active(done).coin,1)
 assert.equal(active(done).compass,1)
 assert.equal(done.pending,null)
 assert.ok(!ids(done).some(s=>s.startsWith('research:')))
})

test('All Bird bridges, including forks, for both tokens and all seat counts',()=>{
 const costs=[['compass arrowhead','jewel'],['jewel','tablet arrowhead'],['tablet tablet arrowhead'],
   ['coin tablet arrowhead','tablet jewel','arrowhead arrowhead'],['coin jewel'],
   ['compass jewel','tablet tablet arrowhead'],['coin tablet arrowhead','tablet jewel'],['coin compass jewel']]
 for(const n of [2,3,4])for(const token of ['glass','book'])for(let row=0;row<(token==='glass'?8:7);row++){
   for(let from=0;from<(costs[row-1]?.length||1);from++){
     const g=rich(n),p=active(g)
     Object.assign(p,{glass:row+1,[token]:row,[token+'Col']:from})
     const reachable=costs[row].map((c,i)=>i).filter(i=>!(row===1&&from===1&&i===0||row===6&&from===0&&i===1))
     const routes=researchRoutes(g).filter(r=>r.token===token)
     assert.deepEqual(routes.map(r=>r.col),reachable)
     for(const r of routes){
       const cost=costs[row][r.col]
       assert.equal(r.due.join(' '),cost)
       const h=step(g,r.id),q=active(h)
       assert.equal(q[token],row+1)
       assert.equal(q[token+'Col'],r.col)
       for(const key of new Set(cost.split(' ')))assert.equal(p[key]-q[key],cost.split(' ').filter(x=>x===key).length)
     }
   }
 }
})
test('The notebook can catch up but cannot lead or enter the Lost Temple',()=>{
 for(let i=0;i<=7;i++){
   const g=rich()
   Object.assign(active(g),{book:i,glass:i})
   assert.ok(!ids(g).some(s=>s.startsWith('research:book')))
 }
 const g=rich()
 Object.assign(active(g),{glass:8,book:7,templeScore:23})
 assert.throws(()=>step(g,'research:book:8:0'))
})
test('Only the first visitor gets the tile. The same space can hold both colours and tokens',()=>{
 let g=rich()
 for(const p of g.players)Object.assign(p,{glass:1,glassCol:0,book:1,bookCol:0})
 g.research[0]={face:'bonus5'}
 g=step(g,'research:glass:2:0')
 assert.equal(g.pending.op,'order')
 g=choose(g,/Row first/)
 assert.deepEqual([active(g).compass,active(g).tablet],[10,10])
 g=step(step(g,'end'),'research:glass:2:0')
 assert.deepEqual([active(g).compass,active(g).tablet],[10,9])
 assert.equal(g.pending,null)
 g=step(step(g,'end'),'research:book:2:0')
 assert.equal(g.pending.op,'recruit')
 assert.equal(active(g).bookCol,active(g).glassCol)
})
test('Row five gives three compasses once in both orders, via Journal and after a reload',()=>{
 for(const card of [false,true])for(const order of [/Bonus first/,/Row first/]){
   let g=rich(4)
   Object.assign(active(g),{glass:5,glassCol:0,book:4,bookCol:1})
   g.research[6]={face:'bonus2'}
   g=card?choose(play(g,'journal'),/Notebook/):step(g,'research:book:5:0')
   g=choose(g,order)
   assert.equal(g.pending.op,'draw')
   assert.equal(active(g).compass,order.source.startsWith('Row')?12:9)
   g=choose(migrate(JSON.parse(JSON.stringify(g))),/Draw top/)
   assert.deepEqual([active(g).compass,active(g).hand.length,active(g).jewel],[12,6,card?9:8])
   assert.equal(g.pending,null)
 }
 const g=rich()
 Object.assign(active(g),{glass:5,book:4})
 assert.equal(active(step(g,'research:book:5:0')).compass,12)
})
test('A pending upgrade can use a newly recruited assistant before the bonus',()=>{
 let g=rich()
 Object.assign(active(g),{glass:2,book:1,bookCol:0,tablet:0,arrowhead:0})
 g.research[0]={face:'bonus3'}
 g=choose(step(g,'research:book:2:0'),/Row first/)
 const visible=g.assistants.map(s=>s[0])
 assert.deepEqual(options(g).map(a=>a.image),visible)
 g=choose(g,/Recruit · 1 tablet/)
 assert.equal(g.assistants[0][0],'assistant4')
 g=step(g,'assist:assistant1')
 g=choose(g,/Pay 1 tablet/)
 assert.equal(active(g).arrowhead,1)
 assert.throws(()=>step(g,'assist:assistant1'))
})
test('Promote either silver assistant, including an exhausted one, then reuse it',()=>{
 let g=rich()
 Object.assign(active(g),{glass:4,book:2})
 give(g,0)
 const cmd=give(g,1)
 g=step(step(g,cmd),'research:book:3:0')
 assert.equal(options(g).length,2)
 g=step(g,options(g).find(a=>a.image==='assistant1').id)
 assert.deepEqual(active(g).assistants.map(a=>[a.gold,a.used]),[[false,false],[true,false]])
 g=step(g,cmd)
 assert.deepEqual([active(g).coin,active(g).tablet],[10,9])
 g=step(step(step(g,'end'),'pass'),'research:book:4:1')
 g=choose(g,/Row first/)
 assert.deepEqual(options(g).map(a=>a.image),['assistant0'])
})
test('Notebook six takes a free artefact, and seven can only overcome on your own site',()=>{
 let g=rich()
 Object.assign(active(g),{glass:7,book:5})
 g.research[7]=null
 g=step(g,'research:book:6:0')
 assert.equal(g.pending.op,'freeArtefact')
 assert.equal(options(g).length,1)
 const id=g.market[0]
 g=step(g,options(g)[0].id)
 assert.equal(active(g).compass,8)
 assert.equal(active(g).play.at(-1).id,id)
 assert.equal(g.pending.op,'first')
 g=step(step(choose(g,/Skip/),'end'),'pass')
 for(const [i,worker] of [1,0,null].entries())Object.assign(g.sites[i],{tile:'site1-'+i,guardian:g.guardians.shift(),worker})
 g=step(g,'research:book:7:0')
 assert.equal(options(g).filter(a=>a.image).length,1)
 g=choose(g,/Overcome at site 2/)
 assert.equal(active(g).won.length,1)
 assert.equal(g.sites[1].guardian,null)
 assert.equal(researchPoints(active(g)),28)
})
test('Temple arrival order, hidden bonus selection, then one purchase per action',()=>{
 for(const n of [2,3,4]){
   let g=rich(n)
   g.templeBonuses=['bonus1','bonus5','bonus4','bonus1'].slice(0,n)
   for(let i=0;i<n;i++){
     Object.assign(active(g),{glass:7,book:7,glassCol:i%2})
     const before=g.templeBonuses.slice()
     const cmd='research:glass:8:0'
     assert.equal(actions(g).find(a=>a.id===cmd).image,null)
     g=step(g,cmd)
     assert.equal(active(g).templeScore,[23,21,20,19][i])
     assert.deepEqual(options(g).map(a=>a.image),before)
     g=step(g,options(g).at(-1).id)
     assert.deepEqual(g.templeBonuses,before.slice(0,-1))
     assert.throws(()=>step(g,'research:temple:0'))
     g=step(g,'end')
   }
   for(let i=0;i<n;i++){
     g=step(g,'research:temple:0')
     assert.deepEqual(active(g).templeTiles,[11])
     assert.equal(researchPoints(active(g)),[23,21,20,19][i]+12+11)
     g=step(g,'end')
   }
   assert.equal(g.temple[0].count,0)
   assert.throws(()=>step(g,'research:temple:0'))
 }
})
test('Six temple prices include every required cost. Both research discounts work here',()=>{
 const costs=[[1,2,1,1,1],[1,2,1,0,0],[0,0,1,1,1],[1,2,0,0,0],[0,0,1,0,0],[0,0,0,1,1]]
 const g=rich()
 Object.assign(active(g),{glass:8,templeScore:23})
 costs.forEach((cost,i)=>{
   const p=active(step(g,'research:temple:'+i))
   assert.deepEqual(['coin','tablet','jewel','compass','arrowhead'].map(k=>9-p[k]),cost)
   assert.equal(p.templeTiles[0],[11,6,6,2,2,2][i])
 })
 const blade=play(structuredClone(g),'blade')
 const ways=options(blade).filter(a=>a.label.includes('11 points')).map(a=>active(step(blade,a.id)))
 assert.deepEqual(ways.map(p=>[p.tablet,p.arrowhead]),[[6,9],[8,8]])
 const idol=choose(play(g,'idolResearch'),/stack 5 · free/)
 assert.equal(active(idol).jewel,9)
})
test('Exhaustion, round refresh, double travel and discounted shopping',()=>{
 let g=rich()
 const cmd=give(g,2)
 active(g).hand.push({id:'item-3-8',type:'item'})
 g=choose(step(g,cmd),/retain car/)
 assert.deepEqual(active(g).travelPool,['car'])
 assert.ok(payments(g,target(g,'camp',0)).some(o=>o.ids.includes('pool0')))
 g=step(g,'pass')
 assert.deepEqual(g.players[0].travelPool,[])
 g=step(g,'pass')
 while(g.pending)g=step(g,'keep')
 assert.equal(g.players[0].assistants[0].used,false)
 for(const gold of [false,true]){
   const h=rich(),buy=give(h,9,gold)
   assert.ok(!ids({...h,main:true}).includes(buy))
   const bought=choose(step(h,buy),/Axe/)
   assert.equal(active(bought).coin,gold?9:8)
   assert.ok(bought.main)
   assert.ok(active(bought).assistants[0].used)
 }
})
test('All assistant faces can be used, with main and free timing enforced',()=>{
 for(let i=0;i<12;i++)for(const gold of [false,true]){
   let g=rich()
   const cmd=give(g,i,gold)
   assert.equal(actions(g).find(a=>a.id===cmd).free,i!==9)
   g=step(g,cmd)
   for(let j=0;g.pending&&j<5;j++)g=step(g,options(g)[0].id)
   assert.equal(g.pending,null)
   assert.equal(g.main,i===9)
   assert.throws(()=>step(g,cmd))
 }
})
test('A v0.5 save with an unresolved compound reward can resume without double payment',()=>{
 for(const immediate of [false,true]){
   const g=start(4,42)
   g.version=5
   g.main=true
   const reward={kind:'effect',op:'compass compass compass'}
   g.pending=immediate?reward:{kind:'effect',op:'draw'}
   if(!immediate)g.effects=[reward]
   const original=JSON.stringify(g)
   const h=migrate(JSON.parse(original))
   const next=immediate?h:choose(h,/Skip/)
   assert.equal(next.version,7)
   assert.equal(active(next).compass,3)
   assert.equal(next.supply.compass,g.supply.compass-3)
   assert.equal(next.pending,null)
   assert.equal(active(migrate(next)).compass,3)
   assert.equal(JSON.stringify(g),original)
 }
})
test('A free idol slot can fund research. An exhausted assistant cannot be used twice',()=>{
 let g=start(2,42)
 active(g).idols=1
 const cmd=give(g,11)
 g=step(step(g,cmd),'slot:arrowhead')
 assert.equal(g.main,false)
 g=step(g,'research:glass:1:0')
 assert.equal(active(g).coin,3)
 assert.equal(active(g).idols,0)
 assert.deepEqual(active(g).slots,['arrowhead'])
 assert.throws(()=>step(g,cmd))
})
