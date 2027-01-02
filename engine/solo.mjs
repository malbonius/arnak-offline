// Standard competitive solo. Slot zero is the rival, slot one the human.
import {shuffled,idolIndex,idolEffects} from './setup.mjs'
import {allCards} from './catalogue.mjs'
import {refill} from './market.mjs'
import {researchRoutes} from './research.mjs'
import {altarRows,darkLeft} from './spider.mjs'
import {ledgeTiles,takeOwlPrize} from './owl.mjs'
import {occupants} from './paths.mjs'
import {revealDeck} from './encounters.mjs'
export const jobs=['coin','compass','tablet','arrowhead','jewel','discover','research','guardian','item','artefact']
export const names={coin:'Dig for coins',compass:'Dig for compasses',tablet:'Dig for tablets',arrowhead:'Dig for an arrowhead',jewel:'Dig for a jewel',
 discover:'Discover a site',research:'Research',guardian:'Overcome a guardian',item:'Buy an item',artefact:'Buy an artefact',
 spider:'Spider Temple',owl:'Owl Temple',workers:'Place archaeologists'}
export const goals=['item','artefact','discover','research','workers']
// The names in rival.zip give the same back for all grades of a job.
export const defaultLeft=Object.freeze(['compass','arrowhead','discover','guardian','artefact'])
export const coloursOfTiles=['green','red','purple']
export const countsForLevel=n=>[Math.max(0,5-n),Math.min(n,10-n),Math.max(0,n-5)]
// A mixed deck can contain a purple tile even at level two.
export const rivalNotebook=s=>(s.counts??countsForLevel(s.level))[2]>0
function validMix(s){
 if(s.counts===undefined)return s.fixed===undefined
 const {counts,fixed}=s
 return Array.isArray(counts)&&counts.length===3&&counts.every(n=>Number.isInteger(n)&&n>=0)&&
   counts.reduce((a,b)=>a+b)===5&&counts[1]+2*counts[2]===s.level&&
   fixed&&typeof fixed==='object'&&!Array.isArray(fixed)&&Object.entries(fixed).every(([job,c])=>jobs.slice(5).includes(job)&&coloursOfTiles.includes(c))&&
   coloursOfTiles.every((c,i)=>Object.values(fixed).filter(x=>x===c).length<=counts[i])
}
export function validSolo(o,n){
 const s=o.solo
 return n===2&&!!s&&Number.isInteger(s.level)&&s.level>=0&&s.level<=10&&validMix(s)&&[0,2,3,4].includes(s.goals)&&
   typeof s.priority==='boolean'&&Array.isArray(s.left)&&s.left.length===5&&new Set(s.left).size===5&&s.left.every(x=>defaultLeft.includes(x))&&
   ['left','right'].includes(s.extra)
}
export function lineUp(s,seed){
 const order=shuffled(jobs.slice(5),seed,61)
 const left=[...(s.counts??countsForLevel(s.level))],fixed=s.fixed??{}
 for(const c of Object.values(fixed))left[coloursOfTiles.indexOf(c)]--
 return Object.fromEntries(order.map(job=>{
   if(fixed[job])return [job,fixed[job]]
   const i=left.findLastIndex(n=>n>0)
   left[i]--
   return [job,coloursOfTiles[i]]
 }))
}
const pack=g=>[...jobs,...(g.spider?['spider']:g.owl?['owl']:[])]
const deck=g=>shuffled(pack(g),g.seed,61+g.round)
export const direction=(g,job)=>jobs.includes(job)?(g.options.solo.left.includes(job)?'left':'right'):g.options.solo.extra
export const grade=(g,job)=>lineUp(g.options.solo,g.seed)[job]||''
export const tileId=(g,job)=>'solo-'+job+(grade(g,job)?'-'+grade(g,job):'')
export function setupRival(g){
 const p=g.players[0]
 g.supply.coin+=p.coin
 g.fear+=2
 Object.assign(p,{name:'Rival',coin:0,hand:[],deck:[],archaeologists:6,
   rival:{unique:[],bonus:grade(g,'discover')==='purple'?1:0,points:0}})
 g.solo={discard:[],removed:[],marks:[],copies:0,awards:[],rounds:[]}
 newStack(g)
}
export function newStack(g){
 Object.assign(g.solo,{stack:deck(g),used:[],objectives:[],last:null})
 g.solo.rounds.push([])
}
export function awaitRival(g){
 if(g.solo&&!g.done&&!g.pending&&g.active===0)
   g.pending={kind:'rival',title:'Rival expedition'}
}
function achieve(g,job,seat){
 const goal=g.solo.objectives.find(x=>x.job===job&&x.seat===null)
 if(!goal)return
 goal.seat=seat
 if(!seat){
   g.players[0].rival.points+=goal.points
   g.solo.awards.push({round:g.round,job,points:goal.points})
 }
 g.log.push('Objective · '+names[job]+(seat?' · denied':' · Rival +'+goal.points+' VP'))
}
const placed=(g,i)=>g.sites.flatMap(occupants).concat(g.camps.flatMap(c=>c.workers)).filter(w=>w===i).length+
 (g.players[i].snacks?.filter(x=>x!==null).length||0)
