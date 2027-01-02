import {sizes} from './sizes.mjs'
export const art={}
export {decode} from './art-reader.mjs'
import {sets} from './art-index.mjs'
import {readArtwork,boardFace} from './art-reader.mjs'

const $=s=>document.querySelector(s)
const el=(tag,cls='',text='')=>Object.assign(document.createElement(tag),{className:cls,textContent:text})
function button(label,fn,cls=''){
  return Object.assign(el('button',cls,label),{type:'button',onclick:fn})
}
const core=Object.keys(sizes)
const golds=Array.from({length:12},(_,i)=>'gold-assistant'+i)
const loaded=Object.fromEntries(Object.keys(sets).map(k=>[k,{}]))
export function missingSheets(key,images){
  return Object.values(sets[key].sources).map(src=>({
    name:src.name,ids:src.ids.filter(id=>!images[id])
  })).filter(group=>group.ids.length)
}
function connect(key){
  return new Promise((resolve,reject)=>{
    const r=indexedDB.open(key+'-art',1)
    r.onupgradeneeded=()=>r.result.createObjectStore('packs')
    r.onsuccess=()=>resolve(r.result)
    r.onerror=()=>reject(r.error)
  })
}
// Merge within a single transaction. A later repair never drops an earlier import.
function storage(db,key,changes){
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('packs',changes?'readwrite':'readonly')
    const store=tx.objectStore('packs')
    const slots=key==='base'?['bird-v2','base-parts','snake','research-back','gold-assistants']:[key+'-v1']
    const requests=slots.map(slot=>store.get(slot))
    let images
    requests.at(-1).onsuccess=()=>{
      const [old,partial,snake,back,gold]=requests.map(r=>r.result)
      images={...partial,...old,...gold}
      if(snake)images.snake=snake
      if(back)images.researchBack=back
      if(!changes)return
      if(key==='me')for(const id in images)if(id.startsWith('me-encounter-1-'))delete images[id]
      Object.assign(images,changes)
      if(key!=='base'){store.put(images,key+'-v1');return}
      const pick=ids=>Object.fromEntries(ids.filter(id=>images[id]).map(id=>[id,images[id]]))
      if(core.some(id=>changes[id])){
        const complete=core.every(id=>images[id])
        store.put(pick(core),complete?'bird-v2':'base-parts')
        if(complete)store.delete('base-parts')
      }
      if(changes.snake)store.put(images.snake,'snake')
      if(changes.researchBack)store.put(images.researchBack,'research-back')
      if(golds.some(id=>changes[id]))store.put(pick(golds),'gold-assistants')
    }
    tx.oncomplete=()=>resolve(images)
    tx.onabort=()=>reject(tx.error)
  })
}
async function update(key,images){
  const urls=loaded[key]
  for(const [id,blob] of Object.entries(images)){
    if(!Object.hasOwn(sets[key].parts,id))continue
    const face=id.startsWith('el-board-')?await boardFace(sets[key].parts[id],blob):blob
    if(urls[id])URL.revokeObjectURL(urls[id])
    urls[id]=URL.createObjectURL(face)
  }
  if(key!=='base')Object.assign(art,urls)
  if(key==='base'){
    const complete=core.every(id=>urls[id])
    for(const id in urls)if(complete||!Object.hasOwn(sizes,id))art[id]=urls[id]
  }
}

