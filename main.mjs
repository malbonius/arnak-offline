import {rivalNotebook,countsForLevel,coloursOfTiles,jobs,names as soloNames,direction,defaultLeft,lineUp,tileId} from './engine/solo.mjs'
import {scoreExpedition} from './engine/scoring.mjs'
import {siteText} from './engine/missing-effects.mjs'
import {pedestalIndices,pedestals,gateNames} from './engine/tree.mjs'
import {cataract,cataractRows,shortcut} from './engine/waterfall.mjs'
import {machinePanel} from './machine-ui.mjs'
import {rusty,ordinaryTeam,installed} from './engine/mechanic.mjs'
import {simple,missingRoles,missingLineup} from './engine/simple-leaders.mjs'
import {events,chapterOf} from './engine/encounters.mjs'
import {snacks,snackArt,snackLabel,snackCost,availableSnacks,slotValues,fearSlot,pileSize,fearCount} from './engine/paths.mjs'
import {unlocked,articleArt,articleCosts,paperArt} from './engine/journalist.mjs'
import {pressPanel,reportingText} from './press-ui.mjs'
import {availableRoles,boardArt,leaderCards,roleArt,blueBenefit,placed,hiddenFear,delivery,canDeliver,income} from './engine/leaders.mjs'
import {leaderBoard,roleLabel,caseText} from './leader-board.mjs'
import {paymentStep,unpickPayment} from './payment-picker.mjs'
import {spiderStarts} from './engine/twisted-setup.mjs'
import {enablePinch} from './pinch.mjs'
import {trackFor,tokenRow,bookLimit,bookPosition} from './engine/temples.mjs'
import {showResults,headline} from './results.mjs'
import {finalResults} from './engine/scoring.mjs'
import {allCards as catalogue,price} from './engine/catalogue.mjs'
import {openStore,readSave,exportSave} from './saves.mjs'
import {assistantText,researchRoutes,researchPoints,arrivalsFor,rewardName,bonusEffect,spaceInfo,stackInfo} from './engine/research.mjs'
import {sites as sitesText,start,active,discoveryChanges,guardianReturns,artId,cardName,travel,guardian,actions,step,targets,target,payments,describe,roman} from './engine/field.mjs'
import {colours,idolNames,idolIndex,playerLabel} from './engine/setup.mjs'
import {sets} from './art-index.mjs'

