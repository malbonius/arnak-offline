import {allCards as cards} from './catalogue.mjs'
import {acquire} from './market.mjs'
import {leaderCards,moveFigure,placed,exileCard} from './leaders.mjs'
import {isFear} from './missing-effects.mjs'
import {assistantPower,assistantText} from './research.mjs'
import {darkArrival} from './spider.mjs'
import {marked,occupants} from './paths.mjs'
import {rusty} from './mechanic.mjs'
import {playerLabel} from './setup.mjs'
import {handVariants} from './missing-cards.mjs'

export const shipmentTitles={
 crossbow:'Crossbow · choose one benefit per guardian',recoverFear:'Return a Fear card to your hand?',
 wreck:'Crashed plane · choose a reward',ladder:'Rope Ladder · activate a site one row higher',
 stew:'Stew Pot · copy a gold assistant',thermometer:'Thermometer · choose a benefit',
 alabaster:'Research for up to two tablets less',turquoise:'Research for one arrowhead less',
 flute:'Charmer’s Flute · refresh or activate a site',mirror:'Mirror Stone · activate an occupied site',
 maw:'Guardian’s Maw · spend an unused boon for two arrowheads',mantle:'Pathfinder’s Mantle · move an archaeologist',
 pedestalRuby:'Ruby Pedestal · remove a slotted idol from the game',waystones:'Waystones · select a level I site',
 wayPair:'Swap with a different level I site',wayUse:'Activate one of the swapped sites',
 rat:'Rat · return an archaeologist from camp',sax:'Saxophone · copy up to three different silver effects',
 alicorn:'Alicorn · pay a coin to overcome a guardian without its boon',
 runes:'Soothsayer’s Runes · choose an opponent',handRunes:'Soothsayer’s Runes · choose an opponent',
 runePick:'Choose a card for the top of their deck',runeCopy:'Copy the effect or just return the card to the top?',
 runeStarter:'Choose a usable starter effect',runeInterview:'Move a supply assistant to the bottom?'
}
const countFear=p=>p.fearTiles+p.play.filter(isFear).length
export function shipmentNow(g,p,q,api,more){
 switch(q.op){
 case 'seasons':more(['coin exile','compass exile','compass tablet','draw tablet','draw restoreBoon'][g.round-1]);break
 case 'casting':p.casting=(p.casting||0)+1;break
 case 'wing':p.wing=true;break
 case 'extraAction':
   // Do not refill the row or expire travel until this turn actually ends.
   g.main=false;g.additional=true
   api.log(g,'Additional main action · keep unused travel')
   break
 case 'mournCoin':case 'mournUpgrade':case 'mournTablet':{
   const card=g.fear>0
   api.fear(g,p)
   if(card)p.hand.push(p.play.pop())
   const n=Math.min(3,countFear(p)+p.hand.filter(isFear).length)
   more(...Array(n).fill(q.op.slice(5).toLowerCase()))
   break
 }
 case 'untainted':if(!countFear(p))more('jewel');break
 case 'feathers':p.bookArrows=(p.bookArrows||0)+1;g.supply.arrowhead--;break
 case 'runeTop':{
   const owner=g.players[q.seat]
   owner.deck.unshift(api.take(owner.deck,q.id))
   break
 }
 case 'runeScouting':p.scouting=true;break
 case 'runeBlindsight':p.blindsight=true;break
 case 'runeTracking':p.tracking=true;break
 default:return false
 }
 return true
}

