import {checkSolo} from './engine/solo.mjs'
import {passages,owlTrack} from './engine/owl.mjs'
import {owlSlot} from './engine/paths.mjs'
import {altarRows,darkLeft,spiderTrack} from './engine/spider.mjs'
import {checkTree,treeBonuses} from './engine/tree.mjs'
import {checkFalls} from './engine/waterfall.mjs'
import {checkMachine,rusty} from './engine/mechanic.mjs'
import {simple} from './engine/simple-leaders.mjs'
import {checkPress} from './engine/journalist.mjs'
import {events,chapterDeck,chapterOf,validEncounterPayment} from './engine/encounters.mjs'
import {occupants} from './engine/paths.mjs'
import {arrivalsFor} from './engine/research.mjs'
import {bookLimit,tokenRow,trackFor} from './engine/temples.mjs'
import {slotValues} from './engine/paths.mjs'
import {capacity,leaderCards,delivery} from './engine/leaders.mjs'
import {validOptions,standardOptions} from './engine/game-options.mjs'
import {start,actions} from './engine/field.mjs'
import {migrate} from './engine/effects.mjs'
import {allCards as catalogue} from './engine/catalogue.mjs'
import {finalResults} from './engine/scoring.mjs'
import {colours,idolIndex} from './engine/setup.mjs'
import {views} from './layout.mjs'

