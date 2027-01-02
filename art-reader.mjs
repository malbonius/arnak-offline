import {sizes} from './sizes.mjs'
import {sets} from './art-index.mjs'
import {zipEntries} from './art-zip.mjs'
import {snakeScan} from './snake-art.mjs'
import {researchScan} from './scan.mjs'

const stem=name=>name.toLowerCase().replace(/\.(webp|jpe?g|png)$/,'')
const fail=msg=>{throw Error(msg)}
async function imageBlob(blob){
  const a=new Uint8Array(await blob.slice(0,12).arrayBuffer())
  const mime=a[0]===255&&a[1]===216&&a[2]===255?'jpeg':
    a[0]===137&&a[1]===80&&a[2]===78&&a[3]===71?'png':
    String.fromCharCode(...a.slice(0,4),...a.slice(8))==='RIFFWEBP'?'webp':null
  if(!mime)fail('Expected JPEG, PNG or WebP.')
  return blob.slice(0,blob.size,'image/'+mime)
}
async function renderPart(bitmap,part){
  const [w,h]=part.output,canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d')
  ctx.imageSmoothingQuality='high'
  if(/^(el|me)-role-/.test(part.id)){
    ctx.beginPath();ctx.arc(w/2,h/2,w/2,0,Math.PI*2);ctx.clip()
  }
  ctx.drawImage(bitmap,...(part.rect||[0,0,bitmap.width,bitmap.height]),0,0,w,h)
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,part.id.startsWith('el-board-')?'image/png':'image/webp',.92))
  canvas.width=canvas.height=0
  if(!blob)fail('Unable to prepare image. Try the pre-split pack.')
  return blob
}
async function checkImage(blob,dim,fn){
  const bitmap=await createImageBitmap(blob)
  try{
    if(bitmap.width!==dim[0]||bitmap.height!==dim[1])fail('Expected '+dim.join(' × ')+' pixels.')
    return await fn(bitmap)
  }finally{bitmap.close()}
}
// The original private pack and old IndexedDB records have 290 transparent
// columns after five of the boards. Keep the last partially painted column.
export async function boardFace(part,blob){
  const bitmap=await createImageBitmap(blob)
  try{
    if(bitmap.height!==328||![part.output[0],1270].includes(bitmap.width))fail('Unexpected leader board size.')
    return bitmap.width===part.output[0]?blob:await renderPart(bitmap,part)
  }finally{bitmap.close()}
}
export async function readArtwork(key,files,onProgress=()=>{}){
  const set=sets[key],out={},sources=new Map(),parts=new Map()
  for(const src of Object.values(set.sources)){
    sources.set(stem(src.name),src)
    if(src.alias)sources.set(stem(src.alias),src)
  }
  for(const part of Object.values(set.parts))parts.set(part.id.toLowerCase(),part)
  const put=(id,blob)=>{
    if(out[id])fail('Duplicate '+set.parts[id].label+'. Select one copy.')
    out[id]=blob
  }
  async function single(part,data){
    if(part.id==='researchBack')return put(part.id,await researchScan(data))
    const blob=await imageBlob(data)
    if(part.id.startsWith('el-board-'))return put(part.id,await boardFace(part,blob))
    await checkImage(blob,part.output,()=>put(part.id,blob))
  }
  async function source(src,data){
    if(src.ids[0]==='researchBack')return put('researchBack',await researchScan(data))
    if(src.ids[0]==='snake')data=await snakeScan(data)
    const blob=await imageBlob(data)
    if(src.ids[0].startsWith('el-board-'))return single(set.parts[src.ids[0]],blob)
    await checkImage(blob,src.dim,async bitmap=>{
      for(const id of src.ids){
        const p=set.parts[id]
        const unchanged=!p.rect&&p.output[0]===bitmap.width&&p.output[1]===bitmap.height
        put(id,unchanged&&key!=='me'&&key!=='tp'?blob:await renderPart(bitmap,p))
      }
    })
  }
  async function json(data){
    const pack=JSON.parse(await data.text())
    const formats={base:['arnak-bird-v2','arnak-base-v3'],el:['arnak-leaders-v1'],me:['arnak-missing-expedition-v1'],tp:['arnak-twisted-paths-v1'],ss:['arnak-shipment-v1'],pr:['arnak-promos-v1']}
    if(!formats[key].includes(pack.pack)||!Array.isArray(pack.images))return
    if(pack.pack==='arnak-bird-v2'&&pack.images.length===Object.keys(sizes).length){
      for(const [id,blob] of Object.entries(await decode(pack)))put(id,blob)
      return
    }
    if(pack.images.length>500)fail('Too many images.')
    for(const entry of pack.images){
      const part=parts.get(String(entry.id).toLowerCase())
      if(!part)continue
      const bytes=Uint8Array.from(atob(entry.data),c=>c.charCodeAt(0))
      await single(part,new Blob([bytes]))
    }
  }
  let total=0
  for(const file of files){
    const zip=/\.zip$/i.test(file.name)
    const list=zip?await zipEntries(file):[{name:file.name,size:file.size,get:()=>file}]
    for(const entry of list){
      const {name}=entry,s=stem(name),src=sources.get(s),part=parts.get(s)
      if(key==='solo'&&src?.ids.every(id=>out[id]))continue
      const isJson=/\.json$/i.test(name)
      if(!isJson&&(!/\.(webp|jpe?g|png)$/i.test(name)||(!src&&!part)))continue
      total+=entry.size
      if(entry.size>50000000||total>(key==='me'?380000000:210000000))fail('Choose one artwork set at a time.')
      const label=src?.name||part?.label||name
      onProgress(label,Object.keys(out).length)
      try{
        const blob=await entry.get()
        if(isJson)await json(blob)
        else if(part&&(!src||name.toLowerCase()===part.id.toLowerCase()+'.webp'))await single(part,blob)
        else await source(src,blob)
      }catch(err){
        throw Error(label+' · '+err.message)
      }
    }
  }
  if(!Object.keys(out).length)fail('No matching files for '+set.name+'. Check the pack or the filenames below.')
  return out
}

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
