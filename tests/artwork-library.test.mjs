import test from 'node:test'
import assert from 'node:assert/strict'
import {sets,roles,expansionIdols} from '../art-index.mjs'
import {sizes} from '../sizes.mjs'
import {missingSheets} from '../artwork.mjs'
import {readArtwork} from '../art-reader.mjs'
import {zipEntries} from '../art-zip.mjs'
import {start,step} from '../engine/field.mjs'
import {validate} from '../saves.mjs'
import {distribution} from '../engine/setup.mjs'

test('Base and expansion imports use separate IDs and bounded crop coordinates',()=>{
 const all=new Set()
 for(const [key,set] of Object.entries(sets)){
   const parts=Object.values(set.parts)
   assert.equal(parts.length,{base:191,el:123,me:162,tp:40,ss:53,pr:4,solo:29}[key])
   assert.deepEqual(Object.values(set.sources).flatMap(s=>s.ids).sort(),parts.map(p=>p.id).sort())
   for(const p of parts){
     assert.ok(!all.has(p.id))
     all.add(p.id)
     if(!p.rect)continue
     const [w,h]=set.sources[p.source.toLowerCase()].dim,[x,y,a,b]=p.rect
     assert.ok(x>=0&&y>=0&&a>0&&b>0&&x+a<=w&&y+b<=h,p.id)
   }
 }
})
test('All six role tokens come from the front aid and each leader has four starting cards',()=>{
 const roster=Object.values(sets.el.parts)
 for(const name of roles){
   const role=sets.el.parts['el-role-'+name.toLowerCase()]
   assert.equal(role.source,name.toLowerCase()+'Aid1.jpg')
   assert.equal(role.rect[2],role.rect[3])
   assert.equal(roster.filter(p=>p.group==='Starting cards'&&p.label.startsWith(name+' ·')).length,4)
 }
 assert.equal(roster.filter(p=>p.group==='Items').length,18)
 assert.equal(roster.filter(p=>p.group==='Artefacts').length,13)
 assert.equal(roster.filter(p=>p.group==='Assistants').length,8)
 assert.equal(roster.filter(p=>p.group==='Tents').length,8)
 assert.equal(sets.el.parts['el-day-Red'].source,'dayTentOrange.jpg')
})
test('Three artwork faces account for four additional idols without changing base setup',()=>{
 assert.deepEqual(distribution.idols,[3,3,3,3,2,2])
 assert.deepEqual(expansionIdols,{tablet:1,exile:1,fearArrowhead:2})
 assert.equal(sets.el.sources['idols.png'].ids.length,3)
 assert.equal(Object.values(expansionIdols).reduce((a,b)=>a+b)+distribution.idols.reduce((a,b)=>a+b),20)
})
test('An existing v2 installation needs three files for the other fourteen images',()=>{
 const gaps=missingSheets('base',sizes)
 assert.deepEqual(gaps.map(s=>s.name),['snake temple.jpg','researchTokenBack.webp','assistantsGold.webp'])
 assert.equal(gaps.flatMap(s=>s.ids).length,14)
 assert.deepEqual(missingSheets('base',sets.base.parts),[])
 assert.deepEqual(missingSheets('el',sets.el.parts),[])
})
test('Wrong sets and unreadable archives are rejected before storage',async()=>{
 await assert.rejects(readArtwork('el',[new File(['{}'],'input.json')]),/No matching/)
 await assert.rejects(zipEntries(new Blob(['bad zip'])),/ZIP/)
 const bytes=Buffer.from('UEsDBBQAAAAIABJHn108hOrMEQAAAA8AAAASAAAAZm9sZGVyL2V4YW1wbGUudHh0K0stykzLTE1RKE7MLchJBQBQSwECFAMUAAAACAASR59dPITqzBEAAAAPAAAAEgAAAAAAAAAAAAAAgAEAAAAAZm9sZGVyL2V4YW1wbGUudHh0UEsFBgAAAAABAAEAQAAAAEEAAAAAAA==','base64')
 const [entry]=await zipEntries(new Blob([bytes]))
 assert.equal(entry.name,'example.txt')
 assert.equal(await (await entry.get()).text(),'verified sample')
 bytes[52]^=1
 const [damaged]=await zipEntries(new Blob([bytes]))
 await assert.rejects(damaged.get())
})
test('Upgrading an unfinished game records only its existing rules and preserves the choice',()=>{
 for(const island of ['bird','snake']){
   const g=step(step(start(2,42,undefined,island),'pass'),'pass')
   const pos={game:structuredClone(g),s:42,n:2,i:0,order:g.players.map(p=>p.colour),view:'Hand'}
   delete pos.game.options
   assert.deepEqual(validate(pos).game,g)
   for(const override of [{staff:'purple'},{pool:'el'},{track:'lizard'},{leaders:['Mystic',null]}]){
     const bad=structuredClone(pos)
     Object.assign(bad.game.options,override)
     assert.throws(()=>validate(bad))
   }
 }
})
