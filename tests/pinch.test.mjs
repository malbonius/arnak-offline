import test from 'node:test'
import assert from 'node:assert/strict'
import {enablePinch} from '../pinch.mjs'

test('Two fingers scale the scan around their midpoint. One finger and list views retain native scrolling',()=>{
 const old=globalThis.getComputedStyle
 globalThis.getComputedStyle=()=>({maxHeight:'400px'})
 try{
   const events={},scales=[]
   const surface={clientWidth:320,scrollTop:0,scrollLeft:0,contains:t=>t===scene,
    querySelector:()=>scene,addEventListener:(type,fn)=>events[type]=fn}
   const scene={isConnected:true,style:{width:'100%'},getBoundingClientRect(){
     const width=320*parseFloat(scene.style.width)/100
     return {left:-surface.scrollLeft,top:100-surface.scrollTop,width,height:2*width}
   }}
   enablePinch(surface,f=>scales.push(f))
   function send(type,...xs){
     let blocked=false
     events[type]({cancelable:true,preventDefault(){blocked=true},touches:xs.map(clientX=>({clientX,clientY:240,target:scene}))})
     return blocked
   }
   assert.equal(send('touchstart',50),false)
   assert.equal(send('touchmove',60),false)
   assert.equal(send('touchstart',80,160),true)
   assert.equal(send('touchmove',40,200),true)
   assert.equal(surface.scrollLeft,120)
   assert.equal(surface.scrollTop,140)
   send('touchmove',100,140)
   assert.deepEqual(scales,[2,0.625])
   send('touchend')
   surface.querySelector=()=>null
   assert.equal(send('touchstart',100,130),false)
   assert.equal(send('touchmove',80,160),false)
 }finally{
   if(old===undefined)delete globalThis.getComputedStyle
   else globalThis.getComputedStyle=old
 }
})
