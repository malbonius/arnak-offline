import test from 'node:test'
import assert from 'node:assert/strict'
import {start,active,step,actions,discoveryChanges} from '../engine/field.mjs'
import {artId,cardName} from '../engine/payments.mjs'
import {content,supplyKey,withTrack,deckGroups,boardChoices} from '../interface.mjs'
import {readSave,exportSave,validate} from '../saves.mjs'

const position=game=>({game,n:2,i:game.active,order:['Blue','Red'],s:game.seed,view:'Board'})
const restore=async g=>(await readSave(new Blob([await exportSave(position(g))]))).game
const discover={type:'site',i:8,payment:0}
function fresh(options={}){
 const g=start(2,42,undefined,'bird',options)
 Object.assign(active(g),{coin:9,compass:9})
 return g
}
test('Selecting a track adds just its required supply and keeps the other expansion',()=>{
 for(const supply of ['base','el','me','both']){
   assert.equal(supplyKey(content(supply)),supply)
   assert.equal(withTrack(supply,'printed'),supply)
   for(const track of ['tree','waterfall'])assert.equal(withTrack(supply,track),content(supply).pool==='el'?'both':'me')
   for(const track of ['monkey','lizard'])assert.equal(withTrack(supply,track),content(supply).me?'both':'el')
 }
})
test('Deck counts are independent of draw order, exclude other piles and conceal individual copies',()=>{
 const p=active(fresh())
 p.deck.push(...p.hand.splice(0,4))
 const before=structuredClone(p)
 const list=deckGroups(p,artId,cardName)
 assert.deepEqual(p,before)
 assert.deepEqual(list,deckGroups({...p,deck:[...p.deck].reverse()},artId,cardName))
 assert.equal(list.reduce((sum,c)=>sum+c.count,0),p.deck.length)
 assert.ok(list.every(c=>c.image&&c.name&&!('id' in c)))
 assert.deepEqual(deckGroups({deck:[]},artId,cardName),[])
})
test('A level II discovery pauses before each draw, saves the actual gains and keeps the same turn',async()=>{
 const initial=fresh(),expected=step(initial,discover)
 let g=step(initial,discover,{staged:true})
 assert.equal(g.pending.stage,'idol')
 assert.deepEqual(g.siteDecks,initial.siteDecks)
 assert.deepEqual(g.guardians,initial.guardians)
 assert.deepEqual(Object.fromEntries(discoveryChanges(g)),{idols:2,compass:1})
 assert.throws(()=>step(g,'end'))
 g=step(await restore(g),'reveal:idol')
 assert.equal(g.pending.stage,'site')
 assert.equal(g.sites[8].tile,initial.siteDecks[1][0])
 assert.deepEqual(g.guardians,initial.guardians)
 assert.deepEqual(Object.fromEntries(discoveryChanges(g)),{compass:2,jewel:1})
 assert.throws(()=>step(g,'reveal:idol'))
 g=step(await restore(g),'reveal:site')
 assert.deepEqual(g,expected)
 assert.equal(g.active,0)
 assert.equal(step(g,'end').active,1)
})
test('A save cannot advance the discovery past an unrevealed site or change which idol was collected',()=>{
 const g=step(fresh(),discover,{staged:true})
 validate(position(g))
 for(const change of [{stage:'site'},{i:9},{face:'idol3'},{before:{}}]){
   assert.throws(()=>validate(position({...g,discovery:{...g.discovery,...change}})))
 }
})
test('Scouting and Tracking choices survive staged play and do not duplicate rewards',async()=>{
 for(const [role,flag] of [['Explorer','scouting'],['Falconer','tracking']]){
   const initial=fresh({pool:'el',leaders:[role,'Captain']})
   active(initial)[flag]=true
   let g=step(initial,discover,{staged:true}),plain=step(initial,discover),pick=false
   for(let j=0;g.pending&&j<20;j++){
     g=await restore(g)
     const a=actions(g).find(a=>!a.free)
     if(['trackPick','scoutPick'].includes(g.pending.op))pick=true
     if(g.pending.kind!=='discovery')plain=step(plain,a.id)
     g=step(g,a.id,{staged:true})
   }
   assert.ok(pick)
   assert.equal(g.pending,null)
   assert.deepEqual(g,plain)
 }
})
test('Exile labels and pictures identify cards in the correct pile',()=>{
 const g=fresh(),p=active(g)
 p.play.push(p.hand.pop())
 g.pending={kind:'effect',op:'exile',title:'Exile a card'}
 for(const zone of ['hand','play']){
   const list=actions(g).filter(a=>!a.free&&a.zone===zone)
   assert.deepEqual(list.map(a=>a.image),p[zone].map(c=>artId(p,c)))
 }
})
test('Targeting keeps alternative fares together and excludes skip and free actions',()=>{
 const g=fresh()
 g.pending={kind:'effect',op:'lantern',title:'Choose a camp'}
 const groups=boardChoices(actions(g))
 assert.deepEqual([...groups.keys()],g.camps.map((_,i)=>'camp:'+i))
 const a={trip:{target:{type:'site',i:2},pay:0}},b={trip:{target:{type:'site',i:2},pay:1}}
 assert.deepEqual([...boardChoices([a,b,{where:'site:2',free:true},{id:'skip'}])],[['site:2',[a,b]]])
})