import {reviewStep,turnHistory} from './turn-review.mjs'
import {replacements,sources,sets as setNames,preset,partsFor,flags,ensureParts,idolMinimum,idolTotal} from './engine/modules.mjs'
import {deckGroups,boardChoices} from './interface.mjs'
import {initArt,art,reference} from './artwork.mjs'
import {branches,falls,views,regions,market,sites,camps,temple,research,resources,researchAreas,footprints,snakeAreas,snakeBonuses,monkeyAreas,monkeyTiles,monkeyFeet,monkeySecrets,lizardAreas,lizardGuard,lizardIdols,lizardBonuses} from './layout.mjs'
import {owlBoard,drawOwlMarket,drawOwlResearch,tokenArt} from './owl-board.mjs'
import {passages,owlTrack,owlLedge,owlArt,prize,ledgeTiles} from './engine/owl.mjs'
import {owlSlot,printedSlots} from './engine/paths.mjs'
import {spiderBoard,drawSpider} from './spider-board.mjs'
import {altarRows,altarVP,darkScore,darkLeft,darkPiles,tabletChoice,spiderTrack} from './engine/spider.mjs'
const stockIds=p=>['coin','compass','tablet',...(p.dark?['dark']:[]),'arrowhead','jewel']
const stockId=id=>id==='dark'?'tp-tablet':id==='idols'?'idolTokenBack':id
const stockCount=(p,id)=>id==='tablet'?p.tablet-(p.dark||0):p[id]
const stockName=id=>id==='dark'?'Dark tablets':id==='idols'?'Unslotted idols':labels[id]
const islandName=g=>g.board==='snake'?'Snake island':'Bird island'
const overlayArt=g=>g.tree?'me-tree':g.waterfall?'me-waterfall':g.options.track!==g.board?'el-'+g.options.track:null
const templeName=g=>trackFor(g).name+(overlayArt(g)?' · '+islandName(g):'')
const $=s=>document.querySelector(s)
const key=location.pathname.replace(/index\.html$/,'')+'arnak-opening'
const hues={Blue:'#599cde',Green:'#7aba79',Yellow:'#efd05b',Red:'#e46f65'}
function missingPieces(set,bit,parts=partsFor(game.options)){
  return Object.keys(sets[set].parts).some(id=>{
    const kind=id.match(/^[a-z]+-(?:gold-)?(item|artefact|site|guardian|idol|assistant|bonus)/)?.[1]
    return kind&&(parts[kind==='bonus'?'bonuses':kind+'s']&bit)&&!art[id]
  })
}
const missingCommon=parts=>missingPieces('el',1,parts)
const missingME=parts=>missingPieces('me',2,parts)
const missingTP=parts=>missingPieces('tp',4,parts)
const missingEvents=()=>Object.keys(sets.me.parts).some(id=>/^me-(site|encounter-|back-)/.test(id)&&!art[id])
const boonName=power=>power==='car car'?'2 cars':power==='ship ship'?'2 ships':power
const partLabels={items:'Items',artefacts:'Artefacts',sites:'Sites',guardians:'Guardians',assistants:'Assistants',idols:'Idols',bonuses:'Research bonuses'}
const supplyNames={"base": "Base only", "el": "Base + Leaders", "me": "Base + Missing Expedition", "tp": "Base + Twisted Paths", "both": "Base + Leaders + Missing Expedition", "eltp": "Base + Leaders + Twisted Paths", "metp": "Base + Missing Expedition + Twisted Paths", "trio": "Base + Leaders + Missing Expedition + Twisted Paths", "ss": "Base + Surprise Shipment", "pr": "Base + promos", "extras": "Base + Shipment + promos", "expansions": "All expansions", "all": "All sets", "custom": "Custom mix"}
const presetKeys=['base','el','me','both','tp','eltp','metp','trio','ss']
Object.assign(presetKeys,{15:'expansions',16:'pr',24:'extras',31:'all'})
function presetKey(parts,encounters){
  return presetKeys.find((key,i)=>key&&!!(i&2)===!!encounters&&Object.entries(preset(i)).every(([k,v])=>parts[k]===v))||'custom'
}
function presetLabel(parts,encounters,details=false){
  const key=presetKey(parts,encounters)
  if(key!=='custom'||!details)return supplyNames[key]
  const mix={...parts,sites:parts.sites|(encounters?2:0)}
  return ['Base',...setNames.map((name,i)=>{
    const groups=Object.keys(mix).filter(k=>mix[k]&(1<<i)).map(k=>k==='sites'&&i===1?'encounters':partLabels[k].toLowerCase())
    return groups.length?name+' ('+groups.join(', ')+')':''
  })].filter(Boolean).join(' + ')
}
function poolName(g,details=false){
  const o=g.options
  const parts=partsFor(o),defaults=replacements(parts)
  const differences=details&&o.replacements?Object.keys(defaults).filter(k=>defaults[k]!==o.replacements[k]).map(k=>(o.replacements[k]?'Revised ':'Original ')+revisionNames[k]):[]
  const supply=[presetLabel(parts,o.encounters,details),...differences].join(' · ')
  return [supply,o.encounters&&!details?'Encounters':'',!details&&o.leaders[0]?o.leaders.join(' / '):''].filter(Boolean).join(' · ')
}
const exiledArtefacts=(g,p)=>p.spectacles?g.exile.filter(id=>catalogue[id]?.type==='artefact'):[]
const staffName=g=>g.options.staff==='red'?'Red moon staff':'Standard moon staff'
const labels={...Object.fromEntries(Object.values(events).map(c=>[c.id,c.name])),...Object.fromEntries(snacks.map(i=>[snackArt(i),snackLabel[i]])),...Object.fromEntries(Object.values(catalogue).map(c=>[c.id,c.name])),...Object.fromEntries(Object.entries(leaderCards).map(([id,c])=>[id,c.name])),coin:'Coins',compass:'Compasses',jewel:'Jewels',arrowhead:'Arrowheads',tablet:'Tablets'}
const make=(tag,cls='',txt='')=>Object.assign(document.createElement(tag),{className:cls,textContent:txt})
function button(label,fn,cls=''){
  const b=make('button',cls,label)
  b.onclick=fn
  return b
}
function hasArt(id){
  return id?.startsWith('pair-')?art['player'+id.slice(5)]:art[id]
}
function img(id,alt=''){
  // Window onto the fourth printed benefit on the selected player's mat.
  if(id?.startsWith('pair-')){
    const crop=make('span','pairArt')
    crop.setAttribute('role','img')
    crop.setAttribute('aria-label','Coin and compass')
    crop.style.backgroundImage='url("'+hasArt(id)+'")'
    return crop
  }
  const el=new Image()
  if(art[id])el.src=art[id]
  el.alt=alt
  return el
}
function assistantFace(id,gold){
  if(id===rusty)return gold?'me-rusty-gold':rusty
  const other=id?.replace('assistant','gold-assistant')
  return gold&&art[other]?other:id
}
function inspect(id,label,note=''){
  const look=$('#look')
  look.replaceChildren(Object.assign(make('h2','',label),{id:'lookTitle'}))
  $('#detail').scrollTop=0
  look.classList.remove('previewing')
  const description=make('p','',note)
  const picture=hasArt(id)?img(id,label):null
  if(picture)look.append(picture)
  if(id===delivery&&picture&&art['el-delivery-back']){
    const flip=button('View card back',()=>{
      const reverse=flip.getAttribute('aria-pressed')!=='true'
      picture.src=art[reverse?'el-delivery-back':delivery]
      picture.alt=reverse?'Special Delivery · back':label
      flip.textContent=reverse?'View card front':'View card back'
      flip.setAttribute('aria-pressed',String(reverse))
    },'flipSide')
    look.append(flip)
  }
  const match=id===rusty||id==='me-rusty-gold'?[id,id!==rusty]:/^(?:(?:el|me|tp)-)?(gold-)?assistant\d+$/.exec(id)
  if(match&&picture){
    const base=id.startsWith(rusty)?rusty:id.replace('gold-',''),reverse=base===rusty?assistantFace(base,!match[1]):match[1]?base:base.replace('assistant','gold-assistant')
    if(art[reverse]){
      // Looking at the other face never changes the assistant or its legal actions.
      const side=match[1]?'silver':'gold'
      const flip=button('View '+side+' side',()=>{
        const preview=look.classList.toggle('previewing')
        const title=preview?(side==='gold'?'Gold':'Silver')+' side · Preview':label
        $('#lookTitle').textContent=title
        picture.src=art[preview?reverse:id]
        picture.alt=title
        description.textContent=preview?assistantText(base,!match[1]):note
        flip.textContent=preview?'Back to '+(match[1]?'gold':'silver')+' side':'View '+side+' side'
        flip.setAttribute('aria-pressed',String(preview))
      },'flipSide')
      look.append(flip)
    }
  }
  look.append(description)
  $('#detail').showModal()
}
function tile(id,label,note='',caption=false){
  const b=button(label,()=>inspect(id,label,note),'tile')
  b.setAttribute('aria-label',label)
  if(hasArt(id)){
    b.replaceChildren(img(id,label))
    if(caption)b.append(make('span','',label))
  }else b.classList.add('fallback')
  return b
}
let state={n:2,s:42,i:0,order:colours.slice(0,2),view:'Board'},game,zoom=false,whole=false
const places=new Map()
const historySteps=turnHistory()
const store=openStore(key)
let recovered=store.position?store.notice:''
function usePosition({game:restored,...settings}){
  state=settings
  game=restored
  resetViewport()
}
if(store.position)usePosition(store.position)
else game=start(state.n,state.s,state.order)
function notice(message){
  $('#saveNotice').textContent=message
  $('#saveNotice').hidden=!message
  $('#savedStatus').textContent=message||'Saved automatically in this browser.'
}
function save(replace=false){
  if(replace)recovered=''
  notice(store.commit({...state,game},replace)||recovered)
}
window.addEventListener('storage',e=>{
  if((!e.key||e.key===key+'-base-v1')&&store.changed())notice('The local save changed. Export this position or reload to use the current game.')
})
function seats(players){
  return players.map(p=>playerLabel(p)+(p.role?' · '+p.role:'')).join('  /  ')
}
function summary(g){
  const turn=g.done?'Final scores':g.pending?.kind==='returnFear'?'Allocate Fear':playerLabel(g.players[g.active])+
    (g.pending?' · '+(g.pending.title||choiceTitle[g.pending.kind]||'Resolve choice'):g.main?' · Finish turn':' · Main action')
  return [templeName(g),poolName(g,true),staffName(g),g.solo?'Solo level '+g.options.solo.level:g.players.length+' expeditions','Seed '+g.seed].join(' · ')+
    '\n'+seats(g.players)+'\nRound '+roman[g.round]+' · '+turn
}
let candidate,selection=0
const saves=$('#saves'),file=$('#saveFile'),restore=$('#restoreGame'),preview=$('#preview')
const exportHint=$('#exportInfo').textContent,previewHint=preview.textContent
$('#saveMenu').onclick=()=>{
  candidate=null
  file.value=''
  restore.disabled=true
  $('#currentGame').textContent=summary(game)
  $('#exportInfo').textContent=exportHint
  preview.textContent=previewHint
  saves.showModal()
  saves.scrollTop=0
}
saves.onclose=()=>{selection++;candidate=null;file.value=''}
$('#exportGame').onclick=async()=>{
  try{
    const json=await exportSave({...state,game})
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([json],{type:'application/json'}))
    link.download='Arnak-'+game.board+'-'+(overlayArt(game)?game.options.track+'-':'')+(game.options.me?'ME-':'')+(game.options.tp?'TP-':'')+state.s+'-R'+game.round+'-'+Date.now()+'.json'
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000)
    $('#exportInfo').textContent='Check your downloads for '+link.download+'. Keep the file private.'
    recovered=''
    save()
  }catch{$('#exportInfo').textContent='Export failed. Keep the game open and check that you are using the secure app address.'}
}
file.onchange=async()=>{
  const number=++selection,backup=file.files[0]
  restore.disabled=true
  candidate=null
  if(!backup){preview.textContent=previewHint;return}
  preview.textContent='Checking save…'
  try{
    const checked=await readSave(backup)
    if(number!==selection)return
    preview.textContent=summary(checked.game)+'\n\nRestoring replaces the current game. Export it first if you want to keep it.'
    candidate=checked
    restore.disabled=false
  }catch{
    if(number===selection)preview.textContent='Invalid, damaged or incompatible save. Select an Arnak save JSON file. Your game is unchanged.'
  }
}
restore.onclick=()=>{
  if(!candidate)return
  usePosition(candidate)
  saves.close()
  render(true)
  focusView()
  window.scrollTo(0,0)
}
// Navigation state belongs to this window. A save contains only the selected view.
function resetViewport(){
  places.clear()
  whole=zoom=false
}
function centre(){
  const s=$('#surface')
  return {x:(s.scrollLeft+s.clientWidth/2)/s.scrollWidth,y:(s.scrollTop+s.clientHeight/2)/s.scrollHeight}
}
function panTo({x,y}){
  const s=$('#surface')
  s.scrollTo(x*s.scrollWidth-s.clientWidth/2,y*s.scrollHeight-s.clientHeight/2)
}
function changeScale(mode){
  const pos=centre()
  whole=mode==='whole'
  zoom=mode==='zoom'?1.85:false
  renderSurface()
  panTo(pos)
}
enablePinch($('#surface'),scale=>{
  zoom=scale
  whole=false
  const hint=$('#hint')
  const fit=hint.querySelector('.fitButton')
  if(fit)fit.textContent='Fit all'
  const toggle=hint.querySelector('.scaleButton')
  if(toggle)toggle.textContent=zoom?'Fit width':'Zoom in'
})
function switchView(view){
  const s=$('#surface')
  if(!s.hidden)places.set(state.view,{zoom,whole,...centre()})
  const remembered=view!==state.view&&places.get(view)
  state.view=view
  zoom=remembered?.zoom||false
  whole=!!remembered?.whole
  render()
  $('aside').scrollTop=0
  if(remembered)panTo(remembered)
  else focusView()
  showViews()
}
function showViews(){
  const top=$('#views').getBoundingClientRect().top-$('.bar').offsetHeight-6
  if(top<0)window.scrollBy(0,top)
}
$('#toViews').onclick=()=>{
  showViews()
  $('#views [aria-pressed=true]')?.focus({preventScroll:true})
}
for(const v of views)$('#views').append(button(v,()=>switchView(v)))
function tools(open){
  $('#toolsToggle').setAttribute('aria-expanded',String(open))
}
$('#toolsToggle').onclick=()=>tools($('#toolsToggle').getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{if(!e.target.closest('#toolsToggle'))tools(false)})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&$('#toolsToggle').getAttribute('aria-expanded')==='true'){
    tools(false)
    $('#toolsToggle').focus()
  }
})
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))tools(false)})
$('#quickFree').onclick=()=>menu('free')
function stockBar(){
  const p=active(game),stock=$('#stock')
  stock.replaceChildren()
  stock.hidden=!!p.rival||game.done||game.pending?.kind==='returnFear'||!art.board
  if(!stock.hidden){
    stock.setAttribute('aria-label',playerLabel(p)+' resources')
    for(const k of [...stockIds(p),'idols']){
      const el=make('span'),label=stockName(k)
      el.title=label
      el.append(img(stockId(k),label),String(stockCount(p,k)))
      stock.append(el)
    }
    const workers=make('span','campCount',p.archaeologists+' in camp')
    stock.append(workers)
  }
  const opts=actions(game),free=opts.some(a=>a.free)
  const passOnly=!game.done&&!game.pending&&!game.main&&opts.every(a=>a.id==='pass')&&
    !targets(game).some(t=>!t.reason&&payments(game,t).length)
  const canEnd=game.main||game.additional
  $('#finish').hidden=game.done||!!game.pending||!canEnd&&!passOnly
  $('#finish').textContent=canEnd?(game.forcePass?'End & pass':'End turn'):'Pass'
  $('#finish').title=canEnd?(game.forcePass?'End turn and pass for this round':'End this turn'):'Pass for the rest of the round'
  $('#finish').onclick=canEnd?()=>dispatch('end'):confirmPass
  $('#quickFree').hidden=game.done||!!game.pending||!free||canEnd
  if(game.main&&!game.done&&!game.pending)$('#turn').textContent=free?'Free':'Review'
  if(game.main&&!game.done&&!game.pending&&!free&&!game.forcePass)$('#meta').textContent='Main action complete'
}
function render(replace=false){
  if(replace)historySteps.reset()
  save(replace)
  const undo=historySteps.options()
  $('#undoStep').hidden=!undo.step
  $('#undoStep').textContent=game.pending&&undo.action?'Cancel action':'Undo step'
  const snake=game.board==='snake',name=trackFor(game).name
  document.title='Arnak Offline · '+name
  $('h1').textContent=name
  const incompleteME=game.tree&&!art['me-tree']||game.waterfall&&(!art['me-waterfall']||!art['me-cataract'])||game.players.some(p=>p.machine&&Object.keys(sets.me.parts).some(id=>/^me-(starter-[4-7]$|widget-|wheel|rusty|.*-mechanic)/.test(id)&&!art[id]))||game.players.some(p=>p.press&&(!art[boardArt(p)]||!art[roleArt(p)]||p.press.papers.some(id=>!art[paperArt(id)])||Object.keys(sets.me.parts).some(id=>/^me-(starter-[0-3]$|article-|aid-journalist)/.test(id)&&!art[id])))||game.options.me&&missingME()||game.options.encounters&&missingEvents()
  const incompleteTP=game.options.tp&&missingTP()||game.owl&&(!art['tp-owl']||game.players.some(p=>!art[tokenArt('lantern',p.colour)]))||game.spider&&(!art['tp-spider']||!art['tp-tablet'])
  const revisions=game.options.replacements
  const incompleteEL=missingRevision(revisions,'el')||overlayArt(game)?.startsWith('el-')&&!art[overlayArt(game)]||game.players.some(p=>availableRoles(false).includes(p.role)&&(!art[boardArt(p)]||!art[roleArt(p)]||
    availableRoles(false).includes(p.role)&&(!art['el-day-'+p.colour]||!art['el-night-'+p.colour])||p.role==='Falconer'&&!art['el-eagle']||p.suitcase&&!art['el-suitcase']||p.snacks&&snacks.some(i=>!art[snackArt(i)])||Object.keys(leaderCards).some(id=>leaderCards[id].role===p.role&&!art[id])))||game.options.pool==='el'&&missingCommon()||game.options.staff==='red'&&!art['el-staff']
  $('#modules').textContent=(overlayArt(game)?islandName(game)+' · ':'')+poolName(game)+' · '+staffName(game)+' · Five rounds'
  const missing=[
    ...(!art.board||snake&&!art.snake?['base']:[]),
    ...(incompleteEL?['el']:[]),...(incompleteME?['me']:[]),...(incompleteTP?['tp']:[]),
    ...(missingPieces('ss',8)||missingRevision(revisions,'ss')?['ss']:[]),...(missingPieces('pr',16)?['pr']:[])
  ]
  $('#banner').hidden=!missing.length
  $('#load').dataset.pack=missing[0]||''
  $('#missingArt').textContent=missing.length?'Missing artwork · '+missing.map(k=>sets[k].name).join(' · ')+'. List controls are available.':''
  $('.bar').style.setProperty('--seat',game.done?'var(--line)':hues[active(game).colour])
  $('#active').textContent='Round '+roman[game.round]+' · '+(game.done?'Finished':game.pending?.kind==='returnFear'?'Returns':playerLabel(active(game)))
  $('#meta').textContent=game.done?headline(finalResults(game)):['keep','returnFear'].includes(game.pending?.kind)?'Round upkeep':game.pending?'Resolve effect':game.forcePass?'Passing this round':game.main?'Free actions':game.additional?'Additional main action':'Main action available'
  $('#turn').textContent=game.done?'Results':game.pending?'Resolve':game.main?'Finish turn':'Actions'
  if(game.solo&&!game.done&&active(game).rival){
    $('#turn').textContent='Rival'
    $('#meta').textContent=game.solo.used.length+' of '+(game.solo.used.length+game.solo.stack.length)+' tiles played'
  }
  $('#latest').textContent=game.done?'All archaeologists have returned. Open Results to check the final scores.':game.log.at(-1)||(game.solo?'Open Rival to reveal the first tile.':'Tap a camp or idol on the island, or choose Actions.')
  $('#latest').title=$('#latest').textContent
  $('#readLatest').hidden=!game.log.length||game.done
  stockBar()
  for(const b of $('#views').children)b.setAttribute('aria-pressed',b.textContent===state.view)
  $('#players').replaceChildren(...game.players.map((player,i)=>{
    const {colour}=player
    const b=button(player.name||colour,()=>{state.i=i;renderPlayer();$('aside').scrollTop=0;save()})
    if(player.role&&!simple(player.role)&&art[roleArt(player)])b.prepend(img(roleArt(player),player.role))
    b.title=playerLabel(player)+(player.role?' · '+player.role:'')
    b.setAttribute('aria-label',b.title)
    if(i===game.active&&!game.done)b.setAttribute('aria-current','true')
    b.style.setProperty('--colour',hues[colour])
    return b
  }))
  renderPlayer()
  renderSurface()
}
function focusView(){
  const surface=$('#surface')
  const target=surface.querySelector('.readyRoute.glassRoute')||surface.querySelector('.readyRoute')||surface.querySelector('.nextRoute.glassRoute')||surface.querySelector('.nextRoute')||surface.querySelector('.currentRow')
  const y=state.view==='Research'&&target?target.offsetTop-surface.clientHeight/2:0
  surface.scrollTo(0,state.view==='Island'&&surface.querySelector('.scene')?surface.scrollHeight:y)
}
const boardView=$('#liveBoard'),matWindow=$('#matWindow')
function matScale(scale=1){
  const scene=matWindow.querySelector('.scene')
  if(!scene)return
  const centre=(matWindow.scrollLeft+matWindow.clientWidth/2)/scene.offsetWidth
  const mid=(matWindow.scrollTop+matWindow.clientHeight/2)/scene.offsetHeight
  scene.style.width=scale*100+'%'
  matWindow.scrollTo(centre*scene.offsetWidth-matWindow.clientWidth/2,mid*scene.offsetHeight-matWindow.clientHeight/2)
  scaleLabel(scale)
}
function scaleLabel(scale){
  $('#matScale').textContent=Math.round((scale||1)*100)+'%'
  $('#matIn').disabled=scale>=5
  $('#matOut').disabled=!scale||scale<=1
}
enablePinch(matWindow,scaleLabel)
$('#matFit').onclick=()=>matScale()
for(const [id,by] of [['matIn',.5],['matOut',-.5]])$('#'+id).onclick=()=>matScale(Math.min(5,Math.max(1,parseInt($('#matScale').textContent)/100+by)))
boardView.onclose=()=>{matWindow.replaceChildren();$('#matContents').replaceChildren()}
function viewMat(p,mat,container,stats){
  $('#matTitle').textContent=playerLabel(p)+(p.role?' · '+p.role:'')
  const scene=make('div','scene'),contents=$('#matContents')
  // Only public board pieces are copied. The deck stays face down.
  scene.append(mat.cloneNode(true))
  matWindow.replaceChildren(scene)
  contents.replaceChildren()
  if(mat.classList.contains('leaderMat')){
    contents.append(stats.cloneNode(true))
    contents.firstChild.hidden=false
  }
  for(const node of container.querySelectorAll('.campTray,.owlTokens,.reserveRow'))contents.append(node.cloneNode(true))
  for(const b of boardView.querySelectorAll('#matWindow button,#matContents button')){
    b.tabIndex=-1
    b.setAttribute('aria-disabled','true')
  }
  boardView.showModal()
  boardView.scrollTop=0
  matWindow.scrollTo(0,0)
  scaleLabel(1)
}
function renderPlayer(){
  const p=game.players[state.i],e=$('#expedition')
  Array.from($('#players').children).forEach((el,i)=>el.setAttribute('aria-pressed',i===state.i))
  const heading=make('div','heading')
  const inspecting=state.i!==game.active&&!game.done
  heading.append(make('h3','',playerLabel(p)+(p.role?' · '+p.role:' expedition')),make('span','sub',p.seat===game.first+1?'Starting player':'Seat '+p.seat))
  if(inspecting)heading.append(button('Back to '+(active(game).name||active(game).colour),()=>$('#players').children[game.active].click(),'backSeat'))
  if(p.rival){
    e.replaceChildren(heading)
    rivalBoard(e,p)
    return
  }
  const stats=make('div','stats')
  for(const id of stockIds(p)){
    const label=id==='dark'?'dark tablet':id
    const t=make('span')
    if(art[stockId(id)])t.append(img(stockId(id)))
    t.append(stockCount(p,id)+' '+label+(stockCount(p,id)===1?'':id==='compass'?'es':'s'))
    stats.append(t)
  }
  stats.append(make('span','','·  '+p.archaeologists+' in camp'))
  e.replaceChildren(heading,stats)
  if(game.solo){
    const stack=game.solo.stack
    if(!game.done&&stack.length)e.append(make('p','sub','Rival · '+stack.length+' left · visible arrow '+direction(game,stack[0])))
    soloGoals(e)
  }
  stats.hidden=!!art.board&&state.i===game.active&&!$('#stock').hidden
  const mine=state.i===game.active&&!game.done&&!['keep','returnFear'].includes(game.pending?.kind)
  const canSlot=mine&&p.idols>0&&p.slots.filter(Boolean).length<slotValues(p).length&&actions(game).some(a=>a.id.startsWith('slot:'))
  let mat
  if(p.role&&!simple(p.role)){
    mat=leaderBoard(p,game,e,{make,button,img,tile,inspect,hues,canSlot,idolMenu,legal:mine?actions(game):[],ability:k=>leaderMenu(p,Number.isInteger(k)?k:0)})
  }else if(art.board){
    mat=make('div','mat')
    const face=tile('player'+p.colour,playerLabel(p)+' player board',p.archaeologists+' in camp · '+p.deck.length+' in deck')
    face.className='matFace'
    mat.append(face)
    const pile=img('back','Deck')
    pile.className='pile'
    if(p.deck.length)mat.append(pile)
    mat.style.setProperty('--colour',hues[p.colour])
    for(let i=0;i<p.archaeologists;i++){
      const worker=make('i','worker')
      worker.style.left=(48+i*12)+'%'
      mat.append(worker)
    }
    for(let i=0;i<printedSlots(p).length;i++){
      if(!p.slots[i])continue
      const idol=img('idolTokenBack','Used idol')
      idol.className='crate'
      idol.style.left=(43+i*8.6)+'%'
      idol.style.top='8%'
      mat.append(idol)
    }
    const tokens=[...stockIds(p),'idols'].filter(id=>stockCount(p,id))
    const reserve=tokens.length>5?make('div','reserveRow'):null
    for(const [j,id] of tokens.entries()){
      const usable=id==='idols'&&canSlot
      const token=usable?button('',()=>idolMenu(),'matToken idolButton'):make('span','matToken')
      token.style.left=(29+j*8.55)+'%'
      const name=stockName(id)
      token.title=(usable?'Use an idol · ':'')+name+' · '+stockCount(p,id)
      token.setAttribute('aria-label',token.title)
      token.append(img(stockId(id),name),make('span','badge',String(stockCount(p,id))))
      ;(reserve||mat).append(token)
    }
    if(p.seat===game.first+1){
      const marker=img('startPlayer','Starting player')
      marker.className='marker'
      mat.append(marker)
    }
    e.append(mat)
    if(reserve)e.append(reserve)
  }
  if(mat){
    const open=()=>viewMat(p,mat,e,stats)
    mat.querySelector('.matFace').onclick=open
    heading.append(button('Enlarge board',open,'enlargeBoard'))
  }

  const tags=[p.casting?'Plaster Casting · '+p.casting+' tablet per guardian':'',p.wing?'Golden Wing · 1 coin per plane':'',p.bookArrows?'On notebook · '+p.bookArrows+' × arrowhead':'',p.spectacles?'Spectacles · buy exiled artefacts':'',p.helmet?'Miner’s Helmet · ignore site Fear':'',p.origin?'Tale of the Origin · spend any boon for a tablet':'',p.calendar?'Stone Calendar · start with one extra card':'',p.glassJewels?'On glass · '+p.glassJewels+' × jewel':'',p.bookTablets?'On notebook · '+p.bookTablets+' × tablet':'',p.scouting?'Scouting · choose from two sites on discovery':'',p.blindsight?'Blindsight · exile instead of the idol effect':'',p.tracking?'Tracking · reveal two guardians on discovery':'',p.net?'Landing Net · optional top placement':'',p.riders?'Divine Riders · upgrade with any boon':'',p.flight?'All travel counts as planes':'',p.mask?'Protected from guardian Fear':'',...p.travelPool]
  if(tags.some(Boolean))e.append(make('p','flag',tags.filter(Boolean).join(' · ')))
  if(game.done){
    const score=finalResults(game).ranked.find(s=>s.seat===p.seat)
    e.append(button('Place '+score.rank+' · '+score.total+' VP · View results',()=>menu(),'wide'))
  }
  if(p.glass||p.book)e.append(make('p','sub','Research · Glass '+p.glass+(p.passage!=null?' in passage '+(p.passage+1)+' / Lantern '+p.lantern:'')+' / Notebook '+bookPosition(p)+' · '+researchPoints(p)+' VP'))
  if(game.owl){
    const strip=make('div','owlTokens')
    const lantern=make('span','owlPair','Lantern · '+(p.lantern===null?'In reserve':p.lantern?'Row '+p.lantern:'At camp'))
    if(art[tokenArt('lantern',p.colour)])lantern.prepend(img(tokenArt('lantern',p.colour),'Lantern'))
    strip.append(lantern)
    for(let i=0;i<p.templeTiles.length;i+=2){
      const index=printedSlots(p).length+i/2
      const available=canSlot&&index<p.slots.length&&!p.slots[index]
      const pair=available?button('',()=>idolMenu(index),'owlPair'):make('span','owlPair')
      for(const value of p.templeTiles.slice(i,i+2))pair.append(art[owlArt(value)]?img(owlArt(value),value+' VP'):make('b','',value+' VP'))
      if(p.slots[index]&&art.idolTokenBack)pair.append(img('idolTokenBack','Filled'))
      pair.append(index>=p.slots.length?'One more tile':p.slots[index]?'Filled':available?'Use idol':'Open slot')
      strip.append(pair)
    }
    e.append(strip)
  }
  if(p.templeTiles.length)e.append(make('p','sub','Temple tiles · '+p.templeTiles.join(' + ')+' VP'))
  if(p.assistants.length){
    const assistants=make('div','team')
    for(const [index,a] of p.assistants.entries()){
      const face=assistantFace(a.id,a.gold)
      const power=assistantText(a.id,a.gold)
      const title=(a.id===rusty?'Rusty · ':'')+(a.gold?'Gold':'Silver')+' · '+(a.used?'Exhausted':a.id==='assistant9'?'Main action':'Free action')
      const open=()=>{
        inspect(face,title,power+(a.gold?'':' · Gold · '+assistantText(a.id,true)))
        if(!mine)return
        const options=actions(game).filter(o=>o.id==='assist:'+a.id||o.id==='refresh:'+a.id||
          (o.image===a.id&&/^resolve:(promote|refresh|refreshPair|train):/.test(o.id)))
        for(const opt of options)detailAction(opt)
        if(!a.used&&!options.length)$('#look').append(make('p','sub','No eligible action or payment available now.'))
      }
      if(mat&&(index<2||p.machine)&&art[face]){
        const slot=button('',open,'matAssistant'+(a.gold?' upgraded':'')+(a.used?' exhausted':''))
        if(p.machine){
          const pos=ordinaryTeam(p).indexOf(a)
          slot.style.top=a.id===rusty?'3%':'51.5%'
          if(pos===1)slot.style.left='50.65%'
        }else slot.style.top=index?'50.9%':'5.1%'
        slot.title=title+' · '+power
        slot.setAttribute('aria-label','Assistant '+(index+1)+' · '+slot.title)
        slot.append(img(face,title))
        mat.append(slot)
      }
      const b=button('',open,'assistant'+(a.used?' spent':''))
      const info=make('span')
      info.append(make('strong','',title),make('span','',power))
      if(art[face])b.append(img(face))
      b.append(info)
      assistants.append(b)
    }
    e.append(assistants)
  }
  if(p.held?.length){
    const held=make('div','heldEvents')
    const legal=mine?actions(game):[]
    for(const id of p.held){
      const card=events[id],a=legal.find(a=>a.id==='encounter:'+id)
      const timing=card.free?'Free':'Main'
      const item=button('',()=>{
        inspect(id,card.name,'Right side · '+timing+' action · '+card.later)
        if(a)detailAction(a)
        else if(mine)$('#look').append(make('p','sub',!card.free&&(game.pending||game.main)?'Available on a later main action.':'Unavailable during this choice or the cost cannot be paid.'))
      },'heldEvent')
      if(art[id])item.append(img(id,card.name))
      item.append(make('strong','',timing+' · '+card.name),make('span','',card.later))
      if(a)item.classList.add('ready')
      held.append(item)
    }
    e.append(make('p','sub','Kept encounters · '+p.held.length),held)
  }
  if(p.rubbing){
    const text='Rushing Water · '+p.rubbing+' '+(p.rubbing===1?'tablet':'tablets')+' left for playing artefacts'
    const id=Object.values(events).find(c=>c.right==='rubbing').id
    e.append(button(text,()=>inspect(id,'Rushing Water','Reserved tablets are used automatically before other tablets.'),'wide'))
  }
  if(p.mine?.length)e.append(make('p','caseText','Abandoned Mine · '+p.mine.map(where=>{
    const [type,i]=where.split(':')
    return type==='camp'?game.camps[i].name:'Site '+(+i+1)
  }).join(' · ')))
  const counts=make('div','handCount')
  const deck=()=>viewDeck(p)
  counts.append(make('span','sub',p.hand.length+' in hand · '+p.play.length+' in play'),
    button('Deck · '+p.deck.length,deck,'deckOpen'),button('Turn & icons',turnAid,'turnAid'))
  const pile=mat?.querySelector('.pile')
  if(pile){
    const open=button('',deck,'pile deckPile')
    open.setAttribute('aria-label','View deck · '+p.deck.length+' cards')
    pile.replaceWith(open)
    pile.className=''
    open.append(pile)
  }
  e.append(counts)
  function row(list,hand){
    const h=make('div',hand&&list.length>=6?'hand sixCards':'hand')
    for(const c of list){
      const b=tile(artId(p,c),cardName(c),hand?'In hand':'In play')
      const snack=p.snacks?.indexOf(c.id)
      if(!hand&&snack>=0)b.append(art[snackArt(snack)]?Object.assign(img(snackArt(snack),snackLabel[snack]),{className:'spentSnack'}):make('span','','Snack spent'))
      if(mine&&hand){
        b.onclick=()=>{
          const message=c.id==='me-starter-7'?'Free silver rotation. With three assistants, you can instead exile Teamwork as your main action to fit another widget.':
            c.id==='me-starter-6'?'Tinkering · '+installed(p.machine)+' gold widgets fitted. Choose one available benefit.':
            p.machine&&c.type==='leader'?'Free gold rotation. The top space will move to the right.':
            c.id==='me-starter-2'?'Reporting · '+reportingText(p.press)+'. Published articles still count.':
            c.id==='me-starter-3'?p.press.features.length+' feature articles left. Pay one plane after gaining a compass.':
            c.id==='me-starter-0'?'Move a top supply assistant to the bottom without using it.':
            c.id==='me-item-3'?'Notebook · '+p.book+' rows. Choose '+[1,3,5].filter(n=>p.book>=n).length+' different benefits.':
            c.id==='me-item-8'?'Guardians overcome · '+p.won.length+'. Choose '+Math.min(4,p.won.length)+' different benefits.':
            c.id==='me-item-20'?'Exile this card and discard another card from your hand to gain an item.':
            c.id===hiddenFear?'Travel only · −2 VP while held. Exile to gain Fear in play and 1 compass.':
            c.id==='el-starter-9'?placed(p)+' archaeologists placed. The specialist does not count.':
            c.id==='el-starter-14'?p.won.length+' guardians overcome.':
            c.id==='el-starter-16'||c.id==='el-starter-18'?'The snack option uses your main action. The token stays spent until the round ends.':
            c.type==='leader'&&p.ritual?'Ritual pile · '+pileSize(p)+' Fear. Performing a ritual costs at least 2 Fear and uses your main action.':
            c.id===delivery?'Use for a plane or play when gaining an item to take it into hand. Returns next round, even from exile.':
            c.id==='el-starter-20'?'Items in play · '+p.play.filter(x=>x.type==='item').length:
            c.id==='el-starter-5'?'Artefacts in play · '+p.play.filter(x=>x.type==='artefact').length:
            c.id==='el-starter-21'?'The compass is free. Trading for a jewel uses your main action.':'Choose a site to use this card for travel.'
          inspect(artId(p,c),cardName(c),message)
          const options=actions(game).filter(a=>a.id.startsWith('leader:')&&a.image===c.id||['play:','use:','passCard:','candle:','variant:'].some(prefix=>a.id===prefix+c.id))
          for(const a of options)detailAction(a)
          if(c.type==='artefact'&&!p.tablet&&!p.rubbing&&!p.suitcase?.tablet)$('#look').append(make('p','sub','Playing this artefact requires 1 tablet.'))
          if(catalogue[c.id]&&!options.length&&game.main)$('#look').append(make('p','sub','Main action already used.'))
        }
      }
      h.append(b)
    }
    e.append(h)
  }
  row(p.hand,true)
  if(state.view==='Hand'||matchMedia('(max-height:520px) and (min-width:530px)').matches){
    const cards=e.lastElementChild
    stats.after(counts,cards)
  }
  if(p.play.length){e.append(make('p','sub','In play'));row(p.play,false)}
  e.append(make('p','sub',p.idols+' available idol'+(p.idols===1?'':'s')+' · '+p.slots.filter(Boolean).length+' of '+slotValues(p).length+' slots used'+(p.fearTiles?' · '+p.fearTiles+' Fear tiles':'')))
  if(p.sacrificed)e.append(make('p','sub','Idols removed from the game · '+p.sacrificed))
  if(canSlot)e.append(button('Use an idol',()=>idolMenu()))
  if(p.won.length){
    e.append(make('p','sub','Guardians · '+p.won.length*5+' points'))
    const grid=make('div','grid')
    for(const w of p.won){
      const b=tile(w.used?'guardianBack':w.id,w.used?'Boon used':boonName(guardian(w.id).boon),'Guardian · 5 points',true)
      if(!w.used&&mine)b.onclick=()=>boon(w)
      grid.append(b)
    }
    e.append(grid)
  }
}
function viewDeck(p){
  panel(playerLabel(p)+' · Deck ('+p.deck.length+')',p.deck.length?'Grouped by card, in alphabetical order. Draw order stays hidden.':'No cards left to draw.')
  $('#movePlayer').textContent='DECK  /  '+playerLabel(p).toUpperCase()
  box.querySelectorAll('.stats,.caseText').forEach(el=>el.remove())
  const grid=make('div','deckList')
  for(const {name,image,count} of deckGroups(p,artId,cardName)){
    const b=tile(image,name,'In deck · '+count,true)
    if(count>1)b.append(make('strong','badge','×'+count))
    grid.append(b)
  }
  box.append(grid)
}
function turnAid(){
  if(art['el-reference-1']||art['el-reference-2'])return reference(art['el-reference-1']?'el-reference-1':'el-reference-2')
  panel('Turn & icons','Choose one main action. Use free actions before or afterwards, then end your turn.')
  box.append(make('h3','','Main actions'),make('p','','Dig, discover, overcome a guardian, buy a card, play a main effect, research or pass for the rest of the round.'),
    make('h3','','Travel'),make('p','','A plane can replace a car, ship or boot. A car or ship can replace a boot. Two coins hire a pilot for one plane.'),
    make('h3','','Symbols'),make('p','','Lightning means a free action. A crossed card means exile. The upgrade symbol converts a tablet to an arrowhead or an arrowhead to a jewel.'),
    make('p','sub','Import the Expedition Leaders pack in Artwork to see both sides of the printed aid.'))
}
function missingRevision(r,set){
  if(set==='ss')return r?.plane&&!art['ss-site1-0']
  return r?.key&&!art['el-artefact-7']||r?.miner&&(!art['el-assistant3']||!art['el-gold-assistant3'])
}
function canDraw(view){
  return !(['Board','Research'].includes(view)&&overlayArt(game)&&!art[overlayArt(game)]||view==='Market'||!art.board||missingRevision(game.options.replacements,'el')||missingRevision(game.options.replacements,'ss')||game.owl&&(!art['tp-owl']||game.players.some(p=>!art[tokenArt('lantern',p.colour)]))||game.spider&&(!art['tp-spider']||!art['tp-tablet'])||missingPieces('ss',8)||missingPieces('pr',16)||game.options.tp&&missingTP()||game.options.me&&missingME()||game.options.encounters&&missingEvents()||game.options.pool==='el'&&missingCommon()||(view!=='Supply'&&game.board==='snake'&&!art.snake))
}
function renderSurface(view=state.view,surface=$('#surface'),hint=$('#hint')){
  const picking=surface!==$('#surface')
  if(!picking)$('main').classList.toggle('handOnly',view==='Hand')
  surface.dataset.view=view
  surface.replaceChildren()
  hint.replaceChildren()
  if(view==='Hand'){
    surface.hidden=true
    return
  }
  surface.hidden=false
  if(!canDraw(view)){listing(view,surface);return}
  const [left,top,w,h]=game.owl&&owlBoard[view]||game.spider&&spiderBoard[view]||regions[view]
  const scene=make('div','scene')
  scene.style.aspectRatio=w+'/'+h
  if(!picking&&zoom)scene.style.width=zoom*100+'%'
  if(!picking&&whole)scene.style.width='min(100%, calc(var(--room) * '+w/h+'))'
  const base=img(view==='Supply'?'supply':game.owl?'tp-owl':game.spider?'tp-spider':game.board==='snake'?'snake':'board',view)
  base.className='base'
  Object.assign(base.style,{position:'absolute',width:(view==='Supply'?660:game.spider||game.owl?1110:700)*100/w+'%',left:-100*left/w+'%',top:-100*top/h+'%'})
  scene.append(base)
  if(overlayArt(game)&&['Board','Research'].includes(view)){
    const overlay=img(overlayArt(game),trackFor(game).name+' research track')
    overlay.className='base overlay'
    const [x,y,a,b]=regions.Research
    Object.assign(overlay.style,{position:'absolute',pointerEvents:'none',left:(x-left)*100/w+'%',top:(y-top)*100/h+'%',width:a*100/w+'%',height:b*100/h+'%'})
    scene.append(overlay)
  }
  function piece(id,label,x,y,width,note='',badge='',height=0){
    const b=button('',()=>inspect(id,label,note),'piece')
    b.setAttribute('aria-label',label)
    b.title=label
    Object.assign(b.style,{left:100*(x-left)/w+'%',top:100*(y-top)/h+'%',width:width*100/w+'%'})
    if(id)b.append(img(id))
    else{b.classList.add('hot');b.style.height=height*100/h+'%'}
    if(badge||badge===0)b.append(make('span','badge',badge))
    scene.append(b)
    return b
  }
  if(game.spider){
    const staff=game.options.staff==='red'?'el-staff':'staff'
    drawSpider(game,view,piece,{name:id=>labels[id],open:marketCard,label:staffName(game),staff:art[staff]?staff:''},altarMenu,()=>altarMenu(),actions(game))
  }
  if(view==='Board'&&game.owl){
    const staff=game.options.staff==='red'?'el-staff':'staff'
    drawOwlMarket(game,piece,{name:id=>labels[id],open:marketCard,label:staffName(game),staff:art[staff]?staff:''})
  }
  if(view==='Board'&&!game.spider&&!game.owl){
    for(const [x,id,name,count] of [[51,'back','Artefacts',game.artefacts.length],[350,'fear','Fear',game.fear],[648,'back','Items',game.items.length]])
      piece(id,name+' · '+count,x,68,85,'Cards remaining in the supply.',count)
    for(let r=game.round+1;r<=5;r++)for(const p of game.players){
      const k=income(p,r)
      if(!k)continue
      const x=110+(r-1)*120+(p.suitcase?29:-29)
      piece(k,p.role+' · round '+roman[r],x,150,23,playerLabel(p)+' gains 1 '+k+(p.suitcase?' in the suitcase.':'.'))
    }
    if(game.round<3&&game.players.some(p=>p.snacks)&&art[snackArt(0)])
      piece(snackArt(0),'Explorer · round III',350,136,18,'The Explorer receives the compass snack at the start of round III.')
    game.market.forEach((id,i)=>{if(id)piece(id,labels[id],market[i],236,87).onclick=()=>marketCard(id)})
    const staffId=game.options.staff==='red'?'el-staff':'staff'
    const marker=piece(art[staffId]?staffId:'',staffName(game),110+(game.staff-1)*120,223,31,'Round '+roman[game.round]+' · '+staffRule(game.options.staff))
    if(!art[staffId]){
      marker.classList.remove('hot')
      marker.classList.add('staffMarker',game.options.staff)
      marker.style.height=''
      marker.textContent=roman[game.round]
    }
  }
  if(view==='Board'||view==='Island'){
    function mark(seat,x,y,fn,where){
      if(seat===null)return
      const owner=game.players[seat]
      const b=piece('',playerLabel(owner)+' archaeologist',x,y,32,'',null,32)
      b.className='piece deployed'
      if(owner.grey===where)b.classList.add('grey')
      b.style.setProperty('--colour',hues[owner.colour])
      b.append(make('i','worker'))
      b.onclick=fn
    }
    const explorer=game.players.find(p=>p.snacks)
    function markSnack(where,x,y,open){
      const i=explorer?.snacks.indexOf(where)
      if(!(i>=0))return
      const token=piece(art[snackArt(i)]?snackArt(i):null,'Explorer · '+snackLabel[i],x,y,23,'Only the Explorer is barred from returning.',null,24)
      if(!art[snackArt(i)])token.textContent='S'
      token.classList.add('snackMark')
      token.onclick=open
    }
    function markCoin(where,x,y,open){
      const owner=game.players.find(p=>p.mine?.includes(where))
      if(!owner)return
      const token=piece('coin','Abandoned Mine · '+playerLabel(owner),x,y,22)
      token.style.outline='2px solid '+hues[owner.colour]
      token.style.borderRadius='50%'
      token.onclick=open
    }
    const press=game.players.find(p=>p.press)?.press
    game.sites.forEach(({face,hidden,level,worker,others,tile,guardian:guard},i)=>{
      const [x,y]=(game.owl?owlBoard.sites:game.spider?spiderBoard.sites:sites)[i],open=()=>locationMenu('site',i)
      const zone=piece('','Site '+(i+1),x,y-22,84,'',null,120)
      zone.onclick=open
      if(tile){
        const chapter=chapterOf(tile),remaining=game.encounters?.decks[chapter]?.length
        piece(tile,'Dig at site '+(i+1),x,y-31,76,'',remaining??'').onclick=open
        if(guard)piece(guard,'Guardian at site '+(i+1),x,y-43,62).onclick=open
      }else if(face){
        if(hidden.length)piece('idolTokenBack','Face-down idol',x-17,y,31,'Take both idols. Resolve only the face-up one.').onclick=open
        piece(face,idolNames[idolIndex(face)]+' idol',x+(hidden.length?17:0),y,31).onclick=open
      }
      if(!face&&!tile){
        zone.classList.add('waitingIdol')
        zone.textContent='Resolve'
        zone.onclick=()=>menu()
      }
      markSnack('site:'+i,x+31,y+20,open)
      const article=press?.sites[i]
      if(article&&art[articleArt(article)]){
        const token=piece(articleArt(article),'Article · Site '+(i+1),x,y+46,37)
        token.onclick=()=>active(game).press&&actions(game).some(a=>a.id.startsWith('write:'+i+':'))?writeArticle(i,open):open()
        if(active(game).press&&(worker===game.active||others?.includes(game.active)))token.classList.add('articleHere')
      }
      markCoin('site:'+i,x-30,y-4,open)
      mark(worker,x-(others?16:0),y+26,!face&&!tile?()=>menu():open,'site:'+i)
      if(others)mark(others[0],x+16,y+26,open,worker===others[0]?'second':'site:'+i)
    })
    game.camps.forEach(({name,blocked,workers},i)=>{
      const [x,y,bx,by]=(game.owl?owlBoard.camps:game.spider?spiderBoard.camps:camps)[i],open=()=>locationMenu('camp',i)
      piece('',name,x,y,76,'',null,123).onclick=open
      if(game.camps[i].guardian)piece(game.camps[i].guardian,'Guardian · '+name,x,y-24,57).onclick=open
      if(blocked)piece('block','Blocked · '+name,bx,by,39,'The second space is unavailable for this game.')
      markSnack('camp:'+i,x+24,by-32,open)
      markCoin('camp:'+i,x-27,y,open)
      mark(workers[0],x-18,by,open,'camp:'+i+':0')
      mark(workers[1],bx,by,open,'camp:'+i+':1')
    })
  }
  if(view==='Board'||view==='Research'){
    researchBoard(piece)
    if(view==='Research')hint.append(button('View routes',()=>researchMenu(),'gold'))
  }
  if(view==='Supply'){
    for(const [id,pos] of Object.entries(resources)){
      const count=Math.max(0,game.supply[id])
      piece(id,labels[id]+' · '+Math.max(0,count),...pos,id==='arrowhead'?37:61,'Current supply.',count)
    }
    for(const [id,x,label,n] of [['siteTileLevel1Back',366,'Level I sites',game.siteDecks[0].length],['guardianBack',468,'Guardians',game.guardians.length],['siteTileLevel2Back',580,'Level II sites',game.siteDecks[1].length]])
      piece(id,label+' · '+n,x,181,80,'Face-down stack',n)
    game.assistants.forEach((stack,i)=>{
      if(stack.length)piece(stack[0],'Assistant stack '+(i+1),475+i*74,75,56,'',stack.length).onclick=()=>supplyAssistant(stack[0])
    })
    game.players.forEach(({colour},i)=>{
      if(game.players[i].rival&&!rivalNotebook(game.options.solo)){
        if(!game.spider&&!game.players[i].glass)piece('glass'+colour,'Rival magnifying glass',473+i*50,18,24,'Starting position')
        return
      }
      if(game.players[i].book)return
      const x=473+i*50
      const b=piece('book'+colour,playerLabel(game.players[i])+' research tokens',x,18,29,'Starting position')
      const glass=img('glass'+colour)
      Object.assign(glass.style,{position:'absolute',width:'84%',top:'-4%',left:'8%'})
      if(!game.spider&&!game.players[i].glass)b.append(glass)
    })
  }
  surface.append(scene)
  const descriptions={Board:'Tap a card or tile to inspect it.',Island:game.camps.filter(c=>c.blocked).length+' second spaces blocked',Research:'Gold · affordable. Dashed · missing resources.',Supply:game.assistants.flat().length+' assistants remaining'}
  hint.append(make('span','',descriptions[view]))
  if(['Board','Island','Research'].includes(view)){
    hint.append(button(whole?'Fit width':'Fit all',()=>changeScale(whole?'width':'whole'),'fitButton'))
  }
  const zoomButton=button(zoom?'Fit width':'Zoom in',()=>changeScale(zoom?'width':'zoom'))
  zoomButton.className='scaleButton'
  hint.append(zoomButton)
}
function archiveGrid(p,container){
  const grid=make('div','archiveGrid')
  const legal=p===active(game)?actions(game):[]
  for(const id of p.archive){
    const t=tile(id,labels[id],'',true)
    t.append(make('small','',price(catalogue[id])))
    if(legal.some(a=>a.id==='buy:'+id))t.classList.add('canBuy')
    t.onclick=()=>marketCard(id)
    grid.append(t)
  }
  container.append(grid)
  container.append(make('p','sub',p.refilled?'Refill used · no further refills.':'Empty once to pack 1 compass and draw 3 new artefacts.'))
}
function listing(view,surface){
  const pad=make('div',view==='Market'?'pad marketList':'pad')
  const title=t=>pad.append(make('h2','',t))
  const line=t=>pad.append(make('p','',t))
  if(view==='Board'||view==='Market'){
    if(view==='Board')title('Round '+roman[game.round]+' · Market')
    const p=active(game)
    if(!game.done&&!art.board)line(playerLabel(p)+' · '+p.coin+' coins · '+p.compass+' compasses')
    const legal=actions(game)
    line(game.done?'Final market':game.main?'Refill at the end of the turn.':game.pending?'Resolve the current choice before buying.':legal.some(a=>a.id.startsWith('buy:'))?'Gold outline · affordable now':'No affordable cards at the moment.')
    const grid=make('div','grid')
    for(const id of game.market){
      if(!id){grid.append(make('div','gap','Refill at turn end'));continue}
      const b=tile(id,labels[id],'',true)
      b.onclick=()=>marketCard(id)
      const affordable=legal.some(a=>a.id==='buy:'+id)
      if(affordable)b.classList.add('canBuy')
      b.setAttribute('aria-description',price(catalogue[id])+(affordable?' · Affordable':''))
      b.append(make('small','',price(catalogue[id])))
      grid.append(b)
    }
    pad.append(grid)
    if(p.archive){
      title('Professor’s archive')
      line(caseText(p))
      archiveGrid(p,pad)
    }
    const exiled=exiledArtefacts(game,p)
    if(exiled.length){
      title('Spectacles · exiled artefacts')
      const row=make('div','grid')
      for(const id of exiled){
        const b=tile(id,labels[id],'',true)
        b.append(make('small','',price(catalogue[id])))
        if(legal.some(a=>a.id==='buy:'+id))b.classList.add('canBuy')
        b.onclick=()=>marketCard(id)
        row.append(b)
      }
      pad.append(row)
    }
    pad.append(button('View exile · '+game.exile.length,showExile,'wide'))
    line('Remaining · '+game.artefacts.length+' artefacts · '+game.items.length+' items · '+game.fear+' Fear')
  }
  if(view==='Board'||view==='Island'){
    title('Island')
    for(const t of targets(game))if(!t.slot&&!['guard','templeGuard'].includes(t.type))pad.append(button(t.label+' · '+t.note,()=>locationMenu(t.type,t.i),'place'))
  }
  if(view==='Board'||view==='Research'){
    title(trackFor(game).name+' · Research')
    if(game.spider)pad.append(button('View altars and dark tablets',()=>altarMenu(),'wide'))
    if(game.rescue.length)pad.append(button('Rescue stack · '+game.rescue.length+' left · '+assistantText(game.rescue[0],false),rescueTop,'wide'))
    pad.append(button('View routes',()=>researchMenu(),'gold wide'))
    if(game.tree)for(const row of [3,5])for(const col of row===3?[0]:[0,1]){
      const spot=spaceInfo(game,row,col)
      pad.append(button(locationName(spot)+' · '+game.tree[row].hidden.length+' hidden',()=>researchMenu(spot),'wide'))
    }
    if(game.waterfall){
      for(const row of cataractRows)pad.append(button('Row '+row+' · '+describe(cataract(game,row).cost),()=>researchMenu(spaceInfo(game,row,0)),'wide'))
      pad.append(button('Hidden sites · '+game.waterfall.hidden.length+' left',()=>game.pending?.op==='hiddenSite'?menu():researchMenu(spaceInfo(game,4,0)),'wide'))
    }
    if(game.lizard){
      pad.append(button('Temple guardian · '+(!game.lizard.guardian?'Overcome':game.lizard.revealed?'Revealed':'Face down'),()=>researchMenu(spaceInfo(game,4,0)),'wide'))
      line('Spare idols · '+(game.lizard||game.spider).spares.length)
    }
    if(game.monkeyArtefact){
      pad.append(button('Temple artefact · '+catalogue[game.monkeyArtefact].name,()=>researchMenu(spaceInfo(game,4,0)),'wide'))
      for(const row of [3,5])line('Row '+row+' · '+game.monkeyBonuses[row].length+' face-down bonuses')
    }else line(game.research.filter(Boolean).map(s=>rewardName(bonusEffect(s.face))).join(' · '))
    if(game.owl)line('Owl tiles · '+game.temple.filter(t=>t.points).reduce((sum,t)=>sum+t.count,0)+' on the track and summit · '+game.temple[4].count+' summit idols')
    else line(game.templeBonuses.length+' face-down bonuses at the Lost Temple. Stacks · '+game.temple.map(t=>t.count).join(' / '))
  }
  if(view==='Board'||view==='Supply'){
    title('Supply')
    line(Object.entries(game.supply).map(([id,n])=>labels[id]+' '+n).join(' · '))
    line(game.siteDecks[0].length+' level I · '+game.siteDecks[1].length+' level II · '+game.guardians.length+' guardians')
    line(game.assistants.flat().length+' assistants · Silver side up')
    for(const stack of game.assistants)if(stack.length)pad.append(button(assistantText(stack[0],false),()=>supplyAssistant(stack[0]),'wide'))
  }
  surface.append(pad)
}
// An orientation change can turn the side panel into a much shorter column.
matchMedia('(max-height:520px) and (min-width:530px)').addEventListener('change',()=>{
  renderPlayer()
  $('aside').scrollTop=0
})
const staffRule=value=>value==='red'?'Exile the two nearest cards on each side before moving. Round I has only one artefact.':'Exile the nearest card on each side before moving.'
let mixDraft=preset(0),includeEncounters=false,localCount=2,localRole='standard'
const selectedTrack=()=>$('#trackChoice').value==='printed'?$('#boardChoice').value:$('#trackChoice').value
const dealParts=()=>ensureParts(mixDraft,selectedTrack(),+$('#count').value)
const isSolo=()=>$('#playMode').value==='solo'
let counts=[5,0,0],fixed={},lastCount=-1
const specials=jobs.slice(5)
const soloConfig=()=>({level:counts[1]+2*counts[2],counts:[...counts],fixed:{...fixed},goals:+$('#rivalGoals').value,
  priority:$('#priorityGoal').checked,left:[...defaultLeft],extra:$('#boardChoice').value==='owl'?'right':'left'})
