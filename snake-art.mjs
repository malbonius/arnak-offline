// Read only the original board scan. ZIP data and images never leave this browser.
const size=2249785
const digest='531c6d1efec467904455549295f8367418644477bb96323dad5c0887ae841ebb'
function check(ok){if(!ok)throw new Error('Unrecognised Snake Temple scan')}
const read=async(blob,start,length)=>new DataView(await blob.slice(start,start+length).arrayBuffer())
async function zipBoard(file){
 const tail=await read(file,Math.max(0,file.size-65557),65557)
 let pos=tail.byteLength-22
 while(pos>=0&&tail.getUint32(pos,true)!==0x06054b50)pos--
 check(pos>=0)
 const length=tail.getUint32(pos+12,true),offset=tail.getUint32(pos+16,true)
 check(length<2000000&&offset+length<=file.size)
 const dir=await read(file,offset,length)
 for(let i=0;i<length;){
   check(dir.getUint32(i,true)===0x02014b50)
   const nameLength=dir.getUint16(i+28,true)
   const name=new TextDecoder().decode(new Uint8Array(dir.buffer,i+46,nameLength))
   if(/(^|\/)snake temple\.jpg$/i.test(name)){
     const local=dir.getUint32(i+42,true),compressed=dir.getUint32(i+20,true),method=dir.getUint16(i+10,true)
     check(dir.getUint32(i+24,true)===size&&compressed<=size+8192)
     const head=await read(file,local,30)
     check(head.getUint32(0,true)===0x04034b50)
     const start=local+30+head.getUint16(26,true)+head.getUint16(28,true)
     const data=file.slice(start,start+compressed)
     if(method===0)return data.arrayBuffer()
     check(method===8)
     const stream=data.stream().pipeThrough(new DecompressionStream('deflate-raw'))
     const reader=stream.getReader(),out=new Uint8Array(size)
     let n=0
     try{
       while(true){
         const {done,value}=await reader.read()
         if(done)break
         check(n+value.length<=size)
         out.set(value,n)
         n+=value.length
       }
     }finally{await reader.cancel()}
     check(n===size)
     return out.buffer
   }
   i+=46+nameLength+dir.getUint16(i+30,true)+dir.getUint16(i+32,true)
 }
 throw new Error('Missing board')
}
export async function snakeScan(file){
 const data=file.size===size?await file.arrayBuffer():await zipBoard(file)
 const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',data))
 check(Array.from(hash,b=>b.toString(16).padStart(2,'0')).join('')===digest)
 return new Blob([data],{type:'image/jpeg'})
}
