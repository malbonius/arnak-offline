import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {zipEntries} from '../art-zip.mjs'

const html=readFileSync(new URL('../tools/split-artwork.html',import.meta.url),'utf8')
const source=html.match(/<script>([\s\S]*?)<\/script>/)[1]
const split=runInNewContext(source+'\nsplitZip',{TextDecoder,Blob,DataView,Uint8Array})
// Two deflated files, with data descriptors, long directory names and a ZIP comment.
const sample=Buffer.from('UEsDBBQACAAIAK6Zn10AAAAAAAAAAAAAAAARAAAAZm9sZGVyMC9pbWFnZS50eHQLSS0uUTAAAFBLBwiPyCDuCAAAAAYAAABQSwMEFAAIAAgArpmfXQAAAAAAAAAAAAAAABEAAABmb2xkZXIxL2ltYWdlLnR4dAtJLS5RMAQAUEsHCBn4J5kIAAAABgAAAFBLAQIUAxQACAAIAK6Zn12PyCDuCAAAAAYAAAARAAAAAAAAAAAAAACAAQAAAABmb2xkZXIwL2ltYWdlLnR4dFBLAQIUAxQACAAIAK6Zn10Z+CeZCAAAAAYAAAARAAAAAAAAAAAAAACAAUcAAABmb2xkZXIxL2ltYWdlLnR4dFBLBQYAAAAAAgACAH4AAACOAAAADABBcnR3b3JrIHRlc3Q=','base64')
const input=new Blob([sample])
test('Every part is readable separately, respects its target and preserves paths and contents',async()=>{
 const parts=await split(input,180)
 assert.equal(parts.length,2)
 for(const [i,p] of parts.entries()){
   assert.ok(p.zip.size<=180)
   assert.equal(p.first,'folder'+i+'/image.txt')
   const [entry]=await zipEntries(p.zip)
   assert.equal(entry.name,'image.txt')
   assert.equal(await (await entry.get()).text(),'Test '+i)
 }
 const [both]=await split(input,1000)
 assert.equal(both.count,2)
 assert.equal((await zipEntries(both.zip)).length,2)
})
test('Keep a large file whole, and reject truncated, encrypted and unsafe inputs',async()=>{
 const parts=await split(input,20)
 assert.equal(parts.length,2)
 assert.ok(parts.every(p=>p.zip.size>20&&p.count===1))
 await assert.rejects(split(input.slice(0,input.size-1),200))
 for(const kind of ['password','path','mismatch']){
   const bad=Buffer.from(sample)
   const central=bad.indexOf(Buffer.from([0x50,0x4b,1,2]))
   if(kind==='password')bad[central+8]|=1
   if(kind==='path')bad.write('../',central+46)
   if(kind==='mismatch')bad[30]^=1
   await assert.rejects(split(new Blob([bad]),200))
 }
})
