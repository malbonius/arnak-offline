import test from 'node:test'
import assert from 'node:assert/strict'
import {setup,distribution} from '../engine/setup.mjs'
import {cards} from '../engine/cards.mjs'
import {sizes} from '../sizes.mjs'
import {decode} from '../artwork.mjs'
import {readFileSync} from 'node:fs'

function checkDeck(deck,n){
  assert.equal(deck.length,n)
  assert.equal(new Set(deck).size,n)
  for(const id of deck)assert.ok(sizes[id],id)
}
for(const n of [2,3,4])test(n+' players · Bird Temple, 200 seeds',()=>{
 const blocks=new Set()
 for(let s=0;s<200;s++){
  const g=setup(n,s)
  assert.deepEqual(g,setup(n,s))
  assert.equal(g.staff,1)
  assert.equal(g.market.length,6)
  assert.ok(cards.artefact[g.market[0]])
  assert.ok(g.market.slice(1).every(id=>cards.item[id]))
  checkDeck([g.market[0],...g.artefacts],35)
  checkDeck([...g.market.slice(1),...g.items],40)
  checkDeck(g.assistants.flat(),12)
  assert.deepEqual(g.assistants.map(a=>a.length),[4,4,4])
  checkDeck(g.guardians,15)
  checkDeck(g.siteDecks[0],10)
  checkDeck(g.siteDecks[1],6)
  assert.equal(g.fear+2*n,19)
  assert.deepEqual(g.players.map(p=>[p.coin,p.compass]),[[2,0],[1,1],[2,1],[1,2]].slice(0,n))
  for(const k of ['coin','compass'])assert.equal(g.players.reduce((a,p)=>a+p[k],g.supply[k]),27)
  assert.equal(g.camps.filter(c=>c.blocked).length,[5,3,0][n-2])
  blocks.add(g.camps.map(c=>Number(c.blocked)).join(''))
  assert.deepEqual(g.temple.map(t=>t.points),[11,6,6,2,2,2])
  assert.ok(g.temple.every(t=>t.count===n))
  assert.equal(g.templeBonuses.length,n)
  assert.deepEqual(g.research.map(t=>+!!t).join(''),['11011101100','11011101111','11111111111'][n-2])
  const bonuses=g.research.filter(Boolean).map(t=>t.face).concat(g.templeBonuses)
  assert.ok(bonuses.every(id=>sizes[id]&&bonuses.filter(x=>x===id).length<=3))
  assert.equal(g.sites.length,12)
  g.sites.forEach((site,i)=>assert.equal(site.hidden.length,i<8?0:1))
  const idols=g.sites.flatMap(site=>[site.face,...site.hidden])
  assert.deepEqual([0,1,2,3,4,5].map(i=>idols.filter(id=>id==='idol'+i).length),[3,3,3,3,2,2])
 }
 assert.equal(blocks.size,n===3?10:1)
})
test('colour order, invalid inputs and confirmed supply',()=>{
 assert.deepEqual(setup(2,4294967295,['Yellow','Red']).players.map(p=>p.colour),['Yellow','Red'])
 assert.throws(()=>setup(2,0,['Blue','Blue']))
 assert.throws(()=>setup(2,0,undefined,{...distribution,idols:[3,3,3,3,2,2,1]}))
 assert.deepEqual(distribution.bonuses,[3,3,3,3,3,3])
 assert.equal(sizes.idol6,undefined)
})
test('artwork rejects missing and duplicate entries',async()=>{
 const images=Object.entries(sizes).map(([id,[width,height]])=>({id,width,height,mime:'image/webp',data:btoa('RIFF0000WEBP')}))
 const pack={format:2,pack:'arnak-bird-v2',images}
 await assert.rejects(decode({...pack,images:[]},()=>{}))
 images[1]=images[0]
 await assert.rejects(decode(pack,async()=>({...images[0],close(){}})),/component/)
})
test('offline shell includes each dependency',()=>{
 const source=readFileSync(new URL('../sw.js',import.meta.url),'utf8')
 for(const file of ['style.css','index.html','main.mjs','sizes.mjs','layout.mjs','artwork.mjs','engine/setup.mjs','engine/cards.mjs','engine/deal.mjs','icon192.png','icon512.png','manifest.webmanifest']){
  assert.ok(source.includes("'"+file+"'"))
  assert.ok(readFileSync(new URL('../'+file,import.meta.url)).length)
 }
})
