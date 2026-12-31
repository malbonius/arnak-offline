// Expedition Leaders, pp. 4–9. The original scan positions are stable IDs.
export const roles=['Captain','Falconer']
export const leaderCards=Object.fromEntries([
 ['Piloting','plane'],['Transmission','ship'],['Hidden Fear','boot'],['Funding','car'],
 ['Funding','car'],['Tracking','ship'],['Animal Bond','ship'],['Falconry','car']
].map(([name,travel],i)=>['el-starter-'+(8+i),{name,travel,role:roles[Math.floor(i/4)]}]))
export const hiddenFear='el-starter-10'
export const capacity=p=>p.role==='Captain'?3:2
export const placed=p=>capacity(p)-p.archaeologists-Number(!!p.specialist)
export const roleArt=p=>'el-role-'+p.role.toLowerCase()
export const blueBenefit=p=>p.role==='Captain'?'1 compass and 1 plane':'1 compass and advance the eagle'
export function fly(p){
 p.eagle=Math.min(4,p.eagle+1)
}
export function blue(p,g,api){
 api.change(g,'compass')
 if(p.role==='Captain')p.travelPool.push('plane')
 else fly(p)
}
export function initialise(p,role){
 p.role=role
 p.slots=Array(4).fill(null)
 if(role==='Captain'){
   p.archaeologists=3
   p.specialist=false
   p.grey=null
 }else p.eagle=1 // Flight at the start of round I.
}
// The grey figure is the last available figure to leave the tent.
export function deploy(p,where){
 if(p.role==='Captain'&&!p.grey&&p.archaeologists===1)p.grey=where
 p.archaeologists--
}
export function moveFigure(p,from,to=null){
 if(p.grey===from)p.grey=to
}
export function exileCard(g,p,c,api){
 if(c.type==='fear'){g.fear++;return}
 g.exile.push(c.id)
 if(c.id===hiddenFear){
   api.fear(g,p)
   api.change(g,'compass')
   api.log(g,'Hidden Fear exiled · gained Fear and 1 compass')
 }
}
export function starterActions(g,p,api,add,interrupt){
 for(const c of p.hand){
   const d=leaderCards[c.id]
   if(!d)continue
   const play=(key,label,apply)=>add('leader:'+key+':'+c.id,d.name+' · '+label,()=>{
     p.play.push(api.take(p.hand,c.id))
     apply()
   },c.id,true)
   const gain=k=>play(k,'Gain 1 '+k,()=>api.change(g,k))
   switch(d.name){
   case 'Funding':gain('coin');break
   case 'Piloting':
     gain('compass')
     if(p.coin)play('planes','Pay 1 coin for 2 planes this turn',()=>{
       api.change(g,'coin',-1);p.travelPool.push('plane','plane')
     })
     break
   case 'Transmission':
     for(const k of ['coin','compass','tablet'].slice(0,placed(p)))gain(k)
     break
   case 'Falconry':
     gain('compass')
     play('fly',p.eagle<4?'Advance the eagle':'Eagle already at the end · no advance',()=>fly(p))
     break
   case 'Tracking':
     play('track','Gain 1 compass and choose from two guardians on discovery this turn',()=>{
       api.change(g,'compass');p.tracking=true
     })
     break
   case 'Animal Bond':
     gain('coin')
     if(p.won.length)play('exile','Exile a card',()=>interrupt(g,'exile'))
     if(p.won.length>=3)play('bond','Gain 1 coin and advance the eagle',()=>{
       api.change(g,'coin');fly(p)
     })
     break
   }
 }
}
export function eagleActions(g,p,api,add,begin,activate){
 if(!p.eagle)return
 const reward=(n,text,apply,image,site='')=>add('eagle:'+n+site,'Return eagle · '+text,()=>{
   p.eagle=0
   if(n>=3)begin(g)
   apply()
 },image,n<3)
 reward(1,'Gain 1 coin',()=>api.change(g,'coin'),'coin')
 if(p.eagle>=2)reward(2,'Gain 1 tablet and 1 plane this turn',()=>{
   api.change(g,'tablet');p.travelPool.push('plane')
 },'tablet')
 if(g.main||g.pending)return
 g.sites.forEach((s,i)=>{
   if(!s.tile||p.eagle<s.level+2)return
   reward(s.level+2,'Activate site '+(i+1)+' · '+api.describe(api.sites[s.tile]),()=>{
     g.lastSite=i;activate(g,api,s)
   },s.tile,':'+i)
 })
}
