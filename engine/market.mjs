import {catalogue,price} from './catalogue.mjs'
export function refill(g){
 const segments=[g.market.slice(0,g.staff).reverse(),g.market.slice(g.staff)]
 for(const [index,deck] of [g.artefacts,g.items].entries()){
   const row=segments[index]
   while(deck.length&&row.includes(null)){
     row.splice(row.indexOf(null),1)
     row.push(deck.shift())
   }
 }
 g.market=[...segments[0].reverse(),...segments[1]]
}
export function shiftStaff(g){
 for(const i of [g.staff-1,g.staff]){
   if(g.market[i])g.exile.push(g.market[i])
   g.market[i]=null
 }
 g.staff++
 refill(g)
}
export function offers(g,{type,discount=0,peek=false,gain=false}={}){
 const row=g.market.filter(id=>id&&(!type||catalogue[id].type===type))
 const top=peek?(type==='item'?g.items:g.artefacts)[0]:null
 if(top)row.push(top)
 return row.map(id=>{
   const d=catalogue[id],cost=gain?0:Math.max(0,d.cost-discount)
   return {id,cost,top:id===top,afford:g.players[g.active][d.currency]>=cost,
     label:(id===top?'Deck · ':'')+d.name+' · '+price(d,cost)}
 })
}
export function acquire(g,offer,destination,api){
 const {id,cost,top}=offer,d=catalogue[id],p=api.active(g)
 if(top)(d.type==='item'?g.items:g.artefacts).shift()
 else g.market[g.market.indexOf(id)]=null
 api.change(g,d.currency,-cost)
 const c={id,type:d.type}
 if(d.type==='artefact'){
   p.play.push(c)
   g.effects.unshift({op:'first',id})
 }else if(destination==='hand')p.hand.push(c)
 else if(destination==='top')p.deck.unshift(c)
 else p.deck.push(c)
}
