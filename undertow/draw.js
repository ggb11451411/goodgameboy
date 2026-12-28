'use strict';
const c=ctx,seaColors=['#006d82','#034b54','#62afcd','#084660','#34176c','#7b2816','#072144','#4e0e30'],dust=Array.from({length:220},()=>[Math.random(),Math.random(),rand(.28,1.6),rand(0,TAU)]);
let renderTick=0;
function updateCamera(dt,snap=false){
 const v=camera,g=run,p=g.p,L=length(),portrait=H>W;
 // Reserve a pursuit lane ahead of the nose, even for a fully-grown monarch.
 const span=Math.max(850,3.72*L+220);
 const base=portrait?Math.max(W/(330+L*2.18),H/(1240+L*3.18)):
  Math.max(W/(span*1.48),Math.min(W/span,H/(248+L*1.36)));
 const z=base*(g.near>=0?.81:1)*(1-.105*Math.max(p.surge||0,+g.air));
 const follow=k=>snap?1:1-Math.exp(-dt*k);
 v.scale+=(z-v.scale)*follow(4.2);v.w=W/v.scale;v.h=H/v.scale;
 // Smooth a bounded offset from the swimmer. Interpolating a top-left corner
 // instead would move the whole scene diagonally at every change of zoom.
 const lx=clamp(p.vx*.31,-v.w*.145,v.w*.145);
 const ly=clamp(p.vy*(g.air?.07:.21),-v.h*.105,v.h*.105);
 v.lx=snap?lx:v.lx+(lx-v.lx)*follow(5.5);v.ly=snap?ly:v.ly+(ly-v.ly)*follow(6);
 const edge=Math.min(v.w*.38,L*.64),padX=Math.min(.39,.10+L*.53/v.w),padY=Math.min(.43,.10+L*.52/v.h);
 const tx=clamp(p.x+v.lx-v.w*.5,-edge,Reef.W-v.w+edge);
 const ty=clamp(p.y+v.ly-v.h*.50,-v.h*(portrait?.36:.44),Reef.H-v.h*.85);
 v.x=clamp(tx,p.x-v.w*(1-padX),p.x-v.w*padX);
 v.y=clamp(ty,p.y-v.h*(1-padY),p.y-v.h*padY);
}
function circle(c,x,y,r,col,stroke=0){
 c.beginPath();c.arc(x,y,Math.max(.01,r),0,TAU);
 if(stroke){c.lineWidth=stroke;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function poly(points,col){
 c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill()
}
function label(s,x,y,col='#fff',size=14){
 c.font='800 '+size+'px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.strokeStyle='#00152299';c.lineWidth=3;c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)
}
function glow(x,y,r,col){
 const g=c.createRadialGradient(x,y,.1,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function motes(t,home=false){
 const ox=home?0:camera.x*.15,oy=home?0:camera.y*.13,n=Math.min(220,Math.ceil(W*H/5500));c.save();
 for(let j=0;j<n;j++){
  const [u,v,r,a]=dust[j],x=((u*W*2+sin(a+t*.29)*23-ox*r)%W+W)%W,y=((v*H-oy*r-t*12*r)%H+H)%H;
  c.globalAlpha=(.22+.14*sin(a+t))*r;circle(c,x,y,r,'#cfedff')
 }c.restore()
}
// Far schools sit behind the reef, moving much more slowly than the feeding layer.
function distantShoals(v,t,depth){
 const wrap=(x,w)=>(x%w+w)%w;
 c.save();c.fillStyle=depth<2200?'#002e45':'#051424';
 for(let k=0;k<3;k++){
  const d=1-2*(k%2),r=.62+.23*k;
  const x=wrap(517*k+d*t*12*r-v.x*.28*r,W+410)-205;
  const y=wrap(k*372+95-v.y*.2*r,H+145)-72;
  if(x< -145||x>W+145)continue;
  c.globalAlpha=.15+.04*k;c.beginPath();
  for(let j=0;j<17;j++){
   const [u,b,size,a]=dust[k*17+j],l=r*(6+size*4),px=x+d*((u-.5)*241+sin(t*.7+a)*11),py=y+(b-.5)*75*(1.15-u)+sin(a+t*1.17)*4;
   c.moveTo(px,py);c.quadraticCurveTo(px-l*d*.37,py-l*.3,px-l*d*.8,py-l*.046);
   c.lineTo(px-l*d,py-l*.17);c.lineTo(px-l*d*.96,py+l*.17);c.lineTo(px-l*d*.79,py+l*.04);
   c.quadraticCurveTo(px-l*d*.32,py+l*.3,px,py);
  }
  c.fill()
 }
 c.restore()
}
function coast(v,g,s){
 const t=g.t,p=g.p,img=pics.coast;
 const sky=c.createLinearGradient(0,0,0,Math.max(s,1));sky.addColorStop(0,'#308ad5');sky.addColorStop(1,'#ecfdff');
 c.fillStyle=sky;c.fillRect(0,0,W,Math.max(0,s));
 if(img.naturalWidth){
  const show=(row,opacity)=>{
   const sy=[3,315,631][row],sh=[305,308,306][row],h=Math.max(s+7,W*.229,H*.57),w=1670*h/sh;
   const x=(W-w)*clamp((p.x-12000*row+1450)/14900);
   c.globalAlpha=opacity;
   c.drawImage(img,1,sy,1670,sh,x,s-h+4,w,h);
  };
  const a=clamp((p.x-11400)/1200),b=clamp((p.x-23400)/1200);
  if(a<1)show(0,1);if(a>0&&b<1)show(1,a);if(b>0)show(2,b);c.globalAlpha=1
 }
 const scattering=c.createLinearGradient(0,s,0,s+H*.3);
 scattering.addColorStop(0,'#9bffffcb');scattering.addColorStop(.13,'#24dae697');scattering.addColorStop(1,'#18b2e200');
 c.fillStyle=scattering;c.fillRect(0,s,W,H*.3);
 for(let i=0;i<3;i++){
  c.beginPath();
  for(let x=0;x<W+7;x+=6){
   const u=v.x+x/v.scale;
   c.lineTo(x,s+(sin(u*.036-t*2+i*.8)*3.5+sin(u*.083+t*2.8+i)*1.7+sin(u*.21-t*3.1)*.86+i*2-3)*Math.min(v.scale,1.2))
  }
  c.lineWidth=[2.5,3.5,1.35][i];c.strokeStyle=['#edffff','#a2ffffeb','#e9ffffbf'][i];c.stroke();
  c.lineTo(W,s+10);c.lineTo(0,s+10);c.fillStyle=['#5fdee7b0','#1bb4cb81','#92ffff3b'][i];c.fill()
 }
 const age=t-g.splashAt;
 if(age>=0&&age<.78){
  c.save();c.translate((g.splashX-v.x)*v.scale,s);c.scale(v.scale,v.scale);c.globalAlpha=1-age/.78;
  for(let i=0;i<26;i++){
   const [u,b,r,a]=dust[i],x=(u-.5)*(20+age*510),y=age*(age*419-115-270*b);
   if(y>1)continue;
   c.beginPath();c.ellipse(x,y,1.1+r,(2+8*b)*(1-age),u-.5,0,TAU);c.fillStyle='#f5ffff';c.fill()
  }
  c.restore()
 }
}
function oceanBG(){
 const v=camera,g=run,p=g.p,t=g.t,zone=g.zone;
 c.fillStyle='#061e32';c.fillRect(0,0,W,H);
 const draw=(index,alpha)=>{
  const img=[pics.lagoon,pics.wreck,pics.abyss,pics.abyss,pics.abyss,pics.vent,pics.abyss,pics.vent][index];
  if(!img.naturalWidth||alpha<=.002)return;
  c.globalAlpha=alpha;
  const cell=[-1,-1,0,1,2,-1,3,-1][index],cw=img.naturalWidth/(cell<0?1:2),ch=img.naturalHeight/(cell<0?1:2);
  const z=Math.max(W/cw,H/ch)*(index===7?1.57:1.19),w=cw*z,h=ch*z;
  const col=index>5?index-6:index%3,span=index>5?18000:12000,row=Math.floor(index/3);
  const x=(W-w)*clamp(.05+.9*(v.x+v.w/2-span*col)/span);
  const y=(H-h)*clamp(.045+.86*(v.y+v.h/2-[0,2200,4900][row])/[2200,2700,2900][row]);
  c.drawImage(img,cell<0?0:(cell%2)*cw+3,cell<0?0:Math.floor(cell/2)*ch+3,cw-6,ch-6,x,y,w,h);c.globalAlpha=1
 };
 const blend=g.zoneAt==null?1:clamp((g.t-g.zoneAt)/1.32);
 if(blend<1)draw(g.oldZone,1);draw(zone,blend);
 c.fillStyle=seaColors[zone]+(zone<3?'1f':zone===7?'79':'3e');c.fillRect(0,0,W,H);
 const shade=c.createLinearGradient(0,0,0,H);shade.addColorStop(0,'#00182e2f');shade.addColorStop(.31,'#00243b00');shade.addColorStop(1,'#000c2589');c.fillStyle=shade;c.fillRect(0,0,W,H);
 if(p.y<3250){
  c.save();c.globalAlpha=clamp((3250-p.y)/2700);
  for(let i=0;i<8;i++){
   const x=((i*379+820-v.x*.11+sin(t*.24+i)*24)%(W+480)+(W+480))%(W+480)-145,l=.30+sin(t*.15+i)*.056,w=15+92*dust[i][0];
   c.save();c.transform(1,0,-l,1,x,0);
   const beam=c.createLinearGradient(-w,0,w,0);beam.addColorStop(0,'#a2ffff00');beam.addColorStop(.42,'#ccffff13');beam.addColorStop(.49,'#ccffff19');beam.addColorStop(.54,'#ccffff11');beam.addColorStop(1,'#97ffff00');
   c.fillStyle=beam;c.fillRect(-w,0,w*2,H);c.restore()
  }c.restore()
 }
 distantShoals(v,t,p.y);motes(t);
 const surface=-v.y*v.scale;if(surface>-H*.3)coast(v,g,surface)
}
function body(e,type,L=0){
 const g=run,t=g.t+(e.v||0),size=L||e.L;
 c.save();c.translate(e.x,e.y);c.rotate(e.a);
 if(type===1){c.translate(e.pivot||0,0);c.scale(e.fit||1,1)}
 const flip=type===1&&e.facing?e.facing:cos(e.a)<0?-1:1;
 c.scale(1,flip*(type===1?.57+.43*Math.min(1,Math.abs(cos(e.a))*1.55):1));
 if(type===1){
  const opening=Math.max(g.jaw||0,clamp((g.bite-.055)/.083));
  Fauna.shark(c,size,t,g.id,opening,e.surge||0,db.skins[g.id],(e.bank||0)*flip,e.motion||0,e.beat,flip)
 }
 else if(type===2)Fauna.boss(c,size,t,e.i,e.phase===2?1:0);
 else if(e.k>=16)Fauna.shark(c,size,t,e.k-16,0,0,0);
 else Fauna.fish(c,size,t,e.k);
 c.restore()
}
function visible(e,margin=100){
 const v=camera;return e.x>v.x-margin&&e.y>v.y-margin&&e.x<v.x+v.w+margin&&e.y<v.y+v.h+margin
}
function levelMark(e){
 const k=edible(e),warn=!k&&(e.need===power()+1),t=run.t,top=e.y-e.L*.28;
 if(!k||run.ping>0){
  const col=k?'#5bffcd':warn?'#ffcc5e':'#ff6e63',s=Math.max(13,10/camera.scale);
  if(run.ping>0){circle(c,e.x,e.y,e.L*.47,col+'a0',1.8);label((e.k>15?tx(Sharks[e.k-16][0]):tx(species[e.k]))+' · '+e.need,e.x,top-s-9,col,s*1.24)}
  else if(dist(e,run.p)<450){
   c.save();c.translate(e.x,top-s*(.55+.12*sin(t*5)));poly([[-s*.63,0],[0,-s*.54],[s*.63,0],[0,s*.54]],col);c.fillStyle='#262117';c.fillRect(-1.6,-s*.31,3.2,s*.34);c.fillRect(-1.6,s*.17,3.2,3);c.restore()
  }
 }
}
function bosses(){
 const g=run;
 for(const b of g.bosses)if(b.hp>0&&visible(b,380)){
  if(b.phase===1){
   c.save();c.globalAlpha=.4+.35*sin(g.t*16)**2;c.translate(b.x,b.y);c.rotate(b.a);
   if(b.i!==1){c.fillStyle='#ff66423d';c.fillRect(0,-53,570,106);c.strokeStyle='#ff8268';c.lineWidth=3;c.setLineDash([13,8]);c.strokeRect(0,-53,570,106)}
   else for(let j=0;j<14;j++){c.rotate(TAU/14);c.fillStyle='#fe81ef';c.fillRect(0,-2,420,4)}
   c.restore();
   if(b.i===3){circle(c,b.tx,b.ty,164,'#ff55324d');circle(c,b.tx,b.ty,164,'#ff7657',4)}
  }
  if(b.phase===3||b.stun)glow(b.x,b.y,b.L*.62,'#5fffef96');
  c.save();if(b.flash>.11)c.globalAlpha=.55;body(b,2);c.restore();
  if(b.phase===3||b.stun)label(T('撕咬！','BITE!'),b.x,b.y-b.L*.33,'#72fff2',26)
 }
 for(const o of g.shots){
  glow(o.x,o.y,o.r*2.8,o.c+'bb');circle(c,o.x,o.y,o.r,o.c);circle(c,o.x,o.y,o.r*.47,'#fffaf0')
 }
}
function lootDraw(){
 const g=run,t=g.t;
 Reef.sites.forEach((e,i)=>{
  if(!visible(e,150))return;
  const d=dist(e,g.p);
  if(d<180||dens.includes(i)||waypoint!==i&&!g.ping)return;
  c.save();c.translate(e.x,e.y);c.globalAlpha=clamp((d-180)/105)*.83;
  const r=24+sin(t*2)*3;circle(c,0,0,r,'#52fbed',2);poly([[0,-14],[9,0],[0,14],[-9,0]],'#76ffef');label(db.en?e.en:e.zh,0,-45,'#cffff7',17);c.restore()
 });
 for(const o of g.loot){
  if(!visible(o))continue;
  const x=o.x,y=o.y+5*sin(t*2+o.v),k=o.type;
  glow(x,y,k===2?80:45,k===1?'#51edffad':'#ffb73c9c');
  c.save();c.translate(x,y);
  const edge=anodized(-14,31,'#fff9bd','#f39b1e','#ffdc65','#995410','#faac26');
  if(k===2){
   c.rotate(-.064);
   poly([[-25,-4],[-24,-13],[-17,-19],[16,-19],[24,-14],[25,-4]],anodized(-19,16,'#fcde94','#9e5822','#372125'));
   c.fillStyle=anodized(-4,20,'#381611','#ae561d','#4a1d10');c.fillRect(-24,-4,48,21);
   c.fillStyle=edge;c.fillRect(-25,-6,50,4);c.fillRect(-24,14,48,3);
   for(const side of [-1,1]){
    c.fillRect(side*17-2.5,-17,5,33);
    for(const y of [-12,1,11])circle(c,side*17,y,1.1,'#69380d')
   }
   c.fillStyle=edge;c.fillRect(-6,-5,12,12);circle(c,0,-.5,2.2,'#2d1f15');
   c.fillStyle='#fff2a3';c.fillRect(-24,-5,48,1.6)
  }else if(k===1){
   poly([[-15,-4],[-8,-13],[8,-13],[15,-4],[0,16]],anodized(-13,30,'#efffff','#1dffff','#08708c'));
   poly([[0,16],[-7,-4],[7,-4]],'#82fffa');poly([[-7,-4],[0,-13],[7,-4]],'#35b9cc');
   poly([[-15,-4],[-8,-13],[0,-13],[-7,-4]],'#ffffff');poly([[7,-4],[15,-4],[0,16]],'#008191')
  }else{
   c.scale(.24+.76*abs(sin(t*2.38+o.v)),1);circle(c,0,0,13,'#803b10');circle(c,0,-1,12.7,edge);
   circle(c,0,-1,10,'#ffe26e',1.4);circle(c,0,-1,8.5,'#a4540e',1.5);
   poly([[0,-8],[5,-1],[0,6],[-5,-1]],'#fff7c9')
  }
  c.restore()
 }
 for(const o of g.mines){
  if(!visible(o))continue;
  c.save();c.translate(o.x,o.y);c.rotate(.26*sin(t*2+o.t));
  const m=c.createRadialGradient(-9,-13,1,0,0,23);
  m.addColorStop(0,'#9bb2be');m.addColorStop(.52,'#354e60');m.addColorStop(.9,'#091421');m.addColorStop(1,'#6a8291');
  for(let j=0;j<8;j++){
   c.rotate(Math.PI/4);c.fillStyle='#334251';c.fillRect(-2,19,5,12);c.fillStyle='#95a3af';c.fillRect(-3.5,28,7,2.6)
  }
  circle(c,0,0,23,m);circle(c,0,0,17,'#1321318c',1.8);
  for(let j=0;j<8;j++)circle(c,13*cos(j*TAU/8),13*sin(j*TAU/8),1.4,'#aababb');
  circle(c,0,0,9,'#0c1422');glow(0,0,32,'#ff4918b8');circle(c,0,0,5+sin(t*8)*1.2,'#fe432a');circle(c,-1,-1,2.8,'#fff7ae');c.restore()
 }
}
function anodized(y,h,...colors){
 const grad=c.createLinearGradient(0,y,0,y+h);
 colors.forEach((s,i)=>grad.addColorStop(i/(colors.length-1),s));return grad
}
function lifeboat(t){
 // Low bow, flybridge, recessed windshields and a sunlit rub rail.
 const metal=anodized(-68,51,'#fcffff','#b6cdd4','#f0ece2','#7e97a5');
 const glass=anodized(-55,23,'#3a6887','#12344c','#041e2c');
 c.strokeStyle='#132e40';c.lineWidth=2;
 c.beginPath();c.moveTo(-50,-20);c.lineTo(-50,-58);c.lineTo(-33,-58);c.moveTo(1,-55);c.lineTo(-7,-87);c.moveTo(-16,-73);c.lineTo(9,-73);c.moveTo(5,-54);c.lineTo(8,-80);c.stroke();
 poly([[-7,-86],[-30,-81+sin(t*6)*2],[-24,-75],[-5,-76]],'#e43a20');
 poly([[-7,-83],[-29,-80+sin(t*6)*2],[-27,-78],[-6,-80]],'#fffad6');
 c.fillStyle='#f7efe0';c.fillRect(-12,-70,19,6);c.fillRect(-3,-69,11,3);
 circle(c,-7,-87,2,'#fff6b2');
 poly([[-51,-15],[-39,-32],[-23,-36],[-19,-56],[19,-56],[35,-32],[46,-23],[48,-14]],metal);
 poly([[-28,-56],[-22,-61],[21,-61],[30,-56]],'#163349');
 poly([[-26,-58],[24,-58],[30,-56],[-27,-55]],'#ffffff');
 for(const a of [-17,-5,7]){
  poly([[a,-52],[a+10,-52],[a+11+(a===7?9:0),-37],[a-1,-37]],glass);
  poly([[a,-52],[a+6,-52],[a+1,-42]],'#d1ffff79')
 }
 c.fillStyle='#0b2334';c.fillRect(-39,-32,74,2.8);
 poly([[-81,-19],[-17,-17],[56,-20],[93,-25],[85,-18],[66,3],[39,15],[-62,14],[-79,3]],anodized(-23,38,'#c9eff0','#4e8097','#1e3c56','#0c2336','#421d1b'));
 poly([[-82,-19],[-12,-18],[93,-25],[88,-20],[-26,-13],[-80,-15]],'#f9fae5');
 poly([[-78,-10],[83,-15],[77,-8],[-76,-4]],anodized(-14,10,'#ffb758','#f2441b','#a43511'));
 poly([[-74,-1],[72,-4],[62,4],[-69,5]],'#0a263daa');
 for(let j=0;j<5;j++){circle(c,-32+j*14,-25,3.7,'#5d7281');circle(c,-32+j*14,-25,2.6,j===2?'#f4d477':'#0c374d')}
 c.strokeStyle='#dae8df';c.lineWidth=1.2;c.beginPath();
 for(let j=0;j<4;j++){let x=43+j*15,y=-20-j*1.6;c.moveTo(x,y);c.lineTo(x+1,y-11)}
 c.moveTo(42,-31);c.lineTo(89,-36);c.moveTo(-80,-19);c.lineTo(-80,-31);c.lineTo(-46,-31);c.stroke();
 circle(c,-52,-27,6,'#fd6027',3);circle(c,-52,-27,6,'#ffeac9',1);
 c.fillStyle='#182e38';c.fillRect(-87,-15,10,20);
 for(let j=0;j<18;j++){
  const u=(j*.618+t*.78)%1,ax=-58-u*138;
  c.beginPath();c.ellipse(ax,sin(7*j+t*3)*(u*6+2),4+u*10,1.7+u*2.7,0,0,TAU);
  c.globalAlpha=.68*(1-u);c.fillStyle='#c1ffff';c.fill()
 }
 c.globalAlpha=1;
 for(let j=0;j<11;j++){
  const u=(j*.618+t*.95)%1;
  circle(c,74-29*u,2-26*u*(1-u)+sin(j*9+t*6)*3,1+j%4,'#dcfffcaf')
 }
}
function currentWake(g,L){
 const p=g.p,t=g.t,s=p.motion||0;
 if(s<.1||g.air)return;
 c.save();c.translate(p.x,p.y);c.rotate(p.a);c.translate(p.pivot||0,0);c.scale(L*(p.fit||1),L);
 const kick=.05+.07*(p.surge||0),waves=7+Math.round(12*(p.surge||0));
 c.lineCap='round';c.strokeStyle=g.fury?'#ffeda1':'#d0ffff';
 for(let j=0;j<waves;j++){
  const [m,r,b,phase]=dust[j],q=(m+t*(.61+b*.27))%1,side=j%2?1:-1;
  const x=-.17-q*(.72+.43*(p.surge||0));
  const y=side*(.045+r*.12+q*kick)+sin(phase+t*4+q*5)*(.01+q*.025)+(p.bank||0)*q*q*.166;
  const l=(.012+b*.016+kick*q)*s;
  c.globalAlpha=s*(1-q)*(.23+b*.10+.22*(p.surge||0));c.lineWidth=.003+b*.002;
  c.beginPath();c.moveTo(x,y);c.lineTo(x-l,y+l*.05*side);c.stroke()
 }
 c.restore()
}
function spray(g,L){
 const p=g.p,t=g.t,s=p.motion||0;
 if(abs(p.y)>L*.33||s<.15||abs(cos(p.a))<.52)return;
 c.save();c.translate(p.x,0);c.scale(p.facing||1,1);
 const reach=L*.42*(1-abs(p.y)/(L*.33));
 for(let j=0;j<28;j++){
  const [u,f,r]=dust[j],m=(u+t*(1+f))%1;
  const y=sin(t*2.8+u*19)*2.6-m*(1-m)*(f-.23)*s*L*.31;
  c.globalAlpha=(1-m)*.85*s;
  c.beginPath();c.ellipse(reach-m*L*1.35,y,1.5+r*3,1.8+.85*f,0,0,TAU);
  c.fillStyle='#e8ffff';c.fill()
 }
 c.restore()
}
function effects(){
 const g=run,p=g.p,L=length();
 for(const o of g.fx){
  const f=clamp(o.life/o.ttl);
  if(o.prey!=null){
   const u=f*f;
   c.save();c.globalAlpha=Math.min(1,f*2);
   c.translate(g.mouth.x+(o.x-g.mouth.x)*u,g.mouth.y+(o.y-g.mouth.y)*u);
   c.rotate(o.a);c.scale(1,cos(o.a)<0?-1:1);
   Fauna.fish(c,o.L*(.18+.82*f),g.t+o.v,o.prey);c.restore();
   continue
  }
  c.globalAlpha=f;
  if(o.ring)circle(c,o.x,o.y,o.size*(1-f*f),o.c,1+f*6);
  else circle(c,o.x,o.y,o.size*f,o.c)
 }
 c.globalAlpha=1;
 for(const o of g.pops){c.globalAlpha=clamp(o.life*2.4);label(o.s,o.x,o.y,o.c,clamp(o.size*camera.scale,12,22)/camera.scale)}
 c.globalAlpha=1;
}
function drawWorld(){
 const v=camera,g=run,p=g.p,L=length(),t=g.t;
 oceanBG();c.save();const shake=db.shake?g.shake*9:0;
 c.translate(shake*sin(t*140)-v.x*v.scale,shake*cos(t*111)-v.y*v.scale);c.scale(v.scale,v.scale);
 Reef.draw(c,v,t);drawPatrols();Surface.draw(g,c,v);lootDraw();
 for(const e of g.foes){
  if(e.dead||!visible(e,e.L*.64+17))continue;
  if(e.gold)glow(e.x,e.y,e.L*.9,'#ffbd06ef');
  c.globalAlpha=e.gold?1:.92;
  if(e.rise!=null)c.globalAlpha*=clamp((t-e.rise)/.36);
  body(e,0);c.globalAlpha=1;levelMark(e);

 }
 bosses();
 const col=g.fury?'#ffc541':'#36e5ff';
 if(g.boost||g.fury)glow(p.x,p.y,L*.64,col+'77');
 c.save();
 if(g.inv>0&&g.inv<1&&sin(t*34)>.3)c.globalAlpha=.66;

 currentWake(g,L);body(p,1,L);c.restore();spray(g,L);
 effects();c.restore();
 if(g.red||g.fury>0||g.hp/g.max<.24){
  const a=c.createRadialGradient(W*.5,H*.5,Math.min(H,W)*.24,W*.5,H*.5,Math.hypot(W,H)*.52);
  a.addColorStop(0,'#00000000');a.addColorStop(1,g.fury?'#fabb3755':'#ff30239d');
  c.globalAlpha=g.red?clamp(g.red*2):.56+.22*sin(t*7);c.fillStyle=a;c.fillRect(0,0,W,H);c.globalAlpha=1
 }
 if(waypoint>=0)arrow(guide.direct(),'#7bffde');
 if(g.ping>0){
  const closest=g.loot.filter(o=>o.type===2).sort((a,b)=>dist(p,a)-dist(p,b))[0];if(closest)arrow(closest,'#ffdb72')
 }
}
function arrow(o,col){
 const g=run,p=g.p,v=camera,a=towards(p,o),d=dist(p,o);
 if(d<24)return;
 const r=Math.min(d*v.scale,Math.min(W,H)*.31),x=(p.x-v.x)*v.scale+cos(a)*r,y=(p.y-v.y)*v.scale+sin(a)*r;
 c.save();c.translate(x,y);c.rotate(a);poly([[14,0],[-7,-8],[-3,0],[-7,8]],col);c.restore();label(Math.round((o.total||d)/10)+'m',x,y+19,col,13)
}
function drawPatrols(){
 const g=run,t=g.t;if(!g.fleet)return;
 for(const o of g.fleet.bots){
  if(!o.hp||!visible(o,200))continue;
  c.save();c.translate(o.x,o.y+sin(t*2+o.x*.004)*4);
  if(o.wait<1.1){
   const a=o.boat?Math.PI/2:towards(o,g.p);c.save();c.rotate(a);
   c.setLineDash([14,10]);c.strokeStyle='#ff8f71eb';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.lineTo(o.boat?380:560,0);c.stroke();c.restore()
  }
  c.scale(Math.sign(o.v),1);c.rotate(.025*sin(t*1.8));
  if(o.hit>.4)c.globalAlpha=.56;
  const shell=c.createLinearGradient(0,-21,0,24);shell.addColorStop(0,'#d2e5dc');shell.addColorStop(.39,'#617d8c');shell.addColorStop(.49,'#263645');shell.addColorStop(1,'#101c2a');
  if(o.boat){
   lifeboat(t)
  }else{
   c.fillStyle='#253644';c.fillRect(-8,-42,7,25);c.fillRect(-4,-44,19,5);
   poly([[-34,-15],[-24,-34],[4,-34],[16,-15]],shell);
   poly([[-86,-30],[-48,-7],[-52,6],[-87,24]],'#273646');
   c.fillStyle=shell;c.beginPath();c.ellipse(0,0,81,26,0,0,TAU);c.fill();
   c.fillStyle='#eca33b';c.fillRect(-52,-10,3,23);c.fillRect(-44,-12,3,26);
   for(let j=0;j<4;j++){circle(c,1+j*16,-6,5.7,'#172738');circle(c,1+j*16,-6,3.8,'#9aebe6')}
   poly([[71,-5],[305,56],[305,142],[70,5]],'#dbfff816');glow(74,0,39,'#fffbcfbf');
   circle(c,72,0,5,'#fffbdc');circle(c,-85,0,13,'#cbecf566',4)
  }
  if(o.hit>0||dist(g.p,o)<310)for(let i=0;i<o.hp;i++){c.fillStyle='#ffae4d';c.fillRect(i*19-o.hp*9,34,15,4)}
  c.restore();
  if(dist(g.p,o)<310)label(T('冲撞','RAM'),o.x,o.y+57,'#ffd381',Math.max(15,11/camera.scale))
 }
 for(const f of g.fleet.gulls)if(!f.gone&&visible(f)){
  const y=f.y+3*sin(t*4+f.phase),h=sin(t*6.4+f.phase)*20;c.save();c.translate(f.x,y);c.scale(Math.sign(f.v),1);
  poly([[-25,h],[-8,h*.75],[2,-1],[11,h],[26,h*.88],[11,h+5],[0,5],[-10,h+4]],'#253949');
  poly([[-11,1],[7,-2],[13,1],[4,4]],'#f7f2d6');c.restore()
 }
 for(const v of g.fleet.vents)if(visible(v,384)){
  const a=(v.t+t)%5.7;
  glow(v.x,v.y,135,'#ff8936cf');
  if(a>2.55&&a<3.85){c.strokeStyle='#ffae7d';c.lineWidth=2;c.setLineDash([7,9]);c.strokeRect(v.x-38,v.y-300,76,290);c.setLineDash([])}
  if(a>3.85){
   const h=300*clamp((a-3.85)*5)*clamp((5.7-a)*4);
   const plume=c.createLinearGradient(0,v.y,0,v.y-h);plume.addColorStop(0,'#ffbb46');plume.addColorStop(.7,'#ff5726b6');plume.addColorStop(1,'#ff5e2800');
   c.fillStyle=plume;c.fillRect(v.x-40,v.y-h,80,h);
   for(let j=0;j<41;j++)circle(c,v.x+sin(j*2.1+t)*36,v.y-h*((j*.52+t*1.37)%1),rand(1,5),'#ffec90')
  }
 }
}
