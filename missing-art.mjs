// The Missing Expedition, standard game only. IDs are stable across raw scans,
// prepared packs and individual repairs. Printed names follow the supplied cards.
export const missingIdols=[
 ['Draw a card',2],['Take a 2-point temple tile',2],
 ['Refresh a guardian boon',2],['Fear and two tablets',2]
]
export const siteChapters=[1,4,2,3,5]
export const sheets=[
 [745,1040,2,['Notes on Guardians','Repaired Plane','Soda Pop','*Owl Idol','Prof. Kutil’s Diary']],
 [739,1043,2,['Radio Transceiver','Saddle','Map to the Temple']],
 [745,1041,2,['Improvised Weapon','Wicker Cart','Spectacles']],
 [752,1052,2,['Dinghy','*Guardian’s Blessing','*Mantle of Dusk']],
 [745,1042,2,['Jeweler’s Loupe','Flare Gun','*Scepter of Kar-Kal']],
 [752,1052,2,['Motorcycle','*Gong of Awakening','*Sacred Branch']],
 [739,1036,6,[
   '+Interview','+Exploration','+Reporting','+Investigation','+Marine Mechanics','+Auto Mechanics',
   '+Tinkering','+Teamwork','*Tale of the Origin','*Magnetic Ore','Calming Extract','Miner’s Helmet',
   '*Guardian Hatchling','Walking Stick','*Dark Statuette','*Stone Feather','Confused Compass','Well Bucket',
   '*Stone Calendar','Cursed Coin','*Peculiar Egg','Thoughtful Gift'
 ]]
]
// The file suffix identifies the source scan, not the printed chapter.
// Keep previous image IDs so only the missing sheet needs importing.
const fronts=[2,3,4,6,5]
export const encounterId=(chapter,i)=>'me-encounter-'+fronts[chapter-1]+'-'+i
export const encounters=[
 [1043,746,5,'Map Argument|Unstable Bridge|Mysterious Shrine|Abandoned Mine|Monkey Cave|Ransacked Campsite|Divided Loyalties|Gold!|Dark Cairn|Best Friend'],
 [1042,742,5,'Watching the Watchers|The Feathered Friend|Burial Sands|Nest|Careless Campers|Weathering the Storm|Administrative Duties|Frog Monument|Leather Map|Pictograms'],
 [1044,745,2,'Guardian of the Pool|Erstwhile Lair|Passage of Skulls|Curious Inscriptions|Entombed|Guardian Conclave|Antoinette’s Cache|Mapping the Tunnels'],
 [1052,750,5,'Abandoned Vehicle|Supply Convoy|Frequent Digs|Tranquilised Guardian|Little Thieves|Forbidden Throne|Suspicious Pit|Shadowing the Rival|Guardian’s Treasure|A Flash Flood'],
 [1044,747,5,'Markings Above|Peaceful Pool|Lucky Stumble|Alluring Waters|Silent Guardians|A Little Swim|Choose Your Path|Rushing Water|A Way Up|Nice Surprise']
]
const backs=[[1046,742],[1047,745],[1047,743],[1046,746],[1046,746]]
const assistants=[[[478,597],[476,587]],[[479,600],[481,586]],[[478,601],[480,589]],[[479,602],[480,590]]]
export function registerMissing(set,file){
 const source=(name,dim)=>file(set,name,dim)
 const single=(name,dim,id,title,group,out=dim,rect=null)=>source(name,dim)('me-'+id,title,group,out,rect)
 const pair=(a,b)=>{
   set.parts['me-'+a].reverse='me-'+b
   set.parts['me-'+b].reverse='me-'+a
 }
 const next={item:0,artefact:0,starter:0}
 for(const [index,[w,h,cols,cards]] of sheets.entries()){
   const add=source('cardSheet'+(index+1)+(index===6?'.jpg':'.png'),[cols*w,Math.ceil(cards.length/cols)*h])
   cards.forEach((text,i)=>{
     const type=text[0]==='+'?'starter':text[0]==='*'?'artefact':'item',n=next[type]++
     const label=(type==='starter'?(n<4?'Journalist · ':'Mechanic · '):'')+text.replace(/^[*+]/,'')
     add('me-'+type+'-'+n,label,{item:'Items',artefact:'Artefacts',starter:'Starting cards'}[type],
       [524,Math.round(h*524/w)],[i%cols*w,Math.floor(i/cols)*h,w,h])
   })
 }
 for(const [i,dims] of assistants.entries()){
   for(const gold of [0,1]){
     single('assistantME'+(i+1)+(gold?'Gold':'')+'.png',dims[gold],(gold?'gold-':'')+'assistant'+i,
       (gold?'Gold':'Silver')+' · Assistant '+(i+1),'Assistants')
   }
   pair('assistant'+i,'gold-assistant'+i)
 }
 ;[[851,841],[849,844],[853,840]].forEach((dim,i)=>single('guardianME'+(i+1)+'.png',dim,'guardian-'+i,
   'Guardian '+(i+1),'Guardians and sites',[550,Math.round(dim[1]*550/dim[0])]))
 siteChapters.forEach((chapter,i)=>{
   const level=i<4?1:2,j=i%4
   single('siteTileLevel'+level+'ME'+(j+1)+'.png',level===1?[602,762]:[722,822],
     'site'+level+'-'+j,'Level '+(level===1?'I':'II')+' · Encounter '+chapter,'Guardians and sites')
 })
 ;[[271,326],[267,330],[268,325],[268,322]].forEach((dim,i)=>single('idolME'+(i+1)+'.png',dim,
   'idol-'+i,missingIdols[i].join(' × '),'Idols'))
 for(const role of ['Journalist','Mechanic']){
   const key=role.toLowerCase(),group=role+' board and aids'
   single(key+'.png',[1270,328],'board-'+key,role,group)
   const aid=source(key+'Aid1.png',[1358,1902])
   aid('me-aid-'+key+'-1',role+' · front',group)
   aid('me-role-'+key,role,'Role tokens',[210,210],[1088,42,213,213])
   single(key+'Aid2.png',[1358,1902],'aid-'+key+'-2',role+' · back',group)
   pair('aid-'+key+'-1','aid-'+key+'-2')
 }
 for(let n=1;n<=4;n++){
   for(const side of ['a','b'])single('newspaper'+n+side+'.png',[579,624],
     'newspaper-'+n+side,'Newspaper '+n+' · '+side.toUpperCase(),'Newspapers')
   pair('newspaper-'+n+'a','newspaper-'+n+'b')
 }
 for(let i=1;i<=15;i++)single('article'+i+'.jpg',[279,148],'article-'+i,'Article '+i,'Articles')
 single('mechanicTile.png',[1399,1388],'wheel','Machine wheel','Machine',[1100,1102],[52,45,1296,1299])
 for(let i=1;i<=8;i++)single('goldWidget'+i+'.png',[316,255],'widget-'+i,'Gold widget '+i,'Machine')
 single('goldWidgetBack.png',[316,255],'widget-back','Gold widget · back','Machine')
 for(const gold of [false,true])single('monkeyAssistant'+(gold?'Gold':'')+'.jpg',[468,580],
   gold?'rusty-gold':'rusty','Rusty · '+(gold?'gold':'silver'),'Mechanic board and aids')
 pair('rusty','rusty-gold')
 single('researchTree.png',[1990,5668],'tree','Tree Temple','Research tracks',[1280,3646])
 single('researchWaterfall.png',[2006,5594],'waterfall','Waterfall Temple','Research tracks',[1280,3569])
 pair('tree','waterfall')
 single('waterfallTile.png',[854,302],'cataract','Waterfall tile · front','Research tracks')
 single('waterfallTileBack.png',[444,166],'cataract-back','Waterfall tile · back','Research tracks')
 pair('cataract','cataract-back')
 encounters.forEach(([w,h,cols,titles],index)=>{
   const n=index+1,scan=fronts[index],rows=titles.split('|'),group='Encounters · '+n
   // Sheet 2 has one extra column of pixels along its right edge.
   const add=source((scan===4?'encounter':'encounters')+scan+'.png',[w*cols+Number(scan===2),h*rows.length/cols])
   single('encounterCard'+n+'.png',backs[index],'back-'+n,'Encounter '+n+' · back','Encounter backs')
   rows.forEach((label,i)=>{
     const id=encounterId(n,i)
     add(id,label,group,[w,h],[i%cols*w,Math.floor(i/cols)*h,w,h])
     set.parts[id].reverse='me-back-'+n
     set.parts[id].cover='Encounter '+n+' · Card '+(i+1)
   })
 })
}
