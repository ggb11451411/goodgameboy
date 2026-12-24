'use strict';
// Boss time runs on the same fixed steps as the player. Each cast owns its
// hazards, sampled targets, trail and hit ledger. Nothing goes into the save.
const Duels=(()=>{
 const center={x:540,y:312},copy=p=>({x:p.x,y:p.y}),sat=v=>clamp(v,0,1);
 const mix=(a,b,t)=>a+(b-a)*sat(t),lerp=(p,q,t)=>({x:mix(p.x,q.x,t),y:mix(p.y,q.y,t)});
 const posts=[{x:339,y:215},{x:736,y:406}],steles=[{x:300,y:279},{x:548,y:340},{x:795,y:267}];
 const baths=[{x:326,y:396},{x:765,y:225}],logs=[{x:217,y:308},{x:860,y:313}];
 // Name, instruction, anticipation, active sequence, recovery, start and release cues.
 const book={
  toll:['空腹钟|Hollow bell','贴身避震|Stay close',1.02,.75,.51,'chain','toll'],
  clapper:['回摆|Backswing','弹回摆|Parry return',.72,.84,.64,'lock','axe'],
  hush:['绝音|Dead air','找缺口|Find gap',.93,.56,.58,'twang','toll'],
  requiem:['迟钟|Late toll','等第二响|Second toll',.78,1.21,.58,'chain','toll'],

  aisle:['送行枪|Procession','走门前|Doorway',1.16,.5,.54,'twang','cut'],
  hem:['收边|Hem','走出线头|Exit ends',.84,1.03,.54,'rustle','snap'],
  needle:['穿针|Needle','弹针尖|Parry tip',.71,.88,.5,'ping','bolt'],
  suture:['回缝|Backstitch','别走回头路|Keep going',.82,1.27,.48,'twang','snap'],

  broadside:['舷炮|Broadside','躲断桅后|Use cover',1.22,.7,.57,'chain','gun'],
  weigh:['起锚|Weigh anchor','离开锁链|Off chain',.92,1.07,.56,'lock','thud'],
  keel:['破浪斧|Keelhaul','穿过斧柄|Inside haft',.76,.78,.62,'unsheathe','axe'],
  salvage:['沉船令|Scuttle','避开缆绳|Leave ropes',.91,1.15,.41,'chain','snap'],

  deluge:['倾海|Deluge','走浪缺|Wave gap',.94,1.55,.56,'whale','wave'],
  sound:['潜城|Sounding','离开水痕|Off wake',1.1,.79,.7,'wave','crash'],
  fluke:['翻尾|Fluke','到头侧|By the head',.74,.59,.6,'whale','wing'],
  maelstrom:['托城|Upwell','站潮眼|Hold eddy',1.12,1.66,.48,'whale','wave'],

  fault:['断脊|Rift','避开岔口|Mind forks',.93,1.17,.54,'forge','rock'],
  bellows:['返锤|Rebound','侧走再弹|Parry return',.87,.93,.57,'lock','axe'],
  quench:['淬火|Quench','绕到背后|Flank',1.07,.77,.75,'vent','forge'],
  shards:['碎刃|Splinters','沿砧边走|Beside anvil',1,1.12,.53,'forge','glass'],

  grate:['焚床|Firebed','进冷槽|Cool down',.98,1.72,.35,'vent','lock'],
  vent:['吐焰|Furnace jet','绕背|Flank',.84,1.5,.6,'lock','vent'],
  stoke:['鼓风|Bellows','逆风进炉|Push inward',.85,1.26,.45,'chain','crash'],
  smelt:['流铁|Molten span','过冷槽|Use trough',1,1.8,.42,'vent','forge'],

  listen:['听丝|Listening','停步|Stand still',1.05,1.22,.53,'silk','twang'],
  shears:['剪翼|Shears','向翼后走|Behind her',.94,1.08,.63,'wing','snap'],
  spool:['吐丝|Spindle','穿过断线|Thread gaps',.86,1.4,.53,'silk','rustle'],
  shroud:['裹尸|Shroud','离开茧心|Off cocoons',1.24,1.43,.52,'twang','silk'],

  rut:['撞角|Antler run','引撞枯木|Bait log',.88,.81,.48,'hoof','clunk'],
  hind:['蹬蹄|Back kick','往头侧走|Go to head',.69,.66,.47,'hoof','thud'],
  briar:['生枝|Branching','穿枝隙|Between roots',.97,1.16,.51,'rustle','snap'],
  bridge:['春渡|Crossing','留在桥上|Stay on bridge',1.22,1.3,.39,'rustle','hoof'],

  chart:['拓星|Star map','离开足迹|Leave trail',1,.89,.53,'glass','ping'],
  survey:['窥天|Telescope','贴身绕转|Circle close',.8,1.58,.53,'ping','glass'],
  transit:['掩星|Transit','移向暗面|Dark side',1.17,.84,.53,'twang','crash'],
  redshift:['倒星河|Recession','别回头|Keep moving',.91,1.43,.53,'glass','bolt'],

  tribute:['称重|Tribute','换边|Switch sides',1.19,.83,.5,'chain','clunk'],
  pinion:['落羽|Pinions','站在羽影|Feather shade',1.24,1.28,.41,'wing','rustle'],
  plunge:['坠天|Plummet','弹落刃|Parry descent',.87,.92,.54,'wing','clang'],
  verdict:['偏秤|Judgment','去轻侧|Light pan',1.1,1.35,.54,'lock','chain'],

  stalk:['伏猎|Ambush','引撞墙|Bait a crash',.89,1.22,.53,'growl','thud'],
  rend:['剥日|Rend','穿过双爪|Between claws',.7,1.28,.49,'growl','snap'],
  drag:['衔日|Maw','远离獠牙|Outrange bite',.88,1.27,.48,'clunk','growl'],
  blackmane:['黑鬃|Black mane','躲开焦痕|Leave embers',.83,1.61,.46,'growl','vent'],

  noon:['白昼|High noon','站在碑影|Stele shade',1.32,1.18,.5,'crash','vent'],
  sundial:['日晷|Sundial','跟在针后|Trail hand',.87,1.93,.52,'chain','ping'],
  corona:['日冕|Corona','守住暗带|Stay in band',1.09,1.32,.46,'vent','crash'],
  eclipse:['囚日|Eclipse','击碎日核|Break core',3.24,.15,.63,'toll','rock'],
  nightfall:['日落|Sunset','侧光碑影|Side shade',1.34,1.36,.48,'crash','vent'],

  witness:['证词|Testimony','避开你的招|Leave echoes',.82,1.46,.48,'ping','unsheathe'],
  sentence:['宣判|Sentence','弹落剑|Parry drop',1.03,.72,.55,'unsheathe','axe'],
  reprisal:['驳回|Reprisal','停刀绕背|Stop or flank',1.08,.62,.61,'lock','clang'],
  behead:['断首|Last cut','离开双刃|Crossed swords',1.1,1.26,.55,'unsheathe','axe']
 };
 function init(e){
  DuelArt.load(e.ref);e.history=[];e.deeds=[];e.cd=.55;e.heat=0;e.travelled=0;e.track=0;
  e.last=copy(P);e.side=1;e.shelter=0;e.quenched=0;e.lastCast='';
  e.props=[[],[],posts,[],[],baths,[],logs,[],[],[],steles,[]][e.ref];
 }
 function cancel(e){
  const d=e.move;
  if(d?.core&&d.core.hp>0)d.core.hp=0
  e.move=null;e.shining=0;e.attack=0;e.dive=0;e.walk=false
 }
 function phase(e){
  cancel(e);e.pattern=bosses[e.ref][3].split(' ');e.seq=0;e.chosen=-1;e.cd=.36;
  e.open=0;
  // Phase-one attacks cannot overlap the scripted choice.
  for(let w of warnings)if(w.melee===e||w.actor===e||w.core)w.cancel=true
 }
 function parry(e){
  cancel(e);e.cd=.74;e.stun=.58;e.fray=Math.max(e.fray||0,1);
 }
 function record(kind,a){
  if(boss.ref!==12)return;
  boss.deeds.push({...copy(P),kind,a});if(boss.deeds.length>4)boss.deeds.shift();
  const d=boss.move;
  if(kind==='swing'&&d?.key==='reprisal'&&d.t<-.24&&dist(P,boss)<228&&Math.abs(delta(dir(boss,P),d.a))<1.45){
   d.angry=true;d.p=copy(P);d.a=dir(d.o,P)
  }
 }
 // A successful counter exposes the back for a punish. Wards own their
 // original timing and are not implicitly completed by a counter.
 function expose(e,d,txt,duration=.72){
  if(d.rewarded)return;
  d.rewarded=true;e.open=duration+.3;e.fray=Math.max(e.fray||0,duration+.28);
  label(e,L(txt),'#8bfff2',true);sparks(e,'#93fff7',10);
  if(!trial){e.poise=Math.max(1,e.poise-34);e.cd=Math.max(e.cd,duration);addU(7)}
 }
 function cast(e,key){
  const [name,hint,wind,span,rest,start,end]=book[key];
  const p=copy(P),o=copy(e),a=dir(o,p);
  const d=e.move={key,name,hint,wind,span,rest,end,t:-wind,o,p,a,side:e.side,marks:[],safe:[],struck:new Set(),triggers:new Set()};
  e.walk=false;e.attack=wind+span;e.face=e.a=a;e.look=cos(a)<0?-1:1;e.side=-e.side;
  e.lastCast=key;e.cd=0;Mix.cue(e.ref,o.x,false,start);
  switch(key){
   case 'weigh':d.anchor=limit(polar(p,a,24));break;
   case 'sound':case 'plunge':case 'stalk':case 'rut':case 'blackmane':case 'sentence':{
    d.dest=limit(polar(p,a,key==='rut'?520:key==='stalk'?129:key==='sentence'?-Math.min(86,dist(p,o)):22));break
   }
   case 'deluge':d.gap=clamp(p.y+(p.y>312?-129:129),179,448);break;
   case 'hem':d.axis=p.x<370?0:p.x>711?pi:pi/2;break;
   case 'suture':case 'chart':case 'redshift':{
    // Coalesce stationary samples, keeping both ends. A stack of twelve
    // indistinguishable telegraphs used to bury the player sprite.
    const path=e.history.slice(-12);
    d.path=path.filter((v,i)=>!i||dist(v,path[i-1])>4).map(copy);
    if(!d.path.length)d.path.push(copy(p));
    d.path.push(p);break
   }
   case 'tribute':case 'verdict':d.dir=p.x>540?1:-1;break;
   case 'hush':d.gap=dir(o,center)+(dist(o,center)<75?.55*e.side:0);break;
   case 'survey':d.aim=a;break;
   case 'briar':d.bud=lerp(o,p,.52);break;
   case 'witness':d.moves=e.deeds.slice(-3).map(m=>({...m}));
    if(!d.moves.length)d.moves=[{...p,kind:'swing',a:dir(p,o)}];break;
   case 'eclipse':{
    d.core=node(limit(polar(P,dir(P,e),164)),335);
    warn({x:540,y:310},680,3.24,17,{core:d.core});notice(L('击碎日核|SHATTER THE CORE'),2.42);break
   }
  }
  choreograph(e,d,0)
 }
 function distanceLine(p,h){
  let dx=h.q.x-h.x,dy=h.q.y-h.y,u=sat(((p.x-h.x)*dx+(p.y-h.y)*dy)/(dx*dx+dy*dy||1));
  return Math.hypot(p.x-h.x-u*dx,p.y-h.y-u*dy)
 }
 function insideMark(h,p){
  if(h.kind==='wire')return distanceLine(p,h)<=h.r;
  if(h.kind==='box')return Math.abs(p.x-h.x)<=h.w&&Math.abs(p.y-h.y)<=h.r;
  if(h.kind==='wave')return Math.abs(p.x-h.x)<=h.w&&Math.abs(p.y-h.y)>=h.r;
  if(h.kind==='all')return true;
  const r=dist(h,p);return r<=h.r&&r>=h.inner&&Math.abs(delta(dir(h,p),h.a))<=h.arc
 }
 function covered(d,p){return d.safe.some(z=>insideMark(z,p))}
 const live=(h)=>h.age>=0&&h.age<=h.dur;
 function dangerous(d,h,p){return live(h)&&!h.preview&&insideMark(h,p)&&!covered(d,p)}
 function choreograph(e,d,dt){
  const {key:k,o,p,a,t,wind,span,side:s}=d,phase=e.phase;
  d.marks=[];d.safe=[];d.decor=[];d.lift=0;
  // A marker contains exactly the geometry drawn, including round caps.
  const wire=(p,q,r)=>({kind:'wire',...copy(p),q,r});
  const box=(x,y,w,r)=>({kind:'box',x,y,w,r});
  const sector=(p,r,inner=0,a=0,arc=pi)=>({kind:'sector',...copy(p),r,inner,a,arc});
  const safe=(shape,skin)=>d.safe.push({...shape,skin});
  function mark(shape,id,on,dur,n,skin,opts={}){
   const age=t-on,lead=opts.lead??(wind+on);
   if(age < -lead-.0001||age>dur)return;
   d.marks.push({...shape,id,age,dur,n,skin,progress:sat(1+age/lead),...opts})
  }
  const at=(f)=>{const q=lerp(o,d.dest,f);e.x=q.x;e.y=q.y};
  const pulse=(name,on,where=o)=>{
   if(t<on||d.triggers.has(on))return;
   d.triggers.add(on);Mix.cue(e.ref,where.x,true,name);sparks(where,'#ffce96',7,155)
  };
  const chase=(r,n,id=1)=>mark(sector(e,r),id,0,.43,n,'horn',{onlyLive:true});
  const track=(q,to,r,on,dur,skin)=>mark(wire(q,to,r),-1,on,dur,0,skin,{preview:true});
  const red='thorn';
  switch(k){
   // Eno's bronze has a hollow centre. The delayed toll travels IN.
   case 'toll':{
    let r=mix(170,623,t/.75);
    mark(sector(o,r,r-63),0,0,.75,15,'bronze');
    if(t>.4&&dist(P,o)<101)expose(e,d,'钟下|HOLLOW');break
   }
   case 'clapper':{
    mark(sector(o,273,60,a+.55*s,1.18),0,0,.14,16,'bronze');
    mark(sector(o,229,0,a-.34*s,1.63),1,.68,.16,18,'blade',{amber:true,lead:.53});
    pulse('toll',.68);break
   }
   case 'hush':
    mark(sector(o,970,25,d.gap+pi,pi-.62),0,0,.56,17,'bronze',{sustain:true});
    safe(sector(o,970,0,d.gap,.62),'mute');break;
   case 'requiem':{
    const r=mix(482,85,(t-.54)/.67);
    mark(sector(o,170),0,0,.15,14,'bronze');
    mark(sector(o,r,r-56),1,.54,.67,17,'bronze',{lead:.62});pulse('toll',.54);break
   }

   // The nave is the only place untouched by the descending procession.
   case 'aisle':
    for(let j=0;j<8;j++)if(j!==3){
     const x=176+j*105;
     mark(box(x,310,52.5,215),0,.044*Math.abs(3-j),.29,15,'spear')
    }
    safe(box(491,310,52.5,215),'door');
    if(t>.29&&covered(d,P))expose(e,d,'让路|PASSAGE',.81);break;
   case 'hem':{
    const half=206,axis=d.axis;
    for(let j of [-1,1]){
     const c=polar(p,axis+pi/2,j*mix(154,0,t/.83));
     mark(wire(polar(c,axis,half),polar(c,axis,-half),19),0,0,1.03,16,'thread');
    }
    if(t>=.78) pulse('twang',.78,p);break
   }
   case 'needle':{
    const tip=limit(polar(p,a,170));
    mark(wire(o,tip,18),0,0,.18,17,'pin',{amber:true});
    const hook=polar(lerp(o,tip,.5),a+s*pi/2,130);
    mark(wire(tip,hook,21),1,.69,.19,14,'thread',{lead:.5});
    mark(wire(hook,o,21),1,.69,.19,14,'thread',{lead:.5});pulse('twang',.69,tip);break
   }
   case 'suture':{
    const left={x:119,y:p.y},right={x:961,y:p.y};
    let trail=d.path;
    for(let j=0;j<2;j++){
     let q=trail[j?trail.length-1:0],end=j?right:left;
     mark(wire(end,q,24),j,j*.61,.63,14,'thread',{lead:.78})
    }
    for(let i=1;i<trail.length;i++)
     mark(wire(trail[i-1],trail[i],28),2,.37+i*.043,.34,14,'thread',{lead:.68});
    pulse('snap',.61,right);break
   }

   // Cannon smoke streams past the broken masts; the unlit strips are real cover.
   case 'broadside':{
    let fromRight=s<0;
    mark({kind:'all',...center},0,0,.7,19,'cannon',{sustain:true,right:fromRight});
    for(let q of posts){
     let edge=fromRight?85:994;
     safe(box((q.x+edge)/2,q.y,Math.abs(edge-q.x)/2,62),'mast')
    }
    if(t>.47&&covered(d,P))expose(e,d,'哑炮|MISFIRE');
    if(t>=0&&P.dash<=0&&!covered(d,P))move(P,fromRight?pi:0,dt*143);
    break
   }
   case 'weigh':{
    let q=d.anchor;
    mark(sector(q,86),0,0,.16,16,'anchor');
    d.hook=lerp(q,o,(t-.4)/.64);d.decor.push({kind:'chain',o,q:d.hook});
    mark(wire(o,d.hook,27),1,.39,.68,16,'rope',{lead:.68,pull:113,amber:true});pulse('chain',.38,q);break
   }
   case 'keel':
    mark(sector(o,341,110,a,1.18),0,0,.24,19,'blade',{amber:true});
    mark(wire(polar(o,a,101),polar(o,a,494),36),1,.6,.18,15,'wake',{lead:.44});
    pulse('wave',.59);break;
   case 'salvage':{
    const q=trial?.pts.filter(p=>!p.done).map(copy)||posts;
    for(let pt of q){
     const anchor=lerp(pt,center,t/1.15);
     mark(wire(pt,polar(anchor,dir(pt,center),177),31),0,0,1.15,15,'rope',{pull:74})
    }
    break
   }

   // A notch travels with the crest. The diving body leaves a lasting wake.
   case 'deluge':{
    let x=mix(s>0?986:94,s>0?94:986,t/1.55);
    let y=d.gap+(phase?58*sin(sat(t/1.55)*pi)*s:0);
    mark({kind:'wave',x,y,w:56,r:79},0,0,1.55,18,'surf',{push:s>0?pi:0});
    safe(box(x,y,72,77),'foam');break
   }
   case 'sound':{
    const j=sat((t+.58)/.7);
    d.lift=sin(j*pi)*84;at(j);e.dive=j>.63&&j<.97?.1:0;
    mark(wire(o,d.dest,71),1,.24,.55,13,'wake',{lead:.84});
    mark(sector(d.dest,136),0,0,.24,20,'splash');break
   }
   case 'fluke':
    e.look=cos(a)>0?-1:1;e.face=a+pi;
    mark(sector(o,432,33,a,1.84),0,0,.33,18,'wake',{push:a});
    mark(sector(o,207,0,a+pi,.56),1,.47,.12,15,'whale',{amber:true,lead:.53});break;
   case 'maelstrom':{
    let q=trial?.rule==='hold'?wardAim():center;
    if(!q)q=center;
    if(!d.eye||dist(q,d.eye)>5){d.eye=copy(q);d.adjust=t+.77}
    const r=Math.max(110,mix(390,144,t/1.66));
    mark(sector(q,r,89),0,0,1.66,13,'splash',{sustain:true,preview:t<d.adjust});
    safe(sector(q,89),'foam');
    if(t>0&&dist(q,P)>99&&dist(q,P)<r&&P.dash<=0)move(P,dir(P,q)+s*.93,54*dt);
    break
   }

   // The smith sends a fracture down one seam, then forks it on impact.
   case 'fault':{
    let f=polar(o,a,Math.min(224,Math.max(90,dist(p,o)*.7)));
    mark(wire(o,f,48),0,0,.44,18,'fracture');
    for(let side of [-1,1]){
     let tail=polar(f,a+side*.52,370);
     mark(wire(f,tail,34),1,.51,.66,18,'fracture',{lead:.69})
    }
    pulse('forge',.5,f);break
   }
   case 'bellows':
    mark(box(p.x,p.y,76,96),0,0,.24,21,'anvil');
    mark(sector(o,264,0,a,2.14),1,.75,.18,18,'blade',{amber:true,lead:.51});
    pulse('clang',.75);break;
   case 'quench':
    mark(sector(o,517,0,a,1.48),0,0,.77,21,'fracture',{sustain:true});
    if(t>.11&&Math.abs(delta(dir(o,P),a))>1.77&&dist(o,P)<196)expose(e,d,'锤后|FLANK');break;
   case 'shards':{
    const anvils=trial?.rule==='bait'?trial.pts:[{x:253,y:221},{x:827,y:394}];
    for(let q of anvils){
     let b=dir(q,center);
     for(let side of [-1,1]){
      let c=polar(q,b+side*pi/2,105);
      mark(wire(c,polar(c,b,353),22),0,0,1.12,15,'shard')
     }
    }break
   }

   // Heat is exposure, not a single dodge check. A trough dumps the gauge.
   case 'grate':
    // The iron carapace vents into the floor by the firebox as well.
    mark(sector(o,118),0,0,1.72,13,'grate',{heat:true});
    for(let i=0;i<5;i++){
     let y=142+85*i;if(i%2===(s>0?1:0))continue;
     mark(box(540,y,446,39),0,0,1.72,13,'grate',{heat:true})
    }break;
   case 'vent':{
    const b=a+s*mix(-.86,.86,t/1.5);
    mark(sector(o,563,0,b,.62),0,0,1.5,14,'jet',{heat:true});
    if(t>.64&&dist(P,o)<168&&Math.abs(delta(dir(o,P),b))>2)expose(e,d,'炉背|COLD IRON');
    break
   }
   case 'stoke':
    mark(sector(o,525,181),0,0,1.26,14,'grate',{heat:true});
    if(t>=0&&P.dash<=0&&dist(o,P)<521)move(P,dir(o,P),100*dt);
    break;
   case 'smelt':{
    let b=(trial?.rule==='orb'?trial.age:elapsed)*.44;
    let q={x:540+cos(b)*257,y:316+sin(b)*134};
    mark(wire(q,{x:1080-q.x,y:632-q.y},53),0,0,1.8,15,'molten',{heat:true});
    break
   }

   case 'listen':{
    // Move sensor is based on measured motion, never the state of a key.
    d.tension=t<0?0:clamp((d.tension||0)+e.travelled-dt*64,0,84);
    mark(wire(o,P,6),0,0,1.22,17,'silk',{preview:d.tension<46,sustain:true});
    if(t>1&&d.tension<3&&!d.struck.size)expose(e,d,'静默|SILENCE');
    break
   }
   case 'shears':
    for(let j of [-1,1]){
     const b=a+j*mix(1.32,0,t/.91);
     mark(wire(polar(o,b,32),polar(o,b,407),36),0,0,1.08,18,'wing')
    }
    pulse('axe',.9);break;
   case 'spool':{
    const b=a+s*mix(-.45,1.31,t/1.4);
    for(let j=0;j<3;j++){
     let r=b+j*tau/3;
     for(let [lo,hi] of [[25,119],[219,467]])mark(wire(polar(o,r,lo),polar(o,r,hi),16),0,0,1.4,16,'thread')
    }
    break
   }
   case 'shroud':{
    let pts=trial?.rule==='egg'?trial.pts.filter(q=>!q.done):[p,polar(o,a+.9,158),polar(o,a-.9,158)];
    for(let q of pts){
     let r=mix(165,15,t/1.43);
     mark(sector(q,r+22,Math.max(0,r-22)),0,0,1.43,14,'silk')
    }break
   }

   case 'rut':{
    track(o,d.dest,58,0,.42,'horn');
    if(!d.crashed){
     at(t/.43);
     if(t>0&&logs.some(q=>dist(q,e)<69)){
      d.crashed=true;e.cd=1.07;expose(e,d,'折角|SNAGGED',1.42);pulse('snap',t,e)
     }
    }
    if(!d.crashed){
     chase(66,18);
     mark(sector(d.dest,127,24,a,1.76),2,.63,.18,15,'horn',{lead:.56,amber:true})
    }break
   }
   case 'hind':
    // He turns away before kicking, leaving the opposite flank open.
    e.look=cos(a)>0?-1:1;e.face=a+pi;
    for(let side of [-1,1]){
     let q=polar(o,a+side*pi/2,37);
     mark(wire(q,polar(q,a+side*.17,232),44),0,0,.27,18,'hoof',{amber:true})
    }break;
   case 'briar':{
    let q=d.bud;
    mark(wire(o,q,32),0,0,.33,15,red);
    for(let j of [-1,1]){
     let v=polar(q,a+j*.74,131);
     mark(wire(q,v,27),1,.24,.77,14,red);
     for(let m of [-1,1])mark(wire(v,polar(v,a+j*.62+m*.66,238),21),1,.61,.55,16,red,{lead:.76})
    }break
   }
   case 'bridge':{
    let f=trial?.rule==='guard'?trial.pts:logs;
    let r=mix(120,69,t/1.3);
    mark({kind:'all',...center},0,0,1.3,14,'roots',{sustain:true});
    safe(wire(f[0],f[1],r),'wood');break
   }

   case 'chart':{
    const path=d.path;
    for(let i=1;i<path.length;i++){
     let v=path[i];
     mark(wire(path[i-1],v,37),0,i*.022,.55,17,'star');
     if(i%3===0)mark(sector(v,76),0,.16+i*.019,.31,17,'star')
    }break
   }
   case 'survey':{
    const aim=dir(o,P);
    if(t>0)d.aim+=clamp(delta(aim,d.aim),-dt*1.22,dt*1.22);
    mark(wire(polar(o,d.aim,67),polar(o,d.aim,988),31),0,0,1.58,16,'scope',{sustain:true});
    if(t>.75&&Math.abs(delta(aim,d.aim))>1.85)expose(e,d,'失焦|LOST');
    break
   }
   case 'transit':{
    const q=lerp(center,p,.5),b=dir(q,p);
    mark(sector(q,510,26,b,pi/2),0,0,.84,18,'star',{sustain:true});
    safe(sector(q,510,0,b+pi,pi/2),'dark');break
   }
   case 'redshift':{
    let trail=d.path,step=Math.max(1,Math.floor(trail.length/4));
    for(let i=0;i<4;i++){
     const q=trail[Math.max(0,trail.length-1-i*step)];
     let v={x:1080-q.x,y:624-q.y};
     mark(wire(q,v,19),i,i*.34,.39,15,'star',{lead:.82});
     pulse('glass',.34*i,q)
    }break
   }

   case 'tribute':
    mark(box(540+d.dir*222,310,224,226),0,0,.83,18,'scale',{sustain:true});
    if(t>=0&&P.dash<=0)move(P,d.dir>0?0:pi,dt*97);
    break;
   case 'pinion':
    mark({kind:'all',...center},0,0,1.28,17,'feather',{sustain:true});
    for(let c of [-1,1]){
     let q={x:540+c*218,y:308-c*mix(58,-62,t/1.28)};
     safe(wire(polar(q,-.65,82),polar(q,pi-.65,82),70),'feather')
    }break;
   case 'plunge':
    at((t+.22)/.27);d.lift=102*sin(pi*sat((t+.76)/.82));
    mark(sector(d.dest,128),0,0,.16,20,'wing',{amber:true});
    for(let c of [-1,1])mark(wire(polar(d.dest,c*pi/2,79),polar(d.dest,c*pi/2,410),46),1,.58,.34,15,'feather',{lead:.54});
    pulse('wing',.58);break;
   case 'verdict':{
    let side=trial?.rule==='scale'?d.dir:e.outcome===1?-1:1;
    // Safe pan is always left open during the choice.
    const w=mix(96,174,t/1.35);
    for(let c of [-1,1])if(trial||c!==side)mark(box(540+c*w/2,310,w/2,222),0,0,1.35,17,'scale',{sustain:true});
    if(!trial)mark(box(540+side*222,310,222,222),0,0,1.35,18,'scale',{sustain:true});
    break
   }

   case 'stalk':{
    // Tracks for the first part of the crouch only. From lock to contact,
    // both paws and the subsequent bite share the displayed landing point.
    if(t<-.53){
     d.a=dir(o,P);d.dest=limit(polar(P,d.a,131));e.face=d.a;e.look=cos(d.a)<0?-1:1
    }
    track(o,d.dest,59,0,.42,'paw');
    at(t/.42);d.lift=sin(pi*sat(t/.42))*63;
    chase(69,19);
    if(t>=.42&&(e.x<=120||e.x>=960||e.y<=113||e.y>=512)&&!d.connected){
     d.crashed=true;expose(e,d,'撞壁|CRASH',1.47);e.cd=1.1;pulse('rock',.42,e)
    }
    if(!d.crashed)mark(sector(d.dest,185,0,d.a+pi,1.23),2,1.03,.19,20,'fang',{lead:.61,amber:true});
    break
   }
   case 'rend':
    for(let i=0;i<2;i++){
     let j=i?-s:s,b=a+j*.84;
     mark(sector(o,298,41,b,.62),i,i*.51,.28,17,'paw',{amber:!!i,lead:.66})
    }
    mark(sector(o,156,0,a,.68),2,1.11,.17,17,'fang',{lead:.51});pulse('axe',.51);break;
   case 'drag':{
    if(t<.71&&t>-.33&&dist(o,P)<473&&P.dash<=0&&Math.abs(delta(dir(o,P),a))<.87)
     move(P,dir(P,o),145*dt);
    mark(sector(o,236,0,a,.98),0,.71,.48,22,'fang',{sustain:true});break
   }
   case 'blackmane':{
    track(o,d.dest,56,0,.4,'paw');at(t/.37);d.lift=45*sin(pi*sat(t/.37));
    chase(66,18);
    mark(wire(o,d.dest,49),1,.62,.99,15,'jet',{sustain:true,lead:.58});break
   }

   case 'noon':case 'nightfall':{
    mark({kind:'all',...center},0,0,span,22,'sun',{sustain:true});
    const vertical=k==='noon';
    for(let q of steles){
     let b=vertical?pi/2:s>0?0:pi;
     if(!vertical&&Math.abs(q.x-540)<30)b+=s*.33;
     safe(wire(polar(q,b,38),polar(q,b,vertical?250:266),vertical?67:56),'shade')
    }
    if(!covered(d,P))d.cover=0;
    if(t>0&&covered(d,P)&&!d.rewarded){
     d.cover=(d.cover||0)+dt;
     if(d.cover>.32){
      expose(e,d,'蔽日|VEILED',1.85);e.shelter=2.9;e.fray=2.9;P.art=Math.max(0,P.art-1.6);
      link(P,e,'#bffff4');Mix.cue(11,P.x,true,'glass')
     }
    }
    break
   }
   case 'sundial':{
    let b=dir(center,p)+s*mix(-.44,phase?4.57:3.83,t/1.93);
    mark(wire(center,polar(center,b,535),28),0,0,1.93,18,'hand',{sustain:true});
    if(phase)mark(wire(center,polar(center,b+pi,299),19),1,0,1.93,16,'hand',{sustain:true});
    break
   }
   case 'corona':{
    const r=mix(230,123,t/1.32);
    mark(sector(center,r-58),0,0,1.32,17,'sun',{sustain:true});
    mark(sector(center,583,r+58),0,0,1.32,17,'sun',{sustain:true});
    safe(sector(center,r+58,r-58),'dark');break
   }
   case 'eclipse':
    if(d.core.hp<=0){d.t=span;d.brokenCore=true;expose(e,d,'破日|ECLIPSED')}
    break;

   case 'witness':
    d.moves.forEach((m,i)=>{
     const dash=m.kind==='dash';
     mark(dash?wire(m,polar(m,m.a,216),32):sector(m,173,0,m.a,1.31),i,.58*i,.24,18,'echo',{amber:!dash,lead:.74,ghost:m});
     pulse(dash?'cut':'axe',.58*i,m)
    });break;
   case 'sentence':{
    if(t<-.58){d.a=dir(o,P);d.dest=limit(polar(P,d.a,-Math.min(92,dist(P,o))))}
    at((t+.22)/.22);let tip=polar(d.dest,d.a,196);
    mark(wire(o,tip,43),0,0,.17,22,'blade',{amber:true});
    if(phase)mark(wire(d.dest,polar(d.dest,d.a+pi,236),41),1,.55,.17,18,'blade',{lead:.49});
    break
   }
   case 'reprisal':{
    if(d.angry){
     mark(sector(o,294,0,d.a,2.21),0,0,.4,23,'blade',{amber:true});
    }else{
     mark(sector(o,228,0,a,1.45),0,0,.23,0,'ward',{preview:true});
     if(t>=0)expose(e,d,'空架|BAITED',1)
    }break
   }
   case 'behead':{
    const m={x:1080-o.x,y:624-o.y};
    mark(wire(o,polar(o,a,633),36),0,0,.19,20,'blade',{amber:true});
    mark(wire(m,polar(m,dir(m,p),655),36),1,.72,.25,20,'echo',{amber:true,lead:.63,ghost:{...m,a:dir(m,p)}});
    pulse('axe',.72,m);break
   }
  }
 }
 function contact(e,d,dt){
  let burn=false;
  for(let h of d.marks){
   if(!dangerous(d,h,P)||d.struck.has(h.id))continue;
   if(h.heat){burn=true;continue}
   if(P.inv>0&&P.dash<=0&&!(h.amber&&(P.guardTime>0||P.bank)))continue;
   // A moving wall may be crossed in a perfect dash. A sustained burn or
   // exposed deck is unsafe again as soon as invincibility expires.
   if(!h.sustain||P.inv<=0&&P.dash<=0)d.struck.add(h.id);
   if(P.inv<=0&&P.dash<=0)d.connected=true;
   hurt(h.n,{x:h.x,y:h.y,melee:e,duel:true,amber:h.amber});
   if(e.move!==d)return;
   if(P.dash<=0){
    if(h.pull)move(P,dir(P,e),h.pull);
    if(h.push!=null)move(P,h.push,90)
   }
  }
  if(e.ref===5){
   const cool=baths.some(q=>dist(P,q)<66);
   // The furnace stays hot between breaths. A dodge crosses the jet but
   // cannot reset accumulated heat. Water extinguishes it immediately.
   e.heat=cool?0:clamp(e.heat+(burn?(e.quenched>0?.92:2.3):-.14)*dt,0,1);
   if(e.heat>=1&&P.inv<=0&&P.dash<=0){
    e.heat=.26;hurt(17,{x:e.x,y:e.y,melee:e})
   }
  }
 }
 function step(e,dt){
  e.travelled=dist(e.last,P);e.last=copy(P);
  if((e.track-=dt)<=0){
   e.history.push(copy(P));if(e.history.length>16)e.history.shift();e.track=.137
  }
  if(e.quenched>0)e.quenched-=dt;
  if(e.shelter>0)e.shelter-=dt;
  if(e.ref===5&&baths.some(q=>dist(q,P)<66)){
   // A wet blade can reach the core before the plates close.
   if(e.heat>.18&&e.quenched<=0){
    e.quenched=2.7;e.fray=Math.max(e.fray||0,2.7);P.art=Math.max(0,P.art-1.3);
    ring(P,88,'#87f5ff');label(P,L('淬刃|TEMPERED'),'#b6fff5',true);Mix.cue(5,P.x,true,'wave')
   }
   if(e.heat>.37&&e.move)expose(e,e.move,'冷却|COOLED');
   e.heat=0
  }
  if((e.stun>0||e.broken>0)&&e.move?.key!=='eclipse'){e.walk=false;return}
  if(e.chill>0&&e.move?.key!=='eclipse')dt*=.81;
  const d=e.move;
  if(d){
   // The black-sun countdown lives in resolveWarnings. Read the same
   // timer here, even when a frost hit briefly stops the keeper.
   if(d.key==='eclipse'){
    const w=warnings.find(h=>h.core===d.core);
    d.t=w?-w.t:d.t<0?0:d.t+dt
   }else d.t+=dt;
   e.attack=Math.max(0,d.span-d.t);e.walk=false;
   if(d.t<d.span){
    choreograph(e,d,dt);
    if(!d.fired&&d.t>=0&&!d.brokenCore){
     d.fired=true;Mix.cue(e.ref,e.x,true,d.end);
     if(['toll','bellows','sound','eclipse','plunge','sentence'].includes(d.key))rumble=Math.max(rumble,4)
    }
    const amber=d.marks.find(h=>h.amber&&h.age>-.25&&h.age<0);
    if(amber){
     e.shining=elapsed-amber.age;
     if(!d.triggers.has(amber.id+'cue')){
      d.triggers.add(amber.id+'cue');Mix.cue(e.ref,e.x,true,'ping')
     }
    }
    contact(e,d,dt);
    return
   }
   if(!d.resting){
    e.open=d.rest;d.resting=true;d.marks=[];d.safe=[];d.decor=[];d.lift=0
   }
   if(d.t<d.span+d.rest*(e.phase?.8:1))return;
   cancel(e);
  }
  if(e.ref===5)e.heat=Math.max(0,e.heat-dt*.18);
  e.cd-=dt;
  const distance=dist(e,P),a=dir(e,P),i=e.ref;
  // At close range pick a signature reply once per rotation. Swap the
  // displaced attack back into the rotation rather than starving a move.
  if(e.cd<=0&&e.chosen!==e.seq){
   e.chosen=e.seq;
   const slot=e.seq%e.pattern.length;
   const answer=['clapper','needle','keel','fluke','bellows','grate','shears','hind','survey','plunge','rend','corona','reprisal'][i];
   const j=e.pattern.indexOf(answer);
   if(slot>0&&j>slot&&distance<152&&e.lastCast!==answer){
    [e.pattern[slot],e.pattern[j]]=[answer,e.pattern[slot]]
   }
  }
  const k=e.pattern[e.seq%e.pattern.length];
  const reach={clapper:221,fluke:268,keel:270,bellows:246,hind:182,rend:231,drag:375,shears:298,reprisal:183}[k];
  // Animal keepers close quickly. Ranged keepers will break contact and
  // circle, while the rooted furnace and the sun almost never give chase.
  const speed=[134,122,111,146,130,34,138,229,138,115,254,66,172][i];
  const ranged=[1,2,6,8,9,11].includes(i);
  const approach=reach?distance>reach:distance>(ranged?276:105);
  if(e.cd<=0&&reach&&distance>reach&&e.cd<-.84){
   // Do not throw a short-range kick into empty air against a bow.
   const rangedReply={0:'hush',2:'weigh',3:'deluge',4:'fault',6:'spool',7:'briar',10:'stalk',12:'witness'}[i];
   if(rangedReply&&e.lastCast!==rangedReply){
    let slot=e.seq%e.pattern.length,next=(e.seq+1)%e.pattern.length;
    if(e.pattern[next]===rangedReply)[e.pattern[slot],e.pattern[next]]=[e.pattern[next],e.pattern[slot]];
    e.seq++;cast(e,rangedReply);return
   }
  }
  if(e.cd<=0&&(!reach||!approach||e.cd<-.99)){
   e.seq++;cast(e,k);return
  }
  let angle=a;
  if(!reach&&ranged)angle+=e.side*(approach?.6:distance<162?2.58:1.41);
  if(approach||!reach&&ranged){
   move(e,angle,dt*speed*(e.phase?1.13:1));e.walk=true;e.step+=dt*14
  }
  e.look=P.x<e.x?-1:1
 }
 // The gunner can brace behind the gunwale until the shot. The furnace
 // closes its plates when overheated. Each has a readable weak side.
 function guard(e,opt,front){
  const d=e.move;
  if(e.broken>0||opt.bypass||!opt.direct)return 1;
  if(e.shelter>0||e.quenched>0)return 1.32;
  if(!d||d.resting||d.rewarded)return 1;
  let txt;
  // During the corona, only the dark belt has a line to the sun.
  if((d.key==='noon'||d.key==='nightfall')&&!covered(d,P))txt='碑影 · 破日|FIND SHADE';
  if(d.key==='corona'&&d.t>=0&&!covered(d,P))txt='暗带 · 破冕|DARK BAND';
  if(d.key==='broadside'&&d.t<.53&&front<1.44)txt='舷甲 · 绕后|FLANK';
  if(e.ref===5&&e.heat>.33&&front<2.22)txt='冷却 · 绕背|COOL';
  if(d.key==='reprisal'&&d.t<0&&front<1.45)txt='架剑 · 停手|WAIT';
  if(d.key==='listen'&&d.tension>37)txt='丝颤 · 停步|STILL';
  if(!txt)return 1;
  if(e.call<=0){e.call=.87;label(e,L(txt),'#a4ecff');Mix.cue(e.ref,e.x,true,'clunk')}
  return .36
 }
 return {guard,init,phase,parry,step,cast,cancel,record,book,insideMark,dangerous,live,covered};
})();
