import {attachMachine} from './machine-ui.mjs'
import {installed} from './engine/mechanic.mjs'
import {attachPapers} from './press-ui.mjs'
import {unlocked,written} from './engine/journalist.mjs'
import {snacks,snackArt,snackLabel,slotValues,fearSlot,pileSize} from './engine/paths.mjs'
import {art,reference} from './artwork.mjs'
import {roleKey,boardArt,roleArt,blueBenefit,placed,canDeliver} from './engine/leaders.mjs'

const guide={
 Mechanic:'The wheel turns clockwise before each choice. Use one silver effect, or with a gold gear and an installed widget, choose its effect or both silver effects.',
 Journalist:'Pay one travel icon at an occupied island site to write. Use Investigation for features. Fill each newspaper from the top. Your notebook can lead the glass by one row.',
 Explorer:'Move again by spending a snack and paying for travel. The snack marks the whole site for you alone. The compass snack arrives in round III.',
 Mystic:'Exiled Fear goes to the ritual pile. Exile a starter for its ritual effect or use a blue slot as your main action. Slots 1 and 3 give Fear.',
 Captain:'Call on a specialist once per round to copy a silver supply assistant. The worker stays here until the next round and does not count towards Transmission.',
 Falconer:'Advance once each round, including round I. Return for any unlocked benefit. Site activations use your main action. Spend an unused guardian boon to advance instead.',
 Baroness:'Gain 1 coin each round after the first. Play Special Delivery when you buy or gain an item to put it in hand. It returns before the next deal, even from exile.',
 Professor:'Buy artefacts from your archive or the card row. The first time you empty the archive, refill it and pack 1 compass. Pack a compass in rounds II and IV and a tablet in III and V.'
}
export const roleLabel=p=>({
 Mechanic:'Machine · '+(p.machine?installed(p.machine):0)+'/4',Journalist:'Articles · '+(p.press?.ready.length||0),Explorer:'Snacks',Mystic:'Rituals · '+pileSize(p),
 Captain:p.specialist?'Specialist used':'Specialist',Falconer:'Eagle · '+p.eagle+'/4',
 Professor:'Archive · '+p.archive?.length,Baroness:'Special Delivery'
})[p.role]
export const caseText=p=>'Suitcase · '+p.suitcase.compass+' compass'+(p.suitcase.compass===1?'':'es')+' · '+p.suitcase.tablet+' tablet'+(p.suitcase.tablet===1?'':'s')
const rewards=['At rest','Coin','Tablet and plane','Level I site','Level II site']
const positions=[[55,60],[64,72],[73,68],[76,49],[78,23]]
export function leaderBoard(p,game,container,ui){
 const {make,button,img,tile,inspect,hues,canSlot,idolMenu,legal,ability}=ui
 const key=boardArt(p),captain=p.role==='Captain'
 const passed=game.passed.includes(p.seat-1)
 const falcon=p.role==='Falconer',prof=!!p.suitcase
 const explorer=!!p.snacks,mystic=!!p.ritual
 const count=explorer?snacks.filter(i=>(i||game.round>=3)&&p.snacks[i]===null).length:0
 const ready=p.machine?legal.some(a=>a.id.startsWith('leader:')||a.id==='assist:me-rusty'||a.id.startsWith('chooseWidget:')):p.press?legal.some(a=>/^(write|publish):/.test(a.id)):explorer?count>0&&!passed:mystic?legal.some(a=>a.id.includes(':ritual')):prof?legal.some(a=>p.archive.includes(a.image)&&a.id.startsWith('buy:')):
   captain||falcon?legal.some(a=>a.id.startsWith(captain?'specialist:':'eagle:')):canDeliver(p)&&!passed
 const statusText=p.machine?installed(p.machine)+' gold fitted · '+(game.round<3?'Rusty in round III':'Rusty on board'):p.press?written(p.press)+' written · '+p.press.ready.length+' ready':explorer?count+' unused snack'+(count===1?'':'s')+(game.round<3?' · third in III':''):
   mystic?pileSize(p)+' Fear in ritual pile':captain?placed(p)+' placed · '+p.archaeologists+' in camp':falcon?rewards[p.eagle]:
   prof?caseText(p):canDeliver(p)?'Special Delivery in hand':game.round===5?'Special Delivery spent':'Delivery returns next round'
 const info=make('div','roleInfo')
 const ref=roleKey(p)+'-aid-'+p.role.toLowerCase()+'-1'
 const help=button('Player aid',()=>art[ref]?reference(ref):inspect(null,p.role,guide[p.role]))
 if(art[roleArt(p)])help.prepend(img(roleArt(p),p.role))
 info.append(help)
 if(art['el-reference-1'])info.append(button('Icons',()=>reference('el-reference-1')))
 const use=button(roleLabel(p),ability,ready?'available':'')
 use.title=guide[p.role]
 info.append(use)
 container.append(info)
 const mat=make('div','mat leaderMat'+(p.machine?' mechanicMat':p.press?' journalistMat':mystic?' mysticMat':explorer?' explorerMat':''))
 mat.style.setProperty('--colour',hues[p.colour])
 const note=statusText+' · Blue slots · '+blueBenefit(p)
 if(art[key]){
   const face=tile(key,p.role+' board',note)
   face.className='matFace'
   mat.append(face)
   if(p.deck.length&&art.back)mat.append(Object.assign(img('back','Deck'),{className:'pile'}))
   for(let j=0;j<p.slots.length;j++){
     const filled=p.slots[j],label='Slot '+(j+1)+(j>=2?' · blue':'')+' · '+slotValues(p)[j]+' VP if empty'+(fearSlot(p,j)?' · gain Fear':'')
     const slot=!filled&&canSlot&&unlocked(p,j)?button('',()=>idolMenu(j),'roleSlot open'):make('span','roleSlot')
     slot.setAttribute('aria-label',label)
     slot.title=label
     if(p.machine)slot.style.left=(25.65+j*5.45)+'%'
     else if(p.press){
       slot.style.left=[25.3,30.9,36.5,94.7,94.7][j]+'%'
       if(j>=3)slot.style.top=(j===3?25:51)+'%'
       if(!unlocked(p,j))slot.classList.add('notOpen')
     }else slot.style.left=(mystic?49.1+j*5.7:34.75+j*7.45)+'%'
     if(filled&&art.idolTokenBack)slot.append(img('idolTokenBack','Used idol'))
     else if(filled)slot.textContent='Used'
     mat.append(slot)
   }
   const hot=button('',ability,'abilityHit'+(ready?' available':''))
   hot.setAttribute('aria-label',captain?'Call on a specialist':falcon?'Eagle track · '+rewards[p.eagle]:roleLabel(p))
   if(explorer){
     hot.classList.add('snackHit')
     for(const i of snacks){
       if(!i&&game.round<3||p.snacks[i]!==null)continue
       const token=art[snackArt(i)]?img(snackArt(i),snackLabel[i]):make('span','',snackLabel[i].split(' ')[0])
       token.style.top=(i*35.6)+'%'
       hot.append(token)
     }
   }else if(mystic){
     hot.classList.add('ritualHit')
     if(pileSize(p)&&art.fear)hot.append(img('fear','Ritual pile'))
     hot.append(make('strong','',String(pileSize(p))))
   }else if(captain){
     hot.classList.add('specialistHit')
     if(p.specialist)hot.append(make('i','worker'+(p.grey==='specialist'?' grey':'')))
   }else if(falcon){
     hot.classList.add('eagleHit')
     const [x,y]=positions[p.eagle]
     if(art['el-eagle']){
       const bird=img('el-eagle','Eagle at '+rewards[p.eagle])
       bird.className='flightToken'
       bird.style.left=x+'%';bird.style.top=y+'%'
       mat.append(bird)
     }
   }else if(p.machine)attachMachine(mat,p,ui)
   else if(p.press)attachPapers(mat,p.press,ui)
   else hot.classList.add(prof?'archiveHit':'deliveryHit')
   if(!p.press&&!p.machine)mat.append(hot)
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
 status.append(make('strong','',passed?'Passed':statusText))
 status.append(make('span','sub',p.slots.filter(Boolean).length+' slots used · '+p.deck.length+' in deck'))
 if(prof&&art['el-suitcase']){
   const token=button('',ability,'caseToken')
   token.append(img('el-suitcase',caseText(p)))
   tray.append(token)
 }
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
