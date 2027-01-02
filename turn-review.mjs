// The engine already creates a fresh position for each command. Check that
// private candidate before letting the UI render it or autosave it.
const windows={
 runePick:'the opponent’s deck',
 scoutPick:'two sites',trackPick:'two guardians',fromStack:'a site tile',
 hiddenSite:'the sites behind the waterfall',treeIdol:'the hidden idols',
 monkeyBonus:'the research bonuses',templeBonus:'the temple bonuses',
 encounter:'an encounter',peekGuard:'the top guardian',rod:'the top item',
 precision:'the top artefact',rescue:'the rescue stack',vehiclePick:'items',
 aidPick:'cards from your deck',encPick:'cards from your deck',
 darkPick:'cards from your deck',keepOne:'cards from your deck'
}
function reveal(before,after,history){
 const prior=before.pending,q=after.pending
 if(!before.lizard?.revealed&&after.lizard?.revealed)return 'the temple guardian'
 if(after.spider&&after.spider.eruptions.length>before.spider.eruptions.length)return 'a replacement idol'
 if(after.lizard?.spares.length<before.lizard?.spares.length)return 'a replacement idol'
 // A choice from two already displayed tiles is safe until a further reveal.
 if(prior?.op!=='scoutPick'&&after.siteDecks.some((d,i)=>d.length<before.siteDecks[i].length))return 'a site tile'
 if(!['trackPick','peekGuard'].includes(prior?.op)&&after.guardians.length<before.guardians.length)return 'a guardian'
 if(after.assistants.some((s,i)=>s.length&&s[0]!==before.assistants[i][0]))return 'the next assistant'
 if(after.market.some(id=>id&&!before.market.includes(id)&&!before.players[before.active].archive?.includes(id)))return 'new market cards'
 if(after.artefacts.length<before.artefacts.length&&prior?.op!=='precision')return 'new artefacts'
 if(after.items.length<before.items.length&&prior?.op!=='rod')return 'new items'
 const old=before.players[before.active],p=after.players[after.active]
 const known=prior?.op==='netTop'?prior.id:prior?.op==='bottom'?history?.knownBottom(before):undefined
 if(old.deck.some(c=>!p.deck.some(d=>d.id===c.id)&&c.id!==known))return 'cards from your deck'
 if(q?.kind==='widget'&&prior?.kind!=='widget')return 'a pair of widgets'
 if(!q||!Object.hasOwn(windows,q.op))return ''
 if(q.op==='runePick'&&prior?.op==='runeCopy'&&prior.seat===q.seat)return ''
 if(q.op==='rod'&&!after.items.length||q.op==='precision'&&!after.artefacts.length||
    q.op==='peekGuard'&&!after.guardians.length||q.op==='rescue'&&after.rescue.length<=1)return ''
 // Returning to a visible choice after an interrupt discloses nothing.
 if([prior,...before.effects.filter(e=>e.op==='resume').map(e=>e.value)].some(prev=>
    prev?.op===q.op&&prev.id===q.id&&prev.row===q.row&&prev.stack===q.stack&&prev.tile===q.tile))return ''
 return windows[q.op]
}
export function reviewStep(before,after,command,history){
 if(before.solo&&['rival:flip','rival:next'].includes(command))return {lock:true,ask:''}
 const boundary=command==='pass'||command==='end'||before.active!==after.active||
   before.round!==after.round||after.done||before.pending?.kind==='returnFear'||
   before.pending?.kind==='widget'&&before.pending.pair!==3&&after.pending?.kind!=='widget'
 if(boundary){
   const refill=command==='end'&&after.market.some(id=>id&&!before.market.includes(id))
   const newRound=before.round!==after.round&&!after.done&&command!=='pass'
   return {lock:true,ask:refill?'new market cards':newRound?'the next round’s hands':''}
 }
 const hidden=reveal(before,after,history)
 // These two buttons already explicitly name the reveal. Keep their single tap.
 return {lock:!!hidden,ask:command==='reveal:idol'||command==='reveal:site'?'':hidden}
}

// Session only. Never serialise history into a save or carry it across a deal.
// An action runs from a non-pending position through its last pending choice.
export function turnHistory(){
 const steps=[]
 function reset(){steps.length=0}
 function record(before,review){
   if(review.lock)return reset()
   steps.push(before)
 }
 function options(){
   let start=steps.length-1
   while(start>=0&&steps[start].pending)start--
   return {step:steps.length>0,action:start>=0,span:start<0?0:steps.length-start}
 }
 function undo(whole=false){
   const {span}=options()
   if(whole&&!span)return
   if(whole)steps.length-=span-1
   return steps.pop()
 }
 // Only waive a Shipping Crate warning if this session witnessed the
 // public purchase. A skipped buy, an intervening action or a reload
 // cannot establish which card was put on the bottom.
 function knownBottom(before){
   let prev=steps.at(-1)
   const id=before.players[before.active].deck.at(-1)?.id
   if(prev?.pending?.op==='netTop'&&prev.pending.id===id)prev=steps.at(-2)
   if(id&&prev?.pending?.op==='crate'&&prev.active===before.active&&
      prev.market.includes(id)&&!before.market.includes(id)&&
      !prev.players[prev.active].deck.some(c=>c.id===id))return id
 }
 return {reset,record,options,undo,knownBottom}
}
