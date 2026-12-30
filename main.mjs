import {catalogue,price} from './engine/catalogue.mjs'
import {migrate} from './engine/effects.mjs'
import {assistantPower} from './engine/research.mjs'
import {start,active,artId,cardName,guardian,actions,step,targets,target,payments,describe,roman} from './engine/field.mjs'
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
  const saved=JSON.parse(localStorage.getItem(key+'-cards')||localStorage.getItem(key+'-field')||localStorage.getItem(key))
  if(saved&&Number.isInteger(saved.i)&&saved.i>=0&&saved.i<saved.n){
    const order=saved.order||colours.slice(0,saved.n)
    setup(saved.n,saved.s,order)
    if([4,5].includes(saved.game?.version))game=migrate(saved.game)
    state={n:saved.n,s:saved.s,i:saved.i,order,view:views.includes(saved.view)?saved.view:'Board'}
  }
}catch{}
game??=start(state.n,state.s,state.order)
function save(){
  try{localStorage.setItem(key+'-cards',JSON.stringify({...state,game}))}
  catch{$('#network').textContent='Setup cannot be saved'}
}
function render(){
  save()
  $('#banner').hidden=!!art.board
  $('#active').textContent='Round '+roman[game.round]+' · '+(game.done?'Finished':active(game).colour)
  $('#meta').textContent=game.done?'Five rounds complete':game.pending?.kind==='keep'?'Round upkeep':game.pending?'Resolve effect':game.forcePass?'Passing this round':game.main?'Free actions':'Main action available'
  $('#turn').textContent=game.done?'Results':game.pending?'Resolve':game.main?'Finish turn':'Actions'
  $('#latest').textContent=game.log.at(-1)||'Tap a camp or idol on the island, or choose Actions.'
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
  heading.append(make('h3','',p.colour+' expedition'),make('span','sub',p.seat===game.first+1?'Starting player':'Seat '+p.seat))
  const stats=make('div','stats')
  for(const [id,label] of [['coin','coin'],['compass','compass'],['tablet','tablet'],['arrowhead','arrowhead'],['jewel','jewel']]){
    const t=make('span')
    if(art[id])t.append(img(id))
    t.append(p[id]+' '+label+(p[id]===1?'':id==='compass'?'es':'s'))
    stats.append(t)
  }
  stats.append(make('span','','·  '+p.archaeologists+' in camp'))
  e.replaceChildren(heading,stats)
  if(art.board){
    const mat=tile('player'+p.colour,p.colour+' player board',p.archaeologists+' in camp · '+p.deck.length+' in deck')
    mat.className='mat'
    const pile=img('back','Deck')
    pile.className='pile'
    if(p.deck.length)mat.append(pile)
    mat.style.setProperty('--colour',hues[p.colour])
    for(let i=0;i<p.archaeologists;i++){
      const worker=make('i','worker')
      worker.style.left=(48+i*12)+'%'
      mat.append(worker)
    }
    for(let i=0;i<p.slots.length;i++){
      if(!p.slots[i])continue
      const idol=img('idolTokenBack','Used idol')
      idol.className='crate'
      idol.style.left=(43+i*8.6)+'%'
      idol.style.top='8%'
      mat.append(idol)
    }
    for(const [j,id] of ['coin','compass','tablet','arrowhead','jewel','idolTokenBack'].filter(k=>k==='idolTokenBack'?p.idols:p[k]).entries()){
      const resource=img(id,id)
      resource.className='crate'
      resource.style.left=(30+j*8)+'%'
      resource.style.maxHeight='22%'
      resource.style.objectFit='contain'
      mat.append(resource)
    }
    if(p.seat===game.first+1){
      const marker=img('startPlayer','Starting player')
      marker.className='marker'
      mat.append(marker)
    }
    e.append(mat)
  }
  const mine=state.i===game.active&&!game.done
  const tags=[p.flight?'All travel counts as planes':'',p.mask?'Protected from guardian Fear':'',...p.travelPool]
  if(tags.some(Boolean))e.append(make('p','flag',tags.filter(Boolean).join(' · ')))
  if(p.glass||p.book)e.append(make('p','sub','Research · Glass '+p.glass+' / Notebook '+p.book))
  if(p.assistants.length){
    const assistants=make('div','grid')
    for(const a of p.assistants){
      const b=tile(a.id,(a.gold?'Gold':'Silver')+(a.used?' · Used':''),assistantPower(a.id,a.gold),true)
      b.onclick=()=>{
        inspect(a.id,a.gold?'Gold assistant':'Silver assistant',nice(assistantPower(a.id,a.gold)))
        if(mine)for(const opt of actions(game).filter(o=>o.id==='assist:'+a.id))detailAction(opt)
      }
      assistants.append(b)
    }
    e.append(assistants)
  }
  const headingText=p.hand.length+' in hand · '+p.deck.length+' in deck · '+p.play.length+' in play'
  e.append(make('p','sub',headingText))
  function row(list,hand){
    const h=make('div','hand')
    for(const c of list){
      const b=tile(artId(p,c),cardName(c),hand?'In hand':'In play')
      if(mine&&hand){
        b.onclick=()=>{
          inspect(artId(p,c),cardName(c),'Choose a site to use this card for travel.')
          const options=actions(game).filter(a=>['play:','use:','passCard:'].some(prefix=>a.id===prefix+c.id))
          for(const a of options)detailAction(a)
          if(c.type==='artefact'&&!p.tablet)$('#look').append(make('p','sub','Playing this artefact requires 1 tablet.'))
          if(catalogue[c.id]&&!options.length&&game.main)$('#look').append(make('p','sub','Main action already used.'))
        }
      }
      h.append(b)
    }
    e.append(h)
  }
  row(p.hand,true)
  if(p.play.length){e.append(make('p','sub','In play'));row(p.play,false)}
  e.append(make('p','sub',p.idols+' available idol'+(p.idols===1?'':'s')+' · '+p.slots.filter(Boolean).length+' of 4 slots used'+(p.fearTiles?' · '+p.fearTiles+' Fear tiles':'')))
  if(mine&&p.idols&&p.slots.filter(Boolean).length<4)e.append(button('Use an idol',()=>menu('free')))
  if(p.won.length){
    e.append(make('p','sub','Guardians · '+p.won.length*5+' points'))
    const grid=make('div','grid')
    for(const w of p.won){
      const b=tile(w.used?'guardianBack':w.id,w.used?'Boon used':guardian(w.id).boon,'Guardian · 5 points',true)
      if(!w.used&&mine)b.onclick=()=>boon(w)
      grid.append(b)
    }
    e.append(grid)
  }
}
function renderSurface(){
  const surface=$('#surface'),hint=$('#hint'),view=state.view
  $('main').classList.toggle('handOnly',view==='Hand')
  surface.replaceChildren()
  hint.replaceChildren()
  if(view==='Hand'){
    surface.hidden=true
    hint.append(make('span','','Select a colour to inspect its cards.'))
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
    game.market.forEach((id,i)=>{if(id)piece(id,labels[id],market[i],236,87).onclick=()=>marketCard(id)})
    piece('staff','Moon staff',110+(game.staff-1)*120,223,31,'Round '+roman[game.round])
  }
  if(view==='Board'||view==='Island'){
    function mark(seat,x,y,fn){
      if(seat===null)return
      const colour=game.players[seat].colour
      const b=piece('',colour+' archaeologist',x,y,24,'',null,24)
      b.className='piece occupied'
      b.style.setProperty('--colour',hues[colour])
      b.textContent=colour[0]
      b.onclick=fn
    }
    game.sites.forEach(({face,hidden,level,worker,tile,guardian:guard},i)=>{
      const [x,y]=sites[i],open=()=>locationMenu('site',i)
      const zone=piece('','Site '+(i+1),x,y-22,84,'',null,120)
      zone.onclick=open
      if(tile){
        piece(tile,'Dig at site '+(i+1),x,y-31,76).onclick=open
        if(guard)piece(guard,'Guardian at site '+(i+1),x,y-43,62).onclick=open
      }else{
        if(hidden.length)piece('idolTokenBack','Face-down idol',x-17,y,31,'Take both idols. Resolve only the face-up one.').onclick=open
        piece(face,idolNames[Number(face.slice(-1))]+' idol',x+(level===2?17:0),y,31).onclick=open
      }
      mark(worker,x,y+26,open)
    })
    game.camps.forEach(({name,blocked,workers},i)=>{
      const [x,y,bx,by]=camps[i],open=()=>locationMenu('camp',i)
      piece('',name,x,y,76,'',null,123).onclick=open
      if(game.camps[i].guardian)piece(game.camps[i].guardian,'Guardian · '+name,x,y-24,57).onclick=open
      if(blocked)piece('block','Blocked · '+name,bx,by,39,'The double-boot space is unavailable for this game.')
      mark(workers[0],x-18,by,open)
      mark(workers[1],bx,by,open)
    })
  }
  if(view==='Board'||view==='Research'){
    game.temple.forEach(({points,count},i)=>{
      if(!count)return
      const id=points===11?'templeGold':points===6?'templeSilver':'templeStone'
      piece(id,points+' points · '+count+' tiles',...temple[i],57,'Temple stack',count)
    })
    piece('', 'Lost Temple bonuses',672,458,34,game.templeBonuses.length+' tiles remaining.',game.templeBonuses.length,35)
    const levels=[[],[[520,937],[615,937]],research.slice(0,2),[research[2]],research.slice(3,6),[research[6]],research.slice(7,9),research.slice(9)]
    for(const [j,p] of game.players.entries()){
      for(const token of ['book','glass']){
        const row=p[token]
        if(!row)continue
        const atTemple=row===8
        const [x,y]=atTemple?[[493,456],[533,456],[573,456],[613,456]][[23,21,20,19].indexOf(p.templeScore)]:levels[row][p[token+'Col']]
        const offset=atTemple?0:((j%2)-.5)*21
        const mark=piece(token+p.colour,p.colour+' '+(token==='glass'?'magnifying glass':'notebook'),x+offset,y+(atTemple?0:(j<2?-10:10))+(token==='book'?4:0),18,'Row '+row+' · '+(atTemple?p.templeScore+' points':'Space '+(p[token+'Col']+1)))
        mark.style.zIndex=1
      }
    }
    game.research.forEach((slot,i)=>{
      if(slot)piece(slot.face,bonusNames[Number(slot.face.slice(-1))]+' bonus',...research[i],34,'Research bonus · First arrival only.')
    })
  }
  if(view==='Supply'){
    for(const [id,pos] of Object.entries(resources)){
      const count=Math.max(0,game.supply[id])
      piece(id,labels[id]+' · '+Math.max(0,count),...pos,id==='arrowhead'?37:61,'Current supply.',count)
    }
    for(const [id,x,label,n] of [['siteTileLevel1Back',366,'Level I sites',game.siteDecks[0].length],['guardianBack',468,'Guardians',game.guardians.length],['siteTileLevel2Back',580,'Level II sites',game.siteDecks[1].length]])
      piece(id,label+' · '+n,x,181,80,'Face-down stack',n)
    game.assistants.forEach((stack,i)=>stack.length&&piece(stack[0],'Assistant stack '+(i+1),475+i*74,75,56,'Silver side up',stack.length))
    game.players.forEach(({colour},i)=>{
      if(game.players[i].book)return
      const x=473+i*50
      const b=piece('book'+colour,colour+' research tokens',x,18,29,'Starting position')
      const glass=img('glass'+colour)
      Object.assign(glass.style,{position:'absolute',width:'84%',top:'-4%',left:'8%'})
      if(!game.players[i].glass)b.append(glass)
    })
  }
  surface.append(scene)
  const descriptions={Board:'Tap a card or tile to inspect it.',Island:game.camps.filter(c=>c.blocked).length+' double-boot spaces blocked',Research:game.research.filter(Boolean).length+' visible bonuses · '+game.templeBonuses.length+' face down',Supply:game.assistants.flat().length+' assistants remaining'}
  hint.append(make('span','',descriptions[view]),button(zoom?'Fit width':'Zoom in',()=>{zoom=!zoom;renderSurface()}))
}
function listing(view,surface){
  const pad=make('div','pad')
  const title=t=>pad.append(make('h2','',t))
  const line=t=>pad.append(make('p','',t))
  if(view==='Board'||view==='Market'){
    title('Round '+roman[game.round]+' · Market')
    const p=active(game)
    line(p.colour+' · '+p.coin+' coins · '+p.compass+' compasses')
    line(game.main?'Refill at the end of the turn.':'Tap a card for its price and purchase options.')
    const grid=make('div','grid')
    const legal=actions(game)
    for(const id of game.market){
      if(!id){grid.append(make('div','gap','Refill at turn end'));continue}
      const b=tile(id,labels[id],'',true)
      b.onclick=()=>marketCard(id)
      if(legal.some(a=>a.id==='buy:'+id))b.classList.add('canBuy')
      b.append(make('small','',price(catalogue[id])))
      grid.append(b)
    }
    pad.append(grid)
    pad.append(button('View exile · '+game.exile.length,showExile,'wide'))
    line('Remaining · '+game.artefacts.length+' artefacts · '+game.items.length+' items · '+game.fear+' Fear')
  }
  if(view==='Board'||view==='Island'){
    title('Island')
    for(const t of targets(game))if(!t.slot&&t.type!=='guard')pad.append(button(t.label+' · '+t.note,()=>locationMenu(t.type,t.i),'place'))
  }
  if(view==='Board'||view==='Research'){
    title('Research')
    line(game.research.filter(Boolean).map(s=>bonusNames[Number(s.face.slice(-1))]).join(' · '))
    line(game.templeBonuses.length+' face-down bonuses at the Lost Temple. Stacks · '+game.temple.map(t=>t.count).join(' / '))
  }
  if(view==='Board'||view==='Supply'){
    title('Supply')
    line(Object.entries(game.supply).map(([id,n])=>labels[id]+' '+n).join(' · '))
    line(game.siteDecks[0].length+' level I · '+game.siteDecks[1].length+' level II · '+game.guardians.length+' guardians')
    line(game.assistants.flat().length+' assistants · Silver side up')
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
  game=start(n,s,order)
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

// Turn panel. Browsing and selecting a proposed payment never change game state.
const move=$('#move'),box=$('#moves')
const choiceTitle={idolRefresh:'Refresh an assistant',keep:'Keep or discard',discard:'Discard for a jewel',upgrade:'Upgrade a resource',exile:'Exile a card',draw:'Draw a card',choice:'Choose a site reward'}
function panel(title,subtitle=''){
  const p=active(game)
  box.replaceChildren(make('small','',p.colour.toUpperCase()+'  /  ROUND '+roman[game.round]),make('h2','',title))
  if(subtitle)box.append(make('p','sub',subtitle))
  const bar=make('div','stats')
  for(const id of ['coin','compass','tablet','arrowhead','jewel']){
    const v=make('span')
    if(art[id])v.append(img(id,id))
    v.append(p[id]+(art[id]?'':' '+id))
    bar.append(v)
  }
  bar.append(make('span','',p.archaeologists+' in camp'))
  box.append(bar)
  if(!move.open)move.showModal()
  move.scrollTop=0
}
function showPiece(id,name){
  if(!art[id])return
  const b=tile(id,name)
  b.classList.add('sample')
  box.append(b)
}
function nice(text){
  return text.replace(/bootTrade/g,'boot for an arrowhead').replace(/coinChoice/g,'coin for an arrowhead or jewel').replace(/coinTrade/g,'coin for an arrowhead').replace(/drawDiscard/g,'draw then discard').replace(/discount2/g,'discount of 2').replace(/(planes?|cars?|ships?)Option/g,'$1 or resources').replace(/freeArtefact/g,'free artefact')
}
function detailAction(a){
  $('#look').append(button(nice(a.label),()=>dispatch(a.id),'gold wide'))
}
function marketCard(id){
  const d=catalogue[id],p=active(game)
  const opt=actions(game).find(a=>a.id==='buy:'+id)
  const note=d.type==='item'?'Goes to the bottom of your deck.':'Goes into play. You may use it now without spending a tablet.'
  inspect(id,d.name,price(d)+' · '+d.points+' VP · '+note)
  if(opt)detailAction(opt)
  else $('#look').append(make('p','sub',game.done?'Game complete':game.pending?'Resolve the pending choice first.':game.main?'Main action already used.':p.colour+' needs '+price(d,d.cost-p[d.currency])+' more.'))
}
function showExile(){
  panel('Exile','Exiled Fear returns to its supply.')
  if(!game.exile.length)box.append(make('p','','No exiled cards.'))
  for(const id of game.exile){
    if(catalogue[id])showPiece(id,labels[id])
    else{
      const [seat,n]=id.split('-')
      const colour=game.players[Number(seat.slice(1))-1]?.colour
      if(colour)showPiece(colour.toLowerCase()+n,colour+' starter card')
    }
  }
}
function option(a,back){
  const b=button(nice(a.label),()=>dispatch(a.id,back),'option')
  if(a.image&&art[a.image]&&game.pending?.op!=='first'&&game.pending?.op!=='fromStack'){
    const pair=make('div','actionPair')
    const view=tile(a.image,labels[a.image]||'Inspect',a.label)
    view.classList.add('inspectSmall')
    pair.append(view,b)
    box.append(pair)
  }else box.append(b)
}
function dispatch(cmd,back){
  const before=game,old=before.active
  game=step(game,cmd)
  state.i=game.active
  $('#detail').close()
  const surface=$('#surface'),x=surface.scrollLeft,y=surface.scrollTop
  render()
  surface.scrollTo(x,y)
  if(game.done||game.pending)return menu()
  if(back)return back()
  if(cmd==='pass'||cmd==='end'||before.pending?.kind==='keep'){
    move.close()
    if(old!==game.active||game.round!==before.round)window.scrollTo(0,0)
    return
  }
  if(game.main)return result()
  move.close()
}
function result(){
  panel('Main action complete','You can still use free actions before ending your turn.')
  for(const text of game.log.slice(game.lastMain??-1))box.append(make('div','event',text))
  const s=game.sites[game.lastSite]
  if(s?.tile)showPiece(s.tile,'Site '+(game.lastSite+1))
  if(s?.guardian)showPiece(s.guardian,'Guardian · '+describe(guardian(s.guardian).cost))
  box.append(button(game.forcePass?'End turn and pass':'End turn',()=>dispatch('end'),'gold wide'),button('Free actions',()=>menu('free'),'wide'))
}
function boon(w){
  const power=guardian(w.id).boon
  panel('Guardian boon · '+power,'One use · The guardian is worth 5 points even after its boon is spent.')
  showPiece(w.id,power)
  const opts=actions(game).filter(a=>a.id.startsWith(w.id+':'))
  if(!opts.length)box.append(make('p','', ['ship','plane','car'].includes(power)?'Choose this boon as payment at a site.':'No available target.'))
  for(const a of opts)option(a)
}
function freeOptions(back){
  const opts=actions(game).filter(a=>a.free)
  if(!opts.length)box.append(make('p','sub','No free effects available. Travel boons appear when paying.'))
  let group=''
  for(const a of opts){
    const type=a.id.startsWith('slot')?'Idols · Fill the leftmost slot':a.id.startsWith('guardian')?'Guardian · '+(Number(a.id.split(':')[0].slice(8))+1):a.id.startsWith('assist:')?'Assistants':'Play a free card'
    if(group!==type){group=type;box.append(make('h3','',type))}
    option(a,back)
  }
}
function menu(mode){
  const q=game.pending,p=active(game)
  if(game.done){
    panel('Five rounds complete','Field results only. Full scoring comes in v0.7.')
    for(const seat of game.players)box.append(make('p','event',seat.colour+' · '+seat.won.length+' guardians · '+(seat.slots.filter(Boolean).length+seat.idols)+' idols · '+seat.slots.filter(Boolean).length+' slots used'))
    return
  }
  if(q){
    panel(q.title||choiceTitle[q.kind],q.kind==='keep'?'Discard individual cards, then keep the rest. You will draw back up to five.':'Finish this choice before continuing. You can reopen it with Resolve.')
    if(q.op==='first')showPiece(q.id,labels[q.id])
    if(q.op==='rod'||q.op==='precision'){
      const id=(q.op==='rod'?game.items:game.artefacts)[0]
      if(id){
        box.append(make('p','sub','Revealed top card · '+labels[id]+' · '+price(catalogue[id])))
        showPiece(id,labels[id])
      }
    }
    if(q.op==='fromStack')showPiece(q.tile,'Revealed site')
    if(q.i!==undefined&&game.sites[q.i].tile)showPiece(game.sites[q.i].tile,'Site '+(q.i+1))
    for(const a of actions(game).filter(a=>!a.free))option(a)
    if(q.kind!=='keep'&&actions(game).some(a=>a.free)){
      const d=make('details')
      d.append(make('summary','','Free actions during this effect'))
      const wrapper=make('div')
      box.append(d)
      const n=box.children.length
      freeOptions()
      wrapper.append(...Array.from(box.children).slice(n))
      d.append(wrapper)
    }
    return
  }
  if(mode==='free'){
    panel('Free actions','Cards played for their effects cannot also pay for travel.')
    freeOptions(()=>menu('free'))
    box.append(button('Back to actions',()=>menu(),'wide'))
    return
  }
  if(game.main)return result()
  panel('Choose an action','Play free effects now or choose a destination to review payment.')
  box.append(button('Free actions',()=>menu('free'),'gold wide'),button('Pass for this round',confirmPass,'wide'))
  const opts=actions(game)
  const buys=opts.filter(a=>a.id.startsWith('buy:'))
  const plays=opts.filter(a=>!a.free&&/^(use|passCard|assist):/.test(a.id))
  box.append(button('Buy a card · '+buys.length+' affordable',()=>{
    panel('Buy a card','Tap a picture to inspect. Choose a price to buy.')
    for(const id of game.market.filter(Boolean)){
      const opt=buys.find(a=>a.image===id)
      if(opt)option(opt)
      else box.append(button(labels[id]+' · '+price(catalogue[id])+' · Inspect',()=>marketCard(id),'wide'))
    }
    box.append(button('Back to actions',()=>menu(),'wide'))
  },'wide'))
  if(plays.length){
    box.append(make('h3','','Play for effect'))
    plays.forEach(a=>option(a))
  }
  const all=targets(game)
  for(const [type,heading] of [['guard','Overcome a guardian'],['camp','Dig at camp'],['site','Island sites']]){
    const group=all.filter(t=>t.type===type&&(type!=='camp'||!t.slot)||type==='guard'&&t.type==='campGuard')
    if(!group.length)continue
    box.append(make('h3','',heading))
    for(const t of group){
      const available=type==='camp'?all.filter(a=>a.type==='camp'&&a.i===t.i&&!a.reason):t.reason?[]:[t]
      const b=button(type==='camp'?game.camps[t.i].name:t.label,()=>locationMenu(type,t.i),'place')
      const detail=available.length?available.map(a=>describe(a.cost)).join(' / '):t.reason
      b.append(make('span','sub',detail+(type==='site'?' · '+t.note:'')))
      box.append(b)
    }
  }
}
function confirmPass(){
  panel('Pass for this round?','You will receive no more turns this round. Play any remaining free actions first.')
  box.append(button('Confirm pass',()=>dispatch('pass'),'gold wide'),button('Back',()=>menu(),'wide'))
}
function locationMenu(type,i){
  const camp=type==='camp'||type==='campGuard',s=game.sites[i],again=()=>locationMenu(type,i)
  const list=camp?[target(game,'camp',i),target(game,'camp',i,1)]:[target(game,'site',i)]
  if(camp&&game.camps[i].guardian)list.unshift(target(game,'campGuard',i))
  if(!camp&&s.guardian)list.unshift(target(game,'guard',i))
  panel(camp?game.camps[i].name:'Island site '+(i+1),camp?'Choose an open worker space.':'Choose a payment to review it before committing.')
  for(const t of list){
    box.append(make('h3','',t.label))
    if(t.image)showPiece(t.image,t.note)
    box.append(make('p','sub',t.note+' · Cost — '+describe(t.cost)))
    const opts=payments(game,t)
    if(!opts.length)box.append(make('p','',t.reason||'Cannot pay with current resources. Check free actions below.'))
    opts.forEach((pay,j)=>box.append(button(pay.label,()=>{
      panel(t.label,'Cost · '+describe(t.cost))
      box.append(make('p','',pay.label),make('p','',t.note))
      if(t.type==='site'&&!s.tile)box.append(make('p','sub','This commits payment and takes the idols before revealing the new site.'))
      box.append(button('Confirm payment',()=>dispatch({type:t.type,i,slot:t.slot,payment:j}),'gold wide'),button('Cancel',again,'wide'))
    },'option')))
  }
  if(!game.pending&&!game.done){
    box.append(make('h3','','Free actions'))
    freeOptions(again)
  }
}
$('#turn').onclick=()=>menu()
$('#log').onclick=()=>{
  panel('Game log','Seed '+game.seed+' · Most recent first')
  if(!game.log.length)box.append(make('p','','No actions yet.'))
  for(const line of game.log.slice().reverse())box.append(make('div','event',line))
}
