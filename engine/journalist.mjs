// The Missing Expedition, pp. 5–7. Each newspaper has two pairs and a final action.
// IDs run across the top row, then the middle, then the bottom of each face.
import {tracks} from './temples.mjs'
import {occupants} from './paths.mjs'

const free=(label,effect)=>({label,effect,free:true})
const main=(label,effect,cost)=>({label,effect,cost,free:false})
export const papers={
 '1a':[free('Coin and use a face-up idol','coin pressIdol'),free('Tablet','tablet'),
   main('Buy an artefact for 1 less','pressArtefact'),free('Two compasses','compass compass'),
   main('Pay a compass for two arrowheads','arrowhead arrowhead','compass')],
 '1b':[free('Coin and tablet','coin tablet'),free('Compass','compass'),
   free('Use a face-up idol','pressIdol'),main('Buy an artefact for 2 less','templeBuy'),
   main('Compass and arrowhead','compass arrowhead')],
 '2a':[free('Coin and boot','coin boot'),free('Compass','compass'),
   free('Refresh a guardian boon','restoreBoon'),main('Spend a guardian boon for a jewel','jewel','boon'),
   main('Pay a boot to overcome a guardian','club','boot')],
 '2b':[free('Compass and boot','compass boot'),free('Coin','coin'),
   free('Refresh a guardian boon','restoreBoon'),main('Discard a card for a jewel','jewel','discard'),
   main('Pay a compass to overcome a guardian','club','compass')],
 '3a':[main('Buy an item for 2 less','gear'),free('Exile a card','exile'),
   free('Draw a card','draw'),free('Upgrade twice','upgrade upgrade'),main('Jewel','jewel')],
 '3b':[free('Exile up to two cards','exile exile'),main('Buy an item for 1 less','pressItem'),
   free('Upgrade a resource','upgrade'),free('Draw from the bottom','bottom'),main('Three tablets','tablet tablet tablet')],
 '4a':[free('Arrowhead','arrowhead'),free('Tablet','tablet'),
   free('Draw a card','draw'),free('Refresh an assistant','refresh'),main('Buy an artefact for 3 less','throneBuy')],
 '4b':[free('Draw from the bottom','bottom'),main('Discard a card for an arrowhead','arrowhead','discard'),
   free('Compass','compass'),free('Two tablets','tablet tablet'),main('Buy an artefact for 2 less and draw','templeBuy draw')]
}
export const paperArt=id=>'me-newspaper-'+id
export const articleArt=id=>'me-article-'+id
export const rowOf=i=>Math.floor(i%5/2)
export const paperAt=(press,i)=>press.papers[Math.floor(i/5)]
export const actionAt=(press,i)=>papers[paperAt(press,i)][i%5]
export const written=press=>press.ready.length+press.printed.filter(Boolean).length
export const openRow=(press,i)=>{
 const start=i-i%5
 return press.printed.slice(start,start+2*rowOf(i)).every(Boolean)
}
export const rowTotal=(press,row)=>press.printed.filter((id,i)=>id&&rowOf(i)===row).length
export const unlocked=(p,slot)=>!p.press||slot<3||slot>=5||rowTotal(p.press,slot-3)===4
export function preparePress(n,mix){
 const ids=mix(Array.from({length:15},(_,i)=>i+1),42)
 const faces=mix([1,2,3,4],43).slice(0,2).map((id,i)=>id+mix(['a','b'],44+i)[0])
 return {papers:faces,printed:Array(10).fill(null),sites:ids.slice(0,12),features:ids.slice(12,n===2?15:14),ready:[]}
}
// Articles follow their site position, even after an eruption. They never replenish.
export function checkPress(p,initial,check){
 const a=p.press
 if(!initial){check(a===undefined);return}
 const same=(x,y)=>Array.isArray(x)&&x.length===y.length&&x.every((id,i)=>id===y[i])
 check(a&&same(a.papers,initial.papers)&&Array.isArray(a.sites)&&a.sites.length===12&&a.sites.every((id,i)=>id===null||id===initial.sites[i]))
 check(Array.isArray(a.features)&&same(a.features,initial.features.slice(initial.features.length-a.features.length)))
 check(Array.isArray(a.ready)&&Array.isArray(a.printed)&&a.printed.length===10)
 check(a.printed.every((id,i)=>id===null||Number.isInteger(id)&&id>0&&id<=15&&openRow(a,i)))
 const used=[...a.ready,...a.printed.filter(Boolean)]
 const expected=[...initial.sites.filter((id,i)=>!a.sites[i]),...initial.features.filter(id=>!a.features.includes(id))]
 check(same(used.sort(),expected.sort()))
 check(p.slots.every((id,i)=>!id||unlocked(p,i)))
}

