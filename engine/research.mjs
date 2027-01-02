import {owlSpace,owlStack,owlRoutes,takeOwlPrize} from './owl.mjs'
import {atColumn,spiderTrack} from './spider.mjs'
import {tpAssistants,tpLabels,tpBonusEffects} from './twisted.mjs'
import {waterfallMoves,waterfallSpace} from './waterfall.mjs'
import {rusty} from './mechanic.mjs'
import {treeBonuses,gatePayments,gateNames} from './tree.mjs'
import {payments,guardian,cardName,reservedCards} from './payments.mjs'
import {trackFor,bookLimit} from './temples.mjs'
const bonus=['exile','compass','draw','upgrade','coin','tablet']
function discounted(cost,op){
 const remove=op==='turquoise'?['arrowhead']:['alabaster','mineResearch'].includes(op)?['tablet tablet']:op==='blade'?['arrowhead','tablet tablet']:op==='idolResearch'?['jewel']:['']
 if(op==='journal')return [[]]
 return [...new Set(remove.map(pattern=>{
   const due=cost.split(' ')
   for(const k of pattern.split(' '))if(due.includes(k))due.splice(due.indexOf(k),1)
   return due.join(' ')
 }))].map(s=>s?s.split(' '):[]).filter((a,i,options)=>!options.some(b=>b.length<a.length&&b.every(k=>a.filter(x=>x===k).length>=b.filter(x=>x===k).length)))
}
export const arrivals=[23,21,20,19]
export const arrivalsFor=x=>trackFor(x).arrivals??arrivals
export function researchBreakdown(p){
 const {scores}=trackFor(p)
 return {
   glass:p.templeScore||atColumn(scores.glass[p.glass],p.glassCol),
   ...(p.board==='owl'?{lantern:scores.lantern[p.lantern||0]}:{}),
   book:atColumn(scores.book[p.book],p.bookCol),
   temple:p.templeTiles.reduce((a,b)=>a+b,0)
 }
}
export const researchPoints=p=>Object.values(researchBreakdown(p)).reduce((a,b)=>a+b,0)
export const rewardName=op=>({
 'draw coin':'Draw a card and gain a coin','exile compass':'Exile a card and gain a compass','compass upgrade':'Gain a compass and upgrade a resource',
 'restoreBoon restoreBoon':'Refresh two guardian boons',throneBuy:'Buy an artefact for 3 compasses less',
 dark:'Gain a dark tablet','exile dark':'Exile a card and gain a dark tablet','upgrade upgrade':'Upgrade twice','compass compass':'2 compasses',
 coconut:'Copy a silver supply assistant',wine:'Copy a gold supply assistant',
 treeOffer:'Offer an unused idol for a pedestal reward',treeIdol:'Choose an idol and gain its effect',
 treeCopy:'Use a face-up idol on an undiscovered site',restoreBoon:'Refresh a guardian boon',
 hiddenSite:'Choose and activate a hidden level I site',gear:'Buy an item for 2 coins less',
 'exile exile':'Exile up to two cards',lantern:'Activate a camp',bottom:'Draw from the bottom',
 coinOrCompass:'Choose a coin or compass',templeBuy:'Buy an artefact for 2 compasses less',
 volcano:'Activate and destroy an unoccupied level I site','fear fear':'Take 2 Fear',
 rotate:'Use a silver supply assistant, then move it to the bottom',train:'Recruit or upgrade an assistant',
 fixedArtefact:'Use the temple artefact for free',binoculars:'Activate a discovered level I site',
 refreshPair:'Refresh two different assistants','coin coin coin':'3 coins',
 rescue:'Rescue an exhausted silver assistant',fear:'Take 1 Fear',refresh:'Refresh an assistant',jewel:'1 jewel','coin coin':'2 coins',
 coin:'1 coin',compass:'1 compass',tablet:'1 tablet','compass compass compass':'3 compasses',
 draw:'Draw a card',exile:'Exile a card',upgrade:'Upgrade a resource',recruit:'Recruit a silver assistant',
 promote:'Upgrade and refresh an assistant',templeBonus:'Choose a face-down bonus',
 freeArtefact:'Take a free artefact',club:'Overcome a guardian at your site for free'
})[op]||op
export const bonusEffect=face=>(face.startsWith('tp-')?tpBonusEffects:bonus)[Number(face.at(-1))]
export function spaceInfo(g,row,col){
 const {rows,bridges,scores,indices}=trackFor(g)
 if(g.owl){
   const info=owlSpace(g,row,col)
   if(info.face)info.bonus=bonusEffect(info.face)
   return info
 }
 if(g.waterfall){
   const info=waterfallSpace(g,row,col)
   if(info.face)info.bonus=bonusEffect(info.face)
   return info
 }
 if(g.options?.track==='monkey'){
   const bookStep=row+(row>4||row===4&&col===2?1:0)
   const glass=row!==4||col===0,book=row<8&&(row!==4||col!==0)
   const secret=g.monkeyBonuses[row]?.length
   return {row,col,choices:[],secret,cost:bridges[row-1][col],
     glass:glass?rows.glass[row-1]:null,book:book?rows.book[bookStep-1]:null,
     glassVP:!glass?null:row===8?arrivals[g.players.filter(x=>x.templeScore).length]:scores.glass[row],
     bookVP:book?scores.book[bookStep]:null}
 }
 const shared=trackFor(g).shared?.includes(row)
 const pool=(g.tree?treeBonuses(row,col):indices[row-1]).filter(i=>g.research[i])
 const index=indices[row-1][col]
 const face=shared?null:g.research[index]?.face
 const points=arrivalsFor(g)[g.players.filter(x=>x.templeScore).length]
 return {row,col,index,face,choices:shared?pool:[],bonus:face?bonusEffect(face):null,cost:bridges[row-1][col],
   glass:atColumn(rows.glass[row-1],col),book:atColumn(rows.book[row-1],col),glassVP:row===8?points:atColumn(scores.glass[row],col),bookVP:atColumn(scores.book[row],col)}
}
export function stackInfo(g,col){
 if(g.owl)return owlStack(g,col)
 return {col,stack:true,cost:trackFor(g).stacks[col],...g.temple[col]}
}
// One preview per bridge and discount. Expand only legal payments into commands.
export function researchRoutes(g,op='standard'){
 const p=g.players[g.active],routes=[]
 const {bridges,stacks,links}=trackFor(g)
 const monkey=p.track==='monkey'
 function offer(info,token,level,cost,bridge){
   if(info.face&&!info.bonus)info.bonus=bonusEffect(info.face)
   const base='research:'+(info.stack?'temple':token+':'+info.row)+':'+info.col
   const id=info.passage!==undefined?'research:passage:'+info.passage:info.shortcut?base+':shortcut':bridge===undefined?base:base+':bridge'+bridge
   for(const due of discounted(cost,op)){
     if(op==='journal'&&routes.some(r=>r.token===token&&r.row===info.row&&r.col===info.col))continue
     const missing=due.filter((key,i)=>due.slice(0,i).filter(k=>k===key).length>=p[key==='idol'?'idols':key])
     const icon=due.find(k=>['boot','car','ship','plane','discard'].includes(k))
     const gate=due.find(k=>gateNames[k])
     const fares=gate?gatePayments(p,due,gate,reservedCards(g),guardian,cardName):icon?payments(g,{type:'research',cost:due.join(' ')}):null
     if(gate&&!fares.length)missing.push(gate)
     if(icon&&!fares.length&&(!missing.length||!payments(g,{type:'research',cost:icon}).length))missing.push(icon)
     routes.push({...info,token,level,cost,due,missing,id,fares})
   }
 }
 if(g.owl){owlRoutes(g,p,op,offer);return routes}
 for(const token of ['glass','book']){
   if(token==='book'?p.book>=bookLimit(p):op==='journal')continue
   const level=p[token]+1,column=p[token+'Col']||0
   const row=level-Number(monkey&&token==='book'&&level>=5)
   if(g.lizard?.guardian&&row>4)continue
   if(g.spider&&row<=8)spiderTrack.paths[row-1].forEach(([from,to],bridge)=>{
     if(from===column)offer(spaceInfo(g,row,to),token,level,bridges[row-1][bridge],bridge)
   })
   else if(g.waterfall)waterfallMoves(g,p,token,level,offer)
   else if(row<=8)bridges[row-1].forEach((cost,i)=>{
     if(links[row]&&!links[row][column].includes(i))return
     if(monkey&&row===4&&i!==(token==='glass'?0:level-3))return
     const shared=(monkey||g.tree)&&row===3
     offer(spaceInfo(g,row,shared?0:i),token,level,cost,shared?i:undefined)
   })
   // Waterfall p. 13 allows either research token to unlock the lower stacks.
   // Buying a tile counts as glass research even when the notebook leads.
   const reached=g.tree||g.spider?Math.max(p.glass,p.book):g.waterfall?Math.max(p.glass,p.book-Number(p.book>=5)):p.glass
   if(token==='glass'&&(reached===8||(p.track||g.spider)&&reached>=6)){
     const max=reached===8?11:reached===7?6:2
     stacks.forEach((cost,col)=>{
       const info=stackInfo(g,col)
       if(info.count&&info.points<=max)offer(info,token,level,cost)
     })
   }
 }
 return routes
}
export function researchChoices(g,op,api,option,enqueue){
 const p=api.active(g)
 for(const r of researchRoutes(g,op)){
   if(r.missing.length)continue
   const target=r.label|| (r.stack?r.points+' points · stack '+(r.col+1):r.shortcut?'Glass · Shortcut to the Lost Temple':(r.token==='glass'?'Glass':r.token==='lantern'?'Lantern':'Notebook')+' · row '+r.row+' · space '+(r.col+1))
   const payment=r.due.length?api.describe(r.due.join(' ')):'free'
   const rewards=r.passage!==undefined?' → Start the lantern at camp':r.stack?'':' → '+rewardName(r[r.token])+(r.bonus?' + '+rewardName(r.bonus):r.choices.length||r.secret?' + choose a bonus':'')
   for(const [j,pay] of (r.fares||[null]).entries()){
     const trip=pay?{target:{type:'research',i:r.id,slot:r.due.join('-'),label:target,note:rewards,cost:r.due.join(' ')},pay}:null
     const id=pay?r.id+':pay'+j:r.id
     option(target+' · '+payment+(pay?' · '+pay.label:'')+rewards,()=>{
       if(pay){
         api.pay(g,pay)
         if(r.due.includes('idol')){p.idols--;p.sacrificed=(p.sacrificed||0)+1}
       }
       else for(const k of r.due){
         if(k==='idol'){p.idols--;p.sacrificed=(p.sacrificed||0)+1}
         else api.change(g,k,-1)
       }
       if(['alabaster','turquoise'].includes(op))enqueue(r.token==='glass'?'exile':'draw')
       if(r.token==='book'&&p.bookArrows){
         enqueue({op:'collectMarker',key:'arrowhead',amount:p.bookArrows})
         delete p.bookArrows
       }
       // Reserve the tokens already on this piece. A later placement waits for its next move.
       const marker=r.token==='glass'?'glassJewels':'bookTablets'
       if(p[marker]&&(!g.owl||r.token==='glass'||r.token==='book')){
         enqueue({op:'collectMarker',key:r.token==='glass'?'jewel':'tablet',amount:p[marker]})
         delete p[marker]
       }
       if(g.owl&&(r.stack||r.passage!==undefined)){
         takeOwlPrize(g,p,r,api)
         return
       }
       if(r.stack){
         g.temple[r.col].count--
         p.templeTiles.push(r.points)
         return
       }
       p[r.token]=r.level
       p[r.token+'Col']=r.col
       if(g.lizard?.guardian&&r.row===4&&r.token==='glass'&&!g.lizard.revealed){
         g.lizard.revealed=true
         const guard=api.guardian(g.lizard.guardian)
         api.log(g,'Temple guardian revealed · '+api.describe(guard.cost)+' · Boon · '+guard.boon)
       }
       if(!g.owl&&r.row===8){
         p.templeScore=r.glassVP
         api.log(g,'Discovered the Lost Temple · '+p.templeScore+' points')
       }
       const effect=r[r.token]
       if(effect==='treeOffer'||effect==='treeIdol'){
         enqueue({op:effect,row:r.row})
         return
       }
       // Expedition Leaders p. 21 makes this Fear immediate, before the bonus.
       if(effect==='fear fear'){
         enqueue(effect,...(r.choices.length?[{op:'tales',indices:r.choices}]:[]))
       }
       else if(r.secret)enqueue({op:'monkeyBonus',stack:r.row,row:effect})
       else if(effect==='fixedArtefact')enqueue({op:effect,id:g.monkeyArtefact})
       else if(r.choices.length)enqueue({op:'tales',row:effect,indices:r.choices})
       else if(!r.face)enqueue(effect)
       else{
         g.research[r.index]=null
         enqueue({op:'order',row:effect,bonus:r.bonus,image:r.face})
       }
     },op==='standard'?id:r.face,false,trip)
   }
 }
}
export function assistantPower(id,gold){
 if(id.startsWith('tp-'))return tpAssistants[Number(id.at(-1))][Number(!!gold)]
 if(id===rusty)return gold?'goldGear':'silverGear'
 if(id.startsWith('me-'))return [
   ['upgradeShip','compass ship'],['tabletCar','compass car'],['exile','draw'],['compass','coin restoreBoon']
 ][Number(id.at(-1))][Number(gold)]
 if(id.startsWith('el-'))return [
   ['scholar','tablet upgrade'],['trek','fear jewel'],['compass','arrowhead'],['coin boot','coin coin coin']
 ][Number(id.at(-1))][Number(gold)]
 const index=Number(id.slice(9))
 return [
   ['coin coin','coin coin coin'],['tablet','coin tablet'],['bootTrade','arrowhead'],
   ['coinTrade','coinChoice'],['exile','compass exile'],['drawDiscard','draw'],
   ['planeOption','planesOption'],['carOption','carsOption'],['shipOption','shipsOption'],
   ['discount','discount2'],['upgrade','compass upgrade'],['compass','compass compass']
 ][index][Number(gold)]
}

