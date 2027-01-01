import {twistedLayout} from './engine/twisted-setup.mjs'
import {sets} from './art-index.mjs'
import {enablePinch} from './pinch.mjs'
import {art} from './artwork.mjs'
import {idolNames,idolIndex,bonusNames} from './engine/setup.mjs'

const $=s=>document.querySelector(s)
const names={idolTokenBack:'Face-down idol',researchBack:'Face-down research bonus',
 'tp-tile-1':'1-point Owl tile','tp-tile-5':'5-point Owl tile','tp-tile-10':'10-point Owl tile',
 'tp-tablet':'Dark tablet','tp-idol-2':'Coin or compass','tp-idol-1':'Fear and arrowhead',
 'tp-idol-0':'Refresh a guardian boon',templeStone:'2-point tile',templeSilver:'6-point tile',templeGold:'11-point tile'}
function name(id){
 if(names[id])return names[id]
 if(/^(?:(?:el|me)-idol-|idol)\d$/.test(id))return idolNames[idolIndex(id)]+' idol'
 if(/^bonus\d$/.test(id))return bonusNames[+id.at(-1)]+' bonus'
 for(const set of Object.values(sets))if(set.parts[id])return set.parts[id].label.replace(/ × \d+$/,'')
 return id
}
export function initTwisted({draft,make,button,img,inspect}){
 const dialog=$('#tpPreview'),surface=$('#tpSurface'),panel=$('#tpFacts')
 let side='spider',pieces=true,view='fit'
 const tabs=[...dialog.querySelectorAll('[data-side]')],views=[...dialog.querySelectorAll('[data-region]')]
 const mark=()=>views.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.region===view)))
 function frame(region){
   view=region
   mark()
   const scene=surface.querySelector('.scene')
   if(!scene)return
   const w=surface.clientWidth,h=parseFloat(getComputedStyle(surface).maxHeight)
   const size=view==='fit'?Math.min(w,h):view==='zoom'?w*3:Math.max(w*2,h)
   scene.style.width=size+'px'
   surface.scrollTo(view==='research'?size:view==='zoom'?(size-w)/2:0,view==='island'?size:0)
 }
 enablePinch(surface,()=>{view='manual';mark()})
 function draw(){
   const {n,seed,order,config}=draft()
   const deal=twistedLayout(side,n,seed,order,config),owl=side==='owl',board='tp-'+side
   tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.side===side)))
   $('#tpMeta').textContent=n+' expeditions · Seed '+seed+' · Setup preview only'
   $('#tpPieces').textContent=pieces?'Hide pieces':'Show pieces'
   $('#tpTools').hidden=!art[board]
   surface.replaceChildren()
   panel.replaceChildren()
   if(art[board]){
     const scene=make('div','scene')
     const base=img(board,name(board))
     base.className='tpBase'
     scene.append(base)
     const pct=x=>x/1110*100+'%'
     if(pieces)for(const piece of deal.pieces){
       const {id,x,y,w,h,count}=piece
       const label=name(id)+(count>1?' · '+count+' in stack':'')
       const b=button('',()=>inspect(id,label,'Twisted Paths · '+name(board)+' · Setup preview'),'piece tpPiece')
       b.title=label
       b.setAttribute('aria-label',label)
       Object.assign(b.style,{left:pct(x),top:pct(y),width:pct(w),height:pct(h)})
       if(art[id])b.append(img(id,label))
       else {b.classList.add('unavailable');b.textContent='?'}
       if(count>1)b.append(make('span','badge',count))
       scene.append(b)
     }
     surface.append(scene)
     frame(view==='manual'?'fit':view)
   }
   if(!art[board]||pieces&&deal.pieces.some(p=>!art[p.id])){
     panel.append(make('p','flag',!art[board]?'Import Twisted Paths to see this board.':'A question mark indicates missing artwork. Check the packs for your selected supply.'),
       button('Open artwork',()=>{$('#art').click();$('#twistedPack').closest('section').scrollIntoView({block:'start'})},'wide'))
   }
   const facts=make('div','tpSummary')
   const total=kind=>deal.pieces.filter(p=>p.kind===kind).reduce((sum,p)=>sum+p.count,0)
   for(const [amount,label] of [[total('idol')+total('hidden'),'Idols on board'],[total('bonus'),'Visible bonuses'],
     [total('temple'),'Temple tiles'],owl?[n,'Lanterns']:[total('tablet'),'Dark tablets']]){
     const cell=make('div')
     cell.append(make('strong','',amount),make('span','',label))
     facts.append(cell)
   }
   panel.append(facts)
   if(owl){
     const row=make('div','tpLanterns')
     for(const id of deal.lanterns)if(art[id])row.append(img(id,name(id)))
     if(row.childElementCount)panel.append(row)
     panel.append(make('p','','Keep a lantern on each player board. The four middle sites each have two idols and cost two extra coins.'),
       make('p','sub','Owl tiles left in the box · '+[1,5,10].map(v=>deal.tilesLeft[v]+' × '+v+' VP').join(' / ')))
     if(config.parts.idols&2)panel.append(make('p','sub','Owl excludes the draw and 2-point tile idols from The Missing Expedition.'))
   }else panel.append(make('p','','Place '+n+' dark tablets on each of the seven spaces. Leave all five altars empty.'),
     make('p','sub','The four dark effects require an archaeologist to arrive. Resolve the dark effect before revealing a new guardian.'))
   panel.append(make('p','sub','Selected supply · '+deal.sites[0]+' level I sites · '+deal.sites[1]+' level II sites · '+deal.guardians+' guardians · '+deal.assistants+' assistants'))
 }
 for(const b of tabs)b.onclick=()=>{side=b.dataset.side;draw()}
 for(const b of views)b.onclick=()=>frame(b.dataset.region)
 $('#tpPieces').onclick=()=>{
   const mode=view,scene=surface.querySelector('.scene'),w=scene?.style.width,x=surface.scrollLeft,y=surface.scrollTop
   pieces=!pieces
   draw()
   if(w){surface.querySelector('.scene').style.width=w;surface.scrollTo(x,y);view=mode;mark()}
 }
 $('#showTwisted').onclick=()=>{
   if(!$('#seed').reportValidity())return
   if(!art['tp-'+side]&&art['tp-owl'])side='owl'
   view='fit'
   pieces=true
   dialog.showModal()
   draw()
   dialog.scrollTop=0
 }
 $('#import').addEventListener('close',()=>{if(dialog.open)draw()})
 dialog.addEventListener('close',()=>surface.replaceChildren())
}
