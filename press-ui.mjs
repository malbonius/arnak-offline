import {art} from './artwork.mjs'
import {written,articleArt,paperArt,actionAt,rowTotal,openRow,articleCosts} from './engine/journalist.mjs'

const sides=['Left','Right']
const positions=[[0,0,50,37],[50,0,50,37],[0,37,50,39],[50,37,50,39],[13,76,74,24]]
function position(b,j){
 const [x,y,w,h]=positions[j]
 Object.assign(b.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'})
}
export function attachPapers(mat,a,{make,button,img,ability}){
 a.papers.forEach((face,k)=>{
   const b=button('',()=>ability(k),'paperMini')
   b.style.left=(66.85+k*15.25)+'%'
   b.setAttribute('aria-label','Open '+sides[k].toLowerCase()+' newspaper')
   if(art[paperArt(face)])b.append(img(paperArt(face),''))
   else b.textContent=sides[k]
   a.printed.slice(k*5,k*5+5).forEach((id,j)=>{
     if(!id)return
     const token=make('span','printMark')
     if(art[articleArt(id)])token.append(img(articleArt(id),''))
     else token.textContent='Used'
     position(token,j);b.append(token)
   })
   mat.append(b)
 })
 a.features.forEach((id,i)=>{
   if(!art[articleArt(id)])return
   const token=img(articleArt(id),'Feature article')
   token.className='featureToken'
   token.style.left=(69.6+i*7.5)+'%'
   mat.append(token)
 })
}
export const reportingText=a=>written(a)>=5?'coin and tablet':written(a)>=2?'coin or tablet':'coin'
const has=(opts,i)=>opts.filter(o=>o.id.startsWith('publish:'+i+':'))
const headlines=['Top left','Top right','Middle left','Middle right','Bottom']
export function pressPanel(g,p,opts,k,{make,button,img,panel,box,option,inspect,write,back}){
 const a=p.press,face=a.papers[k],image=paperArt(face)
 const active=p===g.players[g.active]&&!g.done
 const show=side=>pressPanel(g,p,opts,side,{make,button,img,panel,box,option,inspect,write,back})
 const summary=written(a)+' written · '+a.ready.length+' ready · '+a.features.length+' features left'
 panel('Journalist · Newspapers',summary)
 if(!active)box.append(make('p','flag','Viewing '+(p.name||p.colour)))
 if(a.ready.length){
   const crate=make('div','articleCrate')
   for(const id of a.ready)if(art[articleArt(id)])crate.append(img(articleArt(id),'Written article'))
   if(crate.childElementCount)box.append(crate)
 }
 for(const [i,id] of a.sites.entries()){
   if(!id||!active)continue
   const choices=opts.filter(o=>o.id.startsWith('write:'+i+':'))
   if(choices.length)box.append(button('Write at site '+(i+1)+' · '+articleCosts(g,i).join(' or '),()=>write(i,()=>show(k)),'gold wide'))
 }
 const tabs=make('div','paperTabs')
 for(const side of [0,1]){
   const used=a.printed.slice(5*side,5*side+5).filter(Boolean).length
   const tab=button(sides[side]+' · '+used+'/5',()=>show(side))
   tab.setAttribute('aria-pressed',String(side===k))
   tabs.append(tab)
 }
 box.append(tabs)
 function reason(i){
   if(a.printed[i])return 'Published'
   if(!openRow(a,i))return rowName(i)
   if(!active)return 'Viewing only'
   if(!a.ready.length)return 'Write an article first'
   if(!actionAt(a,i).free&&(g.main||g.pending))return 'Requires an unused main action'
   return 'No eligible target or payment'
 }
 function rowName(i){return i%5===4?'Fill the middle row first':'Fill the top row first'}
 function review(i){
   const act=actionAt(a,i),choices=has(opts,i)
   panel(sides[k]+' newspaper · '+headlines[i%5],(act.free?'Free':'Main')+' action · '+act.label)
   if(choices.length){
     box.append(make('p','flag','Use one written article. This space can only be used once.'))
     for(const o of choices)option(o)
   }else box.append(make('p','flag',reason(i)))
   box.append(button('Back to newspapers',()=>show(k),'wide'))
 }
 if(art[image]){
   const paper=make('div','pressFace')
   paper.append(img(image,sides[k]+' newspaper'))
   positions.forEach((_,j)=>{
     const i=5*k+j,id=a.printed[i],ready=has(opts,i).length
     const b=button('',()=>review(i),'printMark'+(ready?' canPrint':!id&&!openRow(a,i)?' locked':''))
     position(b,j)
     b.title=headlines[j]+' · '+actionAt(a,i).label+(ready?'':' · '+reason(i))
     b.setAttribute('aria-label',b.title)
     if(id)b.append(art[articleArt(id)]?img(articleArt(id),'Published'):make('span','','Published'))
     paper.append(b)
   })
   box.append(paper)
   box.append(button('Inspect newspaper',()=>inspect(image,sides[k]+' newspaper'),'wide'))
 }
 for(let j=0;j<5;j++){
   const i=k*5+j,act=actionAt(a,i)
   const b=button((act.free?'Free':'Main')+' · '+act.label,()=>review(i),'place')
   b.disabled=!has(opts,i).length
   b.append(make('span','sub',headlines[j]+(b.disabled?' · '+reason(i):' · Publish')))
   box.append(b)
 }
 const progress=row=>rowTotal(a,row)===4?'open':rowTotal(a,row)+'/4'
 box.append(make('p','flag','Blue slots · Top '+progress(0)+' · Middle '+progress(1)))
 box.append(make('p','sub','Reporting · '+reportingText(a)+'. Write features with Investigation. The notebook may lead the glass by one row.'))
 box.append(button('Back',back,'wide'))
}
