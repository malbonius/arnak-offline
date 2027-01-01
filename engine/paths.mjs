// Expedition Leaders, pp. 14–17. The snack indices follow the private image pack.
export const snacks=[2,1,0]
export const snackCost=['compass','coin',null]
export const snackLabel=['Compass snack','Coin snack','Free snack']
export const snackArt=i=>'el-snack-'+i
export function availableSnacks(p,round){
 return snacks.filter(i=>p.snacks?.[i]===null&&(i!==0||round>=3)&&(!snackCost[i]||p[snackCost[i]]))
}
// Frequent Digs is the one exception to a single archaeologist per island site.
export const occupants=s=>s.worker===null?[]:[s.worker,...(s.others||[])]
export function removeWorker(s,seat){
 const seats=occupants(s),j=seats.indexOf(seat)
 if(j<0)throw Error('Missing archaeologist')
 seats.splice(j,1)
 s.worker=seats.shift()??null
 if(seats.length)s.others=seats
 else delete s.others
}
export function location(g){
 const camp=g.camps.findIndex(c=>c.workers.includes(g.active))
 if(camp>=0)return 'camp:'+camp
 const site=g.sites.findIndex(s=>occupants(s).includes(g.active))
 return site<0?null:'site:'+site
}
export function marked(p,type,i){
 return !!p.snacks?.includes(type+':'+i)
}
// A snack marks the whole location. Its resource cost has already been paid
// as part of the selected travel payment. No guardian Fear on departure.
export function leave(g,p,i){
 const where=location(g)
 if(!where)throw Error('The Explorer must be at a site')
 const [type,n]=where.split(':')
 if(type==='camp'){
   const spaces=g.camps[n].workers
   spaces[spaces.indexOf(g.active)]=null
 }else removeWorker(g.sites[n],g.active)
 p.snacks[i]=where
 p.archaeologists++
}
export const printedSlots=p=>p.role==='Journalist'?[2,3,4,0,0]:p.role==='Mystic'?[1,2,2,3,4]:[1,2,3,4]
export const owlSlot=(p,i)=>p.board==='owl'&&i>=printedSlots(p).length
export const slotValues=p=>p.board==='owl'?[...printedSlots(p),...Array(Math.floor((p.templeTiles?.length||0)/2)).fill(0)]:printedSlots(p)
export const fearSlot=(p,i)=>p.role==='Mystic'&&(i===0||i===2)
export const pileSize=p=>p.ritual?p.ritual.cards+p.ritual.tiles:0
export function whispers(g,p){
 if(!p.ritual||!g.fear)return
 g.fear--
 p.hand.push({type:'fear',id:'fear-'+(++g.serial)})
}
export function exileTile(p){
 p.fearTiles--
 if(p.ritual)p.ritual.tiles++
}
export const canInvoke=(p,extra=0)=>pileSize(p)>=2||pileSize(p)===1&&(extra||p.fearTiles||[...p.hand,...p.play].some(c=>c.type==='fear'))
export const fearCount=(cards,tiles)=>cards+' card'+(cards===1?'':'s')+' · '+tiles+' tile'+(tiles===1?'':'s')
export function ritualChoices(g,p,option,more){
 const guard=g.lizard?.guardian&&p.glass===4||g.camps.some(c=>c.guardian&&c.workers.includes(g.active))||g.sites.some(s=>s.guardian&&occupants(s).includes(g.active))
 const benefits=['Gain a coin and a compass','Buy an artefact for 3 less','Overcome a guardian at your site']
 for(const cost of [2,3,4]){
   if(cost>pileSize(p)||cost===4&&!guard)continue
   // Only physical Fear cards replenish the deck. Tiles go back to the tile supply.
   const min=Math.max(0,cost-p.ritual.cards),max=Math.min(cost,p.ritual.tiles)
   for(let tiles=min;tiles<=max;tiles++){
     const cards=cost-tiles
     const split=min===max?'':' ('+fearCount(cards,tiles)+')'
     option('Return '+cost+' Fear'+split+' · '+benefits[cost-2],()=>{
       p.ritual.cards-=cards
       p.ritual.tiles-=tiles
       g.fear+=cards
       more(['coin compass','ritualBuy','club'][cost-2])
     },'fear')
   }
 }
}