export function assistantText(id,gold){
 const power=assistantPower(id,gold)
 return ({
   ...tpLabels,silverGear:'Rotate and choose one silver effect',goldGear:'Rotate and check the gold space',
   upgradeShip:'Upgrade a resource or travel by ship',tabletCar:'1 tablet or 1 car',
   'compass ship':'1 compass and 1 ship','compass car':'1 compass and 1 car','coin restoreBoon':'1 coin and refresh a guardian boon',
   scholar:'Pay 1 boot for a coin and a tablet',trek:'1 coin or 2 boots','fear jewel':'1 Fear and 1 jewel',
   'coin boot':'1 coin and 1 boot','tablet upgrade':'1 tablet and upgrade a resource',
   coinTrade:'Pay 1 coin for an arrowhead',coinChoice:'Pay 1 coin for an arrowhead or jewel',
   bootTrade:'Pay 1 boot for an arrowhead',drawDiscard:'Draw a card, then discard one',
   planeOption:'1 coin or 1 plane',planesOption:'2 coins or 2 planes',
   carOption:'1 compass or 1 car',carsOption:'1 coin + 1 compass or 2 cars',
   shipOption:'1 compass or 1 ship',shipsOption:'1 coin + 1 compass or 2 ships',
   discount:'Buy a card for 1 less',discount2:'Buy a card for 2 less',
   'coin coin':'2 coins','coin coin coin':'3 coins','coin tablet':'1 coin + 1 tablet',
   'compass compass':'2 compasses','compass exile':'1 compass + exile a card',
   'compass upgrade':'1 compass + upgrade a resource',arrowhead:'1 arrowhead'
 })[power]||rewardName(power)
}
