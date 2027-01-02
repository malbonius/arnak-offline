import {rivalNotebook} from './engine/solo.mjs'
import {passages,owlArt,owlLedge,prize,owlStack} from './engine/owl.mjs'
import {spaceInfo} from './engine/research.mjs'
import {playerLabel} from './engine/setup.mjs'

export const owlBoard={
 Board:[0,0,1110,1110],Island:[0,240,568,870],Research:[568,75,542,1035],
 sites:[[79,846],[215,836],[349,845],[480,845],[102,604],[229,601],[353,603],[490,603],[103,376],[232,368],[358,369],[483,382]],
 camps:[[64,1032,88,1080],[176,1014,199,1063],[290,1002,311,1056],[395,1008,418,1055],[502,1024,523,1074]],
 tiles:[[931,112],[894,170],[961,170],[856,217],[928,215],[996,217],
 [796,1005],[989,1005],[992,918],[772,827],[995,827],[848,745],[793,654],[987,654],[827,568],[826,394],[988,394]]
}
const areas=[[],[[741,1004,194],[946,1004,170]],[[738,918,90],[922,918,228]],[[742,828,134],[931,828,200]],
 [[815,745,228]],[[767,654,150],[946,654,170]],[[693,568,84],[806,568,112],[954,568,142]],
 [[834,481,220]],[[795,394,139],[954,394,149]],[[921,300,215]]]
const bonuses=[[738,916],null,[692,568],null,[953,565],[797,480],[844,480],[899,300],[950,300]]
const tunnels=[[627,858],[993,768],[636,685],[1003,499],[710,319],[750,319]]
export const tokenArt=(token,colour)=>token==='lantern'?'tp-lantern-'+colour:token+colour
export function drawOwlMarket(g,piece,market){
 const xs=[105,235,365,495,625,755]
 g.market.forEach((id,i)=>{if(id)piece(id,market.name(id),xs[i],159,95).onclick=()=>market.open(id)})
 const b=piece(market.staff,market.label,(xs[g.staff-1]+xs[g.staff])/2,154,29,'Round '+g.round,'',125)
 if(!market.staff){b.classList.remove('hot');b.classList.add('staffMarker',g.options.staff);b.textContent=g.round}
 for(const [id,x,n,label] of [['back',70,g.artefacts.length,'Artefacts'],['fear',430,g.fear,'Fear'],['back',785,g.items.length,'Items']])
   piece(id,label+' · '+n,x,41,41,'Cards left',n)
}
export function drawOwlResearch(g,piece,target,decoration){
 for(const [row,ledges] of areas.entries())ledges.forEach(([x,y,w],col)=>{
   const spot=spaceInfo(g,row,col)
   const area=piece('',owlLedge(row,col),x,y,w,'',null,67)
   target(area,spot)
   const players=[]
   for(const p of g.players)for(const token of ['glass','book','lantern']){
     if(p[token]!==row||p[token+'Col']!==col||token==='glass'&&p.passage!=null)continue
     players.push({p,token})
     if(p===g.players[g.active])area.classList.add('currentRow')
   }
   players.forEach(({p,token},i)=>{
     const cols=Math.max(Math.floor((w-2)/18),Math.ceil(players.length/2))
     const n=Math.min(cols,players.length-cols*Math.floor(i/cols))
     const offset=(i%cols-(n-1)/2)*Math.min(18,(w-2)/n)
     const marker=piece(tokenArt(token,p.colour),'',x+offset,y+(i<cols?23:2),Math.min(18,(w-2)/n))
     marker.style.zIndex=1
     decoration(marker)
   })
 })
 g.research.forEach((a,i)=>{if(a)decoration(piece(a.face,'',...bonuses[i],37))})
 g.temple.forEach(({points,count},i)=>{
   if(!count)return
   const info=owlStack(g,i)
   const tile=piece(owlArt(points),info.label,...owlBoard.tiles[i],points?55:33,'',count>1?count:'')
   if(g.solo?.marks.includes(i)){
     const [x,y]=owlBoard.tiles[i]
     decoration(piece('compass','Marked by rival',x+16,y,23))
     info.label+=' · Marked by rival'
   }
   target(tile,info)
 })
 passages.forEach(([row,col,cost,points,min=2],i)=>{
   if(g.players.length<min)return
   const [x,y]=tunnels[i],owner=g.players[g.owl.passages[i]]
   const label='Passage '+(i+1)+' · '+(owner?playerLabel(owner):prize(points))
   const b=piece(owner?'glass'+owner.colour:owlArt(points),label,x,owner?y-41:y,owner?18:points?53:30)
   target(b,{passage:i,row,col,points,cost,label})
   if(!owner)target(piece('',label+' · Entrance',x,y-41,34,'',null,37),{passage:i,row,col,points,cost,label})
 })
 g.players.forEach((p,i)=>{
   const x=790+45*i
   const tokens=['book','glass','lantern'].filter(k=>p[k]===0&&!(p.rival&&k==='book'&&!rivalNotebook(g.options.solo)))
   tokens.forEach((k,j)=>decoration(piece(tokenArt(k,p.colour),'',x+j*18,1085,18)))
 })
}
