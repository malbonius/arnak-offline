import {art,reference} from './artwork.mjs'
import {roleArt,blueBenefit,placed} from './engine/leaders.mjs'

const rewards=['At rest','Coin','Tablet and plane','Level I site','Level II site']
const positions=[[55,60],[64,72],[73,68],[76,49],[78,23]]
export function leaderBoard(p,game,container,ui){
 const {make,button,img,tile,inspect,hues,canSlot,idolMenu,legal,ability}=ui
 const key='el-board-'+p.role.toLowerCase(),captain=p.role==='Captain'
 const passed=game.passed.includes(p.seat-1)
 const prefix=captain?'specialist:':'eagle:'
 const ready=legal.some(a=>a.id.startsWith(prefix))
 const info=make('div','roleInfo')
 const ref='el-aid-'+p.role.toLowerCase()+'-1'
 const help=button('Player aid',()=>art[ref]?reference(ref):inspect(null,p.role,captain?
   'Call on a specialist once per round to copy a silver supply assistant. The worker stays here until the next round and does not count towards Transmission.':
   'Advance once each round, including round I. Return for any unlocked benefit. Site activations use your main action. Spend an unused guardian boon to advance instead.'))
 if(art[roleArt(p)])help.prepend(img(roleArt(p),p.role))
 info.append(help)
 if(art['el-reference-1'])info.append(button('Icons',()=>reference('el-reference-1')))
 const use=button(captain?(p.specialist?'Specialist used':'Specialist'):'Eagle · '+p.eagle+'/4',ability,ready?'available':'')
 use.title=captain?'Call on a specialist':rewards[p.eagle]
 info.append(use)
 container.append(info)
 const mat=make('div','mat leaderMat')
 mat.style.setProperty('--colour',hues[p.colour])
 const note=(captain?placed(p)+' placed · '+(p.specialist?'Specialist used':'Specialist unused'):'Eagle · '+rewards[p.eagle])+' · Blue slots · '+blueBenefit(p)
 if(art[key]){
   const face=tile(key,p.role+' board',note)
   face.className='matFace'
   mat.append(face)
   if(p.deck.length&&art.back)mat.append(Object.assign(img('back','Deck'),{className:'pile'}))
   for(let j=0;j<4;j++){
     const filled=p.slots[j],label='Slot '+(j+1)+(j>=2?' · blue':'')+' · '+(j+1)+' VP if empty'
     const slot=!filled&&canSlot?button('',()=>idolMenu(j),'roleSlot open'):make('span','roleSlot')
     slot.setAttribute('aria-label',label)
     slot.title=label
     slot.style.left=(34.75+j*7.45)+'%'
     if(filled&&art.idolTokenBack)slot.append(img('idolTokenBack','Used idol'))
     else if(filled)slot.textContent='Used'
     mat.append(slot)
   }
   const hot=button('',ability,'abilityHit'+(ready?' available':''))
   hot.setAttribute('aria-label',captain?'Call on a specialist':'Eagle track · '+rewards[p.eagle])
   if(captain){
     hot.classList.add('specialistHit')
     if(p.specialist)hot.append(make('i','worker'+(p.grey==='specialist'?' grey':'')))
   }else{
     hot.classList.add('eagleHit')
     const [x,y]=positions[p.eagle]
     if(art['el-eagle']){
       const bird=img('el-eagle','Eagle at '+rewards[p.eagle])
       bird.className='flightToken'
       bird.style.left=x+'%';bird.style.top=y+'%'
       mat.append(bird)
     }
   }
   mat.append(hot)
   container.append(mat)
 }
 const tray=make('div','campTray')
 tray.style.setProperty('--colour',hues[p.colour])
 const tent=make('div','roleTent')
 const side='el-'+(passed?'night-':'day-')+p.colour
 if(art[side])tent.append(img(side,p.colour+(passed?' night':' day')+' tent'))
 else tent.append(make('span','',passed?'Passed':p.colour))
 tent.title=p.archaeologists+' in camp'
 for(let j=0;j<p.archaeologists;j++){
   const grey=captain&&!p.grey&&j===p.archaeologists-1
   const worker=make('i','worker'+(grey?' grey':''))
   worker.style.left=(50+(j-(p.archaeologists-1)/2)*29-13)+'%'
   tent.append(worker)
 }
 tray.append(tent)
 const status=make('div','leaderStatus')
 status.append(make('strong','',passed?'Passed':captain?placed(p)+' placed · '+p.archaeologists+' in camp':rewards[p.eagle]))
 status.append(make('span','sub',p.slots.filter(Boolean).length+' slots used · '+p.deck.length+' in deck'))
 tray.append(status)
 if(p.seat===game.first+1&&art.startPlayer)tray.append(img('startPlayer','Starting player'))
 if(p.idols){
   const b=canSlot?button('',()=>idolMenu(),'reserveIdol'):make('span','reserveIdol')
   b.setAttribute('aria-label',(canSlot?'Use an idol · ':'Idols · ')+p.idols)
   if(art.idolTokenBack)b.append(img('idolTokenBack','Idol'))
   b.append(String(p.idols))
   tray.append(b)
 }
 container.append(tray)
 return art[key]?mat:null
}
