import test from 'node:test'
import assert from 'node:assert/strict'
import {playGame} from './play-game.mjs'
import {validOptions} from '../engine/game-options.mjs'
import {start,actions} from '../engine/field.mjs'
import {validate} from '../saves.mjs'

const original=['Captain','Falconer','Baroness','Professor','Explorer','Mystic']
const full=[...original,'Journalist','Mechanic']
const simple=['Journalist','Mechanic','Prospector','Traveller']
function teams(pool,n,ordered=false){
 if(!n)return [[]]
 return pool.flatMap((r,i)=>teams(ordered?pool.filter(x=>x!==r):pool.slice(i+1),n-1,ordered).map(t=>[r,...t]))
}
const standalone=n=>teams(simple,n,true).filter(t=>t.includes('Journalist')&&t.includes('Mechanic'))
function rotate(team,index){
 const k=index%team.length
 return team.slice(k).concat(team.slice(0,k))
}
// 23 legal combinations of content, roles and track for each island,
// moon staff, encounter switch and seat count. Keep named seeds reproducible.
const matrix=[]
for(const n of [2,3,4]){
 const groups=teams(full,n),extra=standalone(n),classic=teams(original,n)
 let leaders=0,soloPool=0,el=0
 for(const board of ['bird','snake'])for(const staff of ['standard','red'])
 for(const encounters of [false,true])for(const pool of ['base','el'])for(const me of [false,true]){
   const tracks=[board,...(pool==='el'?['monkey','lizard']:[]),...(me?['waterfall','tree']:[])]
   for(const track of tracks)for(const roles of [false,true]){
     if(roles&&pool==='base'&&!me)continue
     const cfg={n,board,staff,encounters,pool,me,track,roles,teams:[]}
     if(!roles)cfg.teams.push(Array(n).fill(null))
     else if(pool==='base')cfg.teams.push(extra[soloPool++%extra.length])
     else if(!me)cfg.teams.push(rotate(classic[el%classic.length],el++))
     else {
       // Each seat count has 40 configurations with access to all eight
       // leaders. Add a second deal where needed to cover every group.
       for(let i=leaders;i<Math.max(40,groups.length);i+=40)
         cfg.teams.push(rotate(groups[i%groups.length],i))
       leaders++
     }
     matrix.push(cfg)
   }
 }
}
test('Review coverage · distinct settings and all 154 groups of full leaders',()=>{
 assert.equal(matrix.length,552)
 assert.equal(new Set(matrix.map(({teams,...cfg})=>JSON.stringify(cfg))).size,552)
 const groups=new Set(matrix.filter(c=>c.roles&&c.me&&c.pool==='el').flatMap(c=>c.teams.map(t=>[...t].sort().join(','))))
 assert.equal(groups.size,154)
})
matrix.forEach(({n,board,staff,encounters,pool,me,track,roles,teams},index)=>{
 for(const tp of [false,true])test([tp?'Twisted':'Combined',board,n,track,staff,pool,me?'ME':'ordinary',roles?'roles':'no roles',encounters?'encounters':'standard'].join(' · '),async()=>{
   for(const [i,leaders] of teams.entries()){
     const seed=(tp?200000:160000)+2*index+i
     const options={...(tp?{tp:true}:{}),pool,staff,encounters,me,track,leaders}
     assert.ok(validOptions({...options,island:board},board,n))
     await playGame({n,board,seed,options,variant:index%4,series:'combined'})
   }
 })
})
for(const n of [2,3,4]){
 test('Legal leader assignments · '+n+' seats, both pools, every order',()=>{
   for(const [pool,me,orders] of [['base',true,standalone(n)],['el',false,teams(original,n,true)],['el',true,teams(full,n,true)]]){
     const valid=new Set(orders.map(t=>t.join()))
     const opts={island:'bird',track:'bird',staff:'standard',pool,me}
     for(const leaders of teams([...full,'Prospector','Traveller'],n,true))
       assert.equal(validOptions({...opts,leaders},'bird',n),valid.has(leaders.join()),leaders.join())
     for(const leaders of orders){
       const g=start(n,42,undefined,'bird',{...opts,leaders})
       const order=g.players.map(p=>p.colour)
       assert.deepEqual(g.players.map(p=>p.role),leaders)
       assert.ok(actions(g).length)
       validate({n,s:42,i:g.active,game:g,order,view:'Board'})
     }
     for(const roles of [Array(n).fill(orders[0][0]),[null,...orders[0].slice(1)],['Unknown',...orders[0].slice(1)]]){
       assert.throws(()=>start(n,42,undefined,'bird',{...opts,leaders:roles}))
     }
   }
 })
}
