import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {sets} from '../art-index.mjs'
import {missingSheets,reverse} from '../artwork.mjs'
import {twistedIdols,owlStock} from '../twisted-art.mjs'
import {twistedSupply,twistedLayout,owlLayout} from '../engine/twisted-setup.mjs'
import {setup,colours} from '../engine/setup.mjs'

const seats=[2,3,4],sides=['owl','spider']
const count=(deal,kind)=>deal.pieces.filter(p=>p.kind===kind).reduce((s,p)=>s+p.count,0)
const copies=(list,id)=>list.filter(v=>v===id).length

test('The standard pack uses 38 scans, including three separate idols on one sheet',()=>{
 const {parts,sources}=sets.tp
 assert.equal(Object.keys(sources).length,38)
 assert.equal(Object.keys(parts).length,40)
 assert.ok(Object.keys(sources).every(name=>!name.includes('rival')))
 const ids=sources['idolstwistedpaths1.png'].ids
 assert.deepEqual(ids.map(id=>parts[id].rect),[0,511,1022].map(x=>[x,0,511,624]))
 const partial={...parts}
 for(const id of ids)delete partial[id]
 assert.deepEqual(missingSheets('tp',partial),[{name:'idolsTwistedPaths1.png',ids}])
 assert.equal(parts['tp-site1-1'].source,'siteTileLevelTP2.png')
})
test('Each assistant flips to its own gold side and both temples flip back',()=>{
 for(let i=0;i<8;i++){
   const id='tp-assistant'+i
   assert.equal(reverse(id),'tp-gold-assistant'+i)
   assert.equal(reverse(reverse(id)),id)
 }
 assert.equal(reverse('tp-owl'),'tp-spider')
 assert.equal(reverse('tp-spider'),'tp-owl')
})
test('Ten extra idols and two of each new bonus join the base supply',()=>{
 assert.deepEqual(twistedIdols.slice().sort(),['idol0','idol1','idol2','idol3','idol4','tp-idol-0','tp-idol-1','tp-idol-2','tp-idol-2','tp-idol-2'])
 for(const side of sides){
   const {idols,bonuses}=twistedSupply(side)
   assert.equal(idols.length,26)
   assert.equal(bonuses.length,24)
   for(let i=0;i<3;i++)assert.equal(copies(bonuses,'tp-bonus-'+i),2)
 }
})
test('Only Owl excludes the four incompatible Missing Expedition idols',()=>{
 for(const side of sides){
   const {idols}=twistedSupply(side,{pool:'el',me:true})
   assert.equal(idols.length,side==='owl'?34:38)
   for(let i=0;i<4;i++)assert.equal(copies(idols,'me-idol-'+i),side==='owl'&&i<2?0:2)
 }
})
test('Owl uses the confirmed stock and the printed summit quantities',()=>{
 assert.deepEqual(owlStock,{1:12,5:8,10:4})
 for(const n of seats){
   const plan=owlLayout(n),deal=twistedLayout('owl',n,42)
   assert.deepEqual(plan.left,{1:n===4?0:2,5:0,10:n===2?1:0})
   for(const v of [1,5,10]){
     const stacks=deal.pieces.filter(p=>p.id==='tp-tile-'+v)
     assert.equal(stacks.reduce((s,p)=>s+p.count,plan.left[v]),owlStock[v])
     if(v===1)assert.deepEqual(stacks.filter(p=>p.count>1).map(p=>p.count),Array(2).fill(n===4?3:2))
   }
   assert.equal(count(deal,'idol'),12)
   assert.equal(count(deal,'hidden'),n+9)
   assert.equal(deal.idolsLeft,5-n)
   assert.equal(count(deal,'bonus'),[4,6,7][n-2])
   assert.equal(count(deal,'hiddenBonus'),0)
   assert.deepEqual(deal.lanterns,colours.slice(0,n).map(c=>'tp-lantern-'+c))
 }
})
test('Spider starts with seven stacks of dark tablets and one hidden bonus per seat',()=>{
 for(const n of seats){
   const deal=twistedLayout('spider',n,0)
   assert.equal(count(deal,'tablet'),7*n)
   assert.equal(count(deal,'temple'),6*n)
   assert.equal(count(deal,'bonus'),5+n)
   assert.equal(count(deal,'hiddenBonus'),n)
   assert.equal(count(deal,'glass'),n)
   assert.equal(count(deal,'hidden'),4)
   assert.deepEqual(deal.lanterns,[])
   assert.deepEqual(deal.sites,[12,8])
   assert.equal(deal.assistants,20)
   assert.equal(deal.guardians,19)
 }
})
test('Previews respect the market, blockers and seat order without exposing hidden faces',()=>{
 const known=new Set(Object.values(sets).flatMap(set=>Object.keys(set.parts)))
 for(const n of seats)for(const side of sides)for(const pool of ['base','el'])for(const me of [false,true])
 for(const staff of ['standard','red'])for(const encounters of [false,true]){
   const order=colours.slice().reverse().slice(0,n)
   const leaders=(pool==='el'?['Captain','Explorer','Professor','Baroness']:me?['Journalist','Mechanic','Prospector','Traveller']:Array(n).fill(null)).slice(0,n)
   const config={pool,me,staff,encounters,leaders}
   const shared=setup(n,17,order,undefined,'bird',config)
   const deal=twistedLayout(side,n,17,order,config)
   assert.deepEqual(deal.pieces.filter(p=>p.kind==='market').map(p=>p.id),shared.market)
   assert.equal(deal.pieces.filter(p=>p.id==='block').length,[5,3,0][n-2])
   if(side==='owl')assert.deepEqual(deal.lanterns,order.map(c=>'tp-lantern-'+c))
   for(const p of deal.pieces){
     assert.ok(known.has(p.id),p.id)
     assert.ok(p.x>=p.w/2&&p.x+p.w/2<=1110&&p.y>=p.h/2&&p.y+p.h/2<=1110,JSON.stringify(p))
     if(p.kind==='hidden')assert.equal(p.id,'idolTokenBack')
     if(p.kind==='hiddenBonus')assert.equal(p.id,'researchBack')
   }
   assert.equal(deal.bonusesLeft+count(deal,'bonus')+count(deal,'hiddenBonus'),24)
   assert.deepEqual(deal,twistedLayout(side,n,17,order,config))
   assert.deepEqual(shared,setup(n,17,order,undefined,'bird',config))
 }
})
test('Invalid previews are rejected and Owl requires its own track',()=>{
 for(const args of [['tree',2,1],['owl',1,1],['spider',5,1],['owl',3,-1],['owl',4,2**32]])
   assert.throws(()=>twistedLayout(...args),RangeError)
 assert.throws(()=>setup(2,42,undefined,undefined,'owl',{track:'tree',me:true}),RangeError)
 assert.ok(setup(2,42,undefined,undefined,'owl').owl)
})
test('The service worker caches the setup, preview and artwork modules',()=>{
 const worker=readFileSync(new URL('../sw.js',import.meta.url),'utf8')
 for(const path of ['twisted-art.mjs','twisted-view.mjs','engine/twisted-setup.mjs'])assert.ok(worker.includes("'"+path+"'"))
})
