// The Missing Expedition, pp. 3–5 and 10. Standard games only.
export const simple=role=>role==='Prospector'||role==='Traveller'
export const missingRoles=['Journalist','Mechanic','Prospector','Traveller']
export const missingLineup=roles=>roles.includes('Journalist')&&roles.includes('Mechanic')&&roles.every(r=>missingRoles.includes(r))
const decks={
 Prospector:{exploration:3,funding:0,items:['item-3-15','item-3-2']},
 Traveller:{exploration:2,funding:1,items:['item-1-11','item-0-22']}
}
export function simpleLeaderPlan(roles,itemIds,custom=false){
 if(!custom&&(!Array.isArray(roles)||![3,4].includes(roles.length)||
    !roles.includes('Journalist')||!roles.includes('Mechanic')||
    new Set(roles).size!==roles.length||
    !roles.every(role=>['Journalist','Mechanic',...Object.keys(decks)].includes(role))))
   throw RangeError('Simple leaders require the Journalist and Mechanic in a three- or four-player game.')
 const reserved=new Set()
 const starters=roles.map((role,seat)=>{
   const d=decks[role]
   if(!d)return null
   const playerCard=(i,type)=>({id:'p'+(seat+1)+'-'+i,type})
   for(const id of d.items){
     if(itemIds.filter(item=>item===id).length!==1)throw RangeError('Check the starting item supply.')
     reserved.add(id)
   }
   return [playerCard(d.exploration,'exploration'),playerCard(d.funding,'funding'),
     ...d.items.map(id=>({id,type:'item'})),playerCard(4,'fear'),playerCard(5,'fear')]
 })
 // Remove both real cards per simple leader before shuffling the supply.
 return {starters,items:itemIds.filter(id=>!reserved.has(id))}
}
