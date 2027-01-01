import test from 'node:test'
import {playGame} from './play-game.mjs'
let seed=220000
for(const n of [2,3,4])for(const staff of ['standard','red'])
for(const encounters of [false,true])for(const pool of ['base','el'])for(const me of [false,true])
for(const roles of [false,true]){
 if(roles&&pool==='base'&&!me)continue
 const team=pool==='base'?['Journalist','Mechanic','Prospector','Traveller']:me?
   (encounters?['Mechanic','Journalist','Mystic','Explorer']:['Professor','Journalist','Captain','Baroness']):
   (encounters?['Explorer','Falconer','Captain','Baroness']:['Professor','Mystic','Captain','Explorer'])
 const leaders=roles?team.slice(0,n):Array(n).fill(null)
 const options={track:'owl',tp:true,pool,me,staff,encounters,leaders}
 const s=seed++
 test('Owl · '+n+' · '+s+' · '+staff+' · '+(roles?leaders.join(', '):'standard boards'),async()=>{
   await playGame({n,seed:s,board:'owl',options,variant:s%4,series:'combined'})
 })
}
