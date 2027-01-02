import test from 'node:test'
import {playGame} from './play-game.mjs'
import {preset,ensureParts} from '../engine/modules.mjs'
const lineups=[
 ['Journalist','Mystic','Captain','Baroness'],
 ['Professor','Explorer','Falconer','Mechanic'],
 [null,null,null,null]
]
for(const [index,track] of ['bird','snake','monkey','lizard','tree','waterfall','spider','owl'].entries()){
 for(const n of [2,3,4])for(const [k,bits] of [24,31,16,8].entries()){
   const board=['owl','spider','snake'].includes(track)?track:'bird'
   const options={track,leaders:lineups[(k+index+n)%3].slice(0,n),parts:ensureParts(preset(bits),track,n),
     encounters:bits===31,staff:k%2?'red':'standard'}
   test('Shipment rounds · '+track+' · '+n+' · sets '+bits,()=>playGame({board,n,seed:12400+100*index+10*n+k,options,variant:k,series:'combined'}))
 }
}
