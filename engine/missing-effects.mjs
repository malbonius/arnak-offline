import {occupants} from './paths.mjs'
import {hiddenFear} from './leaders.mjs'
import {tracks} from './temples.mjs'
import {assistantPower,assistantText} from './research.mjs'
import {allCards} from './catalogue.mjs'
import {offers} from './market.mjs'
import {transport} from './travel.mjs'

export const missingTitles={
 idolTile:'Take a 2-point tile from any stack',diary:'Diary · choose different benefits',wicker:'Wicker Cart · choose different benefits',
 radio:'Copy a gold assistant, then move it to the bottom',saddle:'Saddle · choose one effect',
 weapon:'Improvised Weapon · choose one effect',calming:'Calming Extract · choose one effect',
 walking:'Walking Stick · dig at camp',neighbour:'Activate a neighbouring camp?',confused:'Confused Compass · choose a camp',
 cursed:'Take a Fear from play into your hand?',gift:'Discard one card to gain an item into your hand',
 owl:'Owl Idol · choose one effect',gong:'Refresh up to three different guardian boons',
 branch:'Spend an unused boon for the guardian’s cost',magnetic:'Exchange coins for compasses',
 hatchling:'Take two compasses or activate a guarded level I site',
 darkPick:'Dark Statuette · keep up to two cards',calendar:'Pass to start the next round with an extra card?',
 upgradeShip:'Upgrade a resource or travel by ship',tabletCar:'Gain a tablet or travel by car'
}
export const isFear=c=>c.type==='fear'||c.id===hiddenFear
export function siteText(p,text){
 return p.helmet?text.split(' ').filter(x=>x!=='fear').join(' '):text
}
export function missingNow(g,p,q,api,more){
 switch(q.op){
 case 'afterIdol':api.reward(g,q.i,true);break
 case 'car':case 'ship':case 'plane':p.travelPool.push(q.op);break
 case 'notes':api.change(g,'tablet',Math.min(3,p.won.length+g.sites.filter(s=>s.guardian&&occupants(s).includes(g.active)).length+g.camps.filter(c=>c.guardian&&c.workers.includes(g.active)).length));break
 case 'spectacles':case 'helmet':case 'origin':p[q.op]=true;break
 case 'dinghy':case 'motorcycle':{
   const icon=q.op==='dinghy'?'ship':'car'
   if(g.sites.some((s,i)=>occupants(s).includes(g.active)&&tracks[g.board].travel[i].split(' ').includes(icon)))api.change(g,'compass')
   break
 }
 case 'loupe':case 'feather':{
   const glass=q.op==='loupe',key=glass?'glassJewels':'bookTablets',resource=glass?'jewel':'tablet'
   g.supply[resource]--
   p[key]=(p[key]||0)+1
   break
 }
 case 'collectMarker':
   p[q.key]+=q.amount
   api.log(g,'Research · collected '+q.amount+' × '+q.key)
   break
 case 'blessing':more(p.won.some(w=>!w.used)?'jewel':'arrowhead restoreBoon');break
 case 'dusk':more(p.hand.length?'jewel':'draw draw');break
 case 'statuette':{
   const drawn=p.deck.filter(c=>!isFear(c))
   p.deck=p.deck.filter(isFear)
   if(drawn.length)more({op:'darkPick',drawn,left:2})
   else api.log(g,'No cards to keep')
   break
 }
 case 'egg':api.log(g,'Peculiar Egg · no immediate effect');break
 case 'radioReturn':{
   const stack=g.assistants.find(s=>s[0]===q.id)
   if(stack)stack.push(stack.shift())
   break
 }
 default:return false
 }
 return true
}
export function missingChoice(g,api,{option,cardOption,more,activate}){
 const p=api.active(g),q=g.pending,op=q.op
 function exileSource(id,effect,label){
   const source=q.source||id
   if(p.play.some(c=>c.id===source))option('Exile '+allCards[source].name+' · '+label,()=>{
     api.take(p.play,source);g.exile.push(source);more(effect)
   },source)
 }
 switch(op){
 case 'idolTile':
   g.temple.forEach((s,i)=>{
     if(s.points===2&&s.count)option.at('stack:'+i)('Stack '+(i+1)+' · '+s.count+' left · take 2 VP',()=>{
       s.count--;p.templeTiles.push(2)
     },'me-idol-1')
   })
   return true
 case 'diary':case 'wicker':{
   const diary=op==='diary'
   const left=q.left??(diary?[1,3,5].filter(n=>p.book>=n).length:Math.min(4,p.won.length))
   const used=q.used||[]
   const choices=diary?{draw:'Draw one card',exile:'Exile a card',compass:'Gain a compass'}:
     {restoreBoon:'Refresh a guardian boon',exile:'Exile a card',coin:'Gain a coin',compass:'Gain a compass'}
   for(const [effect,label] of Object.entries(choices)){
     if(!left||used.includes(effect)||effect==='draw'&&!p.deck.length)continue
     option(label+' · '+left+' left',()=>{
       more(effect,...(left>1?[{op,left:left-1,used:[...used,effect]}]:[]))
     },['coin','compass'].includes(effect)?effect:null)
   }
   return true
 }
 case 'radio':
   for(const [id] of g.assistants)if(id)option('Gold · '+assistantText(id,true),()=>{
     more(assistantPower(id,true),{op:'radioReturn',id})
   },id,true)
   break
 case 'saddle':
   option('Refresh a guardian boon and exile a card',()=>more('restoreBoon exile'))
   for(const w of p.won)if(!w.used)option('Spend '+api.guardian(w.id).boon+' boon for 3 compasses',()=>{
     w.used=true;api.change(g,'compass',3)
   },w.id)
   return true
 case 'weapon':
   option('Exile up to two cards',()=>more('exile exile'))
   exileSource('me-item-7','arrowhead','gain an arrowhead')
   return true
 case 'calming':
   option('Refresh an assistant and exile a card',()=>more('refresh exile'))
   exileSource('me-item-14','club','overcome a guardian')
   return true
 case 'neighbour':
   for(const camp of [q.camp-1,q.camp+1])if(g.camps[camp])option.at('camp:'+camp)(g.camps[camp].name,()=>activate(g,api,{camp}))
   break
 case 'cursed':
   for(const c of p.play)if(isFear(c))cardOption(c,'Return to hand · ',()=>p.hand.push(api.take(p.play,c.id)))
   break
 case 'gift':
   if(offers(g,{type:'item',gain:true}).length)for(const c of p.hand)cardOption(c,'Discard ',()=>{
     p.play.push(api.take(p.hand,c.id));more('airdrop')
   })
   return true
 case 'owl':{
   const n=p.slots.filter(Boolean).length
   option('Gain 3 tablets',()=>api.change(g,'tablet',3),'tablet')
   if(n)option('Upgrade a resource per filled slot · '+n,()=>more(...Array(n).fill('upgrade')))
   return true
 }
 case 'gong':{
   const used=q.used||[]
   for(const w of p.won)if(w.used&&!used.includes(w.id))option('Refresh · '+api.guardian(w.id).boon+' · '+(3-used.length)+' left',()=>{
     w.used=false
     if(used.length<2)more({op,used:[...used,w.id]})
   },w.id)
   break
 }
 case 'branch':
   for(const w of p.won)if(!w.used){
     const effect=api.guardian(w.id).cost.split(' ').map(k=>transport.includes(k)?'compass':k==='discard'?'draw':k).join(' ')
     option('Spend boon · gain '+api.describe(effect),()=>{w.used=true;more(effect)},w.id)
   }
   break
 case 'magnetic':
   for(let n=1;n<=Math.min(3,p.coin);n++)option('Trade '+n+' × coin for '+n+' × compass',()=>{
     api.change(g,'coin',-n);api.change(g,'compass',n)
   },'compass')
   break
 case 'hatchling':
   option('Gain 2 compasses',()=>api.change(g,'compass',2),'compass')
   g.sites.forEach((s,i)=>{
     if(s.level===1&&s.guardian&&s.tile)option.at('site:'+i)('Site '+(i+1)+' · '+api.describe(api.sites[s.tile]),()=>activate(g,api,s),s.tile)
   })
   return true
 case 'darkPick':
   for(const c of q.drawn)cardOption(c,'Keep · ',()=>{
     p.hand.push(api.take(q.drawn,c.id))
     if(q.left>1&&q.drawn.length)more({op,drawn:q.drawn,left:q.left-1})
     else p.play.push(...q.drawn)
   })
   option('Put all remaining cards into play',()=>p.play.push(...q.drawn))
   return true
 case 'calendar':
   if(g.round<5)option('Pass this round · draw up to six next round',()=>{p.calendar=true;g.forcePass=true})
   break
 case 'upgradeShip':case 'tabletCar':{
   const ship=op==='upgradeShip'
   if(!ship||p.tablet||p.arrowhead)option(ship?'Upgrade a resource':'Gain a tablet',()=>more(ship?'upgrade':'tablet'))
   option(ship?'Travel this turn · 1 ship':'Travel this turn · 1 car',()=>more(ship?'ship':'car'))
   return true
 }
 default:throw Error('Unknown effect '+op)
 }
 return false
}
