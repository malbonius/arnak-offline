import {registerTwisted} from './twisted-art.mjs'
import {registerMissing} from './missing-art.mjs'
import {baseSheets} from './base-sheets.mjs'
import {sizes} from './sizes.mjs'
import {cards} from './engine/cards.mjs'
import {goldRegions} from './gold-art.mjs'

export const roles=['Captain','Falconer','Baroness','Professor','Explorer','Mystic']
export const expansionIdols={tablet:1,exile:1,fearArrowhead:2}
export const sets={
 base:{name:'Base game',parts:{},sources:{}},
 el:{name:'Expedition Leaders',parts:{},sources:{}},
 me:{name:'The Missing Expedition',parts:{},sources:{}},
 ss:{name:'Surprise Shipment',parts:{},sources:{}},
 pr:{name:'Promo cards',parts:{},sources:{}},
 tp:{name:'Twisted Paths',parts:{},sources:{}}
}
const range=n=>Array.from({length:n},(_,i)=>i)
function file(set,name,dim){
 const src={name,dim,ids:[]}
 set.sources[name.toLowerCase()]=src
 return (id,label,group,output=dim,rect=null)=>{
   if(set.parts[id])throw Error('Repeated artwork ID')
   set.parts[id]={id,label,group,output,rect,source:name}
   src.ids.push(id)
 }
}
const {base,el}=sets
const common={'board':'Bird Temple','supply':'Supply board','back':'Card back','block':'Blocking tile','staff':'Moon staff'}
const readable=id=>common[id]||id.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^(.)/,c=>c.toUpperCase())
for(const [name,[dim,ids,grid]] of Object.entries(baseSheets)){
 const add=file(base,name,dim)
 ids.forEach((id,i)=>{
   if(!id)return
   const numbered=/^(assistant|idol|guardian|bonus|site1-|site2-)(\d+)$/.exec(id)
   const card=cards.item[id]||cards.artefact[id]
   let label=card||readable(id)
   if(numbered)label=({assistant:'Assistant',idol:'Idol',guardian:'Guardian',bonus:'Research bonus','site1-':'Level I site','site2-':'Level II site'})[numbered[1]]+' '+(+numbered[2]+1)
   if(/^(red|blue|green|yellow)\d$/.test(id))label=readable(id.slice(0,-1))+' · '+['Funding · car','Funding · ship','Exploration · car','Exploration · ship'][+id.at(-1)]
   let rect=null
   if(grid){
     const [cols,w,h,offset,x=0,y=0,cw=w,ch=h]=grid,j=i+offset
     rect=[j%cols*w+x,Math.floor(j/cols)*h+y,cw,ch]
   }
   const group=card?(cards.item[id]?'Items':'Artefacts'):id.startsWith('assistant')?'Assistants':numbered?'Sites and tokens':grid?'Starting cards':'Boards and pieces'
   add(id,label,group,sizes[id],rect)
 })
}
file(base,'snake temple.jpg',[2786,3921])('snake','Snake Temple','Boards and pieces')
file(base,'researchTokenBack.webp',null)('researchBack','Research token back','Sites and tokens')
const gold=file(base,'assistantsGold.webp',[1605,1506])
goldRegions.forEach((rect,i)=>gold('gold-assistant'+i,'Gold assistant '+(i+1),'Assistants',[401,502],rect))
const leaders=[
 'Mystic · Divine Guidance','Mystic · Meditation','Mystic · Worldly Goods','Mystic · Blindsight',
 'Professor · Funding','Professor · Linguistics','Professor · Preservation','Professor · Arnakology',
 'Captain · Piloting','Captain · Transmission','Captain · Hidden Fear','Captain · Funding',
 'Falconer · Funding','Falconer · Tracking','Falconer · Animal Bond','Falconer · Falconry',
 'Explorer · Hike','Explorer · Scouting','Explorer · Cartography','Explorer · Funding',
 'Baroness · Resourcefulness','Baroness · Research Notes','Baroness · Connections'
]
const items='Tool Box|Cat|Army Belt|Shovel|Camera|Sieve|Coffee|Parachute|Landing Net|Crowbar|Iron Rations|Airship|Little Monkey|Hammock|First Aid Kit|Fountain Pen|Hand Lens|Goat'.split('|')
const relics='Cape of Dawn|Friendship Medallion|Guardian’s Lute|Cursed Idol|Guardian’s Fang|Rod of Division|Divine Riders|Stone Key (replacement)|Pedestal|One-Eyed Statue|Pathfinder’s Hat|Ruby Candleholder'.split('|')
function sheet(name,dim,cols,w,h,output,group,prefix,labels){
 const add=file(el,name,dim)
 labels.forEach((label,i)=>add('el-'+prefix+i,label,group,output,[i%cols*w,Math.floor(i/cols)*h,w,h]))
}
sheet('itemsEL.jpg',[6320,1764],10,632,882,[524,731],'Items','item-',items)
sheet('artifactsEL.jpg',[6320,1764],10,632,882,[524,731],'Artefacts','artefact-',relics)
sheet('leaderCards.png',[7400,7280],10,740,1040,[524,736],'Starting cards','starter-',leaders)
sheet('guardiansEL.png',[3610,1444],5,722,722,[440,440],'Guardians and sites','guardian-',range(5).map(i=>'Guardian '+(i+1)))
sheet('siteTileLevel1EL.png',[3612,1524],6,602,762,[440,557],'Guardians and sites','site1-',range(5).map(i=>'Level I site '+(i+1)))
sheet('siteTileLevel2EL.png',[2166,1644],3,722,822,[440,501],'Guardians and sites','site2-',range(3).map(i=>'Level II site '+(i+1)))
for(const side of ['','Gold'])sheet('assistantsEL'+side+'.jpg',[1605,1004],4,401,502,[401,502],'Assistants',side?'gold-assistant':'assistant',range(4).map(i=>(side||'Silver')+' · '+(i===3?'Miner (replacement)':'Assistant '+(i+1))))
for(const role of roles){
 const id=role.toLowerCase()
 const width=id==='mystic'?1270:980
 file(el,id+(id==='mystic'?'.jpg':'.png'),[1270,328])('el-board-'+id,role,'Leader boards',[width,328],width===980?[0,0,width,328]:null)
 const front=file(el,id+'Aid1.jpg',[1028,1440])
 front('el-aid-'+id+'-1',role+' · front','Reference cards')
 front('el-role-'+id,role,'Role tokens',[188,188],[800,28,188,188])
 file(el,id+'Aid2'+(id==='baroness'?'.png':'.jpg'),[1028,1440])('el-aid-'+id+'-2',role+' · back','Reference cards')
}
for(const colour of ['Blue','Green','Red','Yellow']){
 file(el,'dayTent'+(colour==='Red'?'Orange':colour)+'.jpg',[800,300])('el-day-'+colour,colour+' · day','Tents')
 file(el,'tent'+colour+'.png',[1024,442])('el-night-'+colour,colour+' · night','Tents',[640,276])
}
const raw='httpssteamusercontentaakamaihdnetugc'
for(const [name,dim,id,label,group,out] of [
 [raw+'10605138290840159120BC0A74F94B312421BF7B4B788DC50F7117135BA3.png',[1489,2076],'artefact-12','Stone Candleholder','Artefacts',[524,731]],
 [raw+'186280646373224223211878151AA3A37E489E0B9A11374450BE9FB11A6.png',[632,882],'starter-23','Baroness · Special Delivery','Starting cards',[524,731]],
 [raw+'18628064637322421839DD976A39F06C1C02E05853E8490CE85A9331876.png',[632,882],'delivery-back','Special Delivery · back','Reference cards',[524,731]],
 ['playerAid1.jpg',[906,1269],'reference-1','Player aid · front','Reference cards'],
 ['playerAid2.jpg',[907,1269],'reference-2','Player aid · back','Reference cards'],
 ['playerGrey.jpg',[766,328],'grey','Grey player board','Reference cards'],
 ['researchLizard.jpg',[950,2705],'lizard','Lizard Temple','Research tracks'],
 ['researchMonkey.jpg',[950,2705],'monkey','Monkey Temple','Research tracks'],
 ['moonStaffRed.png',[454,1299],'staff','Red moon staff','Special pieces',[240,687]],
 ['eagle.png',[272,324],'eagle','Eagle','Special pieces'],
 ['suitcase.png',[722,692],'suitcase','Suitcase','Special pieces',[440,422]],
 ...['Compass','Coin','Free'].map((v,i)=>['snack'+(i+1)+'.png',[292,368],'snack-'+i,v+' snack','Special pieces'])
])file(el,name,dim)('el-'+id,label,group,out)
const idols=file(el,'idols.png',[1332,542])
for(const [i,label] of [[2,'Tablet × '+expansionIdols.tablet],[3,'Exile × '+expansionIdols.exile],[6,'Fear + arrowhead × '+expansionIdols.fearArrowhead]])
 idols('el-idol-'+i,label,'Additional idols',[222,271],[i%6*222,Math.floor(i/6)*271,222,271])