const minimums=()=>coloursOfTiles.map(c=>Object.values(fixed).filter(x=>x===c).length)
function balance(i,value){
  const min=minimums()
  const delta=value-counts[i]
  counts[i]=value
  for(let n=0;n<Math.abs(delta);n++){
    const other=[0,1,2].filter(j=>j!==i)
    const room=j=>counts[j]-min[j]
    // Preserve the previously edited count whenever the total permits it.
    const j=other.filter(k=>delta<0||room(k)>0).sort((a,b)=>Number(a===lastCount)-Number(b===lastCount)||(delta>0?room(b)-room(a):a-b))[0]
    counts[j]+=delta>0?-1:1
  }
}
function drawDifficulty(){
  const min=minimums(),free=5-Object.keys(fixed).length
  coloursOfTiles.forEach((c,i)=>{
    const el=$('#count-'+c)
    el.replaceChildren()
    for(let n=min[i];n<=min[i]+free;n++)el.add(new Option(n,n,false,n===counts[i]))
  })
  for(const job of specials)$('#fix-'+job).value=fixed[job]||''
  $('#fixedActions summary').textContent='Choose specific actions · '+(5-free)+' fixed'
}
for(const [i,c] of coloursOfTiles.entries()){
  const label=make('label','rivalType '+c,c+' +'+i),el=make('select')
  el.id='count-'+c
  el.onchange=()=>{balance(i,+el.value);lastCount=i;drawDifficulty();dealPreview()}
  label.append(el);$('#colourCounts').append(label)
}
for(const job of specials){
  const label=make('label','',soloNames[job]),el=make('select')
  el.id='fix-'+job
  el.add(new Option('Random',''))
  for(const c of coloursOfTiles)el.add(new Option(c[0].toUpperCase()+c.slice(1),c))
  el.onchange=()=>{
    delete fixed[job]
    if(el.value){
      const i=coloursOfTiles.indexOf(el.value)
      if(counts[i]===minimums()[i])balance(i,counts[i]+1)
      fixed[job]=el.value
    }
    drawDifficulty();dealPreview()
  }
  label.append(el);$('#fixedRows').append(label)
}
$('#clearFixed').onclick=()=>{fixed={};drawDifficulty();dealPreview()}
$('#resetMix').onclick=()=>{lastCount=-1;counts=[5,0,0];$('#clearFixed').click()}
function prepareSolo(opt){
  $('#playMode').value=opt?'solo':'local'
  lastCount=-1
  counts=opt?.counts?[...opt.counts]:countsForLevel(opt?.level??0)
  fixed={...opt?.fixed}
  drawDifficulty()
  $('#rivalGoals').value=opt?.goals??0
  $('#priorityGoal').checked=!!opt?.priority
}
function modeFields(){
  const solo=isSolo()
  $('#soloOptions').hidden=!solo
  $('#setupJump option[value=soloOptions]').hidden=!solo
  $('#count').parentElement.hidden=solo
  $('#count').disabled=solo
  $('#count').value=solo?'2':String(localCount)
  $('#roleChoice').querySelector('[value=standalone]').disabled=solo
  if(solo&&standalone())$('#roleChoice').value='leaders'
  $('#seatHint').textContent=solo?'The rival opens every round. You start with one coin and one compass.':'Choose colours in clockwise order. Leave names blank to use the colours.'
  orderFields()
}
function soloPreview(){
  const o=soloConfig()
  if(!isSolo())return
  $('#priorityRow').hidden=!o.goals
  $('#levelDisplay').textContent='Difficulty '+o.level+' / 10'
  const mix=lineUp(o,+$('#seed').value)
  const lines=['green','red','purple'].map(c=>jobs.filter(j=>mix[j]===c).map(j=>soloNames[j]).join(', ')).map((s,i)=>s?['Green · ','Red · ','Purple · '][i]+s:'').filter(Boolean)
  $('#rivalPlan').textContent=(counts[0]&&counts[2]?'Custom mix · ':'')+lines.join(' / ')
}
$('#playMode').onchange=()=>{
  if(isSolo()){
    localCount=+$('#count').value
    localRole=$('#roleChoice').value
  }else if(localRole==='standalone'&&playingLeaders())$('#roleChoice').value=localRole
  modeFields()
}
$('#setupJump').onchange=e=>{
  const section=document.getElementById(e.target.value)
  e.target.value=''
  if(!section||section.hidden)return
  const dialog=$('#settings')
  dialog.scrollTop+=section.getBoundingClientRect().top-dialog.getBoundingClientRect().top-10
  section.tabIndex=-1
  section.focus({preventScroll:true})
}
// Enter while editing a name or the seed must never submit a new deal.
$('#options').addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.matches('input')&&!e.isComposing){
    e.preventDefault()
    e.target.blur()
  }
})
for(const id of ['rivalGoals','priorityGoal','seed'])$('#'+id).oninput=dealPreview
const playingLeaders=()=>$('#roleChoice').value!=='standard'
const standalone=()=>$('#roleChoice').value==='standalone'
const rosterOptions=()=>standalone()?missingRoles.slice(0,+$('#count').value===2?2:4):[...availableRoles(true),'Prospector','Traveller']
let revised={}
const revisionNames={key:'Stone Key',miner:'Miner',plane:'Crashed plane'}
function tick(parent,title,on,id,change,partial=false){
  const label=make('label'),el=Object.assign(make('input'),{type:'checkbox',id,checked:on,indeterminate:partial})
  el.onchange=()=>change(el.checked)
  label.append(el,document.createTextNode(title));$(parent).append(label)
}
function follow(bit,key){
  const defaults=replacements(mixDraft)
  for(const [name,source,group] of [['key',1,'artefacts'],['miner',1,'assistants'],['plane',8,'sites']])
    if(bit===source&&(!key||key===group))revised[name]=defaults[name]
}
function groups(){
  $('#wholeSets').replaceChildren()
  setNames.forEach((name,i)=>{
    const bit=1<<i
    const keys=Object.keys(sources).filter(k=>sources[k]&bit)
    const states=keys.map(k=>!!(mixDraft[k]&bit))
    if(i===1)states.push(includeEncounters)
    const full=states.every(Boolean),partial=!full&&states.some(Boolean)
    tick('#wholeSets',name+(partial?' · partial':''),full,'set-'+i,on=>{
      for(const k of keys)mixDraft[k]=on?mixDraft[k]|bit:mixDraft[k]&~bit
      if(i===1)includeEncounters=on
      follow(bit);drawMix();dealPreview()
    },partial)
  })
  $('#replacementRows').replaceChildren()
  const update=()=>$('#revisions summary').textContent='Replacements · '+Object.values(revised).filter(Boolean).length+' of 3'
  for(const [k,name] of Object.entries(revisionNames))
    tick('#replacementRows',name+' · '+(k==='plane'?'Shipment':'Leaders'),revised[k],'rev-'+k,on=>{revised[k]=on;update();dealPreview()})
  update()
}
for(const [id,bits] of [['noSets',0],['allSets',31]])$('#'+id).onclick=()=>{
  mixDraft=preset(bits);includeEncounters=!!bits;revised=replacements(mixDraft);drawMix();dealPreview()
}
function drawMix(){
  groups()
  $('#extraRows').replaceChildren()
  $('#partRows').replaceChildren()
  for(const [target,first,last] of [['partRows',0,3],['extraRows',3,5]]){
  for(const [key,mask] of Object.entries(sources)){
    const row=make('tr')
    row.append(make('th','',partLabels[key]))
    if(first&&!(mask&24))continue
    setNames.forEach((name,i)=>{
      if(i<first||i>=last)return
      const bit=1<<i,cell=make('td')
      const encounter=key==='sites'&&i===1
      if(encounter||bit&mask){
        const label=make('label'),input=Object.assign(make('input'),{type:'checkbox',checked:encounter?includeEncounters:!!(mixDraft[key]&bit)})
        input.setAttribute('aria-label',name+' · '+partLabels[key])
        input.onchange=()=>{
          if(encounter)includeEncounters=input.checked
          else mixDraft[key]^=bit
          follow(bit,key);groups()
          dealPreview()
        }
        label.append(input)
        cell.append(label)
      }else cell.textContent='–'
      row.append(cell)
    })
    $('#'+target).append(row)
  }
  }
}
// Each legal permutation occurs once, including both three-player alternatives.
function missingOrders(n,partial=[]){
  if(partial.length===n)return missingLineup(partial)?[partial]:[]
  return missingRoles.filter(r=>!partial.includes(r)).flatMap(r=>missingOrders(n,[...partial,r]))
}
function fitMissing(seat,requested){
  const teams=missingOrders(+$('#count').value).filter(team=>!requested||team[seat]===requested)
  const score=team=>team.reduce((v,r,i)=>v+Number(r===roster[i]),0)
  return teams.sort((a,b)=>score(b)-score(a))[0]
}
let roster=[...rosterOptions()]

