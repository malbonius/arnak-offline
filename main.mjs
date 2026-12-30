import {deal} from './engine/deal.mjs'
const $=s=>document.querySelector(s), colours=['Blue','Red','Green','Yellow']
const count=$('#count'),seed=$('#seed'),key=location.pathname.replace(/index\.html$/,'')+'arnak-opening'
let art={}, state={n:2,s:42,i:0}
try{
 const saved=JSON.parse(localStorage.getItem(key))
 deal(saved.n,saved.s)
 if(Number.isInteger(saved.i)&&saved.i>=0&&saved.i<saved.n)state=saved
}catch{}
count.value=state.n
seed.value=state.s
function render(){
 const {n,s,i}=state, seats=deal(n,s)
 try{localStorage.setItem(key,JSON.stringify(state))}catch{$('#info').textContent='Storage unavailable'}
 $('nav').replaceChildren(...seats.map((_,j)=>{
  const b=document.createElement('button')
  b.textContent=colours[j]
  b.setAttribute('aria-pressed',j===i)
  b.onclick=()=>{state.i=j;render();$('nav').children[j].focus()}
  return b
 }))
 $('h2').textContent=colours[i]+' · Opening hand'
 $('#info').textContent='Seed '+s+' · 5 in hand · 1 in deck'
 $('section').replaceChildren(...seats[i].hand.map(card=>{
  const index=Number(card.id.split('-')[1])
  const id=index>=4?'fear':colours[i].toLowerCase()+index
  const label=['Funding','Funding','Exploration','Exploration','Fear','Fear'][index]+' · '+(index>=4?'Boot':index%2?'Ship':'Car')
  const b=document.createElement('button')
  b.setAttribute('aria-label',label)
  if(art[id]){
   const img=new Image()
   img.alt=label
   img.src=art[id]
   b.append(img)
  }else b.textContent=label
  b.onclick=()=>{
   $('article').replaceChildren(b.firstChild.cloneNode(true))
   $('dialog').showModal()
  }
  return b
 }))
}
render()
$('dialog button').onclick=()=>$('dialog').close()
$('form').onsubmit=e=>{e.preventDefault();state={n:+count.value,s:+seed.value,i:0};render()}
$('#random').onclick=()=>{seed.value=crypto.getRandomValues(new Uint32Array(1))[0];$('form').requestSubmit()}
if('serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>$('#network').textContent='Offline ready').catch(()=>$('#network').textContent='Offline setup failed')
}else $('#network').textContent='Offline access unavailable'
const status=$('#status'),input=$('input[type=file]')
const db=new Promise((resolve,reject)=>{
 const r=indexedDB.open(key+'-art',1)
 r.onupgradeneeded=()=>r.result.createObjectStore('packs')
 r.onsuccess=()=>resolve(r.result)
 r.onerror=()=>reject(r.error)
})
async function storage(value){
 const connection=await db
 return new Promise((resolve,reject)=>{
  const tx=connection.transaction('packs',value?'readwrite':'readonly')
  const store=tx.objectStore('packs')
  const r=value?store.put(value,'opening'):store.get('opening')
  tx.oncomplete=()=>resolve(r.result)
  tx.onabort=()=>reject(tx.error)
 })
}
function show(images){
 Object.values(art).forEach(url=>URL.revokeObjectURL(url))
 art=Object.fromEntries(Object.entries(images).map(([id,b])=>[id,URL.createObjectURL(b)]))
 render()
 status.textContent='Opening artwork · 17 faces stored on this device'
 $('details').open=false
}
input.disabled=true
try{
 const saved=await storage()
 if(saved)show(saved)
 else{status.textContent='Import the artwork to see your cards.';$('details').open=true}
}catch{status.textContent='Device storage unavailable. Check your browser settings.'}
input.disabled=false
input.onchange=async()=>{
 const file=input.files[0]
 if(!file)return
 input.disabled=true
 try{
  if(file.size>8000000)throw Error()
  const p=JSON.parse(await file.text())
  const ids=new Set(['fear',...colours.flatMap(c=>[0,1,2,3].map(i=>c.toLowerCase()+i))])
  if(p.format!==1||p.pack!=='arnak-opening-v1'||!Array.isArray(p.images)||p.images.length!==ids.size)throw Error()
  const images={}
  for(const {id,width,height,mime,data} of p.images){
   if(!ids.delete(id)||width!==628||height!==876||mime!=='image/jpeg'||typeof data!=='string')throw Error()
   const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
   if(bytes[0]!==255||bytes[1]!==216)throw Error()
   const blob=new Blob([bytes],{type:mime})
   const bitmap=await createImageBitmap(blob)
   const ok=bitmap.width===width&&bitmap.height===height
   bitmap.close()
   if(!ok)throw Error()
   images[id]=blob
  }
  await storage(images)
  show(images)
 }catch{status.textContent='Import failed. Check the v1 artwork file and available storage. Existing artwork unchanged.'}
 finally{input.value='';input.disabled=false}
}
