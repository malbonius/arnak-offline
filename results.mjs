import {fearCount} from './engine/paths.mjs'
import {hiddenFear} from './engine/leaders.mjs'
import {playerLabel} from './engine/setup.mjs'
import {trackFor,bookPosition} from './engine/temples.mjs'
import {categories,finalResults} from './engine/scoring.mjs'
import {arrivalsFor} from './engine/research.mjs'
import {art} from './artwork.mjs'

const node=(tag,text='',cls='')=>Object.assign(document.createElement(tag),{textContent:text,className:cls})
const vp=n=>String(n).replace('-','−')
const zoneName={hand:'Hand',play:'In play',deck:'Deck'}
const joined=rows=>new Intl.ListFormat('en-GB').format(rows.map(playerLabel))
export function headline({winners}){
 return joined(winners)+(winners.length>1?' share the win':' wins')+' · '+vp(winners[0].total)+' VP'
}
function reasonText({contenders,ranked,reason,winners}){
 const best=ranked[0]
 if(reason==='tea')return 'Tied on points. '+playerLabel(best)+' owns Fancy Tea Set and wins the tie.'
 if(reason==='points')return 'Winning margin · '+(best.total-ranked[1].total)+' VP'
 if(reason==='arrival')return 'Tied on points. '+playerLabel(best)+' reached the Lost Temple first among the tied expeditions.'
 const scores=contenders.map(s=>playerLabel(s)+' '+s.research).join(' · ')
 if('lantern' in best.points)return 'Tied on points. The three research tokens and temple tiles decide the tie. '+scores+'.'+(winners.length>1?' The leaders remain tied.':'')
 return 'Tied on points. Glass and notebook scores decide the tie. '+scores+'.'+(winners.length>1?' The leaders remain tied.':'')
}
function comparison(ranked,hues){
 const table=node('table','','scoreTable')
 table.setAttribute('aria-label','Final victory points by expedition')
 const head=table.createTHead().insertRow()
 head.append(node('th','Place'))
 for(const s of ranked){
   const th=node('th',s.name||s.colour)
   th.title=playerLabel(s)
   th.scope='col'
   th.prepend(node('span',String(s.rank)))
   th.style.setProperty('--seat',hues[s.colour])
   head.append(th)
 }
 const body=table.createTBody()
 const lines=ranked.some(s=>s.role==='Captain')?[...categories,['hidden','Hidden Fear']]:categories
 const scoring='lantern' in ranked[0].points?[...lines.slice(0,2),['lantern','Lantern'],...lines.slice(2)]:ranked[0].spider?[...lines,['dark','Dark tablets'],['altars','Altars']]:[...lines]
 if(ranked.some(s=>s.points.objectives!==undefined))scoring.push(['objectives','Objectives'])
 for(const [key,name] of scoring){
   const row=body.insertRow(),label=node('th',name)
   label.scope='row'
   row.append(label)
   for(const s of ranked){
     const n=s.points[key]??0
     row.append(node('td',vp(n),n<0?'negative':n===0?'zero':''))
   }
 }
 const foot=table.createTFoot().insertRow()
 foot.append(node('th','Total VP'))
 for(const s of ranked)foot.append(node('td',vp(s.total),s.rank===1?'winner':''))
 return table
}
function breakdown(g,s,hues,inspect){
 const p=g.players[s.seat-1],details=node('details','','scoreDetail')
 const title=node('summary',playerLabel(s)+(s.role?' · '+s.role:'')+' · '+vp(s.total)+' VP')
 title.style.setProperty('--seat',hues[s.colour])
 details.append(title)
 function part(label,formula,value){
   const line=node('div','','scoreLine')
   const text=node('div')
   text.append(node('b',label),node('div',formula,'sub'))
   line.append(text,node('strong',vp(value)+' VP',value<0?'negative':''))
   details.append(line)
 }
 function component(id,label,note,points){
   const b=node('button','','scorePiece')
   if(art[id]){
     const image=node('img')
     image.src=art[id]
     image.alt=''
     b.append(image)
   }
   const text=node('span',label)
   text.append(node('span',note,'sub'))
   b.append(text,node('b',points+' VP'))
   b.onclick=()=>inspect(id,label,note+' · '+points+' VP')
   details.append(b)
 }
 const points=s.points
 if(s.spider){
   const {used,rate,won}=s.spider
   part('Dark tablets',used+' placed × '+(rate?'−'+rate:'0')+' VP after returning unused tablets',points.dark)
   part('Altar majorities',won.length?'Won or tied on '+won.join(', '):'No majorities',points.altars)
 }
 if(g.owl)part('Lantern',p.lantern===null?'Not placed':p.lantern?'Row '+p.lantern:'Camp',points.lantern)
 part('Magnifying glass',p.passage!=null?'Passage '+(p.passage+1)+' · Row '+p.glass:s.arrival?'Lost Temple · arrival '+(arrivalsFor(p).indexOf(s.arrival)+1):'Row '+p.glass,points.glass)
 part('Notebook','Row '+bookPosition(p),points.book)
 if(p.templeTiles.length)part('Temple tiles',p.templeTiles.join(' + '),points.temple)
 if(p.rival){
   part('Idols',p.rival.unique.length+' unique · '+(p.idols-p.rival.unique.length)+' face down'+(p.rival.bonus?' · purple bonus':''),points.idols)
   if(g.options.solo.goals)part('Objectives',g.solo.awards.map(a=>'Round '+a.round+' · '+a.points).join(' / ')||'None',points.objectives)
 }else part('Idols',p.idols+' in reserve · '+s.slotted+' slotted · 3 VP each',points.idols)
 if(p.offered)details.append(node('p','Idols on pedestals · '+p.offered+' excluded from scoring','sub'))
 if(p.sacrificed)details.append(node('p','Idols removed · '+p.sacrificed+' excluded from scoring','sub'))
 if(!p.rival)part('Empty slots',s.empty.join(' + ')||'All slots filled',points.empty)
 for(const w of p.won)component(w.id,(w.id.startsWith('tp-')?'Twisted Paths guardian '+(Number(w.id.at(-1))+1):w.id.startsWith('me-')?'Missing Expedition guardian '+(Number(w.id.at(-1))+1):w.id.startsWith('el-')?'Expansion guardian '+(Number(w.id.at(-1))+1):'Guardian '+(Number(w.id.slice(8))+1)),p.rival?'Overcome':w.used?'Boon used':'Boon unused',5)
 for(const c of s.cards)component(c.id,c.name,(c.type==='item'?'Item':'Artefact')+' · '+zoneName[c.zone],c.points)
 part('Fear cards',Object.entries(s.fearZones).map(([z,n])=>zoneName[z]+' '+n).join(' · '),points.fear)
 if(p.role==='Captain')component(hiddenFear,'Hidden Fear',points.hidden?'Still in the expedition':'Exiled',points.hidden)
 if(p.ritual)part('Ritual pile',fearCount(p.ritual.cards,p.ritual.tiles),0)
 if(p.fearTiles)part('Fear tiles',p.fearTiles+' × −2',points.tiles)
 const r=g.returns?.[s.seat-1]
 if(r&&(r.cards||r.tiles||r.blocked)){
   const note=r.blocked?'War Mask prevented guardian Fear.':'Already included above · '+r.cards+' Fear cards and '+r.tiles+' Fear tiles on return.'
   details.append(node('p',note,'sub'))
 }
 return details
}
export function showResults(g,hues,inspect){
 const dialog=document.querySelector('#results'),box=dialog.querySelector('section')
 const results=finalResults(g)
 const title=node('h2',headline(results))
 title.id='outcome'
 box.replaceChildren(node('small',trackFor(g).name.toUpperCase()+'  /  ROUND V  /  SEED '+g.seed),title,
   node('p',reasonText(results),'decision'),comparison(results.ranked,hues),
   node('h3','Score breakdown'),node('p','Open an expedition to check its points. Select a card or guardian to inspect it.','sub'))
 for(const s of results.ranked)box.append(breakdown(g,s,hues,inspect))
 dialog.showModal()
 dialog.scrollTop=0
}
