import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,actions} from '../engine/field.mjs'
import {goldRegions,decodeGold} from '../gold-art.mjs'
import {assistantText} from '../engine/research.mjs'

const decide=(g,op)=>{
 const pending={kind:'effect',op}
 return actions({...g,pending}).filter(a=>!a.free&&a.image)
}
test('The gold sheet maps one region per assistant in row order',async()=>{
 assert.equal(goldRegions.length,12)
 for(const [i,[x,y,w,h]] of goldRegions.entries()){
   assert.ok(x>=0&&y>=0&&x+w<=1605&&y+h<=1506)
   assert.equal(Math.floor((x+w/2)/401.25),i%4)
   assert.equal(Math.floor((y+h/2)/502),Math.floor(i/4))
   assert.ok(w>=390&&h>=490)
 }
 await assert.rejects(decodeGold(new Blob(['not a WebP'])),/WebP/)
})
test('All twelve assistants retain their IDs and show the correct face across promotions and refreshes',()=>{
 const g=start(2,42),p=g.players[0]
 Object.assign(p,{coin:10,compass:10,tablet:10})
 for(let i=0;i<12;i++){
   const id='assistant'+i
   p.assistants=[{id,gold:false,used:false}]
   const use=h=>actions(h).find(a=>a.id==='assist:'+id)
   assert.equal(use(g).goldFace,false)
   const upgrade=decide(g,'promote')[0]
   assert.equal(upgrade.image,id)
   assert.equal(upgrade.goldFace,true)
   const promoted=step({...g,pending:{kind:'effect',op:'promote'}},upgrade.id)
   const action=use(promoted)
   assert.equal(action.image,id)
   assert.equal(action.goldFace,true)
   assert.ok(action.label.includes(assistantText(id,true)))
   promoted.players[0].assistants[0].used=true
   assert.equal(use(promoted),undefined)
   assert.equal(decide(promoted,'refresh')[0].goldFace,true)
   const idol=actions({...promoted,pending:{kind:'idolRefresh',i:0}}).find(a=>a.image===id&&!a.free)
   assert.equal(idol.goldFace,true)
 }
})
test('Recruitment, rescue and silver copying use silver. Wine and exchanges use the resulting side',()=>{
 const g=start(2,42,undefined,'snake')
 for(const op of ['recruit','rescue','coconut','wine']){
   const choices=decide(g,op)
   assert.equal(choices.length,op==='rescue'?2:3)
   assert.ok(choices.every(a=>a.goldFace===(op==='wine')))
 }
 g.players[0].assistants=g.rescue.splice(0).map((id,i)=>({id,gold:i===1,used:true}))
 const choices=decide(g,'horn')
 assert.deepEqual(choices.map(a=>a.goldFace),[false,true,false,true,false,true])
 const h=step({...g,pending:{kind:'effect',op:'horn'}},choices[1].id)
 assert.deepEqual(h.players[0].assistants[1],{id:choices[1].image,gold:true,used:false})
})
