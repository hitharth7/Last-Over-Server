const questions=typeof module==='undefined'?bank:require('./bank').bank
const rotation=questions.flatMap((q,id)=>q.group?[id]:[])
function choose(state,random=Math.random){
 const selected=[],recent=state.recent||[]
 const pool=state.pool?.length?state.pool:rotation.slice()
 const recentTeams=new Set(recent.slice(-12).map(id=>questions[id].team))
 // The six groups have equal sizes, so each runs out on the same over.
 const groups=['ipl','recent','throwback','classic']
 for(let i=groups.length-1;i>0;i--){
  const j=Math.floor(random()*(i+1))
  const tmp=groups[i];groups[i]=groups[j];groups[j]=tmp
 }
 groups.unshift('opener')
 groups.splice(3+Math.floor(random()*3),0,'challenge')
 for(const group of groups){
  let best=-Infinity,k=-1
  pool.forEach((id,i)=>{
   const q=questions[id]
   if(q.group!==group)return
   let value=random()*2
   for(const j of selected){
    const other=questions[j]
    if(other.type===q.type)value-=1
    if(other.team===q.team)value-=25
    if(other.tag===q.tag)value-=26
    if(other.players.some(p=>q.players.includes(p)))value-=0.5
   }
   if(recent.includes(id))value-=200
   if(recentTeams.has(q.team))value-=3
   if(value>best){best=value;k=i}
  })
  if(k<0)throw Error('Missing question group: '+group)
  selected.push(pool.splice(k,1)[0])
 }
 state.pool=pool;state.recent=[...recent,...selected].slice(-60)
 return selected
}
// Smooth low-volume counts toward an initial estimate. Player frequencies
// across other questions provide a signal even on a previously unseen prompt.
function rate(counts,id,player){
 let q=questions[id],local=counts.byQ[id]||{},sample=0
 for(const n of q.players)sample+=local[n]||0
 const prior={1:8,2:4,3:2,4:1,6:.48}
 const weights=q.players.map(n=>prior[q.base[n]]*(1+Math.min(10,Math.log2(1+(counts.all[n]||0)))))
 const index=q.players.indexOf(player),p=weights[index]/weights.reduce((a,b)=>a+b,0)
 const chosen=local[player]||0
 let ratio=(chosen+8*p)/(sample+8)*q.players.length
 let value=ratio>=1.95?1:ratio>=1.14?2:ratio>=.72?3:ratio>=.39?4:6
 return {value:counts.total?value:q.base[player],sample,chosen,total:counts.total}
}
function tally(counts,id,player){
 const local=counts.byQ[id]??={}
 local[player]=(local[player]||0)+1;counts.all[player]=(counts.all[player]||0)+1;counts.total++
}
function emptyCounts(){return {byQ:{},all:{},total:0}}
if(typeof module!=='undefined')module.exports={rotation,choose,rate,tally,emptyCounts}
