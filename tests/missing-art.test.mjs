import test from 'node:test'
import assert from 'node:assert/strict'
import {sets} from '../art-index.mjs'
import {missingIdols,siteChapters} from '../missing-art.mjs'
import {readArtwork} from '../art-reader.mjs'
import {missingSheets,reverse} from '../artwork.mjs'
import {start} from '../engine/field.mjs'

const {parts,sources}=sets.me
const all=Object.values(parts)
const group=name=>all.filter(p=>p.group===name)
test('Standard components use exactly 82 named sources and 162 distinct faces',()=>{
 assert.equal(Object.keys(sources).length,82)
 assert.equal(all.length,162)
 assert.ok(all.every(p=>p.id.startsWith('me-')&&p.output.every(n=>Number.isSafeInteger(n)&&n>0)))
 assert.equal(group('Items').length,21)
 assert.equal(group('Artefacts').length,13)
 assert.equal(new Set([...group('Items'),...group('Artefacts')].map(p=>p.label)).size,34)
 assert.equal(group('Assistants').length,8)
 assert.equal(group('Guardians and sites').length,8)
 assert.equal(group('Articles').length,15)
 assert.equal(group('Newspapers').length,8)
 assert.equal(group('Machine').length,10)
 assert.equal(group('Research tracks').length,4)
 assert.deepEqual(missingIdols.map(r=>r[1]),[2,2,2,2])
 assert.equal(group('Idols').length,4)
 for(const name of ['Mechanic','Journalist']){
   assert.equal(group('Starting cards').filter(p=>p.label.startsWith(name)).length,4)
   const aid=sources[name.toLowerCase()+'aid1.png']
   assert.equal( aid.ids.length,2)
   assert.deepEqual(parts['me-board-'+name.toLowerCase()].output,[1270,328])
 }
})
test('Every occupied cell in each of the seven sheets appears exactly once',()=>{
 const counts=[5,3,3,3,3,3,22]
 for(const [i,n] of counts.entries()){
   const {ids,dim}=sources['cardsheet'+(i+1)+(i===6?'.jpg':'.png')]
   assert.equal(ids.length,n)
   const cols=i===6?6:2,w=dim[0]/cols,h=dim[1]/Math.ceil(n/cols)
   ids.forEach((id,j)=>assert.deepEqual(parts[id].rect,[j%cols*w,Math.floor(j/cols)*h,w,h]))
 }
 assert.equal(parts['me-item-0'].label,'Notes on Guardians')
 assert.equal(parts['me-item-20'].label,'Thoughtful Gift')
 assert.equal(parts['me-artefact-12'].label,'Peculiar Egg')
})
test('Only chapters one to five enter the standard pack, with their correct backs and site icons',()=>{
 const faces=all.filter(p=>p.cover)
 assert.equal(faces.length,48)
 assert.equal(group('Encounter backs').length,5)
 assert.deepEqual(siteChapters,[1,4,2,3,5])
 for(const [i,count] of [10,10,8,10,10].entries()){
   const chapter=group('Encounters · '+(i+1))
   assert.equal(chapter.length,count)
   for(const p of chapter){
     assert.equal(reverse(p.id),'me-back-'+(i+1))
     assert.ok(!p.cover.includes(p.label))
   }
 }
 assert.equal(new Set(faces.map(p=>p.label)).size,48)
 for(const name of ['encounters1.png','encountercard6.png','fogtidetile.png','campaignsheet.png','pigeon.png'])assert.ok(!sources[name])
})
test('Matching sides and individual repairs work without duplicate imports',()=>{
 for(const id of ['me-assistant0','me-assistant1','me-assistant2','me-assistant3','me-rusty','me-aid-mechanic-1','me-aid-journalist-1','me-tree','me-cataract',...[1,2,3,4].map(n=>'me-newspaper-'+n+'a')]){
   assert.ok(parts[reverse(id)])
   assert.equal(reverse(reverse(id)),id)
 }
 for(let n=1;n<=8;n++)assert.equal(reverse('me-widget-'+n),'me-widget-back')
 const partial={...parts}
 delete partial['me-role-journalist']
 assert.deepEqual(missingSheets('me',partial),[{name:'journalistAid1.png',ids:['me-role-journalist']}])
 assert.deepEqual(missingSheets('me',parts),[])
})
test('The new artwork cannot select an expansion, accept a different JSON set or add a new leader',async()=>{
 for(const [key,pack] of [['base','arnak-missing-expedition-v1'],['el','arnak-missing-expedition-v1'],['me','arnak-leaders-v1'],['me','arnak-base-v3']]){
   const id=Object.keys(sets[key].parts)[0]
   await assert.rejects(readArtwork(key,[new File([JSON.stringify({pack,images:[{id,data:'bad'}]})],'x.json')]),/No matching/)
 }
 assert.throws(()=>start(2,42,undefined,'bird',{pool:'me'}))
 assert.throws(()=>start(2,42,undefined,'bird',{pool:'el',leaders:['Journalist','Mechanic']}))
})
