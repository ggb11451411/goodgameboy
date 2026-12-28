/* BREAKWATER • native 1px sprite renderer
   All figures are constructed in local coordinates. Foot anchors are at y=0,
   except the floating drops and heavy machines, which have centre anchors. */
(()=>{
'use strict';
const I='#080f20',N='#152338',U='#2d4058',M='#586e86',H='#96b5c4',W='#f3ffff',T='#ff354b',R='#9b2132',Y='#ffb72d',J='#fff596',A='#56f6ff',D='#0ab3d6';
const blue=[I,N,U,M,H,W,'#0b477f','#097cb5','#00c5ea','#80ffff',Y,'#4bfae6'];
const red=[I,N,U,M,H,W,'#8f2432','#de3c2a','#ff6a36','#ffb35c',J,'#ff932d'];
const amber=[I,N,U,M,H,W,'#62283c','#a0423a','#d98046','#ffc270',T,T];
const olive=[I,N,U,M,H,W,'#314052','#51646e','#718a89','#aac4a8',T,T];
const tank=[I,N,U,M,H,W,'#683934','#986044','#eda451','#ffde83',T,T];
const drops={S:['#921e35','#ff4344','#ffb562'],L:['#11559a','#1fe1ff','#95ffff'],F:['#bf3619','#ff981c','#fff889'],M:['#5e2e9a','#b96bff','#f3c4ff'],'+':['#126345','#29f99f','#abffef'],B:['#736120','#f6df36','#ffffcd'],R:['#374360','#91b3c1','#efffff']};
const {sin,cos,round:r,abs,PI,min,max}=Math,TAU=PI*2;
const bitmap=(w,h)=>{let z=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas');z.width=w;z.height=h;return z};
function rect(c,col,x,y,w=1,h=1){c.fillStyle=col;c.fillRect(r(x),r(y),w,h)}
function stroke(c,col,x,y,X,Z,n=1){
 const k=max(abs(X-x),abs(Z-y),1),b=(n-1)>>1;
 c.fillStyle=col;
 for(let i=0;i<=k;i++) c.fillRect(r(x+i*(X-x)/k)-b,r(y+i*(Z-y)/k)-b,n,n);
}
function poly(c,col,v){
 let ymin=1e3,ymax=-1e3;for(let i=1;i<v.length;i+=2){ymin=min(ymin,v[i]);ymax=max(ymax,v[i])}
 c.fillStyle=col; let xs=[];
 for(let y=Math.floor(ymin);y<ymax;y++){
  xs.length=0;
  for(let i=0,j=v.length-2;i<v.length;j=i,i+=2){
   let a=v[i+1],b=v[j+1];
   if((a>y+.5)!==(b>y+.5))xs.push(r(v[i]+(v[j]-v[i])*(y+.5-a)/(b-a)));
  }
  xs.sort((a,b)=>a-b);for(let i=0;i<xs.length;i+=2)c.fillRect(xs[i],y,xs[i+1]-xs[i],1);
 }
}
function oval(c,col,x,y,w,h=w){
 x=r(x);y=r(y);c.fillStyle=col;
 for(let i=-h;i<=h;i++){const k=Math.floor((w+.4)*Math.sqrt(1-i*i/((h+.36)*(h+.36))));c.fillRect(x-k,y+i,2*k+1,1)}
}
const parts=new Map;
function part(c,p,x,y,rows){
 const id=p[7]+rows[0]+rows.length+rows[rows.length-1];
 let img=parts.get(id);
 if(!img){
  img=bitmap(max(...rows.map(s=>s.length)),rows.length);const g=img.getContext('2d');
  rows.forEach((s,j)=>{for(let i=0;i<s.length;i++) if(s[i]!=='.')rect(g,p[parseInt(s[i],16)],i,j)});
  parts.set(id,img)
 }
 c.drawImage(img,r(x),r(y));
}
function begin(c,x,y,d=1){c.save();c.translate(r(x),r(y));if(d<0)c.scale(-1,1);c.imageSmoothingEnabled=false}
const hood=[
'...000000...',
'..089943700.',
'.08788777780',
'.07677a00000',
'0672700bb950',
'063340111bb0',
'014270433200',
'.0332112220.',
'..01232100..',
'...00000....'];
const chest=[
'...0000000...',
'.00336777700.',
'02420a998870.',
'0432227786660',
'0342147673880',
'023212668770.',
'023214327610.',
'.01201326720.',
'..0022221120.',
'..01aa223440.',
'..0122211110.',
'...00000000..'];
const hostile=[
'....000000..',
'..003443870.',
'.02333221770',
'032222000000',
'021120baaa50',
'016720000000',
'02783133440.',
'.012012120..',
'..0000000...'];
const guard=[
'..00000000..',
'.0889877430.',
'077766666660',
'073276127870',
'011217776610',
'076612376770',
'067710122210',
'.0121333340.',
'.0212112220.',
'..00000000..'];
const pad=['.0000..','0898800','0876760','0677700','.01100.'];
function legs(c,p,T,speed,air,bent){
 const stride=air?0:sin(T)*speed;
 for(let i=0;i<2;i++){
  const side=i?1:-1,dx=side*stride;
  const lift=air?(i?5:7):max(0,side*cos(T))*speed*4;
  const foot=air?(i?3:-6):r(dx*7+side*3*(1-speed)-1),fy=-2-r(lift);
  const kx=air?(i?6:-2):r(2+dx*4+side*(1-speed)*1.5+lift*.5),ky=air?-10:-6-r(lift*.6);
  stroke(c,I,0,-10+bent,kx,ky,6);stroke(c,I,kx,ky,foot,fy,5);
  stroke(c,p[i?3:2],0,-10+bent,kx,ky,4);stroke(c,p[i?2:1],kx,ky,foot,fy,3);
  rect(c,p[i?7:6],kx-1,ky-1,4,3);rect(c,p[i?9:7],kx+1,ky-1,2);
  rect(c,I,foot-2,fy-1,6,3);rect(c,p[i?3:2],foot-1,fy-1,3,2);
  rect(c,p[i?4:3],foot,fy,3);
 }
}
function streamer(c,p,t,x,y,running){

 for(let k=1;k<14;k++){
  let X=x-k,Y=y+r(sin(10*t-k*.55)*(running?1.6:1))+r(k*(running?-.11:.46));
  rect(c,I,X,Y-1,2,k<8?5:3);
 }
 for(let k=1;k<14;k++){
  let X=x-k,Y=y+r(sin(10*t-k*.55)*(running?1.6:1))+r(k*(running?-.11:.46));
  rect(c,p[7],X,Y,1,k<8?3:1);if(k<9)rect(c,p[k<4?9:8],X,Y);
 }
}
// Rasterize rigid parts before rotating to keep nearest-neighbour edges.
const cell=bitmap(54,36),pen=cell.getContext('2d');
function piece(){
 pen.setTransform(1,0,0,1,16,18);pen.clearRect(-16,-18,54,36);pen.imageSmoothingEnabled=false;return pen
}
function paste(dst,angle){
 dst.save();dst.rotate(angle);dst.drawImage(cell,-16,-18);dst.restore()
}
function rifle(dst,p,ang,weapon,fire,t,foe=false){
 const c=piece();const kick=fire>.045?1:0;c.translate(-kick,0);
 const ink=drops[weapon]||drops.R;
 let end=20;
 if(foe){end=weapon==='sniper'?23:weapon==='brute'?21:15}
 rect(c,I,-3,-2,13,5);rect(c,U,-2,-1,12,3);rect(c,H,0,-1,6);rect(c,I,3,2,4,3);rect(c,M,4,2,2,2);
 rect(c,I,7,-2,end-7,4);rect(c,M,10,-1,end-11);rect(c,H,14,-1,2);
 rect(c,I,3,-3,9,6);rect(c,p[3],4,-2,7,3);rect(c,p[4],4,-2,7);rect(c,foe?T:ink[1],5,0,4);
 if(weapon==='L'||weapon==='sniper'){
  rect(c,I,6,-5,6,3);rect(c,foe?T:A,7,-4,4);rect(c,foe?T:A,10,-1,8);
  rect(c,I,end-2,-2,2,4);rect(c,foe?T:A,end-2,-1,2);
 }else if(weapon==='S'||weapon==='brute'){
  rect(c,I,11,-3,9,6);rect(c,H,11,-2,8);rect(c,M,12,1,7);
  for(let j=12;j<18;j+=2)rect(c,foe?Y:ink[1],j,-1,1,2);
 }else if(weapon==='F'){
  rect(c,I,12,-3,8,6);rect(c,red[8],13,-2,5,4);rect(c,Y,14,-1,3);
  rect(c,Y,19,-1);rect(c,J,20,-1);
 }else if(weapon==='M'){
  rect(c,I,10,-3,9,6);rect(c,ink[1],11,-2,6);rect(c,M,12,0,5);rect(c,H,11,1,6);
 }else{
  rect(c,I,end-3,-2,3,4);rect(c,H,end-3,-1,2);rect(c,U,13,-1,1,2);
 }
 rect(c,I,-1,0,4,4);rect(c,p[3],0,1,2,2);rect(c,H,0,1,2);
 rect(c,I,7,1,5,3);rect(c,p[7],8,1,3,2);rect(c,p[9],9,1,2);
 if(fire>0){
  const len=fire>.035?11:6,col=weapon==='L'?D:weapon==='M'?'#b278ff':'#ff7924';
  poly(c,col,[end,-1,end+4,-5,end+3,-2,end+len,0,end+4,1,end+5,5,end,1]);
  rect(c,weapon==='L'?A:J,end,-1,len-2,2);rect(c,W,end,-1,3,2);
  if(fire>.025){rect(c,col,end+5,-5);rect(c,J,end+len+1,-1,2)}
 }
 paste(dst,ang);
}
function lookAngle(angle,dir){return Number.isFinite(angle)?Math.atan2(sin(angle),dir*cos(angle)):0}
function hero(c,o,t){
 const p=o.id===1?red:blue,dir=o.face||1,v=abs(o.vx||0),speed=min(v/80,1),air=!o.ground&&!o.prone;
 const clk=t*17+o.id*1.3,aim=lookAngle(o.aim,dir),f=o.flash||0;
 begin(c,o.x,o.y,dir);
 if(o.prone){
  streamer(c,p,t,-4,-7,true);rect(c,I,-18,-6,23,6);rect(c,U,-17,-5,19,4);
  rect(c,M,-17,-4,8,2);rect(c,p[7],-12,-4,4,3);rect(c,p[9],-12,-4,4);
  part(c,p,-9,-11,chest);part(c,p,0,-16,hood);part(c,p,-4,-9,pad);
  c.translate(0,-7);rifle(c,p,aim,o.weapon,f,t);c.restore();return
 }
 let q=air?min(1,(o.airTime||0)/.47):0;
 const spin=air&&q<1&&q>.02;
 c.save();
 if(spin){c.translate(0,-14);c.rotate(TAU*q);c.translate(0,15)}
 const bob=air?0:r(speed*abs(cos(clk))*1.3);
 legs(c,p,clk,speed,spin,bob);
 c.translate(0,bob);
 streamer(c,p,t,-2,-20,v>8||air);
 part(c,p,-7,-20,chest);
 part(c,p,-4+(speed>.3?1:0),-29,hood);
 rect(c,p[7],-4,-21,6,2);rect(c,p[9],-4,-21,5);
 if(spin&&f<=0){c.translate(0,-16);rifle(c,p,-.62,o.weapon,0,t);part(c,p,-6,-2,pad)}
 c.restore();
 if(!spin||f>0){
  c.translate(0,-16);let ex=r(cos(aim)*4-sin(aim)*4),ey=r(sin(aim)*4+cos(aim)*4);
  stroke(c,I,-2,0,ex,ey,5);stroke(c,U,-2,0,ex,ey,3);
  stroke(c,I,ex,ey,r(8*cos(aim)),r(8*sin(aim)),4);stroke(c,p[6],ex,ey,r(8*cos(aim)),r(8*sin(aim)),2);
  rifle(c,p,aim,o.weapon,f,t);
  part(c,p,-6,-3,pad);
 }
 c.restore();
}
const tmp=bitmap(144,116),g=tmp.getContext('2d');
function frameStart(){g.setTransform(1,0,0,1,72,58);g.clearRect(-72,-58,144,116);g.imageSmoothingEnabled=false;g.save();return g}
function frameEnd(c,x,y,w,h,W,H,flash,feet=false){
 g.restore();g.save();
 if(flash>0){g.globalCompositeOperation='source-atop';g.globalAlpha=flash>.04?.84:.5;rect(g,'#fff9dc',-72,-58,144,116)}
 g.restore();begin(c,x,y);c.drawImage(tmp,72-w/2,58-(feet?h:h/2),w,h,-r(W/2),feet?-H:-r(H/2),W,H);c.restore()
}
function hinge(c,x,y,a,m,h,s=4){
 oval(c,I,x,y,s);oval(c,m,x,y,s-1);rect(c,h,x-s+2,y-s+1,s*2-3);oval(c,a,x,y,s-2);rect(c,I,x-1,y,3);rect(c,h,x-1,y-1)
}
function fan(c,x,y,t,rad,col){
 oval(c,I,x,y,rad);oval(c,U,x,y,rad-1);oval(c,I,x,y,rad-2);
 for(let i=0;i<4;i++){
  const a=t*12+i*PI/2;stroke(c,M,x,y,x+cos(a)*(rad-3),y+sin(a)*(rad-3),2)
 }
 rect(c,col,x-1,y-1,3,3);rect(c,W,x,y);
}
function enemy(ctx,e,t){
 let c=frameStart(),dir=e.face||-1,k=e.kind,aim=lookAngle(e.aim,dir);
 let w=48,h=38,a=16,b=26;
 c.scale(dir,1);
 if(k==='trooper'||k==='sniper'||k==='brute'){
  const p=k==='trooper'?amber:k==='sniper'?olive:tank;
  if(k==='brute'){w=48;a=18;h=38;b=26}
  const speed=min(1,abs(e.vx||0)/40);
  legs(c,p,t*14+(e.x||0)*.004,speed,false,0);
  if(k==='sniper'){
   poly(c,I,[-5,-20,3,-15,-2,-4,-5,-7,-12,-2,-9,-10]);
   poly(c,p[7],[-5,-18,1,-14,-4,-7,-5,-10,-10,-5]);
   for(let j=0;j<3;j++)rect(c,p[8],-5-j,-15+j*3,2,3)
  }
  if(k==='brute'){rect(c,I,-10,-21,9,14);rect(c,p[7],-9,-20,6,11);for(let j=0;j<3;j++)rect(c,p[9],-9,-19+j*3,3,1)}
  part(c,p,-6,-19,guard);part(c,p,-4,-26,hostile);
  if(k==='sniper'){rect(c,I,3,-25,6,3);rect(c,T,5,-24,4)}
  if(k==='brute'){rect(c,I,-6,-26,9,3);rect(c,p[8],-5,-25,8)}
  c.translate(0,-14);
  rifle(c,p,aim,k,0,t,true);part(c,p,-6,-3,pad);
  if(k==='brute'){part(c,p,-8,-6,pad);rect(c,p[8],-7,-2,4,3);rect(c,I,-6,-1,3)}
 }else if(k==='drone'){
  w=38;h=18;a=30;b=16;
  for(const d of [-1,1]){
   c.save();c.scale(d,1);
   rect(c,I,5,-11,10,7);rect(c,M,6,-10,8,4);rect(c,H,7,-10,6);
   rect(c,I,9,-13,4,3);let s=r(6*abs(cos(t*47)));rect(c,U,11-s,-14,s*2+1,2);rect(c,H,11-s,-14,s*2+1);
   rect(c,I,8,-6,6,4);rect(c,Y,9,-5,4,2);rect(c,J,10,-3,2,r(1+sin(t*40)));
   c.restore()
  }
  oval(c,I,0,-9,8,6);oval(c,U,0,-9,7,5);rect(c,H,-4,-14,9);rect(c,M,-5,-13,11,2);
  rect(c,I,-5,-11,11,6);rect(c,R,-3,-10,8,4);rect(c,T,0,-10,4,3);rect(c,J,2,-10,2,2);
  rect(c,I,0,-5,5,4);rect(c,M,1,-5,3,3);rect(c,T,2,-3,2)
 }else if(k==='gun'){
  a=24;b=20;w=38;h=32;
  rect(c,I,-12,-5,24,5);rect(c,M,-11,-4,22,2);rect(c,H,-10,-4,20);
  for(let i=-10;i<=8;i+=4)rect(c,I,i,-3,2,2);
  oval(c,I,0,-9,10,9);oval(c,U,0,-10,9,7);rect(c,H,-5,-17,11);rect(c,M,-7,-16,14,3);
  rect(c,I,-7,-13,14,5);rect(c,T,-5,-12,12,2);rect(c,J,3,-12,3);
  c.translate(0,-10);c=piece();rect(c,I,0,-3,18,6);rect(c,M,6,-2,11,4);rect(c,H,7,-2,9);rect(c,amber[7],12,-2,3,4);rect(c,Y,13,-2,1,4);
  hinge(c,0,1,N,M,H,5);paste(g,aim)
 }else if(k==='hopper'){
  w=30;h=24;a=21;b=19;
  let leap=abs(e.vy||0)>10?3:0;
  for(let d of [-1,1]){
   stroke(c,I,d*4,-9,d*10,-6-leap,5);stroke(c,I,d*10,-6-leap,d*6,-2,4);
   stroke(c,M,d*10,-6-leap,d*6,-2,2);rect(c,I,d*7-2,-3,6,3);rect(c,H,d*7-1,-2,4);
   hinge(c,d*9,-7-leap,N,amber[8],Y,3)
  }
  oval(c,I,0,-12,8,7);oval(c,amber[7],0,-12,7,6);rect(c,amber[9],-4,-18,9);rect(c,I,-4,-14,11,6);
  rect(c,T,-2,-13,8,2);rect(c,Y,3,-13,3);rect(c,H,-1,-9,6);rect(c,I,1,-7,5);
 }else if(k==='mine'){
  w=24;h=22;a=20;b=20;
  for(let i=0;i<8;i++){let x=r(9*cos(i*PI/4)),y=r(-10+9*sin(i*PI/4));stroke(c,I,0,-10,x,y,3);rect(c,H,x,y)}
  fan(c,0,-10,t*.22,8,T);oval(c,R,0,-10,4);oval(c,T,0,-10,3);rect(c,sin(t*15)>0?J:W,-1,-11,3,3)
 }else{
  w=28;h=22;a=18;b=16;
  c.translate(0,-9);c=piece();
  poly(c,I,[-8,-6,-2,-4,5,-4,11,0,5,4,-2,4,-8,6]);rect(c,M,-7,-3,12,6);rect(c,H,-7,-3,12,2);rect(c,T,3,-3,3,6);rect(c,Y,6,-1,2,2);rect(c,Y,-12,-2,5,4);rect(c,J,-10,-1,3,2);paste(g,aim)
 }
 const sx=(e.w||a)/a,sy=(e.h||b)/b;
 frameEnd(ctx,e.x,e.y,w,h,r(w*sx),r(h*sy),e.flash,true)
}
const glyph={
 S:['11111','10000','10000','11111','00001','00001','11111'],
 L:['10000','10000','10000','10000','10000','10000','11111'],
 F:['11111','10000','10000','11110','10000','10000','10000'],
 M:['10001','11011','10101','10101','10001','10001','10001'],
 B:['11110','10001','10001','11110','10001','10001','11110'],
 '+':['00000','00100','00100','11111','00100','00100','00000'],
 R:['11110','10001','10001','11110','10100','10010','10001']};
function pickup(c,d,t){
 const [a,m,h]=drops[d.kind]||drops.R;
 begin(c,d.x,d.y);const u=r(1.8*sin(9*t));
 for(const s of [-1,1]){
  c.save();c.scale(s,1);
  poly(c,I,[5,-4,15,-5-u,13,0-u,10,1,10,3,6,4]);
  stroke(c,h,7,-3,13,-4-u,1);stroke(c,m,7,-2,12,-3-u);stroke(c,a,7,0,11,-1-u);rect(c,W,8,-2,2);
  c.restore()
 }
 oval(c,I,0,0,9,8);oval(c,m,0,0,8,7);oval(c,a,0,1,7,6);oval(c,I,0,0,6,5);
 rect(c,h,-4,-7,9);rect(c,W,-3,-7,3);rect(c,h,-7,-4,2);rect(c,h,6,-4,2);
 (glyph[d.kind]||glyph.R).forEach((row,y)=>{for(let x=0;x<5;x++)if(row[x]==='1'){rect(c,m,x-2,y-3,2);rect(c,y<4?W:h,x-2,y-3)}});
 if(sin(t*8)>.4){rect(c,h,5,-8,1,5);rect(c,h,3,-6,5);rect(c,W,5,-6)}
 c.restore();
}
// Surface coatings by machine family. Early deployments carry muted steel armour.
const shells=[
 ['#632135','#b6382e','#ec6132','#ffac5c'],
 ['#24355c','#305d89','#669cbe','#d0eceb'],
 ['#185064','#197885','#3fc9b6','#c3ffcb'],
 ['#534035','#946d49','#d49a51','#ffda95'],
 ['#342958','#624196','#9a76d2','#e4c8f8'],
 ['#5e2840','#a93954','#e86770','#ffb197'],
 ['#4d3d26','#947539','#e7b84c','#ffe889'],
 ['#44305c','#7a4383','#cc6494','#ffc387'],
 ['#173853','#1d688c','#3aafc5','#b7fff5'],
 ['#22314e','#345580','#668bb7','#cbf6fc'],
 ['#463a57','#706380','#aaa0ba','#ebe4f9'],
 ['#532039','#9b2938','#e44932','#ffb85c']
];
const scout=shells.map(s=>s.map((a,i)=>{
 const b=[N,U,M,H][i],blend=i<2?.56:.32;
 return '#'+[1,3,5].map(k=>r(parseInt(a.slice(k,k+2),16)*(1-blend)+parseInt(b.slice(k,k+2),16)*blend).toString(16).padStart(2,'0')).join('')
}));
function boss(ctx,b,t){
 let c=frameStart(),k=(b.kind|0)%12,elite=b.elite,rage=b.phase===2;
 const [dark,mid,base,hi]=(elite?shells:scout)[k]||shells[0],glow=rage?'#ff2259':T,hot=rage?'#ff9448':Y;
 const flip=cos(b.aim)>0?-1:1; c.scale(flip,1);
 const aim=lookAngle(b.aim,flip),clock=t*(rage?1.4:1),u=sin(clock*3.2),v=cos(clock*3.2),f=r(1.5*u),j=r(v),nz=r(2*sin(clock*5));
 const q=(col,x,y,w=1,h=1)=>rect(c,col,x,y,w,h);
 const l=(col,x,y,X,Y,w=1)=>stroke(c,col,x,y,X,Y,w);
 const p=(col,...points)=>poly(c,col,points);
 const o=(col,x,y,w,h=w)=>oval(c,col,x,y,w,h);
 const bilateral=(fn)=>{for(let s of [-1,1]){c.save();c.scale(s,1);fn(s);c.restore()}};
 function shell(x,y,w,h,d=3,c0=dark,c1=mid,c2=base,c3=hi){
  x=r(x);y=r(y);d=min(d,(min(w,h)-1)>>1);let a=x+w,b=y+h;
  p(I,x+d,y,a-d,y,a,y+d,a,b-d,a-d,b,x+d,b,x,b-d,x,y+d);
  p(c0,x+d,y+1,a-d,y+1,a-1,y+d,a-1,b-d,a-d,b-1,x+d,b-1,x+1,b-d,x+1,y+d);
  p(c1,x+d,y+1,a-d,y+1,a-1,y+d,a-1,b-d-2,a-d-3,b-3,x+d,b-3,x+1,b-d-2,x+1,y+d);
  p(c2,x+d,y+1,a-d,y+1,a-2,y+d,a-3,y+d+1,x+3,y+d+2,x+1,y+d);
  q(c3,x+d,y+1,w-d*2);q(c2,x+1,y+d,1,h-2*d);if(d>=2)l(c3,x+d,y+1,x+1,y+d);
  if(w>13&&h>8)for(let X of [x+3,a-5]){q(c0,X,y+d+2,2,2);q(c3,X,y+d+2)}
 }
 function steel(x,y,w,h,d=3){shell(x,y,w,h,d,N,U,M,H)}
 function vent(x,y,n=3,h=4){
  for(let i=0;i<n;i++){q(I,x+i*3,y,2,h);q(base,x+i*3+2,y+1,1,h-1);q(rage?glow:dark,x+i*3,y+h-2,2)}
 }
 function stripes(x,y,n=3,col=hot){for(let i=0;i<n;i++){l(I,x+i*4,y+3,x+2+i*4,y,2);l(col,x+i*4,y+3,x+2+i*4,y)}}
 function pin(x,y,n=4){hinge(c,r(x),r(y),N,M,H,n)}
 function ram(x,y,X,Y,w=5){
  x=r(x);y=r(y);X=r(X);Y=r(Y);
  l(I,x,y,X,Y,w+2);l(U,x,y,X,Y,w);l(H,x-1,y-1,X-1,Y-1,2);l(W,x-1,y-1,X-1,Y-1);
  l(I,x,y,r(.48*x+.52*X),r(.48*y+.52*Y),w+3);l(mid,x,y,r(.48*x+.52*X),r(.48*y+.52*Y),w+1);l(base,x-1,y-1,r(.48*x+.52*X)-1,r(.48*y+.52*Y)-1,2)
 }
 function engine(x,y,n=5){
  steel(x-5,y-4,11,8,2);q(I,x-4,y+2,9,2);q(glow,x-3,y+2,7,2);
  p('#ff6426',x-3,y+4,x+4,y+4,x+1,y+5+n+f,x-1,y+5+n+f);
  q(J,x-2,y+4,5,2);q(W,x-1,y+4,3,n+f)
 }
 function gun(x,y,angle,len=18,width=7){
  c.save();c.translate(x,y);c=piece();const h=width>>1;
  q(I,0,-h,len+1,width);q(U,0,-h+1,len-1,width-2);q(H,0,-h+1,len-1);q(M,0,-h+2,len-2);q(N,0,1,len-2);
  q(I,len-5,-h-1,6,width+2);q(dark,len-4,-h,4,width);q(base,len-4,-h,4,2);q(hot,len-2,-h+1,1,width-2);
  q(I,5,-h-1,3,width+1);q(M,6,-h,1,width);q(H,6,-h,1,2);
  c=g;paste(c,angle);c.restore();pin(x,y,h+2)
 }
 function claw(x,y,ang){
  c.save();c.translate(x,y);c=piece();
  let z=3+r(2*sin(clock*4));
  p(I,-7,-3,0,-9,8,-7,12,-3,11,5,7,12,6,3,3,0,1,6,-2,9,-6,13,-3,4,-8,2);
  p(mid,-6,-3,0,-8,8,-6,11,-2,10,5,8,9,7,2,3,-2,-3,1,-7,1);
  p(base,-6,-3,0,-8,7,-6,9,-4,0,-5,-3,-1);
  l(hi,-5,-4,0,-7);l(hi,0,-7,5,-6);l(dark,4,-3,8,-1,2);
  p(hi,11,2,10,6,7,11,8,5);
  p(I,-5,0,2,2,2-z,9,-6-z,13,-3-z,6);
  p(base,-4,0,1,2,1-z,8,-4-z,11,-1-z,5);l(hi,-1-z,7,-4-z,11);
  pin(-1,-1,4);c=g;paste(c,ang);c.restore()
 }
 function barb(x,y,len=8,s=1){
  p(I,x-5,y,x+4,y,x+6,y-len*s,x,y-len*.52*s);
  p(base,x-3,y,x+3,y,x+5,y-(len-2)*s,x,y-len*.4*s);
  l(hi,x-2,y,x+4,y-(len-2)*s)
 }
 function eye(x,y,w=8){q(I,x,y,w,5);q(R,x+1,y+1,w-2,3);q(glow,x+1,y+1,w-2,2);q(J,x+2,y+1,3)}
 function crest(x,y,w,h){
  shell(x-w,y,w*2+1,h,4);
  q(I,x-w+4,y+4,w*2-7,3);
  for(let i=0;i<w-4;i++)q(i%3===0?J:glow,x-w+5+i*2,y+5)
 }
 function tail(points,rad,spikes=false){
  for(let i=points.length-1;i>0;i--){
   let [x,y]=points[i],[ax,ay]=points[i-1];x=r(x);y=r(y);
   const a=max(3,r(rad-i*.55));
   l(I,x,y,ax,ay,a+2);l(U,x,y,ax,ay,a-1);l(H,x,y-1,ax,ay-1);
   if(spikes)barb(x,y-a+1,5);
   o(I,x,y,a);o(dark,x,y,a-1);o(mid,x,y-1,a-2);o(base,x,y-a+2,max(1,a-3),1);
   q(hi,x-1,y-a+1,3);q(I,x-a+2,y,max(1,a-2),2);q(glow,x-a+2,y,max(1,a-3));
  }
 }
 function core(rad=10){
  const r0=rad;
  o(I,0,0,rad+2);o(U,0,0,rad+1);
  for(let n=0;n<8;n++){
   const an=n*PI/4+clock*(rage?1:.34),x=r(cos(an)*rad),y=r(sin(an)*rad);
   q(I,x-1,y-1,3,3);q(n%2?H:hot,x-1,y-1,2,2)
  }
  o(I,0,0,rad-1);o('#72102b',0,0,rad-2);o(glow,0,0,rad-3);
  const inner=max(2,rad-5+r(sin(clock*6.6)));
  o('#ff772b',0,0,inner);o(J,0,0,max(1,inner-1));o(W,-1,-1,max(1,inner-3));
  q(W,-3,-rad+4,2);q(J,-5,-rad+5,2);
  if(rage){q('#ff7863',-r0-6,0,6);q('#ff7863',r0+1,0,6);q(W,-r0-3,0,3);q(W,r0+1,0,3)}
 }
 switch(k){
  case 0:{ // harbour crab
   bilateral(s=>{
    for(let i=0;i<2;i++){
     let x=15+i*10,y=17+r(3*sin(clock*4+i*PI+s*1.5)),X=x+5+s*f,Y=32-(i?3:1);
     ram(5+i*4,6,x,y-6,4);ram(x,y-6,X,Y-3,5);pin(x,y-6,5);
     p(I,X-4,Y-7,X+3,Y-8,X+7,Y+3,X-3,Y+2);p(base,X-3,Y-6,X+2,Y-7,X+5,Y+1,X-1,Y);
    }
    ram(15,-5,30,-6+f,7);ram(30,-6+f,34,6+s*f,6);
    pin(30,-6+f,6);claw(36,7+s*f,.06*s*v-.25);
    if(elite){gun(18,-15,-1.12+u*.15,17);shell(10,-22,15,14);vent(14,-18,3,5)}
    else{barb(21,-13,11);barb(14,-16,11)}
   });
   steel(-19,0,39,19,5);crest(0,-23,12,12);
   shell(-25,-16,51,29,9);
   bilateral(()=>{vent(14,-7,3,7);q(I,14,3,6,3);q(hot,15,4,4);stripes(8,9,2)});
   if(elite){barb(-4,-22,11);barb(3,-22,9)}
   core(11);break
  }
  case 1:{ // tandem rotor strike craft
   bilateral(s=>{
    p(I,0,2,26,-15,44,-10,44,2,25,8,5,10);p(mid,4,3,26,-13,42,-9,42,0,25,6,5,8);l(hi,14,-3,26,-13,2);
    q(I,26,-24,6,12);q(M,27,-24,3,12);
    steel(23,-25,12,5,2);let n=5+r(13*abs(sin(clock*29+s)));q(I,29-n,-25,n*2+1,3);q(H,29-n,-25,n*2+1);q(W,29-n,-25,3);
    shell(19,-17,21,23,5);fan(c,29,-6,t,8,hot);q(hi,25,3,8);
    engine(29,7,5);engine(36,5,4);if(elite){steel(15,6,11,11);for(let i=0;i<2;i++)o(glow,18+4*i,11,1)}
   });
   p(I,-12,-8,-5,-27,8,-30,13,-9);p(base,-10,-8,-4,-25,6,-28,10,-7);q(hi,-3,-26,7);q(I,-4,-22,10,2);
   steel(-12,-16,25,34,8);shell(-18,-12,37,26,8);crest(0,-17,11,10);
   gun(0,17,aim,17);core(10);break
  }
  case 2:{ // volt eel
   let pts=[[0,3],[12,11],[23,14+f],[32,12+f],[38,6+nz],[40,-3+nz],[36,-12+f],[28,-19],[17,-21-f],[7,-26-f]];
   p(I,9,-26,-3,-36,-1,-29,-8,-24,5,-22);p(base,7,-26,-1,-34,0,-28,-5,-25,5,-24);
   tail(pts,10,true);
   p(I,-22,-5,-42,-18,-37,-8,-46,-9,-35,-1,-44,6,-26,5);
   p(mid,-22,-5,-40,-15,-34,-6,-41,-7,-31,0,-38,4,-26,3);
   for(let i=0;i<3;i++)barb(-17+i*10,-9,11+(i===1?5:0));
   p(I,-12,-6,-38,-6,-42,3,-35,15,-14,18,-2,9);
   p(dark,-12,-4,-36,-3,-40,3,-32,13,-14,16,-4,8);
   shell(-37,-10,38,15,5);eye(-30,-6,12);
   for(let i=0;i<4;i++){let x=-35+5*i;p(W,x,4,x+3,4,x+2,9);p(H,x,13+f,x+4,13+f,x+2,9+f)}
   steel(-37,13+f,27,7);shell(-17,-12,31,27,8);
   if(elite){ram(-14,-8,-23,-23,4);pin(-23,-23,4);gun(-23,-23,PI+.2,15,5)}
   core(10);break
  }
  case 3:{ // tracked siege platform
   steel(-42,10,84,23,8);
   for(let i=0;i<6;i++)fan(c,-32+13*i,22,t*.3,6,mid);
   for(let x=-35+r((clock*26)%6);x<34;x+=6){q(I,x,29,3,4);q(M,x,29,2)}
   shell(-42,3,84,14,4);stripes(-35,11,5);stripes(16,11,5);
   steel(-27,-14,63,24,4);
   shell(14,-21,19,28,5);vent(18,-14,4,10);
   q(I,24,-31,6,12);q(M,25,-31,3,12);q(H,25,-30,1,9);q(T,24,-32,5,2);
   if(elite){gun(6,-22,PI+.12,29,7);shell(-6,-29,22,15);vent(-1,-24,4,5)}
   const a=PI+max(-.04,min(.5,Math.atan2(-sin(aim),-cos(aim))));
   gun(-15,-9,a,30,11);shell(-22,-17,38,25,6);crest(-3,-20,12,9);core(10);break
  }
  case 4:{ // ray
   let y=-24+f*2;
   bilateral(s=>{
    p(I,2,-10,22,-12,46,y,44,y+15,31,8,18,18,3,21);
    p(dark,3,-8,22,-10,44,y+2,42,y+15,30,7,17,16,4,20);
    p(mid,4,-5,23,-9,43,y+3,33,-1,14,11);
    p(base,8,-5,22,-10,44,y+2,42,y+7,20,-3);l(hi,22,-10,43,y+3);
    for(let i=0;i<3;i++){
     let x=22+i*5; l(I,x,-3-i,x-5,9-i*3,3);l(glow,x,-3-i,x-5,9-i*3)
    }
    if(elite)gun(29,2,-.5,14,5);
    p(I,13,-7,19,-24,14,-33,8,-15);p(base,13,-9,17,-24,14,-30,10,-14);
    ram(6,10,10,22+f,4);engine(10,23+f,3);
   });
   shell(-15,-16,31,36,9);eye(-6,-14,13);core(10);break
  }
  case 5:{ // deep octopod
   for(let s of [-1,1])for(let i=0;i<3;i++){
    let pts=[];
    for(let z=0;z<6;z++)pts.push([s*(6+i*5+z*(2+i*1.25)+sin(clock*3+i+z*.9)*4),6+z*(5.2-i*2)+sin(clock*2+s+i+z)*3]);
    tail(pts,6);
    if(i===2&&elite)claw(35*s,5+f,.6*s)
   }
   p(I,-22,-5,-22,-20,-12,-29,0,-35,12,-29,22,-20,22,-5,14,12,-14,12);
   p(dark,-20,-5,-20,-19,-11,-28,0,-33,11,-28,20,-19,20,-5,12,10,-12,10);
   p(mid,-19,-15,-12,-26,0,-32,12,-26,19,-15,9,-21,-9,-21);
   l(hi,-18,-19,-8,-28);l(base,-6,-27,0,-30,2);
   shell(-17,-22,35,20,6);vent(-10,-17,7,5);shell(-21,-10,43,21,7);eye(-19,-6,9);eye(11,-6,9);
   core(10);break
  }
  case 6:{ // bore submersible
   for(const s of [-1,1]){
    p(I,23,3*s,40,25*s,26,22*s,9,12*s);p(mid,21,4*s,36,23*s,26,20*s,11,11*s);
    l(hi,16,10*s,31,21*s);q(hot,25,17*s,5)
   }
   q(I,28,-5,15,10);q(U,29,-3,13,6);
   q(I,39,-11,5,23);q(H,39,-10,2,20);q(M,40,-11,3,22);
   let rot=r(14*abs(sin(clock*15)));q(I,43,-rot,4,rot*2+1);q(base,44,-rot,2,rot*2+1);
   for(let i=0;i<4;i++){
    let x=-46+i*7,h=5+i*3,z=r(2*sin(t*32+i*1.3));
    p(I,x,-h+4,x+11,-h-2,x+11,h+2,x,h-4);
    p(M,x+1,-h+5,x+10,-h,x+10,h,x+1,h-5);
    l(H,x+2,-h+5,x+10,-h+1,2);l(W,x+3,z,x+8,z-3,2);
    l(U,x+3,h-4,x+10,h-1)
   }
   steel(-20,-18,51,36,11);shell(-17,-17,41,34,9);vent(14,-7,3,12);
   if(elite){gun(10,-20,PI+.2,22,7);crest(13,-25,9,12)}
   stripes(-9,11,4);core(10);break
  }
  case 7:{ // scorpion
   let pts=[[13,2],[26,1],[35,-7],[38,-17],[32,-25],[21,-29],[12,-28],[3,-25+f]];
   tail(pts,8);
   p(I,6,-30+f,-8,-31+f,-18,-17+f,-8,-20+f,2,-18+f);
   p(mid,5,-29+f,-7,-30+f,-15,-19+f,-7,-22+f,1,-20+f);
   l(hi,1,-29+f,-7,-29+f);q(glow,-8,-25+f,6,3);
   for(let i=0;i<4;i++){
    let x=-24+i*14,h=15+r(2*sin(clock*4+i*PI/2)),X=x+(i<2?-5:7);
    ram(x*.6,6,x,h,4);ram(x,h,X,29+f*(i%2),4);pin(x,h);
    p(I,X-3,27,X+1,25,X+6,34,X-4,34);q(base,X-2,30,4,3)
   }
   steel(-15,-8,40,24);shell(-23,-13,47,28,8);vent(14,-7,3,11);
   ram(-14,0,-29,2,5);claw(-33,1+f,PI/2+.25);eye(-22,-6,10);
   if(elite)gun(9,11,PI-.35,21,6);core(10);break
  }
  case 8:{ // jellyfish
   for(let i=0;i<8;i++){
    let x=(i-3.5)*7,y=5;
    for(let z=0;z<5;z++){
     let X=(i-3.5)*(7+z*.3)+sin(clock*3+z+i)*5,Y=7+z*(6+i%2);
     l(I,x,y,X,Y,4);l(z===4?hot:mid,x,y,X,Y,2);q(z%2===0?hi:glow,X-1,Y-1,3,2);
     x=X;y=Y
    }
   }
   o(I,0,-7,34,23);o(dark,0,-7,32,22);o(mid,0,-11,30,18);
   for(let i=-2;i<=2;i++){
    let a=i*8;
    p(I,a-2,-27+Math.abs(i)*2,a+3,-24+Math.abs(i)*2,i*13+6,-11,i*13+5,-6,i*13-5,-4,i*13-4,-13);
    p(base,a-1,-26+Math.abs(i)*2,a+2,-24+Math.abs(i)*2,i*13+4,-12,i*13+3,-9,i*13-3,-6,i*13-2,-12);
    l(hi,a-1,-24+Math.abs(i)*2,i*13-2,-12);
    if(elite)barb(a,-23+Math.abs(i)*2,10)
   }
   shell(-39,-8,79,16,7);bilateral(()=>{vent(15,-3,6,6);q(hot,34,-2,3,5);if(elite)engine(25,10,4)});
   crest(0,-22,11,11);core(11);break
  }
  case 9:{ // jaw ram
   p(I,23,-4,44,-24+f,40,-4,47,17+f,28,10,19,5);
   p(base,25,-4,42,-20+f,38,-4,44,14+f,28,8,21,5);
   p(mid,24,-1,39,-14+f,36,-3,41,11+f,28,6);
   p(I,-16,-11,4,-34,12,-29,9,-10);p(base,-13,-12,4,-32,10,-28,7,-10);l(hi,-9,-16,4,-31);
   q(I,0,-21,8,2);q(hi,2,-25,6,2);
   if(elite)barb(18,-8,16);
   p(I,-42,-7,-13,-17,9,-15,35,-7,32,8,7,20,-12,17,-37,18,-31,10,-42,3);
   p(dark,-40,-6,-13,-15,9,-13,33,-6,30,7,7,18,-12,15,-34,16,-29,10,-40,2);
   shell(-18,-15,42,30,10);p(mid,-42,-6,-14,-14,-11,5,-33,3,-43,0);
   l(hi,-40,-6,-13,-14,2);l(base,-40,-4,-13,-11,2);eye(-32,-6,12);
   p(I,-39,1,-15,4,-20,15,-40,14+f);
   for(let i=0;i<5;i++){
    let x=-39+i*4;p(W,x,2+i*.5,x+3,2+i*.5,x+2,8+i*.5);
    p(H,x,13+f,x+4,13+f,x+1,8+f)
   }
   p(I,-42,11+f,-23,13+f,-10,7,-17,20,-36,19+f);
   p(base,-40,13+f,-23,15+f,-13,10,-18,18,-35,17+f);
   vent(14,-7,3,9);p(I,4,12,18,8,23,30,8,22);p(mid,7,13,17,10,21,27,10,21);l(hi,7,14,19,25);
   core(10);break
  }
  case 10:{ // orbital fortress
   bilateral(s=>{
    ram(4,0,32,0,6);pin(31,0,6);
    for(let h of [-1,1]){
     let t0=h>0?4:-26;
     steel(26,t0,21,23,3);q('#1d2a5d',28,t0+3,17,17);
     for(let i=0;i<5;i++){q('#4267af',28+i*4,t0+3,1,17);q('#568899',28,t0+3+i*4,17)}
     q(hi,28,t0+2,17);q(hot,30,t0+1,4)
    }
    shell(18,-13,11,26,4);q(I,20,-7,7,14);q(glow,22,-6,3,12);q(J,23,-5,1,10);
    if(elite){gun(16,-18,-PI/2+s*.3,14,5);gun(16,18,PI/2+s*.3,14,5)}
   });
   steel(-16,-24,33,48,8);shell(-20,-18,41,36,8);
   crest(0,-25,11,11);engine(0,26,3);gun(-9,3,aim,28,9);core(11);break
  }
  default:{ // eclipse leviathan
   o(I,0,-5,31,30);o(base,0,-5,30,29);o(I,0,-5,28,27);o(dark,0,-5,26,25);o(I,0,-5,24,23);
   for(let i=0;i<12;i++){
    let a=clock*.7+TAU*i/12,x=r(cos(a)*28),y=r(sin(a)*28)-5;
    o(I,x,y,3);o(i%2?hot:glow,x,y,2);q(J,x-1,y-1,2,2)
   }
   bilateral(s=>{
    let y=-27+f;
    p(I,12,-12,29,-15,46,y,40,-7,47,-6,41,8,31,22,36,32,15,18);
    p(dark,14,-10,30,-13,44,y+3,37,-5,45,-4,39,8,29,21,33,29,17,17);
    p(mid,14,-10,30,-13,44,y+3,34,0,20,6);
    p(base,14,-10,30,-13,44,y+3,41,y+9,31,-9);l(hi,30,-13,43,y+4);
    for(let i=0;i<3;i++){l(I,35+i*3,-5+i,27+i*2,6+i*3,3);l(i%2?hot:glow,35+i*3,-5+i,27+i*2,6+i*3)}
    if(elite){barb(18,-13,20);barb(24,-12,13);gun(31,10,1.24+s*v*.25,16);pin(31,10,6)}
    engine(19,19,5)
   });
   shell(-22,-19,45,37,11);crest(0,-26,10,13);
   p(I,-16,10,15,10,10,29,0,35,-12,27);
   for(let i=0;i<7;i++){
    let x=-10+i*3;q(i%2?base:hot,x,17,2,13-abs(i-3)*2);
    if(elite)p(W,x,12,x+3,12,x+1,18+(i%2)*4)
   }
   bilateral(()=>{l(I,10,-8,18,-12,5);l(hot,10,-8,18,-12,2);l(J,11,-9,15,-11);pin(18,3,4)});
   core(12);break
  }
 }
 frameEnd(ctx,b.x,b.y,96,76,r(b.w||96),r(b.h||76),b.flash)
}
window.Art=Object.freeze({hero,enemy,boss,pickup});
})();
