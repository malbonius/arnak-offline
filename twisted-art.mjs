// Twisted Paths, standard play. The silver and gold scans use matching file numbers.
const silver=[[936,1157],[929,1166],[931,1165],[929,1168],[923,1169],[926,1170],[933,1165],[930,1163]]
const gold=[[941,1175],[939,1170],[942,1172],[937,1176],[947,1176],[939,1177],[936,1172],[937,1176]]
export const twistedIdols=['idol0','idol1','idol2','idol3','idol4','tp-idol-0','tp-idol-1',...Array(3).fill('tp-idol-2')]
export const twistedBonuses=['Coin or compass','Refresh a guardian boon','Use a silver supply assistant']
export const owlStock={1:12,5:8,10:4}
export function registerTwisted(set,file){
 const add=(name,dim,id,label,group,width)=>{
   file(set,name,dim)('tp-'+id,label,group,width?[width,Math.round(width*dim[1]/dim[0])]:dim)
 }
 const pair=(a,b)=>{
   set.parts['tp-'+a].reverse='tp-'+b
   set.parts['tp-'+b].reverse='tp-'+a
 }
 for(const side of ['Spider','Owl'])add('temple'+side+'.png',[2048,2048],side.toLowerCase(),side+' Temple','Main board')
 pair('spider','owl')
 add('darkTablets.png',[331,421],'tablet','Dark tablet × 28','Temple pieces')
 for(const colour of ['Blue','Red','Green','Yellow'])
   add('lantern'+colour+'.png',[346,498],'lantern-'+colour,colour+' lantern','Temple pieces')
 for(const [points,h] of [[1,606],[5,682],[10,754]])
   add('owlTemple'+points+'.png',[818,h],'tile-'+points,points+' VP × '+owlStock[points],'Temple pieces',540)
 const sheet=file(set,'idolsTwistedPaths1.png',[1533,624])
 ;['Refresh a guardian boon','Fear and arrowhead','Coin or compass × 3'].forEach((label,i)=>
   sheet('tp-idol-'+i,label,'Idols and bonuses',[511,624],[511*i,0,511,624]))
 twistedBonuses.forEach((name,i)=>{
   const w=i?560:554
   add('researchBonusTP'+(i+1)+'.jpg',[w,w],'bonus-'+i,name+' × 2','Idols and bonuses',368)
 })
 for(const [i,h] of [422,422,421,423].entries())
   add('guardianTP'+(i+1)+'.png',[423,h],'guardian-'+i,'Guardian '+(i+1),'Guardians and sites')
 for(const level of [1,2])for(const i of [1,2]){
   // The supplied second level I scan omits the level number in its filename.
   const number=level===1&&i===2?'':level
   add('siteTileLevel'+number+'TP'+i+'.png',level===1?[348,441]:[417,476],
     'site'+level+'-'+(i-1),'Level '+(level===1?'I':'II')+' · Site '+i,'Guardians and sites')
 }
 silver.forEach((dim,i)=>{
   const prefix='assistantTP'+(i+1)
   add(prefix+'.png',dim,'assistant'+i,'Silver assistant '+(i+1),'Assistants',520)
   add(prefix+'Gold.png',gold[i],'gold-assistant'+i,'Gold assistant '+(i+1),'Assistants',520)
   pair('assistant'+i,'gold-assistant'+i)
 })
}