export function humanProgress(old,g,cmd){
 const {boughtItem,boughtArtefact}=g.solo
 delete g.solo.boughtItem
 delete g.solo.boughtArtefact
 if(old.active!==1||old.round!==g.round||g.done||!g.solo.objectives.length)return
 if(boughtItem)achieve(g,'item',1)
 if(boughtArtefact)achieve(g,'artefact',1)
 const p=g.players[1],before=old.players[1]
 if(p.glass>before.glass||p.lantern>before.lantern||p.passage!==before.passage||
    typeof cmd==='string'&&cmd.startsWith('research:temple:'))achieve(g,'research',1)
 if(placed(g,1)>=2)achieve(g,'workers',1)
 if(old.sites.some((s,i)=>s.face&&!g.sites[i].face))achieve(g,'discover',1)
}
function awardIdol(p,id){
 const key=idolEffects[idolIndex(id)]
 if(!p.rival.unique.some(x=>idolEffects[idolIndex(x)]===key))p.rival.unique.push(id)
}
export function resolveRival(g,sites){
 const p=g.players[0],s=g.solo,job=s.stack.shift(),level=grade(g,job)
 s.used.push(job)
 const arrow=direction(g,s.stack[0]||s.used[0]),right=arrow==='right'
 const pick=a=>a.at(right?-1:0)
 const notes=[],images=[],events=new Set()
 const note=(text,id)=>{notes.push(text);if(id)images.push(id)}
 const select=(a,key)=>pick(a.filter(x=>key(x)===Math.max(...a.map(key))))
 const discard=a=>{if(a?.length){const id=a.shift();s.removed.push(id);note('Removed an assistant',id)}}
 function buy(type,best){
   const id=select(g.market.filter(x=>allCards[x]?.type===type),x=>allCards[x].points*(best?1:-1))
   if(!id)return note('No '+type+' available')
   g.market[g.market.indexOf(id)]=null
   p.deck.push({id,type})
   events.add(type)
   note(allCards[id].name+' · '+allCards[id].points+' VP',id)
   refill(g)
 }
 function dig(){
   if(!p.archaeologists)return
   const candidates=[]
   const camps=['coin','compass','tablet',g.owl?'coin arrowhead':'arrowhead','jewel']
   g.camps.forEach((c,i)=>{
     if(camps[i].split(' ').includes(job)&&c.workers[0]===null)candidates.push({i,row:0})
   })
   g.sites.forEach((t,i)=>{
     const effect=sites[t.tile],text=effect==='choice'?'compass':effect==='wreck'?'coin compass':effect
     if(t.tile&&t.worker===null&&text?.split(' ').includes(job))candidates.push({i,row:1+Math.floor(i/4)})
   })
   const target=select(candidates,x=>x.row)
   if(!target)return note('No matching space is free')
   const {i,row}=target
   if(row){g.sites[i].worker=0;note('Occupied site '+(i+1),g.sites[i].tile)}
   else{g.camps[i].workers[0]=0;note('Occupied camp · '+g.camps[i].name)}
   p.archaeologists--
 }
 function discover(){
   const high=g.round>=4,guard=level==='red'?g.round%2===0:g.round%2===1
   const i=select(g.sites.map((_,i)=>i).filter(i=>!g.sites[i].tile&&g.sites[i].level===(high?2:1)),i=>-Math.floor(i/4))
   const tiles=g.siteDecks[Number(high)]
   if(i===undefined||!tiles.length||!p.archaeologists)return note('No discovery available at this level')
   const t=g.sites[i]
   p.archaeologists--;t.worker=0;t.tile=tiles.shift()
   revealDeck(g,t.tile)
   const n=p.rival.unique.length
   awardIdol(p,t.face)
   const extra=1+t.hidden.length
   p.idols+=extra
   note('Site '+(i+1)+' · '+extra+' idol'+(extra===1?'':'s')+' · '+(2*extra+p.rival.unique.length-n+extra*p.rival.bonus)+' VP',t.face)
   images.push(t.tile)
   t.face=null;t.hidden=[]
   if(guard&&g.guardians.length){t.guardian=g.guardians.shift();note('Guardian revealed',t.guardian)}
   events.add('discover')
 }
 function research(book=false){
   const token=book?'book':p.lantern!=null?'lantern':'glass'
   const routes=researchRoutes(g.lizard?{...g,lizard:null}:g).filter(x=>x.token===token&&!x.stack&&!x.shortcut)
   const passage=routes.find(x=>x.passage!==undefined&&[false,true,false,true,false,false][x.passage]===right)
   if(passage){
     takeOwlPrize(g,p,passage,{log:()=>{}})
     events.add('research')
     return note('Entered passage '+(passage.passage+1)+' · '+(passage.points?passage.points+' VP':'face-down idol')+' · lantern at camp')
   }
   const r=pick(routes.filter(x=>x.passage===undefined).sort((a,b)=>a.col-b.col))
   if(!r){
     if(!book&&!g.owl&&p.glass===8){
       const i=pick([1,2].filter(j=>g.temple[j].count))
       if(i!==undefined){g.temple[i].count--;p.templeTiles.push(6);events.add('research');note('Took a 6 VP temple tile')}
     }
     return
   }
   p[token]=r.level;p[token+'Col']=r.col
   if(!book)events.add('research')
   note(({book:'Notebook',glass:'Magnifying glass',lantern:'Lantern'})[token]+' · row '+r.row+' · space '+(r.col+1))
   if(r.face){g.research[r.index]=null;note('Research bonus removed',r.face)}
   if(r.choices.length){const i=pick(r.choices);note('Research bonus removed',g.research[i].face);g.research[i]=null}
   if(r.secret){g.monkeyBonuses[r.row].shift();note('Hidden bonus removed')}
   if(!book&&!g.owl&&r.row===8){p.templeScore=r.glassVP;g.templeBonuses.shift();note('Lost Temple · '+r.glassVP+' VP')}
   if(!book&&g.options.track==='snake'&&r.row===4)discard(g.rescue)
   if(!book&&g.waterfall&&r.row===4){s.discard.push(g.waterfall.hidden.shift());note('Removed the top hidden site')}
   if(book&&g.tree&&[3,5].includes(r.row)){g.tree[r.row].hidden.shift();p.idols++}
 }
 function overcome(){
   const candidates=[]
   g.camps.forEach(c=>{if(c.guardian&&c.workers.includes(0))candidates.push({t:c,row:0})})
   g.sites.forEach((t,i)=>{if(t.guardian&&occupants(t).includes(0))candidates.push({t,row:1+Math.floor(i/4)})})
   const temple=g.lizard?.guardian&&p.glass===4
   const t=temple?g.lizard:select(candidates,x=>x.row)?.t
   if(!t){note('No eligible guardian · research instead');research()}
   else{
     p.won.push({id:t.guardian,used:true})
     note((temple?'Temple guardian':'Guardian')+' overcome · 5 VP',t.guardian)
     t.guardian=null
   }
   if(level==='purple')research(true)
 }
 function spider(){
   const altars=g.spider.altars
   if(g.round>=3&&darkLeft(g)){
     const i=altars.findLastIndex(a=>a.id)
     if(i!==-1&&altars[i].counts[0]<3){altars[i].counts[0]++;note('Invoked altar '+(i+1),altars[i].id)}
   }
   if([2,4,5].includes(g.round)&&darkLeft(g)){
     const i=altars.findIndex(a=>!a.id),id=pick(g.market.filter(x=>allCards[x]?.type==='artefact'))
     if(i>=0&&p.glass>=altarRows[i]&&id){
       altars[i].id=id;altars[i].counts[0]++
       g.market[g.market.indexOf(id)]=null;refill(g)
       note('Placed '+allCards[id].name+' at altar '+(i+1),id)
     }
   }
 }
 function owl(){
   // Summit tiers are above every ledge. The central idol is not a temple tile.
   const i=select(g.temple.map((_,j)=>j).filter(j=>g.temple[j].count&&g.temple[j].points),
     j=>j<6?-(j===0?12:j<3?11:10):-ledgeTiles[j-6][0])
   if(i===undefined)return
   const tile=g.temple[i],points=tile.points
   if(points===10&&!s.marks.includes(i)){
     s.marks.push(i);note('Marked a 10 VP tile');research();research();return
   }
   takeOwlPrize(g,p,{stack:true,col:i,points},{log:()=>{}})
   note('Took a '+points+' VP temple tile','tp-tile-'+points)
   if(points===1)research()
 }
 if(level==='green'&&g.round===5&&['guardian','research','discover'].includes(job))note('No action in round V')
 else if(job==='research'){
   research()
   if(level==='purple'&&g.round===5)research()
   discard(select(g.assistants,x=>x.length))
 }else if(job==='discover')discover()
 else if(job==='guardian')overcome()
 else if(job==='item'||job==='artefact'){
   buy(job,level!=='green')
   if(level==='purple')buy(job==='item'?'artefact':'item',false)
 }else if(job==='spider')spider()
 else if(job==='owl')owl()
 else dig()
 if(placed(g,0)>=3)events.add('workers')
 if(s.used.length===1){
   const opt=g.options.solo
   s.objectives=shuffled(goals,g.seed,70+g.round).filter(x=>!events.has(x)).slice(0,opt.goals)
     .map((job,i)=>({job,points:!i&&opt.priority?4:2,seat:null}))
 }else for(const event of events)achieve(g,event,0)
 if(!notes.length)note('No eligible action')
 s.last={job,arrow,level,notes,images}
 s.rounds.at(-1).push(s.last)
 g.log.push('Round '+g.round+' · Rival · '+names[job]+' · '+arrow+' · '+notes.join(' · '))
 g.pending={kind:'rivalResult',title:names[job]}
}

