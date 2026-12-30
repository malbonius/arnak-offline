import {setup,colours,idolNames,bonusNames} from './engine/setup.mjs'
import {cards} from './engine/cards.mjs'
import {initArt,art} from './artwork.mjs'
import {views,regions,market,sites,camps,temple,research,resources} from './layout.mjs'
const $=s=>document.querySelector(s)
const key=location.pathname.replace(/index\.html$/,'')+'arnak-opening'
const hues={Blue:'#599cde',Green:'#7aba79',Yellow:'#efd05b',Red:'#e46f65'}
const labels={...cards.item,...cards.artefact,coin:'Coins',compass:'Compasses',jewel:'Jewels',arrowhead:'Arrowheads',tablet:'Tablets'}
const make=(tag,cls='',txt='')=>Object.assign(document.createElement(tag),{className:cls,textContent:txt})
function button(label,fn,cls=''){
  const b=make('button',cls,label)
  b.onclick=fn
  return b
}
function img(id,alt=''){
  const el=new Image()
  el.src=art[id]
  el.alt=alt
  return el
}
function inspect(id,label,note=''){
  const look=$('#look')
  look.replaceChildren(make('h2','',label))
  if(art[id])look.append(img(id,label))
  look.append(make('p','',note))
  $('#detail').showModal()
}
function tile(id,label,note='',caption=false){
  const b=button(label,()=>inspect(id,label,note),'tile')
  b.setAttribute('aria-label',label)
  if(art[id]){
    b.replaceChildren(img(id,label))
    if(caption)b.append(make('span','',label))
  }else b.classList.add('fallback')
  return b
}
let state={n:2,s:42,i:0,order:colours.slice(0,2),view:'Board'},game,zoom=false
try{
  const saved=JSON.parse(localStorage.getItem(key))
  if(saved&&Number.isInteger(saved.i)&&saved.i>=0&&saved.i<saved.n){
    const order=saved.order||colours.slice(0,saved.n)
    setup(saved.n,saved.s,order)
    state={n:saved.n,s:saved.s,i:saved.i,order,view:views.includes(saved.view)?saved.view:'Board'}
  }
}catch{}
game=setup(state.n,state.s,state.order)
function save(){
  try{localStorage.setItem(key,JSON.stringify(state))}
  catch{$('#network').textContent='Setup cannot be saved'}
}
function render(){
  save()
  $('#banner').hidden=!!art.board
  $('#active').textContent='Round I  ·  '+game.players[0].colour+' starts'
  $('#meta').textContent=state.n+' players  ·  Seed '+state.s
  $('#views').replaceChildren(...views.map(v=>{
    const b=button(v,()=>{state.view=v;zoom=false;render();$('#surface').scrollTo(0,0)})
    b.setAttribute('aria-pressed',state.view===v)
    return b
  }))
  $('#players').replaceChildren(...game.players.map(({colour},i)=>{
    const b=button(colour,()=>{state.i=i;renderPlayer();save()})
    b.style.setProperty('--colour',hues[colour])
    return b
  }))
  renderPlayer()
  renderSurface()
}
function renderPlayer(){
  const p=game.players[state.i],e=$('#expedition')
  Array.from($('#players').children).forEach((el,i)=>el.setAttribute('aria-pressed',i===state.i))
  const heading=make('div','heading')
  heading.append(make('h3','',p.colour+' expedition'),make('span','sub',p.seat===1?'Starting player':'Seat '+p.seat))
  const stats=make('div','stats')
  for(const [id,label] of [['coin','coin'],['compass','compass']]){
    const t=make('span')
    if(art[id])t.append(img(id))
    t.append(p[id]+' '+label+(p[id]===1?'':id==='coin'?'s':'es'))
    stats.append(t)
  }
  stats.append(make('span','','·  2 archaeologists'))
  e.replaceChildren(heading,stats)
  if(art.board){
    const mat=tile('player'+p.colour,p.colour+' player board','Two archaeologists in camp. One card remains face down in the deck.')
    mat.className='mat'
    const pile=img('back','One card in deck')
    pile.className='pile'
    mat.append(pile)
    mat.style.setProperty('--colour',hues[p.colour])
    for(let i=0;i<2;i++){
      const worker=make('i','worker')
      worker.style.left=(48+i*12)+'%'
      mat.append(worker)
    }
    for(const [j,id] of [...Array(p.coin).fill('coin'),...Array(p.compass).fill('compass')].entries()){
      const resource=img(id,id)
      resource.className='crate'
      resource.style.left=(32+j*7.5)+'%'
      mat.append(resource)
    }
    if(p.seat===1){
      const marker=img('startPlayer','Starting player')
      marker.className='marker'
      mat.append(marker)
    }
    e.append(mat)
  }
  const h=make('div','hand')
  for(const card of p.hand){
    const i=Number(card.id.split('-')[1])
    const label=['Funding','Funding','Exploration','Exploration','Fear','Fear'][i]+' · '+(i>=4?'Boot':i%2?'Ship':'Car')
    h.append(tile(i>=4?'fear':p.colour.toLowerCase()+i,label,p.colour+' · Opening hand'))
  }
  e.append(make('p','sub','Opening hand  ·  5 cards  /  1 in deck'),h)
}
function renderSurface(){
  const surface=$('#surface'),hint=$('#hint'),view=state.view
  $('main').classList.toggle('handOnly',view==='Hand')
  surface.replaceChildren()
  hint.replaceChildren()
  if(view==='Hand'){
    surface.hidden=true
    hint.append(make('span','','Select a colour to inspect its opening hand.'))
    return
  }
  surface.hidden=false
  if(view==='Market'||!art.board){listing(view,surface);return}
  const [left,top,w,h]=regions[view]
  const scene=make('div','scene')
  scene.style.aspectRatio=w+'/'+h
  if(zoom)scene.style.width='185%'
  const base=img(view==='Supply'?'supply':'board',view)
  base.className='base'
  Object.assign(base.style,{position:'absolute',width:(view==='Supply'?660:700)*100/w+'%',left:-100*left/w+'%',top:-100*top/h+'%'})
  scene.append(base)
  function piece(id,label,x,y,width,note='',badge='',height=0){
    const b=button('',()=>inspect(id,label,note),'piece')
    b.setAttribute('aria-label',label)
    b.title=label
    Object.assign(b.style,{left:100*(x-left)/w+'%',top:100*(y-top)/h+'%',width:width*100/w+'%'})
    if(id)b.append(img(id))
    else{b.classList.add('hot');b.style.height=height*100/h+'%'}
    if(badge)b.append(make('span','badge',badge))
    scene.append(b)
    return b
  }
  if(view==='Board'){
    for(const [x,id,name,count] of [[51,'back','Artefacts',game.artefacts.length],[350,'fear','Fear',game.fear],[648,'back','Items',game.items.length]])
      piece(id,name+' · '+count,x,68,85,'Cards remaining in the supply.',count)
    game.market.forEach((id,i)=>piece(id,labels[id],market[i],236,87,i?'Item':'Artefact'))
    piece('staff','Moon staff',110,223,31,'Round I · One artefact and five items.')
  }
  if(view==='Board'||view==='Island'){
    game.sites.forEach(({face,hidden,level},i)=>{
      const [x,y]=sites[i]
      const note='Level '+(level===1?'I · One face-up idol.':'II · One face-up and one face-down idol.')
      if(hidden.length)piece('idolTokenBack','Face-down idol',x-17,y,31,note)
      piece(face,idolNames[Number(face.slice(-1))]+' idol',x+(level===2?17:0),y,31,note)
    })
    game.camps.forEach(({name,blocked},i)=>{
      const [x,y,bx,by]=camps[i]
      piece('',name,x,y,76,blocked?'One space available. The double-boot space is blocked.':'Both spaces available.',null,106)
      if(blocked)piece('block','Blocked · '+name,bx,by,39,'The double-boot space is unavailable for this game.')
    })
  }
  if(view==='Board'||view==='Research'){
    game.temple.forEach(({points,count},i)=>{
      const id=points===11?'templeGold':points===6?'templeSilver':'templeStone'
      piece(id,points+' points · '+count+' tiles',...temple[i],57,'Temple stack',count)
    })
    piece('', 'Lost Temple bonuses',672,458,34,'One face-down tile per expedition.',game.templeBonuses.length,35)
    game.research.forEach((slot,i)=>{
      if(slot)piece(slot.face,bonusNames[Number(slot.face.slice(-1))]+' bonus',...research[i],34,'Research bonus · First arrival only.')
    })
  }
  if(view==='Supply'){
    for(const [id,pos] of Object.entries(resources)){
      const count=game.supply[id]
      piece(id,labels[id]+' · '+count,...pos,id==='arrowhead'?37:61,'Remaining after setup.',count)
    }
    for(const [id,x,label,n] of [['siteTileLevel1Back',366,'Level I sites',game.siteDecks[0].length],['guardianBack',468,'Guardians',game.guardians.length],['siteTileLevel2Back',580,'Level II sites',game.siteDecks[1].length]])
      piece(id,label+' · '+n,x,181,80,'Face-down stack',n)
    game.assistants.forEach(([id],i)=>piece(id,'Assistant stack '+(i+1),475+i*74,75,56,'Silver side up · Four assistants in this stack.',4))
    game.players.forEach(({colour},i)=>{
      const x=473+i*50
      const b=piece('book'+colour,colour+' research tokens',x,18,29,'Magnifying glass above notebook at the starting position.')
      const glass=img('glass'+colour)
      Object.assign(glass.style,{position:'absolute',width:'84%',top:'-4%',left:'8%'})
      b.append(glass)
    })
  }
  surface.append(scene)
  const descriptions={Board:'Tap a card or tile to inspect it.',Island:game.camps.filter(c=>c.blocked).length+' double-boot spaces blocked',Research:game.research.filter(Boolean).length+' visible bonuses · '+state.n+' face down',Supply:'Three stacks of four silver assistants'}
  hint.append(make('span','',descriptions[view]),button(zoom?'Fit width':'Zoom in',()=>{zoom=!zoom;renderSurface()}))
}
function listing(view,surface){
  const pad=make('div','pad')
  const title=t=>pad.append(make('h2','',t))
  const line=t=>pad.append(make('p','',t))
  if(view==='Board'||view==='Market'){
    title('Round I · Market')
    line('1 artefact  /  5 items')
    const grid=make('div','grid')
    game.market.forEach((id,i)=>grid.append(tile(id,labels[id],i?'Item':'Artefact',true)))
    pad.append(grid)
    line('Remaining · 34 artefacts · 35 items · '+game.fear+' Fear')
  }
  if(view==='Board'||view==='Island'){
    title('Island')
    game.camps.forEach(c=>line(c.name+' · '+(c.blocked?'1 space':'2 spaces')))
    for(const level of [1,2])line('Level '+level+' · '+game.sites.filter(s=>s.level===level).map(s=>idolNames[Number(s.face.slice(-1))]).join(', '))
    line('Each level II site also has a face-down idol.')
  }
  if(view==='Board'||view==='Research'){
    title('Research')
    line(game.research.filter(Boolean).map(s=>bonusNames[Number(s.face.slice(-1))]).join(' · '))
    line(state.n+' face-down bonuses at the Lost Temple. Six temple stacks of '+state.n+' tiles.')
  }
  if(view==='Board'||view==='Supply'){
    title('Supply')
    line(Object.entries(game.supply).map(([id,n])=>labels[id]+' '+n).join(' · '))
    line('10 level I sites · 6 level II sites · 15 guardians')
    line('Three stacks of four assistants · Silver side up')
  }
  surface.append(pad)
}
let draft=[]
function orderFields(){
  const n=+$('#count').value
  $('#order').replaceChildren(...draft.slice(0,n).map((colour,i)=>{
    const l=make('label','',i?'Seat '+(i+1):'First player')
    const select=make('select')
    colours.forEach(c=>select.add(new Option(c,c,false,c===colour)))
    select.onchange=()=>{
      const j=draft.indexOf(select.value)
      ;[draft[i],draft[j]]=[draft[j],draft[i]]
      orderFields()
    }
    l.append(select)
    return l
  }))
}
$('#new').onclick=()=>{
  draft=[...state.order,...colours.filter(c=>!state.order.includes(c))]
  $('#count').value=state.n
  $('#seed').value=state.s
  orderFields()
  $('#settings').showModal()
}
$('#count').onchange=orderFields
$('#random').onclick=()=>$('#seed').value=crypto.getRandomValues(new Uint32Array(1))[0]
$('#options').onsubmit=e=>{
  e.preventDefault()
  const n=+$('#count').value,s=+$('#seed').value,order=draft.slice(0,n)
  game=setup(n,s,order)
  state={n,s,order,i:0,view:'Board'}
  zoom=false
  $('#settings').close()
  render()
  $('#surface').scrollTo(0,0)
}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
$('#art').onclick=$('#load').onclick=()=>$('#import').showModal()
render()
initArt(key,render)
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>$('#network').textContent='Offline ready').catch(()=>$('#network').textContent='Offline setup failed')
}else $('#network').textContent='Offline unavailable'
