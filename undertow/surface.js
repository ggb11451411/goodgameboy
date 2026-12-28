/* Shore life. Body coordinates use a side-on adult swimmer about 98 units tall.
   Motion, bubbles and wake are analytic, so suspended dives need no animation caches. */
(()=>{
'use strict';
const {abs,sin,cos,hypot,PI,min,max}=Math,TAU=PI*2;
const skins=[
 ['#fff3cb','#eca97b','#a25844','#633631'],
 ['#eeb180','#bf714c','#7c422f','#41232b'],
 ['#e0a572','#8f4d36','#542a28','#281d29'],
 ['#ffe4c3','#f8c098','#b87050','#653336']
];
const suits=[
 ['#ffe68c','#ff9828','#c34920'],
 ['#ffb6a5','#f33d49','#941e43'],
 ['#a4fff5','#13dacc','#076d76'],
 ['#9eddff','#409aff','#25407b'],
 ['#ffff92','#ffe328','#b3731b']
];
const navy='#072138', ink='#021425',steel='#35566d';
const limit=(v,l,h)=>max(l,min(h,v));
function init(g){
 const a=g.swimmers=[];
 let seed=3732,random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function person(x,y,k,lo,hi,j){
  const v=random()*TAU,dir=random()>.5?1:-1;
  a.push({k,need:k===26?2:1,L:k===26?124:k===27?116:102,x,y,hx:x,hy:y,lo,hi,skin:j%4,hue:(j*3+k)%5,
   v,phase:v,dir,s:dir,speed:(k===26?49:k===24?43:33)*(.84+random()*.25),vx:0,vy:0,lean:0,panic:0})
 }
 const beaches=Reef.beaches||[[max(90,Reef.sites[0].x-850),min(Reef.W-90,Reef.sites[0].x+875)]];
 const pattern=[27,24,25,24,25,24,27,25,24,25,24];
 for(let i=0;i<beaches.length;i++){
  const [left,right]=beaches[i],n=max(4,Math.round((right-left)/250)),space=(right-left)/n;
  for(let j=0;j<n;j++){
   let x=left+space*(j+.5)+space*(random()-.5)*.22;
   const k=pattern[(j+i*2)%pattern.length];
   person(x,k===27?-12:k===24?6:12,k,left+49,right-49,i*n+j)
  }
  const x=(left+right)*.5;
  person(x+146,154,26,left+80,right-80,i+2)
 }
 // Small groups of diving partners follow submerged shelves and wrecks.
 for(let x=790;x<Reef.W-190;x+=2070){
  const y=245+random()*780;
  if(abs(x-Reef.sites[0].x)<760||Reef.solid(x,y,95))continue;
  person(x,y,26,x-465,min(Reef.W-80,x+465),a.length);
  if(random()>.29&&!Reef.solid(x+176,y+68,84))person(x+176,y+68,26,x-285,min(Reef.W-80,x+594),a.length)
 }
}
function step(g,dt){
 if(!g.swimmers)init(g);
 const p=g.p,t=g.t,L=length(),fx=cos(p.a),fy=sin(p.a);
 for(let j=0;j<g.swimmers.length;j++){
  const e=g.swimmers[j],diver=e.k===26;
  if(e.dead){
   if(t>e.back&&hypot(p.x-e.hx,p.y-e.hy)>1580){
    e.dead=false;e.x=e.hx;e.y=e.hy;e.vx=e.vy=e.panic=0
   }
   continue
  }
  if(abs(e.x-p.x)>1700||abs(e.y-p.y)>1680)continue;
  const dx=e.x-p.x,dy=e.y-p.y,d=hypot(dx,dy);
  const fear=limit((L*.46+298-d)/117,0,1);
  e.panic=max(fear,e.panic-dt*.62);
  if(fear>.12&&abs(dx)>29)e.dir=dx>0?1:-1;
  const roam=diver?410:124,spread=roam+(e.panic>.14?340:0);
  if(e.x<max(e.lo,e.hx-spread))e.dir=1;
  if(e.x>min(e.hi,e.hx+spread))e.dir=-1;
  // Leave enough room for the neighboring swimmer's arm stroke. Adjacent
  // surface slots are ordered by beach, so there is no crowd-wide search.
  let cruise=1;
  if(!diver){
   const mate=g.swimmers[j+e.dir];
   if(mate&&!mate.dead&&mate.k!==26&&mate.lo===e.lo){
    const gap=(mate.x-e.x)*e.dir,space=e.k===27||mate.k===27?141:118;
    if(gap<space+39){
     if(mate.dir!==e.dir||gap<space)e.dir*=-1;
     else cruise=limit((gap-space)/39,.12,1)
    }
   }
  }
  const pace=cruise*e.speed*(1+e.panic*1.65);
  e.vx+=(e.dir*pace-e.vx)*(1-Math.exp(-dt*4.6));
  e.x+=e.vx*dt;
  e.phase=(e.phase+dt*(e.k===24?4.9:3.6)*(1+.9*e.panic))%TAU;
  e.s+=(e.dir-e.s)*(1-Math.exp(-dt*8));
  if(diver){
   const goalY=e.hy+sin(t*.56+e.v)*49+(dy>0?1:-1)*e.panic*118;
   e.vy+=(limit(goalY-e.y,-pace*.62,pace*.62)-e.vy)*(1-Math.exp(-dt*4));
   e.y=max(49,e.y+e.vy*dt);
   e.lean+=(Math.atan2(e.vy,max(46,abs(e.vx)))-e.lean)*(1-Math.exp(-dt*3));
   if(Reef.resolve(e,55)){e.dir*=-1;e.vx=e.dir*e.speed;e.vy*=-.65}
  }else{
   e.y=e.hy+2.7*sin(t*2.4+e.x*.02)+1.1*cos(t*4.3+e.v);
   e.lean=(e.k===27?.034:.057)*sin(t*2.4+e.v)
  }
  if(d>L+189||!edible(e))continue;
  // Mirror the shark's head volume. Swimming beside its tail is safe.
  const ex=e.x-p.x,ey=e.y-p.y,along=ex*fx+ey*fy,across=abs(ey*fx-ex*fy);
  const w=L*(g.id===3?.208:.133)+19+abs(fy)*17+(g.boost?8:0);
  const reach=L*.49+abs(fx)*25+15+(g.boost?16:4);
  if(along<L*.04-17||along>reach+69||across>w*1.13)continue;
  if(diver&&(Reef.solid(p.x+ex*.5,p.y+ey*.5,3)||Reef.solid(p.x+ex*.77,p.y+ey*.77,3)))continue;
  g.seek=max(g.seek||0,min(1,1-(along-reach)/69));
  if(along>reach||across>w)continue;
  eat(e);if(!e.dead)continue;
  e.back=t+38+j%7*3;
  particle(e,'#dbffff',diver?9:21,diver?98:195,4.5);
  if(!diver){
   g.splashAt=t;g.splashX=e.x;sound('splash')
  }
 }
}
function dot(c,x,y,r,f,ry=r,a=0){
 c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,ry,a,0,TAU);c.fill()
}
function line(c,col,w,x,y,x1,y1,x2,y2){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);
 if(x2===undefined)c.lineTo(x1,y1);else c.quadraticCurveTo(x1,y1,x2,y2);
 c.stroke()
}
function poly(c,col,...pts){
 c.beginPath();c.moveTo(pts[0],pts[1]);
 for(let j=2;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1]);
 c.closePath();c.fillStyle=col;c.fill()
}
function grade(c,x,y,u,v,a,b,d){
 const g=c.createLinearGradient(x,y,u,v);g.addColorStop(0,a);g.addColorStop(.45,b);g.addColorStop(1,d);return g
}
// A front-crawl stroke alternates a reach, a pull below the shoulder, the
// underwater push and bent-elbow recovery. All keys are relative to shoulder.
const stroke=[
 [16,-2,35,1],[15,7,26,21],[9,14,13,31],[-5,17,-8,33],
 [-13,13,-27,23],[-17,3,-34,8],[-16,-10,-31,-3],[-9,-16,-20,-9],
 [1,-18,11,-11],[13,-11,31,-8]
];
function arm(c,e,q,near,skin,suit){
 const scuba=e.k===26,explorer=scuba||e.k===25;
 const shirt=explorer||e.k===27;
 const x=14,y=near?-1:-4,base=near?skin[1]:skin[2],edge=near?skin[2]:skin[3];
 let u,v,X,Y;
 if(explorer){
  u=26+2*sin(q);v=12+3*cos(q);X=43+4*sin(q);Y=9+7*sin(q+.8)
 }else{
  const k=(q%TAU)*stroke.length/TAU,j=Math.floor(k),f=k-j,
   a=stroke[j],b=stroke[(j+1)%stroke.length],mix=n=>a[n]+f*(b[n]-a[n]);
  u=x+mix(0);v=y+mix(1);X=x+mix(2);Y=y+mix(3)
 }
 const dark=shirt?ink:edge,light=shirt?near?navy:ink:base;
 line(c,dark,8,x,y,u,v);line(c,light,6.1,x,y-1,u,v-1);
 line(c,scuba?ink:edge,6.1,u,v,X,Y);line(c,scuba?steel:base,4.25,u,v-1,X,Y-1);
 if(near){
  line(c,shirt?suit[1]:skin[0],1.55,x,y-3,u-1,v-2);
  dot(c,x,y,4.3,shirt?suit[1]:skin[1],3.4);
  if(scuba)dot(c,X-4,Y,3.6,suit[1])
 }
 const a=Math.atan2(Y-v,X-u);
 dot(c,X+1.6*cos(a),Y+1.6*sin(a),4.8,scuba?ink:base,2.35,a)
}
function leg(c,e,q,near,skin,suit){
 const scuba=e.k===26,fin=scuba||e.k===25;
 const paddle=e.k===27,rhythm=sin(q),u=-30+2.3*rhythm,v=paddle?2+1.7*rhythm:3+5.5*rhythm;
 const X=u-22+max(0,cos(q))*3,Y=v+(paddle?2.8:8)*sin(q+.75)-4;
 const base=near?skin[1]:skin[2],edge=near?skin[2]:skin[3];
 const dark=scuba?ink:edge,light=scuba?near?steel:navy:base;
 line(c,dark,9.2,-8,3,u,v);
 line(c,light,6.9,-8,2,u,v-1);
 line(c,dark,5.3,u,v,X,Y);
 line(c,light,3.7,u,v-.9,X,Y-.6);
 dot(c,u-6,v+(Y-v)*.22,7.3,light,3,Math.atan2(v-Y,u-X));
 line(c,ink,11.7,-6,2.8,-20,v*.64+1.5);
 line(c,near?suit[1]:navy,8.8,-8,1,-20,v*.64);
 if(fin){
  c.save();c.translate(X,Y);c.rotate(.31*sin(q+1.12)+.09);
  poly(c,near?suit[1]:suit[2],2,-3,-21,-7,-20,-2,-22,4,-7,4,1,1);
  line(c,near?suit[0]:navy,1,-4,-2,-20,-5);
  dot(c,-2,.2,6,ink,3.3);c.restore()
 }else dot(c,X-2,Y,6.2,base,2.4,.28*sin(q+.88))
}
function scubaGear(c,suit){
 // Tank behind the thorax, two hose runs and a pressure gauge at the hip.
 const steelShade=grade(c,-3,-25,-3,-10,'#eefeff','#8cacc0','#23374b');
 line(c,ink,14,-11,-14,12,-14);line(c,steelShade,11,-11,-15,12,-15);
 line(c,'#dff7f8',1.8,-11,-18,12,-18);
 for(const x of [-8,7]){
  line(c,ink,4,x,-20,x,-9);line(c,steel,1,x+1,-20,x+1,-10)
 }
 line(c,suit[0],4.6,16,-15,20,-15);
 line(c,ink,2.3,20,-15,35,-24,34,-3);
 line(c,suit[0],1.5,17,-17,19,-28,32,-20);
 line(c,ink,2.5,18,-17,2,-22,1,3);
 dot(c,1,2,4,ink);dot(c,1,2,2.4,'#bffbff')
}
function board(c,suit,q){
 c.save();c.translate(0,11);c.rotate(sin(q)*.021);
 const paint=grade(c,0,-4,0,6,'#ffffea','#cee5ee','#347493');
 poly(c,ink,-62,2,-35,3,-47,14,-49,7);
 c.beginPath();c.moveTo(-71,-2);c.bezierCurveTo(-46,-6,43,-3,69,-9);c.quadraticCurveTo(86,-10,60,1);c.bezierCurveTo(30,7,-52,7,-71,2);c.closePath();c.fillStyle=paint;c.fill();
 line(c,suit[1],3,-68,1,45,3,68,-5);
 poly(c,suit[1],21,-3,27,-3,20,5,14,5);
 poly(c,navy,31,-4,36,-4,30,4,25,4);
 c.restore()
}
function athlete(c,e){
 const q=e.phase,s=suits[e.hue],skin=skins[e.skin],d=e.k===26,mask=d||e.k===25,paddle=e.k===27;
 c.save();c.translate(e.x,e.y);
 c.scale((e.s<0?-1:1)*(.58+abs(e.s)*.42),1);c.rotate(e.lean);
 c.lineCap='round';c.lineJoin='round';
 if(d){
  // A weak beam, wider and dimmer at depth.
  const g=c.createLinearGradient(38,-12,195,48);
  g.addColorStop(0,'#dbffed38');g.addColorStop(.7,'#aefffa0c');g.addColorStop(1,'#acfff600');
  poly(c,g,39,-9,188,-6,191,95,38,-6)
 }
 if(paddle)board(c,s,q);
 leg(c,e,(paddle?q:q*2)+PI,false,skin,s);
 arm(c,e,q+PI,false,skin,s);
 leg(c,e,paddle?q:q*2,true,skin,s);
 const rash=grade(c,0,-11,0,10,s[0],s[1],s[2]),body=grade(c,0,-12,0,10,steel,navy,ink);
 line(c,d?navy:skin[2],9,10,0,26,-5);
 c.beginPath();c.moveTo(-15,-3);
 c.bezierCurveTo(-3,-4,4,-12,16,-10);
 c.quadraticCurveTo(24,-7,20,6);c.quadraticCurveTo(16,12,8,9);
 c.lineTo(-13,9);c.quadraticCurveTo(-20,6,-15,-3);c.closePath();c.fillStyle=d?body:rash;c.fill();
 poly(c,navy,-14,-3,-4,-4,1,5,9,9,-12,9);
 line(c,d?s[0]:'#ffffffa6',1.7,-11,-2,5,-8,14,-8);
 if(d)scubaGear(c,s);
 const breath=e.k===24?max(0,sin(q)):0;
 const X=d?28:27,Y=mask?-6:paddle?-10:-8-2*breath;
 c.save();c.translate(X,Y);c.rotate(mask?.4:.36-.45*breath);
 dot(c,.5,.3,7.5,d?ink:skin[2],8.4);
 dot(c,3,.1,5.7,d?navy:skin[1],7.9);
 poly(c,d?navy:skin[1],6,-3,10.4,1,6.2,3);
 dot(c,1,6.5,3,d?ink:skin[1],2);
 // Silicone cap or scuba hood.
 c.beginPath();c.arc(-.3,-.4,8.2,.51*PI,1.82*PI);
 c.lineTo(-2,2);c.closePath();c.fillStyle=d?body:paddle?'#342330':rash;c.fill();
 line(c,d?s[1]:'#ffffff98',1.45,-6,-4,-3,-9,3,-7);
 dot(c,-1,2,1.8,d?steel:skin[2],2.3);
 line(c,ink,2.5,-7,-2,7,-3);
 if(mask){
  dot(c,6,-2,4.7,ink,5.7);
  dot(c,7,-2.5,3.7,s[1],4.8);
  dot(c,7.5,-2.7,2.9,'#0076ac',4.1);
  dot(c,8,-4.9,2,'#8dfdf5',1.6);
  if(!d){
   line(c,navy,2.9,5,6,-15,4,-21,-18);
   line(c,s[0],2.1,3,7,-14,5,-21,-18);
   line(c,'#ff7e2c',4,-20,-15,-21,-19)
  }else{
   dot(c,7,6,4.3,ink);dot(c,8,6,2.2,steel);
   line(c,ink,2,6,7,14,14,-4,14);
   dot(c,7,-8,3,'#fffcc0')
  }
 }else{
  dot(c,6,-2,3.2,'#002c55',2.8);
  line(c,'#8cffff',1.4,5,-3,7,-3);
  line(c,skin[3],1.2,6,5,8,4)
 }
 c.restore();
 arm(c,e,q,true,skin,s);c.restore()
}
function water(c,e,t){
 const v=e.v;
 if(e.k===26){
  const direction=e.s<0?-1:1;
  for(let j=0;j<10;j++){
   const u=(t*.57+v+j*.025+Math.floor(j/5)*.4)%1,
    x=e.x+direction*(32-55*u)+4*sin(v+j*7+u*11),y=e.y-9-147*u;
   if(y<1)continue;
   const r=(1.2+(j%3)*.95)*(1+.36*u);
   c.globalAlpha=.75*(1-u);dot(c,x,y,r,'#94ffffa0');
   dot(c,x+.35,y+.33,r*.77,'#035d8f9a');
   dot(c,x-r*.3,y-r*.45,r*.35,'#fff')
  }
  c.globalAlpha=1;
  return
 }
 c.save();
 c.translate(e.x,e.y-e.hy);
 c.scale(e.s<0?-1:1,1);
 const aqua=grade(c,0,0,0,28,'#46d7e158','#00a8bf40','#00699e00');
 c.fillStyle=aqua;c.fillRect(-68,0,122,30);
 c.lineCap='round';
 for(let j=0;j<3;j++){
  const u=(t*1.3+j/3+v)%1;
  c.globalAlpha=.77*(1-u);
  line(c,'#dafefa',2+j%2,-45-83*u,1+u*6,-3,5+u*3,43+19*u,1)
 }
 const swimming=e.k!==25;
 for(let j=0;j<(swimming?17:6);j++){
  const u=(e.phase*.42+j*.327)%1,kick=j%2===0;
  const x=(kick?-45:31)+10*sin(v+j*4)-u*(kick?45:23);
  const amp=(6+13*e.panic)*(swimming?1:.56);
  const y=1-amp*(.5+.5*sin(v+j))*4*u*(1-u);
  c.globalAlpha=.9-.69*u;
  dot(c,x,y,1.2+(j%3)*.41,'#ccfaff',1+j%2)
 }
 c.restore()
}
function buoy(c,x,t){
 c.save();c.translate(x,2+3*sin(t*2+x));c.rotate(sin(t*2+x)*.1);
 c.lineCap='round';
 line(c,'#0647618a',1.7,0,1,15,23,-9,108);
 dot(c,0,0,19,'#f76c1c',9);dot(c,0,2,15,'#9f3619',5);
 line(c,'#fff5cb',6,-11,-4,-10,4);line(c,'#fff5cb',6,10,-4,9,5);
 line(c,ink,2,0,-3,0,-47);
 poly(c,'#ff4b14',1,-47,24,-42,1,-34);
 line(c,'#fff4bf',1.5,-5,-6,6,-6);
 line(c,'#b4fcff',2,-19,4,-8,8,22,4);c.restore()
}
function draw(g,c,view){
 if(!g.swimmers||view.y>1580)return;
 const minX=view.x-190,maxX=view.x+view.w+190;
 if(view.y<108)for(const beach of Reef.beaches||[])for(const x of beach){
  if(x>minX&&x<maxX)buoy(c,x,g.t)
 }
 for(const e of g.swimmers){
  if(e.dead||e.x<minX||e.x>maxX||e.y<view.y-110||e.y>view.y+view.h+156)continue;
  athlete(c,e);water(c,e,g.t);
  if(e.k===26&&!edible(e)&&hypot(e.x-g.p.x,e.y-g.p.y)<320){
   const x=e.x,y=e.y-42;
   poly(c,'#ffc854',x-8,y,x,y-8,x+8,y,x,y+8);
   line(c,ink,2,x,y-4,x,y+.2);dot(c,x,y+3,1.2,ink)
  }
 }
}
window.Surface={init,step,draw}
})();