// Validate the action order against the original seed, including the last tie-break.
export function checkSolo(g,base,check){
 const s=g.solo,p=g.players[0],q=g.pending?.kind
 if(!base.solo){
   check(s===undefined&&!g.players.some(x=>x.rival!==undefined)&&!['rival','rivalResult'].includes(q))
   return
 }
 const order=deck(g),opts=g.options.solo,profile=p.rival
 check(g.first===0&&s&&profile&&!g.players[1].rival)
 check(p.hand.length===0&&!p.play.length&&!p.fearTiles&&!p.assistants.length&&p.deck.every(c=>allCards[c.id]))
 check(!p.coin&&!p.compass&&!p.jewel&&!p.arrowhead&&!p.tablet&&p.won.every(w=>w.used))
 check(!p.book||grade(g,'guardian')==='purple')
 check(Array.isArray(s.used)&&Array.isArray(s.stack)&&JSON.stringify([...s.used,...s.stack])===JSON.stringify(order))
 check(Array.isArray(s.rounds)&&s.rounds.length===g.round)
 for(const [i,row] of s.rounds.entries()){
   const sequence=deck({...g,round:i+1})
   check(Array.isArray(row)&&row.length===(i===g.round-1?s.used.length:order.length))
   row.forEach((v,j)=>check(v.job===sequence[j]&&v.level===grade(g,v.job)&&v.arrow===direction(g,sequence[j+1]||sequence[0])&&
     Array.isArray(v.notes)&&Array.isArray(v.images)&&[...v.notes,...v.images].every(x=>typeof x==='string')))
 }
 check(JSON.stringify(s.last)===JSON.stringify(s.rounds.at(-1).at(-1)??null))
 if(q==='rival'||q==='rivalResult')check(!g.done&&!g.main&&!g.active&&(q==='rival'?s.stack.length:s.used.length))
 else check(g.active===1||g.done)
 if(g.passed.includes(0))check(!s.stack.length)
 if(!s.stack.length&&q!=='rivalResult')check(g.passed.includes(0))
 check(Array.isArray(s.removed)&&Array.isArray(s.discard)&&s.discard.length===Number(!!g.waterfall&&p.glass>=4))
 check(Number.isSafeInteger(s.copies)&&s.copies>=0&&Array.isArray(s.marks)&&new Set(s.marks).size===s.marks.length&&s.marks.every(i=>g.owl&&Number.isInteger(i)&&g.temple[i]?.points===10&&g.temple[i].count))
 check(profile.bonus===base.players[0].rival.bonus&&Array.isArray(profile.unique)&&profile.unique.length<=p.idols)
 check(new Set(profile.unique.map(x=>idolEffects[idolIndex(x)])).size===profile.unique.length&&profile.unique.every(id=>base.sites.some(t=>t.face===id)||base.lizard?.spares.includes(id)||base.spider?.spares.includes(id)))
 check(Array.isArray(s.objectives)&&s.objectives.length<=opts.goals&&new Set(s.objectives.map(a=>a.job)).size===s.objectives.length)
 check(s.objectives.every((a,i)=>goals.includes(a.job)&&[null,0,1].includes(a.seat)&&a.points===(i===0&&opts.priority?4:2)))
 check(Array.isArray(s.awards)&&s.awards.length<=opts.goals*g.round&&s.awards.every(a=>goals.includes(a.job)&&[2,4].includes(a.points)&&Number.isInteger(a.round)&&a.round>0&&a.round<=g.round))
 check(profile.points===s.awards.reduce((sum,a)=>sum+a.points,0))
}
