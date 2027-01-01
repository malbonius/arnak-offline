// Fixed stream per seat so adding a seat cannot change an earlier deal.
import {leaderCards,delivery} from './leaders.mjs'
export function deal(count, seed, leaders=[], reserved=[]) {
  if (!Number.isInteger(count) || count < 2 || count > 4) throw RangeError('Choose 2–4 seats')
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) throw RangeError('Expected unsigned 32-bit seed')
  return Array.from({length:count}, (_, seat) => {
    let state = (seed + Math.imul(seat,0x9e3779b9)) >>> 0
    function random() {
      state = (state + 0x6D2B79F5) >>> 0
      let x = Math.imul(state ^ state >>> 15, state | 1)
      x ^= x + Math.imul(x ^ x >>> 7, x | 61)
      return ((x ^ x >>> 14) >>> 0) / 4294967296
    }
    const deck = ['funding','funding','exploration','exploration','fear','fear']
      .map((type,i)=>({id: `p${seat+1}-${i}`,type}))
    if(reserved[seat])deck.splice(0,6,...reserved[seat])
    else if(leaders[seat]){
      const starters=Object.keys(leaderCards).filter(id=>leaderCards[id].role===leaders[seat])
      if(starters.length!==4)throw RangeError('Unknown leader')
      deck.splice(0,4,...starters.map(id=>({id,type:'leader'})))
    }
    const hand=leaders[seat]==='Baroness'?deck.splice(deck.findIndex(c=>c.id===delivery),1):[]
    for (let i=deck.length-1;i>0;i--) {
      const j=Math.floor(random()*(i+1))
      ;[deck[i],deck[j]]=[deck[j],deck[i]]
    }
    hand.push(...deck.splice(0,5-hand.length))
    return {seat:seat+1,hand,deck,randomState:state}
  })
}
