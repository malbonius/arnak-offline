// Printed order within each source folder. The source stems retain spelling in the user's ZIP.
// [stem, title, price, VP, effect, travel (items), timing]
const items=[
 ['buggy','Buggy',2,2,'car compass','car car','free'],
 ['calendar','Calendar',2,1,'seasons','ship ship'],
 ['crossbow','Crossbow',3,2,'crossbow','car'],
 ['diggingKnife','Digging Knife',2,1,'arrowhead','car','free'],
 ['fancyTea','Fancy Tea Set',2,2,'refresh','ship'],
 ['glider','Glider',2,1,'plane compass','plane plane','free'],
 ['hammer','Hammer',1,1,'exile coin','ship'],
 ['idolResearch','Idol Research',3,1,'idolBenefit','ship'],
 ['kitten','Kitten',1,1,'cat','car'],
 ['llama','Llama',4,2,'coin draw upgrade','car car'],
 ['metalDetector','Metal Detector',3,2,'coin coin coin','car car','free'],
 ['motorboat','Motorboat',2,2,'ship compass','ship ship','free'],
 ['plasterCasting','Plaster Casting',3,1,'compass tablet casting','car'],
 ['puppy','Puppy',2,1,'dog','ship'],
 ['ropeLadder','Rope Ladder',4,2,'ladder','car ship'],
 ['shippingCrate','Shipping Crate',3,1,'crate bottom','ship ship'],
 ['stewPot','Stew Pot',2,1,'stew','ship'],
 ['stoneRubbing','Stone Rubbing',2,1,'compass tablet','car','free'],
 ['surveyorSet','Surveyor’s Set',2,2,'survey','ship ship'],
 ['thermometer','Thermometer',2,1,'thermometer','car']
]
const artefacts=[
 ['alabasterStatue','Alabaster Statue',3,2,'alabaster'],
 ['beadsMourning','Beads of Mourning',3,1,'mournUpgrade'],
 ['charmersFlute','Charmer’s Flute',3,2,'flute'],
 ['coinsofMourning','Coins of Mourning',3,2,'mournCoin'],
 ['cursedRunes','Cursed Runes',3,2,'tablet tablet recoverFear'],
 ['finsTelkal','Fins of Telkal',2,2,'ship ship extraAction'],
 ['footprintsArtan','Footprints of Artan',2,2,'car car extraAction'],
 ['goldenWing','The Golden Wing',4,2,'coin coin coin wing'],
 ['grandTribute','Grand Tribute Altar',4,1,'jewel'],
 ['greaterTributeAlter','Greater Tribute Altar',3,1,'arrowhead'],
 ['guardianMaw','Guardian’s Maw',4,2,'maw'],
 ['lesserTribute','Lesser Tribute Altar',2,1,'bottom'],
 ['mirrorStone','Mirror Stone',4,2,'mirror'],
 ['obsidianFeathers','Obsidian Feathers',3,1,'draw feathers'],
 ['ominousChalice','Ominous Chalice',1,-1,'coin upgrade'],
 ['ominousMedallion','Ominous Medallion',2,-2,'convoyItem'],
 ['ominousWarpaint','Ominous Warpaint',2,-3,'club'],
 ['pathfrinderMantle','Pathfinder’s Mantle',4,2,'mantle'],
 ['ritualIncense','Ritual Incense',3,1,'draw coconut'],
 ['rubyPedestal','Ruby Pedestal',3,2,'pedestalRuby'],
 ['runechime','Runechime',2,1,'tablet restoreBoon'],
 ['sistrum','Sistrum',3,1,'arrowhead restoreBoon'],
 ['stonesMourning','Stones of Mourning',3,1,'mournTablet'],
 ['suntoneAmulet','Sunstone Amulet',3,1,'sunstone'],
 ['totemTrade','Totem of Trade',2,1,'upgrade upgrade'],
 ['turquoiseStatue','Turquoise Statue',3,1,'turquoise'],
 ['twinfacesOracle','Twin-faced Oracle',3,2,'draw bottom'],
 ['untaintedRuby','Untainted Ruby',3,2,'untainted'],
 ['waystones','Waystones',4,1,'waystones'],
 ['wingsAraAnu','Wings of Ara-Anu',2,1,'plane plane extraAction']
]
export const shipmentCards={}
function register(set,type,rows){
 rows.forEach(([stem,name,cost,points,effect,icons='plane',mode='main'],i)=>{
   const id=set+'-'+type+'-'+i
   shipmentCards[id]={id,type,name,cost,points,effect,icons,mode,currency:type==='item'?'coin':'compass',
     mixed:stem.toLowerCase().includes('tribute'),source:stem+(set==='ss'?'.webp':'.png')}
 })
}
register('ss','item',items)
register('ss','artefact',artefacts)
register('pr','item',[['rat','Rat',1,1,'rat','car ship'],['saxophone','Saxophone',4,2,'sax','ship car']])
register('pr','artefact',[['alicorn','Alicorn',2,1,'alicorn'],['soothsayersRunes','Soothsayer’s Runes',3,1,'runes']])
export const shipmentSites={'ss-site1-0':'wreck','ss-site2-0':'jewel key','ss-site2-1':'coin arrowhead key'}
export function registerShipment(sets,file){
 for(const [id,d] of Object.entries(shipmentCards))
   file(sets[id.slice(0,2)],d.source,[632,882])(id,d.name,d.type==='item'?'Items':'Artefacts')
 file(sets.ss,'replacementSite.webp',[602,762])('ss-site1-0','Crashed plane · revised','Sites')
 for(const i of [0,1])file(sets.ss,'siteTileLevel2SS'+(i+1)+'.webp',[722,822])('ss-site2-'+i,'Level II · '+(i?'Coin and arrowhead':'Jewel')+' and recover an idol','Sites')
}
export const isOminous=id=>['ss-artefact-14','ss-artefact-15','ss-artefact-16'].includes(id)
export function onExile(g,p,id,api){
 if(!isOminous(id))return
 api.fear(g,p)
 if(id==='ss-artefact-16')api.fear(g,p)
 if(id==='ss-artefact-14')api.change(g,'coin')
 api.log(g,shipmentCards[id].name+' · exile effect')
}