registerMissing(sets.me,file)
registerTwisted(sets.tp,file)
import {registerShipment} from './engine/shipment.mjs'
registerShipment(sets,file)


// Original filenames in rival.zip identify the back as well as the face.
sets.solo={name:'Solo rival',parts:{},sources:{}}
file(sets.solo,'Left1.png',[528,790])('solo-guardian-red','Guardian · red','Base game')
file(sets.solo,'Left2.jpg',[530,787])('solo-artefact-red','Artefact · red','Base game')
file(sets.solo,'Left3.jpg',[530,787])('solo-discover-red','Discover · red','Base game')
file(sets.solo,'Left4.png',[527,790])('solo-compass','Compass','Base game')
file(sets.solo,'Left5.png',[528,790])('solo-arrowhead','Arrowhead','Base game')
file(sets.solo,'Left6.jpg',[530,787])('solo-artefact-green','Artefact · green','Base game')
file(sets.solo,'Left7.png',[528,790])('solo-guardian-green','Guardian · green','Base game')
file(sets.solo,'Left8.jpg',[530,787])('solo-discover-green','Discover · green','Base game')
file(sets.solo,'LeftBack.png',[528,788])('solo-back','Decision arrow','Base game')
file(sets.solo,'Right1.jpg',[532,787])('solo-coin','Coin','Base game')
file(sets.solo,'Right2.jpg',[530,787])('solo-item-green','Item · green','Base game')
file(sets.solo,'Right3.png',[528,790])('solo-research-red','Research · red','Base game')
file(sets.solo,'Right4.jpg',[530,787])('solo-item-red','Item · red','Base game')
file(sets.solo,'Right5.jpg',[532,787])('solo-tablet','Tablet','Base game')
file(sets.solo,'Right6.jpg',[530,787])('solo-jewel','Jewel','Base game')
file(sets.solo,'Right7.jpg',[530,787])('solo-research-green','Research · green','Base game')
file(sets.solo,'LeftPurple1.png',[527,789])('solo-artefact-purple','Artefact · purple','Purple actions')
file(sets.solo,'LeftPurple2.png',[528,789])('solo-discover-purple','Discover · purple','Purple actions')
file(sets.solo,'LeftPurple3.png',[528,791])('solo-guardian-purple','Guardian · purple','Purple actions')
file(sets.solo,'RightPurple1.jpg',[530,787])('solo-item-purple','Item · purple','Purple actions')
file(sets.solo,'RightPurple2.png',[528,791])('solo-research-purple','Research · purple','Purple actions')
file(sets.solo,'ObjectiveBack.png',[530,790])('solo-goal-back','Objective back','Rival objectives')
const objectives=file(sets.solo,'Objectives.jpg',[1590,1580])
for(const [i,id] of ['artefact','discover','research','workers','item'].entries()){
 objectives('solo-goal-'+id,'Objective · '+id,'Rival objectives',[530,790],[i%3*530,Math.floor(i/3)*790,530,790])
}
file(sets.solo,'httpssteamusercontentaakamaihdnetugc12447371219011620919A8EA38364B86197E5604F034FC5869A398DFB043.png',[1004,1569])('solo-spider','Spider Temple','Twisted Paths')
file(sets.solo,'httpssteamusercontentaakamaihdnetugc17705355663893808903A2D85F65ED98F9A256D3AD833495790900A659BC.png',[1004,1569])('solo-owl','Owl Temple','Twisted Paths')
sets.solo.sources[sets.solo.parts['solo-tablet'].source.toLowerCase()].alias='httpssteamusercontentaakamaihdnetugc1036866634213407487388557E0964F70EA1175FE2FD2B902E37A93F856B.jpg'
sets.solo.sources[sets.solo.parts['solo-artefact-red'].source.toLowerCase()].alias='httpssteamusercontentaakamaihdnetugc1041642404144943537997DA1EDD58427385D9357258F03F1AEA230F50F1.jpg'
sets.solo.sources[sets.solo.parts['solo-discover-green'].source.toLowerCase()].alias='httpssteamusercontentaakamaihdnetugc1065229209060542197832E66A8C29F3557C2D69449537BA3CF2A80A9948.jpg'
sets.solo.sources[sets.solo.parts['solo-research-red'].source.toLowerCase()].alias='httpssteamusercontentaakamaihdnetugc12629583847167008346FBBCD3796468F24386CA423185EF83D50AE4D86C.png'
sets.solo.sources[sets.solo.parts['solo-discover-red'].source.toLowerCase()].alias='httpssteamusercontentaakamaihdnetugc1303692420456319399243CF8D0F406E2DDF41497BACC082A6BB5EACB89B.jpg'
sets.solo.sources[sets.solo.parts['solo-jewel'].source.toLowerCase()].alias='httpssteamusercontentaakamaihdnetugc14716263591539530334C4DAB67C720390C2B511FE694031777A6C5FB6D2.jpg'
sets.solo.sources[sets.solo.parts['solo-guardian-green'].source.toLowerCase()].alias='httpssteamusercontentaakamaihdnetugc148433043783827195878AB8D56563BE244DCF6AAC158B47B97F77F211AB.png'
sets.solo.sources[sets.solo.parts['solo-item-green'].source.toLowerCase()].alias='httpssteamusercontentaakamaihdnetugc151450280381560564404C288E2A717F573B98D60738359071A1AC2D75EA.jpg'
sets.solo.sources[sets.solo.parts['solo-item-red'].source.toLowerCase()].alias='httpssteamusercontentaakamaihdnetugc164935566311843532727B12F189D50940EDC5A8AEA4FB738D096F77382C.jpg'
sets.solo.sources[sets.solo.parts['solo-guardian-red'].source.toLowerCase()].alias='httpssteamusercontentaakamaihdnetugc169155496826844094642E9C4757EB9CA9C3C1660F9E824A2906CFA61C8A.png'
sets.solo.sources[sets.solo.parts['solo-arrowhead'].source.toLowerCase()].alias='httpssteamusercontentaakamaihdnetugc175686222417962731971E5561AD0365889DD07D72D01833A811AF4F280F.png'
sets.solo.sources[sets.solo.parts['solo-back'].source.toLowerCase()].alias='httpssteamusercontentaakamaihdnetugc17629000332763449941D767A9A68080C40F851D505175201EECC70D359F.png'
sets.solo.sources[sets.solo.parts['solo-research-green'].source.toLowerCase()].alias='httpssteamusercontentaakamaihdnetugc17891985207437593071FD58C2D90EE2A571F5A4A9573057959C49300D12.jpg'
sets.solo.sources[sets.solo.parts['solo-artefact-green'].source.toLowerCase()].alias='httpssteamusercontentaakamaihdnetugc1825713502156197254149D7F84212A43416AF1B87399A8CEFF04A5CF2BE.jpg'
sets.solo.sources[sets.solo.parts['solo-compass'].source.toLowerCase()].alias='httpssteamusercontentaakamaihdnetugc95661921752232545157EF4567C46FD111CFB67C9DAC15F8AF32C79B2B1.png'
sets.solo.sources[sets.solo.parts['solo-coin'].source.toLowerCase()].alias='httpssteamusercontentaakamaihdnetugc98227001692470796153E2048468BAFF9E43170F61199A9AEC703B9BEE3.jpg'
