// The Missing Expedition, in private pack order. Printed English titles match the scans.
// Each row has price, victory points, travel (items only), effect and optional timing.
const items=[
 [2,1,'car','notes'],[3,2,'plane plane','return'],[1,1,'ship ship','compass refresh','exile'],
 [2,1,'plane ship','diary'],[2,1,'car ship','radio'],[3,2,'car','saddle'],
 [2,1,'ship','bottom compass compass','exile'],[1,1,'car','weapon'],
 [3,1,'car car','wicker'],[3,2,'ship ship','compass tablet spectacles'],
 [2,2,'ship ship','compass dinghy','free'],[3,1,'car','loupe'],
 [2,1,'plane car','exile compass plane','freeExile'],[2,2,'car car','compass motorcycle','free'],
 [2,1,'ship','calming'],[3,3,'car','coin compass helmet','free'],
 [3,1,'boot boot','walking'],[1,1,'car car','confused'],
 [1,1,'ship','bottom'],[1,1,'ship','coin coin cursed'],[1,1,'plane','gift','exile']
]
const artefacts=[
 [4,2,'owl'],[3,1,'blessing'],[4,2,'dusk'],[3,1,'arrowhead'],[2,1,'coin coin'],
 [3,2,'branch'],[4,2,'jewel origin'],[3,1,'arrowhead magnetic'],[3,1,'hatchling'],
 [4,1,'statuette'],[3,1,'draw tablet feather'],[3,1,'lantern calendar'],[1,1,'egg']
]
export const handVariants={
 'ss-artefact-18':['draw and use a gold supply assistant','draw wine'],
 'me-artefact-3':['gain an artefact','freeArtefact'],
 'me-artefact-4':['refresh up to three guardian boons','gong'],
 'me-artefact-12':['gain a coin and overcome a guardian at your location','coin club']
}
import {sheets} from '../missing-art.mjs'
export function registerCards(catalogue){
 const titles=sheets.flatMap(row=>row[3]).filter(name=>!name.startsWith('+'))
 for(const [type,rows] of Object.entries({item:items,artefact:artefacts})){
   const names=titles.filter(name=>name.startsWith('*')===(type==='artefact')).map(name=>name.replace(/^\*/,''))
   rows.forEach(([cost,points,...fields],i)=>{
     const id='me-'+type+'-'+i
     const icons=type==='item'?fields.shift():'plane'
     const [effect,mode='main']=fields
     catalogue[id]={id,type,cost,points,icons,effect,mode,name:names[i],currency:type==='item'?'coin':'compass'}
   })
 }
}
