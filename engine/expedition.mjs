import {simple} from './simple-leaders.mjs'
import {missingChoice} from './missing-effects.mjs'
import {idolIndex} from './setup.mjs'
import {canInvoke} from './paths.mjs'
import {blue,blueBenefit,roleArt,exileCard,canDeliver,delivery} from './leaders.mjs'
import {allCards as cards} from './catalogue.mjs'
import {acquire,offers,refill} from './market.mjs'
import {assistantPower,assistantText} from './research.mjs'

export const extraTitles={
 connections:'Exile the leftmost item?',archiveSwap:'Choose an archive card to swap',rowSwap:'Choose a replacement from the row',
 toolbox:'Copy an item from the row',belt:'Army Belt · choose two different benefits',lens:'Hand Lens · choose different benefits',
 shovel:'Buy an artefact for 2 less, then exile it',cat:'Activate an occupied camp',camera:'Activate a level I site in your row',
 parachute:'Exile for a two-plane discount?',netTop:'Landing Net · choose where to put the item',
 crowbar:'Exile a card and refill before buying',little:'Exile an item and refill?',rations:'Choose a benefit',
 hammock:'Relocate from level I to camp',aidPick:'Keep one or exile up to two',aidReturn:'Choose the next card to put on top',
 friendship:'Copy two different supply assistants',restoreBoon:'Restore a spent boon',idolBenefit:'Use an idol effect without filling a slot',
 fang:'Spend an unused boon for a coin and a jewel',division:'Rod of Division · draw up to two',divide:'Discard one of the drawn cards?',
 pedestal:'Remove a slotted idol for 3 coins',statue:'Exchange a jewel',hat:'Relocate between camps',
 scholar:'Pay a boot for a coin and a tablet',trek:'Choose a coin or two boots'
}
function removePlayed(g,p,id){
 const i=p.play.findIndex(c=>c.id===id)
 if(i!==-1)g.exile.push(p.play.splice(i,1)[0].id)
}
// The copying card is the source even through Runes → Tool Box → item.
// The caller queues any follow-up below the copied effect.
export function copyItem(g,p,id,source,api,option,more,follow){
 const d=cards[id],exile=['exile','freeExile'].includes(d.mode)
 if(exile&&!p.play.some(c=>c.id===source))return
 if(d.effect==='gift'&&(!p.hand.length||!offers(g,{type:'item'}).length))return
 const pass=d.mode==='watch'||d.mode==='chronometer'
 const benefit=id==='ss-item-10'?' · gain 3 coins':pass?' · '+api.describe(d.effect):''
 option('Copy '+d.name+benefit+(exile?' · exile '+cards[source].name:''),()=>{
   if(exile)removePlayed(g,p,source)
   follow?.()
   if(['calming','weapon','thermometer','toolbox'].includes(d.effect))more({op:d.effect,source})
   else if(id==='el-item-7')more('compass',{op:'parachute',source})
   else more(d.effect)
 },id)
 if(pass){
   const reward=d.mode==='watch'?'coin coin coin':'compass compass compass'
   option(d.name+' · pass for this round · '+api.describe(reward),()=>{
     g.forcePass=true;follow?.();more(reward)
   },id)
 }
 if(id==='ss-item-10')option('Metal Detector · buy an artefact for 2 less',()=>{
   follow?.();more('detector')
 },id)
}
export function immediate(g,p,q,api,more){
 switch(q.op){
 case 'eruption':{
   const s=g.sites[q.i]
   if(s.level!==1||s.worker!==null||s.tile!==q.tile||!(g.lizard||g.spider).spares.length)throw Error('Invalid eruption')
   ;(g.lizard||g.spider).eruptions.push({i:q.i,tile:s.tile,guardian:s.guardian})
   const removed=s.guardian?' and its guardian':''
   s.tile=null
   s.guardian=null
   s.face=(g.lizard||g.spider).spares.shift()
   api.log(g,'Eruption · removed site '+(q.i+1)+removed+' · '+api.idolNames[idolIndex(s.face)]+' idol')
   break
 }
 case 'siteEnd':api.complete(g,q.i,q.discover);break
 case 'boot':p.travelPool.push('boot');break
 case 'net':case 'riders':p[q.op]=true;break
 case 'cape':more(p.play.some(c=>c.id!=='el-artefact-0')?'coin coin coin':'draw draw');break
 case 'afterShovel':{
   const i=p.play.findIndex(c=>c.id===q.id)
   if(i>=0)exileCard(g,p,p.play.splice(i,1)[0],api)
   break
 }
 case 'aid':
   if(p.deck.length)more({op:'aidPick',drawn:p.deck.splice(0,4),removed:0})
   else api.log(g,'Deck empty')
   break
 default:return false
 }
 return true
}
// Return true for a compulsory choice. The parent still allows continuing
// when a target no longer exists, for example after a free action.
export function extraChoice(g,api,{option,cardOption,more,trade,activate}){
 const p=api.active(g),q=g.pending,op=q.op
 switch(op){
 case 'toolbox':{
   const source=q.source||'el-item-0'
   for(const {id} of offers(g,{type:'item'}))copyItem(g,p,id,source,api,option,more)
   break
 }
 case 'belt':case 'lens':{
   const left=q.left??(op==='belt'?2:[2,4,7].filter(n=>p.glass>=n).length)
   const used=q.used||[]
   const benefits=op==='belt'?{gear:'Buy an item for 2 less',draw:'Draw one card',refresh:'Refresh an assistant'}:
     {draw:'Draw one card',coin:'Gain a coin',tablet:'Gain a tablet'}
   if(left)for(const [effect,label] of Object.entries(benefits)){
     if(used.includes(effect))continue
     option(label+' · '+left+' left',()=>{
       if(left>1)more({op,left:left-1,used:[...used,effect]})
       more(effect)
     },['coin','tablet'].includes(effect)?effect:null)
   }
   return true
 }
 case 'shovel':
   for(const o of offers(g,{type:'artefact',discount:2}))if(o.afford)option(o.label+' · exile after use',()=>{
     more({op:'afterShovel',id:o.id})
     acquire(g,o,null,api)
   },o.id)
   break
 case 'parachute':{
   const source=q.source||'el-item-7'
   if(p.play.some(c=>c.id===source))option('Exile '+cards[source].name+' to dig or discover',()=>{
     removePlayed(g,p,source);more('canopy')
   },source)
   break
 }
 case 'connections':{
   const i=g.market.findIndex((id,j)=>j>=g.staff&&id)
   if(i>=0)option('Exile '+cards[g.market[i]].name+' and refill',()=>{
     g.exile.push(g.market[i]);g.market[i]=null;refill(g)
   },g.market[i])
   break
 }
 case 'archiveSwap':
   for(const id of p.archive)option('Swap out '+cards[id].name,()=>more({op:'rowSwap',id}),id)
   break
 case 'rowSwap':
   g.market.forEach((id,i)=>{
     if(!id||i>=g.staff||!p.archive.includes(q.id))return
     option('Take '+cards[id].name+' into the archive',()=>{
       p.archive[p.archive.indexOf(q.id)]=id;g.market[i]=q.id
     },id)
   })
   option('Choose another archive card',()=>more('archiveSwap'))
   break
 case 'netTop':{
   const label=cards[q.id].name
   if(p[q.zone].some(c=>c.id===q.id)){
     if(canDeliver(p)&&q.zone!=='hand')option('Play Special Delivery · take '+label+' into hand',()=>{
       p.play.push(api.take(p.hand,delivery))
       p.hand.push(api.take(p[q.zone],q.id))
     },delivery)
     if(p.net&&!q.top)option('Put '+label+' on top of your deck',()=>p.deck.unshift(api.take(p[q.zone],q.id)),q.id)
     option(q.zone==='hand'?'Keep in hand':q.top?'Leave on top of your deck':'Leave at the bottom of your deck',()=>{},q.id)
   }
   return true
 }
 case 'crowbar':case 'little':
   g.market.forEach((id,i)=>{
     if(!id||op==='little'&&cards[id].type!=='item')return
     option('Exile '+cards[id].name+' and refill',()=>{
       exileCard(g,p,{id,type:cards[id].type},api);g.market[i]=null;refill(g)
       if(op==='crowbar')more('discount2')
     },id)
   })
   return op==='crowbar'
 case 'rations':
   option('Refresh an assistant',()=>more('refresh'))
   option('Gain 1 coin and restore a boon',()=>more('coin restoreBoon'),'coin')
   return true
 case 'aidPick':case 'aidReturn':{
   function next(state){
     if(q.drawn.length)more({...state,drawn:q.drawn})
   }
   for(const c of q.drawn){
     const take=()=>api.take(q.drawn,c.id)
     if(op==='aidReturn')cardOption(c,'Place on top · ',()=>{
       p.deck.unshift(take());next({op})
     })
     else{
       if(!q.removed)cardOption(c,'Keep ',()=>{p.hand.push(take());next({op:'aidReturn'})})
       cardOption(c,'Exile ',()=>{
         take()
         exileCard(g,p,c,api)
         next(q.removed?{op:'aidReturn'}:{op,removed:1})
       })
     }
   }
   if(op==='aidPick')option('Return the remaining cards',()=>next({op:'aidReturn'}))
   else option('Keep remaining order on top',()=>p.deck.unshift(...q.drawn))
   return true
 }
 case 'friendship':
   for(const gold of [false,true])for(const stack of g.assistants){
     const id=stack[0]
     if(!id||id===q.previous||gold===q.gold)continue
     option((gold?'Gold':'Silver')+' · '+assistantText(id,gold),()=>{
       if(!q.previous)more({op,previous:id,gold})
       more(assistantPower(id,gold))
     },id,gold)
   }
   break
 case 'restoreBoon':case 'fang':
   for(const w of p.won)if(w.used===(op==='restoreBoon')){
     option((w.used?'Restore':'Spend')+' boon · '+api.guardian(w.id).boon,()=>{
       w.used=op==='fang'
       if(w.used)more('coin jewel')
     },w.id)
   }
   break
 case 'idolBenefit':
   if(p.ritual){
     option('Exile a card and gain 1 arrowhead',()=>more('exile arrowhead'),roleArt(p))
     if(canInvoke(p))option('Exile a card and perform a ritual',()=>more('exile ritual'),roleArt(p))
   }else if(p.role&&!simple(p.role))option(blueBenefit(p),()=>blue(p,g,api),roleArt(p))
   trade('coin','jewel')
   option('Gain 1 arrowhead',()=>more('arrowhead'),'arrowhead')
   option('Gain 2 tablets',()=>more('tablet tablet'),'tablet')
   option('Gain a coin and a compass',()=>more('coin compass'),'pair-'+p.colour)
   if(p.deck.length)option('Draw a card',()=>api.draw(p),'back')
   break
 case 'division':{
   const ids=q.ids||[]
   if(p.deck.length)option('Draw card '+(ids.length+1)+' of 2',()=>{
     const drawn=[...ids,p.deck[0].id]
     api.draw(p)
     more({op:drawn.length===2||!p.deck.length?'divide':'division',ids:drawn})
   })
   if(ids.length)option('Finish drawing',()=>more({op:'divide',ids}))
   return !!ids.length
 }
 case 'divide':
   for(const c of p.hand)if(q.ids.includes(c.id))cardOption(c,'Discard ',()=>{
     p.play.push(api.take(p.hand,c.id));more('exile coin')
   })
   break
 case 'pedestal':
   p.slots.forEach((v,i)=>{
     if(v)option('Remove idol from slot '+(i+1),()=>{
       p.slots[i]=null;p.sacrificed=(p.sacrificed||0)+1;more('coin coin coin')
     })
   })
   break
 case 'statue':trade('jewel','tablet tablet arrowhead arrowhead');break
 case 'scholar':
   for(const pay of api.payments(g,{cost:'boot'}))option(pay.label+' → coin and tablet',()=>{
     api.pay(g,pay);more('coin tablet')
   },api.paymentArt(p,pay))
   break
 case 'trek':
   option('Gain 1 coin',()=>more('coin'),'coin')
   option('Travel this turn · 2 boots',()=>more('boot boot'))
   return true
 default:return missingChoice(g,api,{option,cardOption,more,activate})
 }
 return false
}
