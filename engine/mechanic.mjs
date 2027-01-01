// The Missing Expedition pp. 8–9. Slots are stored in screen order, starting at noon.
export const rusty='me-rusty'
export const ordinaryTeam=p=>p.assistants.filter(a=>a.id!==rusty)
export const widgetArt=id=>'me-widget-'+id
export const positions=['Top','Right','Bottom','Left']
export const widgets=[
 null,
 ['Coin and use a face-up idol','coin machineIdol'],
 ['Exile a card and gain a tablet','exile tablet'],
 ['Tablet and plane','tablet plane'],
 ['Draw from the bottom','bottom'],
 ['Compass and upgrade a resource','compass upgrade'],
 ['Arrowhead','arrowhead'],
 ['Compass and tablet','compass tablet'],
 ['Draw a card and gain a boot','draw boot']
]
export const installed=m=>m.slots.filter(Boolean).length
export function prepareMachine(mix){
 const ids=mix([1,2,3,4,5,6,7,8],51)
 return {turns:0,slots:Array(4).fill(null),pairs:[0,2,4,6].map(i=>ids.slice(i,i+2))}
}
export function openWorkshop(g){
 if(g.round%2===0)return
 const i=g.players.findIndex(p=>p.machine)
 if(i<0)return
 g.active=i
 if(g.round===3)g.players[i].assistants.push({id:rusty,used:false,gold:false})
 chooseWidget(g,(g.round-1)/2)
}
function chooseWidget(g,pair){
 g.pending={kind:'widget',pair,title:(pair===3?'Teamwork':'Round '+['I','III','V'][pair])+' · Choose a gold widget'}
}
export function workshopActions(g,p,add){
 const m=p.machine,q=g.pending
 if(!q.selected){
   for(const id of m.pairs[q.pair])add('chooseWidget:'+id,widgets[id][0],()=>{
     q.selected=id
     q.title='Choose an empty space'
   },widgetArt(id))
   return
 }
 m.slots.forEach((value,i)=>{
   if(!value)add('fitWidget:'+i,positions[i]+' · '+widgets[q.selected][0],()=>{
     m.slots[i]=q.selected
     m.pairs[q.pair]=null
     g.pending=null
     if(q.pair!==3)g.active=g.first
   })
 })
 add('changeWidget','Choose the other widget',()=>chooseWidget(g,q.pair))
}
export function mechanicCard(g,p,api,d,c,play,gain,interrupt,begin,add){
 const count=installed(p.machine)
 const silver=()=>play('silver','Rotate and use one silver effect',()=>interrupt(g,'silverGear'))
 const gold=()=>play('gold','Rotate and check the gold space',()=>interrupt(g,'goldGear'))
 switch(d.name){
 case 'Tinkering':
   if(count)gain('coin')
   if(count>=2)silver()
   if(count>=3)gold()
   break
 case 'Teamwork':
   silver()
   if(!g.main&&!g.pending&&p.assistants.length===3&&p.machine.pairs[3])
     add('leader:teamwork:'+c.id,'Teamwork · Exile to install a gold widget · main action',()=>{
       begin(g)
       g.exile.push(api.take(p.hand,c.id).id)
       chooseWidget(g,3)
     },c.id)
   break
 default:gold()
 }
}
// The upper and lower silver effects on the right, after each quarter-turn.
const corners=['car','coin','ship','compass']
export function rightSide(m){
 const upper=(5-m.turns)%4
 return [corners[upper],corners[(upper+1)%4]]
}
export function turnWheel(g,p,op){
 const m=p.machine
 m.turns=(m.turns+1)%4
 m.slots.unshift(m.slots.pop())
 g.pending={kind:'effect',op,title:(op==='goldGear'?'Gold':'Silver')+' gear · Wheel turned clockwise'}
}
export function gearChoices(p,op,option,more){
 const m=p.machine,[top,bottom]=rightSide(m)
 const gold=op==='goldGear'&&m.slots[1]
 if(gold){
   const [label,effect]=widgets[gold]
   option('Gold · '+label,()=>more(effect),widgetArt(gold))
   for(const [a,b] of [[top,bottom],[bottom,top]])option('Both silver · '+a+' then '+b,()=>more(a,b))
 }else{
   option('Upper silver · '+top,()=>more(top))
   option('Lower silver · '+bottom,()=>more(bottom))
 }
}
export function checkMachine(g,p,initial,check){
 const m=p.machine
 const q=g.players[g.active]===p?g.pending:null
 const workshop=q?.kind==='widget'
 const monkey=p.assistants.filter(a=>a.id===rusty)
 if(!initial){check(m===undefined&&!monkey.length&&!workshop);return}
 check(m&&Number.isInteger(m.turns)&&m.turns>=0&&m.turns<4)
 check(Array.isArray(m.slots)&&m.slots.length===4&&m.slots.every(id=>id===null||Number.isInteger(id)&&id>=1&&id<=8))
 check(Array.isArray(m.pairs)&&m.pairs.length===4)
 check(monkey.length===Number(g.round>=3)&&ordinaryTeam(p).length<=2)
 if(monkey.length)check(typeof monkey[0].gold==='boolean'&&typeof monkey[0].used==='boolean')
 if(workshop){
   check(!g.done&&!g.effects.length&&Number.isInteger(q.pair)&&q.pair>=0&&q.pair<=3)
   check(q.pair===3?g.main&&p.assistants.length===3:!g.main&&g.round===q.pair*2+1&&!g.passed.length)
   check(q.selected===undefined||initial.pairs[q.pair].includes(q.selected))
 }
 for(const [i,pair] of initial.pairs.entries()){
   const count=m.slots.filter(id=>pair.includes(id)).length
   const choosing=workshop&&q.pair===i
   if(i<3)check(count===Number(g.round>=i*2+1&&!choosing))
   else{
     check(count<=1&&(!choosing||count===0))
     if(count||choosing)check(g.exile.includes('me-starter-7')&&p.assistants.length===3)
   }
   check(count?m.pairs[i]===null:Array.isArray(m.pairs[i])&&m.pairs[i].length===2&&m.pairs[i].every((id,j)=>id===pair[j]))
 }
}
