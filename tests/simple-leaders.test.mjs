import test from 'node:test'
import assert from 'node:assert/strict'
import {simpleLeaderPlan} from '../engine/simple-leaders.mjs'
import {cards} from '../engine/cards.mjs'
import {artId,travel,start} from '../engine/field.mjs'
import {colours} from '../engine/setup.mjs'
import {sets} from '../art-index.mjs'
const supply=Object.keys(cards.item)
const core=['Journalist','Mechanic']
const simple=['Prospector','Traveller']
function permutations(xs){
 return xs.length?xs.flatMap(x=>permutations(xs.filter(y=>y!==x)).map(rest=>[x,...rest])):[[]]
}
test('Page 10 · all 36 seat orders reserve the right base cards with existing artwork',()=>{
 const orders=[...simple.flatMap(r=>permutations([...core,r])),...permutations([...core,...simple])]
 assert.equal(orders.length,36)
 for(const lineup of orders){
   const {starters,items}=simpleLeaderPlan(lineup,supply)
   const taken=[]
   for(const [i,role] of lineup.entries()){
     const deck=starters[i]
     if(core.includes(role)){assert.equal(deck,null);continue}
     const prospector=role==='Prospector'
     assert.deepEqual(deck.map(c=>c.type),['exploration','funding','item','item','fear','fear'])
     assert.deepEqual(deck.map(travel),prospector?['ship','car','ship ship','ship','boot','boot']:['car','ship','car car','ship','boot','boot'])
     const ids=deck.slice(2,4).map(c=>c.id)
     assert.deepEqual(ids.map(id=>cards.item[id]),prospector?['Gold Pan','Hat']:['Sturdy Boots','Watch'])
     taken.push(...ids)
     for(const colour of colours)for(const card of deck)assert.ok(sets.base.parts[artId({colour},card)])
   }
   assert.deepEqual([...items,...taken].sort(),[...supply].sort())
   assert.equal(new Set(starters.flat().filter(Boolean).map(c=>c.id)).size,6*(lineup.length-2))
 }
})
test('No simple leader pair, duplicate role, substituted opponent or missing item',()=>{
 for(const bad of [simple,core,[...simple,'Journalist'],[...simple,'Mechanic'],[...core,'Professor'],[...core,'Traveller','Traveller'],[...core,...simple,'Explorer']])
   assert.throws(()=>simpleLeaderPlan(bad,supply))
 for(const bad of [[...supply,'item-3-15'],supply.filter(id=>id!=='item-3-15')])
   assert.throws(()=>simpleLeaderPlan([...core,'Prospector'],bad))
 // Simple leaders are never part of the mixed Expedition Leaders roster.
 for(const leaders of [simple,[...core,...simple],['Captain','Traveller']])
   assert.throws(()=>start(leaders.length,42,undefined,'bird',{pool:'el',leaders}))
})

test('Playable seats · all 36 arrangements reserve the starting items before the first market',()=>{
 for(const team of [[...core,...simple],...simple.map(r=>[...core,r])]){
   for(const leaders of permutations(team)){
     const g=start(leaders.length,42,undefined,'snake',{me:true,leaders})
     assert.equal(g.active,leaders.indexOf('Mechanic'))
     assert.deepEqual(g.players.map(p=>p.role),leaders)
     const plan=simpleLeaderPlan(leaders,supply)
     for(const [seat,deck] of plan.starters.entries())if(deck){
       const p=g.players[seat]
       assert.deepEqual([...p.hand,...p.deck].map(c=>c.id).sort(),deck.map(c=>c.id).sort())
       for(const c of deck.filter(c=>c.type==='item'))assert.ok(![...g.market,...g.items].includes(c.id))
     }
     assert.throws(()=>start(leaders.length,42,undefined,'snake',{me:true,pool:'el',leaders}))
   }
 }
 for(const leaders of [simple,['Mechanic','Traveller'],['Journalist','Prospector','Traveller'],['Mechanic','Captain','Journalist']])
   assert.throws(()=>start(leaders.length,42,undefined,'bird',{me:true,leaders}))
})
