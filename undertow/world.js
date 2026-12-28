'use strict';
function start(){
 halt();
 const id=db.selected,s=Sharks[id],site=Reef.sites[spawn],hp=s[6]+(level(id)-1)*6;
 run={id,p:{x:site.x-(dens.includes(spawn)?385:0),y:site.y,a:0,vx:0,vy:0},hp,max:hp,energy:100,boost:false,spent:false,t:0,score:0,eaten:0,combo:0,window:0,best:0,coins:0,pearls:0,fury:0,rage:0,skill:0,cd:0,sonar:0,ping:0,inv:2,bite:0,shake:0,red:0,zone:-1,mods:[],challenge:0,depth:0,hit:'',visited:[],foes:[],loot:[],fx:[],pops:[],shots:[],bosses:[],mines:[],blast:0,wave:28,near:-1,travel:0,guard:0,air:false,nextSave:4,story:0};
 const g=run;
 for(let i=0;i<4;i++){
  const {x,y}=Reef.sites[dens[i]],max=[125,175,225,340][i];
  g.bosses.push({i,x,y,hx:x,hy:y,a:Math.PI,L:[298,365,442,516][i],hp:max,max,t:1.8,phase:0,seq:0,stun:0,flash:0,cd:0,active:false});
 }
 for(let i=0;i<128;i++){
  let pos=place();if(!pos||dist(pos,g.p)<270)continue;
  if(i<61)g.loot.push({...pos,type:i<20?2:i<31?1:0,v:rand(0,7)});
  else if(dist(pos,g.p)>650)g.mines.push({...pos,t:rand(0,7)});
 }
 for(let i=0;i<17;i++){
  const z=Reef.sites[i];if(!dens.includes(i)&&i!==spawn)g.loot.push({x:z.x+46,y:z.y+32,type:2,v:i});
 }
 for(let i=0;i<10;i++)for(let j=0;j<4;j++){
   let x=g.p.x+(i%2===0?1:-1)*(Math.max(190,length()*.59+39)+Math.floor(i/2)*125)+j*47,y=site.y+sin(i*7.5)*165+rand(-45,45);
   if(!Reef.solid(x,y,18))makeFish(x,y,i<3?0:i<7?1:pick([2,0,6]),i%2?0:Math.PI,i);
 }
 populate();g.zone=Reef.biome(site.x,site.y);g.oldZone=g.zone;
 g.ready=ready();if(record())db.run++;checkpoint=null;
 SFX.pause(false);sound('splash');scene='play';paintUI();updateCamera(1,true);discover();save();
}
function place(near=false){
 for(let n=0;n<24;n++){
 let a=rand(0,TAU),d=rand(800,1740);
 const x=near?run.p.x+cos(a)*d:rand(130,Reef.W-130),y=near?run.p.y+sin(a)*d:rand(90,4820);
 if(x>60&&x<Reef.W-60&&y>65&&y<5000&&!Reef.solid(x,y,62))return {x,y}
 }
}
function makeFish(x,y,k,a,flock,gold=false){
 const apex=k>15;
 run.foes.push({x,y,k,a,flock,gold,L:(apex?Sharks[k-16][3]:lengths[k])*rand(.88,1.1),need:gold?1:apex?Sharks[k-16][5]+1:needs[k],v:rand(0,TAU),speed:apex?158:k===7?19:k===14?65:rand(42,95),stun:0,aggro:0});
}
function populate(){
 const g=run;g.foes=g.foes.filter(e=>!e.dead&&dist(e,g.p)<2200);
 for(let n=0;n<20&&g.foes.length<142;n++){
  const loc=place(true);if(!loc)continue;
  const zone=Reef.biome(loc.x,loc.y),a=rand(0,TAU),flock=rand(0,6);
  const k=Math.random()<.045?16+Math.floor(rand(0,Math.min(7,zone+2))):pick(schools[zone]);
  const count=k<2?9:k===2||k===8?5:k>15||k===14?1:3;
  for(let j=0;j<count;j++){
   const x=loc.x+rand(-100,100),y=loc.y+rand(-60,60);
   if(y>25&&!Reef.solid(x,y,24))makeFish(x,y,k,a,flock,Math.random()<.022);
  }
 }
}
function burst(o,s,c='#fff',size=17){
 const a=run.pops;a.push({x:o.x,y:o.y-24,life:1,s,c,size,v:rand(-27,27)});if(a.length>28)a.shift()
}
function particle(o,c,n=10,speed=120,wide=6){
 const fx=run.fx;for(let i=0;i<n;i++){const a=rand(0,TAU),d=rand(15,speed),life=rand(.24,.76);fx.push({x:o.x,y:o.y,vx:cos(a)*d,vy:sin(a)*d,size:rand(1,wide),life,ttl:life,c})}
 if(fx.length>410)fx.splice(0,fx.length-410)
}
function ring(o,c,r=180,t=.45){
 run.fx.push({x:o.x,y:o.y,vx:0,vy:0,size:r,c,ttl:t,life:t,ring:true})
}
function grant(n,p=0){
 const g=run;if(!record())return;
 g.coins+=n;g.pearls+=p;db.coins+=n;db.pearl+=p;
}
function hurt(n,why,x){
 const g=run;if(g.inv>0||wild()||mode===2)return;
 g.hp-=n*(has(5)?.65:1);g.inv=1.05;g.red=.48;g.shake=.3;g.combo=0;g.window=0;g.hit=why;
 if(x!=null)g.p.vx+=(g.p.x>x?1:-1)*325;
 burst(g.p,'−'+Math.ceil(n*(has(5)?.65:1)),'#ff7769',25);particle(g.p,'#ff5146',19,147);sound('hurt')
}
function frenzy(){
 const g=run;g.fury=7;g.rage=0;ring(g.p,'#ffd76c',410,.7);particle(g.p,'#ffbf36',30,300);sound('level');
 if(record())db.frenzy++;notice(T('狂猎！无敌吞噬  ×3','FRENZY   •   Invincible  ×3'))
}
function eat(e){
 const g=run;if(e.dead)return;e.dead=true;
 g.combo=g.window>0?g.combo+1:1;g.window=has(4)?5.8:3.8;g.best=Math.max(g.best,g.combo);
 const gold=e.gold,mul=Math.min(6,1+Math.floor(g.combo/5)),pts=(gold?200:e.need*15)*mul*(g.fury>0?3:1);
 g.score+=pts;const prev=grow(),lv=level(g.id);g.eaten++;
 g.hp=Math.min(g.max,g.hp+5+e.need*2.8);g.bite=.30;
 if(!g.fury)g.rage=Math.min(100,g.rage+3+Math.min(6,g.combo*.38));
 grant((gold?27:2+e.need)*(has(7)?2:1),gold&&Math.random()<.13?1:0);
 if(record()){
  db.xp[g.id]+=1+Math.floor(e.need/3);db.total++;db.chain=Math.max(db.chain,g.combo);
  if(e.k<16)markBio(e.k);
  if(db.total===18)notice(T('黑鳍礁鲨已可领取！返回鲨鱼舱解锁','Blacktip ready to claim in Sharks'));
 }
 const big=gold||e.need>=3;
 burst(e,'+'+pts,big?'#ffda67':'#ebffff',big?24:17);
 particle(e,gold?'#ffda69':'#9effeb',big?23:10,big?210:125,5);
 if(big){ring(e,'#ffce60',92);g.shake=.11}
 sound(gold?'gem':big?'big':'bite');
 if(g.rage>=100)frenzy();
 if(prev!==grow()||lv!==level(g.id)){
  Reef.resolve(g.p,Math.min(64,length()*.168));sound('level');ring(g.p,'#50ffea',255,.72);burst(g.p,lv!==level(g.id)?'LEVEL UP':T('体型成长','GROWTH'),'#62ffe3',27)
 }
}
function sonar(){
 const g=run;if(scene!=='play'||g.sonar>0)return;
 g.sonar=9;g.ping=4;ring(g.p,'#6afaff',1120,1.32);sound('pulse');
 for(const e of g.foes)if(e.k<16&&dist(e,g.p)<670)markBio(e.k)
}
function activate(){
 const g=run;if(scene!=='play'||g.cd>0)return;
 const id=g.id,r=[500,230,340,485,260,300,540,610,560,640][id];
 g.cd=(id===5||id===9?24:16)*(has(6)?.65:1);g.skill=[3,4,6,1,6,0,6,1.2,4,6][id];
 if(id===0)g.energy=100;if(id===5)frenzy();
 if([3,6,7,8,9].includes(id)){
  for(const b of g.bosses)if(b.hp>0&&dist(g.p,b)<r+b.L*.25){b.stun=id===6?3:1.1;hitBoss(b,id===7?58:id===8?48:23)}
  g.shots=g.shots.filter(e=>dist(e,g.p)>r);
  if(id!==6)g.mines=g.mines.filter(e=>dist(e,g.p)>r)
 }
 if(id!==5)burst(g.p,tx(Sharks[id][1]),'#75fff2',24);
 sound('pulse');ring(g.p,id===8?'#ff8150':'#56ffe2',r,.68);particle(g.p,'#d2ffff',28,370);
}
function swim(dt){
 const g=run,p=g.p,id=g.id,L=length(),s=Sharks[id];
 let x=+(keys.KeyD||keys.ArrowRight||0)-+(keys.KeyA||keys.ArrowLeft||0),y=+(keys.KeyS||keys.ArrowDown||0)-+(keys.KeyW||keys.ArrowUp||0);
 let mag=Math.min(1,Math.hypot(x,y));
 if(stick){x=stick.dx;y=stick.dy;mag=clamp(Math.hypot(x,y)/41)}
 else if(!x&&!y&&aim){x=aim.x-(p.x-camera.x)*camera.scale;y=aim.y-(p.y-camera.y)*camera.scale;mag=clamp((Math.hypot(x,y)-8)/62)}
 if(g.energy>18)g.spent=false;
 const last=g.boost;g.boost=!!((keys.Space||thrust||mouseBoost)&&!g.spent);
 if(g.boost&&!last)sound('boost');
 if(g.boost){mag=1;if(!(g.skill&&id===1)&&!g.fury)g.energy=Math.max(0,g.energy-28*dt/(1+db.up[2]*.15));if(g.energy<=0)g.spent=true}
 else g.energy=clamp(g.energy+dt*(has(8)?40:20),0,100);
 if((x||y)&&mag>.05)p.a+=clamp(rotateBy(p.a,Math.atan2(y,x)),-dt*10,dt*10);
 if(g.air)p.a=Math.atan2(p.vy,p.vx);
 const speed=s[4]*(1+.05*db.up[1]+(has(1)?.18:0))*(g.boost?1.94:1)*(g.skill&&id===1?1.28:1)*mag;
 if(!g.air){p.vx+=(cos(p.a)*speed-p.vx)*Math.min(1,dt*8);p.vy+=(sin(p.a)*speed-p.vy)*Math.min(1,dt*8)}else p.vx*=1-dt*.4;
 p.x+=p.vx*dt;p.y+=p.vy*dt;
 if(p.y<0&&!g.air){
  if(g.boost){g.air=true;p.vy=Math.max(-670,p.vy);if(record())db.breach++;particle(p,'#e4feff',34,285);sound('splash');g.score+=90;burst(p,'+90')}
  else{p.y=0;p.vy=0}
 }
 if(g.air){p.vy+=dt*960;if(p.y>0){g.air=false;particle(p,'#b4f9ff',30,220);sound('splash')}}
 const r=Math.min(64,L*.168);
 Reef.resolve(p,r);
 if(g.boost||Math.random()<.25)particle({x:p.x-cos(p.a)*L*.37,y:p.y-sin(p.a)*L*.37},g.fury?'#ffc438':'#a4f8ff',g.boost?3:1,70,g.boost?4:2.5);
 g.mouth={x:p.x+cos(p.a)*L*.31,y:p.y+sin(p.a)*L*.31};
 const b=Reef.biome(p.x,p.y);if(b!==g.zone){g.oldZone=g.zone;g.zone=b;g.zoneAt=g.t}
 g.depth=Math.max(g.depth,Math.floor(p.y/10));if(record())db.depth=Math.max(db.depth,g.depth);
}
function wildlife(dt){
 const g=run,p=g.p,L=length(),m=g.mouth,id=g.id;
 const slow=g.skill&&id===2?.27:1;
 for(const e of g.foes){
  if(e.dead)continue;
  const d=dist(e,p);if(d>1530)continue;
  const edibleNow=edible(e),k=e.k,a=towards(e,p),pred=(k>=16||[9,11,12,13].includes(k)),attack=pred&&!edibleNow&&d<380&&!(id===4&&g.skill);
  const active=g.skill&&d<([510,0,0,500,0,0,540,620,560,660][id]);
  if(active&&(id===6||id===3))e.stun=2;
  if(active&&(id===7||id===8)&&edibleNow){eat(e);continue}
  e.stun=Math.max(0,e.stun-dt);
  let v=e.speed,step=dt*slow;
  if(active&&(id===0||id===9)&&edibleNow){v=495+e.speed;e.a=towards(e,m);step=dt}
  else if(attack||d<150&&edibleNow&&k!==7){
    e.a+=clamp(rotateBy(e.a,attack?a:a+Math.PI),-step*3.8,step*3.8);v*=attack?1.47:1.55
  }else e.a+=sin(g.t*1.4+e.flock)*step*.32;
  if(!e.stun){
   e.x+=cos(e.a)*v*step;e.y+=sin(e.a)*v*step*(k<3&&!attack?.6:1);
   if(e.y<26){e.y=28;e.a=rand(.4,2.74)}
   if(Reef.resolve(e,Math.min(e.L*.13,26)))e.a+=rand(2.25,3.96)
  }
  if(d>L+e.L)continue;
  if(edibleNow&&(dist(e,m)<L*.165+e.L*.26+15||d<L*.154+e.L*.19+10)&&!Reef.solid((p.x+e.x)*.5,(p.y+e.y)*.5)){
    eat(e);
  }else if(!edibleNow&&d<L*.165+e.L*.26+4&&!(g.skill&&id===4)&&!e.stun&&(pred||[3,4,7].includes(k))){
    hurt(pred?15+e.need*2.3:13,k>15?tx(Sharks[k-16][0]):tx(species[k]),e.x);e.a=a+Math.PI;e.stun=.7;
  }
 }
}
function treasures(dt){
 const g=run,p=g.p;
 for(const o of g.loot){
  const d=dist(o,p);
  if(d<(has(3)?360:125)+length()*.21){o.x+=(p.x-o.x)*dt*6;o.y+=(p.y-o.y)*dt*6}
  if(d<45+length()*.22){
   const k=o.type,v=[12,1,70][k];o.dead=true;grant(k===1?0:v,k===1?1:0);g.score+=v*4+100;
   burst(o,k===1?T('珍珠 +1','Pearl +1'):'+'+v+' ◈',k===1?'#8fffff':'#ffd168',24);particle(o,'#ffcd61',24,180);ring(o,'#ffe99a',140);sound('gem');if(k===2&&record())db.chests++
  }
 }
 g.loot=g.loot.filter(o=>!o.dead);
 for(const o of g.mines)if(dist(o,p)<length()*.25+42){
  o.dead=true;ring(o,'#ff5336',205,.36);particle(o,'#ffa23d',33,300);hurt(32,T('水雷','Mine'),o.x);
 }
 g.mines=g.mines.filter(o=>!o.dead);
}
function discover(){
 const g=run;Reef.sites.forEach((o,i)=>{
  if(dist(o,g.p)<175&&waypoint===i)waypoint=-1; if(dist(o,g.p)<175&&add(g.visited,i)){
   const found=record()&&add(db.sites,i);
   if(found){grant(45);g.score+=300;sound('gem');save()}
   if(waypoint===i)waypoint=-1;
   if(found||g.t>1)notice((found?T('发现  ','Found  '):'')+(db.en?o.en:o.zh)+(found?'   +45 ◈':''));
  }
 })
}
function hitBoss(b,n){
 const g=run;if(b.hp<=0)return;
 const v=Math.floor(n*(1+.12*db.up[0]));b.hp-=v;b.flash=.19;g.shake=.19;g.bite=.35;
 burst(b,'−'+v,'#fff4b9',27);particle(b,'#ff8556',23,217);sound('big');
 if(b.hp<=0){
  b.hp=0;g.score+=3500*(b.i+1);g.hp=g.max;g.shots.length=0;
  const first=record()&&add(db.boss,b.i);grant(first?550:220,first?3:1);
  ring(b,'#fff4be',540,1);particle(b,'#ffcf72',92,400,9);sound('level');save();
  notice(tx(lords[b.i])+T('  已击败','  DEFEATED')+(record()?'  +'+(first?550:220)+' ◈':''));
  if(g.bosses.every(e=>!e.hp))g.story=1.6;
 }
}
function fire(b,a,v,r,c,life=3.4,target=false){
 run.shots.push({x:b.x,y:b.y,v,a,r,c,life,target,i:b.i})
}
function bossAI(dt){
 const g=run,p=g.p,slow=g.skill&&g.id===2?.28:1;
 g.near=-1;
 for(const b of g.bosses){
  if(!b.hp)continue;
  const r=dist(p,{x:b.hx,y:b.hy}),d=dist(b,p),i=b.i;
  if(r>880||!b.active&&r>600){if(b.active){b.active=false;b.x=b.hx;b.y=b.hy;b.phase=0;b.t=1.5}continue}
  if(!b.active){sound('boss');b.active=true;notice(tx(lords[i])+T('   冲刺撞击它！','   Boost to strike!'))}
  g.near=i;b.cd=Math.max(0,b.cd-dt);b.flash=Math.max(0,b.flash-dt);
  b.stun=Math.max(0,b.stun-dt);const tick=dt*slow*(b.stun?0:1)*(b.hp<b.max*.45?1.22:1);b.t-=tick;
  if(b.phase===0){
   b.a+=clamp(rotateBy(b.a,towards(b,p)),-tick*3,tick*3);
   if(d>b.L*.42+60){b.x+=cos(b.a)*tick*75;b.y+=sin(b.a)*tick*75}
   if(b.t<=0){b.t=1.04;b.phase=1;b.seq++;b.a=towards(b,p);b.tx=p.x;b.ty=p.y}
  }else if(b.phase===1&&b.t<=0){
   b.phase=2;b.t=.65;
   if(i===0)for(let j=-2;j<=2;j++)fire(b,b.a+j*.32,212,14,'#ff9658');
   if(i===1)for(let j=0;j<14;j++)fire(b,j*TAU/14+b.seq*.23,149,18,'#e993ff',4.3);
   if(i===2)for(let j=-1;j<=1;j++)fire(b,b.a+j*.32,304,15,'#64edff',2.3,true);
   if(i===3){
    for(let j=0;j<16;j++)fire(b,j*TAU/16+b.seq,194,14,'#ff6b56',3.5,j%4===0);
    ring({x:b.tx,y:b.ty},'#ff6434',170);
    if(Math.hypot(p.x-b.tx,p.y-b.ty)<164)hurt(39,tx(lords[i]),b.x)
   }
  }else if(b.phase===2){
   if(i!==1&&Math.hypot(b.x-b.hx,b.y-b.hy)<540){b.x+=cos(b.a)*tick*493;b.y+=sin(b.a)*tick*493}
   if(b.t<=0){b.phase=3;b.t=1.9}
  }else if(b.phase===3&&b.t<=0){b.t=1.75;b.phase=0}
  Reef.resolve(b,Math.min(130,b.L*.24));
  if(d<length()*.28+b.L*.32+25){
   if((g.boost||b.phase===3||b.stun||wild())&&!b.cd){
    b.cd=.62;g.inv=Math.max(g.inv,.55);
    hitBoss(b,7+power()*2+(g.boost?9:0)+(b.phase===3?5:0));
   }else if(b.phase!==3&&!b.stun&&!b.cd)hurt(24+4*i,tx(lords[i]),b.x);
  }
 }
 for(const o of g.shots){
  o.life-=dt*slow;
  if(o.target)o.a+=clamp(rotateBy(o.a,towards(o,p)),-dt*1.07,dt*1.07);
  o.x+=cos(o.a)*o.v*dt*slow;o.y+=sin(o.a)*o.v*dt*slow;
  if(dist(o,p)<o.r+length()*.18){hurt(o.drone?17:13+o.i*2,o.drone?T('追踪鱼雷','Torpedo'):tx(lords[o.i]),o.x);o.life=0}
 }
 g.shots=g.shots.filter(o=>o.life>0&&!Reef.solid(o.x,o.y))
}
function step(dt){
 const g=run;g.t+=dt;
 for(const k of ['cd','inv','red','shake','sonar','ping','skill','fury','window','bite'])g[k]=Math.max(0,g[k]-dt);
 if(g.window===0)g.combo=0;
 if(g.skill&&g.id===6)g.hp=Math.min(g.max,g.hp+dt*14);
 if(g.t>5&&mode!==2&&!wild()){
  const pressure=Math.max(0,g.p.y/1000-1.5-power()*.36);
  g.hp-=dt*(2.2+Math.min(1.75,g.t*.006)+pressure*1.48)*(1-db.up[3]*.08)*(mode===1?.72:1);
  if(g.hp<=0)g.hit=pressure>.3?T('深海压力','Pressure'):T('饥饿','Starvation')
 }
 if(g.hp<=0||mode===1&&g.t>=150){finish(mode===1&&g.hp>0);return}
 swim(dt);wildlife(dt);treasures(dt);encounters(dt);bossAI(dt);discover();
 if(g.hp<=0){finish(false);return}
 if(g.t>g.travel){populate();g.travel=g.t+.46}
 if(g.t>g.wave){
  const p=g.p,heading=p.x<Reef.W/2?1:-1;
  for(let j=0;j<17;j++){const o={x:p.x+heading*rand(280,690),y:Math.max(32,p.y+rand(-140,140))};Reef.resolve(o,19);makeFish(o.x,o.y,0,heading===1?Math.PI:0,1,true)}
  g.wave=g.t+49;notice(T('鎏金鱼群经过，追上它们！','Golden migration! Follow the shoal.'));sound('gem')
 }
 for(const f of g.fx){f.life-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.965;f.vy=f.vy*.965-dt*55}
 for(const f of g.pops){f.life-=dt;f.y-=dt*77;f.x+=f.v*dt}
 g.fx=g.fx.filter(f=>f.life>0);g.pops=g.pops.filter(f=>f.life>0);
 if(g.t>g.nextSave){save();g.nextSave=g.t+4}
 if(g.story>0&&(g.story-=dt)<=0){finish(true);return}
 if(g.eaten>=[20,55,100,160,235,325,430,550,690][g.challenge]){
  const pool=mutations.map((_,i)=>i).filter(i=>!has(i));g.choices=[];
  while(pool.length&&g.choices.length<3)g.choices.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  g.challenge++;change('mutation')
 }
}
function finish(win=false){
 const g=run;g.win=win;
 const k=mode===1?'sprint':'best';g.record=record()&&g.score>db[k];
 if(g.record)db[k]=g.score;save();change('result');sound(win?'level':'death')
}