function starterEffects(p,c){
 const name=leaderCards[c.id]?.name
 if(c.type==='exploration')return ['compass']
 if(c.type==='funding')return ['coin']
 switch(name){
 case 'Exploration':case 'Investigation':case 'Hike':case 'Falconry':case 'Arnakology':return ['compass']
 case 'Reporting':case 'Funding':case 'Cartography':case 'Linguistics':return ['coin']
 case 'Interview':return ['coin runeInterview']
 case 'Scouting':case 'Tracking':case 'Blindsight':return ['compass rune'+name]
 case 'Divine Guidance':return ['compass','exile']
 case 'Meditation':return ['coin','exile']
 case 'Worldly Goods':return ['coin','draw']
 case 'Resourcefulness':{
   const n=p.play.filter(x=>x.type==='item').length
   return ['coin',...(n?['compass']:[]),...(n>=3?['restoreBoon']:[])]
 }
 case 'Research Notes':return ['compass',...(p.coin>=2?['buyJewel']:[])]
 case 'Connections':return ['coin connections']
 case 'Preservation':return ['compass','upgrade']
 case 'Piloting':return ['compass',...(p.coin?['buyPlanes']:[])]
 case 'Transmission':return ['coin','compass','tablet'].slice(0,placed(p))
 case 'Animal Bond':return p.won.length?['coin','exile']:['coin']
 default:return []
 }
}
const runes='pr-artefact-1'
function runeChoice(g,p,q,api,option,more){
 if(q.op==='runes'||q.op==='handRunes'){
   g.players.forEach((owner,seat)=>{
     if(owner!==p&&owner.deck.length)option('Inspect '+playerLabel(owner)+' · '+owner.deck.length+' in deck',()=>more({op:'runePick',seat,hand:q.op==='handRunes'}))
   })
   return false
 }
 const owner=g.players[q.seat]
 if(q.op==='runePick'){
   for(const c of owner.deck)option(api.cardName(c).split(' · ')[0],()=>more({...q,op:'runeCopy',title:shipmentTitles.runeCopy,id:c.id}),api.artId(owner,c))
   return true
 }
 const c=owner.deck.find(c=>c.id===q.id),d=cards[q.id]
 const top={op:'runeTop',seat:q.seat,id:c.id}
 const face=api.artId(owner,c),name=api.cardName(c).split(' · ')[0]
 if(d){
   const use=(text,effect,exile=false)=>{
     if(exile&&!p.play.some(card=>card.id===runes))return
     option(text+(exile?' · exile the Runes':''),()=>{
       if(exile)exileCard(g,p,api.take(p.play,runes),api)
       more(top)
       if(['calming','weapon','thermometer'].includes(effect))more({op:effect,source:runes})
       else if(c.id==='el-item-7')more('compass',{op:'parachute',source:runes})
       else if(effect==='toolbox')more({op:effect,source:runes})
       else if(effect==='cape')more(p.play.some(card=>card.id!==runes)?'coin coin coin':'draw draw')
       else more(effect)
     },face)
   }
   use('Copy '+d.name,d.effect,['exile','freeExile'].includes(d.mode))
   if(['watch','chronometer'].includes(d.mode)){
     const reward=d.mode==='watch'?'coin coin coin':'compass compass compass'
     option('Pass for this round · '+api.describe(reward),()=>{g.forcePass=true;more(reward,top)},face)
   }
   if(c.id==='ss-item-10')use('Buy an artefact for two less','detector')
   if(q.hand&&handVariants[c.id])use(handVariants[c.id][0],handVariants[c.id][1],true)
   if(q.hand&&['el-artefact-11','el-artefact-12'].includes(c.id))use('Use the exile effect',c.id.endsWith('11')?'jewel':'compass arrowhead',true)
 }else for(const effect of starterEffects(p,c)){
   const labels={buyPlanes:'Pay one coin for two planes',buyJewel:'Pay two coins for a jewel',
     'coin runeInterview':'Coin and rotate a supply assistant','compass runeTracking':'Compass and Tracking',
     'compass runeScouting':'Compass and Scouting','compass runeBlindsight':'Compass and Blindsight'}
   option('Copy '+name+' · '+(labels[effect]||api.describe(effect)),()=>{
     more(top)
     if(effect==='buyJewel'||effect==='buyPlanes'){
       api.change(g,'coin',effect==='buyJewel'?-2:-1)
       more(effect==='buyJewel'?'jewel':'plane plane')
     }else more(effect)
   },face)
 }
 option('Put '+name+' on top without copying',()=>more(top),face)
 option('Choose another card',()=>more({op:'runePick',seat:q.seat,hand:q.hand}))
 return true
}
export function shipmentChoice(g,p,q,api,{option,cardOption,more,guarded,workers,activate}){
 const at=(i,fn)=>option.at('site:'+i)('Site '+(i+1)+' · '+api.describe(api.sites[g.sites[i].tile]),fn,g.sites[i].tile)
 switch(q.op){
 case 'tribute':{
   const total=p.compass+(p.suitcase?.compass||0)
   for(let coins=Math.max(0,q.cost-total);coins<=Math.min(q.cost,p.coin);coins++){
     const rest=q.cost-coins,packed=Math.min(rest,p.suitcase?.compass||0)
     const text=['coin','compass'].flatMap((key,i)=>Array(i?rest:coins).fill(key))
     option('Pay '+api.describe(text.join(' '))+(packed?' · '+packed+' from suitcase':''),()=>acquire(g,{...q,coins},q.destination,api),q.id)
   }
   return true
 }
 case 'wreck':
   option('Gain 1 coin and 2 compasses',()=>more('coin compass compass'))
   if(g.market.some(id=>cards[id]?.type==='item'))option('Gain an item',()=>more('convoyItem'))
   return true
 case 'crossbow':{
   const n=q.left??Math.min(3,p.won.length+guarded(g).filter(t=>t.mine).length)
   if(n)for(const effect of ['compass','exile'])option((effect==='exile'?'Exile one card':'Gain a compass')+' · '+n+' left',()=>{
     more(effect,...(n>1?[{op:'crossbow',left:n-1}]:[]))
   })
   return true
 }
 case 'thermometer':{
   const n=p.play.filter(c=>c.id!==(q.source||'ss-item-19')).length+p.fearTiles
   option('Draw one card',()=>more('draw'))
   if(n>=3)option('Gain 1 compass and upgrade',()=>more('compass upgrade'))
   if(n>=8)option('Gain 2 compasses and upgrade',()=>more('compass compass upgrade'))
   return true
 }
 case 'recoverFear':
   for(const c of p.play)if(isFear(c))cardOption(c,'Return to hand · ',()=>p.hand.push(api.take(p.play,c.id)))
   return false
 case 'maw':
   for(const w of p.won)if(!w.used)option('Spend boon · gain 2 arrowheads',()=>{w.used=true;more('arrowhead arrowhead')},w.id)
   return false
 case 'pedestalRuby':
   p.slots.forEach((v,i)=>{if(v)option('Remove idol from slot '+(i+1)+' · gain a jewel',()=>{
     p.slots[i]=null;p.sacrificed=(p.sacrificed||0)+1;more('jewel')
   },'idolTokenBack')})
   return false
 case 'rat':
   for(const w of workers(g))if(w.camp!==undefined)option.at('camp:'+w.camp)('Return from '+w.label,()=>{
     moveFigure(p,w.where);w.remove();p.archaeologists++
   })
   return false
 case 'stew':
   for(const owner of g.players)for(const a of owner.assistants){
     if(a.id===rusty&&!p.machine)continue
     option(playerLabel(owner)+' · '+assistantText(a.id,true),()=>more(assistantPower(a.id,true)),a.id,true)
   }
   return false
 case 'sax':{
   const used=q.used||[]
   for(const [id] of g.assistants)if(id&&!used.includes(id)){
     option('Silver · '+assistantText(id,false)+' · '+(3-used.length)+' left',()=>{
       more(assistantPower(id,false),...(used.length<2?[{op:'sax',used:[...used,id]}]:[]))
     },id)
   }
   return false
 }
 case 'alicorn':
   if(p.coin)for(const {s,mine,name} of guarded(g,true))if(mine){
     const where=s===g.lizard?'templeGuard:4':s.workers?'camp:'+g.camps.indexOf(s):'site:'+g.sites.indexOf(s)
     option.at(where)('Pay 1 coin · overcome at '+name+' · lose boon',()=>{
       api.change(g,'coin',-1)
       p.won.push({id:s.guardian,used:true});s.guardian=null
       if(p.casting)api.change(g,'tablet',p.casting)
     },s.guardian)
   }
   return false
 case 'flute':case 'mirror':case 'ladder':case 'mantle':{
   const mine=workers(g)
   if(q.op==='flute'&&p.assistants.some(a=>a.used))option('Refresh an assistant',()=>more('refresh'))
   if(q.op==='mirror')g.camps.forEach((c,i)=>{
     if(c.workers.some(w=>w!==null))option.at('camp:'+i)(c.name,()=>activate(g,api,{camp:i}))
   })
   g.sites.forEach((s,i)=>{
     if(!s.tile)return
     if(q.op==='flute'&&s.level===1&&occupants(s).some(seat=>seat!==g.active))at(i,()=>activate(g,api,s))
     if(q.op==='mirror'&&s.level===1&&s.worker!==null)at(i,()=>activate(g,api,s))
     if(q.op==='ladder'&&mine.some(w=>(w.camp!==undefined?-1:Math.floor(+w.where.split(':')[1]/4))===Math.floor(i/4)-1)){
       at(i,()=>{if(s.level===2)more('fear fear');activate(g,api,s)})
     }
     if(q.op==='mantle'&&s.worker===null&&!marked(p,'site',i)){
       for(const w of mine)option.at('site:'+i)(w.label+' → Site '+(i+1)+' · '+api.describe(api.sites[s.tile]),()=>{
         moveFigure(p,w.where,'site:'+i);w.remove();s.worker=g.active
         more(...darkArrival(g,'site',i));activate(g,api,s)
       },s.tile)
     }
   })
   return false
 }
 case 'waystones':case 'wayPair':
   g.sites.forEach((s,i)=>{
     if(s.tile&&s.level===1&&i!==q.i)at(i,()=>{
       if(q.op==='waystones')more({op:'wayPair',i})
       else{
         const a=g.sites[q.i]
         ;[a.tile,s.tile]=[s.tile,a.tile]
         more({op:'wayUse',i,j:q.i})
       }
     })
   })
   return false
 case 'wayUse':
   for(const i of [q.i,q.j])at(i,()=>activate(g,api,g.sites[i]))
   return true
 case 'runeInterview':
   for(const stack of g.assistants)if(stack.length>1)option('Move '+assistantText(stack[0],false)+' to the bottom',()=>stack.push(stack.shift()),stack[0])
   return false
 case 'handRunes':case 'runes':case 'runePick':case 'runeCopy':return runeChoice(g,p,q,api,option,more)
 }
}
