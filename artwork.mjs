import {decodeGold} from './gold-art.mjs'
import {snakeScan} from './snake-art.mjs'
import {sizes} from './sizes.mjs'
export const art={}
export async function decode(pack,bitmapOf=createImageBitmap){
  const ids=new Set(Object.keys(sizes))
  if(pack.format!==2||pack.pack!=='arnak-bird-v2'||!Array.isArray(pack.images)||pack.images.length!==ids.size)throw Error('Incorrect pack')
  const images={}
  for(const {id,width,height,mime,data} of pack.images){
    if(!ids.delete(id)||width!==sizes[id][0]||height!==sizes[id][1]||mime!=='image/webp'||typeof data!=='string')throw Error('Incorrect component')
    const raw=atob(data)
    if(!raw.startsWith('RIFF')||raw.slice(8,12)!=='WEBP')throw Error('Incorrect image type')
    const bytes=new Uint8Array(raw.length)
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
    const blob=new Blob([bytes],{type:mime})
    const bitmap=await bitmapOf(blob)
    const ok=bitmap.width===width&&bitmap.height===height
    bitmap.close()
    if(!ok)throw Error('Incorrect dimensions')
    images[id]=blob
  }
  return images
}
export function initArt(key,render){
  const input=document.querySelector('#basePack'),status=document.querySelector('#status')
  const board=document.querySelector('#snakeScan'),note=document.querySelector('#snakeStatus')
  const db=new Promise((resolve,reject)=>{
    const r=indexedDB.open(key+'-art',1)
    r.onupgradeneeded=()=>r.result.createObjectStore('packs')
    r.onsuccess=()=>resolve(r.result)
    r.onerror=()=>reject(r.error)
  })
  async function storage(value,slot='bird-v2'){
    const connection=await db
    return new Promise((resolve,reject)=>{
      const tx=connection.transaction('packs',value?'readwrite':'readonly')
      const store=tx.objectStore('packs')
      const r=value?store.put(value,slot):store.get(slot)
      if(value&&slot==='bird-v2')store.delete('opening')
      tx.oncomplete=()=>resolve(r.result)
      tx.onabort=()=>reject(tx.error)
    })
  }
  const gold=document.querySelector('#goldSheet'),goldStatus=document.querySelector('#goldStatus')
  function showGold(images){
    for(const [id,blob] of Object.entries(images)){
      if(art[id])URL.revokeObjectURL(art[id])
      art[id]=URL.createObjectURL(blob)
    }
    goldStatus.textContent='12 gold assistant faces stored on this device.'
    render()
  }
  gold.disabled=true
  storage(null,'gold-assistants').then(saved=>{
    if(saved)showGold(saved)
  }).catch(()=>goldStatus.textContent='Storage unavailable.').finally(()=>gold.disabled=false)
  gold.onchange=async()=>{
    const file=gold.files[0]
    if(!file)return
    gold.disabled=true
    goldStatus.textContent='Checking and separating the tiles…'
    try{
      const faces=await decodeGold(file)
      await storage(faces,'gold-assistants')
      showGold(faces)
    }catch{goldStatus.textContent='Import failed. Check free space and select the original 1605 × 1506 assistantsGold.webp. Existing artwork unchanged.'}
    finally{gold.value='';gold.disabled=false}
  }
  function show(images){
    for(const id of Object.keys(images))if(art[id])URL.revokeObjectURL(art[id])
    for(const [id,blob] of Object.entries(images))art[id]=URL.createObjectURL(blob)
    status.textContent='Base v2 · '+Object.keys(images).length+' images stored on this device.'
    render()
  }
  function showSnake(blob){
    if(art.snake)URL.revokeObjectURL(art.snake)
    art.snake=URL.createObjectURL(blob)
    note.textContent='Snake Temple board stored on this device.'
    render()
  }
  const research=document.querySelector('#researchBack'),message=document.querySelector('#researchStatus')
  function showBack(blob){
    if(art.researchBack)URL.revokeObjectURL(art.researchBack)
    art.researchBack=URL.createObjectURL(blob)
    message.textContent='Research token back stored for both temples.'
    render()
  }
  research.disabled=true
  storage(null,'research-back').then(saved=>{
    if(saved)showBack(saved)
  }).catch(()=>message.textContent='Storage unavailable.').finally(()=>research.disabled=false)
  research.onchange=async()=>{
    const file=research.files[0]
    if(!file)return
    research.disabled=true
    try{
      if(file.size>1000000||await file.slice(0,4).text()!=='RIFF'||await file.slice(8,12).text()!=='WEBP')throw Error()
      const bitmap=await createImageBitmap(file)
      const valid=bitmap.width===242&&bitmap.height===242
      bitmap.close()
      if(!valid)throw Error()
      const blob=file.slice(0,file.size,'image/webp')
      await storage(blob,'research-back')
      showBack(blob)
    }catch{message.textContent='Choose the original 242 × 242 researchTokenBack.webp. Existing artwork unchanged.'}
    finally{research.value='';research.disabled=false}
  }
  board.disabled=true
  storage(null,'snake').then(saved=>{
    if(saved)showSnake(saved)
  }).catch(()=>note.textContent='Storage unavailable.').finally(()=>board.disabled=false)
  board.onchange=async()=>{
    const file=board.files[0]
    if(!file)return
    board.disabled=true
    note.textContent='Checking the Snake Temple scan…'
    try{
      const blob=await snakeScan(file)
      const image=await createImageBitmap(blob)
      const valid=image.width===2786&&image.height===3921
      image.close()
      if(!valid)throw Error()
      await storage(blob,'snake')
      showSnake(blob)
    }catch{note.textContent='Could not load the board. Select the original snake temple.jpg from base.zip. Existing artwork unchanged.'}
    finally{board.value='';board.disabled=false}
  }
  input.disabled=true
  storage().then(saved=>{
    if(saved)show(saved)
    else status.textContent='Select the base v2 file for cards, tokens and both temples’ shared pieces.'
  }).catch(()=>status.textContent='Storage unavailable. Check your browser settings.').finally(()=>input.disabled=false)
  input.onchange=async()=>{
    const file=input.files[0]
    if(!file)return
    input.disabled=true
    status.textContent='Checking the artwork…'
    try{
      if(file.size>30000000)throw Error()
      const images=await decode(JSON.parse(await file.text()))
      await storage(images)
      show(images)
    }catch{status.textContent='Import failed. Check the v2 file and available space. Existing artwork unchanged.'}
    finally{input.value='';input.disabled=false}
  }
}