export function journalistCard(g,p,api,d,play,gain,interrupt){
 switch(d.name){
 case 'Interview':
   play('interview','Gain a coin and optionally rotate a supply assistant',()=>{
     api.change(g,'coin')
     if(g.assistants.some(stack=>stack.length>1))interrupt(g,'interview')
   })
   break
 case 'Exploration':gain('compass');break
 case 'Reporting':{
   const total=written(p.press)
   if(total>=5)play('report','Gain a coin and a tablet',()=>{api.change(g,'coin');api.change(g,'tablet')})
   else{
     gain('coin')
     if(total>=2)gain('tablet')
   }
   break
 }
 case 'Investigation':
   play('investigate','Gain a compass'+(p.press.features.length?' and optionally pay a plane for a feature':''),()=>{
     api.change(g,'compass')
     if(p.press.features.length)interrupt(g,'feature')
   })
   break
 }
}
export const articleCosts=(g,i)=>[...new Set(tracks[g.board].travel[i].split(' '))]
export function pressActions(g,p,api,add,interrupt,begin,canFight){
 const a=p.press
 g.sites.forEach((s,i)=>{
   if(!a.sites[i]||!occupants(s).includes(g.active))return
   const target={type:'article',i,label:'Write the article · Site '+(i+1),note:'Free action · pay one printed travel value.'}
   const seen=new Set()
   for(const cost of articleCosts(g,i))for(const pay of api.payments(g,{cost})){
     // The same plane can cover either half of a mixed route.
     const key=JSON.stringify([pay.ids,pay.spare])
     if(seen.has(key))continue
     seen.add(key)
     add('write:'+i+':'+seen.size,target.label+' · '+pay.label,()=>{
       api.pay(g,pay)
       a.ready.push(a.sites[i]);a.sites[i]=null
     },articleArt(a.sites[i]),true,false,{target:{...target,cost},pay})
   }
 })
 if(!a.ready.length)return
 a.printed.forEach((id,i)=>{
   if(id||!openRow(a,i))return
   const {label,effect,free,cost}=actionAt(a,i)
   if(!free&&(g.pending||g.main))return
   if(effect==='club'&&!canFight())return
   const offer=(suffix,pay,detail='',image=paperArt(paperAt(a,i)))=>{
     add('publish:'+i+':'+suffix,'Publish · '+label+detail,()=>{
       if(!free)begin(g)
       pay()
       a.printed[i]=a.ready.shift()
       if(rowOf(i)<2&&rowTotal(a,rowOf(i))===4)api.log(g,'Newspapers · unlocked blue slot '+(4+rowOf(i)))
       interrupt(g,effect)
     },image,free)
   }
   if(cost==='discard'){
     for(const c of p.hand)offer(c.id,()=>p.play.push(api.take(p.hand,c.id)),' · '+api.cardName(c),api.artId(p,c))
   }else if(cost==='boon'){
     for(const w of p.won)if(!w.used)offer(w.id,()=>{w.used=true},' · '+api.guardian(w.id).boon,w.id)
   }else if(cost==='boot'){
     api.payments(g,{cost}).forEach((pay,j)=>{
       const id=pay.ids[0],card=p.hand.find(c=>c.id===id)
       offer(j,()=>api.pay(g,pay),' · '+pay.label,card?api.artId(p,card):p.won.find(w=>w.id===id)?.id)
     })
   }else if(cost!=='compass'||p.compass)offer('use',()=>{if(cost)api.change(g,cost,-1)})
 })
}
export function pressChoice(g,p,api,option,assistantText){
 const q=g.pending
 if(q.op==='interview'){
   for(const stack of g.assistants)if(stack.length>1){
     const [id]=stack
     option('Move '+assistantText(id,false)+' to the bottom',()=>stack.push(stack.shift()),id)
   }
 }else if(q.op==='feature'&&p.press.features.length){
   const target={type:'feature',label:'Write a feature article',note:'Investigation · pay one plane',cost:'plane'}
   for(const pay of api.payments(g,target))option('Pay one plane · '+pay.label,()=>{
     api.pay(g,pay)
     p.press.ready.push(p.press.features.shift())
   },null,false,{target,pay})
 }
}
