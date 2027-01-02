// Keep the original engine choice for dispatch. A pick is only a filter.
// Identical pilots are picked in sequence, including on three-icon routes.
export function paymentStep(rows,chosen=[]){
  const next=new Set(),ready=[]
  for(const row of rows){
    const ids=row.pay.discard?[...row.pay.ids,row.pay.discard]:row.pay.ids
    if(!chosen.every(id=>ids.includes(id)))continue
    const left=ids.filter(id=>!chosen.includes(id))
    if(!left.length)ready.push(row)
    for(const id of left){
      if(/^pilot[1-9]/.test(id)&&left.includes('pilot'+(Number(id.slice(5))-1)))continue
      next.add(id)
    }
  }
  return {next:[...next],ready}
}

// Pilots are interchangeable. Retain the other sources and keep the remaining
// pilots consecutive so the subset still matches a legal route.
export function unpickPayment(chosen,id){
 let pilots=0
 return chosen.filter(x=>x!==id).map(x=>x.startsWith('pilot')?'pilot'+pilots++:x)
}
