// Map the four supply choices onto the existing save format.
export const content=key=>({pool:['both','el'].includes(key)?'el':'base',me:['both','me'].includes(key)})
export const supplyKey=({pool,me})=>me?(pool==='el'?'both':'me'):pool
export function withTrack(key,track){
 const settings=content(key)
 if(['monkey','lizard'].includes(track))settings.pool='el'
 if(['tree','waterfall'].includes(track))settings.me=true
 return supplyKey(settings)
}
// Expose only the inventory. Neither the draw order nor individual copy IDs
// are written into the viewer.
export function deckGroups(p,artId,cardName){
 const groups=new Map()
 for(const c of p.deck){
   const image=artId(p,c),name=cardName(c),key=image+'|'+name
   if(!groups.has(key))groups.set(key,{name,image,count:0})
   groups.get(key).count++
 }
 return [...groups.values()].sort((a,b)=>a.name.localeCompare(b.name,'en')||a.image.localeCompare(b.image))
}
export function boardChoices(options){
 const groups=new Map()
 for(const a of options){
   if(a.free)continue
   const target=a.trip?.target
   const key=a.where||(['camp','site'].includes(target?.type)?target.type+':'+target.i:null)
   if(!key)continue
   if(!groups.has(key))groups.set(key,[])
   groups.get(key).push(a)
 }
 return groups
}
