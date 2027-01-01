import {owlTrack} from './owl.mjs'
import {spiderTrack} from './spider.mjs'
import {treeTrack} from './tree.mjs'
import {waterfallTrack} from './waterfall.mjs'
// The columns in each row run left to right. Source: both supplied board scans.
// Links list the destination columns for each source column one row below.
// No entry means all columns are connected.
export const tracks={
 owl:owlTrack,spider:spiderTrack,tree:treeTrack,waterfall:waterfallTrack,
 lizard:{
   name:'Lizard Temple',arrivals:[28,26,25,24],
   bridges:[
     ['boot tablet tablet','boot arrowhead','boot compass compass'],
     ['compass jewel','tablet jewel'],
     ['arrowhead arrowhead','jewel','tablet tablet arrowhead'],
     ['coin compass tablet'],['arrowhead jewel'],
     ['tablet tablet idol','boot coin jewel'],['tablet arrowhead arrowhead'],['jewel jewel']
   ],
   links:{2:[[0],[0,1],[1]],3:[[0,1],[1,2]]},
   // No bonus in the middle of row 3. Rows 5 and 7 share a pool across the row.
   bonuses:[[],[2,2],[2,5,2],[2],[3,2,2,4],[],[3,2,2,4],[]],
   shared:[5,7],
   rows:{
     glass:['coinOrCompass','coinOrCompass','coin coin','draw','compass','compass','fear fear','templeBonus'],
     book:['recruit','recruit','templeBuy','promote','promote','volcano','club']
   },
   scores:{glass:[0,1,2,3,4,8,12,20],book:[0,0,1,3,3,7,10,13]},
   costs:['coin compass tablet','jewel','tablet arrowhead']
 },
 monkey:{
   name:'Monkey Temple',
   // Row 3 has two bridges to one space. Row 4 has two notebook steps.
   bridges:[
     ['compass tablet tablet','jewel','compass arrowhead'],
     ['coin jewel','compass tablet arrowhead','tablet jewel'],
     ['car arrowhead','ship tablet tablet'],
     ['tablet tablet arrowhead','jewel','tablet arrowhead'],
     ['coin tablet jewel'],['discard jewel','compass tablet arrowhead'],
     ['plane arrowhead arrowhead','plane tablet jewel'],['coin coin tablet jewel']
   ],
   links:{2:[[0],[0,1],[1,2]],3:[[0],[0,1],[1]],7:[[0],[0,1]]},
   bonuses:Array.from({length:8},()=>[]),
   rows:{
     glass:['coin','rotate','compass','fixedArtefact','compass','train','compass','templeBonus'],
     book:['recruit','train','coin coin coin','train','compass','binoculars','refreshPair','draw']
   },
   scores:{glass:[0,1,3,4,5,8,9,15],book:[0,0,0,1,2,4,7,9,16]},
   costs:['coin tablet tablet','jewel','coin arrowhead']
 },
 bird:{
   name:'Bird Temple',
   bridges:[
     ['compass arrowhead','jewel'],['jewel','tablet arrowhead'],['tablet tablet arrowhead'],
     ['coin tablet arrowhead','tablet jewel','arrowhead arrowhead'],['coin jewel'],
     ['compass jewel','tablet tablet arrowhead'],['coin tablet arrowhead','tablet jewel'],['coin compass jewel']
   ],
   links:{2:[[0,1],[1]],7:[[0],[0,1]]},
   bonuses:[[],[2,2],[4],[2,2,2],[4],[2,2],[3,3],[]],
   rows:{
     glass:['coin','compass','compass','compass','compass','draw','compass','templeBonus'],
     book:['recruit','recruit','promote','promote','compass compass compass','freeArtefact','club']
   },
   scores:{glass:[0,1,2,4,6,9,12,16],book:[0,0,1,2,4,6,8,12]},
   costs:['coin tablet tablet','jewel','compass arrowhead'],
   travel:['car','car','ship','ship','car','car','ship','ship','car car','car car','ship ship','ship ship']
 },
 snake:{
   name:'Snake Temple',shared:[7],
   bridges:[
     ['compass tablet tablet','jewel'],['coin compass arrowhead','tablet jewel','arrowhead arrowhead'],
     ['tablet tablet arrowhead','coin jewel'],['idol'],['arrowhead arrowhead','tablet jewel'],
     ['tablet jewel','compass tablet tablet tablet'],['coin tablet arrowhead'],['compass arrowhead jewel']
   ],
   links:{2:[[0,1],[1,2]],3:[[0],[0,1],[1]],6:[[0,1],[1]]},
   bonuses:[[],[2,3,2],[2,2],[],[4,4],[2,2],[2,3,2],[]],
   rows:{
     glass:['coin','coin coin','draw','rescue','promote','fear','fear','templeBonus'],
     book:['recruit','exile','promote','freeArtefact','refresh','draw','jewel']
   },
   scores:{glass:[0,1,2,3,4,5,10,15],book:[0,0,3,4,5,8,12,15]},
   costs:['compass tablet tablet','jewel','coin arrowhead'],
   travel:['car','car','ship','ship','car','boot boot','plane','ship','car car','boot plane','car ship','ship ship']
 }
}
for(const t of Object.values(tracks)){
 const [a,b,c]=t.costs
 t.stacks=[a+' '+b+' '+c,a+' '+b,b+' '+c,a,b,c]
 let next=0
 t.indices=t.bonuses.map(row=>row.map(()=>next++))
}
export const trackFor=x=>tracks[x.options?.track??x.track??x.board??'bird']
export function bookLimit(p){
 // Preliminary Findings counts printed rows. Both detour steps occupy row 4.
 if(p.board==='owl')return Math.min(9,Math.max(p.glass,p.lantern||0)+Number(p.role==='Journalist'))
 const row=Math.min(7,p.glass+Number(p.role==='Journalist'))
 return row+Number(['monkey','waterfall'].includes(p.track)&&row>=4)
}
export const tokenRow=(p,token)=>p[token]-Number(['monkey','waterfall'].includes(p.track)&&token==='book'&&p.book>=5)
export const bookPosition=p=>['monkey','waterfall'].includes(p.track)&&[4,5].includes(p.book)?(p.book===4?'4a':'4b'):tokenRow(p,'book')