function dealPreview(){
  soloPreview()
  const island=$('#boardChoice').value==='owl'?'Owl':$('#boardChoice').value==='spider'?'Spider':$('#boardChoice').value==='snake'?'Snake':'Bird'
  const track=$('#trackChoice').value
  const players=draft.slice(0,+$('#count').value).map((colour,i)=>{
    const name=draftNames[i]?.trim().replace(/\s+/g,' ')
    if(isSolo()&&!i)return {colour,name:'Rival',role:null}
    return {colour,name:name===colour?'':name,role:playingLeaders()?roster[i]:null}
  })
  const temple=track==='printed'?island+' Temple':(track==='tree'?'Tree':track==='waterfall'?'Waterfall':track==='monkey'?'Monkey':'Lizard')+' Temple · '+island+' island'
  moduleInfo()
  const defaults=replacements(mixDraft)
  const changes=Object.keys(revised).filter(k=>defaults[k]!==revised[k]).map(k=>(revised[k]?'Revised ':'Original ')+revisionNames[k])
  const content=[presetLabel(dealParts(),includeEncounters,true),...changes].join(' · ')
  const staff=$('#staffChoice').selectedOptions[0].text+' moon staff'
  const summary=$('#dealPreview')
  summary.replaceChildren(make('strong','',[...(isSolo()?['Solo · level '+soloConfig().level]:[]),temple,staff].join(' · ')),make('span','sub',content))
  for(const p of players){
    const row=make('span','previewSeat',playerLabel(p)+(p.role?' · '+p.role:''))
    row.style.setProperty('--seat',hues[p.colour])
    summary.append(row)
  }
}
function roleFields(){
  const allowed=rosterOptions()
  if(standalone())roster=fitMissing()
  // Replace only unavailable roles, keeping eligible seats in their original positions.
  const selected=Array.from({length:+$('#count').value},(_,i)=>roster[i])
  const spare=[...new Set([...roster,...allowed])].filter(r=>allowed.includes(r)&&!selected.includes(r))
  roster=selected.map(r=>allowed.includes(r)?r:spare.shift()).concat(spare)
  dealPreview()
  $('#roles').hidden=!playingLeaders()
  if(!playingLeaders())return
  $('#assignments').replaceChildren(...roster.slice(0,+$('#count').value).map((role,i)=>{
    if(isSolo()&&!i)return document.createDocumentFragment()
    const label=make('label'),select=make('select')
    label.append(make('span','',draftNames[i]?.trim()||draft[i]))
    if(!simple(role)&&art[roleArt({role})])label.firstChild.prepend(img(roleArt({role}),''))
    select.setAttribute('aria-label','Seat '+(i+1)+' leader')
    const simpleGroup=Object.assign(make('optgroup'),{label:'Simple leaders'})
    for(const r of allowed)(simple(r)?simpleGroup:select).append(new Option(r,r,false,r===role))
    if(simpleGroup.children.length)select.append(simpleGroup)
    select.value=role
    if(simple(role))label.firstChild.append(make('span','simpleTag','Simple leader'))
    select.onchange=()=>{
      if(standalone()){roster=fitMissing(i,select.value);roleFields();return}
      const j=roster.indexOf(select.value)
      ;[roster[i],roster[j]]=[roster[j],roster[i]]
      roleFields()
    }
    label.append(select)
    return label
  }))
}
$('#randomRoles').onclick=()=>{
  if(standalone()){
    const teams=missingOrders(+$('#count').value)
    roster=teams[Math.floor(crypto.getRandomValues(new Uint32Array(1))[0]/4294967296*teams.length)]
    roleFields()
    return
  }
  roster=[...rosterOptions()]
  for(let i=roster.length-1;i>0;i--){
    const j=Math.floor(crypto.getRandomValues(new Uint32Array(1))[0]/4294967296*(i+1))
    ;[roster[i],roster[j]]=[roster[j],roster[i]]
  }
  roleFields()
}
function moduleInfo(){
  const parts=dealParts(),track=selectedTrack(),n=+$('#count').value,staff=$('#staffChoice').value
  const {pool,me,tp}=flags(parts)
  const help=standalone()?'Journalist and Mechanic, plus Prospector or Traveller for seat three and both for four.':
    playingLeaders()?'Choose any leader. Each simple leader takes two items from the supply.':''
  const items=40+(parts.items&8?20:0)+(parts.items&16?2:0)+(parts.items&1?18:0)+(parts.items&2?21:0)-(playingLeaders()?2*roster.slice(isSolo()?1:0,n).filter(simple).length:0)
  const artefacts=35+(parts.artefacts&8?30:0)+(parts.artefacts&16?2:0)+(parts.artefacts&1?12:0)+(parts.artefacts&2?13:0)
  $('#poolInfo').textContent=items+' items · '+artefacts+' artefacts · '+idolTotal(parts.idols,track)+' idols'+(includeEncounters?' · Encounters on':'')+'. '+help
  const extra=parts.idols^mixDraft.idols
  $('#minimum').hidden=!extra
  $('#minimum').textContent=extra?'This track needs '+idolMinimum(track,n)+' idols. Adding the '+setNames[Math.log2(extra)]+' idols for this deal.':''
  const notes=[]
  if(missingRevision(revised,'el'))notes.push('Add Expedition Leaders artwork for replacements.')
  if(revised.plane&&!art['ss-site1-0'])notes.push('Add Surprise Shipment artwork for the revised plane.')
  if(missingPieces('ss',8,parts))notes.push('Add Surprise Shipment.zip in Artwork.')
  if(missingPieces('pr',16,parts))notes.push('Add promo cards.zip in Artwork.')
  if((tp&&missingTP(parts))||['owl','spider'].includes(track)&&!art['tp-'+track])notes.push('Add the Twisted Paths artwork for all pictures.')
  if(me&&missingME(parts))notes.push('Add The Missing Expedition artwork for all pictures.')
  if(includeEncounters&&missingEvents())notes.push('Encounter art needs The Missing Expedition v2 or the missing sheet.')
  $('#meInfo').textContent=notes.join(' ')
  $('#meInfo').hidden=!notes.length
  $('#staffInfo').textContent=staffRule(staff)
  if(pool==='el'&&missingCommon(parts)||staff==='red'&&!art['el-staff'])$('#staffInfo').textContent+=' Add the Expedition Leaders pack in Artwork for all pictures.'
}
$('#trackChoice').onchange=()=>{boardInfo();dealPreview()}
$('#roleChoice').onchange=roleFields
$('#staffChoice').onchange=dealPreview
let draft=[],draftNames=[]
function boardInfo(){
  const owl=$('#boardChoice').value==='owl',twisted=owl||$('#boardChoice').value==='spider'
  $('#trackChoice').disabled=twisted
  if(twisted){
    $('#trackChoice').value='printed'
    $('#boardInfo').textContent=owl?'Owl Temple uses the printed track only. Explore a passage to start your lantern. Each pair of tiles adds an idol slot.':'Spider Temple uses its printed track only. A leader is recommended. Reach row 2 to unlock the first altar.'
    return
  }
  const snake=$('#boardChoice').value==='snake'
  const track=$('#trackChoice').value
  if(track==='tree'){
    $('#boardInfo').textContent='Tree Temple · The glass can offer idols at the two chambers. The notebook takes hidden idols. '+(snake?'Keep Snake travel costs. No rescue stack. ':'Snake is recommended for its varied travel costs. ')+(!art['me-tree']?'Add The Missing Expedition artwork for this track.':'')
    return
  }
  if(track==='waterfall'){
    $('#boardInfo').textContent='Waterfall Temple · Both cataracts change after each crossing. Only the glass can visit the hidden sites. '+(snake?'Keep Snake travel costs. No rescue stack. ':'')+(!art['me-waterfall']||!art['me-cataract']?'Add The Missing Expedition artwork for this track.':'')
    return
  }
  if(track!=='printed'){
    $('#boardInfo').textContent=(track==='lizard'?'Lizard Temple · A guardian blocks row 4. ':'Monkey Temple · The glass and notebook take separate paths. ')+(snake?'Keep Snake travel costs. No rescue stack.':'Snake is recommended for its varied travel costs.')+(!art['el-'+track]?' Add the Expedition Leaders pack for the board image.':'')
    return
  }
  $('#boardInfo').textContent=snake?'Mixed travel costs, an assistant rescue and shared research bonuses.'+(!art.snake?' Load the reverse board from Artwork or use the lists.':''):'The original research track. Recommended for your first game.'
}
$('#boardChoice').onchange=()=>{boardInfo();dealPreview()}
function orderFields(){
  const n=+$('#count').value
  $('#order').replaceChildren(...draft.slice(0,n).map((colour,i)=>{
    const l=make('label','',isSolo()?(i?'Your colour':'Rival colour'):i?'Seat '+(i+1):'First player')
    const select=make('select')
    colours.forEach(c=>select.add(new Option(c,c,false,c===colour)))
    select.onchange=()=>{
      const j=draft.indexOf(select.value)
      ;[draft[i],draft[j]]=[draft[j],draft[i]]
      orderFields()
    }
    select.style.setProperty('--seat',hues[colour])
    l.append(select)
    const field=make('label','','Name')
    const input=Object.assign(make('input'),{type:'text',maxLength:24,value:draftNames[i]||'',placeholder:colour,autocomplete:'off'})
    input.setAttribute('aria-label','Seat '+(i+1)+' name')
    input.oninput=()=>{draftNames[i]=input.value;roleFields()}
    field.append(input)
    return isSolo()&&!i?[l,make('span','soloSeat','Automated')]:[l,field]
  }).flat())
  roleFields()
}
$('#new').onclick=()=>{
  localCount=state.n
  localRole='standard'
  prepareSolo(game.options.solo)
  $('#setupJump').value=''
  for(const d of document.querySelectorAll('#options details'))d.open=false
  draftNames=game.players.map(p=>p.rival?'':p.name||'')
  draft=[...state.order,...colours.filter(c=>!state.order.includes(c))]
  mixDraft={...partsFor(game.options)}
  revised={...(game.options.replacements??replacements(mixDraft))}
  includeEncounters=!!game.options.encounters
  drawMix()

  $('#roleChoice').value=!game.solo&&!game.options.openRoster&&missingLineup(game.options.leaders)?'standalone':game.options.leaders.some(Boolean)?'leaders':'standard'
  $('#count').value=state.n
  roster=game.options.leaders.some(Boolean)?[...game.options.leaders]:[...rosterOptions()]
  $('#staffChoice').value=game.options.staff
  $('#trackChoice').value=overlayArt(game)?game.options.track:'printed'
  $('#boardChoice').value=game.board
  boardInfo()
  $('#seed').value=state.s
  modeFields()
  $('#settings').showModal()
  $('#settings').scrollTop=0
}
$('#count').onchange=orderFields
$('#random').onclick=()=>{$('#seed').value=crypto.getRandomValues(new Uint32Array(1))[0];dealPreview()}
$('#options').onsubmit=e=>{
  e.preventDefault()
  const n=+$('#count').value,s=+$('#seed').value,order=draft.slice(0,n)
  const config={parts:dealParts(),replacements:{...revised}}
  if(playingLeaders())config.leaders=isSolo()?[null,roster[1]]:roster.slice(0,n)
  if(isSolo())config.solo=soloConfig()
  else if(playingLeaders()&&!standalone()&&missingLineup(config.leaders))config.openRoster=true
  if(includeEncounters)config.encounters=true
  if($('#trackChoice').value!=='printed')config.track=$('#trackChoice').value
  game=start(n,s,order,$('#boardChoice').value,{...config,staff:$('#staffChoice').value})
  game.players.forEach((p,i)=>{
    const name=draftNames[i]?.trim().replace(/\s+/g,' ')
    if(name&&!p.rival&&name!==p.colour)p.name=name
  })
  state={n,s,order,i:game.active,view:'Board'}
  resetViewport()
  $('#settings').close()
  render(true)
  $('aside').scrollTop=0
  $('#surface').scrollTo(0,0)
  window.scrollTo(0,0)
  if(game.solo||game.pending?.kind==='widget')menu()
}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
$('#art').onclick=$('#load').onclick=e=>{
  $('#import').showModal()
  $('#import').scrollTop=0
  const pack=e.currentTarget.dataset.pack
  if(pack&&pack!=='base')$('#artSets [data-pack="'+pack+'"]')?.scrollIntoView({block:'center'})
}
render()
initArt(key,()=>{render();focusView()})
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('./sw.js').then(async registration=>{
    const report=()=>{
      const pending=!!registration.waiting&&!!registration.active
      $('#network').textContent=pending?'Update ready':registration.active?'Offline ready':'Preparing offline access…'
      $('#updateHint').hidden=!pending
    }
    function watch(){
      registration.installing?.addEventListener('statechange',report)
    }
    registration.addEventListener('updatefound',watch)
    watch()
    await navigator.serviceWorker.ready
    report()
  }).catch(()=>$('#network').textContent='Offline setup failed')
}else $('#network').textContent='Offline unavailable'