const check=v=>{if(!v)throw Error('Incomplete or incompatible Arnak save')}
const int=(x,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=0&&x<=max
const list=(x,n)=>Array.isArray(x)&&(n===undefined||x.length===n)
const sameBag=(a,b)=>a.length===b.length&&JSON.stringify([...a].sort())===JSON.stringify([...b].sort())
const bonus=x=>typeof x==='string'&&/^(bonus[0-5]|tp-bonus-[0-2])$/.test(x)
const resource=['coin','compass','jewel','tablet','arrowhead']
function pending(q,n){
 if(['rival','rivalResult'].includes(q.kind))return
 check(['discovery','effect','widget','keep','returnFear','draw','choice','exile','upgrade','idolRefresh','discard'].includes(q.kind))
 if(q.kind==='discovery')check(int(q.i,11)&&['idol','site','guardian'].includes(q.stage))
 else if(q.kind==='returnFear')check(list(q.needs,n)&&q.needs.every(x=>int(x,5)))
 else if(q.kind==='effect'){
   check(typeof q.op==='string'&&typeof q.title==='string')
   if(q.op==='darkPick')check(list(q.drawn)&&q.drawn.length>0&&[1,2].includes(q.left)&&q.drawn.every(c=>c.type!=='fear'&&c.id!=='el-starter-10'))
   if(['aidPick','aidReturn'].includes(q.op))check(list(q.drawn)&&q.drawn.length>0&&q.drawn.length<=4)
   if(['keepOne','putBack'].includes(q.op))check(list(q.drawn)&&q.drawn.length>0&&q.drawn.length<=3)
 }else if(!['widget','keep','discard'].includes(q.kind))check(int(q.i,11))
}

// Each open deck is the untouched suffix of its deterministic shuffle.
// A card in the effect queue still belongs to the current choice until discarded.
function validateEncounters(g){
 const queue=[g.pending,...g.effects.map(e=>e.op==='resume'?e.value:e)].filter(Boolean)
 const pending=queue.filter(q=>['encounter','encDiscard'].includes(q.op))
 if(!g.options.encounters){
   check(!queue.some(q=>['encPay','underTile','encPick'].includes(q.op)))
   check(g.encounters===undefined&&!pending.length&&g.players.every(p=>p.held===undefined&&p.mine===undefined&&p.rubbing===undefined))
   return
 }
 const {decks,discard}=g.encounters
 check(decks&&typeof decks==='object'&&!Array.isArray(decks)&&list(discard))
 const used=[...discard,...pending.map(q=>q.id)],expected=[]
 for(const [key,deck] of Object.entries(decks)){
   check(/^[1-5]$/.test(key)&&list(deck))
   const order=chapterDeck(g.seed,Number(key))
   check(deck.length<=order.length&&deck.every((x,j)=>x===order[order.length-deck.length+j]))
   expected.push(...order.slice(0,order.length-deck.length))
 }
 for(const s of g.sites)if(chapterOf(s.tile))check(list(decks[chapterOf(s.tile)]))
 for(const p of g.players){
   check(list(p.held??[])&&list(p.mine??[])&&(p.mine||[]).length<=2)
   check(new Set(p.mine).size===(p.mine||[]).length)
   check((p.mine||[]).every(x=>/^(camp:[0-4]|site:([0-9]|1[01]))$/.test(x)))
   check(int(p.rubbing??0,2))
   used.push(...(p.held||[]))
 }
 check(sameBag(used,expected))
 for(const q of queue){
   if(q.op==='encPick')check(typeof q.bridge==='boolean'&&list(q.drawn)&&q.drawn.length>0&&q.drawn.length<=(q.bridge?3:4)&&[1,2].includes(q.left))
   if(q.op==='vehiclePick')check(list(q.ids)&&q.ids.length<=3&&q.ids.every(id=>g.exile.includes(id)&&catalogue[id]?.type==='item'))
   if(q.op==='underTile')check([1,2].includes(q.level))
   if(q.op==='encPay')check(validEncounterPayment(q,pending.find(x=>x.op==='encDiscard')?.id))
 }
 const played=[...discard,...pending.filter(q=>q.op==='encDiscard').map(q=>q.id)]
 for(const [key,name] of [['mine','Abandoned Mine'],['rubbing','Rushing Water']]){
   const owners=g.players.filter(p=>p[key]!==undefined)
   check(!owners.length||owners.length===1&&played.some(id=>events[id].name===name))
 }
}
// Read into a detached object. The seed supplies the expected physical inventory.
export function validate({n,s,i,order,view,game:g}){
 check(list(order,n)&&int(i,n-1)&&views.includes(view)&&g.version===8&&g.seed===s)
 check(['snake','bird','spider','owl'].includes(g.board))
 if(g.options===undefined)g.options=standardOptions(g.board,n)
 check(validOptions(g.options,g.board,n))
 const base=start(n,s,order,g.board,g.options)
 const parts=g.options.parts||{}
 const runes=!!(parts.artefacts&16),shipment=!!(parts.artefacts&8)
 if(g.additional!==undefined)check(shipment&&g.additional===true&&!g.main&&!g.done)
 check(list(g.players,n)&&int(g.active,n-1)&&int(g.first,n-1)&&int(g.round,5)&&g.round>0&&g.staff===g.round)
 check(list(g.passed)&&new Set(g.passed).size===g.passed.length&&g.passed.every(x=>int(x,n-1)))
 check(typeof g.done==='boolean'&&typeof g.main==='boolean'&&int(g.serial)&&int(g.fear,19))
 check(list(g.log)&&g.log.every(x=>typeof x==='string')&&list(g.effects))
 check(resource.every(k=>Number.isSafeInteger(g.supply[k])))
 check(!g.effects.length||g.pending)
 checkSolo(g,base,check)
 if(g.pending!==null)pending(g.pending,n)
 for(const q of g.effects){
   check(typeof q.op==='string')
   if(q.op==='collectMarker')check((g.options.me&&['jewel','tablet'].includes(q.key)||shipment&&q.key==='arrowhead')&&int(q.amount)&&q.amount>0)
   if(q.op==='afterIdol')check((g.options.me||g.options.tp)&&int(q.i,11)&&g.sites[q.i].worker===g.active&&!g.sites[q.i].face&&!g.sites[q.i].tile)
   if(q.op==='resume')pending(q.value,n)
 }
 if(g.done)check(g.round===5&&!g.pending&&g.passed.length===n)
 else if(['keep','returnFear'].includes(g.pending?.kind))check(g.passed.length===n)
 else check(!g.passed.includes(g.active))
 if(g.pending?.kind==='returnFear')check(g.pending.needs.every((v,i)=>v<=capacity(base.players[i])+(g.lizard?.guardian?Number(g.players[i].glass===4)+Number(g.players[i].book===4):0)))
 check(list(g.sites,12)&&list(g.camps,5)&&list(g.siteDecks,2)&&list(g.guardians))
 validateEncounters(g)
 checkFalls(g,base,check)
 const treeTaken=checkTree(g,base,check)
 const locations=[...g.sites,...g.camps],workers=[]
 const removed=[],expectedFaces=base.sites.map(s=>s.face)
 const altarCards=[]
 if(base.spider){
   const sp=g.spider
   check(sp&&list(sp.altars,5)&&list(sp.eruptions)&&sp.eruptions.length<=n)
   check(list(sp.spares)&&sameBag(sp.spares,base.spider.spares.slice(sp.eruptions.length))&&sp.spares.every((id,i)=>id===base.spider.spares[i+sp.eruptions.length]))
   sp.altars.forEach(({id,counts},i)=>{
     check(list(counts,n)&&counts.every((v,j)=>int(v,3)&&(!v||g.players[j].rival||Math.max(g.players[j].glass,g.players[j].book)>=altarRows[i])))
     if(counts.some(Boolean)){check(catalogue[id]?.type==='artefact');altarCards.push(id)}
     else check(id===null)
   })
   check(g.players.every(p=>int(p.dark,p.tablet)&&(!g.done||!p.dark))&&darkLeft(g)>=0)
   for(const [i,t] of sp.eruptions.entries()){
     check(int(t.i,7)&&typeof t.tile==='string'&&(t.guardian===null||typeof t.guardian==='string'))
     expectedFaces[t.i]=base.spider.spares[i]
     removed.push(t.tile);locations.push(t)
   }
 }else check(!g.spider&&g.players.every(p=>p.dark===undefined))
 for(const q of [g.pending,...g.effects.map(q=>q.op==='resume'?q.value:q)].filter(Boolean)){
   if(q.op==='invoke')check(g.spider&&g.main&&int(q.altar,4)&&g.spider.altars[q.altar].id===q.id&&g.spider.altars[q.altar].counts[g.active]>0)
   if(q.op==='afterDark')check(g.spider&&[3,7,11].includes(q.i)&&g.sites[q.i].tile&&typeof q.discover==='boolean')
   if(q.op==='darkSite')check(g.spider&&['coin','fear','free','discard'].includes(q.cost))
   if(q.op==='eruption'&&g.spider)check(int(q.i,7)&&q.tile&&q.tile===g.sites[q.i].tile&&g.sites[q.i].worker===null&&g.spider.spares.length)
 }
 if(base.lizard){
   const l=g.lizard
   check(l&&list(l.eruptions)&&l.eruptions.length<=n&&list(l.spares,4-l.eruptions.length))
   check(l.spares.every((id,i)=>id===base.lizard.spares[i+l.eruptions.length]))
   if(l.guardian||!g.solo)check(l.revealed===g.players.some(p=>!p.rival&&p.glass>=4))
   if(l.guardian!==null){
     check(l.guardian===base.lizard.guardian&&g.players.every(p=>p.rival||p.glass<=4))
   }else check((l.revealed||g.solo)&&g.players.some(p=>p.won.some(w=>w.id===base.lizard.guardian)))
   locations.push(l)
   for(const [i,t] of l.eruptions.entries()){
     check(int(t.i,7)&&typeof t.tile==='string'&&(t.guardian===null||typeof t.guardian==='string'))
     expectedFaces[t.i]=base.lizard.spares[i]
     removed.push(t.tile)
     locations.push(t)
   }
   for(const q of g.effects)if(q.op==='eruption'){
     check(int(q.i,7)&&q.tile&&q.tile===g.sites[q.i].tile&&g.sites[q.i].worker===null&&l.spares.length)
   }
 }else check(g.lizard===undefined)
 const passageTiles=[]
 let owlIdols=0
 if(base.owl){
   check(g.owl&&list(g.owl.passages,6))
   for(const [j,seat] of g.owl.passages.entries()){
     if(seat===null)continue
     const [row,col,,points,min=2]=passages[j],p=g.players[seat]
     check(int(seat,n-1)&&n>=min&&p.passage===j&&p.glass===row&&p.glassCol===col)
     if(points){check(p.templeTiles.includes(points));passageTiles.push(points)}
     else owlIdols++
   }
   for(const [j,p] of g.players.entries()){
     check(p.templeScore==null)
     if(p.passage===null)check(p.lantern===null&&p.lanternCol===undefined)
     else check(int(p.passage,5)&&g.owl.passages[p.passage]===j&&int(p.lantern,9))
     for(const k of ['glass','book','lantern']){
       const level=p[k],col=p[k+'Col']
       if(level)check(owlTrack.paths[level-1]?.some(([,dest])=>dest===col))
       else check(col===undefined||col===0)
     }
     check(list(p.templeTiles)&&list(p.slots,slotValues(p).length))
     check(p.slots.every((v,i)=>p.role&&!owlSlot(p,i)||v===null||['pair','tablet','arrowhead','jewel','draw'].includes(v)))
   }
 }else check(!g.owl&&g.players.every(p=>p.lantern===undefined&&p.passage===undefined))
 const scores=g.players.filter(p=>!g.owl&&p.glass===8).map(p=>p.templeScore)
 check(sameBag(scores,arrivalsFor(g).slice(0,scores.length)))
 const reveal=g.pending?.kind==='discovery'?g.pending:null
 if(g.discovery!==undefined){
   const {i,stage,face,before}=g.discovery,site=g.sites[i]
   check(g.main&&g.pending&&int(i,11)&&site.face===null&&face===expectedFaces[i]&&!!face)
   check(['idol','site','guardian'].includes(stage)&&!site.guardian)
   check(before&&[...resource,'idols','fearTiles','hand','fear','tiles','ready'].every(k=>int(before[k])))
   const waiting=(...ops)=>[g.pending,...g.effects.map(q=>q.op==='resume'?q.value:null)].some(q=>q?.i===i&&ops.includes(q.op))
   if(reveal)check(reveal.i===i&&reveal.stage===stage&&stage!=='guardian')
   if(stage==='idol')check(!site.tile&&g.siteDecks[site.level-1].length)
   if(stage==='site')check(site.tile||waiting('scoutOffer','scoutPick'))
   if(stage==='guardian')check(site.tile&&waiting('trackOffer','trackPick'))
 }else if(reveal)check(reveal.stage==='guardian'&&g.sites[reveal.i].guardian&&g.effects.length)
 check(!g.effects.some(q=>q.op==='resume'&&q.value.kind==='discovery'))
 let idols=0
 for(const c of g.camps){
   check(list(c.workers,2)&&typeof c.name==='string'&&typeof c.blocked==='boolean')
   check(!c.blocked||c.workers[1]===null)
   workers.push(...c.workers)
 }
 for(const [j,t] of g.sites.entries()){
   check(t.level===base.sites[j].level&&list(t.hidden,t.face?base.sites[j].hidden.length:0))
   check(t.face===null||t.face===expectedFaces[j])
   if(t.face){
     check(sameBag(t.hidden,base.sites[j].hidden))
     idols+=1+t.hidden.length
   }
   if(t.others!==undefined)check(g.options.encounters&&t.tile&&t.level===1&&t.worker!==null&&list(t.others,1)&&int(t.others[0],n-1))
   check(t.worker===null||int(t.worker,n-1))
   workers.push(...occupants(t))
 }
 check(workers.every(w=>w===null||int(w,n-1)))
 g.siteDecks.forEach((deck,k)=>{
   const level=k+1
   const inPlay=g.sites.filter(t=>t.level===level&&t.tile).map(t=>t.tile)
   const inUse=g.effects.filter(q=>q.op==='underTile'&&q.level===level).map(q=>q.tile)
   const expected=[...base.siteDecks[k]]
   if(level===1){
     expected.push(...(base.waterfall?.hidden||[]))
     inPlay.push(...removed,...(g.waterfall?.hidden||[]),...(g.solo?.discard||[]))
     inUse.push(...g.effects.filter(q=>q.op==='returnHidden').map(q=>q.tile))
   }
   check(list(deck)&&sameBag([...deck,...inPlay,...inUse],expected))
 })
 check(list(g.assistants,3)&&g.assistants.every(a=>list(a))&&list(g.rescue))
 check(list(g.research,base.research.length)&&g.research.every(x=>x===null||bonus(x.face)))
 check(list(g.templeBonuses)&&g.templeBonuses.every(bonus))
 check(g.research.every((x,i)=>x===null||x.face===base.research[i]?.face))
 if(base.lizard)check(!g.rescue.length)
 // Taking a tile removes it without reordering the other hidden bonuses.
 function remaining(left,pool){
   check(list(left))
   let next=0
   for(const face of left){
     const index=pool.indexOf(face,next)
     check(index>=0)
     next=index+1
   }
 }
 // Research moves the marker before the player takes a hidden tile. A free
 // action can temporarily suspend that choice, leaving it in the queue.
 const queue=[g.pending,...g.effects.map(e=>e.op==='resume'?e.value:e)].filter(Boolean)
 for(const q of queue){
   if(['runes','handRunes','runePick','runeCopy','runeTop','runeInterview'].includes(q.op))check(runes)
   if(['runePick','runeCopy','runeTop'].includes(q.op)){
     check(int(q.seat,n-1)&&g.active!==q.seat&&g.players[q.seat].deck.length)
     if(q.op!=='runePick')check(g.players[q.seat].deck.slice(0,g.solo?3:undefined).some(c=>c.id===q.id)&&q.id!=='pr-artefact-1')
     if(q.op!=='runeTop')check(typeof q.hand==='boolean')
   }
   if(q.op==='tribute'){
     const card=catalogue[q.id],owner=g.players[g.active]
     check(shipment&&card?.mixed&&int(q.cost,card.cost)&&q.cost>0&&q.cost<=owner.coin+owner.compass+(owner.suitcase?.compass||0))
     check(q.top?g.artefacts[0]===q.id:q.archive?owner.archive?.includes(q.id):q.exiled?owner.spectacles&&g.exile.includes(q.id):g.market.includes(q.id))
     check(q.destination==null||q.destination==='sunstone')
   }
   if(q.op==='sax')check(parts.items&16&&(!q.used||list(q.used)&&q.used.length<=2&&new Set(q.used).size===q.used.length))
   if(q.op==='wayPair'||q.op==='wayUse'){
     check(shipment&&int(q.i,7)&&g.sites[q.i].tile)
     if(q.op==='wayUse')check(int(q.j,7)&&q.i!==q.j&&g.sites[q.j].tile)
   }
   if(q.op==='crossbow'&&q.left!==undefined)check(int(q.left,2)&&q.left>0)
 }
 const claims=queue.filter(q=>['templeBonus','monkeyBonus'].includes(q.op))
 check(claims.length<=1)
 const claim=claims[0],player=g.players[g.active]
 const arriving=claim?.op==='templeBonus'
 remaining(g.templeBonuses,base.templeBonuses)
 check(g.templeBonuses.length===base.templeBonuses.length-scores.length+Number(arriving))
 if(arriving)check(player.glass===8)
 if(claim?.op==='monkeyBonus')check(base.monkeyArtefact&&[3,5].includes(claim.stack))
 for(const q of queue){
   if(q.op==='tales'){
     const track=trackFor(g)
     check(list(q.indices)&&q.indices.length&&track.shared?.some(row=>
       (g.tree?[0,1].some(col=>sameBag(q.indices,treeBonuses(row,col).filter(i=>g.research[i]))):
         sameBag(q.indices,track.indices[row-1].filter(i=>g.research[i])))))
   }
 }
 check(g.monkeyArtefact===base.monkeyArtefact)
 if(base.monkeyArtefact){
   check(g.rescue.length===0&&g.monkeyBonuses&&Object.keys(g.monkeyBonuses).length===2)
   for(const row of [3,5]){
     const stack=g.monkeyBonuses[row]
     remaining(stack,base.monkeyBonuses[row])
     const choosing=claim?.op==='monkeyBonus'&&claim.stack===row
     const visits=g.players.reduce((count,p)=>count+Number(p.glass>=row)+Number(tokenRow(p,'book')>=row),0)
     check(stack.length===Math.max(0,n-visits+Number(choosing)))
     if(choosing)check(stack.length>0&&['glass','book'].some(token=>
       tokenRow(player,token)===row&&trackFor(g).rows[token][player[token]-1]===claim.row))
   }
   for(const q of queue){
     if(q.op==='fixedArtefact')check(q.id===g.monkeyArtefact)
   }
 }else check(g.monkeyBonuses===undefined)
 check(list(g.temple,base.temple.length)&&g.temple.every((t,j)=>t.points===base.temple[j].points&&int(t.count,base.temple[j].count)))
 if(g.owl)owlIdols+=base.temple[4].count-g.temple[4].count
 for(const action of [g.pending,...g.effects.map(q=>q.value)])if(['trackOffer','trackPick'].includes(action?.op)){
   const site=g.sites[action.i]
   check(g.players[g.active].tracking&&site?.tile&&!site.guardian&&site.worker===g.active&&g.guardians.length>=2)
 }
 for(const q of [g.pending,...g.effects.map(e=>e.value)].filter(Boolean)){
   const current=g.players[g.active]
   if(q.op==='treeCopy')check(g.tree&&current.glass===2)
   if(['machineIdol','goldGear','silverGear'].includes(q.op))check(current.role==='Mechanic')
   if(['interview','feature','pressItem','pressArtefact','pressIdol'].includes(q.op))check(current.role==='Journalist')
   if(['ritual','ritualBuy','blindsight'].includes(q.op))check(current.role==='Mystic'||runes&&q.op==='blindsight')
   if(['scoutOffer','scoutPick','snackMap','snackHike'].includes(q.op)||q.op==='copyIdol'&&!g.owl)check(current.role==='Explorer'||runes&&['scoutOffer','scoutPick'].includes(q.op))
   if(['scoutOffer','scoutPick','blindsight'].includes(q.op)){
     const site=g.sites[q.i]
     check(site&&site.worker===g.active&&!site.tile&&!site.face)
     if(q.op==='blindsight')check(q.face===idolIndex(expectedFaces[q.i]))
     else check(current.scouting&&g.siteDecks[site.level-1].length>=2)
   }
   if(q.op==='archiveSwap'||q.op==='rowSwap')check(current.role==='Professor'&&(q.op==='archiveSwap'||current.archive.includes(q.id)))
   if(q.op==='connections')check(current.role==='Baroness'||runes&&g.effects.some(e=>e.op==='runeTop'&&e.id==='el-starter-22'))
   if(q.op==='netTop')check(['hand','deck'].includes(q.zone)&&current[q.zone].some(c=>c.id===q.id&&c.type==='item'))
 }
 const owned=[...(g.pending?.drawn||[])],tiles=[]
 for(const [seat,p] of g.players.entries()){
   if(p.wing!==undefined)check(shipment&&p.wing===true)
   if(p.casting!==undefined)check(parts.items&8&&int(p.casting)&&p.casting>0)
   if(p.bookArrows!==undefined)check(shipment&&int(p.bookArrows)&&p.bookArrows>0)
   if(p.name!==undefined)check(typeof p.name==='string'&&p.name.length<=24&&!/[\u0000-\u001f]/.test(p.name))
   check(p.seat===seat+1&&p.colour===order[seat]&&p.board===g.board)
   for(const flag of ['origin','helmet','spectacles','calendar'])if(p[flag]!==undefined)check(g.options.me&&p[flag]===true)
   for(const k of ['glassJewels','bookTablets'])if(p[k]!==undefined)check(g.options.me&&int(p[k])&&p[k]>0)
   check(resource.every(k=>int(p[k]))&&int(p.fearTiles)&&int(p.idols,g.owl?20+owlIdols:base.lizard||g.spider?20:16+treeTaken)&&int(p.sacrificed??0,g.owl?20+owlIdols:base.lizard||g.spider?20:16+treeTaken))
   check(p.track===base.players[seat].track&&int(p.glass,g.owl?9:8)&&int(p.book,bookLimit(p)))
   if(base.monkeyArtefact)for(const token of ['glass','book']){
     const row=tokenRow(p,token),col=p[token+'Col']
     if(row===4)check(col===(token==='glass'?0:p.book-3))
     else if(row)check(int(col,row===3?0:trackFor(g).bridges[row-1].length-1))
   }
   if(base.waterfall)for(const token of ['glass','book']){
     const row=tokenRow(p,token),col=p[token+'Col']
     if(row===4)check(col===(token==='glass'?0:p.book-3))
     else if(row)check(int(col,[1,7].includes(row)?1:0))
   }
   for(const token of ['glass','book']){
     const col=p[token+'Col']
     if(!p[token])check(col===undefined||col===0)
     else if(g.spider)check(spiderTrack.paths[p[token]-1].some(([,destination])=>destination===col))
     else if(base.lizard||g.options.track===g.board){
       // Older printed-board saves used the leftmost space by default.
       if(base.lizard||col!==undefined)check(int(col,trackFor(g).bridges[p[token]-1].length-1))
     }
   }
   if(p.glass!==8)check(p.templeScore==null)
   check(list(p.slots)&&p.slots.length<=slotValues(p).length&&list(p.won)&&list(p.assistants)&&list(p.templeTiles)&&list(p.travelPool))
   check((p.role??null)===g.options.leaders[seat])
   checkMachine(g,p,base.players[seat].machine,check)
   checkPress(p,base.players[seat].press,check)
   check(int(p.archaeologists,capacity(p))&&p.archaeologists+workers.filter(w=>w===seat).length+Number(!!p.specialist)===capacity(p))
   if(p.role==='Explorer'){
     check(list(p.snacks,3)&&(g.round>=3||p.snacks[0]===null))
     const used=p.snacks.filter(x=>x!==null)
     check(new Set(used).size===used.length)
     for(const x of used){
       if(x==='el-starter-16'||x==='el-starter-18'){
         check(p.play.some(c=>c.id===x)||g.exile.includes(x))
       }else if(/^camp:[0-4]$/.test(x))check(!g.camps[x.slice(5)].workers.includes(seat))
       else{
         check(/^site:([0-9]|1[01])$/.test(x))
         const site=g.sites[x.slice(5)]
         check((site.tile||g.lizard?.eruptions.some(e=>e.i===Number(x.slice(5))))&&!occupants(site).includes(seat))
       }
     }
     check(p.scouting===undefined||p.scouting===true&&seat===g.active)
   }else check(p.snacks===undefined&&(p.scouting===undefined||runes&&p.scouting===true&&seat===g.active))
   if(p.role==='Mystic'){
     check(p.ritual&&int(p.ritual.cards,19)&&int(p.ritual.tiles))
     check(p.blindsight===undefined||p.blindsight===true&&seat===g.active)
   }else check(p.ritual===undefined&&(p.blindsight===undefined||runes&&p.blindsight===true&&seat===g.active))
   if(p.role==='Captain'){
     check(typeof p.specialist==='boolean')
     const occupied=[...g.sites.flatMap((s,i)=>occupants(s).includes(seat)?['site:'+i]:[]),
       ...g.camps.flatMap((c,i)=>c.workers.flatMap((w,j)=>w===seat?['camp:'+i+':'+j]:[]))]
     if(p.specialist)occupied.push('specialist')
     check(p.grey===null?p.archaeologists>0:occupied.includes(p.grey))
   }else check(!p.specialist&&!p.grey)
   if(p.role==='Falconer')check(int(p.eagle,4)&&(!p.tracking||p.tracking===true&&seat===g.active))
   else check(p.eagle===undefined&&(!p.tracking||runes&&p.tracking===true&&seat===g.active))
   if(p.role==='Professor'){
     check(list(p.archive)&&p.archive.length<=3&&p.archive.every(id=>catalogue[id]?.type==='artefact'))
     check(typeof p.refilled==='boolean'&&(p.refilled||p.archive.length>0))
     check(p.suitcase&&int(p.suitcase.compass)&&int(p.suitcase.tablet))
   }else check(p.archive===undefined&&p.refilled===undefined&&p.suitcase===undefined)
   if(p.role==='Baroness')check(!p.deck.some(c=>c.id===delivery)&&!g.pending?.drawn?.some(c=>c.id===delivery))
   if(p.role){
     check(list(p.slots,slotValues(p).length)&&p.slots.every((v,j)=>v===null||['pair','tablet','arrowhead','jewel','draw'].includes(v)||v==='blue'&&j>=2&&!simple(p.role)||v==='ritual'&&j>=2&&p.role==='Mystic'))
     const ownedHere=[...p.hand,...p.deck,...p.play,...(g.active===seat?g.pending?.drawn||[]:[])]
     check(ownedHere.every(c=>c.type!=='leader'||leaderCards[c.id]?.role===p.role))
   }
   idols+=p.idols+p.slots.filter(Boolean).length+(p.offered||0)+(p.sacrificed||0)
   tiles.push(...p.templeTiles)
   for(const zone of [p.hand,p.deck,p.play]){check(list(zone));owned.push(...zone)}
 }
 check(idols===(g.owl?20+owlIdols:16+removed.length+treeTaken))
 check(sameBag(tiles,[...passageTiles,...g.temple.flatMap((t,j)=>t.points?Array(base.temple[j].count-t.count).fill(t.points):[])]))
 check(sameBag([...g.assistants.flat(),...g.rescue,...(g.solo?.removed||[]),...g.players.flatMap(p=>p.assistants.map(a=>a.id).filter(id=>id!==rusty))],[...base.assistants.flat(),...base.rescue]))
 check(sameBag([...g.guardians,...locations.map(l=>l.guardian).filter(Boolean),...g.players.flatMap(p=>p.won.map(w=>w.id))],[...base.guardians,...(base.lizard?[base.lizard.guardian]:[])]))
 check(list(g.market,6)&&list(g.exile)&&list(g.items)&&list(g.artefacts))
 check(g.items.every(id=>catalogue[id]?.type==='item')&&g.artefacts.every(id=>catalogue[id]?.type==='artefact'))
 check(g.market.every((id,j)=>id===null||catalogue[id]?.type===(j<g.staff?'artefact':'item')))
 const starters=new Map(base.players.flatMap(p=>[...p.hand,...p.deck].map(c=>[c.id,c.type])))
 for(const c of owned){
   const type=catalogue[c.id]?.type||starters.get(c.id)||(/^fear-\d+$/.test(c.id)?'fear':null)
   check(typeof c.id==='string'&&type&&c.type===type)
 }
 const ids=[...altarCards,...g.players.flatMap(p=>p.archive||[]),...g.items,...g.artefacts,...g.market.filter(Boolean),...g.exile,...owned.map(c=>c.id)]
 const unique=new Set(ids)
 check(unique.size===ids.length&&sameBag(ids.filter(id=>catalogue[id]),[...[...starters.keys()].filter(id=>catalogue[id]),...base.players.flatMap(p=>p.archive||[]),...base.items,...base.artefacts,...base.market]))
 check(g.exile.every(id=>catalogue[id]||starters.has(id)))
 for(const [id,type] of starters)if(type!=='fear')check(unique.has(id))
 check(g.fear+g.players.reduce((sum,p)=>sum+(p.ritual?.cards||0),0)+owned.filter(c=>c.type==='fear').length===19)
 if(g.done)finalResults(g)
 else check(actions(g).some(a=>!a.free))
 return {n,s,i,order,view,game:g}
}
function legacy(raw,suffix){
 const {n,s,i,order=colours.slice(0,n),view,game}=JSON.parse(raw)
 if(suffix||game)check([4,5,6,7,8].includes(game?.version))
 return validate({n,s,i,order,view:views.includes(view)?view:'Board',game:game?migrate(game):start(n,s,order)})
}
const envelope=position=>({format:'arnak-offline',schema:1,position})
function unpack(data){
 check(data.format==='arnak-offline'&&data.schema===1)
 return validate(data.position)
}
async function digest(position){
 const data=new TextEncoder().encode(JSON.stringify(position))
 const bytes=await crypto.subtle.digest('SHA-256',data)
 return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
}
export async function exportSave(position){
 const copy=validate(structuredClone(position))
 return JSON.stringify({...envelope(copy),savedAt:new Date().toISOString(),checksum:await digest(copy)})
}
export async function readSave(file){
 check(file.size>0&&file.size<=2*1024*1024)
 const data=JSON.parse(await file.text())
 check(typeof data.checksum==='string'&&data.checksum===await digest(data.position))
 return unpack(data)
}

// The mirror duplicates the current position. It is not a turn history.
export function openStore(key,storage=()=>localStorage){
 const slot=key+'-base-v1',mirror=slot+'-mirror'
 let db,expected,position,notice='',blocked=false
 try{
   db=storage()
   expected=db.getItem(slot)
   const spare=db.getItem(mirror)
   if(expected!==null||spare!==null){
     try{position=unpack(JSON.parse(expected))}
     catch{
       position=unpack(JSON.parse(spare))
       notice='Recovered the game from the local safety copy. Export a backup from Saves.'
     }
   }else{
     for(const suffix of ['-temples','-scoring','-research','-cards','-field','']){
       const raw=db.getItem(key+suffix)
       if(raw!==null){position=legacy(raw,suffix);break}
     }
   }
 }catch{
   blocked=true
   notice=expected===undefined?'Browser storage unavailable. Export a backup from Saves before closing this window.':'The saved game could not be opened. This temporary deal will not overwrite it. Restore a backup in Saves or deal a new game.'
 }
 // Other tabs may browse a different seat or view between two moves.
 // Compare the entire last committed envelope apart from those two UI fields.
 function changed(actual){
   if(!db||expected===undefined)return false
   try{
     if(actual===undefined)actual=db.getItem(slot)
     if(actual===expected)return false
     if(!actual||!expected)return true
     function comparable(raw){
       const data=JSON.parse(raw)
       const pos=data.position
       check(data.format==='arnak-offline'&&data.schema===1&&pos.game&&int(pos.i,pos.n-1)&&views.includes(pos.view))
       delete pos.i
       delete pos.view
       return JSON.stringify(data)
     }
     return comparable(actual)!==comparable(expected)
   }catch{return true}
 }
 function commit(current,replace=false){
   if(blocked&&!replace)return notice
   try{
     if(!db||expected===undefined)throw Error()
     const actual=db.getItem(slot)
     if(changed(actual))return 'Another window changed the game. This window is not saving. Export your position or reload to use the current game.'
     const value=JSON.stringify(envelope(current))
     if(value!==actual){
       db.setItem(slot,value)
     }
     expected=value
     blocked=false
     if(db.getItem(mirror)!==value){
       try{db.setItem(mirror,value)}
       catch{return 'Game saved without a safety copy. Export a backup from Saves.'}
     }
     return ''
   }catch{return 'Autosave unavailable. Export a backup from Saves before closing this window.'}
 }
 return {position,notice,commit,changed}
}
