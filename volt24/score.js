// All point arithmetic is exact. The animation, ledger and preview consume one ordered list.
globalThis.VoltScore=(()=>{
'use strict'
const M=VoltMissions
const powers=[
 ['蓄能','Reserve','每次凑成 24','Every 24',200,()=>true],
 ['日轮','Solar','用过加法','Use addition',3,r=>r.ops.includes('+')],
 ['蚀月','Lunar','用过减法','Use subtraction',3,r=>r.ops.includes('−')],
 ['十字斩','Crosscut','用过乘法','Use multiplication',3,r=>r.ops.includes('×')],
 ['破空','Rift','用过除法','Use division',6,r=>r.ops.includes('÷')],
 ['连斩','Combo','连续两步同符号','Repeat a symbol in a row',5,r=>r.repeat],
 ['三色','Triad','三种不同符号','Use three different symbols',7,r=>r.kinds===3],
 ['王权','Crown','起手含 J、Q 或 K','Start with a J, Q or K',4,r=>r.court],
 ['双刃','Twins','前两步各用两张原始牌','Merge two separate pairs',6,r=>r.pairs],
 ['越界','Break','中途超过 24','Go above 24 before the end',8,r=>r.high],
 ['钢骨','Steel','三步都得正整数','All results positive integers',300,r=>r.full&&r.whole],
 ['独行','Solo','不使用提示','Solve without hints',2,r=>!r.help],
 ['龙息','Blaze','同时满足两条条件','Meet both goals',4,r=>r.crit],
 ['雷光','Flash','第一步算出偶数','Make an even number first',4,r=>r.even],
 ['双轨','Dual','恰好使用两种符号','Use exactly two symbols',5,r=>r.full&&r.kinds===2],
 ['残响','Echo','再次触发左邻生效的倍率牌','Repeat the active multiplier on the left',1,()=>false]
]
const level=(s,id)=>s.levels[id]||1
const amount=(id,l)=>powers[id][4]*(id===15?l:2**(l-1))
const kind=id=>[0,10].includes(id)?'base':id===15?'echo':'mult'
const critBonus=s=>4n<<BigInt(s.charges)
const factor=s=>[s.hand%4===0?3:2,s.risk?6:3]
const name=(id,en)=>powers[id][+en]
const explain=(id,en)=>powers[id][2+Number(en)]
const value=(id,l,en)=>id===15?(en?'RE ×'+l:'再触发 '+l+' 次'):(kind(id)==='base'?'+':'×')+amount(id,l)
function grade(s,log,en=false){
 const t=(a,b)=>en?b:a, ops=log.map(x=>x.sign), full=log.length===3
 const hit=full&&log[2].value.n===24*log[2].value.d
 const flags=[M.met(s.target,log),M.met(s.second,log)]
 const crit=flags.every(Boolean)
 const r={full,crit,ops,help:s.help,kinds:new Set(ops).size,
  repeat:ops.some((x,i)=>i&&ops[i-1]===x),court:s.ranks.some(x=>x>10),pairs:log[1]?.size===2,
  high:log.some(({value:v})=>v.n>24*v.d),whole:log.every(({value:v})=>v.d===1&&v.n>0),
  even:log[0]?.value.d===1&&log[0].value.n%2===0}
 const plus=[],times=[],lit=[]
 function emit(label,kind,n,id){
  ;(kind==='base'?plus:times).push({label,kind,n:String(n),id})
 }
 emit(t('凑成 24','Make 24'),'base',100)
 for(const [i,{value:v}] of log.slice(0,2).entries()){
  const num=Point24.fmt(v)
  if(v.n>24*v.d)emit(num+' > 24','base',200)
  else if(v.d===1&&v.n%2===0)emit(num+t(' 是偶数',' is even'),'base',100)
 }
 if(s.streak&&!s.help)emit(t('连续独解 ','Solo streak ')+s.streak,'base',100*Math.min(2,s.streak))
 const goals=[s.target,s.second]
 flags.forEach((ok,i)=>{if(ok)emit(M.label(goals[i],en),'mult',factor(s)[i])})
 for(const [i,id] of s.mods.entries()){
  const l=level(s,id)
  if(id===15){
   const left=s.mods[i-1]
   if(lit.includes(left)&&kind(left)==='mult'){
    lit.push(id)
    for(let j=0;j<l;j++)emit(name(id,en)+' · '+name(left,en),'mult',amount(left,level(s,left)),id)
   }
  }else if(powers[id][5](r)){
   lit.push(id)
   emit(name(id,en)+' '+['','I','II','III','IV'][l],kind(id),amount(id,l),id)
  }
 }
 if(crit)emit(t('双条件暴击','Double crit'),'crit',critBonus(s))
 const base=plus.reduce((n,e)=>n+BigInt(e.n),0n),mult=times.reduce((n,e)=>n*BigInt(e.n),1n)
 const score=hit?base*mult:0n
 return {hit,crit,full,flags,lit,events:plus.concat(times),base:String(base),mult:String(mult),score:String(score),
   tier:!crit?0:score>=10n**18n?3:score>=1000000n?2:1}
}
// Both goals must be achievable on a single solution. Reward a narrower route
// with a larger factor only if it actually removes some valid paths.
function setGoals(s,rng){
 const logs=M.paths(s.ranks).map(path=>M.logOf(s.ranks,path))
 const hits=logs.filter(log=>M.met(s.target,log))
 if(!hits.length){s.target={kind:'end',a:logs[0][2].sign};return setGoals(s,rng)}
 const pool=new Map()
 for(const log of hits){
  for(const k of ['pair','first','middle','end','twice','repeat','different','over','point','even','firstValue','secondValue','firstParity','secondParity','bookends']){
   for(const b of M.options(k,log)){
    const label=M.label(b)
    if(label!==M.label(s.target)&&M.met(b,log))pool.set(label,b)
   }
  }
 }
 function quality(b){
  const n=hits.filter(l=>M.met(b,l)).length
  const separate=logs.some(l=>!M.met(s.target,l)&&M.met(b,l))
  return (n<hits.length?4:0)+(separate?2:0)+Math.min(n,hits.length-n)/hits.length+rng()*.8
 }
 s.standard=s.intro&&s.hand===1&&s.swaps===2?{kind:'pair'}:
  [...pool.values()].map(b=>[b,quality(b)]).sort((a,b)=>b[1]-a[1])[0][0]
 const good=hits.filter(l=>M.met(s.standard,l))
 const narrower=[]
 for(const log of hits)for(const k of ['pairPoint','pointEnd','sequence','sameStart','parity','firstValue','secondValue']){
  for(const b of M.options(k,log)){
   if(!M.met(b,log)||M.label(s.target)===M.label(b))continue
   if(hits.filter(l=>M.met(b,l)).length<good.length)narrower.push(b)
  }
 }
 s.risk=false
 s.alternate=narrower[Math.floor(rng()*narrower.length)]||null
 s.second=s.standard
}
return {grade,setGoals,powers,kind,level,amount,factor,critBonus,name,explain,value}
})()
