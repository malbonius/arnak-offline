import test from 'node:test'
import assert from 'node:assert/strict'
import {start} from '../engine/field.mjs'
import {preset} from '../engine/modules.mjs'
import {lineUp,defaultLeft,validSolo,direction} from '../engine/solo.mjs'
import {validate} from '../saves.mjs'
const config=(counts,fixed={},extra='left')=>({level:counts[1]+2*counts[2],counts,fixed,extra,left:defaultLeft,goals:0,priority:false})
function check(game){
 const order=game.players.map(p=>p.colour)
 validate({n:order.length,s:42,i:game.active,order,game,view:'Board'})
}
for(let green=0;green<=5;green++)for(let red=0;red<=5-green;red++){
 const counts=[green,red,5-green-red]
 test('Mixed rival counts '+counts,()=>{
  const solo=config(counts,counts[2]?{research:'purple'}:{})
  for(const seed of [0,42,99]){
   const faces=lineUp(solo,seed)
   assert.deepEqual(['green','red','purple'].map(c=>Object.values(faces).filter(x=>x===c).length),counts)
   if(counts[2])assert.equal(faces.research,'purple')
  }
  check(start(2,42,undefined,'bird',{parts:preset(0),solo,leaders:[null,'Prospector']}))
 })
}
test('Fixed colours, invalid mixes and impossible locks',()=>{
 const fixed={guardian:'red',research:'green',discover:'purple',item:'green',artefact:'purple'}
 const solo=config([2,1,2],fixed)
 assert.deepEqual(lineUp(solo,123),fixed)
 for(const s of [{...solo,level:3},config([1,1,1]),config([0,5,0],fixed),config([1,2,2],{coin:'red'})])
   assert.ok(!validSolo({solo:s},2))
})
for(const mask of [0,1,8,31])test('Independent replacements · supply '+mask,()=>{
 for(let i=0;i<8;i++){
   const replacements={key:!!(i&1),miner:!!(i&2),plane:!!(i&4)}
   const g=start(2,42,undefined,'snake',{parts:preset(mask),replacements})
   check(g)
   for(const [pool,base,revision,on] of [
    [[...g.market,...g.artefacts],'artefact-1-4','el-artefact-7',replacements.key],
    [[...g.assistants.flat(),...g.rescue],'assistant0','el-assistant3',replacements.miner],
    [g.siteDecks[0],'site1-3','ss-site1-0',replacements.plane]
   ])assert.deepEqual(pool.filter(x=>x===base||x===revision),[on?revision:base])
 }
})
for(const n of [2,3,4])test('Simple leaders · '+n,()=>{
 const leaders=['Traveller','Prospector','Explorer','Professor'].slice(0,n)
 const g=start(n,42,undefined,'bird',{parts:preset(0),leaders})
 check(g)
 assert.equal(g.items.length,31)
})
for(const [board,extra] of [['owl','right'],['spider','left']])test('Solo Traveller · '+board,()=>{
 const g=start(2,42,undefined,board,{parts:preset(4),leaders:[null,'Traveller'],solo:config([1,2,2],{},extra)})
 check(g)
 assert.equal(direction(g,board),extra)
})