// Turn panel. Browsing and selecting a proposed payment never change game state.
const move=$('#move'),box=$('#moves')
const choiceTitle={discovery:'Continue discovery',idolRefresh:'Refresh an assistant',keep:'Keep or discard',discard:'Discard for a jewel',upgrade:'Upgrade a resource',exile:'Exile a card',draw:'Draw a card',choice:'Choose a site reward'}
function panel(title,subtitle=''){
  const p=active(game)
  move.classList.remove('selectBoard')
  move.querySelector('[data-close]').textContent='Close'
  const undo=historySteps.options()
  $('#cancelAction').hidden=!undo.action||(!game.pending&&!game.main)
  $('#cancelAction').textContent=game.pending?'Cancel action':'Undo action'
  $('#undoChoice').hidden=!undo.step||(!$('#cancelAction').hidden&&undo.span===1)
  move.classList.toggle('hasUndo',!$('#cancelAction').hidden||!$('#undoChoice').hidden)
  $('#movePlayer').textContent=(game.done?trackFor(game).name.toUpperCase():game.pending?.kind==='returnFear'?'ALL EXPEDITIONS':playerLabel(p).toUpperCase())+'  /  ROUND '+roman[game.round]
  box.replaceChildren(Object.assign(make('h2','',title),{id:'moveTitle',tabIndex:-1}))
  if(subtitle)box.append(/^(Cost|After discount) ·/.test(subtitle)?effectText('p','sub',subtitle):make('p','sub',subtitle))
  const bar=make('div','stats')
  for(const id of stockIds(p)){
    const v=make('span')
    if(art[stockId(id)])v.append(img(stockId(id),id))
    v.append(stockCount(p,id)+(art[stockId(id)]?'':' '+id))
    bar.append(v)
  }
  bar.append(make('span','',p.archaeologists+' in camp'))
  if(!p.rival&&!game.done&&game.pending?.kind!=='returnFear'){
    box.append(bar)
    if(p.travelPool.length)box.append(effectText('p','caseText travelAvailable','Travel left this turn · '+describe(p.travelPool.join(' '))))
    if(p.rubbing)box.append(make('p','caseText','Rushing Water · '+p.rubbing+' tablets for playing artefacts'))
    if(p.suitcase)box.append(make('p','caseText',caseText(p)))
    if(p.ritual)box.append(make('p','caseText','Ritual pile · '+fearCount(p.ritual.cards,p.ritual.tiles)))
  }
  if(!move.open)move.showModal()
  $('#moveTitle').focus({preventScroll:true})
  move.scrollTop=0
}
function showPiece(id,name){
  if(!art[id])return
  const b=tile(id,name)
  b.classList.add('sample')
  box.append(b)
}
// Circular windows onto the supplied Fear and gold assistant scans.
const travelCrops={
  boot:['fear',400,558,49,47,63],
  ship:['gold-assistant8',400,498,330,401,96],
  car:['gold-assistant7',398,497,326,402,96],
  plane:['gold-assistant6',398,497,329,401,96]
}
function effectIcon(key){
  const icon=make('span','effectIcon')
  const crop=travelCrops[key]
  const id=crop?.[0]||({idol:'idolTokenBack',dark:'tp-tablet',draw:'bonus2',exile:'bonus0',upgrade:'bonus3'})[key]||key
  if(!art[id])return null
  icon.dataset.icon=key
  icon.setAttribute('aria-hidden','true')
  icon.style.backgroundImage='url("'+art[id]+'")'
  if(crop){
    const [,w,h,x,y,d]=crop
    icon.style.backgroundSize=w/d*100+'% '+h/d*100+'%'
    icon.style.backgroundPosition=(x-d/2)/(w-d)*100+'% '+(y-d/2)/(h-d)*100+'%'
    icon.classList.add('transportIcon')
  }
  return icon
}
function illustrate(node){
  const text=node.textContent
  const symbols=/\b(dark tablets?|compass(?:es)?|(?:ship|car|plane|boot|coin|tablet|jewel|arrowhead|idol)s?|fear|draw|exile|upgrade)\b/gi
  let last=0
  for(const match of text.matchAll(symbols)){
    const wordKey=match[0].toLowerCase()
    const key=wordKey.startsWith('compass')?'compass':wordKey.startsWith('dark ')?'dark':wordKey.replace(/s$/,'')
    const icon=effectIcon(key)
    if(!icon)continue
    if(!last)node.replaceChildren()
    const word=make('span','symbolWord')
    word.append(icon,match[0])
    node.append(text.slice(last,match.index),word)
    last=match.index+match[0].length
  }
  if(last)node.append(text.slice(last))
  return node
}
function effectText(tag,cls,text){
  return illustrate(make(tag,cls,text))
}
function nice(text){
  return text.replace(/bootTrade/g,'boot for an arrowhead').replace(/coinChoice/g,'coin for an arrowhead or jewel').replace(/coinTrade/g,'coin for an arrowhead').replace(/drawDiscard/g,'draw then discard').replace(/discount2/g,'discount of 2').replace(/(planes?|cars?|ships?)Option/g,'$1 or resources').replace(/freeArtefact/g,'free artefact')
}
function detailAction(a){
  $('#look').append(button(nice(a.label),()=>dispatch(a.id),'gold wide'))
}
// Research previews use the same paths and discounts as the command validator.
function previewRoutes(){
  const op=game.pending?.op
  const card=['alabaster','turquoise','mineResearch','journal','blade','idolResearch'].includes(op)
  if(game.done||(!card&&(game.pending||game.main)))return []
  const routes=researchRoutes(game,card?op:'standard')
  let i=0
  for(const r of routes)if(!r.missing.length){
    const command=j=>card?'resolve:'+op+':'+(i++):r.fares?r.id+':pay'+j:r.id
    if(r.fares)r.rows=r.fares.map((pay,j)=>({pay,cost:r.due.join(' '),command:command(j)}))
    else r.id=command(0)
  }
  return routes
}
function atSpace(r,s){
  if(game.owl){
    if(r.passage!==undefined||s.passage!==undefined)return r.passage===s.passage
    if(r.stack||s.stack)return r.stack&&s.stack&&r.col===s.col
  }
  if(s.notebookOnly)return r.token==='book'&&r.row===s.row
  return r.col===s.col&&r.row===s.row&&(!s.shortcut||r.shortcut)
}
function spiderLedge(row,col){
  if(!row)return 'Camp'
  if(row===8)return 'Lost Temple'
  const count=spiderBoard.areas[row].length
  return 'Row '+row+' · '+(count===1?'Shared ledge':count===2?['Left','Right'][col]:['Left','Centre','Right'][col])
}
function locationName(r){
  if(game.owl)return r.label||owlLedge(r.row,r.col)
  if(game.spider&&!r.stack)return spiderLedge(r.row,r.col)
  if(game.tree&&!r.stack){
    if(r.notebookOnly)return 'Row '+r.row+' · Hidden idols'
    if(r.row===3)return 'Row 3 · Lower idol chamber'
    if(r.row===5)return 'Row 5 · Upper chamber · '+(r.col?'Right':'Left')
    if(r.row===6)return 'Row 6 · Artefact gate'
  }
  if(game.waterfall&&!r.stack){
    if(r.shortcut)return 'Shortcut to the Lost Temple'
    if(r.row===4)return !r.col?'Row 4 · Hidden sites':'Row 4'+(r.col===1?'a':'b')+' · Notebook'
    if(r.nextCost)return 'Row '+r.row+' · Cataract'
    if(r.row===2||r.row===5)return 'Row '+r.row+' · Shared landing'
  }
  if(game.lizard&&r.row===4)return 'Row 4 · Temple guardian'
  if(game.monkeyArtefact&&r.row===3)return 'Row 3 · Shared landing'
  if(game.monkeyArtefact&&r.row===4)return !r.col?'Row 4 · Temple artefact':'Row 4'+(r.col===1?'a':'b')+' · Notebook'
  return r.stack?r.points+' VP · Stack '+(r.col+1):r.row===8?'Lost Temple':'Row '+r.row+' · Space '+(r.col+1)
}
function rescueTop(){
  const id=game.rescue[0]
  if(!id)return
  inspect(id,'Rescue stack · '+game.rescue.length+' left','Silver · '+assistantText(id,false)+' / Gold · '+assistantText(id,true)+'. Rescue it exhausted by advancing your glass to row 4.')
  if(game.pending?.op==='rescue'){
    $('#look').append(button('Choose an assistant',()=>{$('#detail').close();menu()},'gold wide'))
  }else if(!game.done){
    $('#look').append(button('View the idol bridge',()=>{$('#detail').close();researchMenu(spaceInfo(game,4,0))},'wide'))
  }
}
function researchBoard(piece){
  const snake=game.options.track==='snake',monkey=!!game.monkeyArtefact,lizard=game.lizard
  const water=game.waterfall
  const areasByRow=game.spider?spiderBoard.areas:game.tree?branches.areas:water?falls.areas:lizard?lizardAreas:monkey?monkeyAreas:snake?snakeAreas:researchAreas,positions=game.spider?spiderBoard.bonuses:game.tree?branches.bonuses:water?falls.bonuses:lizard?lizardBonuses:snake?snakeBonuses:research
  const routes=previewRoutes()
  function target(b,s){
    const options=routes.filter(r=>atSpace(r,s))
    b.onclick=()=>researchMenu(s)
    if(options.some(r=>r.token==='glass'||r.token==='lantern'))b.classList.add('glassRoute')
    if(options.length)b.classList.add(options.some(r=>!r.missing.length)?'readyRoute':'nextRoute')
  }
  function decoration(b){
    b.tabIndex=-1
    b.classList.add('decoration')
    b.setAttribute('aria-hidden','true')
  }
  if(game.spider)game.players.forEach((p,i)=>{
    if(!p.glass){
      const start=piece('glass'+p.colour,'',spiderStarts[i],1044,18)
      start.classList.add('glassStart')
      decoration(start)
    }
  })
  if(game.owl)return drawOwlResearch(game,piece,target,decoration)
  for(const [col,t] of game.temple.entries()){
    const s=stackInfo(game,col),label=locationName(s)+' · '+t.count+' left'
    const [x,y]=(game.owl?owlBoard.tiles:game.spider?spiderBoard.tiles:game.tree?branches.tiles:water?falls.tiles:monkey||lizard?monkeyTiles:temple)[col]
    const height=game.spider?(col===0?41:col<3?34:29):col===0?34:col<3?29:24
    const stack=piece(t.count?templeArt(s):'',label,x,y,game.spider?65:54,'',String(t.count),height)
    stack.classList.add('summitTile')
    stack.style.aspectRatio=(game.spider?'65/':'54/')+height
    target(stack,s)
  }
  const left=game.templeBonuses.length
  const stack=piece(left&&art.researchBack?'researchBack':'','Lost Temple bonuses',...(game.spider?spiderBoard.secret:game.tree?branches.secret:water?falls.secret:monkey||lizard?monkeySecrets[8]:[672,458]),34,
    left?left+' face-down '+(left===1?'tile':'tiles')+' remaining. Reach the Lost Temple to choose one.':'No bonus tiles remaining.',String(left),34)
  stack.classList.add('bonusStack')
  if(left&&game.pending?.op==='templeBonus')stack.onclick=()=>menu()
  if(water){
    for(const row of cataractRows){
      const {covered,cost}=cataract(game,row)
      const cover=piece(art['me-cataract']?'me-cataract':'','Row '+row+' · Current cost · '+describe(cost),...falls.covers[row][covered],54,'','',24)
      cover.classList.add('cataractCover')
      cover.onclick=()=>researchMenu(spaceInfo(game,row,0))
    }
    const jump=piece('','Glass shortcut · '+describe(shortcut),...falls.shortcut,24,'','',52)
    target(jump,{...spaceInfo(game,8,0),shortcut:true})
    if(active(game).glass!==6)jump.classList.remove('readyRoute','nextRoute')
  }
  for(const [row,areas] of areasByRow.entries())areas.forEach(([x,y,w,h],col)=>{
    const s=spaceInfo(game,row,col)
    if(s.glass==='hiddenSite'&&water.hidden.length){
      const hidden=piece('siteTileLevel1Back','',...falls.hidden,75,'',water.hidden.length)
      decoration(hidden)
    }
    if(s.glass==='fixedArtefact')decoration(piece(game.monkeyArtefact,'',x,y,w))
    if(s.secret){
      const b=piece(art.researchBack?'researchBack':'','',...monkeySecrets[row],34,'',s.secret,34)
      b.classList.add('bonusStack')
      decoration(b)
    }
    if(s.face)decoration(piece(s.face,'',...positions[s.index],34))
    const rescue=snake&&row===4,shared=trackFor(game).shared?.includes(row)
    if(shared)for(const i of s.choices)decoration(piece(game.research[i].face,'',...positions[i],33))
    const occupants=[]
    for(const p of game.players)for(const token of ['glass','book']){
      if(tokenRow(p,token)!==row||p[token+'Col']!==col)continue
      occupants.push({p,token})
    }
    // Fill the available height before reducing the printed marker size.
    const count=occupants.length,gateRow=lizard&&row===4
    const width=gateRow?64:w-2,height=gateRow?42:h-2
    const columns=Math.max(1,Math.min(4,Math.floor(width/18)))
    const rows=Math.max(1,Math.floor(height/18))
    const across=count<=columns*rows?columns:Math.ceil(count/rows)
    const size=count<2?18:Math.min(18,width/across,height/Math.ceil(count/across))
    // Prefer gaps between bonus tiles. On a shared ledge the first arrivals
    // can choose any tile, so a fixed slot would sometimes hide a live one.
    const gaps=[]
    if(shared&&s.choices.length&&count){
      const centres=s.choices.map(j=>positions[j][0])
      for(let d=0;d<width/2;d++)for(const px of d?[x-d,x+d]:[x]){
        if(Math.abs(x-px)+size/2>width/2||centres.some(v=>Math.abs(v-px)<17+size/2))continue
        if(gaps.every(v=>Math.abs(v-px)>=size))gaps.push(px)
      }
    }
    occupants.forEach(({p,token},i)=>{
      const line=Math.floor(i/across),n=Math.min(across,count-line*across)
      const dx=(i%across-(n-1)/2)*size,dy=(line-(Math.ceil(count/across)-1)/2)*size
      let mx=x+dx,my=y+dy
      if(row===8){
        ;[mx,my]=(game.spider?spiderBoard.feet:game.tree?branches.feet:water?falls.feet:monkey||lizard?monkeyFeet:footprints)[arrivalsFor(game).indexOf(p.templeScore)]
      }else if(gateRow){mx-=54;my+=8}
      else if(game.tree&&game.tree[row])my=y+h/2-11-(Math.ceil(count/across)-line-1)*size
      else if(water&&s.glass==='hiddenSite')my+=25
      else if(s.glass==='fixedArtefact')my+=29
      else if(gaps.length&&count<=gaps.length*rows){
        mx=gaps[i%gaps.length]
        my=y+(Math.floor(i/gaps.length)-(Math.ceil(count/gaps.length)-1)/2)*size
      }else if(s.secret||rescue){
        // Keep the middle clear for a stack, with two pairs on each side.
        mx=x+(i%2?1:-1)*((s.secret?40:32)+(Math.floor(i/2)%2)*size)
        my=y+(count>4?(i<4?-1:1)*size/2:0)
      }
      const marker=piece(token+p.colour,'',mx,my,row===8?18:size)
      marker.classList.add('researchMarker')
      decoration(marker)
    })
    const label=locationName(s)+(s.face?' · '+rewardName(s.bonus):'')
    const gate=lizard?.guardian&&row===4
    const area=piece('',label,gate?x-54:x,y,gate?65:w,'','',h)
    if(occupants.some(o=>o.p===active(game)))area.classList.add('currentRow')
    target(area,s)
    if(game.tree?.[row]){
      const room=game.tree[row],q=game.pending
      const open=()=>q?.row===row&&(q.op==='treeIdol'||q.op==='treeOffer'&&active(game).glassCol===col)?menu():researchMenu(s)
      area.onclick=open
      if(col===0){
        const id=room.hidden.length&&art.idolTokenBack?'idolTokenBack':''
        const pile=piece(id,'Row '+row+' · Hidden idols · '+room.hidden.length,...branches.idols[row],29,'',room.hidden.length,35)
        pile.onclick=()=>q?.row===row?menu():researchMenu({...s,notebookOnly:true})
      }
      for(const i of pedestalIndices(row,col)){
        const seat=room.slots[i]
        if(seat===null)continue
        const occupied=piece('idolTokenBack','Pedestal '+(i+1)+' · '+playerLabel(game.players[seat]),...branches.point(branches.slots[row][i]),26)
        occupied.onclick=open
      }
    }
    if(s.glass==='hiddenSite'&&game.pending?.op==='hiddenSite')area.onclick=()=>menu()
    if(s.secret&&game.pending?.op==='monkeyBonus'&&game.pending.stack===row)area.onclick=()=>menu()
    if(rescue&&game.rescue.length){
      const b=piece(game.rescue[0],'Rescue stack · '+game.rescue.length+' left',x,y,44,'',game.rescue.length)
      b.onclick=rescueTop
    }
    if(lizard&&row===4&&lizard.guardian){
      const id=lizard.revealed?lizard.guardian:'guardianBack'
      const b=piece(id,lizard.revealed?'Temple guardian · revealed':'Temple guardian · face down',...lizardGuard,98)
      b.onclick=()=>researchMenu(s)
      if(lizard.revealed&&payments(game,templeTarget()).length)b.classList.add('readyRoute')
    }
    if(lizard&&row===6&&col===1&&lizard.spares.length){
      piece('idolTokenBack','Spare idols · '+lizard.spares.length,...lizardIdols,24,
        'After an eruption the top idol replaces the destroyed site.',lizard.spares.length)
    }
    if(shared&&game.pending?.op==='tales'&&game.pending.indices.includes(s.choices[0])){
      const opts=actions(game).filter(a=>a.id.startsWith('resolve:tales:'))
      s.choices.forEach((i,j)=>{
        const b=piece(game.research[i].face,opts[j].label,...positions[i],33)
        b.classList.add('readyRoute')
        b.onclick=()=>dispatch(opts[j].id)
      })
    }
  })
}
function templeArt(s){
  if(game.owl)return owlArt(s.points)
  return s.points===11?'templeGold':s.points===6?'templeSilver':'templeStone'
}
function resourceList(keys){
  return [...new Set(keys)].map(k=>{
    if(gateNames[k])return gateNames[k]
    if(k==='discard')return 'discard a card'
    const n=keys.filter(x=>x===k).length
    return n+' '+k+(n===1?'':k==='compass'?'es':'s')
  }).join(' + ')
}
function templeTarget(){return target(game,'templeGuard',4)}
function guardianPanel(){
  const {guardian:id,revealed}=game.lizard
  if(!id){box.append(make('p','flag','Guardian defeated. Both paths are open.'));return}
  if(!revealed){
    const p=active(game)
    const risk=p.book===4?(p.mask?' War Mask protects you this round.':' Your notebook risks 1 Fear at round end, even while the guardian is face down. Once any glass arrives, your notebook lets you challenge it.'):''
    box.append(make('p','flag',(game.solo?'Your magnifying glass reveals the guardian. The rival can advance past it or defeat it while it is hidden.':'The first glass here reveals the guardian. It blocks both tokens from advancing beyond row 4.')+risk))
    return
  }
  const t=templeTarget(),p=active(game)
  const risk=Number(p.glass===4)+Number(p.book===4)
  box.append(make('p','flag','You cannot advance beyond row 4. '+(risk?p.mask?'War Mask protects you this round.':'You face '+risk+' Fear at round end if the guardian remains.':'Each token left here costs 1 Fear at round end.')))
  if(art[id])showPiece(id,t.label)
  box.append(effectText('p','sub',t.note+' · Cost · '+describe(t.cost)))
  if(!t.reason)box.append(button('Overcome the guardian',()=>locationMenu('templeGuard',4),'gold wide'))
  if(game.pending)for(const a of actions(game))if(!a.free&&a.image===id)option(a)
}
function chamberGrid(row,col,choices){
  const grid=make('div','chamberGrid'),room=game.tree[row]
  for(const i of pedestalIndices(row,col)){
    const seat=room.slots[i],reward=pedestals[row][i][0]
    const action=choices?.find(a=>a.id==='resolve:treeOffer:slot'+i)
    const cell=action?button('',()=>dispatch(action.id),'chamberSlot'):make('div','chamberSlot')
    if(art['me-tree']){
      const [x,y]=branches.slots[row][i]
      const face=make('span','pedestalArt')
      face.style.backgroundImage='url("'+art['me-tree']+'")'
      face.style.backgroundPosition=((x-60)*100/680)+'% '+((y-60)*100/2159)+'%'
      if(seat!==null&&art.idolTokenBack)face.append(img('idolTokenBack','Occupied'))
      cell.append(face)
    }
    cell.append(make('strong','',seat===null?'Pedestal '+(i+1):'Taken · '+playerLabel(game.players[seat])),make('span','',reward))
    if(seat!==null)cell.classList.add('claimed')
    grid.append(cell)
  }
  box.append(grid)
}
function researchMenu(spot){
  const p=active(game),routes=previewRoutes().filter(r=>!spot||atSpace(r,spot))
  const status='Glass '+p.glass+(p.passage!=null?' in passage '+(p.passage+1)+' · Lantern '+p.lantern:'')+' · Notebook '+bookPosition(p)+' · '+researchPoints(p)+' research VP'+(game.owl||game.spider||game.options.track==='snake'||game.lizard||game.waterfall||game.tree?' · Unslotted idols '+p.idols:'')
  panel(spot?locationName(spot):'Research',status)
  if(game.owl){
    if(!spot){
      const help=make('details','spExits')
      help.append(make('summary','','Passages, tiles and summit costs'),
        make('p','sub','Only your glass can enter a passage. It stays there and still scores. Start your lantern at camp and use its own row rewards.'),
        make('p','sub','Buy a tile on your ledge with a separate research action. At row 5 you can buy 1 VP tiles or idols at the summit. Row 7 adds 5 VP tiles and row 9 adds the 10 VP tile. Each pair of tiles makes a standard idol slot.'))
      for(const [i,[row,col,cost,points,min=2]] of passages.entries()){
        if(game.players.length<min)continue
        const owner=game.players[game.owl.passages[i]]
        const label='Passage '+(i+1)+' · '+(owner?playerLabel(owner):prize(points))
        help.append(button(label+' · '+owlLedge(row,col),()=>researchMenu({passage:i,row,col,cost,points,label}),'wide'))
      }
      box.append(help)
    }else if(spot.passage!==undefined){
      const owner=game.players[game.owl.passages[spot.passage]]
      if(owner)box.append(make('p','flag',playerLabel(owner)+' has closed this passage.'))
      else{
        showPiece(owlArt(spot.points),prize(spot.points))
        box.append(make('p','','From '+owlLedge(spot.row,spot.col)+' · '+describe(spot.cost)),
          make('p','flag',p.passage!=null?'Your glass is already in a passage.':'Your glass stays here for the rest of the game. Your lantern starts at camp.'))
      }
    }else if(!spot.stack){
      const {row,col}=spot
      const info=make('details','spExits')
      info.append(make('summary','','Bridges and passages from here'))
      if(row<9)owlTrack.paths[row].forEach(([from,to],i)=>{
        if(from===col)info.append(make('p','sub',owlLedge(row+1,to)+' · '+describe(owlTrack.bridges[row][i])))
      })
      for(const [i,[level,at,cost,points,min=2]] of passages.entries()){
        if(level!==row||at!==col||game.players.length<min)continue
        const label='Passage '+(i+1)+' · '+prize(points)
        info.append(button(label+' · '+(game.owl.passages[i]===null?describe(cost):'Closed'),()=>researchMenu({passage:i,row,col,cost,points,label}),'wide'))
      }
      box.append(info)
      const idx=ledgeTiles.findIndex(([level,at])=>level===row&&at===col)
      if(idx>=0&&game.temple[6+idx].count){
        const t=stackInfo(game,6+idx)
        box.append(button('Inspect '+prize(t.points)+' · '+describe(t.cost),()=>researchMenu(t),'wide'))
      }
    }
  }
  if(game.spider&&!spot){
    box.append(button('View altars and dark tablets',()=>altarMenu(),'wide'),
      make('p','sub','Follow a bridge from your ledge to the next row. Pay only the cost on that bridge. Either token unlocks 2 VP tiles on row 6 and 6 VP tiles on row 7.'))
  }
  if(game.spider&&spot&&!spot.stack){
    const {row,col}=spot
    if(row===4&&col===0)box.append(make('p','sub','Notebook · Activate an unoccupied level I site, remove it and any guardian, then place a new face-up idol. Spare idols · '+game.spider.spares.length))
    if(row===4&&col===1)box.append(make('p','sub','The idol cost removes one unslotted idol from the game.'))
    if(row<8){
      const exits=spiderTrack.paths[row].flatMap(([from,to],i)=>from===col?[spiderLedge(row+1,to)+' · '+describe(spiderTrack.bridges[row][i])]:[])
      box.append(make('details','spExits'))
      const info=box.lastElementChild
      info.append(make('summary','',exits.length===1?'Next bridge from here':'Next bridges from here'),...exits.map(line=>make('p','sub',line)))
    }
  }
  if(game.tree&&spot&&!spot.stack){
    if(game.tree[spot.row]){
      const {row,col}=spot
      box.append(make('p','flag','Notebook · Take one hidden idol and use its effect. '+game.tree[row].hidden.length+' left.'))
      if(!spot.notebookOnly)box.append(make('p','sub','Glass · Offer an unslotted idol on arrival. It stays here and no longer scores.'))
      if(game.pending?.row===row&&['treeIdol','treeOffer'].includes(game.pending.op))box.append(button('Resume chamber choice',()=>menu(),'gold wide'))
      const free=pedestalIndices(row,col).filter(i=>game.tree[row].slots[i]===null).length
      if(!spot.notebookOnly&&!free)box.append(make('p','flag','All pedestals here are occupied.'))
    }
    if(spot.row===6)box.append(make('p','sub','The gate takes an artefact from your hand or play area. A free advance waives the whole cost.'))
  }
  if(game.waterfall){
    if(!spot)box.append(make('p','sub','Cataracts · '+cataractRows.map(row=>'Row '+row+' · '+describe(cataract(game,row).cost)).join(' / ')))
    if(spot?.nextCost)box.append(make('p','flag','Pay '+describe(spot.cost)+' now. After the crossing, the next cost is '+describe(spot.nextCost)+'.'))
    if(spot?.glass==='hiddenSite'){
      box.append(make('p','flag','Hidden level I sites · '+game.waterfall.hidden.length+' left. Choose one only after your glass arrives. The notebook takes the two steps to the right.'))
      if(game.pending?.op==='hiddenSite')box.append(button('Choose a site',()=>menu(),'gold wide'))
    }
    if(spot?.shortcut||p.glass===6&&(!spot||spot.row===8))
      box.append(make('p','flag','From row 6 the glass can skip row 7. Spend an arrowhead, a jewel and an unslotted idol. The idol leaves the game.'))
  }
  if(p.press&&!spot&&game.owl)box.append(make('p','sub','Your notebook may lead the higher of your glass and lantern by one row.'))
  if(p.press&&!spot&&!game.owl)box.append(make('p','sub','Preliminary Findings · Your notebook may move one row ahead of your glass.'))
  if(game.lizard&&(spot?.row===4||game.lizard.guardian&&(game.lizard.revealed||p.book===4)&&(!spot||spot.row>4)))guardianPanel()
  if(game.lizard&&spot?.row===6){
    if(spot.col===0)box.append(make('p','flag','Pay an unslotted idol. Remove it from the game.'))
    box.append(make('p','sub','Spare idols · '+(game.lizard||game.spider).spares.length))
  }
  if(spot&&!spot.notebookOnly&&spot.passage===undefined){
    if(spot.stack){
      showPiece(templeArt(spot),game.owl?prize(spot.points):spot.points+' VP')
      if(game.owl&&spot.col>=6){
        const [row,col]=ledgeTiles[spot.col-6]
        box.append(button('View ledge · '+owlLedge(row,col),()=>researchMenu(spaceInfo(game,row,col)),'wide'))
      }
      box.append(make('p','',spot.count+' left · '+resourceList(spot.cost.split(' '))))
    }else{
      const names=[]
      for(const player of game.players)for(const t of (game.owl?['glass','lantern','book']:['glass','book'])){
        if(t==='glass'&&player.passage!=null)continue
        if(tokenRow(player,t)===spot.row&&player[t+'Col']===spot.col)names.push(playerLabel(player)+(t==='glass'?' glass':t==='lantern'?' lantern':' notebook')+(!game.owl&&spot.row===8?' · '+player.templeScore+' VP':''))
      }
      if(names.length)box.append(make('p','sub',names.join(' / ')))
      if(spot.glass==='fixedArtefact'){
        showPiece(game.monkeyArtefact,catalogue[game.monkeyArtefact].name)
        box.append(make('p','flag',catalogue[game.monkeyArtefact].name+' · Optional on arrival. No tablet required. The card stays here.'))
      }
      if(spot.secret!==undefined)box.append(make('p','flag',spot.secret?'Choose one of '+spot.secret+' face-down bonuses on arrival.':'No bonuses left on this row.'))
      if(spot.glass==='rescue'){
        box.append(make('p','flag','Pay an unslotted idol and remove it from the game. Journal can move the notebook for free.'))
        if(game.rescue.length)box.append(button('Inspect top assistant · '+game.rescue.length+' left',rescueTop,'wide'))
      }
      if(spot.choices.length){
        box.append(make('p','flag','Choose one bonus on arrival. The others stay here.'))
        for(const i of spot.choices){
          const face=game.research[i].face
          const t=tile(face,rewardName(bonusEffect(face)),'Shared research bonus')
          t.classList.add('bonusPreview')
          box.append(t)
        }
      }
      if(spot.face){
        const b=tile(spot.face,rewardName(spot.bonus),'First arrival only')
        b.classList.add('bonusPreview')
        box.append(b,make('span','flag','First arrival · '+rewardName(spot.bonus)))
      }
      if(!routes.length){
        if(game.owl){
          box.append(effectText('p','','Lantern · '+rewardName(spot.lantern)+' · '+spot.lanternVP+' VP'))
          owlTrack.paths[spot.row-1].forEach(([from,col],i)=>{
            if(col===spot.col)box.append(make('p','sub','From '+owlLedge(spot.row-1,from)+' · '+describe(owlTrack.bridges[spot.row-1][i])))
          })
        }else if(game.spider){
          spiderTrack.paths[spot.row-1].forEach(([from,col],i)=>{
            if(col===spot.col)box.append(make('p','','From '+spiderLedge(spot.row-1,from)+' · '+describe(spiderTrack.bridges[spot.row-1][i])))
          })
        }else if(game.tree&&spot.row===3){
          trackFor(game).bridges[2].forEach((cost,i)=>box.append(make('p','',(i?'Right':'Left')+' bridge · '+describe(cost))))
        }else if(game.waterfall&&[2,5].includes(spot.row)){
          const origins=spot.row===2?['Left ledge','Right ledge']:['Glass','Notebook']
          trackFor(game).bridges[spot.row-1].forEach((cost,i)=>box.append(make('p','',origins[i]+' · '+describe(cost))))
        }
        else if(!spot.shortcut&&!spot.nextCost)box.append(make('p','',game.monkeyArtefact&&spot.row===3?'Bridges · car + arrowhead or ship + 2 tablets':'Bridge · '+resourceList(spot.cost.split(' '))))
        if(spot.glassVP!=null)box.append(effectText('p','','Glass · '+rewardName(spot.glass)+' · '+spot.glassVP+' VP'))
        if(spot.book)box.append(effectText('p','','Notebook · '+rewardName(spot.book)+' · '+spot.bookVP+' VP'))
      }
    }
  }
  if(!routes.length){
    const why=game.done?'Game complete.':game.pending?'Resolve the pending choice first.':game.main?'Main action already used.':
      game.owl&&spot?.stack?(spot.col>=6?'A research token must be on this ledge.':'Reach row '+(spot.points===10?9:spot.points===5?7:5)+' with any token.') :
      game.owl&&spot?.passage!==undefined?'Only a glass on the connecting ledge can enter an open passage.':
      spot?.stack?(spot.count?(game.spider||game.waterfall||game.tree)&&spot.points<11?'A research token must reach row '+(spot.points===2?6:7)+' for this tile.':overlayArt(game)?'Your glass needs to reach row '+(spot.points===2?6:spot.points===6?7:8)+' for this tile.':'Reach the Lost Temple with your glass first.':'This stack is empty.'):
      spot?'No open path here from your current positions.':'No research moves available.'
    box.append(make('p','sub',why))
  }
  for(const token of ['glass','lantern','book','tiles']){
    const group=routes.filter(r=>r.stack?token==='tiles':r.token===token)
    if(group.length){
      const h=make('h3','routeHead',token==='book'?'Notebook':token==='lantern'?'Lantern':group[0].stack?'Temple tiles':'Magnifying glass')
      const symbol=token==='tiles'?(game.owl?'tp-tile-5':'templeStone'):tokenArt(token,p.colour)
      if(game.owl&&token!=='tiles')h.append(' · From '+owlLedge(p[token],p[token+'Col']||0))
      if(game.spider&&token!=='tiles')h.append(' · From '+spiderLedge(p[token],p[token+'Col']||0))
      if(art[symbol])h.prepend(img(symbol))
      box.append(h)
      for(const r of group){
        const cost=r.due.length?resourceList(r.due):'free'
        const gain=r.passage!==undefined?'Take the reward and start the lantern':r.stack&&!r.points?'Take one idol without its effect':r.stack?r.count+(r.count===1?' tile left':' tiles left'):rewardName(r[token])+' · '+r[token+'VP']+' VP'
        const extra=r.secret&&!spot?' + choose a hidden bonus':r.bonus&&!spot?' + bonus · '+rewardName(r.bonus):r.choices?.length&&!spot?' + choose one · '+r.choices.map(i=>rewardName(bonusEffect(game.research[i].face))).join(' / '):''
        const b=button('',()=>{
          if(!r.rows)return dispatch(r.id)
          const back=()=>researchMenu(spot)
          const t={type:'research',cost:r.due.join(' '),label:(token==='book'?'Notebook':token==='tiles'?'Tile':token==='lantern'?'Lantern':'Glass')+' · '+locationName(r),note:gain+extra}
          panel(t.label,'Cost · '+cost)
          box.append(effectText('p','sub',t.note))
          paymentPicker(t,r.rows,back)
          box.append(button('Back to routes',back,'wide'))
        },'place route')
        if(!spot||spot.notebookOnly&&spot.row===5)b.append(make('strong','',locationName(r)))
        b.append(effectText('span','',gain+extra),effectText('span','flag',cost==='free'?'Move for free':r.rows?'Choose payment · '+cost:'Pay '+cost))
        if(r.missing.length){
          b.disabled=true
          b.append(effectText('span','shortfall','Missing · '+resourceList(r.missing).replace('discard a card','a card to discard')))
        }
        box.append(b)
      }
    }else if(!spot&&token==='book'&&p.book>=bookLimit(p)){
      box.append(make('p','sub',game.owl?(p.book===9?'Your notebook is at the summit.':'Advance '+(p.passage!=null?'the lantern':'the glass')+' to unlock further notebook moves.'):tokenRow(p,'book')===7?'The notebook stops at row 7.':'Advance the glass before moving the notebook.'))
    }
  }
  if(routes.length)box.append(make('p','sub',game.owl?'Choose a payment to confirm this research action.':'Select a payment to commit. Row points replace the previous row’s score.'))
  if(!game.pending&&!game.main&&!game.done&&routes.some(r=>r.missing.length)&&actions(game).some(a=>a.free))
    box.append(button('Free actions',()=>menu('free'),'wide'))
  if(game.tree?.[spot?.row]&&!spot.notebookOnly)chamberGrid(spot.row,spot.col)
  if(spot)box.append(button('All research routes',()=>researchMenu(),'wide'))
  if(!game.done)box.append(button(game.pending?'Back to choice':'Back to actions',()=>menu(),'wide'))
}
function supplyAssistant(id){
  inspect(id,'Available assistant','Silver · '+assistantText(id,false)+' / Gold · '+assistantText(id,true))
  for(const a of actions(game))if(a.id==='specialist:'+id)detailAction(a)
  if(['recruit','friendship','wine','coconut','train','rotate','radio'].includes(game.pending?.op))for(const a of actions(game))if(!a.free&&a.image===id)detailAction(a)
}
function marketCard(id){
  const d=catalogue[id],p=active(game)
  const opt=actions(game).find(a=>a.id==='buy:'+id)
  const archive=game.players.find(seat=>seat.archive?.includes(id))
  const note=archive&&archive!==p?'Only the Professor may buy from this archive.':d.type==='item'?(canDeliver(p)?'Play Special Delivery after purchase to take this item into hand.':p.net?'Landing Net lets you choose the top or bottom of your deck.':'Goes to the bottom of your deck.'):'Goes into play. You may use it now without spending a tablet.'
  inspect(id,d.name,(archive?'Archive · ':'')+price(d)+' · '+d.points+' VP · '+note)
  if(archive&&archive!==p)return
  if(opt)detailAction(opt)
  else $('#look').append(make('p','sub',game.done?'Game complete':game.pending?'Resolve the pending choice first.':game.main?'Main action already used.':playerLabel(p)+' needs '+price(d,d.cost-p[d.currency]-(p.suitcase?.[d.currency]||0)-(d.mixed?p.coin:0))+' more.'))
}
function showExile(){
  panel('Exile',game.players.some(p=>p.ritual)?'The Mystic keeps exiled Fear on the ritual pile. Other exiled Fear returns to the supply.':'Exiled Fear returns to its supply.')
  if(!game.exile.length)box.append(make('p','','No exiled cards.'))
  for(const id of game.exile){
    if(leaderCards[id]){
      if(art[id])showPiece(id,labels[id])
      else box.append(make('p','',labels[id]))
    }else if(exiledArtefacts(game,active(game)).includes(id)){
      const b=tile(id,labels[id],price(catalogue[id]),true)
      b.onclick=()=>marketCard(id)
      box.append(b)
    }else if(catalogue[id])showPiece(id,labels[id])
    else{
      const [seat,n]=id.split('-')
      const owner=game.players[Number(seat.slice(1))-1]
      if(owner)showPiece(owner.colour.toLowerCase()+n,playerLabel(owner)+' starter card')
    }
  }
}
function groupedOptions(opts,back){
  for(const [zone,name] of [['hand','In hand'],['play','In play']]){
    const cards=opts.filter(a=>a.zone===zone)
    if(!cards.length)continue
    box.append(make('h3','zoneTitle '+zone,name+' · '+cards.length))
    for(const a of cards)option(a,back)
  }
  for(const a of opts)if(!a.zone)option(a,back)
}
function option(a,back){
  const b=button(nice(a.label),()=>dispatch(a.id,back),'option')
  const face=assistantFace(a.image,a.goldFace)
  if(face&&hasArt(face)&&(a.free||!['first','invoke','fixedArtefact','fromStack','tribute','runeCopy'].includes(game.pending?.op))){
    const pair=make('div','actionPair')
    const title=/^((el|me|tp)-)?assistant\d+$/.test(a.image)?(a.goldFace?'Gold':'Silver')+' assistant':
      a.id.startsWith('slot:')&&a.id.endsWith(':pair')?'Coin and compass':labels[a.image]||'Inspect'
    const view=tile(face,title,a.label)
    view.classList.add('inspectSmall')
    pair.append(view,b)
    box.append(pair)
  }else box.append(illustrate(b))
}
function takeBack(whole){
  if(store.changed()){
    notice('Another window changed the game. Reload before undoing a step.')
    move.close()
    return
  }
  const restored=historySteps.undo(whole)
  if(!restored)return
  game=restored
  state.i=game.active
  $('#detail').close()
  const surface=$('#surface'),x=surface.scrollLeft,y=surface.scrollTop
  render()
  surface.scrollTo(x,y)
  if(game.pending)menu()
  else move.close()
}
$('#undoStep').onclick=()=>takeBack(!!game.pending&&historySteps.options().action)
$('#undoChoice').onclick=()=>takeBack(false)
$('#cancelAction').onclick=()=>takeBack(true)
const checkReveal=$('#revealCheck')
$('#cancelReveal').onclick=()=>checkReveal.close()
checkReveal.onclose=()=>{if(!checkReveal.open)$('#acceptReveal').onclick=null}
function altarMenu(selected){
  const g=game,p=active(g),score=darkScore(g,g.active)
  const opts=actions(g).filter(a=>a.id.startsWith('altar:'))
  const summary=()=>altarMenu()
  panel(selected===undefined?'Spider Temple · Altars':'Altar '+(selected+1)+' · '+altarVP[selected]+' VP',
    'Dark tablets in hand · '+p.dark+'   /   In supply · '+darkLeft(g))
  if(selected===undefined){
    const row=make('div','spPiles')
    darkPiles(g).forEach((n,i)=>{
      const cell=make('span',n?'':'empty')
      if(art['tp-tablet'])cell.append(img('tp-tablet','Dark tablet'))
      cell.append(make('strong','',n),make('small','','−'+[1,2,2,3,3,4,5][i]))
      row.append(cell)
    })
    box.append(row,make('p','sub','Unused tablets return before scoring. If play ended now, each tablet on an altar would cost '+score.rate+' VP.'),
      make('p','flag','Your projected score · '+score.altars+' VP from majorities, '+score.penalty+' VP from tablets. Tied players each earn the full reward.'))
    g.spider.altars.forEach(({id,counts},i)=>{
      const eligible=opts.some(a=>a.id.startsWith('altar:'+i+':'))
      const b=button('',()=>altarMenu(i),'wide spRow'+(eligible?' gold':''))
      if(id&&art[id])b.append(img(id,labels[id]))
      const text=make('span')
      text.append(make('strong','','Altar '+(i+1)+' · '+altarVP[i]+' VP · Row '+altarRows[i]+'+'),
        make('span','',id?labels[id]:'Empty · choose an artefact'),
        make('span','',counts.map((n,j)=>g.players[j].colour+' '+n).join(' · ')))
      b.append(text);box.append(b)
    })
  }else{
    const {id,counts}=g.spider.altars[selected]
    if(id)showPiece(id,labels[id])
    box.append(make('p','',counts.map((n,j)=>playerLabel(g.players[j])+' · '+n+'/3').join('   /   ')))
    const moves=opts.filter(a=>a.id.startsWith('altar:'+selected+':'))
    if(moves.length){
      box.append(make('p','flag','Main action · Place 1 dark tablet. '+(id?'You may use this artefact again.':'The artefact stays here for everyone. You may use it immediately.')))
      for(const a of moves)option({...a,label:'Invoke · '+a.label.split(' · ').slice(1).join(' · ')})
    }else box.append(make('p','sub',g.done?'Game complete.':g.main||g.pending?'Finish your current action first.':
      counts[g.active]>=3?'You have placed all three tablets here.':Math.max(p.glass,p.book)<altarRows[selected]?
      'Reach row '+altarRows[selected]+' with either token.':!p.dark?'You need a dark tablet.':'No available artefact.'))
    box.append(button('All altars',summary,'wide'))
  }
  if(!g.done)box.append(button('Back to actions',()=>menu(),'wide'))
}
function dispatch(cmd,back,dark){
  if(checkReveal.open)return
  const before=game,next=step(before,cmd,{staged:true,dark})
  const payment=tabletChoice(before,next)
  if(payment&&dark===undefined){
    $('#detail').close()
    panel('Choose your tablets','Dark tablets used here return to the supply. Keep them to invoke altars.')
    for(let n=payment.min;n<=payment.max;n++){
      const label=[payment.cost-n?(payment.cost-n)+' regular':'',n?n+' dark':''].filter(Boolean).join(' + ')
      box.append(button('Pay '+label,()=>dispatch(cmd,back,n),'wide'))
    }
    box.append(button('Cancel',()=>back?back():menu(),'wide'))
    return
  }
  const review=reviewStep(before,next,cmd,historySteps)
  const commit=()=>{
    if(before!==game)return
    historySteps.record(before,review)
    applyStep(before,next,cmd,back)
  }
  if(!review.ask)return commit()
  // Only describe the public command here. The candidate log, images and
  // auto-save must wait until the player accepts the reveal.
  const choice=typeof cmd==='string'?actions(before).find(a=>a.id===cmd)?.label:
    target(before,cmd.type,cmd.i,cmd.slot).label
  $('#checkTitle').textContent='Reveal '+review.ask+'?'
  $('#checkChoice').textContent=nice(choice||'Continue')
  $('#acceptReveal').textContent=cmd==='end'?'End turn & reveal':'Reveal'
  $('#acceptReveal').onclick=()=>{
    if(!checkReveal.open)return
    checkReveal.close()
    commit()
  }
  checkReveal.showModal()
}
function applyStep(before,next,cmd,back){
  const old=before.active
  game=next
  state.i=game.active
  $('#detail').close()
  const surface=$('#surface'),x=surface.scrollLeft,y=surface.scrollTop
  render()
  surface.scrollTo(x,y)
  if(game.done||game.pending)return menu()
  if(back&&!(!before.main&&game.main))return back()
  if(cmd==='pass'||cmd==='end'||cmd==='rival:next'||before.pending?.kind==='keep'){
    move.close()
    if(old!==game.active||game.round!==before.round){
      $('aside').scrollTop=0
      places.delete('Research')
      if(state.view==='Research'&&!zoom)focusView()
      window.scrollTo(0,0)
    }
    return
  }
  if(game.main){
    const i=before.discovery?.i,s=game.sites[i]
    if(s?.guardian&&!before.sites[i].guardian)return guardianResult(i)
    return result()
  }
  move.close()
}
const changeLabels={dark:'Dark tablets',coin:'Coins',compass:'Compasses',tablet:'Tablets',arrowhead:'Arrowheads',jewel:'Jewels',idols:'Idols',hand:'Hand',fear:'Fear cards',fearTiles:'Fear tiles',tiles:'Temple tiles',ready:'Ready assistants'}
function discoveryStrip(stage,i){
  const strip=make('div','discoverySteps')
  for(const [key,name] of [['idol','1 · Idols'],['site','2 · Site'],['guardian','3 · Guardian']]){
    const label=make('span',stage===key?'current':'',name)
    if(key===stage)label.setAttribute('aria-current','step')
    strip.append(label)
  }
  box.append(strip)
  const change=make('div','gainLine')
  for(const [k,n] of discoveryChanges(game)){
    const chip=make('span',n<0?'spent':'')
    if(art[k]&&['coin','compass','tablet','arrowhead','jewel'].includes(k))chip.append(img(k,changeLabels[k]))
    else chip.append(changeLabels[k]+' ')
    chip.append((n>0?'+':'')+n)
    change.append(chip)
  }
  if(change.children.length)box.append(change)
}
function discoveryPanel(q){
  if(q.stage==='guardian')return guardianResult(q.i,true)
  const site=game.sites[q.i],idol=q.stage==='idol',face=game.discovery.face,pair=site.level===2||game.owl&&q.i>=4
  panel((idol?(pair?'Two idols collected':'Idol collected'):'Site activated')+' · Site '+(q.i+1))
  discoveryStrip(q.stage,q.i)
  const label=idol?idolNames[idolIndex(face)]:describe(siteText(active(game),sitesText[site.tile]))
  const images=make('div',idol?'discoveryArt idols':'discoveryArt')
  for(const id of idol?[face,...(pair?['idolTokenBack']:[])]:[site.tile]){
    if(art[id])images.append(tile(id,id==='idolTokenBack'?'Second idol · no effect':label))
  }
  box.append(images,effectText('p','gainText',idol?label+(pair?' · Only the face-up idol gives a reward.':''):label))
  if(!idol&&!discoveryChanges(game).length)box.append(make('p','sub','Site effect resolved. No change to your resource totals.'))
  const next=actions(game)[0]
  if(historySteps.options().step&&(idol||game.guardians.length)){
    const choosing=idol?active(game).scouting&&game.siteDecks[site.level-1].length>=2:active(game).tracking&&game.guardians.length>=2
    if(!choosing)box.append(make('p','sub revealNote','Revealing the '+(idol?'site':'guardian')+' locks in your choices so far.'))
  }
  box.append(button(!idol&&!game.guardians.length?'Finish discovery':next.label,()=>dispatch(next.id),'gold wide revealNext'))
}
function guardianResult(i,queued=false){
  const id=game.sites[i].guardian,g=guardian(id)
  panel('Guardian revealed · Site '+(i+1))
  discoveryStrip('guardian',i)
  const artBox=make('div','discoveryArt')
  if(art[id])artBox.append(tile(id,'Guardian',describe(g.cost)+' · '+boonName(g.boon)))
  box.append(artBox,effectText('p','gainText','Overcome · '+describe(g.cost)),effectText('p','gainText','Boon · '+boonName(g.boon)))
  if(queued)box.append(button('Continue',()=>dispatch('reveal:guardian'),'gold wide'))
  else{
    box.append(endButton())
    if(actions(game).some(a=>a.free))box.append(button('Free actions',()=>menu('free'),'wide'))
    box.append(button('Review action',result,'wide'))
  }
}
function endButton(){
  return button(game.forcePass?'End turn and pass':'End turn',()=>dispatch('end'),'gold wide')
}
function result(){
  const free=actions(game).some(a=>a.free)
  panel('Main action complete',free?'You can still use free actions before ending your turn.':'')
  for(const text of game.log.slice(game.lastMain??-1))box.append(make('div','event',text))
  const s=game.sites[game.lastSite]
  if(s?.tile)showPiece(s.tile,'Site '+(game.lastSite+1))
  if(active(game).press&&actions(game).some(a=>/^(write|publish):/.test(a.id)))box.append(button('Write or publish an article',()=>leaderMenu(active(game)),'gold wide'))
  if(s?.guardian)showPiece(s.guardian,'Guardian · '+describe(guardian(s.guardian).cost))
  for(const a of actions(game))if(a.free&&a.id.startsWith('encounter:'))option(a)
  box.append(endButton())
  if(free)box.append(button('Free actions',()=>menu('free'),'wide'))
}
function boon(w){
  const power=guardian(w.id).boon
  panel('Guardian boon · '+boonName(power),'One use · The guardian is worth 5 points even after its boon is spent.')
  showPiece(w.id,boonName(power))
  const opts=actions(game).filter(a=>a.id.startsWith(w.id+':'))
  if(['ship','plane','car','car car','ship ship'].includes(power)){
    box.append(make('p','','Select this boon when paying a travel cost.'+(power.includes(' ')?' A spare icon stays available until the end of this turn.':'')))
  }else if(!opts.length)box.append(make('p','','No available target.'))
  groupedOptions(opts)
}
function freeOptions(back){
  const opts=actions(game).filter(a=>a.free)
  if(!opts.length)box.append(make('p','sub','No free effects available. Travel boons appear when paying.'))
  let group=''
  if(opts.some(a=>a.id.startsWith('publish:')||a.id.startsWith('write:')))box.append(button('Write or publish an article',()=>leaderMenu(active(game)),'gold wide'))
  if((active(game).role||game.owl)&&opts.some(a=>a.id.startsWith('slot:')))box.append(button('Use an idol · choose slot',()=>idolMenu(),'wide'))
  let zone
  for(const a of opts){
    if(a.id.startsWith('write:')||a.id.startsWith('publish:')||(active(game).role||game.owl)&&a.id.startsWith('slot:'))continue
    const type=a.id.startsWith('encounter:')?'Kept encounters':a.id.startsWith('eagle:')?'Return the eagle':a.id.startsWith('slot')?'Idols · Fill the leftmost slot':/^((el|me|tp)-)?guardian/.test(a.id)?'Guardian · '+boonName(guardian(a.id.split(':')[0]).boon):a.id.startsWith('assist:')?'Assistants':'Play a free card'
    if(group!==type){group=type;zone=null;box.append(make('h3','',type))}
    if(a.zone&&a.zone!==zone)box.append(make('h3','zoneTitle '+a.zone,a.zone==='hand'?'In hand':'In play'))
    zone=a.zone
    option(a,back)
  }
}
function menu(mode){
  const q=game.pending,p=active(game)
  if(game.done){
    move.close()
    showResults(game,hues,inspect)
    return
  }
  if(q?.kind==='rival'||q?.kind==='rivalResult')return rivalTurn(q)
  if(q?.kind==='discovery')return discoveryPanel(q)
  if(q?.kind==='widget'||['silverGear','goldGear'].includes(q?.op))return leaderMenu(p)
  if(q?.kind==='returnFear'){
    panel(q.title,'The archaeologists return together. Choose who takes the next Fear card (−1 VP). Each remaining penalty after the deck runs out is a Fear tile (−2 VP).')
    box.append(make('p','flag','Cards left · '+game.fear+' / Fear due · '+q.needs.reduce((a,b)=>a+b,0)))
    for(const a of actions(game))option(a)
    return
  }
  if(q){
    if(mode!=='list'&&focusChoices(q,actions(game).filter(a=>!a.free)))return
    panel(q.title||choiceTitle[q.kind],q.op==='encounter'?'':q.kind==='keep'?'Discard individual cards, then keep the rest. You will draw back up to '+(p.calendar?'six.':'five.'):'Finish this choice before continuing. You can reopen it with Resolve.')
    if(game.discovery){
      const {stage,i,face}=game.discovery
      discoveryStrip(stage,i)
      if(stage==='idol')showPiece(face,idolNames[idolIndex(face)]+' idol')
      if(stage==='site'&&game.sites[i].tile&&q.i!==i)showPiece(game.sites[i].tile,'Site '+(i+1))
    }
    if(['alabaster','turquoise','mineResearch','journal','blade','idolResearch'].includes(q.op))box.append(button('View research routes',()=>researchMenu(),'wide'))
    if(q.op==='feature')box.append(make('p','flag',p.press.features.length+' features left · '+(actions(game).some(a=>a.trip)?'Pay a plane or skip.':'No plane available. You can use free actions or skip.')))
    if(q.op==='encounter'){
      const card=events[q.id]
      if(art[q.id]){
        const face=tile(q.id,card.name,'Resolve the left side now or keep the right side for its printed timing.')
        face.classList.add('encFace')
        box.append(face)
      }
      box.append(make('p','sub encHint','Deck '+card.chapter+' · '+game.encounters.decks[card.chapter].length+' remaining · '+(card.free?'The right side can be used immediately.':'The right side takes a main action.')))
    }
    if(q.op==='peekGuard'&&game.guardians.length)showPiece(game.guardians[0],'Next guardian')
    if(q.op==='rescue')box.append(make('p','flag','Choose one silver assistant. It arrives exhausted. The remaining stack keeps its order.'))
    if(q.op==='volcano'){
      const eligible=game.sites.some(s=>s.level===1&&s.tile&&s.worker===null)
      box.append(make('p','flag',eligible?'Resolve the site first. Then remove it and any guardian and reveal a replacement idol. Spare idols · '+(game.lizard||game.spider).spares.length:'No unoccupied level I site. Keep the spare idols.'))
    }
    if(q.op==='templeBuy')box.append(make('p','flag','The 2-compass discount is included.'))
    if(q.op==='hiddenSite')box.append(make('p','flag','Choose one site to activate. It goes to the bottom of the level I stack afterwards. The remaining sites stay hidden.'))
    if(q.op==='monkeyBonus')box.append(make('p','flag','Row '+q.stack+' · Choose one. The others stay face down.'))
    if(q.op==='confused')box.append(make('p','flag','Choose an empty space. The camp reward is replaced by the bottom level I tile.'))
    if(q.op==='darkPick')box.append(make('p','flag','Fear stays in your deck. Keep up to '+q.left+' more. The rest go into play. Free actions resume afterwards.'))
    if(q.op==='radio')box.append(make('p','flag','Use the gold side. The assistant then moves to the bottom of its stack.'))
    if(q.op==='diary'&&!p.book||q.op==='wicker'&&!p.won.length)box.append(make('p','flag',q.op==='diary'?'Advance the notebook to row 1 for the first benefit.':'Overcome a guardian for the first benefit.'))
    if(q.op==='rotate')box.append(make('p','flag','The assistant goes to the bottom of its stack if used.'))
    if(q.op==='train'&&ordinaryTeam(p).length===2)box.append(make('p','flag','Both spaces are full. Upgrade a silver assistant if available.'))
    if(q.op==='tales')box.append(make('p','flag',q.row?'Take one bonus. You can resolve it before or after the row reward.':'You gained 2 Fear. Choose one bonus.'))
    if(q.op==='templeBonus')box.append(make('p','flag','Lost Temple · '+p.templeScore+' VP. Take one bonus and return the rest.'))
    if(q.op==='aidPick'||q.op==='aidReturn')box.append(make('p','flag','Free actions resume after you finish. The last card placed on top will be drawn first.'))
    if(q.op==='lens'&&p.glass<2)box.append(make('p','flag','Your magnifying glass needs to reach row 2 for the first benefit.'))
    if(['lens','belt','diary'].includes(q.op)&&q.used?.includes('draw')&&p.hand.length){
      const last=p.hand.at(-1)
      box.append(make('p','sub','Last card in hand · '+cardName(last)))
      showPiece(artId(p,last),cardName(last))
    }
    if(q.op==='ritual')box.append(make('p','flag','Only Fear cards return to the deck. Spent Fear tiles go back to the tile supply.'))
    if(q.op==='scoutPick')box.append(make('p','flag','The other site goes to the bottom of its stack.'))
    if(q.op==='treeCopy'||q.op==='copyIdol')box.append(make('p','flag','Use the face-up effect. Leave the idol on the site.'))
    if(['first','fixedArtefact'].includes(q.op)&&q.id==='me-artefact-12')box.append(make('p','flag','Peculiar Egg has no effect on purchase. Its exile ability requires playing it from hand.'))
    if(q.op==='invoke')box.append(make('p','flag','The tablet and artefact stay on this altar even if you skip the effect.'))
    if(['invoke','first','fixedArtefact','rowSwap','tribute'].includes(q.op))showPiece(q.id,labels[q.id])
    if(q.op==='runePick')box.append(make('p','flag',game.solo?'Random sample from the rival’s purchases. Changing your choice keeps the same cards.':playerLabel(game.players[q.seat])+' · top to bottom. Only the chosen card moves.'))
    if(q.op==='runeCopy'){
      const owner=game.players[q.seat],c=owner.deck.find(c=>c.id===q.id)
      showPiece(artId(owner,c),cardName(c))
      if(c.type==='leader')box.append(make('p','flag','Use only the effects your own board supports.'))
    }
    if(q.op==='netTop'&&canDeliver(p))box.append(make('p','flag',labels[q.id]+' · choose where to put this item.'))
    if(q.kind==='keep'&&canDeliver(p)&&!p.calendar)box.append(make('p','flag','Special Delivery takes one space. Keep up to four other cards.'))
    if(q.op==='rod'||q.op==='precision'){
      const id=(q.op==='rod'?game.items:game.artefacts)[0]
      if(id){
        box.append(make('p','sub','Revealed top card · '+labels[id]+' · '+price(catalogue[id])))
        showPiece(id,labels[id])
      }
    }
    if(q.op==='fromStack')showPiece(q.tile,'Revealed site')
    if(q.i!==undefined&&game.sites[q.i].tile)showPiece(game.sites[q.i].tile,'Site '+(q.i+1))
    const choices=actions(game).filter(a=>!a.free)
    if(q.kind==='keep'){
      const quick=make('div','shortcuts')
      for(const a of choices.filter(a=>a.id==='keep'||a.id==='dropAll'))quick.append(button(a.label,()=>dispatch(a.id),'wide'))
      box.append(quick)
      for(const a of choices.filter(a=>a.id.startsWith('drop:')))option(a)
    }else if(q.op==='treeOffer'){
      box.append(make('p','flag',!p.idols?'No unused idol available.':choices.length===1?'All pedestals here are occupied.':'Offer one idol. It stays here and no longer scores.'))
      chamberGrid(q.row,p.glassCol,choices)
      for(const a of choices)if(a.id==='resolve:treeOffer:skip')box.append(button(a.label,()=>dispatch(a.id),'wide'))
    }else if(q.op==='treeIdol'){
      box.append(make('p','flag','Choose one idol to keep. Resolve its effect now. The others stay face down.'))
      const grid=make('div','chamberGrid')
      for(const a of choices){
        const b=button('',()=>dispatch(a.id),'chamberSlot takeIdol')
        if(art[a.image])b.append(img(a.image))
        b.append(make('span','',a.label))
        grid.append(b)
      }
      box.append(grid)
    }else if(q.op==='hiddenSite'){
      const grid=make('div','hiddenSites')
      for(const choice of choices){
        const cell=make('div')
        if(art[choice.image])cell.append(tile(choice.image,'Hidden level I site',choice.label))
        cell.append(button(choice.label,()=>dispatch(choice.id),'place'))
        grid.append(cell)
      }
      box.append(grid)
    }else if(q.op==='encounter'){
      const sides=make('div','encSides')
      for(const a of choices){
        const [side,timing,...text]=a.label.split(' · ')
        const b=button('',()=>dispatch(a.id),'')
        b.append(make('strong','',side+' · '+timing),make('span','',text.join(' · ')))
        sides.append(b)
      }
      box.append(sides)
    }else if(q.op==='feature'&&choices.some(a=>a.trip)){
      const rows=choices.filter(a=>a.trip).map(a=>({command:a.id,pay:a.trip.pay,cost:'plane'}))
      paymentPicker(choices[0].trip.target,rows,()=>menu())
      for(const a of choices)if(!a.trip)option(a)
    }else if(choices.some(a=>a.trip))tripDestinations(choices)
    else groupedOptions(choices)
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
    if(game.main)box.append(endButton())
    box.append(button(game.main?'Review action':'Back to actions',()=>menu(),'wide'))
    return
  }
  if(game.main)return result()
  panel(game.additional?'Additional main action':'Choose an action',game.additional?
    'You can act again before the market refills. Ending this turn leaves you in the round.':
    'Play free effects now or choose a destination to review payment.')
  const opts=actions(game)
  const shortcuts=make('div','shortcuts')
  if(opts.some(a=>a.free))shortcuts.append(button('Free actions',()=>menu('free'),'gold wide'))
  if(p.role&&!simple(p.role))shortcuts.append(button(roleLabel(p),()=>leaderMenu(p),'wide'))
  if(game.additional)shortcuts.append(button('Decline extra action · end turn',()=>dispatch('end'),'wide'))
  else shortcuts.append(button('Pass for this round',confirmPass,'wide'))
  box.append(shortcuts)
  shortcuts.append(button('Research · '+previewRoutes().filter(r=>!r.missing.length).length+' affordable',()=>researchMenu(),'wide'))
  if(game.spider)shortcuts.append(button('Altars · '+new Set(opts.filter(a=>a.id.startsWith('altar:')).map(a=>a.id.split(':')[1])).size+' available',()=>altarMenu(),'wide'))
  const buys=opts.filter(a=>a.id.startsWith('buy:'))
  const plays=opts.filter(a=>!a.free&&/^(encounter|leader|use|passCard|assist|candle|variant):/.test(a.id))
  shortcuts.append(button('Buy a card · '+buys.length+' affordable',()=>{
    panel('Buy a card','Tap a picture to inspect. Choose a price to buy.')
    const exiled=exiledArtefacts(game,p)
    for(const id of [...game.market.filter(Boolean),...(p.archive||[]),...exiled]){
      if(id===exiled[0])box.append(make('h3','','Spectacles · exiled artefacts'))
      if(id===p.archive?.[0])box.append(make('h3','','Archive'))
      const opt=buys.find(a=>a.image===id)
      if(opt)option(opt)
      else{
        const inspectCard=button(labels[id]+' · '+price(catalogue[id])+' · Inspect',()=>marketCard(id),'option')
        if(!art[id])box.append(inspectCard)
        else{
          const pair=make('div','actionPair'),face=tile(id,labels[id])
          face.classList.add('inspectSmall')
          face.onclick=()=>marketCard(id)
          pair.append(face,inspectCard)
          box.append(pair)
        }
      }
    }
    box.append(button('Back to actions',()=>menu(),'wide'))
  },'wide'))
  if(plays.length){
    box.append(make('h3','','Play for effect'))
    plays.forEach(a=>option(a))
  }
  const all=targets(game),destinations=[]
  for(const [type,heading] of [['guard','Overcome a guardian'],['camp','Dig at camp'],['site','Island sites']]){
    const group=all.filter(t=>t.type===type&&(type!=='camp'||!t.slot)||type==='guard'&&['campGuard','templeGuard'].includes(t.type))
    if(!group.length)continue
    const section=make('div','destinations')
    let count=0
    for(const t of group){
      const available=type==='camp'?all.filter(a=>a.type==='camp'&&a.i===t.i&&!a.reason):t.reason?[]:[t]
      const ready=available.some(a=>payments(game,a).length)
      if(ready){
        count++
        const kind=t.type==='guard'?'site':t.type==='campGuard'?'camp':t.type
        destinations.push({location:t,where:kind+':'+t.i,label:t.label})
      }
      const b=button(type==='camp'?game.camps[t.i].name:t.label,()=>locationMenu(t.type,t.i),'place'+(ready?' payable':''))
      const detail=available.length?available.map(a=>describe(a.cost)).join(' / '):t.reason
      b.append(make('span','sub',detail+(type==='site'?' · '+t.note:'')))
      if(!ready&&available.length)b.append(make('span','shortfall','Cannot pay yet'))
      section.append(b)
    }
    box.append(make('h3','',heading+' · '+count+' available'),section)
  }
  if(destinations.length&&canDraw(destinations.some(a=>a.location.type==='templeGuard')?'Board':'Island')){
    shortcuts.append(button('Choose on board',()=>focusChoices({title:'Affordable destinations'},destinations,()=>menu()),'wide findDestination'))
  }
}
function confirmPass(){
  const final=game.round===5,last=game.passed.length===game.players.length-1
  panel(final?'Pass in round V?':'Pass for this round?',final?
    (last?'This ends the game. Archaeologists return and guardian Fear is applied before scoring.':'This is your last turn of the game.')+' Use any remaining free actions before passing.':
    'You will receive no more turns this round. Play any remaining free actions first.')
  const risks=guardianReturns(game)
  for(const [i,n] of risks.entries())if(n&&(last||i===game.active)){
    const p=game.players[i]
    box.append(make('p','flag',playerLabel(p)+' · '+(p.mask?'War Mask protects against guardian Fear.':n+' Fear on return if the guardians remain.')))
  }
  box.append(button('Confirm pass',()=>dispatch('pass'),'gold wide'))
  if(actions(game).some(a=>a.free))box.append(button('Free actions',()=>menu('free'),'wide'))
  box.append(button('Back',()=>menu(),'wide'))
}
function writeArticle(i,back){
  const opts=actions(game).filter(a=>a.id.startsWith('write:'+i+':'))
  if(!opts.length)return menu()
  const t=opts[0].trip.target
  panel(t.label,'Free action · pay one '+articleCosts(game,i).join(' or ')+'.')
  showPiece(opts[0].image,'Article · Site '+(i+1))
  paymentPicker(t,opts.map(a=>({command:a.id,pay:a.trip.pay,cost:a.trip.target.cost})),()=>writeArticle(i,back))
  box.append(button('Back',back,'wide'))
}
function leaderMenu(p,k=0){
  if(p.machine)return machinePanel(game,p,p===active(game)?actions(game):[],{make,button,img,inspect,panel,box,option,dispatch})
  if(p.press){
    const opts=p===active(game)?actions(game):[]
    return pressPanel(game,p,opts,k,{make,button,img,panel,box,option,inspect,write:writeArticle,back:()=>menu()})
  }
  if(p.snacks){
    panel('Explorer’s snacks','Choose a destination first. To move again, pay for a snack as well as travel. You cannot revisit a marked site this round. Other players can.')
    const usable=availableSnacks(p,game.round)
    for(const i of snacks){
      const where=p.snacks[i]
      const text=!i&&game.round<3?'Available from round III':where?.startsWith('camp:')?'Left at '+game.camps[Number(where.slice(5))].name:
        where?.startsWith('site:')?'Left at site '+(Number(where.slice(5))+1):where?'Spent on '+labels[where]:
        !usable.includes(i)?'Need 1 '+snackCost[i]:snackCost[i]?'Pay 1 '+snackCost[i]:'Ready · no cost'
      const row=make('div','snackRow')
      if(art[snackArt(i)])row.append(img(snackArt(i),snackLabel[i]))
      row.append(make('strong','',snackLabel[i]),make('span','sub',text))
      box.append(row)
    }
    if(p===active(game)&&!game.done){
      for(const a of actions(game).filter(a=>a.id.startsWith('leader:snack:')))option(a)
      box.append(button('Back to actions',()=>menu(),'wide'))
    }
    return
  }
  if(p.ritual){
    panel('Mystic’s rituals','Exile a starting card for its ritual effect or use a blue idol slot. Either choice takes your main action.')
    if(p!==active(game)||game.done)box.append(make('p','caseText',playerLabel(p)+' · '+pileSize(p)+' Fear in the ritual pile'))
    for(const [i,t] of ['Gain a coin and a compass','Buy an artefact for 3 less','Overcome a guardian at your site'].entries()){
      box.append(make('p',pileSize(p)>=i+2?'flag':'sub',(i+2)+' Fear · '+t))
    }
    if(p===active(game)&&!game.done){
      const opts=actions(game)
      if(opts.some(a=>a.id.startsWith('slot:')&&a.id.endsWith(':ritual')))box.append(button('Use a blue slot',()=>idolMenu(),'gold wide'))
      for(const a of opts.filter(a=>a.id.startsWith('leader:ritual:')))option(a)
      if(!opts.some(a=>a.id.includes(':ritual')))box.append(make('p','sub','No ritual available now. Exiled Fear cards and tiles go into the pile.'))
      box.append(button('Back to actions',()=>menu(),'wide'))
    }
    return
  }
  if(p.archive){
    panel('Professor’s archive','Suitcase tokens are spent first. Compasses buy artefacts. Tablets pay to play them from hand.')
    if(p!==active(game)||game.done||game.pending?.kind==='returnFear')box.append(make('p','caseText',playerLabel(p)+' · '+caseText(p)))
    archiveGrid(p,box)
    if(p===active(game)&&!game.done)box.append(button('Back to actions',()=>menu(),'wide'))
    return
  }
  if(p.role==='Baroness'){
    panel('Special Delivery',canDeliver(p)?'In hand · choose an item to buy or gain and you can have it delivered immediately.':game.round===5?'Already spent this round.':'Returns at the start of the next round, even from exile.')
    showPiece(delivery,'Special Delivery')
    const buys=p===active(game)?actions(game).filter(a=>a.id.startsWith('buy:')&&catalogue[a.image].type==='item'):[]
    if(canDeliver(p)&&buys.length){
      box.append(make('h3','','Buy an item'))
      for(const a of buys)option(a)
    }
    if(p===active(game)&&!game.done)box.append(button('Back to actions',()=>menu(),'wide'))
    return
  }
  const captain=p.role==='Captain'
  panel(captain?'Call on a specialist':'Eagle · '+p.eagle+'/4',captain?
    'Main action · Commit an archaeologist for the round to copy a silver assistant from the supply.':
    'Return the eagle to the start for one unlocked benefit. Activating a discovered site uses your main action.')
  if(p!==active(game)||game.done){box.append(make('p','sub','Viewing '+playerLabel(p)));return}
  const opts=actions(game).filter(a=>a.id.startsWith(captain?'specialist:':'eagle:'))
  if(!opts.length)box.append(make('p','flag',captain&&p.specialist?'Already used this round.':captain&&!p.archaeologists?'No archaeologist in camp.':!captain&&!p.eagle?'The eagle is at rest.':'No action available now.'))
  for(const free of [true,false]){
    const group=opts.filter(a=>a.free===free)
    if(group.length)box.append(make('h3','',free?'Free actions':'Main action'))
    if(!captain&&!free&&group.length&&canDraw('Island')){
      const picks=group.map(a=>({...a,where:'site:'+a.id.split(':').at(-1)}))
      box.append(button('Choose a site on the board',()=>focusChoices({title:'Return the eagle'},picks,()=>leaderMenu(p)),'gold wide'))
    }
    for(const a of group)option(a)
  }
  if(!captain&&p.eagle>=3&&!game.main&&!game.pending&&!opts.some(a=>!a.free))
    box.append(make('p','sub','No discovered site at an unlocked level.'))
  if(p.tracking)box.append(make('p','sub','Tracking is active this turn.'))
  box.append(button('Back',()=>menu(),'wide'))
}
function idolMenu(index){
  const p=active(game),opts=actions(game).filter(a=>a.id.startsWith('slot:'))
  if(!opts.length)return
  if((p.role||game.owl)&&index===undefined){
    panel('Choose an idol slot',p.idols+(game.owl?' available · A pair of Owl tiles holds one idol at no VP cost.':' available · Any open slot can be used. The number is its value if left empty.'))
    const grid=make('div','slotGrid')
    for(let i=0;i<p.slots.length;i++){
      const extra=owlSlot(p,i)
      const b=button(extra?'Owl slot '+(i+1-printedSlots(p).length):'Slot '+(i+1)+' · '+slotValues(p)[i]+' VP',()=>idolMenu(i),!extra&&p.role&&i>=2&&!simple(p.role)?'blueSlot':'')
      b.disabled=!opts.some(a=>a.id.startsWith('slot:'+i+':'))
      b.append(make('span','sub',p.slots[i]?'Filled':!unlocked(p,i)?'Publish all four in the '+(i===3?'top':'middle')+' row':(extra?'Standard · 0 VP cost':!p.role&&b.disabled?'Fill earlier slots first':!p.role||i<2||simple(p.role)?'Standard':'Blue')+(fearSlot(p,i)?' · gain Fear':'')))
      grid.append(b)
    }
    box.append(grid)
    if(p.role&&!simple(p.role))box.append(make('p','sub','Blue benefit · '+blueBenefit(p)))
    return
  }
  panel(owlSlot(p,index)?'Owl slot · No VP lost':p.role||game.owl?'Slot '+(index+1):'Use an idol',p.idols+' available · '+(p.role||game.owl?'Choose a benefit.':'Choose one benefit for the leftmost open slot.'))
  for(const a of opts)if(!p.role&&!game.owl||a.id.startsWith('slot:'+index+':'))option(a)
  if(p.role||game.owl)box.append(button('Change slot',()=>idolMenu(),'wide'))
}
function paymentSource(id,choose,discard=false){
  const p=active(game),card=p.hand.find(c=>c.id===id)
  let face,name,caption
  if(card){
    face=artId(p,card)
    name=cardName(card).split(' · ')[0]
    caption=discard?'Discard':p.flight?travel(card).split(' ').map(()=>'plane').join(' '):travel(card)
    caption=caption.replace(' ',' + ')
  }else if(id.startsWith('pilot')){
    face='coin'
    name='Pilot'
    caption=p.wing?'1 coin · plane':'2 coins · plane'
  }else if(id.startsWith('pool')){
    name='Spare travel'
    caption=p.flight?'plane':p.travelPool[Number(id.slice(4))]
  }else{
    face=id
    const ordinal=p.won.findIndex(w=>w.id===id)+1
    name='Guardian boon'+(p.won.length>1&&ordinal?' '+ordinal:'')
    caption=guardian(id).boon.split(' ').map(icon=>p.flight?'plane':icon).join(' + ')
  }
  const b=button('',choose,'paySource')
  b.dataset.source=id
  const picture=make('span','payPicture')
  if(face&&art[face]){
    const image=img(face)
    if(!card)image.className='payToken'
    picture.append(image)
  }else{
    for(const key of caption.split(' + ')){
      const icon=effectIcon(key)
      if(icon)picture.append(icon)
    }
    if(!picture.childElementCount)picture.append(make('strong','',caption))
  }
  const travelLabel=make('span','payTravel',caption)
  b.append(picture,make('span','payName',name),!card&&face&&art[face]?illustrate(travelLabel):travelLabel)
  b.setAttribute('aria-label',name+' · '+caption)
  return b
}
function paymentPicker(t,rows,back,chosen=[],snack=null){
  if(rows[0].pay.gate){
    const exile=rows[0].pay.gate==='exileArtefact'
    box.append(make('p','payPrompt',chosen.length?'Review your payment':exile?'Choose an artefact to exile.':'Choose an unused guardian. Its boon will be lost.'))
    const grids=new Map()
    for(const r of rows){
      const id=r.pay.ids[0]
      if(chosen.length&&!chosen.includes(id))continue
      const b=button('',chosen.length?back:()=>{
        panel(t.label,'Cost · '+describe(r.cost))
        paymentPicker(t,rows,back,[id])
      },'paySource')
      b.dataset.source=id
      const image=make('span','payPicture')
      if(art[id])image.append(img(id))
      else image.append(make('strong','',exile?'Artefact':'Guardian'))
      b.append(image,exile?make('span','payName',catalogue[id].name):effectText('span','payName',boonName(guardian(id).boon)),make('span','payTravel',exile?(r.pay.zone==='hand'?'In hand':'In play'):'Turn face down'))
      const zone=exile?r.pay.zone:'boons'
      if(!grids.has(zone))grids.set(zone,make('div','payGrid'))
      grids.get(zone).append(b)
    }
    for(const zone of ['hand','play','boons'])if(grids.has(zone)){
      if(exile)box.append(make('h3','zoneTitle '+zone,zone==='hand'?'In hand':'In play'))
      box.append(grids.get(zone))
    }
    if(chosen.length){
      const r=rows.find(r=>r.pay.ids[0]===chosen[0])
      box.append(effectText('p','payTotal',r.pay.label+(r.pay.fixed.length?' · Spend '+resourceList(r.pay.fixed):'')))
      box.append(button(exile?'Exile and advance':game.owl?'Turn face down and enter passage':'Turn face down and advance',()=>dispatch(r.command),'gold wide payConfirm'),button('Cancel',back,'wide'))
    }
    return
  }
  if(rows[0].pay.snack!==undefined){
    if(snack===null){
      box.append(make('p','payPrompt','Choose a snack for this move. Travel costs are separate.'))
      const grid=make('div','snackGrid')
      for(const i of snacks){
        const valid=rows.filter(r=>r.pay.snack===i)
        if(!valid.length)continue
        const b=button('',()=>{
          panel(t.label,t.note)
          paymentPicker(t,valid,back,[],i)
        })
        b.dataset.snack=i
        if(art[snackArt(i)])b.append(img(snackArt(i),snackLabel[i]))
        b.append(snackCost[i]?'1 '+snackCost[i]:'Free')
        grid.append(b)
      }
      box.append(grid)
      return
    }
    if(!chosen.length)box.append(effectText('p','sub','Travel · '+[...new Set(rows.map(r=>describe(r.cost)||'Free'))].join(' or ')))
  }
  const {next,ready}=paymentStep(rows,chosen)
  const review=ready.length>0,discard=!!rows[0].pay.discard
  const cost=[...new Set(rows.map(r=>describe(r.cost)||'Free'))].join(' or ')
  const draw=picks=>paymentPicker(t,rows,back,picks,snack)
  if(chosen.length){
    panel(t.label,'Cost · '+cost)
    box.append(effectText('p','sub',t.note))
  }
  if(snack!==null)box.append(button(snackLabel[snack]+' · change',back,'wide'))
  if(!chosen.length&&!review)box.append(make('p','payPrompt',discard?'Choose a card to discard.':'Choose how to travel.'))
  if(chosen.length)box.append(make('p','payPrompt',review?'Review payment · tap a selection to remove it':'Choose the rest of your travel. Tap a selection to remove it.'))
  const grid=make('div','payGrid')
  for(const id of chosen){
    const b=paymentSource(id,()=>{
      const kept=unpickPayment(chosen,id)
      if(!kept.length){
        if(snack===null)return back()
        panel(t.label,t.note)
      }
      draw(kept)
    },discard)
    b.setAttribute('aria-pressed','true')
    b.setAttribute('aria-label','Remove '+b.getAttribute('aria-label'))
    grid.append(b)
  }
  const hand=active(game).hand.map(c=>c.id)
  if(chosen.length){
    grid.classList.add('payPicked')
    box.append(grid)
  }
  const sources=[
    ['In hand',hand.filter(id=>next.includes(id))],
    ['Spare travel, boons and pilots',next.filter(id=>!hand.includes(id))]
  ].filter(([,ids])=>ids.length)
  for(const [name,ids] of sources){
    const choices=make('div','payGrid')
    if(sources.length>1)box.append(make('h3','zoneTitle',name))
    for(const id of ids)choices.append(paymentSource(id,()=>draw([...chosen,id]),discard))
    box.append(choices)
  }
  if(review){
    if(t.type==='site'&&!game.sites[t.i].tile)box.append(make('p','sub','Collect the idols first. The site stays hidden until you reveal it.'))
    const pay=ready[0].pay,spent=[...pay.fixed,...(t.cost?.split(' ').includes('idol')&&!pay.fixed.includes('idol')?['idol']:[]),...pay.ids.filter(id=>id.startsWith('pilot')).flatMap(()=>active(game).wing?['coin']:['coin','coin'])]
    if(spent.length)box.append(effectText('p','payTotal','Spend '+resourceList(spent)))
    if(ready.length>1)box.append(make('p','payPrompt','Choose which travel to keep.'))
    for(const r of ready){
      const keep=r.pay.spare.length?' · Keep '+r.pay.spare.join(' + '):''
      const confirm=t.effect==='confused'?'Place and reveal the bottom tile':t.effect==='walking'?'Place and dig':'Confirm payment'
      box.append(illustrate(button(confirm+keep,()=>dispatch(r.command),'gold wide payConfirm')))
    }
  }
  if(chosen.length)box.append(button('Cancel',back,'wide'))
}
// A travel effect can offer dozens of payments. Show each destination once.
// The picker uses an independent board view. Closing it leaves the original
// view, magnification and scroll position intact. Only legal commands are live.
function focusChoices(q,choices,list=()=>menu('list')){
  if(!art.board)return false
  const research=['alabaster','turquoise','mineResearch','journal','blade','idolResearch','tales'].includes(q.op)
  const groups=boardChoices(choices)
  if(!research&&!groups.size)return false
  const combined=groups.has('templeGuard:4')
  const view=combined?'Board':research||q.op==='idolTile'?'Research':'Island'
  if(!canDraw(view))return false
  const map=make('div','choiceMap')
  renderSurface(view,map,make('div'))
  const scene=map.querySelector('.scene')
  if(!scene)return false
  const live=[]
  for(const b of scene.querySelectorAll('button')){
    if(research&&b.classList.contains('readyRoute')){
      live.push(b)
      continue
    }
    b.tabIndex=-1
    b.setAttribute('aria-hidden','true')
    b.style.pointerEvents='none'
    b.classList.remove('readyRoute','nextRoute')
    b.onclick=null
  }
  const [left,top,width,height]=game.owl&&owlBoard[view]||game.spider&&spiderBoard[view]||regions[view]
  const tiles=game.owl?owlBoard.tiles:game.spider?spiderBoard.tiles:game.tree?branches.tiles:game.waterfall?falls.tiles:game.monkeyArtefact||game.lizard?monkeyTiles:temple
  const again=()=>focusChoices(q,choices,list)
  for(const [key,opts] of groups){
    const [type,n]=key.split(':'),i=Number(n),camp=type==='camp',stack=type==='stack',guard=type==='templeGuard'
    const [x,y]=camp?(game.owl?owlBoard.camps:game.spider?spiderBoard.camps:camps)[i]:stack?tiles[i]:guard?lizardGuard:(game.owl?owlBoard.sites:game.spider?spiderBoard.sites:sites)[i]
    const label=camp?game.camps[i].name:stack?'Temple stack '+(i+1):guard?'Lizard Temple guardian':'Site '+(i+1)
    const b=button('',()=>{
      const dest=opts[0].location
      if(dest)return locationMenu(dest.type,dest.i,again)
      panel(label,'Check the effect before confirming.')
      if(opts.some(a=>a.trip))tripDestinations(opts)
      else groupedOptions(opts)
      box.append(button('Back to board',again,'wide'))
    },'piece pickSpace')
    b.setAttribute('aria-label',label+' · '+opts[0].label)
    b.title=opts[0].label
    Object.assign(b.style,{left:(x-left)*100/width+'%',top:(y-top-(camp||guard||stack?0:16))*100/height+'%',
      width:(stack?54:camp?77:86)*100/width+'%',height:(stack?25:camp?111:100)*100/height+'%'})
    if(!stack)b.append(make('span','',guard?'Fight':camp?'Camp '+(i+1):String(i+1)))
    scene.append(b)
    live.push(b)
  }
  if(!live.length)return false
  panel(q.title||'Choose a space')
  move.classList.add('selectBoard')
  move.querySelector('[data-close]').textContent='Close'
  if(q.op==='peekGuard'&&game.guardians.length)showPiece(game.guardians[0],'Next guardian')
  if(q.op==='volcano')box.append(make('p','flag','Activate a site, then remove it and its guardian and reveal a replacement idol.'))
  if(q.op==='confused')box.append(make('p','flag','The bottom level I tile replaces the camp reward.'))
  if(q.op==='treeCopy'||q.op==='copyIdol')box.append(make('p','flag','Use the face-up effect. Leave the idol on the site.'))
  const tools=make('div','mapTools')
  tools.append(button('List view',list))
  if(game.pending&&actions(game).some(a=>a.free))tools.append(button('Free actions',()=>{
    panel('Free actions')
    freeOptions()
    box.append(button('Back to board',again,'wide'))
  }))
  const other=choices.filter(a=>!a.where&&!a.trip&&(!research||a.id.endsWith(':skip')||/^(Skip|Continue)/.test(a.label)))
  for(const a of other)tools.append(button(a.label,()=>dispatch(a.id)))
  box.append(tools,make('p','sub','Select a highlighted space or close without choosing.'),map)
  const first=live[0]
  map.scrollTop=first.offsetTop-map.clientHeight/2
  return true
}
function tripDestinations(choices){
  const groups=new Map()
  for(const a of choices){
    if(!a.trip)continue
    const {target:t,pay}=a.trip,key=[t.type,t.i,t.slot].join('/')
    if(!groups.has(key))groups.set(key,{t,rows:[]})
    groups.get(key).rows.push({command:a.id,pay,cost:t.cost})
  }
  const grid=make('div','destinations')
  for(const {t,rows} of groups.values()){
    const cost=[...new Set(rows.map(r=>describe(r.cost)||'Free'))].join(' or ')
    const open=()=>{
      panel(t.label,'After discount · '+cost)
      if(t.image)showPiece(t.image,t.note)
      box.append(effectText('p','sub',t.note))
      paymentPicker(t,rows,open)
      box.append(button('Back to destinations',()=>menu(),'wide'))
    }
    const b=button(t.label,open,'place payable')
    b.append(effectText('span','sub',t.effect==='confused'?'Free placement':cost+' · '+t.note))
    grid.append(b)
  }
  box.append(grid)
  for(const a of choices)if(!a.trip)option(a)
}
function locationMenu(type,i,boardBack){
  const camp=type==='camp'||type==='campGuard',s=game.sites[i],again=()=>locationMenu(type,i,boardBack)
  const temple=type==='templeGuard'
  if(!camp&&!temple&&!s.face&&!s.tile)return menu()
  const list=temple?[templeTarget()]:camp?[target(game,'camp',i),target(game,'camp',i,1)]:[target(game,'site',i)]
  if(camp&&game.camps[i].guardian)list.unshift(target(game,'campGuard',i))
  if(!camp&&!temple&&s.guardian)list.unshift(target(game,'guard',i))
  panel(temple?'Temple guardian':camp?game.camps[i].name:'Island site '+(i+1),camp?'Choose an open worker space.':'Choose a payment to review it before committing.')
  if(boardBack)box.append(button('Back to board',boardBack,'wide boardBack'))
  if(!camp&&!temple){
    const writer=game.players.find(p=>p.press)
    if(writer?.press.sites[i]){
      const cost=articleCosts(game,i).join(' or ')
      if(writer===active(game)&&actions(game).some(a=>a.id.startsWith('write:'+i+':')))
        box.append(button('Write article · '+cost,()=>writeArticle(i,again),'gold wide'))
      else box.append(make('p','sub','Article · '+playerLabel(writer)+' · '+cost+' with an archaeologist here'))
    }
  }
  if(!temple){
    const owner=game.players.find(p=>p.mine?.includes((camp?'camp:':'site:')+i))
    if(owner)box.append(make('p','flag','Abandoned Mine · '+playerLabel(owner)+' collects a coin on activation.'))
    const n=!camp&&chapterOf(s.tile)
    if(n)box.append(make('p','flag','Encounter '+n+' · '+game.encounters.decks[n].length+' remaining'))
  }
  for(const t of list){
    box.append(make('h3','',t.label))
    if(t.image)showPiece(t.image,t.note)
    box.append(effectText('p','sub paymentCost',t.note+'\nCost · '+describe(t.cost)))
    const opts=payments(game,t)
    if(!opts.length)box.append(make('p','',t.reason||'Cannot pay with current resources. Check free actions below.'))
    else paymentPicker(t,opts.map((pay,j)=>({pay,cost:t.cost,command:{type:t.type,i,slot:t.slot,payment:j}})),again)
  }
  if(!game.pending&&!game.done&&actions(game).some(a=>a.free)){
    const d=make('details')
    d.append(make('summary','','Free actions'))
    box.append(d)
    const n=box.children.length
    freeOptions(again)
    d.append(...Array.from(box.children).slice(n))
  }
  if(!game.done)box.append(button(game.pending?'Back to choice':'Back to actions',()=>menu(),'wide'))
}
$('#turn').onclick=()=>menu(game.main&&!game.pending&&actions(game).some(a=>a.free)?'free':undefined)
$('#readLatest').onclick=$('#log').onclick=()=>{
  panel('Game log','Seed '+game.seed+' · Most recent first')
  if(!game.log.length)box.append(make('p','','No actions yet.'))
  for(const line of game.log.slice().reverse())box.append(make('div','event',line))
}

