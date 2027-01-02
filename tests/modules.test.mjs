import test from 'node:test'
import assert from 'node:assert/strict'
import {setup} from '../engine/setup.mjs'
import {preset,ensureParts,sources} from '../engine/modules.mjs'
import {playGame} from './play-game.mjs'
import {twistedLayout} from '../engine/twisted-setup.mjs'
const leaderList=['Journalist','Captain','Mechanic','Professor']
const solos=Object.entries(sources).flatMap(([k,mask])=>[1,2,4].filter(i=>mask&i).map(i=>({...preset(0),[k]:i})))
const mixed={items:2,artefacts:1,sites:4,guardians:2,assistants:5,bonuses:4,idols:3}
for(const n of [2,3,4]){
 for(const [index,track] of ['bird','snake','monkey','lizard','tree','waterfall','spider','owl'].entries()){
  const board=['spider','owl','snake'].includes(track)?track:'bird'
  const leaders=leaderList.slice(0,n)
  test('Independent supplies · '+track+' · '+n,()=>{
   for(const draft of [preset(0),preset(7),...solos,mixed]){
    const parts=ensureParts(draft,track,n)
    const config={parts,track,leaders}
    const g=setup(n,94,undefined,undefined,board,config)
    const sum=(k,b,a,c,d)=>b+(parts[k]&1?a:0)+(parts[k]&2?c:0)+(parts[k]&4?d:0)
    assert.equal(g.items.length+5,sum('items',40,18,21,0))
    assert.equal(g.artefacts.length+1+Number(track==='monkey')+Number(n===4)*3,sum('artefacts',35,12,13,0))
    assert.equal(g.siteDecks.flat().length+(g.waterfall?.hidden.length||0),sum('sites',16,8,0,4))
    assert.equal(g.guardians.length+Number(!!g.lizard),sum('guardians',15,5,3,4))
    assert.equal(g.assistants.flat().length+g.rescue.length,sum('assistants',12,3,4,8))
    assert.ok(g.research.every(r=>!r||r.face))
    assert.ok(g.sites.every(s=>s.face&&s.hidden.every(Boolean)))
    if(g.owl||g.spider){
     const preview=twistedLayout(board,n,94,undefined,config)
     assert.equal(preview.guardians,g.guardians.length)
     assert.deepEqual(preview.pieces.filter(p=>p.kind==='idol').map(p=>p.id),g.sites.map(s=>s.face))
     assert.deepEqual(preview.pieces.filter(p=>p.kind==='bonus').map(p=>p.id),g.research.filter(Boolean).map(r=>r.face))
    }
   }
  })
  test('Custom five rounds · '+track+' · '+n,()=>playGame({board,n,seed:12300+n+index,variant:index,series:'combined',
   options:{parts:ensureParts(n===2?preset(0):mixed,track,n),track,leaders,encounters:n===4}}))
 }
}
test('Reject incompatible combinations',()=>{
 const parts=preset(0)
 for(const config of [{parts,track:'tree'},{parts,leaders:['Traveller','Traveller']},{parts:{...parts,items:4}},{parts,track:'owl'}]){
  assert.throws(()=>setup(2,1,undefined,undefined,'bird',config))
 }
 assert.throws(()=>setup(2,1,undefined,undefined,'owl',{parts:preset(7),track:'tree'}))
 assert.doesNotThrow(()=>setup(3,1,undefined,undefined,'bird',{parts,leaders:['Mechanic','Traveller','Journalist']}))
})
