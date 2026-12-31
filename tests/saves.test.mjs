import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {start,step,actions} from '../engine/field.mjs'
import {finalResults} from '../engine/scoring.mjs'
import {exportSave,readSave,openStore,validate} from '../saves.mjs'

const key='/test/arnak-opening',slot=key+'-base-v1',mirror=slot+'-mirror'
function memory(){
 const entries=new Map()
 return {getItem:k=>entries.get(k)??null,setItem:(k,v)=>entries.set(k,v)}
}
function position(board='snake',n=3,s=42){
 const order=['Yellow','Green','Red','Blue'].slice(0,n)
 return {n,s,i:n-1,order,view:'Research',game:start(n,s,order,board)}
}
const load=text=>readSave(new Blob([text]))
const roundTrip=async p=>load(await exportSave(p))

for(const board of ['bird','snake'])for(const n of [2,3,4]){
 test(board+' · '+n+' seats · migrate during upkeep, restore offline and finish',async()=>{
   const p=position(board,n,0xffffffff),db=memory()
   for(let j=0;j<n;j++)p.game=step(p.game,'pass')
   assert.equal(p.game.pending.kind,'keep')
   const old=JSON.stringify(p)
   db.setItem(key+'-temples',old)
   const store=openStore(key,()=>db)
   assert.deepEqual(store.position,p)
   assert.equal(store.commit(store.position),'')
   assert.equal(db.getItem(key+'-temples'),old)
   const copy=await roundTrip(store.position)
   assert.deepEqual(copy,p)
   assert.equal(db.getItem(slot),db.getItem(mirror))
   while(!p.game.done){
     const cmd=p.game.pending?'dropAll':'pass'
     p.game=step(p.game,cmd)
     copy.game=step(copy.game,cmd)
     assert.deepEqual(p.game,copy.game)
   }
   assert.deepEqual(finalResults((await roundTrip(copy)).game),finalResults(p.game))
 })
}

test('A pending artefact acquisition restores with the same choices and top cards',async()=>{
 const p=position('snake',4)
 p.game.players[0].compass+=5
 p.game.supply.compass-=5
 p.game=step(p.game,'buy:'+p.game.market[0])
 assert.equal(p.game.pending.op,'first')
 const {game}=await roundTrip(p)
 assert.deepEqual(actions(p.game),actions(game))
 const decision=actions(game).find(x=>!x.free).id
 assert.deepEqual(step(p.game,decision),step(game,decision))
})

test('Unfinished card selection keeps drawn cards outside the normal zones',async()=>{
 const p=position()
 const g=p.game
 g.main=true
 g.pending={kind:'effect',op:'keepOne',title:'Choose one to keep',drawn:g.players[0].hand.splice(0,3),crystal:true}
 const restored=await roundTrip(p)
 assert.deepEqual(restored,p)
 restored.game=step(restored.game,actions(g)[0].id)
 assert.equal(restored.game.pending.op,'putBack')
 assert.deepEqual(await roundTrip(restored),restored)
})

test('Reject damaged, oversized and future backups before replacing any position',async()=>{
 const p=position(),file=await exportSave(p)
 for(const x of ['',file.slice(0,-1),file.replace('Yellow','Blue'),file.replace('"schema":1','"schema":2'),'{"format":"artwork"}']){
   await assert.rejects(load(x))
 }
 await assert.rejects(readSave({size:2097153,text:()=>{throw Error('must not read')}}),/Incomplete/)
 for(const change of [
   g=>g.sites.pop(),g=>g.guardians.pop(),g=>g.assistants[0].pop(),g=>g.players[1].hand.pop(),
   g=>g.market[1]=g.market[2],g=>g.active=4,g=>g.version++,g=>g.round=9,
   g=>g.players[0].idols++,g=>g.temple[0].count--,g=>g.camps[0].workers[0]=1,
   g=>g.pending={kind:'unknown'},g=>g.effects.push({op:'draw'}),g=>g.players[1].book=5
 ]){
   const bad=structuredClone(p)
   change(bad.game)
   assert.throws(()=>validate(bad))
 }
 assert.deepEqual(await load(file),p)
})

test('Recover latest mirror and never silently replace two unreadable copies',()=>{
 const db=memory(),open=()=>openStore(key,()=>db),p=position()
 open().commit(p)
 db.setItem(slot,'{')
 const recovered=open()
 assert.match(recovered.notice,/Recovered/)
 assert.deepEqual(recovered.position,p)
 recovered.commit(p)
 assert.equal(db.getItem(slot),db.getItem(mirror))
 db.setItem(slot,'broken')
 db.setItem(mirror,'also broken')
 const blocked=open()
 assert.ok(blocked.commit(position('bird')))
 assert.equal(db.getItem(slot),'broken')
 assert.equal(db.getItem(mirror),'also broken')
 assert.equal(blocked.commit(p,true),'')
 assert.deepEqual(open().position,p)
})

