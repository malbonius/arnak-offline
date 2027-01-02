// Each bit selects an independent addition to the base supply.
export const sources={items:27,artefacts:27,sites:13,guardians:7,assistants:7,idols:7,bonuses:4}
export const sets=['Expedition Leaders','Missing Expedition','Twisted Paths','Surprise Shipment','Promo cards']
export function replacements(parts){
 return {key:!!(parts.artefacts&1),miner:!!(parts.assistants&1),plane:!!(parts.sites&8)}
}
export function preset(bits){
 return Object.fromEntries(Object.entries(sources).map(([k,mask])=>[k,bits&mask]))
}
export const partsFor=o=>o.parts??preset(Number(o.pool==='el')+(o.me?2:0)+(o.tp?4:0))
export function flags(parts){
 const bits=Object.values(parts).reduce((a,b)=>a|b,0)
 return {pool:bits&1?'el':'base',me:!!(bits&2),tp:!!(bits&4)}
}
export function idolMinimum(track,n){
 return ({tree:16+2*n,lizard:20,spider:16+n,owl:[0,0,23,24,25][n]})[track]??16
}
export const idolTotal=(mask,track)=>16+(mask&1?4:0)+(mask&2?(track==='owl'?4:8):0)+(mask&4?10:0)
export function ensureParts(parts,track,n){
 const needed=idolTotal(parts.idols,track)<idolMinimum(track,n)
 return {...parts,idols:parts.idols|(needed?({tree:2,lizard:1,owl:4,spider:4}[track]):0)}
}
export function validParts(o,n){
 const p=o.parts
 return !!p&&Object.keys(p).length===Object.keys(sources).length&&
   Object.entries(sources).every(([k,mask])=>Number.isInteger(p[k])&&(p[k]&mask)===p[k])&&
   Object.entries(flags(p)).every(([k,v])=>o[k]===v)&&idolTotal(p.idols,o.track)>=idolMinimum(o.track,n)
}
