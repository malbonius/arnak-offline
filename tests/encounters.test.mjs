import {test} from 'node:test'
import assert from 'node:assert/strict'
import {events,chapterDeck,chapterOf,encounterSites,revealDeck} from '../engine/encounters.mjs'
import {encounterId} from '../missing-art.mjs'
import {start,step,active,actions,guardianReturns,target} from '../engine/field.mjs'
import {occupants} from '../engine/paths.mjs'
import {validate,readSave,exportSave} from '../saves.mjs'
import {sets} from '../art-index.mjs'
const record=g=>({game:g,n:2,s:g.seed,order:['Blue','Red'],i:g.active,view:'Board'})
const check=g=>validate(record(g)).game
const use=(g,id)=>step(g,'encounter:'+id)
const decide=(g,i=0)=>step(g,actions(g).filter(a=>!a.free)[i].id)
const fresh=()=>start(2,5,undefined,'bird',{me:true,encounters:true})
function open(id){
 const g=fresh(),p=active(g),chapter=events[id].chapter
 const deck=chapterDeck(g.seed,chapter)
 g.encounters.discard=deck.splice(0,deck.indexOf(id))
 g.encounters.decks[chapter]=deck
 g.pending={op:'encounter',kind:'effect',id:deck.shift(),title:events[id].name}
 g.main=true
 Object.assign(p,{coin:10,compass:10,tablet:10,arrowhead:10,jewel:10})
 p.assistants.push({id:g.assistants[0].shift(),used:false,gold:false})
 p.won.push({id:g.guardians.shift(),used:false})
 g.camps[0].workers[0]=0
 p.archaeologists--
 p.deck.push(...p.hand.splice(-2))
 return check(g)
}
function keep(id){
 const g=decide(open(id),1)
 g.main=false
 return check(g)
}
function settle(g){
 for(let i=0;i<60&&g.pending;i++)g=check(decide(g))
 assert.equal(g.pending,null)
 return g
}
async function reload(g){
 const copy=await readSave(new Blob([await exportSave(record(g))]))
 assert.deepEqual(actions(copy.game),actions(g))
 return copy.game
}
test('Encounters are optional and independent of the shared supply and other random streams',()=>{
 for(const pool of ['base','el'])for(const me of [false,true]){
   const base=start(2,123,undefined,'snake',{pool,me}),g=start(2,123,undefined,'snake',{pool,me,encounters:true})
   assert.equal(base.encounters,undefined)
   assert.deepEqual(g.encounters,{decks:{},discard:[]})
   for(const k of ['items','artefacts','market','sites','guardians','assistants','players'])assert.deepEqual(g[k],base[k])
   assert.deepEqual(g.siteDecks.map((d,i)=>d.length-base.siteDecks[i].length),[4,1])
   assert.deepEqual(g.siteDecks.flat().filter(chapterOf).sort(),Object.keys(encounterSites).sort())
   check(g);check(base)
 }
 assert.equal(Object.keys(events).length,48)
 for(const [i,n] of [10,10,8,10,10].entries()){
   const deck=chapterDeck(1,i+1)
   assert.equal(deck.length,n)
   assert.ok(deck.every(id=>sets.me.parts[id].reverse==='me-back-'+(i+1)))
 }
 assert.equal(events[encounterId(4,0)].name,'Abandoned Vehicle')
 assert.ok(!Object.values(events).some(c=>c.id.startsWith('me-encounter-1-')))
})
for(const card of Object.values(events))test('Both encounter options · '+card.name,async()=>{
 const {id,free}=card
 let g=await reload(open(id))
 assert.equal(actions(g).filter(a=>!a.free).length,2)
 let now=settle(check(decide(g)))
 assert.equal(now.encounters.discard.filter(x=>x===id).length,1)
 assert.ok(!active(now).held?.includes(id))
 g=await reload(decide(g,1))
 assert.deepEqual(active(g).held,[id])
 assert.equal(actions(g).some(a=>a.id==='encounter:'+id),free)
 if(!free)assert.throws(()=>use(g,id))
 g.main=false
 const a=actions(g).find(a=>a.id==='encounter:'+id)
 assert.equal(a.free,free)
 g=await reload(use(g,id))
 g=settle(g)
 assert.equal(g.main,!free)
 assert.equal(g.encounters.discard.filter(x=>x===id).length,1)
 assert.ok(!active(g).held.includes(id))
 assert.throws(()=>use(g,id))
})
test('Natural discovery resolves the encounter before the guardian and preserves held cards across rounds',async()=>{
 let g=fresh()
 Object.assign(active(g),{coin:12,compass:12})
 g=step(g,{type:'site',i:0,payment:0})
 while(g.pending.op!=='encounter')g=decide(g)
 assert.equal(g.sites[0].guardian,null)
 assert.equal(g.pending.id,encounterId(4,9))
 const card=g.pending.id
 g=decide(await reload(g),1)
 assert.ok(g.sites[0].guardian)
 assert.equal(g.encounters.decks[4].length,9)
 g=step(step(step(g,'end'),'pass'),'pass')
 while(g.pending)g=step(g,'keep')
 assert.equal(g.round,2)
 assert.deepEqual(g.players[0].held,[card])
 g=step(await reload(g),'pass')
 const initial=active(g).compass
 g=use(g,card)
 assert.equal(active(g).compass,initial+2)
 assert.deepEqual(active(g).travelPool,['ship'])
 assert.equal(g.main,false)
})
test('A free encounter restores the interrupted choice exactly, including after reload',async()=>{
 const id=encounterId(3,5)
 let g=keep(id)
 g.pending={kind:'effect',op:'upgrade',title:'Upgrade a resource'}
 const original=g.pending
 g=await reload(use(g,id))
 assert.equal(g.pending.op,'exile')
 g=decide(decide(g))
 assert.deepEqual(g.pending,original)
 assert.equal(g.encounters.discard.at(-1),id)
})
test('Burial Sands pays one boot for both arrowheads',()=>{
 const id=encounterId(2,2)
 let g=keep(id),p=active(g)
 const k=g.guardians.indexOf('me-guardian-2')
 if(k>=0)[g.guardians[k],p.won[0].id]=[p.won[0].id,g.guardians[k]]
 p.travelPool=['boot']
 g=decide(use(g,id))
 assert.equal(g.pending.cost,'boot')
 g=step(g,actions(g).find(a=>a.label.includes('Travel')).id)
 assert.deepEqual(active(g).travelPool,[])
 assert.equal(active(g).arrowhead,12)
 assert.ok(active(g).won[0].used)
 check(g)
})
test('Abandoned Mine coins stay for their owner, even on an undiscovered site',async()=>{
 let g=decide(open(encounterId(1,3)))
 g=decide(g,5)
 assert.ok(!actions(g).some(a=>a.label.startsWith('Site 1 ·')))
 g=decide(g,1)
 assert.deepEqual(active(g).mine,['site:0','camp:1'])
 g=step(await reload(g),'end')
 g=step(g,{type:'camp',i:1,slot:0,payment:0})
 assert.equal(active(g).coin,1)
 g=step(g,'end')
 const coin=active(g).coin
 g=settle(step(g,{type:'site',i:0,payment:0}))
 assert.equal(active(g).coin,coin+1)
 assert.deepEqual(active(g).mine,['camp:1'])
})
test('Frequent Digs preserves the other occupant, allows both to fight and charges both Fear',async()=>{
 const id=encounterId(4,2)
 let g=keep(id),s=g.sites[0],deck=g.siteDecks[0]
 s.tile=deck.splice(deck.indexOf('site1-1'),1)[0]
 s.guardian=g.guardians.shift();s.worker=1;s.face=null
 g.players[1].idols++;g.players[1].archaeologists--
 g=await reload(decide(use(g,id)))
 assert.deepEqual(occupants(g.sites[0]),[1,0])
 assert.deepEqual(guardianReturns(g),[1,1])
 g.main=false
 for(const seat of [0,1]){
   g.active=seat
   assert.equal(target(g,'guard',0).reason,'')
 }
 g=step(step(g,'pass'),'pass')
 assert.deepEqual(occupants(g.sites[0]),[])
 check(g)
})
test('Rushing Water pays only the activation tablet and keeps the remaining one',()=>{
 const id=encounterId(5,7)
 let g=use(keep(id),id),p=active(g)
 const card=g.artefacts.shift()
 p.hand.push({type:'artefact',id:card})
 g.main=false;p.tablet=0
 g=step(g,'use:'+card)
 assert.equal(active(g).rubbing,1)
 assert.equal(active(g).tablet,0)
 check(g)
})
test('Closing a deck never recycles discards and the save rejects duplicates, substitutions and reordered decks',()=>{
 let g=fresh()
 revealDeck(g,'me-site1-1')
 const d=g.encounters.decks[4]
 g.encounters.discard.push(...d.splice(0))
 Object.assign(active(g),{coin:12,compass:12})
 g=settle(step(g,{type:'site',i:0,payment:0}))
 assert.equal(g.encounters.decks[4].length,0)
 assert.ok(g.log.some(s=>s.includes('deck empty')))
 assert.equal(g.encounters.discard.length,10)
 for(const mutate of [g=>g.encounters.discard.push(g.players[0].held[0]),g=>g.players[0].held.push('me-encounter-1-0'),
   g=>g.encounters.decks[4].reverse(),g=>g.encounters.decks[4].pop(),g=>g.options.encounters=false]){
   const h=keep(encounterId(4,9))
   mutate(h)
   assert.throws(()=>check(h))
 }
})
