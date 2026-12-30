import test from 'node:test'
import assert from 'node:assert/strict'
import {deal} from '../engine/deal.mjs'
for(const n of [2,3,4]) test(n+' seats',()=>{
  for(let seed=0;seed<100;seed++){
    const players=deal(n,seed)
    assert.deepEqual(players,deal(4,seed).slice(0,n))
    const ids=new Set()
    for(const p of players){
      assert.equal(p.hand.length,5)
      assert.equal(p.deck.length,1)
      const cards=p.hand.concat(p.deck)
      cards.forEach(c=>ids.add(c.id))
      assert.deepEqual(cards.map(c=>c.type).sort(),['exploration','exploration','fear','fear','funding','funding'])
    }
    assert.equal(ids.size,n*6)
  }
})
test('input limits and variation',()=>{
  for(const n of [1,2.1,5]) assert.throws(()=>deal(n,1))
  for(const seed of [-1,NaN,2**32]) assert.throws(()=>deal(2,seed))
  assert.notDeepEqual(deal(2,0)[0].hand,deal(2,1)[0].hand)
})