export function reverse(id){
  if(id.startsWith('tp-'))return sets.tp.parts[id]?.reverse
  if(id.startsWith('me-widget-')&&id!=='me-widget-back')return 'me-widget-back'
  if(id.startsWith('me-'))return sets.me.parts[id]?.reverse
  if(/^(el-)?(gold-)?assistant\d+$/.test(id))
    return id.includes('gold-')?id.replace('gold-',''):id.replace('assistant','gold-assistant')
  if(id.startsWith('el-aid-')||id.startsWith('el-reference-'))return id.slice(0,-1)+(id.endsWith('1')?2:1)
  if(/^el-(day|night)-/.test(id))return id.includes('-day-')?id.replace('-day-','-night-'):id.replace('-night-','-day-')
  if(id==='el-starter-23')return 'el-delivery-back'
  if(id==='el-delivery-back')return 'el-starter-23'
}
export function reference(id){preview(id.startsWith('me-')?'me':'el',id)}
function preview(key,id){
  const dialog=$('#artPreview'),urls=loaded[key],parts=sets[key].parts
  const origin=id,back=reverse(id)
  function show(id){
    const part=parts[id],other=id===origin?back:origin
    const picture=$('#artImage'),available=!!urls[id]
    $('#artTitle').textContent=available?part.label:parts[origin].cover
    picture.parentElement.hidden=!available
    $('#artZoom').hidden=!available
    if(available)picture.src=urls[id]
    else picture.removeAttribute('src')
    picture.classList.toggle('uprightFall',id==='me-cataract')
    picture.alt=available?part.label:''
    picture.classList.remove('enlarged')
    $('#artZoom').textContent='Enlarge'
    $('#artZoom').onclick=()=>{
      const zoom=picture.classList.toggle('enlarged')
      $('#artZoom').textContent=zoom?'Fit':'Enlarge'
      if(!zoom)picture.parentElement.scrollTo(0,0)
    }
    $('#artFlip').hidden=!urls[other]
    $('#artFlip').onclick=()=>show(other)
    $('#artFlip').textContent=urls[other]?(parts[other].cover?'Reveal card':'View '+parts[other].label):''
    picture.parentElement.scrollTo(0,0)
  }
  // Require a reveal even when the chapter back has yet to be imported.
  show(parts[id].cover?back:id)
  dialog.showModal()
  dialog.scrollTop=0
}
function gallery(key){
  const parts=Object.values(sets[key].parts).filter(p=>loaded[key][p.id])
  const filter=$('#artGroup'),list=$('#artTiles')
  $('#galleryTitle').textContent=sets[key].name
  const groups=[...new Set(parts.map(p=>p.group))]
  if(groups.includes('Role tokens'))groups.unshift(...groups.splice(groups.indexOf('Role tokens'),1))
  filter.replaceChildren(...groups.map(group=>new Option(group+' · '+parts.filter(p=>p.group===group).length,group)))
  filter.onchange=()=>{
    $('#groupName').textContent=filter.selectedOptions[0].textContent
    list.replaceChildren()
    const rows=parts.filter(p=>p.group===filter.value)
    const covered=rows.some(p=>p.cover)
    list.classList.toggle('encounters',covered)
    if(key==='tp'&&filter.value==='Idols and bonuses'){
      const note=el('p','sub','Five other idols use familiar faces from the base game, one each of coin, compass, tablet, exile and upgrade.')
      note.style.gridColumn='1/-1'
      list.append(note)
    }
    if(covered)list.append(el('p','sub','Select a card to inspect it. Encounter faces may reveal campaign details.'))
    for(const p of rows){
      const b=button('',()=>preview(key,p.id),'artTile')
      const img=new Image()
      img.classList.toggle('uprightFall',p.id==='me-cataract')
      img.loading='lazy'
      const url=loaded[key][p.cover?p.reverse:p.id]
      if(url){img.src=url;img.alt='';b.append(img)}
      b.append(el('span','',p.cover||p.label))
      list.append(b)
    }
    $('#artGallery').scrollTop=0
  }
  filter.onchange()
  $('#artGallery').showModal()
}
export function initArt(key,render){
  const db=connect(key),inputs=[],controls={}
  let busy=true
  function lock(value){
    busy=value
    for(const input of inputs)input.disabled=value
    for(const ctl of Object.values(controls)){
      ctl.browse.disabled=value||!Object.keys(loaded[ctl.key]).length
      for(const b of ctl.list.querySelectorAll('button'))b.disabled=value
    }
  }
  function report(k){
    const {count,meter,list,browse,choose}=controls[k],urls=loaded[k],set=sets[k]
    const total=Object.keys(set.parts).length,have=Object.keys(urls).length
    const groups=missingSheets(k,urls)
    count.textContent=(total===have?'Complete · ':have?'Partial · ':'')+have+' / '+total+' images'
    const templesOnly=k==='solo'&&groups.length&&groups.every(a=>a.ids.every(id=>['solo-owl','solo-spider'].includes(id)))
    if(templesOnly)count.textContent='Base and mini-expansions complete · '+have+' / '+total
    count.classList.toggle('installed',total===have||templesOnly)
    meter.max=total
    meter.value=have
    browse.hidden=!have
    choose.textContent=have===total?'Update files':have?'Add files':'Import pack'
    list.replaceChildren()
    if(!groups.length)list.open=false
    list.hidden=!groups.length
    if(!groups.length)return
    list.append(el('summary','',templesOnly?'Optional temple artwork':have?'Missing artwork · '+(total-have)+' images':'Which files do I need?'))
    list.append(el('p','sub',k==='solo'?'Choose rival.zip. For the two extra temple actions, include the original Twisted Paths.zip.':k==='ss'?'Choose Surprise Shipment.zip.':k==='pr'?'Choose promo cards.zip.':k==='tp'?'Use Arnak-Artwork-Twisted-Paths-v1.zip or the original Twisted Paths.zip. The original ZIP also supplies the solo temple tiles.':k==='me'?'Choose Arnak-Artwork-Missing-Expedition-v2.zip or select all five source ZIPs together. To repair v1, add encounters6.png or source ZIP 04 of 05.':k==='base'?'Choose Arnak-Artwork-Base-v3.zip, or add the missing originals below.':'Choose Arnak-Artwork-Expedition-Leaders-v1.zip, or add the missing originals below. The extra idols come from the original base sheet.'))
    for(const group of groups){
      const row=el('div','missingRow')
      const text=el('div')
      const name=group.name
      const title=name.startsWith('https')?'…'+name.slice(-17):name.replace(/\.webp$/i,' (JPG or WebP)')
      const labels=group.ids.map(id=>set.parts[id].cover||set.parts[id].label)
      text.append(el('strong','',title),el('span','sub',labels.length<=3?labels.join(', '):labels.length+' images · '+labels[0]+' … '+labels.at(-1)))
      const add=button('Add',()=>{
        const input=document.createElement('input')
        input.type='file'
        input.accept='image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp'
        input.onchange=()=>{
          const file=input.files[0]
          if(file)importFiles(k,[new File([file],name,{type:file.type})])
        }
        input.click()
      })
      add.setAttribute('aria-label','Add '+title)
      row.append(text,add)
      list.append(row)
    }
  }
  async function importFiles(k,files){
    if(!files.length||busy)return
    lock(true)
    const {status,list}=controls[k]
    status.textContent='Checking files…'
    status.classList.remove('problem')
    try{
      const data=await readArtwork(k,files,(name,n)=>{
        status.textContent='Checking '+(name.startsWith('https')?'sheet …'+name.slice(-12):name)+' · '+n+' images prepared'
      })
      status.textContent='Saving on this device…'
      const images=await storage(await db,k,data)
      await update(k,images)
      report(k)
      if(['base','tp'].includes(k)&&files.some(f=>/\.zip$/i.test(f.name))){
        const extra=await readArtwork('solo',files).catch(()=>null)
        if(extra){
          await update('solo',await storage(await db,'solo',extra))
          report('solo')
        }
      }
      const n=Object.keys(data).length
      status.textContent='Saved '+n+(n===1?' image':' images')+' on this device.'+(list.hidden?'':k==='solo'&&Object.keys(images).length>=27&&missingSheets(k,images).every(a=>a.ids.every(id=>['solo-owl','solo-spider'].includes(id)))?' The extra temple tiles are optional.':' Open the missing artwork list to finish.')
      render()
    }catch(error){
      status.classList.add('problem')
      status.textContent=(error.name==='QuotaExceededError'?'Free some device storage and try again.':error.message)+' Existing artwork unchanged.'
    }finally{lock(false)}
  }
  for(const [k,set] of Object.entries(sets)){
    const card=el('section','artSet'),title=el('div','artHeading')
    card.dataset.pack=k
    const count=el('span','sub','Checking storage…'),meter=el('progress')
    meter.setAttribute('aria-label',set.name+' artwork')
    title.append(el('h3','',set.name),count)
    const row=el('div','artActions'),input=el('input')
    input.hidden=true
    input.id={base:'basePack',el:'leaderPack',me:'missingPack',tp:'twistedPack',ss:'shipmentPack',pr:'promoPack',solo:'soloPack'}[k]
    input.type='file'
    input.multiple=true
    input.accept='.zip,.json,.png,.jpg,.jpeg,.webp,application/zip,application/json,image/jpeg,image/png,image/webp'
    input.onchange=()=>{
      const files=[...input.files]
      input.value=''
      importFiles(k,files)
    }
    const choose=button('Import pack',()=>input.click(),'gold'),browse=button('Browse',()=>gallery(k))
    const status=el('p','artStatus'),list=el('details','artMissing')
    status.setAttribute('role','status')
    status.id={base:'status',el:'leaderStatus',me:'missingStatus',tp:'twistedStatus',ss:'shipmentStatus',pr:'promoStatus',solo:'soloStatus'}[k]
    choose.setAttribute('aria-label','Import '+set.name+' artwork')
    browse.setAttribute('aria-label','Browse '+set.name+' artwork')
    row.append(choose,browse,input)
    inputs.push(input,choose)
    card.append(title,meter)
    if(k==='me')card.append(el('p','sub','Enable the shared components and encounter sites separately in New setup. All eight full leaders work with any supply. Select Waterfall Temple or Tree Temple on either island.'))
    if(k==='tp')card.append(el('p','sub','Preview Spider Temple and Owl Temple in New setup.'))
    if(k==='ss'||k==='pr')card.append(el('p','sub',k==='ss'?'Import Surprise Shipment.zip for 50 cards and three sites.':'Import promo cards.zip for Rat, Saxophone, Alicorn and Soothsayer’s Runes.'))
    if(k==='solo')card.append(el('p','sub','Select rival.zip for all 27 base and mini-expansion images. You can include Twisted Paths.zip for both temple actions. Play also works without these scans.'))
    card.append(row,status,list)
    $('#artSets').append(card)
    controls[k]={key:k,count,meter,status,list,browse,choose}
  }
  lock(true)
  db.then(connection=>Promise.all(Object.keys(sets).map(async k=>{
    const images=await storage(connection,k)
    await update(k,images)
    report(k)
  }))).then(()=>{lock(false);render()}).catch(()=>{
    for(const {count} of Object.values(controls))count.textContent='Storage unavailable. Allow site data and reopen.'
  })
}
