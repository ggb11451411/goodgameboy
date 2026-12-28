'use strict';
const c=ctx,seaColors=['#006d82','#034b54','#62afcd','#084660','#34176c','#7b2816','#072144','#4e0e30'],dust=Array.from({length:220},()=>[Math.random(),Math.random(),rand(.28,1.6),rand(0,TAU)]);
let renderTick=0;
function updateCamera(dt,snap=false){
 const v=camera,g=run,p=g.p;
 const target=Math.max(W/1740,H/1250,Math.min(W/1020,H/695))*Math.min(1,203/length())*(g.near>=0?.79:1)*(g.boost?.94:1);
 const z=H>W?Math.max(W/(640+length()*1.32),H/2100)*(g.near>=0?.86:1):Math.max(target,W/2450,H/1530);
 v.scale=snap?z:v.scale+(z-v.scale)*Math.min(1,dt*4);v.w=W/v.scale;v.h=H/v.scale;
 const tx=clamp(p.x-v.w*.5+clamp(p.vx*.19,-v.w*.16,v.w*.16),-28,Reef.W-v.w+28),
 ty=clamp(p.y-v.h*.5+clamp(p.vy*.16,-v.h*.16,v.h*.16),-v.h*.53-190,Reef.H-v.h*.77);
 if(snap){v.x=tx;v.y=ty}else{v.x+=(tx-v.x)*Math.min(1,dt*6);v.y+=(ty-v.y)*Math.min(1,dt*6)}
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
function oceanBG(){
 const v=camera,g=run,p=g.p,t=g.t,zone=g.zone;
 c.fillStyle='#061e32';c.fillRect(0,0,W,H);
 const draw=(index,alpha)=>{
  const img=[pics.lagoon,pics.wreck,pics.abyss,pics.abyss,pics.abyss,pics.vent,pics.abyss,pics.vent][index];
  if(!img.naturalWidth||alpha<=.002)return;
  c.globalAlpha=alpha;
  const cell=[-1,-1,0,1,2,-1,3,-1][index],cw=img.naturalWidth/(cell<0?1:2),ch=img.naturalHeight/(cell<0?1:2),
    z=Math.max(W/cw,H/ch)*(index===7?1.55:1.18),w=cw*z,h=ch*z,
    x=(W-w)*clamp(.5+.4*(p.x-2400-4800*(index%3))/2400,.06,.95),
    y=(H-h)*clamp(.5+.5*(p.y-710-Math.floor(index/3)*1610)/1050);
  c.drawImage(img,cell<0?0:(cell%2)*cw+3,cell<0?0:Math.floor(cell/2)*ch+3,cw-6,ch-6,x,y,w,h);c.globalAlpha=1
 };
 const blend=g.zoneAt==null?1:clamp((g.t-g.zoneAt)/1.25);
 if(blend<1)draw(g.oldZone,1);draw(zone,blend);
 c.fillStyle=seaColors[zone]+(zone===0?'27':zone===7?'85':'65');c.fillRect(0,0,W,H);
 const shade=c.createLinearGradient(0,0,0,H);shade.addColorStop(0,'#00182e60');shade.addColorStop(.3,'#00243b19');shade.addColorStop(1,'#000c25ac');c.fillStyle=shade;c.fillRect(0,0,W,H);
 if(p.y<2200){
  c.save();c.globalCompositeOperation='screen';c.globalAlpha=.7*clamp((2200-p.y)/1800);
  const beam=c.createLinearGradient(0,0,0,H);beam.addColorStop(0,'#9fffff24');beam.addColorStop(1,'#97ffff00');
  for(let i=0;i<11;i++){
   const x=((i*413+1240-v.x*.11+sin(t*.24+i)*17)%(W+350)+(W+350))%(W+350),l=H*(.27+sin(t*.15+i)*.06),w=7+32*dust[i][0];
   poly([[x,0],[x+w,0],[x-l+w*2,H],[x-l,H]],beam)
  }c.restore()
 }
 const surface=-v.y*v.scale;
 if(surface>-12){
  const sky=c.createLinearGradient(0,0,0,Math.max(1,surface));sky.addColorStop(0,'#226998');sky.addColorStop(1,'#ffebbd');
  c.fillStyle=sky;c.fillRect(0,0,W,Math.max(0,surface));glow(W*.72,surface-91,112,'#fffbdfc0');
  for(let i=0;i<2;i++){
   c.beginPath();c.moveTo(0,surface);for(let x=0;x<W+9;x+=8)c.lineTo(x,surface-sin(x*.013+v.x*.003+i*6)*12-i*8-13*sin(x*.022)*sin(x*.003+i*4));c.lineTo(W,surface+5);c.lineTo(0,surface+5);c.fillStyle=i?'#507a8b':'#79a1aa';c.fill()
  }
  c.beginPath();for(let x=0;x<W+9;x+=7)c.lineTo(x,surface+sin((x+v.x)*.034+t*2)*3+sin(x*.094-t*4)*2);
  c.strokeStyle='#baffff';c.lineWidth=4;c.stroke();c.lineTo(W,surface+16);c.lineTo(0,surface+16);c.fillStyle='#12bfae87';c.fill()
 }
 motes(t)
}
function body(e,type,L=0){
 const g=run,t=g.t+(e.v||0),size=L||e.L;
 c.save();c.translate(e.x,e.y);c.rotate(e.a);
 if(cos(e.a)<0)c.scale(1,-1);
 if(type===1)Fauna.shark(c,size,t,g.id,clamp(g.bite*5),+g.boost,db.skins[g.id]);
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
  if(d<180||dens.includes(i))return;
  c.save();c.translate(e.x,e.y);c.globalAlpha=clamp((d-180)/105)*.83;
  const r=24+sin(t*2)*3;circle(c,0,0,r,'#52fbed',2);poly([[0,-14],[9,0],[0,14],[-9,0]],'#76ffef');label(db.en?e.en:e.zh,0,-45,'#cffff7',17);c.restore()
 });
 for(const o of g.loot){
  if(!visible(o))continue;
  const x=o.x,y=o.y+5*sin(t*2+o.v),k=o.type;
  glow(x,y,k===2?80:45,k===1?'#51edffad':'#ffb73c9c');
  c.save();c.translate(x,y);
  if(k===2){
   c.fillStyle='#602f16';c.fillRect(-23,-14,46,30);c.strokeStyle='#ffc053';c.lineWidth=3.5;c.strokeRect(-23,-14,46,30);
   c.fillStyle='#ffdb6e';c.fillRect(-25,-3,50,4);c.fillRect(-6,-6,12,13);
   c.fillRect(-16,-14,3,30);c.fillRect(13,-14,3,30)
  }else if(k===1){poly([[0,-16],[12,-3],[0,16],[-12,-3]],'#74fffb');poly([[0,-16],[0,2],[-12,-3]],'#fbffff')}
  else{c.scale(.8+.18*sin(t*4),1);circle(c,0,0,12,'#ffc343');circle(c,0,0,9,'#fff0a7',2);poly([[0,-7],[4,0],[0,7],[-4,0]],'#ae4e16')}
  c.restore()
 }
 for(const o of g.mines){
  if(!visible(o))continue;
  c.save();c.translate(o.x,o.y);c.rotate(t*.3);circle(c,0,0,22,'#14212f');circle(c,0,0,20,'#788691',3);
  for(let j=0;j<8;j++){c.rotate(Math.PI/4);c.fillStyle='#57637a';c.fillRect(-3,19,6,12)}
  glow(0,0,37,'#ff4918db');circle(c,0,0,5+sin(t*8)*2,'#ff7753');c.restore()
 }
}
function effects(){
 const g=run,p=g.p,L=length();
 for(const o of g.fx){const f=clamp(o.life/o.ttl);c.globalAlpha=f;if(o.ring)circle(c,o.x,o.y,o.size*(1-f*f),o.c,1+f*6);else circle(c,o.x,o.y,o.size*f,o.c)}
 c.globalAlpha=1;
 if(g.skill>0){
  for(let j=0;j<4;j++){
   const a=g.t*3+j*Math.PI*.5;
   c.beginPath();c.ellipse(p.x,p.y,L*.8,L*.46,.22,a,a+1.1);c.lineWidth=3;c.strokeStyle=g.id===8?'#ff8b4c':'#71eaffbf';c.stroke()
  }
 }
 for(const o of g.pops){c.globalAlpha=clamp(o.life*2.4);label(o.s,o.x,o.y,o.c,Math.max(o.size,o.size*.82/camera.scale))}
 c.globalAlpha=1;
}
function drawWorld(){
 const v=camera,g=run,p=g.p,L=length(),t=g.t;
 oceanBG();c.save();const shake=db.shake?g.shake*15:0;
 c.translate(shake*sin(t*140)-v.x*v.scale,shake*cos(t*111)-v.y*v.scale);c.scale(v.scale,v.scale);
 Reef.draw(c,v,t);drawPatrols();lootDraw();
 for(const e of g.foes){
  if(e.dead||!visible(e,e.L))continue;
  if(e.gold)glow(e.x,e.y,e.L*.9,'#ffbd06ef');
  body(e,0);levelMark(e);
  if(e.gold)label('✦',e.x,e.y-e.L*.35,'#ffdf54',18)
 }
 bosses();
 const col=g.fury?'#ffc541':g.skill?'#38ffd5':'#36e5ff';
 if(g.boost||g.fury)glow(p.x,p.y,L*.64,col+'77');
 c.save();
 if(g.inv>0&&g.inv<1&&sin(t*34)>.3)c.globalAlpha=.66;
 if(g.id===4&&g.skill)c.globalAlpha=.53;
 body(p,1,L);c.restore();
 if(g.t<3.6){const y=p.y-L*.29+sin(t*6)*3;c.globalAlpha=clamp(3.6-t);poly([[p.x-8,y-11],[p.x+8,y-11],[p.x,y]],'#5dffde');label(T('你','YOU'),p.x,y-26,'#aafff2',Math.max(17,12/v.scale));c.globalAlpha=1}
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
 if(stick){
  circle(c,stick.x,stick.y,47,'#b9fffc24');circle(c,stick.x,stick.y,47,'#d9fffdb3',1.5);circle(c,stick.x+stick.dx,stick.y+stick.dy,21,'#dbfffd9e')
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
   poly([[-83,-16],[95,-21],[67,6],[50,16],[-68,14]],shell);poly([[-81,-11],[88,-15],[80,-8],[-79,-6]],'#fd722c');
   poly([[-49,-17],[-39,-33],[-2,-39],[4,-62],[33,-62],[51,-21]],'#2d4551');
   poly([[8,-58],[30,-58],[35,-43],[6,-43]],'#82c5dc');c.fillStyle='#132331';c.fillRect(17,-84,3,23);c.fillRect(6,-65,31,4);
   c.fillRect(-44,-63,4,30);c.fillRect(-56,-59,27,4);
   for(let j=0;j<4;j++)circle(c,-44+j*16,-25,4,'#ffda8b');
   c.strokeStyle='#daffffcd';c.lineWidth=3;c.beginPath();c.moveTo(-170,2);c.lineTo(-61,1);c.stroke()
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
  for(let i=0;i<o.hp;i++){c.fillStyle='#ffae4d';c.fillRect(i*19-o.hp*9,34,15,4)}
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
