'use strict';
const styles=[
 [['落月|Moonfall','闪避后首刀释放往返剑弧。|The first cut after dashing throws a returning crescent.'],['逆鳞|Reversal','终斩蓄起一次剑格，自动弹反下一次金色攻击。|A finisher banks a guard against the next amber strike.']],
 [['龙牙|Dragon Fang','终刺后爆出第二道远距枪芒。|A second, piercing thrust follows your finisher.'],['断流|Undertow','破阵落地回拉周围敌人，震裂护甲。|Vault draws nearby foes in and cracks armor on landing.']],
 [['贯日|Daybreak','第三箭变成重弩，击穿整列并破架。|Every third shot pierces the line and crushes guard.'],['星雨|Stardrops','箭雨同时向四周射出两轮箭矢。|Volley fires two extra radial salvos.']],
 [['山崩|Landslide','终斩在目标脚下留下延迟爆震。|The last blow plants a delayed shock beneath your foe.'],['离斧|Hurl','闪避追击掷出回旋斧。|Dash attacks throw a spinning axe.']],
 [['钉影|Pin','第五刀放出三柄穿透飞刀。|Every fifth slash releases three piercing knives.'],['割喉|Cutthroat','瞬杀绕至敌后。背击再次引发撕裂。|Flurry appears behind its prey. Backstabs rupture again.']],
 [['噬魂|Devour','黑洞坍缩时爆炸并回复神怒。|The vortex implodes and grants wrath.'],['夜鸦|Ravens','闪避时留下两只追踪魂鸦。|Dashing leaves two homing ravens behind.']],
 [['震掌|Tremor','终拳震出三道地裂。|The last punch sends out three fissures.'],['铁山|Ram','闪避撞飞沿途敌人并削架。|Dashing through enemies launches them and breaks guard.']],
 [['割麦|Harvest Moon','闪避后甩出全周刃环并吸聚敌人。|A dash attack sweeps a full circle and draws enemies in.'],['索命|Tether','回镰归来时在身边引发魂爆。|A soul burst surrounds you when Reap returns.']]
];
function train(e){
 e.blocker=!e.boss&&([4,8,12,15,20,28,35,39].includes(e.type)||e.heavy);
 e.face=dir(e,P);e.resolveMax=e.boss?138+Z*10:e.heavy?72:e.blocker?48:32;
 e.poise=e.resolveMax;e.broken=e.open=e.call=0
}
function breakGuard(e,n){
 if(!e||e.node||e.hp<=0||e.broken>0||e.guard>0||e.boss&&trial)return;
 e.poise=Math.max(0,e.poise-n);
 if(e.poise>0)return;
 if(e.boss)Duels.cancel(e);
 e.broken=e.boss?1.28:1.65;e.stun=e.broken;e.attack=e.charge=0;e.cd=.5;
 e.fray=Math.max(e.fray||0,e.broken);
 for(let o of warnings)if(o.melee===e||o.actor===e)o.cancel=true;
 for(let o of after)if(o.owner===e)o.cancel=true;
 if(e.boss||e.heavy)tone('break');
 label(e,L('崩解|BREAK'),'#a2fff5',true);ring(e,110,'#9affe8');sparks(e,'#ffdb91',17);
 hitPause=Math.max(.068,hitPause);R.breaks=(R.breaks||0)+1;if(R.bellHeal&&(e.heavy||e.boss))heal(4)
}
function duelTick(e,dt){
 if(e.broken>0){e.broken-=dt;if(e.broken<=0)e.poise=e.resolveMax}
 if(e.open>0)e.open-=dt;
 if(e.call>0)e.call-=dt;
 if(e.attack<=0&&e.charge<=0&&e.stun<=0&&e.broken<=0){
  let turn=(e.blocker?1.55:e.boss?2.7:5.4)*dt;
  e.face+=clamp(delta(dir(e,P),e.face),-turn,turn)
 }
}
function brokenPower(e,n,opt){
 if(e.node)return n;
 let front=Math.abs(delta(dir(e,P),e.face)),facing=front<1.17;
 if(e.boss){
  const scale=Duels.guard(e,opt,front);
  if(scale<1)return n*scale;
  n*=scale
 }
 if(e.blocker&&e.broken<=0&&facing&&!opt.bypass){
  if(opt.direct){
   breakGuard(e,opt.fin?13:3);
   if(e.call<=0){label(e,L('绕后|FLANK'),'#b4d9ff');e.call=1.5}
  }
  return n*(opt.direct?.25:.65)
 }
 if(opt.direct){
  let back=front>2.15&&(e.attack>0||e.open>0||e.blocker||e.boss);
  breakGuard(e,opt.crush?26:back?14:opt.fin?11:opt.knock>0?2:1.2);
  if(back&&e.broken<=0){
   if(e.call<=0){
    label(e,L('背击|BACKSTAB'),'#ffc479',true);e.call=.74;
    if(R.w===4&&R.style===1){ring(e,95,'#ff5e58');n+=45*might()}
   }
   n*=1.65
  }
 }
 if(e.broken>0)n*=opt.direct?1.55:1.15;
 return n
}
function guardStep(dt){
 for(let k of ['parryCD','guardTime','reply'])P[k]-=dt;
 if(press[9]>0&&P.parryCD<=0&&P.dash<=0&&P.vault<=0){
  press[9]=0;P.parryCD=1.05;P.guardTime=.245;P.cd=Math.max(P.cd,.15);P.parried=false;
  arc(P,aim(),81,1.74,'#ffe5a7',.23);tone('cut')
 }
}
function deflect(src){
 let e=src?.melee||src?.owner||src?.actor;
 if(!src?.amber||!(P.guardTime>0||P.bank)||P.dash>0)return false;
 if(!e||e.hp<=0)e=nearest(P);
 const fresh=!P.parried||P.bank;
 P.bank=false;P.parried=true;P.guardTime=Math.max(P.guardTime,.115);P.inv=Math.max(.35,P.inv);
 if(src.bad&&e)bullet(P,dir(P,e),757,Math.max(47,src.n*4)*might(),'#aafaff',{life:2.25,track:true,crush:true,direct:true,r:13});
 if(e&&!e.node&&e.hp>0){
  if(e.boss&&src.duel)Duels.parry(e);
  e.charge=0;e.attack=0;e.stun=Math.max(e.stun,e.boss?.32:.82);e.open=1;
  if(fresh){breakGuard(e,e.boss?63+(R.tongs?25:0):e.resolveMax);link(P,e,'#c7fff4')}
 }
 if(fresh){
  if(trial?.rule==='echo'&&src.reflection){trial.caught=true;for(let p of trial.pts)if(!p.done&&p.unit)hit(p.unit,p.unit.max*2,{bypass:true})}
  R.parries=(R.parries||0)+1;P.reply=1.14;P.cd=0;P.art=Math.max(0,P.art-.9);P.parryCD=.28;
  addU(14);slow=.26;hitPause=.061;rumble=6;ring(P,143,'#a8fafd');sparks(P,'#ffeca8',30,378);
  notice(L('回锋  ·  攻击反杀|PARRY   /   STRIKE TO RIPOSTE'),1);
  trigger(11,e);tone('perfect')
 }
 return true
}
function riposte(a){
 const e=nearest(P);if(!e)return;
 P.reply=0;P.inv=Math.max(.32,P.inv);P.swing=.24;P.cd=.24;P.a=a;P.look=cos(a)<0?-1:1;P.turn=-1;
 let d=dist(P,e);if(d>88&&d<302)Object.assign(P,limit(polar(e,a+pi,55)));
 const c='#c1ffff';effect('thrust',P,c,.26,{a,r:Math.min(425,d+82)});
 arc(P,a,164,1.9,c,.27);
 if(dist(P,e)>185)bullet(P,a,998,135*might(),c,{direct:true,track:true,pierce:true,r:19,crush:true,life:1.9});
 else for(const x of foes)if(dist(P,x)<175+x.r)hit(x,115*might(),{direct:true,bypass:true,fin:true,knock:28});
 trigger(1,e);tone('crit')
}
function styledCut(a,fin,rush){
 let w=R.w,s=R.style;if(s==null)return;
 const c=hero[7],e=nearest(P);
 const shot=(n,b=a,opts={})=>bullet(P,b,660,n*might(),c,{pierce:true,life:1.46,...opts});
 if(w===0&&s===0&&rush)shot(47,a,{back:true,wave:true,r:24});
 if(w===0&&s===1&&fin&&e&&dist(e,P)<172)P.bank=true;
 if(w===1&&s===0&&fin)later(.14,()=>shot(80,a,{arrow:true,r:18,life:.61}));
 if(w===3&&s===0&&fin&&e){const q=polar(P,a,133);ring(q,109,c);later(.39,()=>circle(q,141,92*might(),c))}
 if(w===3&&s===1&&rush)shot(80,a,{disc:true,r:38,back:true});
 if(w===4&&s===0&&fin)for(let i=-1;i<=1;i++)shot(22,a+i*.27,{arrow:true,life:.59});
 if(w===6&&s===0&&fin)for(let i=-1;i<=1;i++)shot(36,a+i*.41,{wave:true,r:26,life:.49});
 if(w===7&&s===0&&rush){arc(P,0,227,pi,c);for(let x of foes)if(dist(P,x)<244){hit(x,42*might());if(!x.boss&&!x.node)move(x,dir(x,P),68)}}
}
function styledArt(q,v){
 if(R.style==null)return;
 if(R.w===2&&R.style===1)for(let j=0;j<2;j++)later(j*.75,()=>{for(let i=0;i<10;i++)bullet(q,i*tau/10+j*.31,426,48*v,hero[7],{arrow:true,pierce:true})});
 if(R.w===5&&R.style===0)later(2.21,()=>{circle(q,206,97*v,hero[7]);addU(10)});
 if(R.w===7&&R.style===1)later(1.02,()=>circle(P,190,115*v,hero[7]))
}
function styledDash(){
 if(R.w===5&&R.style===1)for(let i of [-1,1])bullet(P,P.da+i*pi/2,424,46*might(),hero[7],{track:1,life:1.85});
 P.rammed=[]
}
function ram(){
 if(R.w!==6||R.style!==1)return;
 for(const e of foes)if(e.hp>0&&dist(e,P)<e.r+44&&!P.rammed.includes(e)){
  P.rammed.push(e);breakGuard(e,31);hit(e,61*might(),{bypass:true,knock:48,direct:true})
 }
}
function guardVisual(e,h){
 if(e.node)return;
 if(e.blocker&&e.broken<=0){
  g.save();g.translate(0,-16);g.rotate(e.face);g.lineWidth=6;g.strokeStyle='#171921';g.beginPath();g.arc(0,0,e.r+14,-1.17,1.17);g.stroke();g.lineWidth=3;g.strokeStyle='#8ed1ff';g.stroke();g.restore()
 }
 if(!e.boss&&(e.heavy||e.blocker||e.poise<e.resolveMax)){
  let w=e.heavy?73:47;g.fillStyle='#080c16';g.fillRect(-w/2,-h-6,w,5);
  g.fillStyle='#9adfff';g.fillRect(-w/2,-h-5,w*e.poise/e.resolveMax,3)
 }
 if(e.broken>0)ink(L('破|BREAK'),0,-h-25,17,'#befcee');
 if(e.shining>elapsed){let z=Math.max(5,Math.min(30,70*(e.shining-elapsed)));glow(0,-h-25,28,'#ffae29');gem(0,-h-25,6,12,'#fff5a3');oval(0,-h-25,z,'#ffdd78',2.2)}
}
