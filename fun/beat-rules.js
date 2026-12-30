// One turn = one phrase. The first strike anchors both players' clocks at zero.
// No shared clock and no arrival-time scoring. A 14-char room move fits seven
// base36 gap pairs at 4 ms resolution, including the 8th and final strike.
'use strict'
const BeatRules=(()=>{
 const WRITE=3000, REPEAT=3450, MIN=100, MAX=8, TOL=[128,84]
 const gap=(a,i)=>a[i]-a[i-1]
 function encode(a){
  if(a.length===1)return 'z'
  return a.slice(1).map((v,i)=>Math.round((v-a[i])/4).toString(36).padStart(2,'0')).join('')
 }
 function decode(x,limit=WRITE){
  if(x==='z')return [0]
  if(typeof x!=='string'||!/^([0-9a-z]{2}){1,7}$/.test(x))return null
  const a=[0]
  for(let i=0;i<x.length;i+=2){
   const dt=4*parseInt(x.slice(i,i+2),36),next=a.at(-1)+dt
   if(dt<MIN||next>limit)return null
   a.push(next)
  }
  return a
 }
 function valid(a,limit=WRITE){
  return Array.isArray(a)&&a.length>=1&&a.length<=MAX&&a[0]===0&&
   a.every((x,i)=>Number.isInteger(x)&&x%4===0&&x<=limit&&(!i||gap(a,i)>=MIN))
 }
 function grade(target,a,v){
  const diff=a.map((x,i)=>i?gap(a,i)-gap(target,i):0)
  const worst=diff.reduce((j,d,i)=>Math.abs(d)>Math.abs(diff[j])?i:j,0)
  const short=a.length!==target.length
  return {ok:!short&&Math.abs(diff[worst])<=TOL[v],diff,worst,short}
 }
 function reset(s,setter){
  Object.assign(s,{setter,turn:setter,phase:'write',target:[],proof:[],reply:[],round:s.rounds.length+1})
 }
 function init(s,first=0){s.rounds=[]; reset(s,first)}
 function act(s,x,v){
  if(s.end)return false
  if(s.phase==='review'){
   if(x!=='next')return false
   reset(s,1-s.setter)
   return true
  }
  const write=s.phase==='write',a=decode(x,write?WRITE:REPEAT)
  if(!a)return false
  if(write){
   if(a.length<4)return false
   s.target=a;s.phase='proof'
   return true
  }
  if(a.length>s.target.length)return false
  const ok=grade(s.target,a,v).ok
  if(s.phase==='proof'){
   s.proof=a
   if(ok){s.turn=1-s.setter;s.phase='reply';return true}
  }else if(s.phase==='reply')s.reply=a
  else return false
  const winner=s.reply.length&&!ok?s.setter:1-s.setter
  s.rounds.push({setter:s.setter,target:s.target,proof:s.proof,reply:s.reply,winner})
  s.score[winner]++
  s.phase='review';s.turn=1-s.setter
  if(s.score[winner]===5)s.end={w:winner,msg:''}
  return true
 }
 // Generate a CPU move locally. It must pass the same range and timing
 // checks as a human. More rapid tempo changes are harder to copy.
 function cpu(s,v,random=Math.random){
  const pick=a=>a[Math.floor(random()*a.length)]
  let a=[0]
  if(s.phase==='write'){
   const n=pick([4,5,6,7,8]),unit=pick([140,164,188,212])
   for(let i=1;i<n;i++)a.push(a.at(-1)+Math.min(unit*pick([1,1,2,2,3,4]),WRITE-a.at(-1)-(n-i-1)*144))
  }else{
   const src=s.target
   for(let i=1;i<src.length;i++){
    const dt=gap(src,i),swing=i===1?0:Math.min(1,Math.abs(dt-gap(src,i-1))/300)
    const error=(random()+random()-1)*TOL[v]*(s.phase==='proof'?1.27:1.15+swing*.94)
    const ms=Math.max(MIN,Math.round((dt+error)/4)*4)
    if(a.at(-1)+ms>REPEAT)break
    a.push(a.at(-1)+ms)
   }
  }
  return a
 }
 return {WRITE,REPEAT,MIN,MAX,TOL,encode,decode,valid,grade,init,act,cpu}
})()
if(typeof module!=='undefined')module.exports=BeatRules
