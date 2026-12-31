import {test} from 'node:test'
import assert from 'node:assert/strict'
import {scanBlob,researchScan} from '../scan.mjs'

const jpeg=new Blob([Uint8Array.of(255,216,255,224)],{type:'application/octet-stream'})
const webp=new Blob(['RIFF1234WEBP'],{type:'image/jpeg'})
test('Scan detection uses file contents and preserves JPEG and WebP bytes',async()=>{
  for(const [input,type] of [[jpeg,'image/jpeg'],[webp,'image/webp']]){
    const result=await scanBlob(input,4000000)
    assert.equal(result.type,type)
    assert.deepEqual(await result.arrayBuffer(),await input.arrayBuffer())
  }
  await assert.rejects(scanBlob(new Blob(['invalid'],{type:'image/jpeg'}),4000000))
  await assert.rejects(scanBlob(jpeg,3))
})

test('Research backs can vary in resolution and release the decoded bitmap on rejection',async()=>{
  for(const [width,height,valid] of [[242,242,true],[512,512,true],[1605,1506,false],[16,16,false],[3000,3000,false]]){
    let closed=false
    const result=researchScan(jpeg,()=>({width,height,close(){closed=true}}))
    if(valid)assert.equal((await result).type,'image/jpeg')
    else await assert.rejects(result)
    assert.ok(closed)
  }
  await assert.rejects(researchScan(jpeg,()=>{throw Error('Image did not decode')}))
})
