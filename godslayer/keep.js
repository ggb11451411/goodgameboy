'use strict';
// Action, teaching line at the threshold, and the short in-combat reminder.
// Attacking through a ward is possible. It does not count as performing the action.
const wardBook=[
 ['dash','闪过两口钟。等鞋带系好，再碰第二口。|Dash through the bells. Let the boy tie his shoes before the second.','等鞋带系好再闪过第二口钟|Wait before the second dash'],
 ['thread','闪过两枚红结，解开唱诗者。直接攻击会毁掉她们的声音。|Dash through both knots to free the singers. Striking them destroys their voices.','闪过红结，别打唱诗者|Dash through knots. Spare the singers'],
 ['gun','八秒内击破两门侧炮，小艇就能脱缆。|Break both guns in eight seconds to free the skiff.','断缆 · 击破两门侧炮|Break both guns'],
 ['hold','在两道亮起的潮眼里各站一秒，托起沉城。|Hold each lit eddy for one second to raise the city.','驻守潮眼，托起城市|Hold both eddies'],
 ['bait','站上铁砧引锤，等锤印锁定再闪开。|Stand on the anvils. Dodge once his hammer mark locks on.','引锤击碎两座铁砧|Bait blows onto anvils'],
 ['orb','打碎一枚炉心，趁另一枚还没转过半圈，打碎它。|Break the second pump within half a turn of the first to heat the streets.','半圈内连破两枚炉心|Break both within half a turn'],
 ['egg','八秒内破开三只茧。逾时，茧里的囚徒会变成幼蛛。|Open all three cocoons within eight seconds or the prisoners will hatch as spiders.','孵化前破开三只茧|Open all three cocoons'],
 ['guard','鹿角只撑得住一轮啃咬。第二次红环收拢前，清除两只寄生灵。|The bridge will only survive one bite. Kill the parasites before the second red rings land.','第二次啃咬前清除鹿灵|Kill spirits before second bite'],
 ['star','闪过一座星门，再在四秒内闪过另一座。|Dash through both gates within four seconds to erase the village.','连续闪过两道星门|Dash through both gates'],
 ['scale','站定一秒。左秤由你付 10 点生命上限，右秤取她最后一根羽毛。|Hold one pan for a second. Left costs you 10 max life. Right costs her last feather.','左侧献 10 上限 · 右侧取羽|Left −10 max HP · Right wing'],
 ['claw','站在日印后，让狮爪沿金线扑向锁链。|Stand behind each seal. Draw the lion’s rush through it.','引扑击穿过日印|Lure rushes through seals'],
 ['sun','黑日会吞掉还关在日核里的孩子。抢先破开两枚囚日，或先击碎大日核。|The eclipse takes any child still trapped. Free both before it lands or stop it at the large core.','击碎两枚囚日|Shatter the prison suns'],
 ['echo','金线命中时弹反，接住过去的你。也能直接打碎两面镜子。|Parry the gold echo on impact to catch your past self, or shatter both mirrors.','弹反金线，或打碎镜子|Parry gold or break mirrors']
];
let trial=null;
function bindWard(e){
 let [rule,,desc]=wardBook[e.ref],count=rule==='egg'?3:2;
 const pts=range(count).map(i=>({x:count===3?239+302*i:i?827:253,y:count===3?i===1?158:423:i?394:221,fill:0,done:false}));
 if(rule==='thread'){
  pts[0].x=203;pts[1].x=877;
  for(let p of pts)p.knot={x:p.x<540?385:670,y:p.y}
 }
 if(rule==='scale')for(let p of pts)p.y=316;
 if(rule==='claw')for(let p of pts){p.x=p.x<540?357:723;p.y=304}
 if(P.x>540&&rule!=='scale')pts.reverse();
 trial={rule,desc,pts,next:rule==='echo'?1:1.35,age:0,seq:0,saved:0};
 e.outcome=0;
 for(const p of pts){
  if(rule==='guard'){
   p.unit=spawn(24,{x:p.x,y:p.y});p.unit.hp=p.unit.max*=1.7;p.unit.pattern=['root']
  }else if(['thread','gun','egg','orb','echo','sun'].includes(rule)){
   p.unit=node(p,rule==='thread'?228:rule==='egg'?105:rule==='gun'?156:213+Z*32);
   p.unit.emblem=rule;
   if(rule==='thread')p.unit.guard=1.25
  }
  if(p.unit){p.unit.bound=true;p.unit.tagged=true}
  ring(p.knot||p,76,colors[Z])
 }
 notice(L(desc),2.2)
}
function wardAim(){
 if(!trial)return;
 const list=trial.pts.filter(q=>!q.done);
 if(!list.length)return;
 let p=list[0];
 if(p.unit)for(let q of list)if(dist(q.knot||q.unit,P)<dist(P,p.knot||p.unit))p=q;
 if(trial.rule==='scale')p=list[+(P.x>540)]||p;
 return p.knot||p.unit||p
}
function wardBreak(t){
 trial=null;boss.guard=0;boss.stun=1.3;breakGuard(boss,500);
 let remark=[
  '鞋带系好了。|Laces tied.', '两个人都松开了手。|Both singers let go.',
  '缆绳断了。|The skiff breaks free.', '城，浮起来了。|The city rises.',
  '最后一锤。|The last hammer blow.', '窗子一扇扇亮了。|The windows light up.',
  '有人从茧里伸出手。|A hand reaches out.', '人都过桥了。|Everyone is across.',
  '星图上，少了一点。|One star erased.', '你的手背爬满皱纹。|Your hands wrinkle.',
  '天暗下来了。|Night falls.', '两顶小头盔。|Two little helmets.', '接住了。|Caught.'
 ][boss.ref];
 if(t.rule==='thread'&&t.saved===1)remark='只剩一个声音。|Only one voice left.';
 else if(!boss.outcome)remark=t.rule==='scale'?'最后一根羽毛。|The last feather.':'神契破碎|WARD BROKEN';
 ring(boss,321,colors[Z],.5);notice(L(remark),1.55)
}
function wardStep(dt){
 if(!trial||!boss||boss.hp<=0)return;
 const t=trial,k=t.rule,cc=colors[Z];
 t.age+=dt;t.next-=dt;
 if(k==='star'&&t.first&&t.age-t.first>4&&!t.late){t.late=true;notice(L('星图摹好了。|The chart is copied.'),1)}
 if(k==='dash'&&!t.ready&&t.first&&t.age-t.first>=3.1){t.ready=true;notice(L('鞋带系好了。|Laces tied.'),1)}
 if(k==='orb'&&t.first&&t.age-t.first>pi/.44&&!t.late){
  t.late=true;notice(L('余热流进了王宫。|The palace takes the heat.'),1.4)
 }
 if(k==='thread')for(let p of t.pts)p.unit.guard=Math.max(0,p.unit.guard-dt);
 for(const p of t.pts){
  if(p.done)continue;
  if(p.unit){
   if(k==='orb'||k==='sun'){
    const a=t.age*(k==='sun'?.68:.44)+t.pts.indexOf(p)*pi;
    p.unit.x=540+cos(a)*257;p.unit.y=316+sin(a)*134
   }
   p.x=p.unit.x;p.y=p.unit.y;
   if(p.unit.hp<=0){p.done=true;if(k==='orb')t.first??=t.age}
   else if(k==='thread'&&P.dash>0&&dist(P,p.knot)<72){
    p.done=true;p.unit.hp=0;t.saved++;ring(p.knot,135,'#fff4c1');
    label(p.knot,L('解开|FREED'),'#ffe68b',true)
   }else if(k==='egg'&&t.age>=8){
    t.late=true;let hatch=spawn(22,limit(polar(p,rand(tau),70)));hatch.pattern=['pinch','rush'];hatch.distance=136;p.unit.hp=0;p.done=true
   }
  }else if((k==='dash'||k==='star')&&P.dash>0&&dist(P,p)<63){
   p.done=true;t.first??=t.age
  }else if(k==='hold'&&p===wardAim()||k==='scale'){
   p.fill=clamp(p.fill+(dist(P,p)<86?dt:-dt*.84),0,1);
   if(p.fill>=1){
    p.done=true;
    if(k==='scale'){
     t.paid=p.x<540;
     if(t.paid){R.max=Math.max(1,R.max-10);R.hp=Math.min(R.hp,R.max)}
     for(let q of t.pts)q.done=true;
     ring(p,226,cc);sparks(p,cc,30);break
    }
   }
  }
  if(p.done){sparks(p,cc,20);ring(p,130,cc);addU(6)}
 }
 if(t.pts.every(p=>p.done)){
  boss.outcome=wardResult(t);wardBreak(t);return
 }
 if(t.next>0)return;
 t.next=k==='bait'||k==='claw'?2.2:3.85;t.seq++;
 for(const p of t.pts){
  if(p.done)continue;
  if(k==='gun')line(p,p.x<540?0:pi,748,42,.92,14);
  if(k==='guard')warn(p,122,1.04,12,{inner:57});
  if(k==='thread'){
   // Each remaining voice holds one taut thread outside the doorway.
   // Cutting the knot cancels that singer's lash before it can land.
   let a=dir(p,p.knot);
   line(p,a,dist(p,p.knot)+56,20,.94,12,{singer:p,stitch:true})
  }
 }
 if(['bait','claw','gun','echo','guard'].includes(k))Mix.ward(boss.ref);
 if(k==='guard'&&t.seq===2)later(1.04,()=>{
  if(trial===t&&t.pts.some(p=>p.unit.hp>0)){
   t.late=true;notice(L('桥断了。|The bridge gives way.'),1.36)
  }
 },boss);
 if(k==='bait'){
  const at={x:P.x,y:P.y};
  warn(at,118,.98,20);
  later(.98,()=>{
   if(trial!==t)return;
   for(let p of t.pts)if(!p.done&&dist(p,at)<134){p.done=true;ring(p,147,cc);sparks(p,cc,24)}
  },boss)
 }
 if(k==='claw'){
  const start={x:540,y:304};
  // The pounce comes from the sun, not the roaming boss. Once telegraphed
  // the line stays put, so a last-second dodge never moves the impact.
  const a=dir(start,P);
  line(start,a,506,40,.95,17,{amber:true,melee:boss});
  later(.95,()=>{
   if(trial!==t)return;
   for(let p of t.pts)if(!p.done&&Math.abs(delta(a,dir(start,p)))<.44){p.done=true;ring(p,136,cc);sparks(p,cc,22)}
  },boss)
 }
 if(k==='dash')warn(wardAim(),202,1.2,13,{inner:82});
 if(k==='star'){
  const q=wardAim(),a=dir(q,P);
  line(q,a,700,22,.91,13,{amber:true,melee:boss});
  const reflected={x:1080-q.x,y:624-q.y};
  line(reflected,a+pi,700,16,1.54,12,{melee:boss})
 }
 if(k==='hold')warn(wardAim(),299,1.1,12,{inner:99});
 if(k==='echo'){
  let q={x:1080-P.x,y:612-P.y};link(q,P,cc);
  line(q,dir(q,P),915,31,.89,17,{amber:true,melee:boss,reflection:true})
 }
}
function wardResult(t=trial){
 if(!t)return boss?.outcome||0;
 const k=t.rule;
 if(k==='thread')return [0,2,1][t.saved];
 if(k==='scale')return +!!t.paid;
 if(k==='echo')return +!!t.caught;
 if(!t.pts.every(p=>p.done||p.unit&&p.unit.hp<=0))return 0;
 if(k==='gun')return +(t.age<=8);
 if(k==='dash')return +!!t.ready;
 return +!t.late
}
function drawWard(){
 if(boss?.ref===1){
  // The one aisle her spears never cross.
  let x=491;g.fillStyle='#ffe2ae10';g.fillRect(x-46,81,92,442);
  for(let s of [-1,1])beam(x+s*45,122,x+s*45,516,'#f0cf8d60',2);
  const freed=trial?.saved??(boss.outcome===1?2:boss.outcome===2?1:0);
  Lantern.doorway(g,x,freed,clock)
 }
 if(!trial||!boss)return;
 const cc=colors[Z],k=trial.rule;
 oval(boss.x,boss.y-59,76,cc+'ae',2.5);
 for(let p of trial.pts){
  if(p.done)continue;
  const mark=p.knot||p.unit||p;
  if(p.knot){
   beam(p.x,p.y-25,mark.x,mark.y-11,'#ff3f53',4);
   beam(mark.x,mark.y-11,491,106,'#ef3045a3',3);
   for(let i of [-1,1])oval(mark.x+i*11,mark.y-12,12,'#ff293d',5,8)
  }else if(p.unit)beam(mark.x,mark.y-20,boss.x,boss.y-48,cc+'98',2);
  if(k==='claw'){beam(540,304,p.x,304,'#e89c4480',5);glow(540,304,56,'#ffa029');oval(540,304,17,'#f59d38')}
  let r=k==='hold'||k==='scale'?86:p.knot?65:p.unit?43:59;
  if(k==='hold'&&p!==wardAim())continue;
  oval(mark.x,mark.y,r,cc+'2a');oval(mark.x,mark.y,r,'#fff3a6',2.4);
  oval(mark.x,mark.y,r-7,cc,1);
  if(!p.unit||p.knot){
   let y=mark.y-30+5*sin(clock*4);
   glow(mark.x,y,48,cc);
   if(!p.knot){gem(mark.x,y,14,26,'#fdea98');gem(mark.x,y,9,19,'#704727')}
   let hint=k==='dash'?(!trial.first||trial.ready?'闪入|DASH':'等一等|WAIT'):k==='star'?'闪入|DASH':k==='bait'||k==='claw'?'引击|LURE':k==='thread'?'闪过红结|DASH':k==='scale'?p.x<540?'我 · −10|ME −10':'她 · 羽|HER WING':'驻守|HOLD';
   ink(L(hint),mark.x,y-40,19,'#ffeca2');
   if(k==='hold'||k==='scale'){g.beginPath();g.arc(p.x,p.y,r-3,-pi/2,tau*p.fill-pi/2);g.strokeStyle='#fff';g.lineWidth=7;g.stroke()}
  }
  if(k==='guard'||k==='sun'){
   ink(L(k==='guard'?(trial.late?'桥断|FALLEN':'护桥|BRIDGE'):(trial.late?'空盔|EMPTY':'囚日|PRISON')),mark.x,mark.y-83,17,'#ffe2a4')
  }
  if(k==='orb'&&trial.first&&!trial.late){
   g.strokeStyle='#ffe399';g.lineWidth=5;g.beginPath();g.arc(mark.x,mark.y,r,-pi/2,pi*1.5-2*(trial.age-trial.first)*.44);g.stroke()
  }
  if(k==='gun'||k==='egg'||k==='star'&&trial.first||k==='dash'&&trial.first){
   const left=(k==='star'?4+trial.first:k==='dash'?3.1+trial.first:8)-trial.age;
   if(left>0)ink(left.toFixed(1),mark.x,mark.y+45,18,'#fff2c3')
  }
 }
}
function emblem(e){
 const color='#ffe9ac',kind=e.emblem;
 if(kind==='thread'){
  glow(0,-34,48,'#eb855e');oval(0,-39,12,'#c58f66');oval(0,-46,13,'#38223b',0,8);
  g.fillStyle='#412133';g.fillRect(-14,-28,28,28);gem(0,-20,8,15,color);
  beam(-8,-36,8,-36,'#e22342',3);return
 }
 if(kind==='egg'){oval(0,-24,15,'#dd8eb0',0,24);for(let j=0;j<6;j++)beam(-11,-39+j*6,12,-33+j*6,'#7c315a',2);return}
 if(kind==='gun'){let s=e.x<540?1:-1;beam(-9*s,-22,35*s,-22,'#8d6950',16);oval(-5,-14,15,'#4f2c26');oval(-5,-14,15,color,2);beam(-5,-14,0,6,'#f4b25f',3);return}
 if(kind==='echo'){oval(0,-30,16,'#4b6b90',0,26);oval(0,-30,16,color,3,26);beam(-10,-26,5,-48,'#f4f6ff',3);return}
 glow(0,-25,54,'#ff7526');oval(0,-23,21,'#c74129');oval(0,-23,18,color,3);
 if(kind==='sun'){oval(0,-24,10,'#301d24');beam(-6,-24,6,-24,color,3)}
 else gem(0,-24,10,14,color)
}
