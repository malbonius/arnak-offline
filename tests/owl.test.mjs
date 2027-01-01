import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,actions,active,target,payments} from '../engine/field.mjs'
import {bookLimit} from '../engine/temples.mjs'
import {researchRoutes,researchBreakdown,spaceInfo} from '../engine/research.mjs'
import {twistedLayout} from '../engine/twisted-setup.mjs'
import {reviewStep} from '../turn-review.mjs'
import {scoreExpedition,finalResults} from '../engine/scoring.mjs'
import {validate,readSave,exportSave} from '../saves.mjs'

const fresh=(n=2,options={},seed=12)=>start(n,seed,undefined,'owl',options)
const record=g=>({game:g,n:g.players.length,i:g.active,s:g.seed,view:'Research',order:g.players.map(p=>p.colour)})
const reach=(p,row,col=0)=>Object.assign(p,{glass:row,glassCol:col})
const cmds=g=>actions(g).map(a=>a.id)
const moves=(g,k='glass',op)=>researchRoutes(g,op).filter(r=>r.token===k&&r.passage===undefined)
const enter=(g,i)=>step(g,cmds(g).find(id=>id.startsWith('research:passage:'+i)))
const buy=(g,i)=>step(g,cmds(g).find(id=>id==='research:temple:'+i||id.startsWith('research:temple:'+i+':pay')))
async function restore(g){
 const h=(await readSave(new Blob([await exportSave(record(g))]))).game
 assert.deepEqual(actions(h),actions(g))
 return h
}
test('Owl setups match the public preview and all physical counts',()=>{
 for(const n of [2,3,4])for(const pool of ['base','el'])for(const me of [false,true]){
   const g=fresh(n,{pool,me}),plan=twistedLayout('owl',n,12,undefined,{pool,me})
   assert.deepEqual(g.sites.map(s=>s.face),plan.pieces.filter(t=>t.kind==='idol').map(t=>t.id))
   assert.deepEqual(g.research.filter(Boolean).map(s=>s.face),plan.pieces.filter(t=>t.kind==='bonus').map(t=>t.id))
   assert.deepEqual(g.sites.map(s=>s.hidden.length),[0,0,0,0,1,1,1,1,1,1,1,1])
   assert.equal(g.templeBonuses.length,0)
   assert.deepEqual([1,5,10].map(v=>g.temple.reduce((k,s)=>k+(s.points===v?s.count:0),0)+(v===1?3:v===5?1:0)),[n===4?12:10,8,n===2?3:4])
   assert.equal(g.temple[4].count,n===4?3:2)
   validate(record(g))
 }
 assert.throws(()=>fresh(2,{tp:false}))
 assert.throws(()=>fresh(2,{pool:'el',track:'monkey'}))
})
test('The two excluded Missing Expedition idols never appear in either site position',()=>{
 for(let seed=1;seed<=30;seed++){
   const g=fresh(4,{me:true},seed)
   assert(!g.sites.flatMap(s=>[s.face,...s.hidden]).some(id=>/^me-idol-[01]$/.test(id)))
 }
})
test('Middle discoveries pay two extra coins, gain both idols, resolve only the visible side and pause before revealing',async()=>{
 const g=fresh(),p=active(g)
 const i=4
 g.sites[i].face='idol1';g.sites[i].hidden=['idol0']
 p.travelPool=['boot','boot'];p.compass=3;p.coin=1
 const t=target(g,'site',i)
 assert.equal(t.cost,'compass compass compass coin coin boot boot')
 assert.equal(payments(g,t).length,0)
 p.coin=2
 const h=step(g,{type:'site',i,payment:0},{staged:true})
 assert.equal(h.pending.stage,'idol')
 assert.equal(active(h).idols,2)
 assert.equal(active(h).coin,0)
 assert.equal(active(h).compass,1)
 assert.equal(h.sites[i].tile,null)
 assert(!reviewStep(g,h,{type:'site',i,payment:0}).lock)
 const k=step(h,cmds(h)[0],{staged:true})
 assert(reviewStep(h,k,cmds(h)[0]).lock)
 assert.equal(target(k,'site',i).cost,'boot boot')
})
test('An actual staged middle discovery survives an export before revealing the site',async()=>{
 let g=fresh(),p=active(g)
 Object.assign(p,{compass:3,coin:2,travelPool:['boot','boot']})
 g=step(g,{type:'site',i:4,payment:0},{staged:true})
 assert.equal(active(g).idols,2)
 await restore(g)
})
test('Owl camps give the printed rewards and travel costs even when activated by another effect',async()=>{
 const g=fresh(4)
 assert.deepEqual(g.camps.map((_,i)=>target(g,'camp',i,1).cost),['car','car','boot boot','ship','ship'])
 const h=step(g,{type:'camp',i:0,payment:0})
 assert.equal(active(h).coin,active(g).coin+1)
 assert.equal(h.pending.op,'copyIdol')
 await restore(h)
 g.pending={op:'lantern',kind:'effect',title:'Camp'}
 const a=actions(g).find(a=>a.label.includes('Fear, coin and arrowhead'))
 const k=step(g,a.id)
 assert.equal(active(k).arrowhead,1)
 assert.equal(active(k).coin,active(g).coin+1)
 assert.equal(k.fear,g.fear-1)
})
test('Touching bridges from each ledge and each token, including both routes from the central ledge',()=>{
 const g=fresh(),p=active(g)
 const cols=[[[0,1]],[[0,1],[1]],[[0],[0,1]],[[0],[0]],[[0,1]],[[0,1],[1,2]],[[0],[0,0],[0]],[[0,1]],[[0],[0]]]
 for(const token of ['glass','book','lantern']){
   p.passage=token==='lantern'?3:null
   reach(p,9)
   cols.forEach((row,i)=>row.forEach((expected,j)=>{
     p[token]=i;p[token+'Col']=j
     assert.deepEqual(moves(g,token).map(r=>r.col),expected,token+' at '+i+' / '+j)
   }))
 }
})
test('Every secret passage locks the glass, gives its own reward and starts the lantern only once',async()=>{
 for(const [i,row,points] of [[0,3,1],[1,4,1],[2,5,1],[3,7,5],[4,9,0],[5,9,0]]){
   const g=fresh(3),p=active(g)
   reach(p,row);Object.assign(p,{tablet:3,coin:4,arrowhead:2,travelPool:['plane']})
   if(i===0){
     assert(!cmds(g).some(k=>k.startsWith('research:passage:')))
     p.won.push({id:g.guardians.shift(),used:false})
   }
   const h=enter(g,i),a=active(h)
   assert.equal(h.owl.passages[i],0)
   assert.deepEqual([a.glass,a.passage,a.lantern],[row,i,0])
   assert.deepEqual(a.templeTiles,points?[points]:[])
   assert.equal(a.idols,Number(!points))
   if(i===0)assert.equal(a.won[0].used,true)
   assert.equal(moves(h).length,0)
   assert.equal(moves(h,'lantern').length,2)
   assert(!researchRoutes(h).some(r=>r.passage!==undefined))
   const k=step(await restore(h),'end')
   reach(active(k),row)
   assert(!researchRoutes(k).some(r=>r.passage===i))
 }
})
test('Two seats have only one summit passage, three and four have both',()=>{
 for(const n of [2,3,4]){
   const g=fresh(n)
   reach(active(g),9)
   assert.deepEqual(researchRoutes(g).filter(r=>r.passage!==undefined).map(r=>r.passage),n===2?[5]:[4,5])
 }
})
test('Glass in a passage no longer occupies the adjacent tile ledge. Notebook or lantern can return there',()=>{
 const g=fresh(),p=active(g)
 reach(p,5);p.tablet=1
 assert(moves(g,'tiles').some(r=>r.col===12))
 const h=enter(g,2)
 assert(!moves(h,'tiles').some(r=>r.col===12))
 Object.assign(active(h),{book:5,bookCol:0})
 assert(moves(h,'tiles').some(r=>r.col===12))
 assert(!moves(h,'tiles').some(r=>r.col===13))
})
test('Journalist may lead either token. Journal only advances the notebook',()=>{
 const g=fresh(2,{pool:'el',me:true,leaders:['Journalist','Captain']}),p=active(g)
 reach(p,4);Object.assign(p,{book:4,bookCol:0,lantern:2,lanternCol:0,passage:1})
 assert.equal(bookLimit(p),5)
 p.lantern=7
 assert.equal(bookLimit(p),8)
 const routes=researchRoutes(g,'journal')
 assert(routes.length&&routes.every(r=>r.token==='book'&&!r.stack&&r.passage===undefined&&!r.due.length))
 p.lantern=9
 assert.equal(bookLimit(p),9)
})
test('Summit thresholds, combined costs and face-down idol purchases',async()=>{
 const g=fresh(),p=active(g)
 for(const [row,expected] of [[4,[]],[5,[3,4,5]],[7,[1,2,3,4,5]],[9,[0,1,2,3,4,5]]]){
   reach(p,row)
   assert.deepEqual(moves(g,'tiles').filter(r=>r.col<6).map(r=>r.col),expected)
 }
 Object.assign(p,{tablet:2,jewel:1,arrowhead:1})
 const h=buy(g,0)
 assert.deepEqual(active(h).templeTiles,[10])
 assert.deepEqual([active(h).tablet,active(h).jewel,active(h).arrowhead],[0,0,0])
 const k=buy(g,4)
 assert.equal(active(k).idols,1)
 assert.equal(k.pending,null)
 assert.equal(k.temple[4].count,1)
 await restore(k)
})
test('A mixed bridge payment removes the idol as well as a travel icon and compass',()=>{
 const g=fresh(),p=active(g)
 reach(p,4);Object.assign(p,{idols:1,compass:1,travelPool:['boot']})
 const h=step(g,cmds(g).find(id=>id.startsWith('research:glass:5:0:')))
 assert.deepEqual([active(h).compass,active(h).idols,active(h).sacrificed],[0,0,1])
 assert.equal(active(h).glass,5)
})
test('Pairs create repeatable standard slots with no penalty or blue ability, including on leader boards',async()=>{
 for(const options of [{},{pool:'el',leaders:['Mystic','Captain']},{pool:'el',me:true,leaders:['Journalist','Captain']}]){
   let g=fresh(2,options),p=active(g)
   const printed=p.slots.length
   reach(p,9);Object.assign(p,{tablet:6,jewel:4,arrowhead:4})
   for(const i of [3,5,1,2,4]){g=buy(g,i);g.main=false}
   p=active(g)
   assert.equal(p.slots.length,printed+2)
   const available=cmds(g).filter(k=>k.startsWith('slot:'+printed+':'))
   assert(!available.some(k=>k.endsWith(':blue')||k.endsWith(':ritual')))
   const before=scoreExpedition(p)
   const h=step(g,'slot:'+printed+':arrowhead')
   assert.equal(scoreExpedition(active(h)).total,before.total)
   assert.equal(active(h).idols,0)
   assert.equal(active(h).slots[printed],'arrowhead')
   await restore(h)
 }
})
test('Lantern gets its own benefits and does not collect the notebook marker',()=>{
 const g=fresh(),p=active(g)
 Object.assign(p,{glass:5,glassCol:0,passage:2,lantern:0,bookTablets:1,jewel:1})
 g.owl.passages[2]=0
 const h=step(g,'research:lantern:1:1:bridge1')
 assert.equal(h.pending.op,'lantern')
 assert.equal(active(h).bookTablets,1)
 assert.equal(spaceInfo(h,7,0).lantern,'restoreBoon restoreBoon')
 assert.equal(spaceInfo(h,9,0).lantern,'throneBuy')
})
test('Summit keeps ordinary row scoring, including a notebook worth 18 points',async()=>{
 const g=fresh(),p=active(g)
 reach(p,8);Object.assign(p,{book:8,bookCol:0,tablet:1,arrowhead:2})
 const h=step(g,'research:glass:9:0:bridge0')
 assert.equal(h.pending.op,'tales')
 assert.equal(active(h).templeScore,undefined)
 assert.deepEqual(researchBreakdown(active(h)),{glass:25,book:16,lantern:0,temple:0})
 await restore(h)
})
test('Tie-break includes lantern and tiles. Exact ties remain shared',()=>{
 const g=fresh(),[a,b]=g.players
 g.done=true;g.round=5
 reach(a,7);reach(b,9)
 a.lantern=5;a.templeTiles=[1];a.passage=3
 assert.equal(finalResults(g).winners.length,2)
 b.idols=1;a.templeTiles=[1,1,1,1];a.slots.push(null,null)
 const result=finalResults(g)
 assert.deepEqual(result.winners.map(s=>s.seat),[1])
 assert.equal(result.winners[0].research,28)
})
test('Reject duplicate passage claims, unreachable lanterns, altered prizes and forged blue slots',()=>{
 const g=fresh()
 reach(active(g),7);active(g).arrowhead=1
 const h=enter(g,3)
 validate(record(h))
 for(const change of [x=>x.owl.passages[3]=1,x=>x.players[1].lantern=1,x=>x.players[0].templeTiles[0]=10,x=>x.players[0].slots.push('blue')]){
   const k=structuredClone(h);change(k)
   assert.throws(()=>validate(record(k)))
 }
})
test('Hand Lens reads the actual glass row even when the lantern is higher',()=>{
 const g=fresh(),p=active(g)
 reach(p,3);Object.assign(p,{passage:0,lantern:8,lanternCol:0})
 g.owl.passages[0]=0
 g.pending={op:'lens',kind:'effect',title:'Hand Lens'}
 const choice=actions(g).find(a=>a.label.startsWith('Gain a coin'))
 assert.match(choice.label,/1 left/)
 assert.equal(step(g,choice.id).pending,null)
})
