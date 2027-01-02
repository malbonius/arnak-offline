import test from 'node:test'
import {playGame} from './play-game.mjs'
import {ensureParts,preset} from '../engine/modules.mjs'
import {availableRoles} from '../engine/leaders.mjs'

// Two complete sets of deals with all content and two with asymmetric supplies.
// Include independent board choices, both island faces under overlays and both staffs.
const roles=availableRoles(true)
const layouts=['bird','snake','spider','owl'].map(board=>[board,board])
for(const track of ['lizard','monkey','waterfall','tree'])
 for(const board of ['bird','snake'])layouts.push([board,track])
for(const [k,[board,track]] of layouts.entries()){
 for(const n of [2,3,4])for(const [j,staff] of ['standard','red'].entries())for(let v=0;v<4;v++){
   const seed=250000+24*k+8*(n-2)+4*j+v
   const leaders=v===2?['Journalist','Mechanic',...(j?['Prospector','Traveller']:['Traveller','Prospector'])].slice(0,n):
     v===3&&k%3===0?Array(n).fill(null):Array.from({length:n},(_,i)=>roles[(k+n+4*v+2*j+(v===1?3:1)*i)%8])
   const mix=v<2?preset(31):v===2?{...preset(0),artefacts:24,items:17,sites:8,guardians:4,assistants:2}:
     {...preset(31),items:10,artefacts:17,sites:5,assistants:5,bonuses:0}
   const options={track,leaders,staff,parts:ensureParts(mix,track,n),encounters:v!==2}
   test(['Mixed',board,track,n,staff,seed].join(' · '),()=>
     playGame({n,seed,board,options,variant:v,series:'combined',interrupts:true}))
 }
}