// Only the current back and already resolved actions are public.
function soloGoals(container){
  const s=game.solo
  if(!s.objectives.length)return
  const grid=make('div','rivalGoals')
  grid.append(make('strong','','Round objectives'))
  for(const a of s.objectives){
    const row=make('div',a.seat===null?'open':'claimed')
    const who=a.seat===null?a.points+' VP':a.seat?'Denied':'Rival +'+a.points
    const icon=a.seat!==null&&art['solo-goal-back']?'solo-goal-back':'solo-goal-'+a.job
    if(art[icon])row.append(img(icon,''))
    row.append(make('span','',a.job==='workers'?'Workers · you 2 / rival 3':a.job==='research'?'Glass or lantern':soloNames[a.job]),make('b','',who))
    grid.append(row)
  }
  container.append(grid)
}
function rivalFace(last){
  const face=make('div','rivalFace '+(last?.level||''))
  const id=last?tileId(game,last.job):'solo-back'
  if(art[id]){
    const picture=img(id,last?soloNames[last.job]:'Decision arrow')
    if(!last&&direction(game,game.solo.stack[0])==='right')picture.style.transform='scaleX(-1)'
    face.append(picture)
  }else if(last){
    const icon=({research:'glass'+game.players[0].colour,guardian:'guardianBack',item:'coin',artefact:'compass',discover:'idolTokenBack',spider:'tp-tablet',owl:'tp-tile-5'})[last.job]||last.job
    if(art[icon])face.append(img(icon))
    face.append(make('b','',soloNames[last.job]))
  }else face.append(make('strong','',direction(game,game.solo.stack[0])==='left'?'←':'→'))
  return face
}
function rivalBoard(container,p){
  const s=game.solo,r=scoreExpedition(p)
  const stats=make('div','stats')
  stats.append(make('span','','Level '+game.options.solo.level),make('span','',p.archaeologists+' in camp'),
    make('span','',s.stack.length+' tiles left'),make('span','','Row '+p.glass+(p.lantern!=null?' · lantern '+p.lantern:'')))
  container.append(stats)
  if(!game.done&&game.active===0)container.append(button(game.pending.kind==='rival'?'Reveal rival tile':'Review rival action',()=>menu(),'gold wide'))
  soloGoals(container)
  const line=make('div','rivalStash')
  line.append(make('strong','','Idols · '+r.points.idols+' VP'),make('span','sub',p.rival.unique.length+' unique · '+(p.idols-p.rival.unique.length)+' face down'))
  const bag=make('div','rivalPics')
  for(const id of p.rival.unique)bag.append(tile(id,idolNames[idolIndex(id)],(3+p.rival.bonus)+' VP'))
  if(p.idols>p.rival.unique.length)bag.append(tile('idolTokenBack','Face-down idols',(p.idols-p.rival.unique.length)+' × '+(2+p.rival.bonus)+' VP'))
  line.append(bag)
  for(const [label,ids] of [['Guardians',p.won.map(w=>w.id)],['Purchased cards',p.deck.map(c=>c.id).sort()]]){
    line.append(make('strong','',label+' · '+ids.length))
    const row=make('div','rivalPics')
    for(const id of ids)row.append(tile(id,catalogue[id]?.name||'Guardian',(catalogue[id]?.points??5)+' VP'))
    line.append(row)
  }
  if(p.templeTiles.length)line.append(make('p','sub','Temple tiles · '+p.templeTiles.join(' + ')))
  if(game.options.solo.goals)line.append(make('p','sub','Objectives so far · '+p.rival.points+' VP'))
  container.append(line)
  s.rounds.forEach((round,i)=>{
    const history=make('details','rivalHistory')
    history.open=i===s.rounds.length-1
    history.append(make('summary','','Round '+roman[i+1]+' · '+round.length+' actions'))
    for(const action of [...round].reverse()){
      const b=button('',()=>inspect(tileId(game,action.job),soloNames[action.job],action.notes.join(' · ')),'rivalEntry')
      const desc=make('span','',soloNames[action.job])
      desc.append(make('span','sub',action.notes.join(' · ')))
      b.append(rivalFace(action),desc)
      history.append(b)
    }
    container.append(history)
  })
}
function rivalTurn(q){
  const s=game.solo,last=q.kind==='rivalResult'?s.last:null
  const n=s.used.length+s.stack.length
  const arrow=last?.arrow||direction(game,s.stack[0])
  panel(last?soloNames[last.job]:'Rival expedition','Level '+game.options.solo.level+' · Tile '+(s.used.length+Number(!last))+' of '+n)
  const row=make('div','rivalTurn')
  const description=make('div')
  if(last){
    description.append(make('b','rivalType '+last.level,(last.level||'Action')+' · Tie-break '+(arrow==='left'?'← Left':'Right →')))
    if(!s.stack.length)description.append(make('div','sub','Tie-break from the first tile played'))
    for(const note of last.notes)description.append(make('p','',note))
  }else{
    description.append(make('strong','','Visible back · '+arrow),make('p','sub',s.used.length?'This tile stays hidden until you reveal it.':'The rival goes first. Reveal its tile, then review the move before your turn.'))
  }
  row.append(rivalFace(last),description)
  box.append(row)
  const a=actions(game)[0]
  const next=button(a.label,()=>dispatch(a.id),'gold wide')
  next.id='rivalGo'
  box.append(next)
  if(game.passed.includes(1)&&s.stack.length>1){
    const finish=button('Resolve remaining tiles · '+s.stack.length,()=>{
      const before=game
      let g=before
      // The human has already passed. Stop at the last result, before upkeep.
      while(g.solo.stack.length){
        if(g.pending.kind==='rivalResult')g=step(g,'rival:next')
        g=step(g,'rival:flip')
      }
      historySteps.reset()
      applyStep(before,g,'rival:flip')
    },'wide')
    finish.id='rivalRest'
    box.append(finish)
  }
  if(last?.images.length){
    const images=make('div','rivalPics')
    for(const id of last.images)if(art[id])images.append(tile(id,catalogue[id]?.name||labels[id]||'Rival action',last.notes.join(' · ')))
    if(images.childElementCount)box.append(images)
  }
  soloGoals(box)
  if(last&&!s.stack.length)box.append(make('p','sub','All rival tiles played. You can review each action on the rival board.'))
  if(!last&&!s.used.length){
    if(!art['solo-back'])box.append(make('p','sub','Optional artwork · Add rival.zip in Artwork → Solo rival.'))
    const details=make('details','rivalHistory')
    details.append(make('summary','','Special actions this game'))
    for(const [job,colour] of Object.entries(lineUp(game.options.solo,game.seed)))details.append(make('p','',soloNames[job]+' · '+colour))
    box.append(details)
  }
}
