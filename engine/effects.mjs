import {shipmentNow,shipmentChoice,shipmentTitles} from './shipment-effects.mjs'
import {owlCamps,owlTravel} from './owl.mjs'
import {gainDark,darkArrival,darkLeft,campTravel} from './spider.mjs'
import {reservedCards} from './payments.mjs'
import {tpChoice} from './twisted.mjs'
import {pedestals,pedestalIndices} from './tree.mjs'
import {gearChoices,turnWheel,rusty,ordinaryTeam} from './mechanic.mjs'
import {pressActions,pressChoice} from './journalist.mjs'
import {encounterTitles,encounterNow,encounterChoice,heldActions,collectMine,revealDeck} from './encounters.mjs'
import {occupants,removeWorker} from './paths.mjs'
import {availableSnacks,marked,leave,snackCost,snackArt,snackLabel,ritualChoices,exileTile} from './paths.mjs'
import {placed,deploy,moveFigure,starterActions,eagleActions,exileCard} from './leaders.mjs'
import {standardOptions} from './game-options.mjs'
import {discountedRoutes} from './travel.mjs'
import {allCards as catalogue,freeItem} from './catalogue.mjs'
import {missingNow,missingTitles,siteText} from './missing-effects.mjs'
import {handVariants} from './missing-cards.mjs'
import {idolIndex,idolArt,idolEffects} from './setup.mjs'
import {extraTitles,immediate,extraChoice} from './expedition.mjs'
import {acquire,offers,receiveItem,payArtefact} from './market.mjs'
import {researchChoices,assistantPower,assistantText,bonusEffect,rewardName} from './research.mjs'
const trips={survey:['',2],leather:['car',0],walking:['boot',0],confused:['boot boot',0],canopy:['plane plane',0],goat:['boot',0],aeroplane:['plane',2],balloon:['plane',3],boots:['boot boot',0],turtle:['ship',0],ostrich:['car',0]}
const shopping={
 detector:{type:'artefact',discount:2},crate:{type:'item',discount:2},sunstone:{type:'artefact',discount:2,destination:'sunstone'},
 pressItem:{type:'item',discount:1},pressArtefact:{type:'artefact',discount:1},
 caveBuy:{type:'item',discount:1,destination:'hand'},convoyItem:{type:'item',gain:true},
 templeBuy:{type:'artefact',discount:2},
 gear:{type:'item',discount:2},
 rod:{type:'item',discount:3,peek:true},precision:{type:'artefact',discount:3,peek:true},
 whip:{type:'artefact',discount:4},airdrop:{type:'item',gain:true,destination:'hand'},
 monkey:{type:'item',gain:true,destination:'top'},discount:{discount:1},discount2:{discount:2},
 throneBuy:{type:'artefact',discount:3},ritualBuy:{type:'artefact',discount:3},freeArtefact:{type:'artefact',gain:true}
}
const titles={...shipmentTitles,...encounterTitles,
 machineIdol:'Use a face-up idol',interview:'Interview · move a supply assistant to the bottom?',feature:'Investigation · write a feature article?',pressIdol:'Use a face-up idol',...extraTitles,...missingTitles,
 ritual:'Choose a ritual',scoutPick:'Scouting · choose a site',snackHike:'Hike · choose a snack',
 snackMap:'Cartography · choose a snack',copyIdol:'Activate a face-up idol',trackPick:'Tracking · put the other guardian at the bottom',
 coinOrCompass:'Choose a coin or compass',volcano:'Activate a site before the eruption',
 monkeyBonus:'Choose one research bonus',fixedArtefact:'Use the temple artefact?',rotate:'Use a silver assistant from the supply',
 train:'Recruit or upgrade an assistant',refreshPair:'Refresh two different assistants',
 first:'Use the new artefact?',draw:'Draw a card',bottom:'Draw from the bottom',exile:'Exile a card',upgrade:'Upgrade a resource',
 staff:'Relocate to camp or level I',sandals:'Relocate to camp',return:'Return an archaeologist',crown:'Move a guardian',
 starSecond:'Activate a different camp',stars:'Activate two different camps',tent:'Activate an occupied site',dog:'Choose an empty camp',
 lantern:'Activate a camp',binoculars:'Activate a discovered level I site',trap:'Overcome an unoccupied or friendly guardian',
 club:'Overcome a guardian',revolver:'Spend a compass to overcome',shell:'Send a worker to camp for free',
 twice:'Activate this camp again?',knife:'Choose two different benefits',key:'Return a slotted idol',
 sundial:'Choose a reward',obsidian:'Draw from the bottom',crystal:'Draw from the top',keepOne:'Choose one to keep',
 putBack:'Return one to the top?',salvage:'Recover an exiled item',stone:'Reveal a level I tile',skull:'Reveal a level II tile',
 journal:'Move the notebook for free',blade:'Research with a discount',idolResearch:'Research with a discount',
 rescue:'Rescue one assistant',tales:'Choose a research bonus',
 order:'Choose the reward order',recruit:'Recruit a silver assistant',promote:'Upgrade an assistant',templeBonus:'Choose a temple bonus',
 refresh:'Refresh an assistant',horn:'Exchange an assistant',coconut:'Copy a silver effect',wine:'Copy a gold effect',
 hook:'Discard to draw and exile',rope:'Discard to draw twice',parrot:'Discard for a jewel',drum:'Discard to refresh two assistants',
 trowel:'Trade for a jewel',pickaxe:'Trade for a tablet and arrowhead',drawDiscard:'Draw, then discard',mustDiscard:'Discard one card',
 treeCopy:'Use a face-up idol',treeIdol:'Choose a hidden idol',treeOffer:'Offer an unused idol?',
 hiddenSite:'Choose a hidden level I site',fromStack:'Activate the revealed tile',drawPile:'Choose an item or two compasses',campTrade:'Discard for a jewel',campCoin:'Pay a coin for a jewel?'
}
const push=(g,...ops)=>g.effects.unshift(...ops.flatMap(x=>typeof x==='string'?x.split(' ').map(op=>({op})):x))
const put=(g,text)=>push(g,text)
export function migrate(g){
 g.effects??=[]
 // Older card research could leave a compound reward waiting as one operation.
 if(g.pending?.op==='compass compass compass'){
   g.pending=null
   g.players[g.active].compass+=3
   g.supply.compass-=3
 }
 if(g.version<6)g.effects=g.effects.flatMap(q=>q.op==='compass compass compass'?Array.from({length:3},()=>({op:'compass'})):q)
 g.version=8
 g.board??='bird'
 g.options??=standardOptions(g.board,g.players.length)
 g.rescue??=[]
 for(const p of g.players){
   p.board=g.board
   p.assistants??=[]
   p.templeTiles??=[]
   p.travelPool??=[]
 }
 return g
}
export function runEffects(g,api){
 const p=api.active(g)
 while(!g.pending&&g.effects.length){
   const q=g.effects.shift(),op=q.op
   if(shipmentNow(g,p,q,api,(...ops)=>push(g,...ops)))continue
   if(g.encounters&&encounterNow(g,p,q,api,(...ops)=>push(g,...ops))||missingNow(g,p,q,api,(...ops)=>push(g,...ops))||immediate(g,p,q,api,(...ops)=>push(g,...ops)))continue
   if(op==='dark')gainDark(g,p,api)
   else if(op==='afterDark')api.complete(g,q.i,q.discover,true)
   else if(op==='returnHidden')g.siteDecks[0].push(q.tile)
   else if(op==='goldGear'||op==='silverGear')turnWheel(g,p,op)
   else if(op in g.supply)api.change(g,op)
   else if(op==='fear')api.fear(g,p)
   else if(op==='resume')g.pending=q.value
   else if(op==='flight')p.flight=true
   else if(op==='mask')p.mask=true
   else if(op==='brush')api.change(g,'compass',Math.min(3,p.idols+p.slots.filter(Boolean).length))
   else if(op==='theodolite')api.change(g,'compass',placed(p))
   else if(op==='bow')api.change(g,'compass',Math.min(3,p.won.length+g.camps.filter(c=>c.guardian&&c.workers.includes(g.active)).length+g.sites.filter(s=>s.guardian&&occupants(s).includes(g.active)).length))
   else if(op==='hammer'){
     const i=g.market.findLastIndex(id=>catalogue[id]?.type==='item')
     if(i>=0){g.exile.push(g.market[i]);g.market[i]=null}
   }else if(op==='draw'&&!p.deck.length||op==='bottom'&&!p.deck.length)api.log(g,'Deck empty')
   else if(op==='refresh'&&!p.assistants.some(a=>a.used))api.log(g,'No exhausted assistant')
   else {
     const title=q.title||(shopping[op]?'Choose a card':titles[op]||(trips[op]?'Dig or discover with a discount':null)||'Choose an assistant effect')
     g.pending={...q,kind:'effect',title}
   }
 }
}
function begin(g){
 g.main=true
 g.lastMain=g.log.length-1
 g.lastSite=null
}
export function interrupt(g,effect){
 if(g.pending)push(g,{op:'resume',value:g.pending})
 g.pending=null
 put(g,effect)
}
export function cardActions(g,api,add){
 const p=api.active(g),main=!g.main&&!g.pending
 if(main)researchChoices(g,'standard',api,(label,run,id,image,trip)=>{
   add(id,label,()=>{begin(g);run()},null,false,false,trip)
 },(...ops)=>push(g,...ops))
 if(main)for(const o of offers(g))if(o.afford){
   add('buy:'+o.id,'Buy '+o.label,()=>{begin(g);acquire(g,o,null,api)},o.id)
 }
 if(g.pending?.kind==='effect'&&['encPick','encPay','doubleBoon','exhaustAssistant','treasureBoon','darkPick','keepOne','putBack','aidPick','aidReturn','netTop'].includes(g.pending.op))return
 if(p.held?.length)heldActions(g,api,add,(...ops)=>push(g,...ops),begin)
 if(p.role){
   starterActions(g,p,api,add,interrupt,begin)
   if(p.press)pressActions(g,p,api,add,interrupt,begin,()=>guarded(g,true).some(t=>t.mine))
   eagleActions(g,p,api,add,begin,activate)
   if(main&&p.role==='Captain'&&!p.specialist&&p.archaeologists){
     for(const [id] of g.assistants)if(id){
       add('specialist:'+id,'Call on a specialist · '+assistantText(id,false),()=>{
         begin(g);deploy(p,'specialist');p.specialist=true
         put(g,assistantPower(id,false))
       },id)
     }
   }
 }
 for(const c of p.hand){
   const d=catalogue[c.id]
   if(!d)continue
   const free=freeItem(d)
   if(!free&&!main||d.type==='artefact'&&!p.tablet&&!p.rubbing&&!p.suitcase?.tablet)continue
   if(d.effect==='gift'&&(p.hand.length<2||!offers(g,{type:'item'}).length))continue
   const exile=['exile','freeExile'].includes(d.mode)
   const use=(effect,pass=false,remove=exile)=>{
     if(!free||pass)begin(g)
     if(d.type==='artefact')payArtefact(g,p,'tablet',1,api)
     api.take(p.hand,c.id)
     if(remove)g.exile.push(c.id)
     else p.play.push(c)
     if(pass)g.forcePass=true
     interrupt(g,effect==='runes'?'handRunes':effect)
   }
   const label=exile?(free?'Free · exile to use ':'Exile to use '):d.type==='artefact'?(p.rubbing?'Pay 1 Rushing Water tablet · ':p.suitcase?.tablet?'Pay 1 suitcase tablet · ':'Pay 1 tablet · '):free?'Free · ':'Play '
   add('use:'+c.id,label+d.name+(free?' · '+api.describe(d.effect):''),()=>use(d.effect),c.id,free)
   if(main&&handVariants[c.id]){
     const [text,effect]=handVariants[c.id]
     add('variant:'+c.id,'Pay 1 '+(p.rubbing?'Rushing Water ':p.suitcase?.tablet?'suitcase ':'')+'tablet and exile '+d.name+' to '+text,()=>use(effect,false,true),c.id)
   }
   if(main&&['el-artefact-11','el-artefact-12'].includes(c.id)){
     const benefit=c.id==='el-artefact-11'?'jewel':'compass arrowhead'
     add('candle:'+c.id,'Pay 1 '+(p.rubbing?'Rushing Water ':p.suitcase?.tablet?'suitcase ':'')+'tablet and exile '+d.name+' for '+api.describe(benefit),()=>{
       begin(g);payArtefact(g,p,'tablet',1,api);api.take(p.hand,c.id);g.exile.push(c.id);put(g,benefit)
     },c.id)
   }
   if(main&&c.id==='ss-item-10')add('variant:'+c.id,'Metal Detector · buy an artefact for 2 less',()=>{
     begin(g);p.play.push(api.take(p.hand,c.id));put(g,'detector')
   },c.id)
   if(main&&['chronometer','watch'].includes(d.mode)){
     const key=d.mode==='watch'?'coin':'compass'
     add('passCard:'+c.id,d.name+' · Pass for '+api.describe([key,key,key].join(' ')),()=>use([key,key,key].join(' '),true),c.id)
   }
 }
 p.assistants.forEach(a=>{
   const free=a.id!=='assistant9'
   if(!a.used&&(free||main)){
     const power=assistantPower(a.id,a.gold)
     if(!free&&!offers(g,shopping[power]).some(o=>o.afford))return
     if((power==='draw'||power==='bottom'||power==='drawDiscard')&&!p.deck.length)return
     if((power==='coinTrade'||power==='coinChoice')&&!p.coin)return
     if(['bootTrade','bootJewel','scholar'].includes(power)&&!api.payments(g,{cost:'boot'}).length)return
     if(power==='upgrade'&&!p.tablet&&!p.arrowhead)return
     if(power==='exile'&&p.hand.length<=reservedCards(g)&&!p.play.length&&!p.fearTiles)return
     add('assist:'+a.id,(a.id===rusty?'Rusty · ':'')+(a.gold?'Gold':'Silver')+' assistant · '+assistantText(a.id,a.gold),()=>{
       if(!free)begin(g)
       a.used=true
       interrupt(g,power)
     },a.id,free,a.gold)
   }
 })
}
function guarded(g,includeTemple=false){
 const temple=includeTemple&&g.lizard?.revealed&&g.lizard.guardian
 return [
   ...(temple?[{s:g.lizard,name:'Lizard Temple',mine:g.players[g.active].glass===4||g.players[g.active].book===4,
     other:g.players.some((p,i)=>i!==g.active&&(p.glass===4||p.book===4))}]:[]),
   ...g.sites.map((s,i)=>({s,name:'site '+(i+1),mine:occupants(s).includes(g.active),other:occupants(s).some(seat=>seat!==g.active)})),
   ...g.camps.map(s=>({s,name:s.name,mine:s.workers.includes(g.active),other:s.workers.some(w=>w!==null&&w!==g.active)}))
 ].filter(x=>x.s.guardian)
}
function workers(g){
 const out=[]
 g.camps.forEach((c,i)=>c.workers.forEach((worker,j)=>{
   if(worker===g.active)out.push({where:'camp:'+i+':'+j,camp:i,label:c.name+' · '+(j+1),remove:()=>{c.workers[j]=null}})
 }))
 g.sites.forEach((s,i)=>{
   if(occupants(s).includes(g.active))out.push({where:'site:'+i,level:s.level,label:'Site '+(i+1),remove:()=>removeWorker(s,g.active)})
 })
 return out
}
function activate(g,api,loc){
 if(loc.camp!==undefined){
   collectMine(g,'camp:'+loc.camp,api)
   put(g,g.owl?owlCamps[loc.camp]:['coin coin','compass compass','tablet tablet','arrowhead',g.spider?'campCoin':'campTrade'][loc.camp])
 }else{
   if(g.encounters){
     revealDeck(g,loc.tile)
     const index=g.sites.findIndex(s=>s.tile===loc.tile)
     if(index>=0)collectMine(g,'site:'+index,api)
   }
   const text=siteText(api.active(g),api.sites[loc.tile])
   api.log(g,'Activation · '+api.describe(text))
   put(g,text.replace('choice','drawPile'))
 }
}
function discountedTravel(g,api,op,option){
 const [icons,discount]=trips[op]
 for(const t of api.targets({...g,main:false,pending:null})){
   if(t.reason||!['camp','site'].includes(t.type))continue
   const campOnly=op==='walking'||op==='confused'
   if(campOnly&&t.type!=='camp')continue
   const offered=new Set()
   if(['survey','leather'].includes(op)&&(t.type!=='site'||g.sites[t.i].tile))continue
   const routes=discountedRoutes(t.cost,icons,discount)
   if(op==='leather')routes.push(...discountedRoutes(t.cost,'ship',0))
   for(const cost of new Set(routes)){
     if(op==='leather'&&cost===t.cost&&routes.some(r=>r!==cost))continue
     const reduced={...t,cost,...(campOnly?{effect:op}:{})}
     if(op==='confused')reduced.note='Ignore this camp and activate the bottom level I tile.'
     if(op==='walking')reduced.note+=' · Then you may activate a neighbouring camp.'
     for(const pay of api.payments(g,reduced)){
       const label=[t.label,api.describe(pay.fixed.join(' ')),pay.ids.length||pay.snack!==undefined?pay.label:''].filter(Boolean).join(' · ')
       const key=label+'|'+pay.ids.join(',')
       if(offered.has(key))continue
       offered.add(key)
       option(label,()=>api.commit(g,reduced,pay),t.image,false,{target:reduced,pay})
     }
   }
 }
}
export function effectChoices(g,api,add){
 const p=api.active(g),q=g.pending,op=q.op
 let index=0,required=false
 const more=(...ops)=>push(g,...ops)
 const option=(label,fn,image,goldFace=false,trip,meta)=>add('resolve:'+op+':'+index++,label,()=>{
   g.pending=null
   if(q.rotate){
     const stack=g.assistants.find(s=>s[0]===q.rotate)
     if(stack)stack.push(stack.shift())
   }
   fn()
 },image,false,goldFace,trip,meta)
 option.at=where=>(label,fn,image,gold=false)=>option(label,fn,image,gold,null,{where})
 const spend=(key,amount=1)=>api.change(g,key,-amount)
 const cardOption=(c,label,fn)=>{
   // A free action can open its own choice while a compulsory discard waits.
   const held=p.hand.includes(c)
   if(held&&op!=='mustDiscard'&&p.hand.length<=reservedCards(g))return
   option(label+api.cardName(c),fn,api.artId(p,c),false,null,
     held?{zone:'hand'}:p.play.includes(c)?{zone:'play'}:undefined)
 }
 const trade=(a,b)=>{if(p[a])option('Pay 1 '+a+' · gain '+api.describe(b),()=>{spend(a);put(g,b)})}
 const buy=settings=>{
   const opts=offers(g,settings)
   for(const o of opts)if(o.afford)option(o.label,()=>acquire(g,o,settings.destination,api),o.id)
 }
 const shipment=shipmentChoice(g,p,q,api,{option,cardOption,more,guarded,workers,activate})
 if(shipment!==undefined)required=shipment
 else if(op==='darkSite'){
   const label=darkLeft(g)?'dark tablet':'regular tablet · dark supply empty'
   if(q.cost==='discard'){
     if(p.hand.length>reservedCards(g))for(const c of p.hand)cardOption(c,'Gain a '+label+' · discard ',()=>{
       p.play.push(api.take(p.hand,c.id));more('dark')
     })
   }else if(q.cost==='free'||q.cost==='fear'||p.coin){
     option(({free:'Take a ',fear:'Take Fear and a ',coin:'Pay a coin for a '})[q.cost]+label,()=>{
       if(q.cost==='coin')spend('coin')
       if(q.cost==='fear')api.fear(g,p)
       more('dark')
     },darkLeft(g)?'tp-tablet':'tablet')
   }
 }else if(op==='campCoin')trade('coin','jewel')
 else if(op==='invoke'){
   option('Use '+catalogue[q.id].name+' · no tablet',()=>more(catalogue[q.id].effect),q.id)
 }else if(op==='silverGear'||op==='goldGear'){
   gearChoices(p,op,option,more)
   required=true
 }else if(op==='feature'||op==='interview'){
   pressChoice(g,p,api,option,assistantText)
 }else if(op==='scoutOffer'||op==='scoutPick'){
   const deck=g.siteDecks[g.sites[q.i].level-1]
   const reveal=j=>{
     delete p.scouting
     if(j>=0)deck.push(deck.splice(1-j,1)[0])
     api.revealSite(g,q.i,true)
   }
   if(op==='scoutOffer'){
     option('Reveal two sites and choose one',()=>more({op:'scoutPick',i:q.i}))
     option('Reveal the top site as usual',()=>reveal(-1))
   }else deck.slice(0,2).forEach((id,j)=>option('Take site '+(j+1)+' · '+api.describe(api.sites[id]),()=>reveal(j),id))
   required=true
 }else if(op==='blindsight'){
   option('Exile instead of the idol effect',()=>{g.pending={kind:'exile',i:q.i,discover:true}},'el-starter-3')
   option('Use the idol · '+api.idolNames[q.face],()=>api.resolveIdol(g,q.i,q.face),idolArt(q.face))
   required=true
 }else if(op==='snackHike'||op==='snackMap'){
   const hike=op==='snackHike'
   for(const i of availableSnacks(p,g.round))option(snackLabel[i]+(snackCost[i]?' · pay 1 '+snackCost[i]:' · no cost'),()=>{
     if(snackCost[i])spend(snackCost[i])
     p.snacks[i]=hike?'el-starter-16':'el-starter-18'
     more(hike?'lantern':'tablet copyIdol')
   },snackArt(i))
   required=true
 }else if(op==='treeCopy'||op==='machineIdol'||op==='copyIdol'||op==='swimIdol'||op==='pressIdol'){
   g.sites.forEach((s,i)=>{
     if(!s.face)return
     const n=idolIndex(s.face)
     option.at('site:'+i)('Site '+(i+1)+' · '+api.idolNames[n],()=>more(idolEffects[n]),s.face)
   })
 }else if(op==='ritual'){
   ritualChoices(g,p,option,more)
   required=true
 }else if(op==='trackOffer'||op==='trackPick'){
   const reveal=index=>{
     if(index===1)g.guardians.push(g.guardians.shift())
     delete p.tracking
     api.complete(g,q.i,true,true)
     if(index===0)g.guardians.push(g.guardians.shift())
   }
   if(op==='trackOffer'){
     option('Draw two and choose one',()=>more({op:'trackPick',i:q.i}))
     option('Reveal the top guardian as usual',()=>reveal(-1))
   }else g.guardians.slice(0,2).forEach((id,j)=>{
     const {cost,boon}=api.guardian(id)
     option('Choose guardian '+(j+1)+' · '+api.describe(cost)+' · Boon · '+boon,()=>reveal(j),id)
   })
   required=true
 }else if(shopping[op]){
   buy(shopping[op])
   required=op==='freeArtefact'
 }
 else if(trips[op])discountedTravel(g,api,op,option)
 else if(op==='first'||op==='fixedArtefact'){
   option('Use '+catalogue[q.id].name+' · no tablet',()=>put(g,catalogue[q.id].effect),q.id)
 }else if(op==='draw'||op==='bottom'){
   if(p.deck.length)option(op==='bottom'?'Draw bottom card':'Draw top card',()=>p.hand.push(op==='bottom'?p.deck.pop():p.deck.shift()))
 }else if(op==='coinOrCompass'){
   option('Gain 1 coin',()=>more('coin'),'coin')
   option('Gain 1 compass',()=>more('compass'),'compass')
   required=true
 }else if(op==='volcano'){
   if((g.lizard||g.spider).spares.length)g.sites.forEach((s,i)=>{
     if(s.level!==1||!s.tile||s.worker!==null)return
     const loss=s.guardian?' · Remove this guardian too':''
     option.at('site:'+i)('Site '+(i+1)+' · '+api.describe(api.sites[s.tile])+loss,()=>{
       more({op:'eruption',i,tile:s.tile})
       activate(g,api,s)
     },s.tile)
   })
   required=true
 }else if(op==='drawPile'){
   option('Gain 2 compasses',()=>api.change(g,'compass',2))
   buy({type:'item',gain:true})
   required=true
 }else if(op==='exile'){
   for(const zone of ['hand','play'])for(const c of p[zone])cardOption(c,zone==='play'?'In play · ':'Hand · ',()=>{
     api.take(p[zone],c.id)
     exileCard(g,p,c,api)
   })
   if(p.fearTiles)option('Exile a Fear tile',()=>exileTile(p))
 }else if(op==='upgrade'){trade('tablet','arrowhead');trade('arrowhead','jewel')}
 else if(op==='trowel')trade('compass','jewel')
 else if(op==='pickaxe')trade('compass','tablet arrowhead')
 else if(['parrot','hook','rope','drum','campTrade','mustDiscard'].includes(op)){
   const rewards={parrot:'jewel',hook:'draw exile',rope:'draw draw',drum:'refresh refresh',campTrade:'jewel'}
   for(const c of p.hand)cardOption(c,'Discard ',()=>{
     p.play.push(api.take(p.hand,c.id))
     if(rewards[op])put(g,rewards[op])
   })
   required=op==='mustDiscard'
 }else if(op==='knife'){
   for(const k of ['coin','compass','tablet','exile'])if(k!==q.first)option('Choose '+k,()=>{
     if(q.first)more(k)
     else more(k,{op:'knife',first:k})
   },k==='exile'?null:k)
   required=true
 }else if(op==='obsidian'||op==='crystal'){
   for(let n=1;n<=Math.min(p.deck.length,op==='crystal'?3:2);n++)option('Draw '+n+' from the '+(op==='crystal'?'top':'bottom'),()=>{
     const drawn=p.deck.splice(op==='crystal'?0:p.deck.length-n,n)
     if(n===1)p.hand.push(drawn[0])
     else more({op:'keepOne',drawn,crystal:op==='crystal'})
   })
 }else if(op==='keepOne'||op==='putBack'){
   for(const c of q.drawn)cardOption(c,op==='keepOne'?'Keep ':'Return to top · ',()=>{
     const chosen=api.take(q.drawn,c.id)
     if(op==='keepOne')p.hand.push(chosen)
     else p.deck.unshift(chosen)
     if(q.crystal)more({op:'putBack',drawn:q.drawn})
     else p.play.push(...q.drawn)
   })
   if(op==='putBack')option('Put all remaining cards in play',()=>p.play.push(...q.drawn))
   required=true
 }else if(op==='salvage'){
   for(const id of g.exile)if(catalogue[id]?.type==='item')option('Recover '+catalogue[id].name,()=>{
     g.exile.splice(g.exile.indexOf(id),1)
     receiveItem(g,p,{type:'item',id})
   },id)
 }else if(op==='key'){
   p.slots.forEach((v,i)=>{if(v)option('Empty slot '+(i+1),()=>{p.slots[i]=null;p.idols++})})
 }else if(op==='sundial'){
   option('Gain 2 tablets',()=>api.change(g,'tablet',2))
   option('Pass for this round · gain 1 jewel',()=>{api.change(g,'jewel');g.forcePass=true})
 }else if(op==='return'){
   for(const w of workers(g))option.at(w.where.split(':').slice(0,2).join(':'))('Return from '+w.label,()=>{moveFigure(p,w.where);w.remove();p.archaeologists++})
   required=true
 }else if(['club','trap','revolver'].includes(op)){
   guarded(g,true).forEach(({s,name,mine,other})=>{
     if((op==='trap'?other:!mine)||op==='revolver'&&!p.compass)return
     option.at(s===g.lizard?'templeGuard:4':s.workers?'camp:'+g.camps.indexOf(s):'site:'+g.sites.indexOf(s))('Overcome at '+name,()=>{
       if(op==='revolver')spend('compass')
       p.won.push({id:s.guardian,used:false});s.guardian=null
       if(p.casting)api.change(g,'tablet',p.casting)
     },s.guardian)
   })
 }else if(['stone','skull'].includes(op)){
   const deck=g.siteDecks[op==='stone'?0:1]
   if(deck.length&&(op==='stone'||p.compass))option(op==='stone'?'Reveal level I':'Pay 1 compass · reveal level II',()=>{
     if(op==='skull')spend('compass')
     const tile=deck.shift()
     deck.push(tile)
     more({op:'fromStack',tile})
   })
 }else if(op==='fromStack'){
   option('Activate · '+api.describe(api.sites[q.tile]),()=>activate(g,api,q),q.tile)
   required=true
 }else if(op==='twice'){
   option.at('camp:'+q.camp)('Activate '+g.camps[q.camp].name+' again',()=>activate(g,api,q))
 }else if(['frequent','cat','camera','hat','hammock','tent','lantern','dog','binoculars','shell','stars','starSecond','staff','sandals','crown'].includes(op)){
   const places=[
     ...g.camps.map((c,camp)=>({camp,guardian:c.guardian,label:c.name,level:0,occupied:c.workers.some(w=>w!==null),mine:c.workers.includes(g.active),space:c.workers.findIndex((w,j)=>w===null&&!(j&&c.blocked))})),
     ...g.sites.map((s,i)=>({...s,i,label:'Site '+(i+1)+' · '+(s.tile?api.describe(api.sites[s.tile]):''),occupied:s.worker!==null,mine:occupants(s).includes(g.active)})).filter(s=>s.tile)
   ]
   for(const loc of places){
     const {camp,level,occupied,label,mine,tile}=loc
     const at=option.at(level?'site:'+loc.i:'camp:'+camp)
     if(op==='cat'&&!level&&occupied)at(label,()=>activate(g,api,loc))
     if(op==='camera'&&level===1&&g.sites.some((s,j)=>occupants(s).includes(g.active)&&Math.floor(j/4)===Math.floor(loc.i/4)))
       at(label,()=>activate(g,api,loc),tile)
     if(op==='tent'&&mine&&(level!==2||p.compass>=2))at(label+(level===2?' · 2 compasses':''),()=>{
       if(level===2)spend('compass',2)
       activate(g,api,loc)
     },tile)
     if(op==='lantern'&&!level||op==='dog'&&!level&&!occupied||op==='binoculars'&&level===1||op==='starSecond'&&!level&&camp!==q.camp)at(label,()=>activate(g,api,loc),tile)
     if(op==='stars'&&!level&&p.coin)at('Pay 1 coin · '+label,()=>{spend('coin');more({op:'starSecond',camp});activate(g,api,loc)})
     if(op==='shell'&&!level&&!marked(p,'camp',camp)&&!(p.snacks&&mine)){
       const costs=p.archaeologists?[null]:availableSnacks(p,g.round)
       g.camps[camp].workers.forEach((w,j)=>{
         if(w!==null||j&&g.camps[camp].blocked)return
         for(const i of costs)at(label+' · '+(j?(g.owl?owlTravel[camp]:g.spider?campTravel[camp]:'double boot'):'single boot')+(i===null?'':' · '+snackLabel[i]),()=>{
           if(i!==null){
             if(snackCost[i])spend(snackCost[i])
             leave(g,p,i)
           }
           deploy(p,'camp:'+camp+':'+j);g.camps[camp].workers[j]=g.active
           more({op:'twice',camp},...darkArrival(g,'camp',camp));activate(g,api,loc)
         },i===null?null:snackArt(i))
       })
     }
     if(op==='frequent'&&level===1||(op==='staff'&&level<=1||['sandals','hat','hammock'].includes(op)&&!level)&&(!level||!occupied)){
       if(marked(p,level?'site':'camp',level?loc.i:camp))continue
       // Relocation needs an open space at a different site. A second camp space can be open.
       const positions=level?[0]:[0,1].filter(j=>g.camps[camp].workers[j]===null&&!(j&&g.camps[camp].blocked))
       for(const w of workers(g)){
         if(op==='hat'&&w.camp===undefined||op==='hammock'&&w.level!==1)continue
         if(!level&&camp===w.camp||level&&w.where==='site:'+loc.i)continue
         for(const j of positions)at(w.label+' → '+label+(level?'':j?' · '+(g.owl?owlTravel[camp]:g.spider?campTravel[camp]:'double boot'):' · single boot'),()=>{
           moveFigure(p,w.where,level?'site:'+loc.i:'camp:'+camp+':'+j)
           w.remove()
           if(level&&occupied)(g.sites[loc.i].others??=[]).push(g.active)
           else if(level)g.sites[loc.i].worker=g.active
           else g.camps[camp].workers[j]=g.active
           more(...darkArrival(g,level?'site':'camp',level?loc.i:camp))
           activate(g,api,loc)
         },tile)
       }
     }
     if(op==='crown'&&level<=1&&!occupied&&!loc.guardian){
       guarded(g).forEach(({s,name,mine})=>{
         if(mine)at(name+' → '+label,()=>{
           if(level)g.sites[loc.i].guardian=s.guardian
           else g.camps[camp].guardian=s.guardian
           s.guardian=null;activate(g,api,loc)
         },tile)
       })
     }
   }
   required=op==='starSecond'
 }else if(['alabaster','turquoise','mineResearch','journal','blade','idolResearch'].includes(op)){
   researchChoices(g,op,api,option,more)
 }else if(op==='rescue'){
   g.rescue.forEach((id,i)=>option('Rescue · '+assistantText(id,false)+' · Gold · '+assistantText(id,true),()=>{
     g.rescue.splice(i,1)
     p.assistants.push({id,gold:false,used:true})
   },id))
   required=true
 }else if(op==='treeIdol'){
   const stack=g.tree[q.row].hidden
   stack.forEach((face,i)=>{
     const n=idolIndex(face)
     option('Take idol · '+api.idolNames[n],()=>{
       stack.splice(i,1)
       p.idols++
       more(idolEffects[n])
     },face)
   })
   required=true
 }else if(op==='treeOffer'){
   const chamber=g.tree[q.row]
   let available=false
   for(const i of pedestalIndices(q.row,p.glassCol)){
     if(!p.idols||chamber.slots[i]!==null)continue
     const [label,effect]=pedestals[q.row][i]
     available=true
     add('resolve:treeOffer:slot'+i,'Pedestal '+(i+1)+' · '+label,()=>{
       g.pending=null
       p.idols--
       p.offered=(p.offered||0)+1
       chamber.slots[i]=g.active
       more(effect)
     })
   }
   add('resolve:treeOffer:skip',available?'Skip offer · keep my idol':'Continue · no eligible pedestal or idol',()=>{g.pending=null})
   return
 }else if(op==='hiddenSite'){
   g.waterfall.hidden.forEach((tile,i)=>{
     option('Activate · '+api.describe(siteText(p,api.sites[tile])),()=>{
       g.waterfall.hidden.splice(i,1)
       more({op:'returnHidden',tile})
       activate(g,api,{tile})
     },tile)
   })
   required=true
 }else if(op==='monkeyBonus'){
   const stack=g.monkeyBonuses[q.stack]
   stack.forEach((face,i)=>{
     const bonus=bonusEffect(face)
     option('Take · '+rewardName(bonus),()=>{
       stack.splice(i,1)
       more({op:'order',row:q.row,bonus,image:face})
     },face)
   })
   required=true
 }else if(op==='tales'){
   for(const i of q.indices){
     const face=g.research[i]?.face
     if(!face)continue
     const bonus=bonusEffect(face)
     option('Take · '+rewardName(bonus),()=>{
       g.research[i]=null
       more(q.row?{op:'order',row:q.row,bonus,image:face}:bonus)
     },face)
   }
   required=true
 }else if(op==='order'){
   option('Bonus first · '+rewardName(q.bonus)+' then '+rewardName(q.row),()=>more(q.bonus,q.row),q.image)
   option('Row first · '+rewardName(q.row)+' then '+rewardName(q.bonus),()=>more(q.row,q.bonus),q.image)
   required=true
 }else if(op==='templeBonus'){
   g.templeBonuses.forEach((face,i)=>{
     const effect=bonusEffect(face)
     option('Take · '+rewardName(effect),()=>{g.templeBonuses.splice(i,1);more(effect)},face)
   })
   required=true
 }else if(op==='refreshPair'){
   for(const a of p.assistants)if(a.used&&a.id!==q.previous)option('Refresh · '+assistantText(a.id,a.gold),()=>{
     a.used=false
     if(!q.previous&&p.assistants.length>1)more({op,previous:a.id,title:'Refresh a different assistant'})
   },a.id,a.gold)
 }else if(['recruit','train','rotate','horn','wine','coconut'].includes(op)){
   for(const stack of g.assistants){
     const id=stack[0]
     if(!id)continue
     if(op==='rotate'){
       const power=assistantPower(id,false)
       // For optional costs rotate only when the player actually uses the effect.
       if(power.includes(' ')||power in g.supply)option('Use · '+assistantText(id,false),()=>{
         stack.push(stack.shift())
         put(g,power)
       },id)
       else option('Use · '+assistantText(id,false),()=>more({op:power,rotate:id}),id)
     }else if((op==='train'||op==='recruit')&&ordinaryTeam(p).length>=2)continue
     else if(op==='recruit'||op==='train')option('Recruit · '+assistantText(id,false)+' · Gold · '+assistantText(id,true),()=>p.assistants.push({id:stack.shift(),gold:false,used:false}),id)
     else if(op==='horn'){
       for(const a of ordinaryTeam(p))option('Replace '+assistantText(a.id,a.gold)+' with '+assistantText(id,a.gold),()=>{
         stack[0]=a.id;a.id=id;a.used=false
       },id,a.gold)
     }else{
       const power=assistantPower(id,op==='wine')
       option('Copy · '+assistantText(id,op==='wine'),()=>put(g,power),id,op==='wine')
     }
   }
   if(op==='train')for(const a of p.assistants)if(!a.gold)option('Upgrade to gold · '+assistantText(a.id,true)+(a.used?' · Refresh':''),()=>{
     a.gold=true
     a.used=false
   },a.id,true)
   required=op==='recruit'||op==='train'
 }else if(['promote','refresh'].includes(op)){
   for(const a of p.assistants)if(op==='promote'?!a.gold:a.used)option(op==='promote'?'Upgrade to gold · '+assistantText(a.id,true)+(a.used?' · Refresh':''):'Refresh · '+assistantText(a.id,a.gold),()=>{
     if(op==='promote')a.gold=true
     a.used=false
   },a.id,op==='promote'||a.gold)
   required=op==='promote'
 }else if(tpChoice[op]){
   const [gain,travel]=tpChoice[op]
   option('Gain '+api.describe(gain),()=>more(gain),gain.split(' ')[0])
   option('Travel this turn · '+api.describe(travel),()=>more(travel))
   required=true
 }else if(op==='bootTrade'||op==='bootJewel'){
   const benefit=op==='bootJewel'?'jewel':'arrowhead'
   for(const pay of api.payments(g,{cost:'boot'})){
     option(pay.label+' → '+benefit,()=>{
       api.pay(g,pay)
       api.change(g,benefit)
     },api.paymentArt(p,pay))
   }
 }else if(op==='coinTrade'||op==='coinChoice'){
   trade('coin','arrowhead')
   if(op==='coinChoice')trade('coin','jewel')
 }else if(op==='drawDiscard'){
   if(p.deck.length)option('Draw a card, then discard one',()=>{api.draw(p);more('mustDiscard')})
 }else if(op.endsWith('Option')){
   const double=op.endsWith('sOption'),icon=op.replace(/s?Option$/,'')
   const resource=icon==='plane'?'coin':'compass'
   const gain=double?'coin '+resource:resource
   option('Gain '+api.describe(gain),()=>put(g,gain))
   option('Travel this turn · '+(double?'2 ':'1 ')+icon,()=>p.travelPool.push(...Array(double?2:1).fill(icon)))
 }else required=encounterChoice(g,api,{option,cardOption,more,activate})??extraChoice(g,api,{option,cardOption,more,trade,activate})
 if(!required||!index)add('resolve:'+op+':'+index,index?'Skip effect':'Continue · no eligible target',()=>{g.pending=null})
}
