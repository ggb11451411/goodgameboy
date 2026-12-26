// DEADSHIFT — deterministic 60 Hz combat model. World coordinates stay the same across devices.
export const GUNS=[
 {name:'飓风机炮',code:'MG-36',desc:'高射速持续扫射，适合快速转移火力。',d:29,delay:.137,mag:36,load:1.04},
 {name:'震荡榴弹炮',code:'HE-08',desc:'每发在落点爆炸，成群的敌人越密集越好。',d:88,delay:.71,mag:8,load:1.5},
 {name:'脉冲磁轨炮',code:'RX-12',desc:'瞬间贯穿整条射线，擅长对付重甲与首领。',d:71,delay:.455,mag:12,load:1.26}
]
export const MAPS=[
 {name:'废城高架',tag:'城区',boss:'碎城者',brief:'阻止感染者越过最后一座高架桥。',hint:'巨拳蓄力时集中射击，阻止它冲撞防线。',mod:'冲刺者从车流两侧突袭'},
 {name:'极寒货港',tag:'港口',boss:'寄生母巢',brief:'守住北港，掩护最后一班撤离船。',hint:'优先打断孵化。幼体在母巢身边出生。',mod:'成群的爬行者会左右变向'},
 {name:'熔炉禁区',tag:'工厂',boss:'铁锯暴君',brief:'掩护爆破小队，封死感染源。',hint:'打断锯轮发射。半血后会修复外壳。',mod:'装甲兵掩护腐蚀者远程开火'}
]
export const NAMES=['游荡者','感染工人','冲刺者','盾卫','腐蚀者','爬行者','碎城者','寄生母巢','铁锯暴君']
export const SKILLS=[
 ['蜂群火箭','每 3.6 秒轰炸最密集的尸群。','双发齐射，爆炸范围扩大。','三发齐射，缩短发射间隔。'],
 ['深寒脉冲','每 4 秒冻结前排，首领会减速。','冻结范围扩大，持续更久。','连续触发两次冰爆。'],
 ['连锁闪电','释放电弧，连续击中 5 个敌人。','传导至 8 个目标，伤害提高。','传导至 12 个目标，放电加快。'],
 ['燃烧瓶','在尸群脚下制造 3 秒燃烧区。','火场扩大，灼烧伤害提高。','同时投下两瓶，火场持续 5 秒。'],
 ['猎隼无人机','自动追击腐蚀者和首领。','再派出一架猎隼协同攻击。','部署第三架，单机伤害提高。'],
 ['回旋锯轮','弹射锯轮，沿途切割敌人。','同时发射两枚锯轮。','三枚锯轮，更大、持续更久。'],
 ['多重齐射','额外发射一枚 65% 威力的弹药。','额外弹药增至两枚，分散锁敌。'],
 ['极速供弹','主炮射速提高 25%，换弹更快。','主炮射速加成提高至 50%。','主炮射速加成提高至 75%。'],
 ['钨芯穿甲','主炮穿透 +1，命中伤害提高 20%。','再次穿透，伤害加成提高至 40%。','主炮伤害加成提高至 65%。'],
 ['弱点锁定','暴击率提高 15%，暴击造成双倍伤害。','暴击率再提高 15%。','暴击伤害提高至三倍。'],
 ['紧急加固','修复 320 点耐久，耐久上限 +100。','再修复 320 点耐久，上限 +100。','修复 500 点耐久，上限 +100。'],
 ['战术补给','弹匣容量 +40%，立刻补满并充能 30%。','弹匣容量再加 40%，立刻补满并充能 50%。']
]
export const DUOS=[
 {a:1,b:2,name:'霜电风暴',desc:'电弧击中冻结目标会引发碎冰爆炸。'},
 {a:0,b:3,name:'炼狱弹头',desc:'火箭引燃地面，命中火场时二次殉爆。'},
 {a:4,b:5,name:'切割阵列',desc:'无人机用激光连接锯轮，切开沿途尸群。'}
]
export const LEVEL_COST=[50,100,160,240,360]
export const LINE=744,ORIGIN=795
export const clamp=(a,b,c)=>Math.max(b,Math.min(a,c))
const square=(x)=>x*x,dist=(a,b)=>square(a.x-b.x)+square(a.y-b.y)
const inRange=(a,b,r)=>dist(a,b)<r*r
function ray(q,a,b,cross=0){
 const dx=b.x-a.x,dy=b.y-a.y,ax=q.x-a.x,ay=q.y-a.y,n=Math.hypot(dx,dy)||1
 const dot=(ax*dx+ay*dy)/n
 return dot>=0 && (!cross||dot<=n) && Math.abs(ax*dy-ay*dx)/n<q.rad+(cross?6:3)?dot:Infinity
}
const MON=[
 // HP, travel speed, contact damage, radius, height
 [51,47,25,15,56],[59,42,31,16,58],[43,90,23,15,56],[139,35,48,21,74],
 [92,44,46,20,68],[61,69,34,19,48],[4650,20,150,43,137],[4180,22,111,44,146],[5100,21,132,46,145]
]
const WAVES=[
 [0,1,0,0,1],[0,1,0,2,1,0],[1,0,2,0,1,3,0,0],[1,4,0,1,2,0,0,1,0,0],
 [0,2,3,1,0,1,0,0,2],[0,1,0,5,1,2,0,4,0,1],[2,1,0,3,0,5,0,1,0,2],
 [0,1,2,3,1,0,0,4,0,5],[0,0,3,2,5,1,0,2,4,1,0],[0,1,0,2,0,1,4,0,1,0,5]
]
export class Siege{
 constructor({map=0,gun=0,mods=[0,0,0],seed=Date.now(),emit=()=>{}}={}){
  Object.assign(this,{map,gun,mods,seed,emit,mode:'play',time:0,level:1,xp:0,need:7,hp:1000+mods[1]*85,max:1000+mods[1]*85,
   points:0,coins:0,wave:0,kills:0,combo:0,peak:0,comboTime:0,charge:30,chain:0,rerolls:3,aim:null,freeze:0,over:0,angle:0,
   units:[],jobs:[],fields:[],saws:[],fleet:[],lastTargets:[],skills:Array(12).fill(0),pairs:[false,false,false],cds:Array(6).fill(0),
   clip:GUNS[gun].mag,load:0,shot:0,uid:0,draft:[],endless:false,ended:false,stats:Array(9).fill(0),gain:0})
  this.nextWave()
 }
 random(){this.seed=(Math.imul(1664525,this.seed)+1013904223)>>>0;return this.seed/4294967296}
 event(k,v={}){this.emit(k,v)}
 get weapon(){return GUNS[this.gun]}
 get mag(){return Math.round(this.weapon.mag*(1+.4*this.skills[11]))}
 get power(){return (1+.06*this.mods[0])*(1+.015*(Math.min(26,this.level-1)))}
 get reloading(){return this.weapon.load/(1+.21*this.skills[7])}
 get round(){return (this.wave-1)%10+1}
 get boss(){return this.units.find(e=>e.boss&&!e.dead)}
 get bossMap(){return this.endless?(this.map+Math.floor((this.wave-1)/10))%3:this.map}
 get boundary(){return this.map===1?95:this.map===2?75:57}
 get reward(){return Math.floor(this.kills/5+(this.wave-1)*2+this.map*this.kills/25)+(this.ended?85:0)}
 nextWave(){
  this.wave++;this.elapsed=0;this.gap=-1;this.queue=[];this.canister=null;this.dropReady=true
  const w=this.round, n=this.wave, m=this.map, extra=Math.max(0,n-10)
  const count=Math.floor([59,79,102,115,88,131,145,164,194,127][w-1]+m*2+Math.min(36,extra*1.85))
  this.period=12+w*.41
  for(let i=0;i<count;i++){
   let table=WAVES[w-1],t=table[Math.floor(this.random()*table.length)]
   let side=i%2===0?1:-1
   if(m===1&&i%6===3)t=5
   if(m===2&&i%7===1)t=i%3?3:4
   if(n>10&&this.random()<.25)t=2+Math.floor(this.random()*4)
   if(w>=6&&m===1&&i%11===4)t=4
   let v=(i*5%11+this.random()*.72)/11
   if(w===3||w===7)v=(.5+side*(.19+.29*this.random()))
   if(w===4||w===8)v=(.5+.24*Math.sin(i*.25)+.46*(this.random()-.5))
   if(w===6||w===9)v=(.5+side*.31*Math.sin(i*.1)+.36*(this.random()-.5))
   let x=this.boundary+(540-2*this.boundary)*clamp(v,0,1)
   let at=(Math.max(0,(Math.floor(i/14)*14-9)/(count-10)))*this.period+this.random()*.63
   if(i<25+Math.floor(w*2.8))at=0;else at+=1.2
   this.queue.push({at,t,x,y:i<25+Math.floor(w*2.8)?(n===1?160:94)+this.random()*219:50+this.random()*127})
  }
  if(w===5||w===10)this.queue.push({at:w===5?2.3:.55,t:6+this.bossMap,x:270,y:129,mini:w===5})
  this.queue.sort((a,b)=>a.at-b.at)
  this.event('wave',{n,w})
  this.spawns()
 }
 spawns(){
  while(this.queue.length&&this.queue[0].at<=this.elapsed){let p=this.queue.shift();this.spawn(p.t,p.x,p.y,p.mini)}
 }
 spawn(t,x,y,mini=false,child=false){
  if(this.units.length>=145)return
  const b=t>=6,[base,speed,atk,rad,h]=MON[t],w=this.wave,m=this.map
  const diff=(1+m*.106)*(1+Math.max(0,w-10)*.055)
  let max=Math.round(base*diff*(b?(mini?2.08:7.15):1.02+Math.min(9,w-1)*.418+.118*Math.min(9,w-1)**2)*(child?.65:1))
  let e={t,id:++this.uid,x,y,start:x,max,hp:max,boss:b,mini,child,speed:speed*(1+(this.random()-.5)*.16)*(1.54+.055*m+.008*Math.min(25,w-1)),
   atk:Math.round(atk*(mini?.62:1)*(1+m*.08)),rad:rad*(mini?.85:1),h:h*(mini?.83:1)*(child?.8:1)*(1+this.random()*.09),
   phase:this.random()*6.28,step:this.random()*8,chill:0,stun:0,hit:0,flash:0,attack:0,wind:0,guard:0,
   clock:b?3.9:t===4?1.5:0,angry:false,armor:t===3?max*.28:0,drift:this.random()*2-1}
  this.units.push(e)
  if(b)this.event('boss',{e})
  return e
 }
 options(again=false){
  let prev=again?this.draft:[],pool=[],list=[]
  const add=(id,w)=>{if(this.skills[id]>=SKILLS[id].length-1)return;pool.push({id,w:w*(prev.includes(id)?.06:1)})}
  let count=this.skills.slice(0,6).filter(Boolean).length
  for(let i=0;i<12;i++){
   let d=DUOS.find(v=>v.a===i||v.b===i),match=d&&this.skills[d.a===i?d.b:d.a]
   let weight=i<6?(this.skills[i]?3.4:count<4?1.6:0):i===10?(this.hp<this.max*.74?3:.22):i===11?.77:1.8
   if(i<6&&weight&&match>=1&&this.skills[i]<2)weight+=3.4
   if(weight>0)add(i,weight)
  }
  const take=(fn)=>{
   let q=pool.filter(v=>!list.includes(v.id)&&fn(v.id))
   if(!q.length)return
   if(again&&q.some(v=>!prev.includes(v.id)))q=q.filter(v=>!prev.includes(v.id))
   let p=this.random()*q.reduce((s,r)=>s+r.w,0)
   let item=q.find(v=>(p-=v.w)<=0)||q[q.length-1]
   list.push(item.id)
  }
  if(this.level===2){take(i=>i<6);take(i=>i<6);take(i=>i>=6&&i<=8)}
  else{take(i=>i<6);take(i=>i>=6&&i<=9);take(()=>true)}
  while(list.length<3&&pool.length>list.length)take(()=>true)
  this.draft=list
  if(!list.length){this.hp=Math.min(this.max,this.hp+155);this.charge=Math.min(100,this.charge+25);this.event('heal',{value:155});return}
  this.mode='pick';this.aim=null;this.event('pick')
 }
 reroll(){if(this.mode==='pick'&&this.rerolls>0){this.rerolls--;this.options(true)}}
 choose(index){
  if(this.mode!=='pick'||this.draft[index]===undefined)return
  let id=this.draft[index];this.skills[id]++;this.mode='play'
  if(id===10){let old=this.hp;this.max+=100;this.hp=Math.min(this.max,this.hp+(this.skills[id]===3?500:320));this.event('heal',{value:this.hp-old})}
  if(id===11){this.clip=this.mag;this.load=0;this.charge=Math.min(100,this.charge+(this.skills[id]===1?30:50))}
  if(id===4)this.fleet.push({x:270,y:724,cd:0,phase:this.random()*6})
  if(id<6)this.cds[id]=.08
  this.event('equipped',{id})
  DUOS.forEach(({a,b},i)=>{if(!this.pairs[i]&&this.skills[a]>=2&&this.skills[b]>=2){this.pairs[i]=true;this.event('evolve',{i})}})
 }
 hurt(e,dmg,src=0,crit=false){
  if(!e||e.dead)return
  let d=dmg*this.power
  if(crit)d*=this.skills[9]===3?3:2
  if(e.armor>0){
   let block=Math.min(e.armor,d*(src===0&&this.gun!==2?.78:.32));e.armor-=block*(src===3||this.gun===2?2:1);d-=block
   if(e.armor<=0)this.event('break',{e,shield:true})
  }
  d=Math.max(1,Math.round(d))
  this.stats[src]+=Math.min(d,e.hp)
  e.hp-=d;e.hit=.086
  this.event('hit',{e,d,crit,src})
  if(e.wind>0){
   e.guard-=d*(this.aim&&src===0?2.35:1)
   if(e.guard<=0){
    e.wind=0;e.stun=e.boss?1.1:1.15;e.clock=e.boss?3.6:2.7
    this.event('break',{e})
   }
  }
  if(e.hp>0)return
  e.dead=true;this.kills++;this.combo++;this.peak=Math.max(this.peak,this.combo);this.comboTime=2.1
  this.points+=Math.round((e.boss?800:e.t>=3?24:10)*(1+Math.min(50,this.combo-1)*.025))
  this.xp+=e.boss?4:e.t===3||e.t===4?1.6:1
  if(src!==7)this.charge=Math.min(100,this.charge+(e.boss?17:0.76)*(1+.075*this.mods[2]))
  this.event('kill',{e,src})
 }
 wall(d,e){
  this.hp=Math.max(0,this.hp-d);this.combo=0
  this.event('damage',{x:e.x,d})
  if(this.hp<=0){this.mode='lost';this.aim=null;this.event('end',{win:false})}
 }
 living(){return this.units.filter(e=>!e.dead&&e.y>49)}
 group(arr,near=false){
  if(!arr.length)return null
  let best=null,score=-1
  for(let i=0;i<arr.length;i+=arr.length>60?3:1){
   let e=arr[i],s=(near?e.y/75:e.y/345)+(e.boss?2:0)
   for(let q of arr)if(inRange(e,q,88))s++
   if(s>score){best=e;score=s}
  }
  return best
 }
 target(arr){
  const aim=this.aim
  let val=-Infinity,target=null
  for(let e of arr){
   let s=aim?-Math.sqrt(dist(aim,e))+e.rad:e.y+(e.t===2?14:0)
   if(s>val){target=e;val=s}
  }
  return target
 }
 fire(arr){
  const s=this.skills,g=this.gun,gun=this.weapon
  let first=this.target(arr)
  if(!first)return
  let from={x:270,y:ORIGIN},aim=this.aim
  this.angle=Math.atan2(first.x-270,ORIGIN-first.y);this.shot+=gun.delay/(1+.25*s[7])
  this.clip--;if(!this.clip){this.load=this.reloading;this.event('reload')}
  const base=gun.d*(1+[0,.2,.4,.65][s[8]])*(aim?1.18:1)
  this.event('shot',{g,first})
  let chosen=new Set()
  for(let k=0;k<=s[6];k++){
   let cur=k?this.target(arr.filter(e=>!e.dead&&!chosen.has(e)))||(!first.dead?first:null):first
   if(!cur)continue
   chosen.add(cur)
   const crit=this.random()<.08+Math.min(s[9],2)*.15
   let damage=base*(k===0?1:.65)
   let end={x:cur.x,y:cur.y}
   if(g===1){
    const radius=63+8*s[8]
    this.blast(end,radius,damage,0,crit)
    if(s[8]){
     let q=arr.filter(e=>!e.dead&&e.y<cur.y-44&&ray(e,from,cur)<Infinity).sort((a,b)=>b.y-a.y)
     for(let v of q.slice(0,s[8]))this.blast(v,40,damage*.43,0)
    }
   }else{
    this.hurt(cur,damage,0,crit)
    if(g===2||s[8]){
     let q=arr.filter(e=>!e.dead&&e!==cur&&ray(e,from,cur)<Infinity).sort((a,b)=>b.y-a.y)
     for(let v of q.slice(0,g===2?q.length:s[8])){this.hurt(v,damage*(g===2?.73:.75),0,crit);if(v.y<end.y)end={x:v.x,y:v.y}}
    }
    if(g===2){end.x=270+(cur.x-270)*(ORIGIN+40)/(ORIGIN-cur.y);end.y=-40}
   }
   this.event('trace',{from,to:end,g,index:k,crit})
  }
 }
 blast(pos,r,d,src,crit=false){
  this.event('blast',{x:pos.x,y:pos.y,r,src})
  for(let q of this.units)if(!q.dead&&inRange(q,pos,r+q.rad*.7))this.hurt(q,d,src,crit)
 }
 job(delay,fn){this.jobs.push({delay,fn})}
 fireField(p,r,sec,d,src=4){
  this.fields.push({x:p.x,y:p.y,r,ttl:sec,life:sec,d,next:0,src})
  this.event('fire',{x:p.x,y:p.y,r})
 }
 skill(i,lv,arr){
  let a=this.group(arr,true);if(!a)return
  const spot=q=>({x:q.x,y:q.y})
  if(i===0){
   for(let n=0;n<lv;n++)this.job(n*.17,()=>{
    let q=this.group(this.living(),n%2===0);if(!q)return
    let p=spot(q);p.y=Math.min(LINE-16,p.y+14)
    this.event('rocket',{p,n});this.job(.32,()=>{
     let combo=this.pairs[1],burn=combo&&this.fields.some(f=>inRange(f,p,f.r))
     this.blast(p,73+lv*14,104+lv*23,1)
     if(combo)this.fireField(p,93,2.5,16)
     if(burn)this.job(.21,()=>this.blast(p,148,160,1))
    })
   })
  }
  if(i===1){
   const pulse=p=>{
    let r=90+lv*24;this.event('ice',{p,r})
    for(let e of this.units)if(!e.dead&&inRange(p,e,r+e.rad)){e.chill=lv===1?1.85:2.6;this.hurt(e,34+lv*18,2)}
   }
   pulse(spot(a));if(lv===3)this.job(.55,()=>{let e=this.group(this.living());if(e)pulse(spot(e))})
  }
  if(i===2){
   let hits=new Set(),path=[],e=this.target(arr)
   for(let j=0;j<[0,5,8,12][lv]&&e;j++){
    hits.add(e);path.push(spot(e));this.hurt(e,40+lv*21,3)
    if(e.chill>0&&this.pairs[0])this.blast(e,78,69,3)
    let min=260*260,q=null
    for(let v of arr){if(v.dead||hits.has(v))continue;let d=dist(v,e);if(d<min){min=d;q=v}}
    e=q
   }
   this.event('bolt',{path})
  }
  if(i===3){
   let f=q=>{let p=spot(q);p.y=Math.min(LINE-22,p.y+48);this.fireField(p,74+lv*14,lv===3?5:3,10+lv*8)}
   f(a);if(lv===3)f(this.group(arr.filter(e=>!inRange(e,a,154)))||{x:a.x,y:a.y-151})
  }
  if(i===5)for(let n=0;n<lv;n++){
   let angle=Math.atan2(a.x-270,ORIGIN-a.y)+(n-(lv-1)/2)*.44
   this.saws.push({x:270,y:LINE,vx:Math.sin(angle)*396,vy:-Math.cos(angle)*396,t:lv===3?4.7:3.5,r:lv===3?29:23,hit:new Map(),pair:n})
   this.event('saw')
  }
 }
 detonate(){
  let q=this.canister
  if(this.mode!=='play'||!q)return
  this.canister=null
  this.event('detonate',{p:q})
  const d=125+22*this.wave
  if(q.m===0){
   this.blast(q,149,d,8)
   this.fireField(q,114,2.35,d*.078,8)
  }else if(q.m===1){
   this.event('ice',{p:q,r:196})
   for(let e of this.living())if(inRange(e,q,196+e.rad)){
    e.chill=3.7;this.hurt(e,d*.67,8)
   }
  }else{
   const victims=this.living().sort((a,b)=>dist(a,q)-dist(b,q)).slice(0,17)
   this.event('bolt',{path:[q,...victims.map(v=>({x:v.x,y:v.y}))]})
   for(let e of victims){e.stun=.92;e.armor=0;this.hurt(e,d*.94,8)}
  }
 }
 strike(){
  if(this.mode!=='play'||this.charge<100)return
  this.charge=0;this.event('strike')
  for(let i=0;i<6;i++)this.job(.23+i*.135,()=>{
   let y=692-i*128
   for(let n=0;n<3;n++){
    let x=102+n*165+(this.random()-.5)*45
    this.event('blast',{x,y:y+this.random()*50-25,r:115,src:7})
   }
   for(let e of this.units)if(!e.dead&&Math.abs(e.y-y)<112){e.stun=.88;this.hurt(e,280,7)}
  })
 }
 actors(dt){
  const targets=this.living(),s=this.skills
  for(let i=0;i<6;i++)if(s[i]&&i!==4){
   this.cds[i]-=dt
   if(this.cds[i]<=0&&targets.some(e=>!e.dead)){
    this.skill(i,s[i],targets.filter(e=>!e.dead))
    this.cds[i]=[3.6,4,2.75,4.65,0,5.05][i]*(s[i]===3?.82:1)
   }
  }
  for(let [i,u] of this.fleet.entries()){
   u.x=270+Math.sin(this.time*1.57+i*2.1)*147;u.y=627+Math.sin(this.time*2+i*4)*57
   if((u.cd-=dt)<=0){
    let best=-Infinity,v=null
    for(let e of targets){
     if(e.dead)continue
     let score=e.y+(e.boss?360:e.t===4?455:0)+(e.wind>0?245:0)-Math.abs(u.x-e.x)*.43
     if(score>best){v=e;best=score}
    }
    if(v){u.cd=.39;this.event('drone',{from:u,to:v});this.hurt(v,15+3*s[4],5)}
   }
  }
  for(let f of this.fields){
   f.ttl-=dt
   if((f.next-=dt)<=0){
    f.next+=.27
    for(let e of targets)if(!e.dead&&inRange(e,f,f.r+e.rad*.65))this.hurt(e,f.d,f.src)
   }
  }
  for(let b of this.saws){
   b.t-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt
   if(b.x<this.boundary||b.x>540-this.boundary){b.vx*=-1;b.x=clamp(b.x,this.boundary,540-this.boundary)}
   if(b.y<68||b.y>LINE){b.vy*=-1;b.y=clamp(b.y,68,LINE)}
   let u=this.pairs[2]&&this.fleet[b.pair%this.fleet.length]
   for(let e of targets){
    if(e.dead||b.hit.get(e.id)>this.time)continue
    if(inRange(e,b,b.r+e.rad)){this.hurt(e,55+17*s[5],6);b.hit.set(e.id,this.time+.23)}
    else if(u&&ray(e,u,b,1)<Infinity){this.hurt(e,32,6);b.hit.set(e.id,this.time+.23)}
   }
  }
  this.fields=this.fields.filter(f=>f.ttl>0);this.saws=this.saws.filter(b=>b.t>0)
 }
 enemy(e,dt){
  e.hit=Math.max(0,e.hit-dt);e.attack=Math.max(0,e.attack-dt)
  if(e.stun>0){e.stun-=dt;return}
  if(e.chill>0){e.chill-=dt;dt*=e.boss?.54:.04}
  if(e.boss&&!e.angry&&e.hp<e.max*.5){
   e.angry=true;e.speed*=1.5;e.clock=Math.min(e.clock,1.9)
   if(e.t===8)e.armor=e.max*.1
   this.event('rage',{e})
  }
  let at=e.y>=LINE-e.h*.34,range=e.t===4&&e.y>=246
  if(e.wind>0){
   e.wind-=dt
   if(e.wind<=0){
    e.attack=.47;e.clock=e.boss?(e.angry?3.4:4.6):3.7
    if(e.t===6){
     e.y=Math.min(e.y+(e.angry?220:150),LINE-e.h*.34)
     this.event('slam',{e});if(e.y>=LINE-e.h*.34)this.wall(e.atk,e)
    }else if(e.t===7){
     for(let i=-2;i<=2;i++)this.spawn(i%2===0?5:2,clamp(e.x+52*i,this.boundary,540-this.boundary),Math.min(640,e.y+39),false,true)
     this.event('hatch',{e})
    }else{
     const n=e.t===4?1:e.angry?3:2
     for(let i=0;i<n;i++)this.job(i*.18,()=>{
      const p={x:e.x,y:e.y},to={x:clamp(e.x+(i-(n-1)*.5)*132,35,505),y:LINE}
      this.event('spit',{p,to,acid:e.t===4})
      this.job(.56,()=>this.wall(e.t===4?e.atk:Math.round(e.atk*.6),to))
     })
    }
   }
   return
  }
  if(e.boss||range){
   if((e.clock-=dt)<=0){
    e.wind=e.fullwind=e.boss?2.45:1.35
    e.guard=e.fullguard=e.boss?Math.min(2050,e.max*.152):e.max*.46
    this.event('cast',{e});return
   }
  }
  if(at){
   if((e.cd=(e.cd||0)-dt)<=0){
    e.cd=e.boss?1.53:1.35+this.random()*.45;e.attack=.42;this.wall(e.atk,e)
   }
  }else if(!range){
   e.y=Math.min(LINE-e.h*.34,e.y+dt*e.speed)
   e.step+=dt*(2.8+e.speed*.065)
   e.x=clamp(e.start+Math.sin(this.time*(e.t===5?2.45:.9)+e.phase)*(e.t===5?81:e.t===2?31:10)+e.drift*(e.y-100)*.047,this.boundary,540-this.boundary)
  }
 }
 tick(dt){
  if(this.mode!=='play')return
  this.time+=dt;this.elapsed+=dt;this.spawns()
  if(this.dropReady&&this.elapsed>=3.6&&this.gap<0){
   const q=this.group(this.living(),true)
   if(q){
    this.dropReady=false
    const m=this.endless?(this.wave+this.map-1)%3:this.map
    this.canister={x:clamp(q.x,this.boundary+34,506-this.boundary),y:clamp(q.y+88,284,562),m,born:this.time}
    this.event('tank',{p:this.canister})
   }
  }
  if((this.comboTime-=dt)<=0)this.combo=0
  this.charge=Math.min(100,this.charge+dt*(.95+.1*this.mods[2]))
  let jobs=this.jobs;this.jobs=[]
  for(let item of jobs){
   if((item.delay-=dt)<=0)item.fn()
   else this.jobs.push(item)
   if(this.mode!=='play')return
  }
  this.shot=Math.max(-dt,this.shot-dt)
  if(this.load>0){this.load-=dt;if(this.load<=0){this.clip=this.mag;this.event('loaded')}}
  if(this.shot<=0&&this.load<=0)this.fire(this.living())
  this.actors(dt)
  for(let e of this.units)if(!e.dead){this.enemy(e,dt);if(this.mode!=='play')return}
  this.units=this.units.filter(e=>!e.dead)
  if(this.xp>=this.need){
   this.xp-=this.need;this.level++;this.need=Math.min(130,16+Math.floor(this.level*4))
   this.options();return
  }
  if(!this.queue.length&&!this.units.length&&!this.jobs.length){
   if(this.gap===-1){
    this.gap=1.55;const healed=Math.min(25,this.max-this.hp);this.hp+=healed;this.canister=null;this.event('clear',{healed})
   }
   if((this.gap-=dt)<=0){
    if(this.wave===10&&!this.endless){this.mode='won';this.aim=null;this.ended=true;this.event('end',{win:true})}
    else this.nextWave()
   }
  }
 }
 more(){if(this.mode==='won'){this.endless=true;this.mode='play';this.rerolls+=2;this.nextWave()}}
}
