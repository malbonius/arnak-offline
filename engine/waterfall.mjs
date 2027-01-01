// The Missing Expedition, pp. 11, 13–14. Notebook steps 4 and 5 flank the single glass step 4.
export const waterfallTrack={
 name:'Waterfall Temple',arrivals:[20,18,17,16],
 bridges:[
   ['jewel','ship tablet tablet'],
   ['compass tablet arrowhead','tablet jewel'],
   ['boot jewel','boot tablet arrowhead'],
   ['compass compass jewel','compass arrowhead','discard tablet tablet'],
   ['coin tablet tablet arrowhead','coin jewel'],
   ['boot compass arrowhead','boot jewel'],
   ['discard coin arrowhead','ship jewel'],
   ['tablet tablet jewel']
 ],
 links:{2:[[0],[1]],5:[[0],[],[1]]},
 bonuses:[[],[],[3,2,2,4],[],[3,2,2,4],[],[2,2],[]],
 shared:[3,5],
 rows:{
   glass:['coin','compass','recruit','hiddenSite','compass','promote','draw','templeBonus'],
   book:['recruit','gear','promote','refresh','exile exile','lantern','compass compass','bottom']
 },
 scores:{glass:[0,1,3,3,5,8,10,13],book:[0,0,3,5,7,9,11,14,18]},
 costs:['coin tablet tablet','boot arrowhead','jewel']
}
export const shortcut='arrowhead jewel idol'
export const cataractRows=[3,6]
// Every token moves upwards exactly once through each cataract. Counting crossings
// also handles a free advance and restores the correct cost without a second clock.
export function cataract(g,row){
 const crossings=g.players.reduce((n,p)=>n+Number(p.glass>=row)+Number(p.book>=row+(row===6?1:0)),0)
 const covered=crossings%2,visible=1-covered
 const costs=waterfallTrack.bridges[row-1]
 return {covered,visible,cost:costs[visible],next:costs[covered]}
}
export function waterfallSpace(g,row,col){
 const t=waterfallTrack
 const bookStep=row+Number(row>4||row===4&&col===2)
 const glass=row!==4||col===0,book=row<8&&(row!==4||col!==0)
 const index=row===7?t.indices[6][col]:undefined
 const choices=t.shared.includes(row)?t.indices[row-1].filter(i=>g.research[i]):[]
 const bridge=cataractRows.includes(row)?cataract(g,row):null
 return {row,col,index,choices,face:g.research[index]?.face,
   cost:bridge?.cost??t.bridges[row-1][col],nextCost:bridge?.next,
   glass:glass?t.rows.glass[row-1]:null,book:book?t.rows.book[bookStep-1]:null,
   glassVP:!glass?null:row===8?t.arrivals[g.players.filter(p=>p.templeScore).length]:t.scores.glass[row],
   bookVP:book?t.scores.book[bookStep]:null}
}
export function waterfallMoves(g,p,token,level,offer){
 const row=level-Number(token==='book'&&level>=5)
 if(row>8)return
 const costs=waterfallTrack.bridges[row-1]
 if(cataractRows.includes(row)){
   const info=waterfallSpace(g,row,0)
   offer(info,token,level,info.cost)
 }else costs.forEach((cost,i)=>{
   const column=p[token+'Col']??0
   if(waterfallTrack.links[row]&&!waterfallTrack.links[row][column]?.includes(i))return
   if(row===4&&i!==(token==='glass'?0:level-3))return
   const shared=row===2||row===5
   offer(waterfallSpace(g,row,shared?0:i),token,level,cost,shared?i:undefined)
 })
 if(token==='glass'&&p.glass===6)
   offer({...waterfallSpace(g,8,0),shortcut:true},token,8,shortcut)
}
export function checkFalls(g,base,check){
 const queue=[g.pending,...g.effects.map(e=>e.op==='resume'?e.value:e)].filter(Boolean)
 const picking=queue.filter(q=>q.op==='hiddenSite'),returning=g.effects.filter(q=>q.op==='returnHidden')
 if(!base.waterfall){check(!g.waterfall&&!picking.length&&!returning.length);return}
 const stack=g.waterfall?.hidden
 check(Array.isArray(stack)&&picking.length+returning.length<=1)
 const initial=base.waterfall.hidden
 const passed=g.players.filter(p=>p.glass>=4).length
 check(stack.length===initial.length-passed+picking.length)
 let from=0
 for(const tile of stack){
   const i=initial.indexOf(tile,from)
   check(i>=0)
   from=i+1
 }
 if(picking.length||returning.length)check(g.players[g.active].glass===4)
 if(picking.length)check(stack.length>0)
 for(const q of returning)check(initial.includes(q.tile)&&!stack.includes(q.tile))
}
