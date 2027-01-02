import {partsFor,flags,replacements} from './modules.mjs'
import {owlCampNames,owlTemple} from './owl.mjs'
import {spiderSetup} from './spider.mjs'
import {twistedIdols} from '../twisted-art.mjs'
import {tpBonusBag,tpIdolEffects} from './twisted.mjs'
import {dealTree} from './tree.mjs'
import {prepareMachine} from './mechanic.mjs'
import {simple,simpleLeaderPlan} from './simple-leaders.mjs'
import {preparePress} from './journalist.mjs'
import {missingIdols} from '../missing-art.mjs'
import {tracks} from './temples.mjs'
import {initialise,income} from './leaders.mjs'
import {deal} from './deal.mjs'
import {standardOptions,validOptions} from './game-options.mjs'
import {allCards} from './catalogue.mjs'
import {cards} from './cards.mjs'

export const colours=['Blue','Red','Green','Yellow']
// The seat and colour remain the stable identifiers for ownership and artwork.
export const playerLabel=p=>p.name?p.name+' ('+p.colour+')':p.colour
export const idolNames=['Coin','Compass','Tablet','Exile','Upgrade a resource','Refresh an assistant','Fear and arrowhead',...missingIdols.map(([name])=>name),'Refresh a guardian boon','Fear and arrowhead','Coin or compass']
export const idolIndex=id=>id.startsWith('tp-')?11+Number(id.at(-1)):id.startsWith('me-')?7+Number(id.at(-1)):Number(id.at(-1))
export const idolArt=n=>n>=11?'tp-idol-'+(n-11):n>=7?'me-idol-'+(n-7):n===6?'el-idol-6':'idol'+n
export const idolEffects=['coin','compass','tablet','exile','upgrade','refresh','fear arrowhead','draw','idolTile','restoreBoon','fear tablet tablet',...tpIdolEffects]
export const bonusNames=['Exile','Compass','Draw','Upgrade a resource','Coin','Tablet']
export const starting=[[2,0],[1,1],[2,1],[1,2]]
export const campNames=['Two coins','Two compasses','Two tablets','Arrowhead','Discard for a jewel']
// From the foot of the Bird track upwards, left to right. Row one has no bonus.
export const thresholds=tracks.bird.bonuses.flat()
export const distribution={idols:[3,3,3,3,2,2],bonuses:[3,3,3,3,3,3]}
const range=n=>Array.from({length:n},(_,i)=>i)
export function shuffled(values,seed,stream){
  const list=values.slice()
  let state=(seed+Math.imul(stream,0x9e3779b9))>>>0
  for(let i=list.length-1;i>0;i--){
    state=(state+0x6d2b79f5)>>>0
    let x=Math.imul(state^state>>>15,state|1)
    x^=x+Math.imul(x^x>>>7,x|61)
    const j=Math.floor(((x^x>>>14)>>>0)/4294967296*(i+1))
    ;[list[i],list[j]]=[list[j],list[i]]
  }
  return list
}
function bag(counts,types,total,prefix){
  if(!Array.isArray(counts)||counts.length!==types||counts.some(n=>!Number.isInteger(n)||n<1)||
    counts.reduce((a,b)=>a+b,0)!==total)throw RangeError('Check '+prefix+' counts')
  return counts.flatMap((n,i)=>Array(n).fill(prefix+i))
}
export function setup(n,seed,order=colours.slice(0,n),counts=distribution,board='bird',config={}){
  const owl=board==='owl'
  const options={...standardOptions(board,n),...(owl||board==='spider'?{tp:true}:{}),...config,...(config.parts?flags(config.parts):{})}
  if(!validOptions(options,board,n))throw RangeError('Invalid game settings')
  const parts=partsFor(options),rev=options.replacements??replacements(parts)
  const enabled=(key,bit)=>parts[key.replace(/[12-]+$/,'')+'s']&bit
  const elAssist=!!(parts.assistants&1),extended=!!(parts.assistants&6)
  const more=(n,key)=>enabled(key,2)?range(n).map(i=>'me-'+key+i):[]
  const monkey=options.track==='monkey'
  if(!['bird','snake','spider','owl'].includes(board))throw RangeError('Invalid temple')
  const baseItems=Object.keys(cards.item)
  const plan=options.leaders.some(simple)?simpleLeaderPlan(options.leaders,baseItems,!!options.parts||!!options.solo):null
  const players=deal(n,seed,options.leaders,plan?.starters)
  if(order.length!==n||new Set(order).size!==n||order.some(c=>!colours.includes(c)))throw RangeError('Invalid colours')
  const supply={coin:27,compass:27,tablet:16,arrowhead:12,jewel:9}
  players.forEach((p,i)=>{
    const [coin,compass]=starting[i]
    supply.coin-=coin
    supply.compass-=compass
    Object.assign(p,{board,colour:order[i],coin,compass,archaeologists:2,glass:0,book:0})
    if(board==='spider')p.dark=0
    if(owl)Object.assign(p,{passage:null,lantern:null,slots:Array(4).fill(null)})
    if(options.track!==board)p.track=options.track
    if(options.leaders[i])initialise(p,options.leaders[i])
    // Income is already on the round track, outside the common supply.
    for(let r=2;r<=5;r++){
      const token=income(p,r)
      if(token)supply[token]--
    }
  })
  const mix=(arr,id)=>shuffled(arr,seed,id)
  const mechanic=players.find(p=>p.role==='Mechanic')
  if(mechanic)mechanic.machine=prepareMachine(mix)
  const journalist=players.find(p=>p.role==='Journalist')
  if(journalist)journalist.press=preparePress(n,mix)
  const tp=(n,key)=>enabled(key,4)?range(n).map(i=>'tp-'+key+i):[]
  const extra=(n,key)=>enabled(key,1)?range(n).map(i=>'el-'+key+i):[]
  const stack=(n,key,id,added)=>mix([...range(n).map(i=>rev.plane&&key==='site1-'&&i===3?'ss-site1-0':key+i),...(parts.sites&8&&key==='site2-'?['ss-site2-0','ss-site2-1']:[]),...extra(added,key==='guardian'?'guardian-':key),
    ...tp(2,key),...(options.encounters?range(key==='site1-'?4:1).map(i=>'me-'+key+i):[])],id)
  const newCards=(kind,count)=>[...((parts[kind+'s']&8)?range(count).map(i=>'ss-'+kind+'-'+i):[]),
    ...((parts[kind+'s']&16)?range(2).map(i=>'pr-'+kind+'-'+i):[])]
  const items=mix([...(plan?.items??baseItems),...extra(18,'item-'),...more(21,'item-'),...newCards('item',20)],10)
  let artefacts=mix([...Object.keys(cards.artefact).filter(id=>!rev.key||id!=='artefact-1-4'),...(parts.artefacts&1?extra(13,'artefact-').filter(id=>rev.key||id!=='el-artefact-7'):rev.key?['el-artefact-7']:[]),...more(13,'artefact-'),...newCards('artefact',30)],11)
  const overlay=options.encounters?{encounters:{decks:{},discard:[]}}:{}
  if(monkey){
    const fixed=artefacts.findIndex(id=>allCards[id].cost===3)
    if(fixed<0)throw Error('Missing three-compass artefact')
    overlay.monkeyArtefact=artefacts.splice(fixed,1)[0]
    artefacts=mix(artefacts,19)
  }
  const market=[...artefacts.splice(0,1),...items.splice(0,5)]
  const professor=players.find(p=>p.suitcase)
  if(professor)professor.archive=artefacts.splice(0,3)
  const assistants=mix([...range(12).slice(rev.miner?1:0).map(i=>'assistant'+i),...(elAssist?extra(4,'assistant').filter(id=>rev.miner||id!=='el-assistant3'):rev.miner?['el-assistant3']:[]),...more(4,'assistant'),...tp(8,'assistant')],12)
  const rescue=options.track==='snake'?assistants.splice(0,n):[]
  const perStack=extended?Math.floor(assistants.length/3):(options.track==='snake'?3:4)+Number(elAssist)
  const second=perStack+Number(!!(extended)&&assistants.length%3===2)
  const blocked=mix(range(5),13).slice(0,[5,3,0][n-2])
  const meIdols=parts.idols&2?missingIdols.flatMap(([,n],i)=>owl&&i<2?[]:Array(n).fill(idolArt(i+7))):[]
  const idols=mix([...bag(counts.idols,6,16,'idol'),...(parts.idols&4?twistedIdols:[]),...(parts.idols&1?['el-idol-2','el-idol-3','el-idol-6','el-idol-6']:[]),...meIdols],14)
  const guardians=mix([...range(15).map(i=>'guardian'+i),...extra(5,'guardian-'),...more(3,'guardian-'),...tp(4,'guardian-')],18)
  if(owl)overlay.owl={passages:Array(6).fill(null)}
  if(board==='spider')overlay.spider=spiderSetup(n,idols)
  if(options.track==='tree')overlay.tree=dealTree(idols,n)
  if(options.track==='lizard'){
    overlay.lizard={guardian:guardians.shift(),revealed:false,spares:mix(idols.splice(16,4),20),eruptions:[]}
  }
  const siteDecks=[stack(10,'site1-',16,5),stack(6,'site2-',17,3)]
  if(options.track==='waterfall')overlay.waterfall={hidden:siteDecks[0].splice(0,n)}
  const bonuses=mix([...bag(counts.bonuses,6,18,'bonus'),...(parts.bonuses&4?tpBonusBag:[])],15)
  const templeBonuses=owl?[]:bonuses.splice(0,n)
  if(monkey)overlay.monkeyBonuses={3:bonuses.splice(0,n),5:bonuses.splice(0,n)}
  return {
    ...overlay,version:1,options,board,rescue,seed,players,round:1,active:0,supply,
    market,staff:1,items,artefacts,fear:19-2*n,
    assistants:[assistants.splice(0,perStack),assistants.splice(0,second),assistants],
    camps:campNames.map((name,i)=>({name:owl?owlCampNames[i]:board==='spider'&&i===4?'Coin for a jewel':name,blocked:blocked.includes(i)})),
    sites:range(12).map(i=>({level:i<8?1:2,face:idols.shift(),hidden:i<(owl?4:8)?[]:[idols.shift()]})),
    siteDecks,guardians,
    temple:owl?owlTemple(n):[11,6,6,2,2,2].map(points=>({points,count:n})),templeBonuses,
    research:tracks[options.track].bonuses.flat().map(min=>n>=min?{face:bonuses.shift()}:null)
  }
}
