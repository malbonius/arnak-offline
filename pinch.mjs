// Anchor the same point on the scan under the two fingers, even when a
// previously centred image starts to overflow its scroll container.
export function enablePinch(surface,onScale){
  let pinch=null
  function measure(touches){
    const [a,b]=touches
    return {x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,
      distance:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
  }
  function begin(e){
    if(e.touches.length!==2){pinch=null;return}
    const scene=surface.querySelector('.scene')
    if(!scene||!Array.from(e.touches).every(t=>surface.contains(t.target)))return
    if(e.cancelable)e.preventDefault()
    const {x,y,distance}=measure(e.touches)
    if(distance<1)return
    const box=scene.getBoundingClientRect()
    const maxHeight=parseFloat(getComputedStyle(surface).maxHeight)
    const width=surface.clientWidth
    pinch={scene,distance,scale:box.width/width,x:(x-box.left)/box.width,y:(y-box.top)/box.height,
      min:Math.min(1,maxHeight*box.width/(width*box.height))}
  }
  function move(e){
    if(!pinch||e.touches.length!==2||!pinch.scene.isConnected)return
    if(e.cancelable)e.preventDefault()
    const {x,y,distance}=measure(e.touches)
    const scale=Math.min(5,Math.max(pinch.min,pinch.scale*distance/pinch.distance))
    const scene=pinch.scene
    scene.style.width=scale*100+'%'
    const box=scene.getBoundingClientRect()
    surface.scrollLeft+=box.left+box.width*pinch.x-x
    surface.scrollTop+=box.top+box.height*pinch.y-y
    onScale(scale===1?false:scale)
  }
  function end(e){
    if(pinch&&e.cancelable)e.preventDefault()
    pinch=null
  }
  for(const [event,listener] of Object.entries({touchstart:begin,touchmove:move,touchend:end,touchcancel:end}))
    surface.addEventListener(event,listener,{passive:false})
  // Safari can send its own gesture events alongside the touch events.
  for(const type of ['gesturestart','gesturechange']){
    surface.addEventListener(type,e=>{
      if(surface.querySelector('.scene')&&e.cancelable)e.preventDefault()
    },{passive:false})
  }
}
