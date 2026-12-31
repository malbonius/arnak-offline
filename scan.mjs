// Some file pickers omit the MIME type. Keep the original bytes and use
// the image signature to set the type before decoding or storing a scan.
export async function scanBlob(file,maxBytes){
  if(!file.size||file.size>maxBytes)throw Error('Incorrect scan size')
  const h=new Uint8Array(await file.slice(0,12).arrayBuffer())
  const jpeg=h[0]===0xff&&h[1]===0xd8&&h[2]===0xff
  const webp=String.fromCharCode(...h.slice(0,4))==='RIFF'&&String.fromCharCode(...h.slice(8,12))==='WEBP'
  if(!jpeg&&!webp)throw Error('Expected JPEG or WebP')
  return file.slice(0,file.size,jpeg?'image/jpeg':'image/webp')
}

export async function researchScan(file,decode=blob=>createImageBitmap(blob)){
  const blob=await scanBlob(file,4000000)
  const bitmap=await decode(blob)
  try{
    if(bitmap.width!==bitmap.height||bitmap.width<64||bitmap.width>2048)
      throw Error('Expected a square research token back')
    return blob
  }finally{bitmap.close()}
}
