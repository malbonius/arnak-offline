import {cards} from './cards.mjs'
// Cost, printed points and ordered effects. The stable suffix is the scan position.
const items={
 '0-6':[3,1,'coin bottom'],
 '0-8':[2,2,'compass exile'],
 '0-10':[4,2,'tent'],
 '0-11':[2,2,'hook'],
 '0-12':[4,3,'aeroplane'],
 '0-14':[3,3,'brush'],
 '0-15':[3,3,'compass compass','free'],
 '0-16':[3,1,'compass dog'],
 '0-17':[4,1,'precision'],
 '0-18':[2,1,'balloon','exile'],
 '0-22':[1,1,'coin coin','watch'],
 '0-23':[3,3,'compass compass','free'],
 '1-0':[3,1,'draw turtle'],
 '1-2':[1,1,'trowel'],
 '1-9':[4,1,'draw draw'],
 '1-10':[2,2,'rod'],
 '1-11':[1,1,'compass boots'],
 '1-12':[2,2,'parrot'],
 '1-13':[4,1,'compass compass exile'],
 '1-14':[4,1,'revolver'],
 '1-15':[3,1,'coin theodolite'],
 '2-2':[4,1,'coin compass draw'],
 '2-3':[3,1,'journal','exile'],
 '2-4':[3,2,'lantern'],
 '2-6':[3,1,'knife'],
 '2-9':[3,2,'coin compass','chronometer'],
 '2-13':[1,1,'compass compass compass','exile'],
 '2-16':[2,1,'tablet tablet','free'],
 '2-18':[2,1,'whip','exile'],
 '2-19':[2,1,'rope'],
 '2-20':[2,2,'bow'],
 '2-22':[2,2,'tablet exile'],
 '3-2':[1,1,'coin compass','free'],
 '3-4':[4,1,'binoculars'],
 '3-8':[3,1,'draw ostrich'],
 '3-15':[1,1,'coin coin','free'],
 '3-19':[2,1,'airdrop','exile'],
 '3-23':[1,1,'pickaxe'],
 '4-0':[2,1,'trap','exile'],
 '4-1':[2,1,'draw draw draw','exile']
}
const artefacts={
 '0-1':[4,1,'staff'],
 '0-2':[4,2,'monkey'],
 '0-4':[4,3,'coin draw'],
 '0-5':[3,1,'draw exile'],
 '0-7':[4,2,'obsidian'],
 '0-9':[3,1,'coin wine'],
 '0-13':[2,1,'sundial'],
 '1-3':[3,2,'fear coin coin coin coin'],
 '1-4':[3,2,'key'],
 '1-6':[2,1,'blade'],
 '1-8':[4,2,'flight return'],
 '1-16':[3,1,'coin coin exile'],
 '1-17':[4,2,'coin coin coin upgrade'],
 '2-1':[2,1,'fear jewel'],
 '2-8':[4,2,'exile dog'],
 '2-10':[4,1,'club'],
 '2-11':[4,2,'arrowhead exile'],
 '2-12':[3,1,'shell'],
 '2-14':[4,1,'skull'],
 '2-15':[4,1,'drum'],
 '2-17':[3,2,'coin coin coconut'],
 '2-23':[4,1,'fear coin tablet tablet tablet'],
 '3-1':[4,2,'crown'],
 '3-3':[3,1,'sandals'],
 '3-5':[2,1,'horn'],
 '3-6':[4,2,'hammer salvage'],
 '3-10':[3,1,'idolResearch'],
 '3-12':[2,1,'draw'],
 '3-13':[3,1,'stone'],
 '3-14':[4,2,'stars'],
 '3-17':[3,1,'arrowhead mask'],
 '3-18':[3,1,'coin coin upgrade'],
 '3-20':[4,1,'fear arrowhead arrowhead'],
 '3-22':[3,2,'refresh'],
 '4-4':[4,2,'crystal']
}
export const catalogue={}
for(const [type,table] of Object.entries({item:items,artefact:artefacts})){
 for(const [suffix,[cost,points,effect,mode='main']] of Object.entries(table)){
   const id=type+'-'+suffix
   catalogue[id]={id,type,name:cards[type][id],cost,points,effect,mode,currency:type==='item'?'coin':'compass'}
 }
}
export const freeItem=def=>['free','freeExile','watch','chronometer'].includes(def.mode)
export const price=(def,n=def.cost)=>n===0?'free':def.mixed?n+' coins / compasses in any mix':n+' '+def.currency+(n===1?'':def.type==='item'?'s':'es')

// Expedition Leaders, in scan order. Index 7 in the artefact sheet replaces Stone Key.
const additions={
 item:[
  ['Tool Box',3,1,'toolbox','car ship'],
  ['Cat',3,2,'coin cat','car'],
  ['Army Belt',4,1,'belt','car ship'],
  ['Shovel',1,1,'shovel','car car'],
  ['Camera',4,2,'camera','ship ship'],
  ['Sieve',1,1,'coin drawDiscard drawDiscard','car'],
  ['Coffee',3,1,'compass refresh','car'],
  ['Parachute',1,1,'compass parachute','plane'],
  ['Landing Net',2,1,'coin coin net','ship ship','free'],
  ['Crowbar',2,1,'crowbar','ship'],
  ['Iron Rations',2,1,'rations','car car'],
  ['Airship',3,2,'compass compass','plane plane','free'],
  ['Little Monkey',1,1,'coin coin little','boot boot','free'],
  ['Hammock',3,2,'hammock','ship'],
  ['First Aid Kit',2,1,'aid','car ship'],
  ['Fountain Pen',2,2,'coin tablet','ship','free'],
  ['Hand Lens',2,1,'lens','car'],
  ['Goat',1,1,'draw goat','boot boot']
 ],
 artefact:[
  ['Cape of Dawn',3,1,'cape'],
  ['Friendship Medallion',4,2,'friendship'],
  ['Guardian’s Lute',3,1,'draw restoreBoon'],
  ['Cursed Idol',2,1,'fear idolBenefit'],
  ['Guardian’s Fang',3,2,'fang'],
  ['Rod of Division',4,2,'division'],
  ['Divine Riders',2,1,'tablet tablet riders'],
  ['Stone Key',3,2,'key'],
  ['Pedestal',3,1,'pedestal'],
  ['One-Eyed Statue',4,2,'statue'],
  ['Pathfinder’s Hat',2,1,'hat'],
  ['Ruby Candleholder',2,1,'exile coin'],
  ['Stone Candleholder',2,1,'exile tablet']
 ]
}
export const allCards={...catalogue}
for(const [type,rows] of Object.entries(additions)){
 rows.forEach(([name,cost,points,effect,icons='plane',mode='main'],i)=>{
   const id='el-'+type+'-'+i
   allCards[id]={id,type,name,cost,points,effect,icons,mode,currency:type==='item'?'coin':'compass'}
 })
}

import {registerCards} from './missing-cards.mjs'
registerCards(allCards)
import {shipmentCards} from './shipment.mjs'
Object.assign(allCards,shipmentCards)
