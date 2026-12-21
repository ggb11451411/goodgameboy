import {clamp,fit,tone,pad} from '../duet/core.js'
const pairs=s=>s.split('|').map(k=>k.split('/'))
const bossNames=pairs('双钳/Twin Claw|白鲸/White Whale|弧光/Arc Light|孵化器/Hatchery|日冕/Corona|坍缩核心/Singularity')
const tasks=pairs('拦截敌机，守住航道/Intercept raiders|护送运输舰进入跃迁点/Protect the transport|收集绿色信标/Recover green beacons|摧毁指挥舰/Destroy the flagship')
export const meta={
 id:'twin-comets',name:['双星突围','Twin Comets'],type:['双机弹幕射击','Co-op shoot ’em up'],per:4,
 tag:['两架战机，一条撤离航线。穿过六片星域，交替开盾、清弹，把最后一艘移民船送回地球。','Two fighters guard the last colony ship. Fly in formation, clear the barrage and bring her home.'],
 roles:pairs('蓝翼 · 护盾/Blue · Aegis|赤翼 · 脉冲/Red · Nova'),
 chapters:pairs('远日点/Aphelion|冰环/Glacier|红色星云/Red Mist|旧船坞/Drydock|燎原/Solar Flare|寂静界/Eventide'),
 levels:pairs('离港/Departure|移民船/Ark ship|失联坐标/Lost beacon|双钳/Twin Claw|冰环缝隙/Ice rift|碎冰船/Icebreaker|冻原回声/Frozen echo|白鲸/White Whale|深红暗礁/Red reef|余震/Aftershock|求救波段/Distress|弧光/Arc Light|废港/Derelict|最后补给/Restock|引航员/Pilot light|孵化器/Hatchery|光压/Radiation|贴日航线/Sun dive|耀斑采样/Flares|日冕/Corona|无光海/Lightless sea|穿越视界/Crossing|最后坐标/Home signal|坍缩核心/Singularity'),
 story:pairs('地面发来最后一条命令。舰上还有四千人，别回头。/One last order from the surface. Four thousand aboard. Do not turn back.|推进器里结满了冰。穿过碎片带，带回引擎的定位信标。/Ice chokes the thrusters. Cross the debris and find the lost engine beacons.|敌人学会了干扰通讯。红雾里，跟紧另一架战机。/Our comms are jammed. Keep your partner in sight.|船坞空无一人，生产线却还在组装新敌机。/The docks are deserted. The assembly lines are still churning out fighters.|我们只剩一次跃迁的燃料。贴近恒星，借引力加速。/Fuel for one jump. Slingshot around the sun.|雷达里传来童年的天气预报。出口那头就是家。/A familiar weather forecast cuts through the static. Home is just beyond.'),
 ending:['舱门打开，四千个人第一次听见雨声。两架战机沿着海岸线低飞，直到燃料耗尽。','Four thousand people hear rain for the first time. The two fighters skim the coastline until the tanks run dry.'],
 first:[['拖动或 WASD 飞行，自动开火。空格开范围盾。靠近坠机的搭档可复活。','Drag or use WASD. Auto fire. Space shields nearby allies. Fly near a wreck to revive.'],['拖动或 WASD 飞行，自动开火。空格清弹并重伤敌人。贴近僚机能增强火力。','Drag or use WASD. Space clears bullets and hurts enemies. Fly in formation for extra damage.']],
 gear:Array.from({length:2},()=>[
  [['追踪炮','Tracker'],['自动修正射角，适合拦截小型战机。','Steers into moving targets. Best against scouts.']],
  [['散射炮','Spread'],['三向弹道，贴身输出强。','Three streams. Strong up close.']],
  [['重炮','Lance'],['高伤穿透弹，适合列队和巨舰。','Heavy piercing shots for columns and bosses.']]
 ]),
 help:[
  [['飞行与开火','Flight'],['按住战场任意位置拖动，或用 WASD、方向键。战机会朝前方敌人开火。瞄准线前的发光点是你的受击核心。','Drag anywhere, or use WASD or arrows. Your guns aim forward. Only the glowing core on your ship takes hits.']],
  [['合作','Formation'],['两机相距较近时自动连线，伤害提高 25%。靠近坠毁队友约 1.6 秒可拉起。两人都坠毁就要重来。','Fly close to link for +25% damage. Hover near your partner’s wreck for 1.6 seconds to revive. Losing both fighters ends the sortie.']],
  [['绝技','Specials'],['点技能键或按空格。蓝翼展开护盾拦截子弹，赤翼清空弹幕。紧急闪避按 Shift 或点「闪避」，短暂无敌。','Space or the skill button activates a shield or nova. Shift or Dodge briefly grants invulnerability.']],
  [['任务','Missions'],['护航时拦截俯冲的敌机。收集关要捡足信标，绿色十字修复装甲，金色晶体强化武器。红线是激光预警。','Intercept divers on escort missions. Grab green beacons on salvage runs. Crosses heal and gold boosts weapons. Red lines warn of lasers.']]
 ]
}
const W=540,H=760,pi=Math.PI,colors=['#65eaff','#ff9963'],abs=Math.abs
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const num=s=>(s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0)/4294967296
const zone=s=>s.mode===3?65+s.c*3:124+s.c*5
const needed=s=>s.mode===2?5+s.c:s.mode===0?78+s.c*16:0
const warnings=pairs('交替扇形弹与钳形齐射。/Fan shots and a pincer barrage.|冰环收缩，注意侧面激光。/Watch the flanking beams.|螺旋弹幕会反向旋转。/Reversing spiral fire.|母舰会放出拦截机。/The carrier deploys interceptors.|穿过日冕弹幕的缺口。/Find gaps in the solar rings.|核心不断切换形态，最后阶段双重轰炸。/The core cycles forms. Expect double salvos at low health.')
export function brief(n){
 const c=n/4|0,mode=n%4,k=needed({c,mode})
 if(mode===3)return warnings[c]
 return tasks[mode].map((v,j)=>v+(k?' × '+k:'')+' · '+zone({c,mode})+(j?' s':' 秒'))
}
export function summary(s){
 return [`击毁 ${s.kills} 架 · 救援 ${s.rescues} 次 · 得分 ${s.score}${s.convoy<=0?'　运输舰失守':''}`,`${s.kills} kills · ${s.rescues} rescues · ${s.score} pts ${s.convoy<=0?'· Transport lost':''}`]
}
export function make(n,g=[0,0]){
 const s={n,g,c:n/4|0,mode:n%4,seed:1337+n*129,id:0,p:[],e:[],b:[],shot:[],drops:[],rays:[],fx:[],wave:0,time:0,next:1,supply:9,lock:7,torp:6,storm:14,convoy:22,score:0,kills:0,rescues:0,beacons:0,link:false,result:0,boss:0}
 for(let i=0;i<2;i++)s.p.push({x:i?343:197,y:602,hp:9,cd:0,dash:0,shield:0,inv:2,gun:0,res:0,boost:0,bank:0})
 return s
}
function burst(s,p,size,color){
 s.fx.push([p.x,p.y,s.time,size,color,++s.id])
 if(s.fx.length>20)s.fx.shift()
}
function hit(s,p){
 if(p.inv>0||p.hp<=0||p.shield>0)return
 p.hp--;p.inv=1.35;p.boost=Math.max(0,p.boost-4)
 burst(s,p,p.hp?17:49,'#ff674e')
}
function hurt(s,e,power){
 if(e.hp<=0)return
 e.hp-=power;e.flash=.075
 if(e.hp>0)return
 s.kills++;s.score+=e.k===6?5000:100+e.k*40
 burst(s,e,e.k===6?105:e.r*1.6,'#ffac48')
 if(e.k===6){s.boss=2;s.result=1}
 else if(s.kills%18===0||s.kills%15===0)drop(s,e.x,e.y,s.kills%18===0?1:2)
}
export function action(s,i,[type]){
 const p=s.p[i]
 if(!p.hp||s.result)return
 if(type==='dash'&&p.dash<=0){p.dash=3.8;p.inv=Math.max(p.inv,.84);burst(s,p,27,colors[i])}
 if(type!=='skill'||p.cd>0)return
 p.cd=i?15:13
 if(!i){p.shield=4.5;p.inv=Math.max(p.inv,4.5);burst(s,p,60,colors[0])}
 else{
  s.b=[];burst(s,p,155,colors[1])
  for(const e of s.e)hurt(s,e,e.k===6?50:13)
 }
}
function foe(s,k,x,y,vx=0){
 const r=[15,19,25,18,16,24,64][k],hp=[3,6,13,6,5,17,1260+s.c*132][k]*(k===6?1:1.28+s.c*.081)
 s.e.push({id:++s.id,x,y,k,r,vx,hp,max:hp,base:x,t:0,fire:.58+num(s)*1.4,count:0,flash:0})
}
function wave(s){
 const w=s.wave++,a=(w+s.c*2+s.mode)%8,limit=Math.min(6,3+Math.floor(s.c/2))
 if(s.e.length>16)return
 const center=100+num(s)*340
 if(a===0||a===5){for(let i=-2;i<=2;i++)foe(s,0,clamp(center+i*49,24,W-24),-22-abs(i)*36,i*6)}
 if(a===1||a===6){for(let i=0;i<limit;i++)foe(s,a===1?1:0,(i+.5)*W/limit,-28-42*i)}
 if(a===2){foe(s,2,center,-35);foe(s,0,center-56,-85);foe(s,0,center+56,-85)}
 if(a===3||a===7){
  for(let i=0;i<3+(s.c>2?1:0);i++)foe(s,a===7&&i===0?3:4,i%2?W-19:19,-20-i*44,i%2?-92:92)
 }
 if(a===4){foe(s,5,center,-32);foe(s,1,W-center,-50)}
 s.next=s.time+Math.max(1.95,3.35-s.c*.16-(s.time%33>22?.58:0))
 if(w%9===8)s.next+=1.2
}
function drop(s,x,y,k){s.drops.push({id:++s.id,x,y,k})}
function ray(s,x,w=32){s.rays.push({x,w,t:0,id:++s.id})}
function fire(s,e,angle,speed,type=0){
 if(s.b.length>=142)return
 s.b.push({x:e.x,y:e.y+9,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,k:type,id:++s.id})
}
function shoot(s,e){
 const p=s.p[e.count%2].hp?s.p[e.count%2]:s.p[1-e.count%2]
 const a=Math.atan2(p.y-e.y,p.x-e.x),v=124+s.c*11,j=e.count++
 const fan=(count,theta,spread,speed,type=0)=>{for(let h=0;h<count;h++)fire(s,e,theta+(h-(count-1)/2)*spread,speed,type)}
 if(e.k!==6){
  if(e.k===0)fire(s,e,pi/2,v)
  if(e.k===1)fire(s,e,a,v)
  if(e.k===2)fan(3,a,.24,v*.9)
  if(e.k===3)fan(9,j*.4,pi*2/9,v*.75,1)
  if(e.k===4)fire(s,e,a,v*1.2,1)
  if(e.k===5)fan(5,pi/2,.33,v*.82)
  e.fire=[4,2.5,2.3,3.2,3,2][e.k];return
 }
 const rage=e.hp<e.max*.44,pattern=s.c===5?Math.floor(j/9)%5:s.c
 e.fire=(rage?.63:.86)-s.c*.025
 if(pattern===0){
  if(j%3===0)fan(7,a,.2,v)
  else for(const delta of [-48,48])fire(s,{x:e.x+delta,y:e.y},a+Math.sign(delta)*.18,v*1.2,1)
 }
 if(pattern===1){
  fan(6+j%3,pi/2,.28,v*.85,1)
  if(j%4===1)ray(s,p.x,39)
 }
 if(pattern===2){
  fan(12,Math.sin(j*.32)*1.7,pi/6,v*.79,1)
  if(j%3===1)fan(3,a,.2,v*1.13)
 }
 if(pattern===3){
  if(j%4===0){foe(s,1,80,-25);foe(s,1,W-80,-25)}
  fan(5,a,.26,v)
 }
 if(pattern===4){
  const gap=j%9
  for(let k=0;k<11;k++)if(abs(k-gap)>1)fire(s,e,pi/2+(k-5)*.25,v*(j%2?.7:1),1)
 }
 if(s.c===5&&rage){if(j%3===0)ray(s,p.x,41);fan(3,a,.32,v*.83)}
}
function blast(s,p,i){
 const g=s.g[i],amount=(s.link?1.25:1)*(p.boost>0?1.45:1)
 let target,best=Infinity
 for(const e of s.e){
  const d=dist(p,e)+abs(p.x-e.x)*1.8
  if(e.y<p.y&&e.hp>0&&d<best){target=e;best=d}
 }
 const a=target?clamp(Math.atan2(target.x-p.x,p.y-target.y),-.36,.36):0
 for(const j of g===1?[-1,0,1]:[0]){
  const angle=a+j*.19,v=g===2?820:670
  s.shot.push({id:++s.id,x:p.x+j*6,y:p.y-10,vx:Math.sin(angle)*v,vy:-Math.cos(angle)*v,k:g,i,power:[2.15,1.7,5.8][g]*amount,hit:[]})
 }
 p.gun=[.155,.23,.34][g]
}
export function autopilot(s,i){
 const p=s.p[i],a=s.p[1-i],loot=s.drops.filter(d=>d.y>260&&d.y<700&&(d.k!==1||p.hp<8)).sort((a,b)=>dist(p,a)-dist(p,b))[0]
 const target=s.e.filter(e=>e.y>0&&e.y<620).sort((a,b)=>b.y-a.y)[0]
 let x=target?target.x:i?341:199,y=592+Math.sin(s.time*.8)*38
 if(loot&&(i===1||loot.k===1)){x=loot.x;y=clamp(loot.y+70,420,685)}
 if(!a.hp){x=a.x;y=a.y}
 for(const b of s.b)if(Math.hypot(b.x+b.vx*.21-p.x,b.y+b.vy*.21-p.y)<44)x=p.x+(b.x>p.x?-78:78)
 for(const r of s.rays)if(r.t>.52&&abs(p.x-r.x)<r.w+38)x=r.x+(r.x>W/2?-98:98)
 if(!p.cd&&(s.b.length>=12||!a.hp||s.boss===1))action(s,i,['skill'])
 if(!p.dash&&s.b.some(b=>dist(p,b)<38))action(s,i,['dash'])
 return [clamp(x,30,W-30),y]
}
function update(s,d,inputs,local){
 s.time+=d
 const t=s.time,deadline=zone(s)
 if(t>=deadline&&s.mode===3&&!s.boss){foe(s,6,W/2,-70);s.boss=1}
 if(!s.boss&&t>=s.next&&s.e.length<=16)wave(s)
 if(t>s.supply){
  drop(s,57+num(s)*(W-114),-10,s.mode===2?0:num(s)>.42?1:2)
  s.supply+=s.mode===2?9.8:19
 }
 if(t>s.lock&&!s.boss){
  const a=s.p[s.wave%2],b=s.p[1-s.wave%2]
  ray(s,a.hp?a.x:b.x,46)
  s.lock+=10.6-s.c*.78
 }
 if(s.mode===1&&t>s.torp){
  const x=70+num(s)*400
  foe(s,4,x,-20,0)
  const e=s.e.at(-1);e.torp=1;e.max=e.hp=21+2*s.c;e.fire=20
  s.torp+=8-s.c*.4
 }
 if(t>s.storm&&!s.boss){
  if(s.c>0||s.n>0){ray(s,75+num(s)*(W-150));if(s.c>=3)ray(s,56+num(s)*(W-112))}
  s.storm+=16-s.c*1.5
 }
 s.link=!!(s.p[0].hp&&s.p[1].hp&&dist(...s.p)<168)
 for(let i=0;i<2;i++){
  const p=s.p[i],other=s.p[1-i]
  if(!p.hp){
   p.res=other.hp&&dist(p,other)<74?p.res+d:Math.max(0,p.res-d*.55)
   if(p.res>=1.6){p.hp=5;p.inv=3.5;p.res=0;s.rescues++;burst(s,p,62,'#77f8cf')}
   continue
  }
  const inp=local&&i?autopilot(s,i):inputs[i]
  for(const k of ['cd','inv','shield','gun','boost','dash'])p[k]=Math.max(0,p[k]-d)
  if(Array.isArray(inp)&&inp.every(Number.isFinite)&&inp.length===2){
   const dx=clamp(inp[0],18,W-18)-p.x,dy=clamp(inp[1],45,H-27)-p.y
   const f=Math.min(1,d*386/Math.max(.01,Math.hypot(dx,dy)))
   p.x+=dx*f;p.y+=dy*f;p.bank=clamp(dx/56,-1,1)
  }
  if(!p.gun)blast(s,p,i)
 }
 for(const e of s.e){
  if(e.hp<=0)continue
  e.t+=d;e.flash=Math.max(0,e.flash-d);e.fire-=d
  if(e.torp){e.y+=d*135;e.x=e.base+(270-e.base)*(e.y/H)}
  else if(e.k===6){e.y=Math.min(133,e.y+99*d);e.x=W/2+158*Math.sin(e.t*.68)*Math.min(1,e.t/2)}
  else{
   e.y+=d*([116,83,52,60,119,39][e.k]+s.c*4)
   if(e.k===4){e.x+=e.vx*d;if(e.x<15||e.x>W-15)e.vx*=-1}
   else e.x=clamp(e.base+(e.k===1||e.k===5?66*Math.sin(e.t*1.6):e.vx*e.t),e.r,W-e.r)
  }
  if(e.fire<=0&&e.y>22&&e.y<610)shoot(s,e)
  for(const p of s.p)if(p.hp&&dist(p,e)<e.r+5){hit(s,p);if(e.torp)hurt(s,e,100)}
  if(e.hp>0&&e.y>H+30&&s.mode===1&&abs(e.x-W/2)<145){s.convoy-=e.torp?4:1;burst(s,{x:e.x,y:H-32},28,'#ff784a')}
 }
 for(const a of s.shot){
  if(a.k===0){
   let aim,best=500
   for(const e of s.e)if(e.y<a.y&&e.hp>0&&dist(e,a)<best){best=dist(e,a);aim=e}
   if(aim)a.vx+=clamp((aim.x-a.x)*9-a.vx,-830*d,830*d)
  }
  a.x+=a.vx*d;a.y+=a.vy*d
  for(const e of s.e)if(e.hp>0&&abs(e.x-a.x)<e.r+6&&dist(a,e)<e.r+6&&!a.hit.includes(e.id)){
   hurt(s,e,a.power);a.hit.push(e.id);if(a.k!==2){a.y=-90;break}
  }
 }
 s.shot=s.shot.filter(a=>a.y>-40&&a.x>-40&&a.x<W+40)
 s.e=s.e.filter(e=>e.hp>0&&e.y<=H+30)
 for(const r of s.rays){
  r.t+=d
  if(r.t>1.35)for(const p of s.p)if(abs(p.x-r.x)<r.w*.54+3)hit(s,p)
 }
 s.rays=s.rays.filter(r=>r.t<1.76)
 s.b=s.b.filter(b=>{
  b.x+=b.vx*d;b.y+=b.vy*d
  if(b.x<0||b.x>W||b.y<0||b.y>H)return false
  if(s.p[0].shield>0&&dist(s.p[0],b)<85)return false
  for(const p of s.p)if(p.hp&&dist(p,b)<11){hit(s,p);return false}
  return true
 })
 s.drops=s.drops.filter(a=>{
  a.y+=d*(a.k===0?74:95)
  for(const p of s.p)if(p.hp&&dist(a,p)<40){
   if(a.k===0)s.beacons++
   if(a.k===1)p.hp=Math.min(p.hp+3,9)
   if(a.k===2)p.boost=14
   burst(s,a,33,'#6affbd');s.score+=250;return false
  }
  return a.y<H+20
 })
 s.fx=s.fx.filter(f=>t-f[2]<.66)
 if(!s.p.some(p=>p.hp)||s.convoy<=0)s.result=-1
 else if(s.mode!==3&&t>=deadline&&(s.mode!==2||s.beacons>=needed(s))&&s.kills>= (s.mode===0?needed(s):0))s.result=1
}
export function step(s,dt,inputs,local){
 for(let left=dt;left>1e-6&&!s.result;left-=1/60)update(s,Math.min(left,1/60),inputs,local)
}