test('Incomplete previous saves stay untouched until explicit replacement',()=>{
 const db=memory()
 db.setItem(key+'-temples','{"n":2,"s":0,"i":0}')
 const store=openStore(key,()=>db)
 assert.ok(store.commit(position()))
 assert.equal(db.getItem(slot),null)
 assert.ok(db.getItem(key+'-temples'))
})

test('A stale window cannot save over the other window',()=>{
 const db=memory(),one=openStore(key,()=>db),two=openStore(key,()=>db)
 const p=position()
 one.commit(p)
 assert.match(two.commit(position('bird'),true),/Another window/)
 assert.deepEqual(openStore(key,()=>db).position,p)
})

test('Storage denied or exhausted leaves the position exportable',async()=>{
 const fail=()=>{throw Error('storage')}
 const p=position()
 const denied=openStore(key,fail)
 assert.ok(denied.notice)
 assert.ok(denied.commit(p))
 const db=memory(),store=openStore(key,()=>db)
 db.setItem=fail
 assert.match(store.commit(p),/Autosave unavailable/)
 assert.deepEqual(await roundTrip(p),p)
})

test('Every app module, style and icon is in the relative offline cache',()=>{
 const root=new URL('../',import.meta.url),read=path=>readFileSync(new URL(path,root),'utf8')
 const worker=read('sw.js')
 const cache=new Set([...worker.matchAll(/'([^']+\.(?:mjs|html|css|webmanifest|png))'/g)].map(m=>m[1]))
 const required=['main.mjs','index.html','manifest.webmanifest','style.css',...JSON.parse(read('manifest.webmanifest')).icons.map(i=>i.src)]
 const all=new Set(required)
 for(const path of all){
   assert.ok(cache.has(path),path)
   if(!path.endsWith('.mjs'))continue
   for(const [,name] of read(path).matchAll(/^import\s+.*?\s+from ['"]([^'"]+)['"]/gm)){
     const resolved=new URL(name,new URL(path,root))
     all.add(resolved.href.slice(root.href.length))
   }
 }
 for(const path of cache)assert.ok(existsSync(new URL(path,root)),path)
 const version=read('index.html').match(/ARNAK OFFLINE.*?(\d+\.\d+\.\d+)/)[1]
 assert.ok(worker.includes("cache=prefix+'"+version+"'"))
})

test('Seat names survive backup, log entries and scoring without changing ownership',async()=>{
 const p=position('snake',4)
 p.game.players[0].name='Álex'
 p.game.players[1].name='Álex'
 p.game=step(p.game,'pass')
 assert.match(p.game.log.at(-1),/Álex \(Yellow\)/)
 p.game=step(p.game,'pass')
 assert.match(p.game.log.at(-1),/Álex \(Green\)/)
 const copy=await roundTrip(p)
 assert.deepEqual(copy,p)
 while(!copy.game.done)copy.game=step(copy.game,copy.game.pending?'dropAll':'pass')
 const {ranked}=finalResults(copy.game)
 for(const row of ranked){
   assert.equal(row.name,p.game.players[row.seat-1].name)
   assert.equal(row.colour,p.order[row.seat-1])
 }
 assert.deepEqual(await roundTrip(copy),copy)
 for(const name of [23,'a'.repeat(25),'escaped\nentry']){
   p.game.players[0].name=name
   assert.throws(()=>validate(p))
 }
})

test('Browsing elsewhere is harmless, while a move protects both local copies',async()=>{
 const db=memory(),open=()=>openStore(key,()=>db)
 open().commit(position())
 const left=open(),right=open()
 const a=left.position,b=right.position
 a.i=0
 a.view='Board'
 assert.equal(left.commit(a),'')
 assert.equal(right.changed(),false)
 b.game=step(b.game,'pass')
 assert.equal(right.commit(b),'')
 assert.equal(left.changed(),true)
 assert.match(left.commit(a),/Another window/)
 assert.match(left.commit(a,true),/Another window/)
 assert.deepEqual((await roundTrip(a)).game,a.game)
 assert.deepEqual(open().position.game,b.game)
 assert.equal(db.getItem(slot),db.getItem(mirror))
})
test('Deleting, damaging or changing the save format still blocks a stale write',()=>{
 for(const bad of [null,'{',JSON.stringify({format:'other',schema:1,position:position()})]){
   const db=memory(),store=openStore(key,()=>db)
   store.commit(position())
   db.setItem(slot,bad)
   assert.ok(store.changed())
   assert.ok(store.commit(position('bird'),true))
   assert.equal(db.getItem(slot),bad)
 }
})
