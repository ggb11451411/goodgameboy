'use strict';
// Each keeper binds a ward at the phase break. Attacking through it remains possible.
// Completing the arena action instead strips the ward and earns an opening.
const wardBook=[
 ['dash','闪过两口哑钟|Dash through the bells'],
 ['guard','斩断唱诗者的锁链|Slay the bound singers'],
 ['gun','击沉侧舷炮|Sink both broadside guns'],
 ['hold','进入两道潮眼|Shelter in both eyes'],
 ['bait','引锤砸碎铁砧|Bait the hammer onto an anvil'],
 ['orb','敲碎两枚炉心|Break the furnace hearts'],
 ['egg','在孵化前摧毁茧|Crush cocoons before they hatch'],
 ['guard','击杀寄生鹿灵|Slay the bound spirits'],
 ['dash','穿过交会的星门|Dash through the stars'],
 ['hold','依次压下天平|Weigh down both scales'],
 ['bait','引猎爪击碎日印|Lure the claws onto a seal'],
 ['orb','摧毁公转日核|Destroy the orbiting suns'],
 ['echo','弹反倒影或斩碎镜子|Parry the echo or break its mirrors']
];
let trial=null;
function bindWard(e){
 let [rule,desc]=wardBook[e.ref],count=rule==='egg'?3:2;
 const pts=range(count).map(i=>({x:count===3?239+302*i:i?827:253,y:count===3?i===1?158:423:i?394:221,fill:0,done:false}));
 if(P.x>540)pts.reverse();
 trial={rule,desc,pts,next:1.35,age:0,progress:0,seq:0};
 for(const [i,p] of pts.entries()){
  if(rule==='guard'){
   p.unit=spawn(e.ref===1?3:24,{x:p.x,y:p.y});
   p.unit.hp=p.unit.max*=1.7
  }else if(['gun','egg','orb','echo'].includes(rule)){
   p.unit=node(p,rule==='egg'?105:rule==='gun'?156:213+Z*32)
  }
  if(p.unit){p.unit.bound=true;p.unit.tagged=true}
  ring(p,76,colors[Z])
 }
 notice(L(desc),2.2)
}
function wardAim(){
 if(!trial)return;
 const list=trial.pts.filter(q=>!q.done);
 if(!list.length)return;
 let p=list[0];
 if(p.unit)for(let q of list)if(dist(q.unit,P)<dist(P,p.unit))p=q;
 return p.unit||p
}
function wardStep(dt){
 if(!trial||!boss||boss.hp<=0)return;
 const t=trial,k=t.rule,cc=colors[Z];
 t.age+=dt;t.next-=dt;
 for(let p of t.pts){
  if(p.done)continue;
  if(p.unit){
   if(k==='orb'){
    const a=t.age*(boss.ref===11?.68:.44)+t.pts.indexOf(p)*pi;
    p.unit.x=540+cos(a)*257;p.unit.y=316+sin(a)*134
   }
   p.x=p.unit.x;p.y=p.unit.y;
   if(p.unit.hp<=0)p.done=true
  }else if(k==='dash'&&P.dash>0&&dist(P,p)<63)p.done=true;
  else if(k==='hold'&&p===wardAim()){
   p.fill=clamp(p.fill+(dist(P,p)<86?dt:-dt*.38),0,1);
   if(p.fill>=1)p.done=true
  }
  if(p.done){sparks(p,cc,20);ring(p,130,cc);addU(6)}
 }
 if(t.pts.every(p=>p.done)){
  trial=null;boss.guard=0;boss.stun=1.3;breakGuard(boss,500);
  ring(boss,321,cc,.5);tone('perfect');notice(L('神契破碎 · 反击|WARD BROKEN · PUNISH'),1.46);
  return
 }
 if(t.next>0)return;
 t.next=k==='bait'?2.2:3.85;t.seq++;
 for(const p of t.pts){
  if(p.done)continue;
  if(k==='gun')line(p,p.x<540?0:pi,748,42,.92,14);
  if(k==='egg'&&t.age>4&&foes.length<9)spawn(22,limit(polar(p,rand(tau),70)));
  if(k==='guard')warn(p,122,1.04,12,{inner:57});
  if(k==='orb')for(let i=0;i<6;i++)bullet(p,tau*i/6+elapsed,151,10,'#ff714e',{bad:true,life:2.6})
 }
 if(k==='bait'){
  const at={x:P.x,y:P.y};
  warn(at,118,.98,20);
  later(.98,()=>{
   if(trial!==t)return;
   for(let p of t.pts)if(!p.done&&dist(p,at)<134){p.done=true;ring(p,147,cc);sparks(p,cc,24)}
  },boss)
 }
 if(k==='dash'){
  const q=wardAim();warn(q,202,1.2,13,{inner:82});
  if(Z===4)line(q,dir(q,P),700,22,.91,13,{amber:true,melee:boss})
 }
 if(k==='hold')warn(wardAim(),299,1.1,12,{inner:99});
 if(k==='echo'){
  let q={x:1080-P.x,y:612-P.y};link(q,P,cc);
  line(q,dir(q,P),915,31,.89,17,{amber:true,melee:boss,reflection:true})
 }
}
function drawWard(){
 if(!trial||!boss)return;
 const cc=colors[Z],k=trial.rule;
 oval(boss.x,boss.y-59,76,cc+'ae',2.5);
 for(let p of trial.pts){
  if(p.done)continue;
  const mark=p.unit||p;
  if(p.unit)beam(mark.x,mark.y-20,boss.x,boss.y-48,cc+'98',2);
  let r=k==='hold'?86:p.unit?43:59;
  if(k==='hold'&&p!==wardAim())continue;
  oval(mark.x,mark.y,r,cc+'2a');oval(mark.x,mark.y,r,'#fff3a6',2.4);
  oval(mark.x,mark.y,r-7,cc,1);
  if(!p.unit){
   let y=p.y-30+5*sin(clock*4);
   glow(p.x,y,48,cc);
   gem(p.x,y,14,26,'#fdea98');gem(p.x,y,9,19,'#704727');
   ink(L(k==='dash'?'闪入|DASH':k==='bait'?'引击|LURE':'驻守|HOLD'),p.x,y-40,19,'#ffeca2');
   if(k==='hold'){g.beginPath();g.arc(p.x,p.y,r-3,-pi/2,tau*p.fill-pi/2);g.strokeStyle='#fff';g.lineWidth=7;g.stroke()}
  }
 }
}
