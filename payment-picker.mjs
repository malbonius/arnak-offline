// Keep the original engine choice for dispatch. A pick is only a filter.
// Show the second pilot only after the first has been selected.
export function paymentStep(rows,chosen=[]){
  const next=new Set(),ready=[]
  for(const row of rows){
    const ids=row.pay.discard?[...row.pay.ids,row.pay.discard]:row.pay.ids
    if(!chosen.every(id=>ids.includes(id)))continue
    const left=ids.filter(id=>!chosen.includes(id))
    if(!left.length)ready.push(row)
    for(const id of left){
      if(id==='pilot1'&&left.includes('pilot0'))continue
      next.add(id)
    }
  }
  return {next:[...next],ready}
}
