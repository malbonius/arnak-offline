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
  const input=document.querySelector('[type=file]'),status=document.querySelector('#status')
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
      const r=value?store.put(value,'bird-v2'):store.get('bird-v2')
      if(value)store.delete('opening')
      tx.oncomplete=()=>resolve(r.result)
      tx.onabort=()=>reject(tx.error)
    })
  }
  function show(images){
    Object.values(art).forEach(url=>URL.revokeObjectURL(url))
    for(const [id,blob] of Object.entries(images))art[id]=URL.createObjectURL(blob)
    status.textContent='Base v2 · '+Object.keys(art).length+' images stored on this device.'
    render()
  }
  input.disabled=true
  storage().then(saved=>{
    if(saved)show(saved)
    else status.textContent='The older opening pack cannot display the Bird Temple.'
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
