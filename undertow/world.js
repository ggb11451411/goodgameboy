'use strict';
function start(){
 halt();
 const id=db.selected,s=Sharks[id],site=Reef.sites[spawn],hp=s[6]+(level(id)-1)*6;
 run={id,p:{x:site.x-(dens.includes(spawn)?385:0),y:site.y,a:0,vx:0,vy:0},hp,max:hp,energy:100,boost:false,spent:false,t:0,score:0,eaten:0,combo:0,window:0,best:0,coins:0,pearls:0,fury:0,rage:0,sonar:0,ping:0,inv:2,bite:0,shake:0,red:0,zone:-1,depth:0,hit:'',visited:[],foes:[],loot:[],fx:[],pops:[],shots:[],bosses:[],mines:[],blast:0,wave:28,near:-1,travel:0,guard:0,air:false,nextSave:4,banked:false,seaVersion:2,lastMeal:0,starving:0};
 const g=run;
 for(let i=0;i<4;i++){
  const {x,y}=Reef.sites[dens[i]],max=[125,175,225,340][i];
  g.bosses.push({i,x,y,hx:x,hy:y,a:Math.PI,L:[298,365,442,516][i],hp:max,max,t:1.8,phase:0,seq:0,stun:0,flash:0,cd:0,active:false});
 }
 for(let i=0;i<370;i++){
  let pos=place();if(!pos||dist(pos,g.p)<270)continue;
  if(i<168)g.loot.push({...pos,type:i<56?2:i<90?1:0,v:rand(0,7)});
  else if(dist(pos,g.p)>650)g.mines.push({...pos,t:rand(0,7)});
 }
 for(let i=0;i<17;i++){
  const z=Reef.sites[i];if(!dens.includes(i)&&i!==spawn)g.loot.push({x:z.x+46,y:z.y+32,type:2,v:i});
 }
 for(let i=0;i<10;i++)for(let j=0;j<4;j++){
   let x=g.p.x+(i%2===0?1:-1)*(Math.max(190,length()*.59+39)+Math.floor(i/2)*125)+j*47,y=site.y+sin(i*7.5)*165+rand(-45,45);
   if(!Reef.solid(x,y,18))makeFish(x,y,i<3?0:i<7?1:pick([2,0,6]),i%2?0:Math.PI,i);
 }
 if(window.Surface)Surface.init(g);populate();g.zone=Reef.biome(site.x,site.y);g.oldZone=g.zone;
 g.ready=ready();if(record())db.run++;checkpoint=null;
 SFX.pause(false);sound('splash');scene='play';paintUI();updateCamera(1,true);discover();save();
}
function place(near=false){
 for(let n=0;n<24;n++){
 let a=rand(0,TAU),d=rand(800,1740);
 const x=near?run.p.x+cos(a)*d:rand(130,Reef.W-130),y=near?run.p.y+sin(a)*d:rand(90,Reef.H-260);
 if(x>60&&x<Reef.W-60&&y>65&&y<Reef.H-80&&!Reef.solid(x,y,62))return {x,y}
 }
}
function makeFish(x,y,k,a,flock,gold=false){
 const apex=k>15;
 run.foes.push({x,y,k,a,flock,gold,L:(apex?Sharks[k-16][3]:lengths[k])*rand(.88,1.1),need:gold?1:apex?Sharks[k-16][5]+1:needs[k],v:rand(0,TAU),speed:apex?158:k===7?19:k===14?65:rand(42,95),stun:0,aggro:0});
}
function clearWater(p,x,y,r){
 const n=Math.ceil(Math.hypot(x-p.x,y-p.y)/58);
 for(let j=1;j<n;j++)if(Reef.solid(p.x+(x-p.x)*j/n,p.y+(y-p.y)*j/n,r))return false;
 return true
}
function shoalAhead(g){
 const p=g.p;
 if(g.t<1.6||g.t<g.nextShoal||g.air||p.motion<.22||g.foes.length>166)return;
 const fx=cos(p.a),fy=sin(p.a),size=length(),speed=Math.hypot(p.vx,p.vy);
 const range=clamp(size*.55+speed*1.22,580,1050);
 // Don't count schools behind the tail or on the far side of a reef.
 let count=0;
 for(const e of g.foes){
  const dx=e.x-p.x,dy=e.y-p.y,a=dx*fx+dy*fy;
  if(a<0||a>range||abs(dx*fy-dy*fx)>a*.46+size*.18||!edible(e))continue;
  if(clearWater(p,e.x,e.y,12)&&++count>=4)return
 }
 for(let i=0;i<9;i++){
  const a=p.a+rand(-1,1)*(.24+i*.07),d=range*rand(1,1.16);
  const x=p.x+cos(a)*d,y=p.y+sin(a)*d;
  if(y<90||Reef.solid(x,y,113)||!clearWater(p,x,y,31))continue;
  const pool=schools[Reef.biome(x,y)].filter(k=>needs[k]<=power()&&lengths[k]<=138&&k!==7);
  const k=pool.length?pick(pool):0,n=lengths[k]>90?4:7,dir=a+Math.PI+rand(-.52,.52);
  for(let j=0;j<n;j++){
   const along=(j-(n-1)/2)*26,across=rand(-42,42);
   makeFish(x+fx*along-fy*across,y+fy*along+fx*across,k,dir+rand(-.12,.12),a);
   g.foes.at(-1).rise=g.t
  }
  g.nextShoal=g.t+1.45;return
 }
}
function populate(){
 const g=run;g.foes=g.foes.filter(e=>!e.dead&&dist(e,g.p)<2200);
 shoalAhead(g);
 for(let n=0;n<20&&g.foes.length<134;n++){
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
 const g=run;if(g.hp<=0||g.inv>0||wild()||mode===2)return;
 g.hp-=n;g.inv=1.05;g.red=.48;g.shake=.3;g.combo=0;g.window=0;if(g.hp<=0)g.hit=why;
 if(x!=null)g.p.vx+=(g.p.x>x?1:-1)*135;
 burst(g.p,'−'+Math.ceil(n),'#ff7769',25);particle(g.p,'#ff5146',19,147);sound('hurt')
}
function frenzy(){
 const g=run;g.fury=7;g.rage=0;ring(g.p,'#ffd76c',410,.7);particle(g.p,'#ffbf36',30,300);sound('level');
 if(record())db.frenzy++
}
function eat(e){
 const g=run;if(e.dead||g.hp<=0)return;e.dead=true;
 g.combo=g.window>0?g.combo+1:1;g.window=2.7;g.best=Math.max(g.best,g.combo);
 const gold=e.gold,mul=Math.min(6,1+Math.floor(g.combo/5)),pts=(gold?200:e.need*15)*mul*(g.fury>0?3:1);
 g.score+=pts;const prev=grow(),lv=level(g.id);g.eaten++;
 g.hp=Math.min(g.max,g.hp+(2.6+e.need*1.65)*(g.id===4?1.2:1));g.bite=.165;
 if(!g.fury)g.rage=Math.min(100,g.rage+1.65+Math.min(2.8,g.combo*.11)+e.need*.34);
 grant((gold?27:2+e.need),gold&&Math.random()<.13?1:0);
 if(record()){
  db.xp[g.id]+=1+Math.floor(e.need/3);db.total++;db.chain=Math.max(db.chain,g.combo);
  if(e.k<16)markBio(e.k);
  if(db.total===18)notice(T('黑鳍礁鲨已可领取！返回鲨鱼舱解锁','Blacktip ready to claim in Sharks'));
 }
 const big=gold||e.need>=3;
 const last=g.pops.at(-1);
 if(last&&last.points&&last.life>.62&&dist(e,last)<155){
  last.points+=pts;last.s='+'+last.points;last.life=.86;if(big)last.c='#ffda67'
 }else{
  burst(e,'+'+pts,big?'#ffda67':'#ebffff',big?19:15);
  const o=g.pops.at(-1);o.points=pts;o.y-=Math.min(length()*.17,52);o.life=.84
 }
 g.chomp=g.lastMeal=g.t;g.starving=0;

 if(e.k<16){
  // Keep a short-lived image of the catch travelling into the jaws.
  const life=big?.118:.088;
  g.fx.push({x:e.x,y:e.y,vx:0,vy:0,life,ttl:life,prey:e.k,a:e.a,L:e.L,v:e.v});
 }
 particle(e,gold?'#ffda69':'#d2fcff',big?14:6,big?155:108,3.5);
 if(big)g.shake=.065;
 sound(gold?'gem':big?'big':'bite');
 if(g.rage>=100)frenzy();
 if(prev!==grow()||lv!==level(g.id)){
  Reef.resolve(g.p,Math.min(64,length()*.168));sound('level');g.growthAt=g.t
 }
}
function sonar(){
 const g=run;if(scene!=='play'||g.sonar>0)return;
 g.sonar=9;g.ping=4;ring(g.p,'#6afaff',1120,1.32);sound('pulse');
 for(const e of g.foes)if(e.k<16&&dist(e,g.p)<670)markBio(e.k)
}
// Stop driving into a ledge as the snout reaches it. Discard inward speed
// only, so the shark can slide along the face or turn away without a kick.
function skimReef(p,L,dt){
 const f=L*.39,r=L*.068;
 const x=p.x+cos(p.a)*f+p.vx*dt,y=p.y+sin(p.a)*f+p.vy*dt;
 const nose={x,y};
 if(!Reef.resolve(nose,r))return;
 const dx=nose.x-x,dy=nose.y-y,d2=dx*dx+dy*dy;
 const into=p.vx*dx+p.vy*dy;
 if(into>=0||d2<1e-8)return;
 const factor=into/d2;
 p.vx-=dx*factor;p.vy-=dy*factor
}
// A pivot can bring both ends into rock without translating the centre.
// Turn into depth between close shelves. Keep the projected mouth, wake
// and bite in the same space, without changing mass or blocking steering.
function fitTurn(p,L,dt){
 const fx=cos(p.a),fy=sin(p.a);
 function room(sign,extent){
  const hit=d=>Reef.solid(p.x+sign*fx*d,p.y+sign*fy*d,L*.022);
  let lo=0,hi=extent;
  if(hit(hi*.55))hi*=.55;
  else if(!hit(hi))return hi;
  else lo=hi*.55;
  for(let i=0;i<6;i++){
   const m=(lo+hi)/2;
   if(hit(m))hi=m;else lo=m
  }
  return lo
 }
 const fore=room(1,L*.47),aft=room(-1,L*.52);
 const limit=clamp((fore+aft)/(.99*L),.52,1);
 p.fit=Math.min(limit,1-(1-(p.fit??1))*Math.exp(-dt*12));
 p.pivot=Math.min(fore-.47*L*p.fit,Math.max(0,.52*L*p.fit-aft))
}
function swim(dt){
 const g=run,p=g.p,id=g.id,L=length(),s=Sharks[id];
 const follow=k=>1-Math.exp(-k*dt);
 let x=+(keys.KeyD||keys.ArrowRight||0)-+(keys.KeyA||keys.ArrowLeft||0),y=+(keys.KeyS||keys.ArrowDown||0)-+(keys.KeyW||keys.ArrowUp||0);
 let mag=Math.min(1,Math.hypot(x,y));
 if(stick){
  x=stick.dx;y=stick.dy;
  mag=stick.power;
 }else if(!x&&!y&&aim){
  x=aim.x-(p.x-camera.x)*camera.scale;y=aim.y-(p.y-camera.y)*camera.scale;
  mag=clamp((Math.hypot(x,y)-7)/55)
 }
 const wants=!!(keys.Space||thrust||mouseBoost);
 if(!wants&&g.energy>3||g.energy>24||g.fury>0)g.spent=false;
 const last=g.boost;g.boost=wants&&!g.spent;
 if(g.boost&&!last)sound('boost');
 if(g.boost){
  if(!g.fury)g.energy=Math.max(0,g.energy-(id===1?21:26)*dt/(1+db.up[2]*.15));
  if(g.energy<=0&&!g.fury)g.spent=true
 }else g.energy=Math.min(100,g.energy+dt*24);
 const dir=mag>.02?Math.atan2(y,x):p.a,delta=rotateBy(p.a,dir);
 const cruise=s[4]*(1+.05*db.up[1]),speed=cruise*(g.boost?(id===2?2.18:1.96):mag);
 const mass=clamp(.56*(s[3]-152)/230+.44*(L-152)/390),radius=Math.min(64,L*.168);
 p.surge=(p.surge||0)+(+g.boost-(p.surge||0))*follow(g.boost?14:8);
 if(!g.air){
  const turning=mag>.02,rate=(6.18-1.53*mass)*(1-.13*p.surge)*(1.1-.1*(p.motion||0));
  let error=delta;
  if(abs(error)>3.02){
   // At the antipode keep the current arc, preferring open water when
   // starting a U-turn next to the surface, a cave roof or the seabed.
   const turnSide=abs(p.omega||0)>.24?Math.sign(p.omega):Math.sign(error);
   const d=(radius+.43*L)*turnSide,dx=-sin(p.a)*d,dy=cos(p.a)*d;
   const blocked=(x,y)=>y<0||Reef.solid(x,y,radius);
   const avoid=abs(p.omega||0)<=.24&&blocked(p.x+dx,p.y+dy)&&!blocked(p.x-dx,p.y-dy);
   error=(avoid?-turnSide:turnSide)*abs(error);
  }
  const authority=stick?Math.min(1,mag*2.15):1;
  const desired=turning?clamp(error*(10.5-1.5*mass),-rate,rate)*authority:0;
  p.omega=(p.omega||0)+(desired-(p.omega||0))*follow(turning?22-4*mass:34);
  const turn=p.omega*dt;
  if(turning&&turn*error>=0&&abs(turn)>abs(error)){p.a+=error;p.omega=0}
  else p.a+=turn;
  p.bank=(p.bank||0)+(p.omega/rate-(p.bank||0))*follow(11-2*mass);
  // Independent thrust and lateral water resistance. Brake into a reversal
  // before committing to the new line, then accelerate out of the arc.
  const fx=cos(p.a),fy=sin(p.a);
  const brake=clamp((abs(error)-.35)/2.4);
  const target=speed*(1-.24*abs(p.omega/rate))*(1-.65*brake);
  const along=fx*p.vx+fy*p.vy,across=fx*p.vy-fy*p.vx;
  const drive=target>along?(g.boost?10.8:9.2)-2.25*mass:
   target>0?10+3*brake:4.8-1.05*mass+2.4*clamp(along/cruise-1);
  const forward=along+(target-along)*follow(drive);
  const slip=across*Math.exp(-(12-3*mass)*dt);
  p.vx=fx*forward-fy*slip;p.vy=fy*forward+fx*slip;
  if(!speed&&Math.hypot(p.vx,p.vy)<1.2)p.vx=p.vy=0;
  if(p.vx||p.vy)skimReef(p,L,dt)
 }else{
  p.vx+=(mag*180*cos(dir)-p.vx)*follow(.65);p.vy+=dt*958;
  p.a+=rotateBy(p.a,Math.atan2(p.vy,p.vx))*follow(14);
  p.bank=(p.bank||0)*Math.exp(-7*dt)
 }
 const oldX=p.x,oldY=p.y;
 p.x+=p.vx*dt;p.y+=p.vy*dt;
 if(p.y<0&&!g.air){
  if(g.boost&&p.vy< -140){
   g.air=true;p.omega=0;p.vy=Math.max(-662,p.vy);if(record())db.breach++;
   g.splashAt=g.t;g.splashX=p.x;particle(p,'#e4feff',27,285);sound('splash');g.score+=90
  }else{p.y=0;p.vy=0}
 }else if(g.air&&p.y>=0){
  g.air=false;g.splashAt=g.t;g.splashX=p.x;particle(p,'#b4f9ff',35,260);sound('splash')
 }
 // Push along a wall's tangent instead of building velocity into the wall.
 if(Reef.resolve(p,radius)){
  p.vx=(p.x-oldX)/dt;p.vy=(p.y-oldY)/dt
 }
 fitTurn(p,L,dt);
 const horizontal=cos(p.a);
 if(abs(horizontal)>.12||!p.facing)p.facing=horizontal<0?-1:1;
 const pace=clamp(Math.hypot(p.x-oldX,p.y-oldY)/(dt*cruise));
 p.motion=(p.motion||0)+(pace-(p.motion||0))*follow(13);
 p.beat=((p.beat||0)+dt*(2.35+5.75*p.motion+4.85*p.surge+1.2*abs(p.bank||0))*(1-.20*mass))%TAU;
 const bend=L*(.14*(p.bank||0)+.08*p.motion*sin(p.beat-3.4)),dy=sin(p.a);
 const back=L*.405*p.fit-p.pivot,nose=L*.34*p.fit+p.pivot;
 const tail={x:p.x-horizontal*back-dy*bend,y:p.y-dy*back+horizontal*bend};
 if(p.motion>.05&&g.t>=(g.trailAt||0)){
  g.trailAt=g.t+(g.boost?.018:.043);
  particle(tail,g.fury?'#ffc438':'#a4f8ff',g.boost?3:1,43,g.boost?4:2.2)
 }
 g.mouth={x:p.x+horizontal*nose,y:p.y+dy*nose};
 const b=Reef.biome(p.x,p.y);if(b!==g.zone){g.oldZone=g.zone;g.zone=b;g.zoneAt=g.t}
 g.depth=Math.max(g.depth,Math.floor(p.y/10));if(record())db.depth=Math.max(db.depth,g.depth)
}
function wildlife(dt){
 const g=run,p=g.p,L=length(),m=g.mouth,id=g.id;
 const dx=cos(p.a),dy=sin(p.a),rush=p.surge||0;
 g.seek=0;
 for(const e of g.foes){
  if(e.dead)continue;
  const d=dist(e,p);if(d>1530)continue;
  const edibleNow=edible(e),k=e.k,a=towards(e,p),pred=(k>=16||[9,11,12,13].includes(k)),attack=pred&&!edibleNow&&d<380;
  e.stun=Math.max(0,e.stun-dt);
  let v=e.speed,step=dt;
  const panic=edibleNow&&k!==7&&d<L*.5+230&&dist(m,e)<115+.18*L+60*rush;
  if(attack||panic){
    const escape=towards(m,e)+sin(e.v)*.48;
    e.a+=clamp(rotateBy(e.a,attack?a:escape),-step*3.8,step*3.8);v*=attack?1.47:1.55
  }else e.a+=sin(g.t*1.4+e.flock)*step*.32;
  if(!e.stun){
   e.x+=cos(e.a)*v*step;e.y+=sin(e.a)*v*step*(k<3&&!attack?.6:1);
   if(e.y<26){e.y=28;e.a=rand(.4,2.74)}
   if(Reef.resolve(e,Math.min(e.L*.13,26)))e.a+=rand(2.25,3.96)
  }
  if(d>L+e.L+65)continue;
  // Only the head can feed. Anticipate the approach so the jaw opens before contact.
  const ex=e.x-p.x,ey=e.y-p.y;
  const forward=ex*dx+ey*dy,side=Math.abs(ey*dx-ex*dy),half=e.L*.29;
  const width=L*(id===3?.208:.136)+Math.min(39,e.L*.21)+9+14*rush;
  const reach=L*.465*p.fit+p.pivot+half+6+17*rush;
  const lead=85+67*rush;
  if(edibleNow&&forward>L*.065-half*.42&&side<width*1.35&&forward<reach+lead&&clearWater(p,e.x,e.y,3)){
    g.seek=Math.max(g.seek,clamp(1-(forward-reach)/lead));
    if(side<width&&forward<reach)eat(e);
    else if(e.L<L*.56&&forward<reach+49&&forward>L*.23){
     // The last handspan of a near miss pulls the prey in, never the controls.
     const pull=1-Math.exp(-dt*(5+6*rush));
     e.x+=(m.x-e.x)*pull;e.y+=(m.y-e.y)*pull;
    }
  }else if(!edibleNow&&d<L*.165+e.L*.26+4&&!e.stun&&(pred||[3,4,7].includes(k))){
    hurt(pred?15+e.need*2.3:13,k>15?tx(Sharks[k-16][0]):tx(species[k]),e.x);e.a=a+Math.PI;e.stun=.7;
  }
 }
}
function treasures(dt){
 const g=run,p=g.p;
 for(const o of g.loot){
  const d=dist(o,p);
  if(d<114+length()*.21){o.x+=(p.x-o.x)*dt*6;o.y+=(p.y-o.y)*dt*6}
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
 const g=run;if(b.hp<=0||g.hp<=0)return;
 const v=Math.floor(n*(1+.12*db.up[0])*(g.id===5?1.25:1));b.hp-=v;b.flash=.19;g.shake=.19;g.bite=.35;
 burst(b,'−'+v,'#fff4b9',27);particle(b,'#ff8556',23,217);sound('big');
 if(b.hp<=0){
  b.hp=0;g.score+=3500*(b.i+1);g.lastMeal=g.t;g.hp=Math.min(g.max,g.hp+g.max*.17);g.shots.length=0;
  const first=record()&&add(db.boss,b.i);grant(first?550:220,first?3:1);
  ring(b,'#fff4be',540,1);particle(b,'#ffcf72',92,400,9);sound('level');
  g.banked=g.bosses.every(e=>!e.hp);save();
  notice(tx(lords[b.i])+T('  已击败','  DEFEATED')+(record()?'  +'+(first?550:220)+' ◈':''));
  if(g.banked)notice(T('四大首领已击败 · 继续狩猎','All four defeated · Keep hunting'));
 }
}
function fire(b,a,v,r,c,life=3.4,target=false){
 run.shots.push({x:b.x,y:b.y,v,a,r,c,life,target,i:b.i})
}
function bossAI(dt){
 const g=run,p=g.p,slow=1;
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
 for(const k of ['inv','red','shake','sonar','ping','fury','window','bite'])g[k]=Math.max(0,g[k]-dt);
 if(g.window===0)g.combo=0;

 // Hurt from hunger is tied to the last meal, not a scripted timer.
 const fast=g.t-(g.lastMeal||0);
 g.starving=mode===2?0:clamp((fast-4)/7);
 if(mode!==2&&!wild()&&fast>4){
  const pressure=g.id===6?0:Math.max(0,g.p.y/1450-1.5-power()*.36);
  const loss=(1.65+2.45*g.starving+Math.min(2.7,g.t/130)+pressure*1.35)*(1-db.up[3]*.08)*(mode===1?.77:1);
  g.hp=Math.max(0,g.hp-dt*loss);
  if(!g.hp)g.hit=pressure>.3?T('深海压力','Pressure'):T('饥饿','Starvation')
 }
 if(g.hp<=0||mode===1&&g.t>=150){finish(mode===1&&g.hp>0);return}
 swim(dt);wildlife(dt);
 if(g.hp>0&&window.Surface)Surface.step(g,dt);
 g.jaw=(g.jaw||0)+(g.seek-(g.jaw||0))*(1-Math.exp(-dt*24));
 if(g.hp>0)treasures(dt);
 if(g.hp>0)encounters(dt);
 if(g.hp>0)bossAI(dt);
 if(g.hp>0)discover();
 if(g.hp<=0){finish(false);return}
 if(g.t>g.travel){populate();g.travel=g.t+.42}
 if(g.t>g.wave){
  const p=g.p,heading=p.x<Reef.W/2?1:-1;
  for(let j=0;j<17;j++){const o={x:p.x+heading*rand(280,690),y:Math.max(32,p.y+rand(-140,140))};Reef.resolve(o,19);makeFish(o.x,o.y,0,heading===1?Math.PI:0,1,true)}
  g.wave=g.t+49;g.goldAt=g.t;sound('gem')
 }
 for(const f of g.fx){f.life-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.965;f.vy=f.vy*.965-dt*55}
 for(const f of g.pops){f.life-=dt;f.y-=dt*77;f.x+=f.v*dt}
 g.fx=g.fx.filter(f=>f.life>0);g.pops=g.pops.filter(f=>f.life>0);
 if(g.t>g.nextSave){save();g.nextSave=g.t+4}

}
function finish(win=false){
 const g=run;g.dead=g.hp<=0;g.win=!!win&&!g.dead;if(!g.dead)g.hit='';
 if(g.dead&&!g.hit)g.hit=T('饥饿','Starvation');
 const k=mode===1?'sprint':'best';g.record=record()&&g.score>db[k];
 if(g.record)db[k]=g.score;change('result');save();sound(g.dead?'death':'level')
}

// Persistent encounters follow the geography; disabled machinery stays down for the rest of the dive.
function patrols(){
 const bots=[],vents=[],gulls=[];
 for(let i=0;i<23;i++)bots.push({x:5200+i*1320,y:2,home:5200+i*1320,v:i%2?-44:44,hp:2,wait:3,boat:true,hit:0});
 for(let i=0;i<51;i++){
  const x=720+i%17*2070,y=1150+Math.floor(i/17)*2360;
  const o={x,y};Reef.resolve(o,134);
  if(gap(o,860)&&o.y>320)bots.push({...o,home:o.x,v:i%2?-57:57,hp:3,wait:2.6,boat:false,hit:0})
 }
 function gap(o,d){return dens.every(j=>dist(o,Reef.sites[j])>d)}
 for(let i=0;i<73;i++){const x=rand(40,Reef.W-80);gulls.push({x,y:rand(-136,-44),v:pick([-1,1])*rand(50,114),phase:rand(0,TAU)})}
 for(let i=0;i<35;i++){
  const x=19000+i*483;
  let y=i%2===0&&x>24000?2800:5240;
  while(y<Reef.H-60&&!Reef.solid(x,y,20))y+=16;
  if(!Reef.solid(x,y-137,50)&&gap({x,y},630))vents.push({x,y,t:i*1.74})
 }
 return {bots,vents,gulls}
}
function encounters(dt){
 const g=run,p=g.p,L=length(),fleet=g.fleet||=patrols(),slow=1;
 for(const b of fleet.bots){
  if(!b.hp||dist(b,p)>1460)continue;
  const d=dist(p,b),boat=b.boat;
  b.hit=Math.max(0,b.hit-dt);
  b.x+=b.v*dt*slow;
  if(Math.abs(b.x-b.home)>530||Reef.solid(b.x+Math.sign(b.v)*87,b.y,30)){b.v*=-1;b.x+=b.v*dt*slow*2}
  if(d<590){
   b.wait-=dt*slow;
   if(b.wait<=0){
    if(boat)g.mines.push({x:b.x,y:39,t:0,drop:3.3});
    else{fire(b,towards(b,p),225,12,'#ff8643',3.5,true);g.shots[g.shots.length-1].drone=true}
    b.wait=boat?5.7:4.8
   }
  }else b.wait=Math.max(1.6,b.wait);
  if((g.boost||wild())&&b.hit===0&&d<78+L*.32){
   b.hp=Math.max(0,b.hp-(wild()||g.id===7||power()>3?3:1));b.hit=.56;
   g.bite=.29;g.shake=.22;sound('big');particle(b,'#ffc465',19,224);
   if(!b.hp){
    ring(b,'#ffbe44',250,.72);particle(b,'#ff7f41',24,205,7);g.score+=650;grant(65);burst(b,'+650','#ffc35c',25);if(record())db.wrecks++
   }
  }
 }
 for(const m of g.mines)if(m.drop>0){m.y+=dt*104;m.drop-=dt;if(Reef.solid(m.x,m.y,43))m.drop=0}
 for(const f of fleet.gulls){
  f.x+=f.v*dt;if(f.x>Reef.W+50)f.x=-40;if(f.x< -50)f.x=Reef.W+40;
  if(g.hp>0&&!f.gone&&g.air&&dist(f,p)<L*.34+24){
   f.gone=true;g.lastMeal=g.t;grant(24);g.score+=400;g.hp=Math.min(g.max,g.hp+16);g.bite=.25;sound('gem');particle(f,'#fffdf4',17);burst(f,'+400','#ffda7d',23)
  }
 }
 for(const v of fleet.vents)if((v.t+g.t)%5.7>3.85&&abs(v.x-p.x)<46+L*.13&&p.y<v.y&&p.y>v.y-301&&g.id!==8)hurt(22,T('热泉喷发','Hydrothermal vent'),v.x)
}
