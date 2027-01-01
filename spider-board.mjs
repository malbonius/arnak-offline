// Centred coordinates on a square 1110-unit reference, measured from the scan.
import {altarRows,altarVP,darkPiles} from './engine/spider.mjs'
export const spiderBoard={
 Board:[0,0,1110,1110],Island:[0,220,558,890],Research:[550,84,560,1026],
 sites:[[78,756],[213,716],[346,746],[474,749],[74,565],[208,551],[337,577],[480,580],[72,364],[206,353],[340,343],[470,369]],
 camps:[[61,901,86,970],[176,882,200,950],[285,878,309,949],[396,883,420,950],[500,902,525,969]],
 tiles:[[978,120],[945,168],[1012,168],[912,208],[978,208],[1046,208]],
 secret:[1084,287],feet:[[915,282],[957,282],[1000,282],[1038,282]],
 areas:[[],[[720,951,205,60]],[[609,850,59,68],[874,849,117,69]],
  [[604,757,50,73],[936,757,232,73]],[[715,660,254,69],[1034,660,50,68]],
  [[604,560,54,75],[823,560,50,75],[1035,560,52,75]],
  [[602,457,56,71],[936,457,249,71]],[[854,370,310,55]],[[977,287,168,41]]],
 bonuses:[[604,757],[947,757],[715,661],[1035,661],null,null,[1035,561],[741,370],[809,370],[897,370],[965,370]],
 altars:[[939,988],[1054,888],[737,798],[948,598],[737,499]]
}
export function drawSpider(g,view,piece,market,open,summary,legal){
 if(view==='Board'){
   const xs=[76,210,346,483,617,754]
   g.market.forEach((id,i)=>{if(id)piece(id,market.name(id),xs[i],149,100).onclick=()=>market.open(id)})
   const x=(xs[g.staff-1]+xs[g.staff])/2
   const b=piece(market.staff,market.label,x,144,31,'Round '+g.round,'',125)
   if(!market.staff){b.classList.remove('hot');b.classList.add('staffMarker',g.options.staff);b.textContent=g.round}
   for(const [id,x,n,label] of [['back',45,g.artefacts.length,'Artefacts'],['fear',425,g.fear,'Fear'],['back',784,g.items.length,'Items']])
     piece(id,label+' · '+n,x,43,41,'Cards left',n)
 }
 if(view==='Board'||view==='Island')darkPiles(g).forEach((n,i)=>{
   const b=piece(n?'tp-tablet':'','Dark tablet stack '+(i+1)+' · '+n,84+i*79,1041,62,'',n||'',77)
   b.onclick=summary
 })
 if(view!=='Research'&&view!=='Board')return
 const order=['Blue','Red','Yellow','Green']
 g.spider.altars.forEach(({id,counts},i)=>{
   const [x,y]=spiderBoard.altars[i]
   const label='Altar '+(i+1)+' · '+altarVP[i]+' VP · '+(id?market.name(id):'Row '+altarRows[i])
   const b=piece(id||'',label,x,y,102,'','',141)
   b.onclick=()=>open(i)
   if(legal.some(a=>a.id.startsWith('altar:'+i+':')))b.classList.add('altarReady')
   counts.forEach((n,j)=>{
     if(!n)return
     const slot=order.indexOf(g.players[j].colour)
     const tablet=piece('tp-tablet',g.players[j].colour+' · '+n,x+(slot-1.5)*26,y+87,21,'',n)
     tablet.onclick=b.onclick
   })
 })
}
