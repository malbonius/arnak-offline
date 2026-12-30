// Source sheet in silver ID order. The three rows have slightly different
// gutters, particularly the white seam beside the captain in the bottom row.
export const goldRegions=[
 [1,1,397,498],[402,1,398,498],[804,2,398,498],[1206,2,398,498],
 [1,503,397,497],[401,503,397,497],[802,504,398,497],[1204,504,398,497],
 [2,1007,400,498],[410,1006,391,499],[804,1006,398,499],[1206,1006,397,499]
]
export async function decodeGold(file){
  if(!file.size||file.size>4000000||await file.slice(0,4).text()!=='RIFF'||await file.slice(8,12).text()!=='WEBP')
    throw Error('Expected the gold WebP sheet')
  const sheet=await createImageBitmap(file)
  try{
    if(sheet.width!==1605||sheet.height!==1506)throw Error('Incorrect sheet dimensions')
    const canvas=document.createElement('canvas')
    canvas.width=401
    canvas.height=502
    const context=canvas.getContext('2d')
    const images={}
    for(const [i,region] of goldRegions.entries()){
      context.clearRect(0,0,canvas.width,canvas.height)
      context.drawImage(sheet,...region,0,0,canvas.width,canvas.height)
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
      if(!blob)throw Error('Unable to prepare the assistant image')
      images['gold-assistant'+i]=blob
    }
    return images
  }finally{sheet.close()}
}
