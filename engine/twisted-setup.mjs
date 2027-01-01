// Initial public layout only. A preview never enters the live game or its save.
import {ensureParts,idolTotal} from './modules.mjs'
import {setup,distribution,shuffled} from './setup.mjs'
import {missingIdols} from '../missing-art.mjs'
import {tpBonusBag} from './twisted.mjs'
import {twistedIdols,owlStock} from '../twisted-art.mjs'

const repeat=(id,n)=>Array(n).fill(id)
const bag=(prefix,counts)=>counts.flatMap((n,i)=>repeat(prefix+i,n))
export function twistedSupply(side,{pool='base',me=false}={}){
 if(!['spider','owl'].includes(side))throw RangeError('Select a Twisted Paths board')
 const idols=[...bag('idol',distribution.idols),...twistedIdols]
 if(pool==='el')idols.push('el-idol-2','el-idol-3','el-idol-6','el-idol-6')
 if(me)missingIdols.forEach(([,count],i)=>{
   // Owl p. 6 excludes draw and take a 2-point tile.
   if(side!=='owl'||i>1)idols.push(...repeat('me-idol-'+i,count))
 })
 return {idols,bonuses:[...bag('bonus',distribution.bonuses),...tpBonusBag]}
}

// Centre positions on a square 1110-unit rendering of each supplied board.
// Rows run from the camps upwards. Bonus coordinates include minimum seats.
export const spiderStarts=[713,756,798,840]
const layout={
 spider:{
  sites:[[78,756],[213,716],[346,746],[474,749],[74,565],[208,551],[337,577],[480,580],[72,364],[206,353],[340,343],[470,369]],
  camps:[[79,969],[183,950],[304,953],[415,949],[514,969]],
  bonuses:[[604,757],[947,757],[715,661],[1035,661],[1035,561],[741,370,3],[809,370],[897,370],[965,370,4]],
  market:[76,210,346,483,617,754],y:149
 },
 owl:{
  sites:[[79,846],[215,836],[349,845],[480,845],[102,604],[229,601],[353,603],[490,603],[103,376],[232,368],[358,369],[483,382]],
  camps:[[83,1080],[193,1063],[305,1056],[418,1055],[518,1074]],
  bonuses:[[738,916,3],[692,568],[953,565],[797,480],[844,480,4],[899,300],[950,300,3]],
  market:[105,235,365,495,625,755],y:159
 }
}
// Owl Temple p. 6. The top has two separate 1-point piles and an idol stack.
export function owlLayout(n){
 const stack=n===4?3:2
 const tiles=[
   [1,796,1005],[1,989,1005],[5,992,918],[5,772,827],[10,995,827],
   [1,793,654],[5,987,654],[10,827,568],[5,826,394],[5,988,394],
   [1,627,858],[1,993,768],[1,636,685],[5,1003,499],
   [1,856,217,stack],[1,996,217,stack],[5,894,170],[5,961,170],[10,931,112]
 ]
 if(n>=3)tiles.push([10,848,745])
 const idols=[[928,215,stack],[750,319,1]]
 if(n>=3)idols.push([710,319,1])
 const left={...owlStock}
 for(const [value,,,amount=1] of tiles)left[value]-=amount
 return {tiles,idols,left}
}
export function twistedLayout(side,n,seed,order,config={}){
 if(![2,3,4].includes(n)||!Number.isInteger(seed)||seed<0||seed>4294967295)throw RangeError('Check player count and seed')
 const supply=twistedSupply(side,config)
 // Use the ordinary deal for shared public information only. In particular,
 // do not bring in another temple's bonus stacks, research track or costs.
 const {pool='base',me=false,staff='standard',encounters=false,leaders=Array(n).fill(null)}=config
 const parts=config.parts&&ensureParts(config.parts,side,n)
 const shared=parts?setup(n,seed,order,distribution,side,{parts,staff,encounters,leaders}):setup(n,seed,order,distribution,'bird',{pool,me,staff,encounters,leaders})
 const map=layout[side],owl=side==='owl',pieces=[]
 const add=(id,x,y,w,h,count=1,kind='piece')=>pieces.push({id,x,y,w,h,count,kind})
 const idols=parts?[...shared.sites.flatMap(s=>[s.face,...s.hidden]),...repeat(null,idolTotal(parts.idols,side)-(owl?20:16))]:shuffled(supply.idols,seed,14)
 const bonuses=parts?[...shared.templeBonuses,...shared.research.filter(Boolean).map(r=>r.face)]:shuffled(supply.bonuses,seed,15)
 const concealed=(x,y,n=1)=>{
   if(idols.splice(0,n).length!==n)throw Error('Insufficient idols')
   add('idolTokenBack',x,y,29,35,n,'hidden')
 }
 shared.market.forEach((id,i)=>add(id,map.market[i],map.y,owl?96:101,141,1,'market'))
 add(staff==='red'?'el-staff':'staff',(map.market[0]+map.market[1])/2,map.y,30,120)
 shared.camps.forEach((c,i)=>{if(c.blocked)add('block',...map.camps[i],43,26)})
 map.sites.forEach(([x,y],i)=>{
   const pair=i>=(owl?4:8)
   add(idols.shift(),x+(pair?15:0),y,29,35,1,'idol')
   if(pair)concealed(x-15,y)
 })
 let tilesLeft=null
 if(owl){
   const plan=owlLayout(n)
   tilesLeft=plan.left
   for(const [points,x,y,count=1] of plan.tiles)add('tp-tile-'+points,x,y,56,points===1?42:points===5?47:52,count,'temple')
   for(const pile of plan.idols)concealed(...pile)
 }else{
   shared.players.forEach((p,i)=>add('glass'+p.colour,spiderStarts[i],1044,18,21,1,'glass'))
   for(let i=0;i<7;i++)add('tp-tablet',84+i*79,1041,62,77,n,'tablet')
   for(const [id,x,y,h] of [['Gold',978,120,41],['Silver',945,168,34],['Silver',1012,168,34],
     ['Stone',912,208,29],['Stone',978,208,29],['Stone',1046,208,29]])add('temple'+id,x,y,65,h,n,'temple')
   bonuses.splice(0,n)
   add('researchBack',1084,287,40,40,n,'hiddenBonus')
 }
 for(const [x,y,min=2] of map.bonuses)if(n>=min)add(bonuses.shift(),x,y,39,39,1,'bonus')
 const lanterns=owl?shared.players.map(p=>'tp-lantern-'+p.colour):[]
 return {side,n,seed,pieces,lanterns,tilesLeft,idolsLeft:idols.length,bonusesLeft:parts?18+(parts.bonuses?6:0)-shared.templeBonuses.length-shared.research.filter(Boolean).length:bonuses.length,
   assistants:shared.assistants.flat().length+(parts?0:8),guardians:shared.guardians.length+(parts?0:4),
   sites:shared.siteDecks.map(deck=>deck.length+(parts?0:2))}
}
