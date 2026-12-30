// The columns in each row run left to right. Source: both supplied board scans.
// Links list the destination columns for each source column one row below.
// No entry means all columns are connected.
export const tracks={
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
   name:'Snake Temple',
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
export const trackFor=x=>tracks[x.board??'bird']
