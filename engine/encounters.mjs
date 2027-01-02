import {encounterId,encounters,siteChapters} from '../missing-art.mjs'
import {shuffled} from './setup.mjs'
import {allCards} from './catalogue.mjs'
import {exileCard} from './leaders.mjs'
import {receiveItem,refill} from './market.mjs'
import {reservedCards} from './payments.mjs'
import {occupants} from './paths.mjs'

// Entries follow the printed chapter marks, then scan order within that chapter.
// A cost gates the whole effect. Keep these records out of saved games.
const pay=(cost,effect)=>({op:'encPay',cost,effect})
const rows=[
 [
 ['exile tablet','Exile and gain a tablet',pay('tablet','binoculars'),'Pay a tablet to activate a level I site'],
 ['compass upgrade','Compass and upgrade','bridgeLook','Keep one of the top three cards and reorder the rest'],
 ['coin upgrade','Coin and upgrade','exile compass peekGuard','Exile, gain a compass and look at the next guardian'],
 ['coin coin mine','Two coins and place two more on different sites','mineResearch','Research for up to two fewer tablets'],
 ['fear jewel','Fear and jewel','caveBuy','Buy an item for one less directly into hand'],
 ['draw tablet','Draw and gain a tablet',pay('compass','club'),'Pay a compass to overcome a guardian'],
 ['tablet tablet','Two tablets','horn','Exchange an assistant at the same level and refresh it'],
 ['coin coin coin','Three coins','radio','Use a gold supply assistant and move it to the bottom'],
 ['fear coin arrowhead','Fear, coin and arrowhead','return','Return a placed archaeologist'],
 ['cat','Activate an occupied camp',pay('boot','opponentSite'),'Pay a boot to activate an opponent’s level I site']
 ],[
 ['fear fear jewel','Two Fear and a jewel',pay('boot','restoreBoon exile'),'Pay a boot to refresh a boon and exile',true],
 ['tablet','Tablet',pay('tablet','sandals'),'Pay a tablet to relocate to camp and activate it'],
 ['fear draw coin','Fear, draw and coin','doubleBoon','Spend a boon for twice its reward',true],
 [pay('coin','exile compass'),'Pay a coin to exile and gain a compass','fear templeBuy','Gain Fear and buy an artefact for two less'],
 ['draw','Draw a card',pay('coin','lantern'),'Pay a coin to activate a camp'],
 ['fear arrowhead','Fear and arrowhead','fear return','Gain Fear and return a placed archaeologist'],
 ['rotate','Use a silver supply assistant and move it to the bottom',pay('discard','arrowhead'),'Discard for an arrowhead',true],
 ['fear tablet tablet','Fear and two tablets',pay('boot','wine'),'Pay a boot to use a gold supply assistant'],
 ['compass','Compass','leather','Discover with a car or ship discount'],
 ['fear dog','Fear and activate an empty camp',pay('arrowhead','tablet tablet tablet'),'Trade an arrowhead for three tablets',true]
 ],[
 ['fear draw draw','Fear and draw twice','restoreBoon compass','Refresh a boon and gain a compass',true],
 ['draw exile','Draw and exile','club fearTop','Overcome a guardian and put Fear on your deck'],
 ['fear skullsHand','Fear and take a row artefact into hand',pay('discard','exile compass compass'),'Discard to exile and gain two compasses',true],
 ['fear tablet tablet tablet','Fear and three tablets','bottom coin','Draw from the bottom and gain a coin',true],
 ['fear coin arrowhead','Fear, coin and arrowhead','templeBuy','Buy an artefact for two less'],
 ['conclave','Two compasses with an unused boon, otherwise a coin and upgrade','exile exile','Exile up to two cards',true],
 ['compass tablet','Compass and tablet','fear gear draw','Fear, buy an item for two less and draw'],
 ['dog','Activate an empty camp',pay('boot','guardedSite'),'Pay a boot to activate a guarded level I site']
 ],[
 ['vehicle','Exile three items and take one or a jewel','club','Overcome a guardian'],
 ['exile compass compass convoy','Exile, gain two compasses and optionally exile from the row','convoyItem','Gain an item'],
 ['compass arrowhead','Compass and arrowhead','frequent','Relocate to a level I site, even if occupied, and activate it'],
 ['coin lantern','Coin and activate a camp','restoreBoon compass compass','Refresh a boon and gain two compasses',true],
 ['draw coin coin','Draw and two coins',pay('compass','doubleCamp'),'Pay a compass to activate one camp twice'],
 ['arrowhead arrowhead fearTop','Two arrowheads and Fear on top of your deck','throneBuy','Buy an artefact for three less'],
 ['bottom arrowhead','Draw from the bottom and gain an arrowhead','exile sandals','Exile and relocate to camp to activate it'],
 ['shadowOne','Reveal and activate the top level I tile',pay('boot compass','shadowTwo'),'Pay a boot and compass to activate the top level II tile'],
 ['jewel treasureGuard','Jewel and place a guardian at the jewel camp','treasureBoon','Spend a boon to exile and gain a compass',true],
 ['floodLook','Keep two of the top four and discard the rest','compass compass ship','Two compasses and a ship this turn',true]
 ],[
 ['tablet','Tablet',pay('discard','coin upgrade'),'Discard for a coin and upgrade',true],
 ['exile','Exile a card',pay('boot','refresh'),'Pay a boot to refresh an assistant',true],
 ['fear arrowhead','Fear and arrowhead','exhaustAssistant','Exhaust an assistant for two tablets',true],
 ['draw','Draw a card',pay('boot','sandals'),'Pay a boot to relocate to camp and activate it'],
 ['compass','Compass','restoreBoon','Refresh a boon',true],
 ['swimIdol','Use a face-up idol',pay('ship','coin coin coin'),'Pay a ship for three coins',true],
 ['upgrade','Upgrade a resource','plane','One plane this turn',true],
 [pay('discard','arrowhead'),'Discard for an arrowhead','rubbing','Reserve two tablets for playing artefacts'],
 ['fear compass compass','Fear and two compasses',pay('boot boot','binoculars'),'Pay two boots to activate a level I site'],
 ['rotate','Use a silver supply assistant and move it to the bottom','draw peekGuard','Draw and look at the next guardian']
 ]
]
export const events=Object.fromEntries(rows.flatMap((list,k)=>{
 const names=encounters[k][3].split('|')
 return list.map(([left,now,right,later,free=false],i)=>{
   const id=encounterId(k+1,i)
   return [id,{id,name:names[i],chapter:k+1,left,now,right,later,free}]
 })
}))
export const encounterSites=Object.fromEntries(siteChapters.map((n,i)=>[
 'me-site'+(i<4?1:2)+'-'+(i%4),['compass','arrowhead','coin compass','tablet','fear jewel'][i]+' encounter'+n
]))
export const chapterOf=tile=>Number(encounterSites[tile]?.at(-1))
export const chapterDeck=(seed,n)=>shuffled(Object.keys(events).filter(id=>events[id].chapter===n),seed,30+n)
export function revealDeck(g,tile){
 const n=chapterOf(tile)
 if(n)g.encounters.decks[n]??=chapterDeck(g.seed,n)
}
export function collectMine(g,where,api){
 const p=api.active(g),i=p.mine?.indexOf(where)??-1
 if(i<0)return
 p.mine.splice(i,1)
 p.coin++
 api.log(g,'Abandoned Mine · collected a coin')
}
export const encounterTitles={
 mine:'Abandoned Mine · choose a site for a coin',mineResearch:'Research · two-tablet discount',
 swimIdol:'Activate a face-up idol',caveBuy:'Buy an item into hand · one coin off',convoyItem:'Take an item',
 opponentSite:'Activate an opponent’s level I site',guardedSite:'Activate a guarded level I site',
 leather:'Discover with a car or ship discount',frequent:'Relocate to a different level I site',
 doubleCamp:'Choose a camp to activate twice',skullsHand:'Take a row artefact without playing it',
 treasureBoon:'Spend a boon to exile and gain a compass',doubleBoon:'Choose a boon · pay once, receive twice',
 exhaustAssistant:'Exhaust a ready assistant for two tablets',convoy:'Exile a card from the row and refill?',
 vehiclePick:'Take one exiled item or a jewel',peekGuard:'Place the top guardian on a site you occupy?',
 encPick:'Keep a card',encPay:'Choose a payment'
}
const doubles={
 'coin and boot':'coin boot coin boot','boot for an arrowhead':pay('boot','arrowhead arrowhead'),
 'boot for 2 planes':pay('boot','plane plane plane plane'),
 'discard for an arrowhead':pay('discard','arrowhead arrowhead'),
 'discard for 2 tablets':pay('discard','tablet tablet tablet tablet')
}
export function validEncounterPayment(q,id){
 const card=events[id]
 const payments=card?.right==='doubleBoon'?Object.values(doubles):[card?.left,card?.right]
 return payments.some(x=>x?.op==='encPay'&&x.cost===q.cost&&x.effect===q.effect)
}
const doubled=boon=>doubles[boon]||boon+' '+boon
function canPay(g,api,effect){
 if(effect?.op!=='encPay')return true
 if(effect.cost==='discard')return api.active(g).hand.length>reservedCards(g)
 return api.payments(g,{cost:effect.cost}).length>0
}
export function heldActions(g,api,add,more,begin){
 const p=api.active(g)
 for(const id of p.held||[]){
   const {right,later,name,free}=events[id]
   if(!free&&(g.pending||g.main)||!canPay(g,api,right))continue
   if(right==='exhaustAssistant'&&!p.assistants.some(a=>!a.used))continue
   if(right==='treasureBoon'&&!p.won.some(w=>!w.used))continue
   if(right==='doubleBoon'&&!p.won.some(w=>!w.used&&canPay(g,api,doubled(api.guardian(w.id).boon))))continue
   add('encounter:'+id,(free?'Free':'Main')+' · '+name+' · '+later,()=>{
     p.held.splice(p.held.indexOf(id),1)
     if(!free)begin(g)
     if(g.pending)more({op:'resume',value:g.pending})
     g.pending=null
     more(right,{op:'encDiscard',id})
   },id,free)
 }
}
export function encounterNow(g,p,q,api,more){
 // Scouting can reveal a tile that is never placed on the island.
 if(q.op==='scoutPick')for(const tile of g.siteDecks[g.sites[q.i].level-1].slice(0,2))revealDeck(g,tile)
 if(q.op==='fromStack')revealDeck(g,q.tile)
 if(/^encounter[1-5]$/.test(q.op)){
   const n=Number(q.op.at(-1)),deck=g.encounters.decks[n]??=chapterDeck(g.seed,n)
   const id=deck.shift()
   if(id)more({op:'encounter',id,title:'Encounter '+n+' · '+events[id].name})
   else api.log(g,'Encounter '+n+' · deck empty')
   return true
 }
 switch(q.op){
 case 'encDiscard':g.encounters.discard.push(q.id);break
 case 'conclave':more(p.won.some(w=>!w.used)?'compass compass':'coin upgrade');break
 case 'fearTop':{
   const card=g.fear>0
   api.fear(g,p)
   if(card)p.deck.unshift(p.play.pop())
   break
 }
 case 'treasureGuard':
   if(!g.camps[4].guardian&&g.guardians.length)g.camps[4].guardian=g.guardians.shift()
   break
 case 'rubbing':p.rubbing=2;g.supply.tablet-=2;break
 case 'vehicle':{
   const ids=g.items.splice(0,3)
   g.exile.push(...ids)
   more({op:'vehiclePick',ids})
   break
 }
 case 'shadowOne':case 'shadowTwo':{
   const level=q.op==='shadowOne'?1:2,tile=g.siteDecks[level-1].shift()
   if(tile)more({op:'fromStack',tile},{op:'underTile',tile,level})
   break
 }
 case 'underTile':g.siteDecks[q.level-1].push(q.tile);break
 case 'bridgeLook':case 'floodLook':{
   const bridge=q.op==='bridgeLook',drawn=p.deck.splice(0,bridge?3:4)
   if(drawn.length)more({op:'encPick',drawn,bridge,left:bridge?1:2,
     title:bridge?'Keep one and reorder the rest':'Keep up to two and discard the rest'})
   else api.log(g,'Deck empty')
   break
 }
 default:return false
 }
 return true
}
export function encounterChoice(g,api,{more,option,cardOption,activate}){
 const p=api.active(g),q=g.pending
 switch(q.op){
 case 'encounter':{
   const card=events[q.id]
   option('Left · Now · '+card.now,()=>more(card.left,{op:'encDiscard',id:q.id}))
   option('Right · Keep · '+(card.free?'Free action':'Main action')+' · '+card.later,()=>{
     (p.held??=[]).push(q.id)
   })
   return true
 }
 case 'encPay':{
   if(q.cost==='discard'){
     if(p.hand.length>reservedCards(g))for(const c of p.hand)cardOption(c,'Discard ',()=>{
       p.play.push(api.take(p.hand,c.id));more(q.effect)
     })
   }else for(const payment of api.payments(g,{cost:q.cost})){
     const id=payment.ids[0],card=p.hand.find(c=>c.id===id)
     option('Pay '+api.describe(q.cost)+(payment.ids.length?' · '+payment.label:''),()=>{
       api.pay(g,payment);more(q.effect)
     },card?api.artId(p,card):p.won.some(w=>w.id===id)?id:q.cost)
   }
   return true
 }
 case 'mine':{
   function place(where,label,image){
     if(where===q.first)return
     option.at(where)(label,()=>{
       (p.mine??=[]).push(where)
       g.supply.coin--
       if(!q.first)more({op:'mine',first:where,title:'Abandoned Mine · choose a different site'})
     },image)
   }
   g.camps.forEach((c,i)=>place('camp:'+i,c.name))
   g.sites.forEach((s,i)=>place('site:'+i,'Site '+(i+1)+' · '+(s.tile?api.describe(api.sites[s.tile]):'Undiscovered'),s.tile||s.face))
   return true
 }
 case 'peekGuard':{
   const id=g.guardians[0]
   if(id)for(const [i,s] of [...g.camps,...g.sites].entries()){
     if(s.guardian||!(s.workers||occupants(s)).includes(g.active))continue
     // A just-discovered site still has its own guardian to reveal.
     if(!s.workers&&g.effects.some(e=>e.op==='siteEnd'&&e.discover&&e.i===i-5))continue
     option.at(i<5?'camp:'+i:'site:'+(i-5))('Place guardian · '+(s.name||'Site '+(i-4)),()=>{s.guardian=g.guardians.shift()},id)
   }
   return false
 }
 case 'opponentSite':case 'guardedSite':
   g.sites.forEach((s,i)=>{
     if(!s.tile||s.level!==1||!(q.op==='guardedSite'?s.guardian:occupants(s).some(seat=>seat!==g.active)))return
     option.at('site:'+i)('Site '+(i+1)+' · '+api.describe(api.sites[s.tile]),()=>activate(g,api,s),s.tile)
   })
   return false
 case 'doubleCamp':
   g.camps.forEach((c,camp)=>option.at('camp:'+camp)(c.name,()=>{
     activate(g,api,{camp});activate(g,api,{camp})
   }))
   return false
 case 'encPick':
   for(const c of q.drawn)cardOption(c,'Keep ',()=>{
     p.hand.push(api.take(q.drawn,c.id))
     if(!q.drawn.length)return
     if(q.bridge)more({op:'aidReturn',drawn:q.drawn})
     else if(q.left>1)more({op:'encPick',drawn:q.drawn,bridge:false,left:1})
     else p.play.push(...q.drawn)
   })
   return true
 case 'vehiclePick':
   for(const id of q.ids)if(g.exile.includes(id))option('Gain '+allCards[id].name,()=>{
     g.exile.splice(g.exile.indexOf(id),1);receiveItem(g,p,{id,type:'item'})
   },id)
   option('Gain a jewel',()=>api.change(g,'jewel'),'jewel')
   return true
 case 'convoy':case 'skullsHand':
   g.market.forEach((id,i)=>{
     if(!id)return
     if(q.op==='convoy')option('Exile '+allCards[id].name,()=>{
       exileCard(g,p,{id,type:allCards[id].type},api);g.market[i]=null;refill(g)
     },id)
     else if(allCards[id].type==='artefact')option('Take '+allCards[id].name,()=>{
       g.market[i]=null;p.hand.push({id,type:'artefact'})
     },id)
   })
   return false
 case 'exhaustAssistant':
   for(const a of p.assistants)if(!a.used)option('Exhaust for two tablets',()=>{
     a.used=true;more('tablet tablet')
   },a.id,a.gold)
   return true
 case 'doubleBoon':case 'treasureBoon':
   for(const w of p.won)if(!w.used){
     const boon=api.guardian(w.id).boon,dbl=q.op==='doubleBoon'
     const effect=dbl?doubled(boon):'exile compass'
     if(canPay(g,api,effect))option('Spend · '+boon+(dbl?' · double reward':''),()=>{
       w.used=true;more(effect)
     },w.id)
   }
   return true
 }
}
