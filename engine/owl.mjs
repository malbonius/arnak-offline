// Twisted Paths pp. 6–7. The passage is a separate space on the same row.
// Each bridge lists its source and destination ledges, numbered from the left.
const glass=[0,1,2,3,4,8,11,16,20,25]
export const owlTrack={
 name:'Owl Temple',
 travel:['car','car','ship','ship','boot boot','car','ship','plane','car car','boot plane','car ship','ship ship'],
 paths:[
  [[0,0],[0,1]],[[0,0],[0,1],[1,1]],[[0,0],[1,0],[1,1]],[[0,0],[1,0]],
  [[0,0],[0,1]],[[0,0],[0,1],[1,1],[1,2]],[[0,0],[1,0],[1,0],[2,0]],
  [[0,0],[0,1]],[[0,0],[1,0]]
 ],
 bridges:[
  ['compass arrowhead','jewel'],
  ['compass tablet tablet','jewel','tablet arrowhead'],
  ['tablet arrowhead','tablet arrowhead','discard tablet tablet'],
  ['jewel','jewel'],['boot compass idol','tablet tablet jewel'],
  ['coin compass arrowhead','discard jewel','discard jewel','boot coin arrowhead'],
  ['compass tablet tablet arrowhead','compass tablet tablet arrowhead','arrowhead jewel','arrowhead jewel'],
  ['compass jewel','coin compass tablet tablet'],['tablet arrowhead arrowhead','tablet tablet jewel']
 ],
 bonuses:[[],[3,5],[],[],[],[2,5,2],[2,4],[],[2,3]],shared:[7,9],
 scores:{glass,lantern:glass,book:[0,0,1,1,2,7,9,12,16,18]},
 rows:{
   glass:['coin','coinOrCompass','rotate','compass','draw','refresh','restoreBoon','compass','templeBuy'],
   lantern:['lantern','train','draw coin','exile compass','refresh','compass upgrade','restoreBoon restoreBoon','compass compass','throneBuy'],
   book:['train','coin coin','train','train','compass','draw coin','arrowhead','upgrade','freeArtefact']
 },
 costs:['tablet tablet','jewel','arrowhead']
}
export const owlCamps=['coin copyIdol','compass compass','tablet tablet','fear coin arrowhead','campTrade']
export const owlCampNames=['Coin and use a face-up idol','Two compasses','Two tablets','Fear, coin and arrowhead','Discard for a jewel']
export const owlTravel=['car','car','boot boot','ship','ship']
// [row, column, cost, points, minimum seats]. Zero points denotes a face-down idol.
export const passages=[
 [3,0,'turnBoon',1],[4,0,'boot',1],[5,0,'tablet',1],[7,0,'coin arrowhead',5],
 [9,0,'plane',0,3],[9,0,'plane',0]
]
export const ledgeTiles=[
 [1,0,'tablet',1],[1,1,'compass',1],[2,1,'jewel',5],
 [3,0,'boot arrowhead',5],[3,1,'arrowhead jewel',10],[4,0,'tablet arrowhead jewel',10,3],
 [5,0,'plane',1],[5,1,'plane arrowhead',5],[6,1,'tablet tablet tablet jewel',10],
 [8,0,'tablet jewel',5],[8,1,'arrowhead arrowhead',5]
]
export const prize=points=>points?points+' VP tile':'Face-down idol'
export const owlArt=points=>points?'tp-tile-'+points:'idolTokenBack'
export const owlHeight=p=>Math.max(p.glass,p.lantern??0,p.book)
export function owlTemple(n){
 const stack=n===4?3:2
 return [...[10,5,5,1,0,1].map((points,i)=>({points,count:i<3?1:stack})),
  ...ledgeTiles.map(([,,,points,min=2])=>({points,count:Number(n>=min)}))]
}
export function owlLedge(row,col){
 if(!row)return 'Camp'
 const size=1+Math.max(...owlTrack.paths[row-1].map(x=>x[1]))
 return 'Row '+row+' · '+(size===1?'Shared ledge':size===2?['Left','Right'][col]:['Left','Centre','Right'][col])
}
export function owlSpace(g,row,col){
 const t=owlTrack,shared=t.shared.includes(row),indices=t.indices[row-1],index=indices[col]
 const face=shared?null:g.research[index]?.face
 const info={row,col,index,face,choices:shared?indices.filter(i=>g.research[i]):[]}
 for(const token of ['glass','book','lantern']){
   info[token]=t.rows[token][row-1]
   info[token+'VP']=t.scores[token][row]
 }
 return info
}
export function owlStack(g,col){
 const body=ledgeTiles[col-6]
 const {points,count}=g.temple[col]
 const cost=body?body[2]:owlTrack.stacks[col]
 const place=body?owlLedge(...body):'Summit'+(points===5||points===1?(col===1||col===3?' left':' right'):'')
 return {stack:true,col,points,count,cost,label:prize(points)+' · '+place}
}
export function owlRoutes(g,p,op,offer){
 for(const token of ['glass','lantern','book']){
   if(op==='journal'&&token!=='book'||token==='glass'&&p.passage!=null||token==='lantern'&&p.lantern==null)continue
   const level=p[token]+1,from=p[token+'Col']||0
   if(token==='book'&&level>Math.max(p.glass,p.lantern||0)+Number(p.role==='Journalist'))continue
   if(level<=9)owlTrack.paths[level-1].forEach(([source,col],i)=>{
     if(source===from)offer(owlSpace(g,level,col),token,level,owlTrack.bridges[level-1][i],i)
   })
   if(token==='glass')passages.forEach(([row,col,cost,points,min=2],i)=>{
     if(p.glass!==row||col!==from||g.players.length<min||g.owl.passages[i]!==null)return
     offer({passage:i,row,col,points,label:'Passage '+(i+1)+' · '+prize(points),choices:[]},token,row,cost)
   })
 }
 if(op==='journal')return
 g.temple.forEach(({points,count},col)=>{
   if(!count)return
   const body=ledgeTiles[col-6]
   if(body){
     const [row,c]=body
     if(!['glass','book','lantern'].some(k=>!(k==='glass'&&p.passage!=null)&&p[k]===row&&p[k+'Col']===c))return
   }else if(owlHeight(p)<(points===10?9:points===5?7:5))return
   const info=owlStack(g,col)
   offer(info,'tiles',0,info.cost)
 })
}
export function takeOwlPrize(g,p,r,api){
 if(r.stack){
   g.temple[r.col].count--
   if(g.solo)g.solo.marks=g.solo.marks.filter(i=>i!==r.col)
 }
 else{
   g.owl.passages[r.passage]=g.active
   p.passage=r.passage
   p.lantern=0
   api.log(g,'Passage '+(r.passage+1)+' · Glass stays on row '+p.glass+' · Lantern starts at camp')
 }
 if(!r.points){p.idols++;return}
 p.templeTiles.push(r.points)
 if(p.templeTiles.length%2===0){
   p.slots.push(null)
   api.log(g,'Two Owl tiles · New standard idol slot · No VP lost when filled')
 }
}
