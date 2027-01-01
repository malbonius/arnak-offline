import {art} from './artwork.mjs'
import {rightSide,positions,widgets,widgetArt,installed,rusty} from './engine/mechanic.mjs'

// The scanned wheel has the ship at twelve o’clock. A 135° turn places it
// at lower right and points the central arrow upwards, as on the player aid.
function wheel(m,{make,img,button},fit){
 const frame=make('div','machineWheel')
 if(art['me-wheel']){
   const face=img('me-wheel','')
   face.style.transform='rotate('+(135+90*m.turns)+'deg)'
   face.className='wheelFace'
   frame.append(face)
 }else frame.append(make('span','wheelText','Machine'))
 for(const [j,id] of m.slots.entries()){
   const enabled=!id&&fit
   const slot=enabled?button(positions[j],()=>fit(j),'wheelSpace fitHere'):make('span','wheelSpace')
   slot.style.setProperty('--pos',j)
   if(id){
     const key=widgetArt(id)
     slot.title=positions[j]+' · '+widgets[id][0]
     if(art[key])slot.append(img(key,slot.title))
     else slot.textContent=id
   }else if(!enabled)slot.classList.add('vacant')
   frame.append(slot)
 }
 return frame
}
export function attachMachine(mat,p,ui){
 const tap=ui.button('',()=>ui.ability(),'wheelTap')
 tap.setAttribute('aria-label','Open the machine · '+installed(p.machine)+' gold widgets')
 tap.append(wheel(p.machine,ui))
 mat.append(tap)
}
export function machinePanel(g,p,opts,ui){
 const {make,img,box,button,inspect,dispatch,panel,option}=ui
 const m=p.machine,q=p===g.players[g.active]?g.pending:null
 const fitting=q?.kind==='widget',gear=['goldGear','silverGear'].includes(q?.op)
 const selected=fitting&&q.selected
 const [a,b]=rightSide(m)
 const gold=m.slots[1],enabled=gear&&q.op==='goldGear'&&gold
 const subtitle=fitting?(selected?widgets[selected][0]+' · Tap an empty space.':'Keep one of this pair. The other leaves the game.')+
    (q.pair===1?' Rusty has joined your team.':''):gear?(enabled?'Use the gold widget or both silver effects in either order.':q.op==='goldGear'?'The right space is empty. Choose one silver effect.':'Choose one silver effect on the right.'):'Gold widgets · '+installed(m)+'/4'
 panel(fitting||gear?q.title:'Mechanic · Machine',subtitle)
 const layout=make('div','workshop'),controls=make('div','wheelActions')
 const diagram=wheel(m,ui,selected?i=>dispatch('fitWidget:'+i):null)
 layout.append(diagram,controls);box.append(layout)
 if(fitting){
   if(selected){
     const preview=make('div','widgetPreview')
     if(art[widgetArt(selected)])preview.append(img(widgetArt(selected),'Selected widget'))
     preview.append(make('strong','',widgets[selected][0]))
     controls.append(preview)
     const grid=make('div','fitGrid')
     for(const a of opts.filter(a=>a.id.startsWith('fitWidget:'))){
       const i=Number(a.id.at(-1))
       grid.append(button(positions[i],()=>dispatch(a.id)))
     }
     controls.append(grid,button('Change widget',()=>dispatch('changeWidget'),'wide'))
   }else{
     const grid=make('div','widgetPair')
     for(const a of opts){
       const card=button('',()=>dispatch(a.id),'widgetChoice')
       if(art[a.image])card.append(img(a.image,''))
       card.append(make('span','',a.label))
       grid.append(card)
     }
     controls.append(grid)
   }
   controls.append(make('p','sub','The top space moves to the right on the next rotation.'))
   return
 }
 controls.append(make('p','flag','Right side · '+a+' and '+b))
 if(gear){
   for(const action of opts){
     const pick=button('',()=>dispatch(action.id),'option'+(action.image?' gold':''))
     if(art[action.image])pick.append(img(action.image,''))
     pick.append(make('span','',action.label))
     controls.append(pick)
   }
   return
 }
 controls.append(make('p','sub','Each gear turns the machine clockwise by one space before you choose.'))
 for(const [j,id] of m.slots.entries())if(id){
   const label=positions[j]+' · '+widgets[id][0]
   const view=button('',()=>inspect(widgetArt(id),label),'option')
   if(art[widgetArt(id)])view.append(img(widgetArt(id),''))
   view.append(make('span','',label))
   controls.append(view)
 }
 if(!g.done){
   const left=['I','III','V','Teamwork'].filter((_,j)=>m.pairs[j]&&(j!==3||!g.exile.includes('me-starter-7')))
   if(left.length)controls.append(make('p','sub','Pairs remaining · '+left.join(' / ')))
   if(g.round<3)controls.append(make('p','sub','Rusty joins in round III.'))
   for(const action of opts)if(action.id==='assist:'+rusty||action.id.startsWith('leader:'))option(action)
 }
}
