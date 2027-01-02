// Page 9. Assign each printed icon at most once, including on mixed routes.
export const transport=['boot','car','ship','plane']
const covers=(icon,need)=>icon==='plane'||need==='boot'||icon===need
function remove(list,i){return [...list.slice(0,i),...list.slice(i+1)]}
function leftovers(icons,route){
 if(!route.length)return [icons]
 if(icons.length<route.length)return []
 const next=[]
 for(const [i,icon] of icons.entries()){
   if(covers(icon,route[0]))next.push(...leftovers(remove(icons,i),route.slice(1)))
 }
 return next
}
export function travelOptions(sources,route,fixed,description){
 const options=[],seen=new Set()
 function emit(used,spares){
   const label=used.map(x=>x.label).join(' + ')||description
   for(const spare of spares){
     // Boons with matching icons belong to different guardians.
     const key=label+'|'+spare.join(' ')+'|'+used.map(x=>x.identity).join(',')
     if(seen.has(key))continue
     seen.add(key)
     options.push({ids:used.map(x=>x.id),fixed,spare,label:label+(spare.length?' · retain '+spare.join(' + '):'')})
   }
 }
 if(!route.length)emit([],[[]])
 else{
   // The top-right Spider site needs three different printed icons.
   if(route.length===3){
     function combine(start,used,icons){
       const spare=leftovers(icons,route)
       if(spare.length){
         if(!used.some((_,i)=>leftovers(remove(used,i).flatMap(s=>s.icons),route).length))emit(used,spare)
         return
       }
       if(used.length===3)return
       for(let i=start;i<sources.length;i++)combine(i+1,[...used,sources[i]],[...icons,...sources[i].icons])
     }
     combine(0,[],[])
     return options
   }
   const single=sources.map(s=>leftovers(s.icons,route))
   for(const [i,s] of sources.entries()){
     if(single[i].length)emit([s],single[i])
     // All base costs are one or two icons. Do not spend a redundant second source.
     else if(route.length===2)for(let j=i+1;j<sources.length;j++){
       if(!single[j].length)emit([s,sources[j]],leftovers([...s.icons,...sources[j].icons],route))
     }
   }
 }
 return options
}
// A plane discount on a car + ship bridge may cover either icon.
export function discountedRoutes(cost,icons,compasses){
 const due=cost.split(' ')
 while(compasses-->0&&due.includes('compass'))due.splice(due.indexOf('compass'),1)
 let options=[due]
 for(const icon of icons.split(' ').filter(Boolean)){
   options=options.flatMap(route=>{
     const cuts=route.flatMap((need,i)=>transport.includes(need)&&covers(icon,need)?[remove(route,i)]:[])
     return cuts.length?cuts:[route]
   })
 }
 return [...new Set(options.map(a=>a.join(' ')))]
}
