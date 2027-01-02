import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,actions,targets,payments} from '../engine/field.mjs'
import {defaultLeft} from '../engine/solo.mjs'
import {preset,ensureParts} from '../engine/modules.mjs'
import {availableRoles} from '../engine/leaders.mjs'
import {finalResults} from '../engine/scoring.mjs'
import {validate,exportSave,readSave} from '../saves.mjs'
const layouts=['bird','snake','spider','owl'].map(board=>[board,board])
for(const track of ['lizard','monkey','waterfall','tree'])
 for(const board of ['bird','snake'])layouts.push([board,track])
for(const [k,[board,track]] of layouts.entries())for(let v=0;v<11;v++){
 const seed=260000+11*k+v,leader=v===0||v===5||v===10?null:availableRoles(true)[v-1-Number(v>5)]
 test('Solo · '+[board,track,v,leader||'standard',seed].join(' · '),async()=>{
   let x=seed
   const next=()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296)
   const pick=list=>list[Math.floor(next()*list.length)]
   const solo={level:v,goals:[0,2,3,4][v%4],priority:v%2===1,extra:v%2?'left':'right',left:defaultLeft}
   let g=start(2,seed,undefined,board,{track,parts:ensureParts(preset(v?31:0),track,2),encounters:!!v,
     staff:(k+v)%2?'red':'standard',solo,leaders:[null,leader]})
   const pos=()=>({game:g,n:2,order:['Blue','Red'],s:seed,i:g.active,view:'Board'})
   const length=['spider','owl'].includes(board)?11:10
   let flipped=0
   for(let i=0;!g.done&&i<500;i++){
     validate(pos())
     const opts=actions(g),free=opts.filter(a=>a.free)
     let cmd
     if(!g.active){
       assert.equal(opts.length,1)
       cmd=opts[0].id
       if(cmd==='rival:flip')flipped++
       else assert.equal(cmd,'rival:next')
     }else if(g.pending)cmd=pick(free.length&&next()<.2?free:opts.filter(a=>!a.free)).id
     else if(free.length&&next()<.5)cmd=pick(free).id
     else if(g.main)cmd='end'
     else{
       const moves=targets(g).filter(t=>payments(g,t).length)
       const main=opts.filter(a=>!a.free&&a.id!=='pass')
       if(main.length&&(!moves.length||next()<.59))cmd=pick(main).id
       else if(moves.length){
         const t=pick(moves)
         cmd={...t,payment:Math.floor(next()*payments(g,t).length)}
       }else cmd=free.length?pick(free).id:'pass'
     }
     g=step(g,cmd,{staged:true})
     if(cmd==='rival:flip'&&g.solo.used.length===1){
       const resumed=(await readSave(new Blob([await exportSave(pos())]))).game
       assert.deepEqual(resumed,JSON.parse(JSON.stringify(g)))
       g=resumed
     }
   }
   assert.equal(flipped,length*5)
   assert.ok(g.done)
   assert.equal(g.players[0].archaeologists,6)
   assert.ok(g.solo.rounds.every(a=>a.length===length))
   const result=finalResults(g),rival=result.ranked.find(s=>s.seat===1)
   assert.equal(rival.points.empty,0)
   assert.equal(rival.points.fear,0)
   assert.equal(rival.points.idols,g.players[0].idols*(2+g.players[0].rival.bonus)+g.players[0].rival.unique.length)
   assert.deepEqual(finalResults((await readSave(new Blob([await exportSave(pos())]))).game),result)
 })
}