// Persistent encounters follow the geography; disabled machinery stays down for the rest of the dive.
function patrols(){
 const bots=[],vents=[],gulls=[];
 for(let i=0;i<11;i++)bots.push({x:2650+i*1030,y:2,home:2650+i*1030,v:i%2?-44:44,hp:2,wait:3,boat:true,hit:0});
 for(let i=0;i<22;i++){
  const x=550+i%8*1790,y=880+Math.floor(i/8)*1470;
  const o={x,y};Reef.resolve(o,134);
  if(gap(o,860)&&o.y>320)bots.push({...o,home:o.x,v:i%2?-57:57,hp:3,wait:2.6,boat:false,hit:0})
 }
 function gap(o,d){return dens.every(j=>dist(o,Reef.sites[j])>d)}
 for(let i=0;i<35;i++){const x=rand(40,14250);gulls.push({x,y:rand(-136,-44),v:pick([-1,1])*rand(50,114),phase:rand(0,TAU)})}
 for(let i=0;i<17;i++){
  const x=7900+i*393;
  let y=i%2===0&&x>9700?1930:3570;
  while(y<5120&&!Reef.solid(x,y,20))y+=16;
  if(!Reef.solid(x,y-137,50)&&gap({x,y},630))vents.push({x,y,t:i*1.74})
 }
 return {bots,vents,gulls}
}
function encounters(dt){
 const g=run,p=g.p,L=length(),fleet=g.fleet||=patrols(),slow=g.skill&&g.id===2?.27:1;
 for(const b of fleet.bots){
  if(!b.hp||dist(b,p)>1460)continue;
  const d=dist(p,b),boat=b.boat;
  b.hit=Math.max(0,b.hit-dt);
  b.x+=b.v*dt*slow;
  if(Math.abs(b.x-b.home)>530||Reef.solid(b.x+Math.sign(b.v)*87,b.y,30)){b.v*=-1;b.x+=b.v*dt*slow*2}
  if(d<590&&!(g.skill&&g.id===4)){
   b.wait-=dt*slow;
   if(b.wait<=0){
    if(boat)g.mines.push({x:b.x,y:39,t:0,drop:3.3});
    else{fire(b,towards(b,p),225,12,'#ff8643',3.5,true);g.shots[g.shots.length-1].drone=true}
    b.wait=boat?5.7:4.8
   }
  }else b.wait=Math.max(1.6,b.wait);
  if((g.boost||wild())&&b.hit===0&&d<78+L*.32){
   b.hp=Math.max(0,b.hp-(wild()||power()>3?3:1));b.hit=.56;
   g.bite=.29;g.shake=.22;sound('big');particle(b,'#ffc465',19,224);
   if(!b.hp){
    ring(b,'#ffbe44',250,.72);particle(b,'#ff7f41',24,205,7);g.score+=650;grant(65);burst(b,'+650','#ffc35c',25);if(record())db.wrecks++
   }
  }
 }
 for(const m of g.mines)if(m.drop>0){m.y+=dt*104;m.drop-=dt;if(Reef.solid(m.x,m.y,43))m.drop=0}
 for(const f of fleet.gulls){
  f.x+=f.v*dt;if(f.x>Reef.W+50)f.x=-40;if(f.x< -50)f.x=Reef.W+40;
  if(!f.gone&&g.air&&dist(f,p)<L*.34+24){
   f.gone=true;grant(24);g.score+=400;g.hp=Math.min(g.max,g.hp+20);g.bite=.25;sound('gem');particle(f,'#fffdf4',17);burst(f,'+400','#ffda7d',23)
  }
 }
 for(const v of fleet.vents)if((v.t+g.t)%5.7>3.85&&abs(v.x-p.x)<46+L*.13&&p.y<v.y&&p.y>v.y-301&&g.id!==8)hurt(22,T('热泉喷发','Hydrothermal vent'),v.x)
}