export function mount({$,send,t,side:i,get,drive,local}){
 $('board').innerHTML='<canvas width="810" height="1140" id="world"></canvas>'
 $('side').innerHTML=`<div id="orders" class="me"></div><div class="cockpit"><div id="meters"></div><div class="actions"><button id="dash"></button><button class="main" id="special"></button></div></div><div id="notice" class="rule"></div><div class="desk rule">${t('拖动战机，或用 WASD / 方向键移动。自动开火，空格使用绝技，Shift 闪避。','Drag or fly with WASD or arrows. Auto fire. Space for special, Shift to dodge.')}</div><div class="desk label" id="points"></div>`
 const cv=$('world'),c=cv.getContext('2d'),bg=new Image()
 bg.src='orbit.webp';c.scale(1.5,1.5)
 const resize=()=>fit(cv,W,H);resize();const observer=new ResizeObserver(resize);observer.observe($('board'))
 const keys=new Set(),events=new AbortController(),on=(name,f)=>addEventListener(name,f,{signal:events.signal})
 const my=get().p[i]
 let dest=[my.x,my.y],pointer=null,idle=0,stop=0,fireAt=0,lastHP=my.hp,update='',fxId=0,recv=0,now=0,predicted={x:my.x,y:my.y}
 const pos=e=>[e.clientX,e.clientY]
 const move=(u,v)=>{
  dest=[clamp(u,20,W-20),clamp(v,45,H-27)]
  drive(dest);idle=0
 }
 cv.onpointerdown=e=>{
  if(pointer!=null)return
  pointer={id:e.pointerId,p:pos(e),moved:0}
  cv.setPointerCapture(e.pointerId)
 }
 cv.onpointermove=e=>{
  if(e.pointerId!==pointer?.id)return
  const scale=W/cv.clientWidth
  const dx=(e.clientX-pointer.p[0])*scale,dy=(e.clientY-pointer.p[1])*scale
  move(dest[0]+dx*1.16,dest[1]+dy*1.16)
  pointer.p=pos(e);pointer.moved+=Math.hypot(dx,dy)
 }
 cv.onpointerup=e=>{
  if(pointer?.id!==e.pointerId)return
  if(pointer.moved<4){
   const b=cv.getBoundingClientRect()
   move((e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height)
  }
  pointer=null
 }
 cv.onpointercancel=()=>pointer=null
 on('blur',()=>{keys.clear();pointer=null})
 on('keydown',e=>{
  if(!$('layer').hidden||!get()?.p)return
  if(['Space','ShiftLeft','ShiftRight'].includes(e.code)){e.preventDefault();if(!e.repeat)send(e.code==='Space'?'skill':'dash');return}
  keys.add(e.code)
 })
 on('keyup',e=>keys.delete(e.code))
 $('dash').onclick=()=>send('dash');$('special').onclick=()=>send('skill')
 function line(x,y,u,v,col,width=2){
  c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
 }
 function circle(x,y,r,col,w=0,end=pi*2){
  c.beginPath();c.arc(x,y,Math.max(0,r),-pi/2,end-pi/2)
  if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}
 }
 function poly(fill,...p){
  c.fillStyle=fill;c.beginPath();c.moveTo(p[0],p[1])
  for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1])
  c.closePath();c.fill()
 }
 function glow(x,y,r,col,alpha=.7){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(1,col+'00')
  c.save();c.globalAlpha=alpha;c.globalCompositeOperation='lighter';circle(x,y,r,g);c.restore()
 }
 function text(v,x,y,size,col,align='center'){
  c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.font='700 '+size+'px system-ui'
  c.strokeStyle='#00111c';c.lineWidth=4;c.strokeText(v,x,y);c.fillText(v,x,y)
 }
 function fighter(p,j){
  const col=colors[j],x=p.x,y=p.y
  if(!p.hp){
   glow(x,y,62,col);circle(x,y,36,'#ff7272',3);circle(x,y,36,col,5,2*pi*p.res/1.6);text('+',x,y,34,'#fff');return
  }
  c.save();c.translate(x,y)
  c.scale(1-abs(p.bank)*.14,1)
  if(p.shield>0){circle(0,0,85,'#75ecff26');circle(0,0,85,'#9affff',3)}
  if(p.inv>0){circle(0,0,30+2*Math.sin(now*.014),col,2);if(Math.sin(now*.028)<-.2)c.globalAlpha=.58}
  const flame=37+8*Math.sin(now*.033)
  for(const sign of [-1,1]){
   c.save();c.scale(sign,1)
   glow(8,22,28,col,.75)
   poly(col,4,13,8,flame,12,13);poly('#ecffff',6,14,8,flame-7,10,14)
   poly('#142739',1,-23,10,-5,25,9,26,18,12,13,10,19,1,12)
   poly(j?'#df5336':'#d4e9ef',2,-17,23,9,24,14,9,8,1,12)
   poly('#516474',5,-13,13,-4,11,14,5,9)
   poly(col,11,-5,22,8,12,4)
   poly('#eefcff',3,-10,8,-19,8,-9,4,7)
   line(19,3,19,-9,col,1.7)
   c.restore()
  }
  poly('#f9ffff',0,-30,7,-5,4,13,-4,13,-7,-5);poly('#143249',0,-18,4,-8,2,4,-3,4,-4,-8)
  circle(0,0,5,'#04121d');circle(0,0,3.7,col);circle(0,0,1.7,'#fff')
  if(i===j){poly('#fff',-6,29,0,21,6,29,0,26);if(get().time<5)text(t('你','YOU'),0,52,19,col)}
  c.restore()
 }
 function enemy(e,s){
  c.save();c.translate(e.x,e.y)
  const boss=e.k===6,col=boss?['#ff7236','#8be8ff','#ff4657','#d981ff','#ffbe49','#ac8dff'][s.c]:e.torp?'#ff1000':['#ff8f62','#ff7185','#ffd862','#ed76ff','#ffa049','#ff6188'][e.k]
  if(e.torp){circle(0,0,24,'#ff544e',2);poly('#ff492c',-7,-31,0,-22,7,-31);glow(0,-16,22,col)}
  const f=e.r/20
  c.scale(f,f)
  if(boss){
   circle(0,0,21,col+'42',1.5)
   circle(0,0,25,col,.5)
   for(let j=0;j<6+s.c;j++){
    c.save();c.rotate(j*2*pi/(6+s.c)+s.time*.47)
    poly('#616977',-2,15,0,27,2,16)
    line(0,19,0,24,col,1);c.restore()
   }
  }
  for(const sign of [-1,1]){
   c.save();c.scale(sign,1)
   const b=boss?s.c%3:e.k%3
   const edge= b===1?26:b===2?16:21
   poly('#10152a',0,-12,edge,-17,edge-4,4,9,15,3,7)
   poly(e.flash>0?'#fff':'#97a7b3',0,-9,edge-1,-15,edge-6,3,10,11,4,2)
   poly('#4d4156',2,-7,edge-3,-12,10,6,8,3)
   poly(col,edge-1,-16,edge-5,1,edge-10,6,edge-7,-6)
   if(boss||e.k===2||e.k===5){
    const l=b===0?22:13
    poly('#303448',8,-14,15,-16,17,4,11,l,9,3)
    line(13,-9,12,l-5,col,1.6);circle(12,l-4,2,col)
   }
   c.restore()
  }
  poly('#484852',0,21,-8,5,-6,-10,6,-10,8,5)
  glow(0,4,13,col);circle(0,4,4,col);circle(0,4,1.7,'#fff2dc')
  c.restore()
 }
 function draw(s,dt,time){
  now=time;idle+=dt
  const p=s.p[i],other=s.p[1-i],boss=s.e.find(e=>e.k===6)
  const down=(a,b)=>Number(keys.has(a)||keys.has(b))
  const dx=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),dy=down('KeyS','ArrowDown')-down('KeyW','ArrowUp')
  if(dx||dy){const step=362*dt/Math.hypot(dx,dy);move(dest[0]+dx*step,dest[1]+dy*step)}
  if(!p.hp||idle>.8){dest=[p.x,p.y];predicted={x:p.x,y:p.y}}
  if(p.hp&&time>fireAt){tone(i?630:770,.075,'triangle',.014,.31);fireAt=time+205}
  if(p.hp<lastHP)tone(120,.38,'sawtooth',.085,.25)
  lastHP=p.hp
  if(stop!==s.time){stop=s.time;recv=time}
  const add=i&&!local?Math.min(.1,(time-recv)*.001):0
  c.fillStyle='#02070d';c.fillRect(0,0,W,H)
  if(bg.naturalWidth){
   const a=bg.naturalWidth/3,b=bg.naturalHeight/2
   c.drawImage(bg,s.c%3*a+2,Math.floor(s.c/3)*b+2,a-4,b-4,-14,-42+Math.sin(s.time*.035)*42,W+28,H+86)
  }
  c.fillStyle='#03081970';c.fillRect(0,0,W,H)
  for(let j=0;j<120;j++){
   const y=(j*313+(34+j%5*29)*time/1000)%H,x=(j*403.27)%W
   c.fillStyle=j%5?'#d7faff84':'#74bdde87';c.fillRect(x,y,j%3===0?2:1,2+j%4)
  }
  if(s.mode===1){
   for(const k of [-1,1]){
    c.save();c.translate(W/2,H);c.scale(k,1)
    poly('#283442',0,-35,30,-19,100,-10,149,0,0,1);line(25,-15,103,-6,'#89ebff',2);c.restore()
   }
   text('ARK  '+s.convoy,W/2,H-15,17,s.convoy>8?'#d1f6ff':'#ff9687')
  }
  for(const r of s.rays){
   const hot=r.t>1.35
   c.fillStyle=hot?'#ff412a':'#ff31222b';c.fillRect(r.x-r.w/2,0,r.w,H)
   line(r.x,0,r.x,H,hot?'#fff2d0':'#ff5a59',hot?r.w*.54:2)
   if(!hot)text('!',r.x,83+Math.sin(time/100)*3,28,'#ffb067')
  }
  for(const a of s.shot){
   const x=a.x+a.vx*add,y=a.y+a.vy*add
   line(x,y,x-a.vx*.028,y-a.vy*.028,colors[a.i],a.k===2?7:4);line(x,y,x-a.vx*.024,y-a.vy*.024,'#ffe',1.5)
  }
  for(const e of s.e)enemy(e,s)
  if(s.link)line(s.p[0].x,s.p[0].y,s.p[1].x,s.p[1].y,'#bafaff92',2)
  if(i&&!local&&p.hp&&idle<=.8){
   const speed=dt*385/Math.max(.01,Math.hypot(predicted.x-dest[0],predicted.y-dest[1]))
   predicted.x+=(dest[0]-predicted.x)*Math.min(1,speed)
   predicted.y+=(dest[1]-predicted.y)*Math.min(1,speed)
  }
  fighter(other,1-i);fighter(i&&!local&&idle<.8?{...p,...predicted}:p,i)
  for(const b of s.b){
   const x=b.x+add*b.vx,y=b.y+add*b.vy,col=b.k?'#ff4398':'#ff442b'
   glow(x,y,14,col);circle(x,y,6,col);circle(x,y,3.5,'#fff2ad')
  }
  for(const d of s.drops){
   const col=d.k===2?'#ffcb54':'#60ffb2'
   glow(d.x,d.y,36,col);circle(d.x,d.y,16,col,2);text(['◆','+','↑'][d.k],d.x,d.y,23,col)
  }
  for(const [x,y,at,r,col,id] of s.fx){
   const age=clamp((s.time+add-at)*1.7,0,1)
   if(id>fxId){fxId=id;tone(r>40?100:170,.18,'sawtooth',.025,.24)}
   c.globalAlpha=1-age;circle(x,y,age*r,col,3);glow(x,y,r*(1-age)+3,col)
   for(let k=0;k<10;k++){const a=k*2.41+id,l=age*r*(1+k%3*.45);line(x+Math.sin(a)*l,y+Math.cos(a)*l,x+Math.sin(a)*l*1.25,y+Math.cos(a)*l*1.25,col,2)}
   c.globalAlpha=1
  }
  c.fillStyle='#030a12c9';c.fillRect(0,0,W,39)
  text(pad(Math.floor(s.time/60))+':'+pad(Math.floor(s.time%60)),18,19,19,'#fff','left')
  text(s.link?t('联结 ×1.25','LINK ×1.25'):t('分离','SOLO'),W/2,19,17,s.link?'#91efff':'#b4bbc2')
  text(String(s.score).padStart(7,'0'),W-18,19,19,'#f8ce89','right')
  c.fillStyle=boss?'#ff7261':'#8be8ff'
  c.fillRect(0,38,W*(boss?clamp(boss.hp/boss.max,0,1):Math.min(1,s.time/zone(s))),3)
  const seconds=Math.max(0,Math.ceil(zone(s)-s.time))
  const status=[p.hp,other.hp,Math.ceil(p.cd),Math.ceil(p.dash),s.beacons,s.kills,s.convoy,seconds,boss?.hp].join()
  if(status!==update){
   update=status
   const progress=[s.kills+'/'+needed(s),s.convoy+'/22',s.beacons+'/'+needed(s),boss?Math.ceil(boss.hp/boss.max*100)+'%':''][s.mode]
   $('orders').textContent=(boss?t(bossNames[s.c]):t(tasks[s.mode]))+'  '+progress+(seconds?' · '+seconds+'s':'')
   $('meters').innerHTML=s.p.map((a,k)=>`<div style="color:${colors[k]}"><b>${k===i?t('我','ME'):t('友','P2')}</b><span>${'▰'.repeat(a.hp)}<i>${'▰'.repeat(9-a.hp)}</i></span></div>`).join('')
   $('dash').textContent=t('闪避','Dodge')+(p.dash?' '+Math.ceil(p.dash)+'s':'')
   $('dash').disabled=p.dash>0||!p.hp
   $('special').textContent=(i?t('清弹脉冲','Nova'):t('拦截护盾','Shield'))+(p.cd?' '+Math.ceil(p.cd)+'s':'')
   $('special').disabled=p.cd>0||!p.hp
   $('notice').textContent=!p.hp?t('已坠机，等搭档靠近救援。','Down. Wait for rescue.'):!other.hp?t('靠近十字标记救起搭档！','Fly to the cross to revive!'):s.mode===2?t('接住绿色菱形，红线出现时横移。','Collect green diamonds. Sidestep red lines.'):s.mode===1?t('拦截红圈鱼雷，保护底部的运输舰。','Stop the red-ringed torpedoes.'):s.time<9?t('拖动飞行，自动开火。靠近搭档可增伤。','Drag to steer. Stay close for extra damage.'):t('避开红线与弹幕。贴近坠毁的搭档可救援。','Dodge red beams. Fly near a wreck to revive.')
   $('points').textContent='SCORE　'+s.score
  }
 }
 return {draw,destroy(){events.abort();observer.disconnect()}}
}
