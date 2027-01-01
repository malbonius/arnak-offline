import test from 'node:test'
import {playGame} from './play-game.mjs'
const roster=['Captain','Falconer','Baroness','Professor','Explorer','Mystic']
function orders(n,available=roster){
 return n?available.flatMap(r=>orders(n-1,available.filter(x=>x!==r)).map(rest=>[r,...rest])):[[]]
}
for(const me of [false,true,'journalist','mechanic','standalone','falls','tree'])
for(const [pool,staff,seeds,roles,track] of ['falls','tree'].includes(me)?
 ['base','el'].flatMap(pool=>['standard','red'].flatMap(staff=>[false,true].map(roles=>[pool,staff,3,roles,me==='tree'?'tree':'waterfall']))):[['base','standard',12],['base','red',2],['el','standard',5],['el','red',5],['el','standard',null,true],['el','red',null,true],...['monkey','lizard'].flatMap(track=>['red','standard'].flatMap(staff=>[false,true].map(roles=>['el',staff,3,roles,track])))])
if(['falls','tree'].includes(me)||(me==='standalone'?pool==='base':typeof me!=='string'||roles))for(const board of ['bird','snake'])for(const n of [2,3,4])test((me==='tree'?'Tree · ':me==='falls'?'Waterfall · ':me==='standalone'?'Standalone · ':me==='mechanic'?'Mechanic · ':me==='journalist'?'Journalist · ':me?'ME · ':'')+(track||'Printed')+' · '+(roles?'Leaders · ':'')+pool+' · '+staff+' · '+board+' · Market and field actions over five rounds · '+n+' players',async()=>{
 // Every ordered pair plus every 3- and 4-leader group, rotating first seat.
 const selections=orders(n).filter(row=>n===2||row.every(r=>roster.indexOf(r)<4)||row.every((r,i)=>!i||roster.indexOf(row[i-1])<roster.indexOf(r)))
 if(n>2)selections.forEach((row,i)=>{
   const shift=row.every(r=>roster.indexOf(r)<4)?0:(i+Number(board==='snake')+2*Number(staff==='red'))%n
   row.push(...row.splice(0,shift))
 })
 // On each overlay cover every ordered pair on each island and staff.
 // Spread all larger groups across the four combinations, retaining the original seeds.
 const variant=Number(board==='snake')+2*Number(staff==='red')
 const extra=roles&&track&&n>2?orders(n).filter(row=>row.every((r,i)=>!i||roster.indexOf(row[i-1])<roster.indexOf(r))).filter((_,i)=>i%4===variant):[]
 const count=typeof me==='string'?3:me?2:roles&&track&&n===2?30:(seeds??selections.length)+extra.length
 for(let seed=0;seed<count;seed++){
   const options={pool,staff}
   if(me){options.me=true;options.encounters=true}
   if(track)options.track=track
   if(roles){
     if(me)options.leaders=Array.from({length:n},(_,i)=>roster[(3*seed+i+variant)%6])
     else if(!track||n===2)options.leaders=selections[seed]
     else if(seed<3)options.leaders=Array.from({length:n},(_,i)=>roster[(seed*2+i)%6])
     else {
       const team=extra[seed-3],rotate=(variant+seed)%n
       options.leaders=team.slice(rotate).concat(team.slice(0,rotate))
     }
   }
   if(me==='journalist')options.leaders[(seed+variant)%n]='Journalist'
   if(me==='mechanic')options.leaders[(seed+variant)%n]='Mechanic'
   if(['falls','tree'].includes(me)){
     options.encounters=seed!==0
     if(roles&&pool==='el'&&seed<2)options.leaders[(seed+variant)%n]=seed?'Mechanic':'Journalist'
   }
   if(me==='standalone'||['falls','tree'].includes(me)&&roles&&pool==='base'){
     options.leaders=['Journalist','Mechanic',...(seed%2?['Traveller','Prospector']:['Prospector','Traveller'])].slice(0,n)
     options.leaders.push(...options.leaders.splice(0,(seed+variant)%n))
   }
   await playGame({n,seed,board,options,variant,series:me})
 }
})
