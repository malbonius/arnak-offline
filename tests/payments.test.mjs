import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,actions,active,payments} from '../engine/field.mjs'
import {paymentStep} from '../payment-picker.mjs'

test('Hot Air Balloon costs two coins and Pathfinder’s Sandals cost three compasses',()=>{
  for(const [id,index,key,price] of [['item-0-18',1,'coin',2],['artefact-3-3',0,'compass',3]]){
    const g=start(2,42)
    g.market[index]=id
    active(g)[key]=price-1
    assert.ok(!actions(g).some(a=>a.id==='buy:'+id))
    active(g)[key]++
    assert.equal(active(step(g,'buy:'+id))[key],0)
  }
})

function checkPicker(rows){
  const found=new Set()
  function visit(chosen){
    const {next,ready}=paymentStep(rows,chosen)
    assert.ok(ready.length||next.length)
    ready.forEach(row=>found.add(row))
    for(const id of next){
      assert.ok(!chosen.includes(id))
      visit([...chosen,id])
    }
  }
  visit([])
  assert.equal(found.size,rows.length)
}
test('Every payment is reachable including mixed routes, spare travel, discards, pilots and boons',()=>{
  const g=start(2,42,undefined,'snake'),p=active(g)
  p.hand.push(...p.deck,...['item-0-12','item-0-15','item-2-3','item-0-18'].map(id=>({id,type:'item'})))
  Object.assign(p,{coin:6,compass:9,travelPool:['ship','car','ship'],won:[{id:'guardian1'}]})
  for(const cost of ['car car','boot plane','ship ship','car ship','boot boot','boot','compass discard','coin coin','plane']){
    const rows=payments(g,{cost}).map(pay=>({pay}))
    checkPicker(rows)
  }
  for(const op of ['balloon','aeroplane','boots','turtle','ostrich']){
    const groups=new Map()
    for(const {trip} of actions({...g,pending:{kind:'effect',op}})){
      if(!trip)continue
      const key=trip.target.label
      if(!groups.has(key))groups.set(key,[])
      groups.get(key).push(trip)
    }
    assert.ok(groups.size>0)
    for(const rows of groups.values())checkPicker(rows)
  }
})
