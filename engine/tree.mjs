// The Missing Expedition pp. 12–13, 16. The two entrances to row 3
// reach the same room. Row 5 has two rooms but one notebook stack.
export const treeTrack={
 name:'Tree Temple',arrivals:[27,25,24,23],
 bridges:[
   ['car arrowhead','jewel'],
   ['tablet tablet arrowhead','tablet jewel'],
   ['coin compass arrowhead','discard jewel'],
   ['arrowhead jewel'],
   ['discard tablet tablet','turnBoon tablet tablet'],
   ['exileArtefact coin jewel'],
   ['car arrowhead arrowhead','compass tablet jewel'],
   ['tablet arrowhead jewel']
 ],
 links:{2:[[0],[1]],3:[[0],[1]]},
 bonuses:[[],[2,3,2],[],[3,2,2,4],[],[],[2,2],[]],
 shared:[2,4],
 rows:{
   glass:['coin','treeCopy','treeOffer','compass','treeOffer','bottom','restoreBoon','templeBonus'],
   book:['recruit','recruit','treeIdol','promote','treeIdol','promote','freeArtefact']
 },
 scores:{glass:[0,1,3,6,9,12,15,19],book:[0,0,1,3,5,6,10,13]},
 costs:['compass arrowhead','plane tablet','jewel']
}
export const pedestals={
 3:[
   ['Overcome a guardian at your site','club'],
   ['Activate a discovered level I site','binoculars'],
   ['Buy an item for 2 coins less, then draw from the bottom','gear bottom'],
   ['Gain an artefact for free','freeArtefact']
 ],
 5:[
   ['Activate a camp, then exile a card','lantern exile'],
   ['Draw two cards','draw draw'],
   ['Gain a compass and an arrowhead','compass arrowhead'],
   ['Gain a jewel','jewel']
 ]
}
export const pedestalIndices=(row,col)=>row===3?[0,1,2,3]:col===0?[0,1]:[2,3]
export function dealTree(idols,n){
 const chamber=()=>({hidden:idols.splice(0,n),slots:Array(4).fill(null)})
 return {3:chamber(),5:chamber()}
}
export function treeBonuses(row,col){
 const indices=treeTrack.indices[row-1]
 return row===2?(col?indices.slice(2):indices.slice(0,2)):indices
}
// Gate payments list only the cards or guardians that can actually be given up.
// The route picker shows these before a move is committed.
export const gateNames={turnBoon:'turn an unused guardian face down',exileArtefact:'exile an artefact'}
export function gatePayments(p,due,kind,reserve,guardian,cardName){
 const sources=kind==='turnBoon'?
   p.won.filter(w=>!w.used).map(w=>({id:w.id,label:'Forfeit boon · '+guardian(w.id).boon})):
   ['hand','play'].flatMap(zone=>p[zone].filter(c=>c.type==='artefact'&&(zone==='play'||p.hand.length>reserve))
     .map(c=>({id:c.id,zone,label:'Exile '+cardName(c)+' · '+(zone==='play'?'in play':'hand')})))
 return sources.map(({id,zone,label})=>({gate:kind,zone,label,ids:[id],fixed:due.filter(k=>k!==kind),spare:[]}))
}
export function checkTree(g,base,check){
 const pending=[g.pending,...g.effects.map(e=>e.op==='resume'?e.value:e)].filter(q=>['treeOffer','treeIdol'].includes(q?.op))
 if(!base.tree){check(!g.tree&&!pending.length&&g.players.every(p=>p.offered===undefined));return 0}
 check(g.tree&&Object.keys(g.tree).join(',')==='3,5'&&!g.rescue.length)
 const owners=g.players.map(()=>0)
 let taken=0
 for(const row of [3,5]){
   const c=g.tree[row],initial=base.tree[row].hidden
   check(c&&Array.isArray(c.hidden)&&Array.isArray(c.slots)&&c.slots.length===4)
   let cursor=0
   for(const face of c.hidden){
     const index=initial.indexOf(face,cursor)
     check(index>=0)
     cursor=index+1
   }
   const arrivals=g.players.filter(p=>p.book>=row).length
   const outstanding=pending.filter(q=>q.op==='treeIdol'&&q.row===row).length
   check(outstanding<=1&&c.hidden.length===initial.length-arrivals+outstanding)
   taken+=initial.length-c.hidden.length
   const occupied=new Set()
   c.slots.forEach((seat,index)=>{
     if(seat===null)return
     const p=g.players[seat]
     check(Number.isInteger(seat)&&p&&p.glass>=row&&!occupied.has(seat))
     if(p.glass===row)check(pedestalIndices(row,p.glassCol).includes(index))
     occupied.add(seat)
     owners[seat]++
   })
   for(const q of pending.filter(q=>q.row===row)){
     const p=g.players[g.active]
     if(q.op==='treeIdol')check(p.book===row&&c.hidden.length>0)
     else check(p.glass===row&&!occupied.has(g.active))
   }
 }
 check(pending.every(q=>[3,5].includes(q.row))&&pending.length<=1)
 for(const [seat,p] of g.players.entries()){
   check((p.offered??0)===owners[seat])
   for(const key of ['book','glass'])if(p[key]){
     const col=p[key+'Col']
     check(col===0||col===1&&[1,2,5,7].includes(p[key]))
   }
 }
 return taken
}
