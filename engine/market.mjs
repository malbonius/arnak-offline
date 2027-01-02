import {canDeliver,pack} from './leaders.mjs'
import {allCards as catalogue,price} from './catalogue.mjs'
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
 const width=g.options?.staff==='red'?2:1
 const positions=g.market.map((_,i)=>i).filter(i=>g.market[i])
 for(const i of [...positions.filter(i=>i<g.staff).slice(-width),...positions.filter(i=>i>=g.staff).slice(0,width)]){
   g.exile.push(g.market[i])
   g.market[i]=null
 }
 g.staff++
 refill(g)
}
export function offers(g,{type,discount=0,peek=false,gain=false}={}){
 const row=g.market.filter(id=>id&&(!type||catalogue[id].type===type))
 const p=g.players[g.active]
 // The notebook reward performs Buy an Artefact with payment waived.
 if(p.archive&&type!=='item')row.push(...p.archive)
 const fromExile=p.spectacles&&type!=='item'?g.exile.filter(id=>catalogue[id]?.type==='artefact'):[]
 row.push(...fromExile)
 const top=peek?(type==='item'?g.items:g.artefacts)[0]:null
 if(top)row.push(top)
 return row.map(id=>{
   const d=catalogue[id],cost=gain?0:Math.max(0,d.cost-discount)
   const packed=d.type==='artefact'?p.suitcase?.compass||0:0
   const archive=!!p.archive?.includes(id)
   const exiled=fromExile.includes(id)
   return {id,cost,archive,exiled,top:id===top,afford:p[d.currency]+packed+(d.mixed?p.coin:0)>=cost,
     label:(exiled?'Exile · ':archive?'Archive · ':id===top?'Deck · ':'')+d.name+' · '+price(d,cost)+
       (!d.mixed&&packed&&cost?' · '+Math.min(packed,cost)+' from suitcase':'')}
 })
}
// Spend restricted tokens first. Ordinary costs elsewhere never see these tokens.
export function payArtefact(g,p,key,cost,api){
 if(key==='tablet'&&p.rubbing&&cost){
   p.rubbing--;g.supply.tablet++;cost--
 }
 const packed=Math.min(cost,p.suitcase?.[key]||0)
 if(packed){
   p.suitcase[key]-=packed
   g.supply[key]+=packed
 }
 if(cost>packed)api.change(g,key,packed-cost)
}
export function removeArchive(g,p,id,api){
 p.archive.splice(p.archive.indexOf(id),1)
 if(!p.archive.length&&!p.refilled){
   p.refilled=true
   p.archive=g.artefacts.splice(0,3)
   pack(g,p,'compass')
   api.log(g,'Archive refill · '+p.archive.length+' artefacts · 1 compass in suitcase')
 }
}
export function acquire(g,offer,destination,api){
 const {id,cost,top}=offer,d=catalogue[id],p=api.active(g)
 if(d.mixed&&cost&&offer.coins===undefined){
   g.effects.unshift({op:'tribute',title:d.name+' · choose payment',id,cost,top,archive:offer.archive,exiled:offer.exiled,destination})
   return
 }
 if(g.solo&&d.type==='artefact')g.solo.boughtArtefact=true
 const coins=offer.coins||0
 if(coins)api.change(g,'coin',-coins)
 if(d.type==='artefact')payArtefact(g,p,'compass',cost-coins,api)
 else api.change(g,d.currency,-cost)
 if(offer.exiled)g.exile.splice(g.exile.indexOf(id),1)
 else if(offer.archive)removeArchive(g,p,id,api)
 else if(top)(d.type==='item'?g.items:g.artefacts).shift()
 else g.market[g.market.indexOf(id)]=null
 const c={id,type:d.type}
 if(destination==='sunstone')p.hand.push(c)
 else if(d.type==='artefact'){
   p.play.push(c)
   g.effects.unshift({op:'first',id})
 }else receiveItem(g,p,c,destination)
}
// The item stays in its normal zone during the decision, so saves retain ownership.
export function receiveItem(g,p,c,destination){
 if(g.solo&&!p.rival)g.solo.boughtItem=true
 if(destination==='hand')p.hand.push(c)
 else if(destination==='top')p.deck.unshift(c)
 else p.deck.push(c)
 const deliver=canDeliver(p)&&destination!=='hand'
 if(deliver||p.net&&destination!=='top'){
   const title=deliver?(p.net&&destination!=='top'?'Special Delivery or Landing Net?':'Use Special Delivery?'):'Landing Net · choose placement'
   g.effects.unshift({op:'netTop',title,id:c.id,top:destination==='top',zone:destination==='hand'?'hand':'deck'})
 }
}
