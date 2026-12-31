// Read named entries only. Never unpack paths to the filesystem.
const read=async(blob,start,length)=>new DataView(await blob.slice(start,start+length).arrayBuffer())
function check(ok){if(!ok)throw Error('Damaged or unsupported ZIP. Choose a standard ZIP without a password.')}
const table=Uint32Array.from({length:256},(_,i)=>{
  let n=i
  for(let j=0;j<8;j++)n=n&1?0xedb88320^(n>>>1):n>>>1
  return n
})
function crc32(bytes){
  let n=-1
  for(const b of bytes)n=table[(n^b)&255]^(n>>>8)
  return (n^-1)>>>0
}
async function member(file,d,i,offset){
  const at=d.getUint32(i+42,true),size=d.getUint32(i+24,true),compressed=d.getUint32(i+20,true),method=d.getUint16(i+10,true)
  check(size>0&&size<=50000000&&compressed<=51000000&&!(d.getUint16(i+8,true)&1))
  const h=await read(file,at,30)
  check(h.byteLength===30&&h.getUint32(0,true)===0x04034b50&&h.getUint16(8,true)===method)
  const start=at+30+h.getUint16(26,true)+h.getUint16(28,true)
  check(start+compressed<=offset&&(method===0||method===8))
  const input=file.slice(start,start+compressed)
  let data
  if(method===0){
    check(compressed===size)
    data=new Uint8Array(await input.arrayBuffer())
  }else{
    const reader=input.stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader()
    data=new Uint8Array(size)
    let n=0
    try{
      while(true){
        const {done,value}=await reader.read()
        if(done)break
        check(n+value.length<=size)
        data.set(value,n)
        n+=value.length
      }
    }finally{await reader.cancel()}
    check(n===size)
  }
  check(crc32(data)===d.getUint32(i+16,true))
  return new Blob([data])
}
export async function zipEntries(file){
  check(file.size<=256000000)
  const tail=await read(file,Math.max(0,file.size-65557),65557)
  let pos=tail.byteLength-22
  while(pos>=0&&tail.getUint32(pos,true)!==0x06054b50)pos--
  check(pos>=0)
  const length=tail.getUint32(pos+12,true),offset=tail.getUint32(pos+16,true)
  check(length<=2000000&&offset+length<=file.size&&tail.getUint16(pos+10,true)<=3000)
  const d=await read(file,offset,length),entries=[]
  for(let i=0;i<length;){
    check(i+46<=length&&d.getUint32(i,true)===0x02014b50)
    const n=d.getUint16(i+28,true),end=i+46+n+d.getUint16(i+30,true)+d.getUint16(i+32,true)
    check(end<=length&&entries.length<3000)
    const path=new TextDecoder().decode(new Uint8Array(d.buffer,i+46,n)).replaceAll('\\','/')
    const name=path.split('/').pop(),at=i
    if(name&&!name.startsWith('.')&&!path.split('/').includes('__MACOSX'))
      entries.push({name,size:d.getUint32(i+24,true),get:()=>member(file,d,at,offset)})
    i=end
  }
  return entries
}
