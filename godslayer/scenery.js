'use strict';
const atlasArt=new Image();
atlasArt.onload=()=>{if(typeof land!=='undefined'&&land&&loaded)bakeFloor()};
atlasArt.src='atlas.webp';
const depthColors=['#443933','#155457','#a4310d','#25422c','#302f63','#71502e'];
// Rasterise immutable floors once. Collision, route finding and the inset all use land.cells.
function bakeFloor(){
 const c=land.surface=document.createElement('canvas');
 c.width=land.width;c.height=land.height;
 const ctx=c.getContext('2d'),s=tile,t=s/2,cc=colors[Z],dark=depthColors[Z];
 ctx.fillStyle='#0b0c11';ctx.fillRect(0,0,c.width,c.height);
 const clip=new Path2D(),border=new Path2D(),edges=[];
 for(const q of land.tiles){
  let {x,y}=q;clip.rect(x-t,y-t,s,s);
  for(let k=0;k<4;k++){
   let dx=[1,0,-1,0][k],dy=[0,1,0,-1][k];
   if(navigable(x+s*dx,y+s*dy))continue;
   let x1=x+t*(dx+dy),y1=y+t*(dy-dx),x2=x+t*(dx-dy),y2=y+t*(dy+dx);
   border.moveTo(x1,y1);border.lineTo(x2,y2);edges.push({x1,y1,x2,y2,k,dx,dy})
  }
 }
 if(atlasArt.naturalWidth){
  const w=atlasArt.naturalWidth/2,h=atlasArt.naturalHeight/3;
  ctx.globalAlpha=.77;ctx.drawImage(atlasArt,Z%2*w+2,Math.floor(Z/2)*h+2,w-4,h-4,0,0,c.width,c.height);ctx.globalAlpha=1
 }
 ctx.fillStyle=dark+'50';ctx.fillRect(0,0,c.width,c.height);
 ctx.fillStyle='#05061157';ctx.fillRect(0,0,c.width,c.height);
 ctx.save();ctx.shadowColor=Z===2?'#ed5019':'#040208';ctx.shadowBlur=45;ctx.shadowOffsetY=18;
 ctx.fillStyle='#070609';ctx.fill(clip);ctx.restore();
 const line=(x,y,a,b,col,r)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=col;ctx.lineWidth=r;ctx.stroke()};
 for(const p of edges){
  if(p.k!==1)continue;
  let x=p.x2,y=p.y2,f=ctx.createLinearGradient(0,y,0,y+55);
  f.addColorStop(0,'#48403c');f.addColorStop(.38,'#171619');f.addColorStop(1,'#06060a12');
  ctx.fillStyle=f;ctx.fillRect(x,y,s,55);
  for(let j=0;j<=4;j++){line(x+j*23,y,x+j*23,y+49,'#0009',3);line(x+j*23+3,y,x+j*23+3,y+38,'#a8906730',2)}
  line(x,y+9,x+s,y+9,'#141014',6);line(x,y+7,x+s,y+7,'#9d9077',1);
  if(Z!==1&&Z!==3)line(x,y+19,x+s,y+19,cc+'70',1)
 }
 ctx.save();ctx.clip(clip);
 const art=images[2+Z],tw=art.naturalWidth,th=art.naturalHeight;
 // Keep the native flagstones and weathering. Alternating mirrored edges avoid visible texture seams.
 const chunk=document.createElement('canvas');chunk.width=1160;chunk.height=612;
 const z=chunk.getContext('2d');
 for(let k=0;k<4;k++){
  z.save();z.translate(k%2?1160:0,k>=2?612:0);z.scale(k%2?-1:1,k>=2?-1:1);
  z.drawImage(art,tw*.18,th*.22,tw*.64,th*.6,0,0,580,306);z.restore()
 }
 ctx.fillStyle=ctx.createPattern(chunk,'repeat');ctx.fillRect(0,0,c.width,c.height);
 ctx.fillStyle='#09081040';ctx.fill(clip);
 ctx.strokeStyle='#0004';ctx.lineWidth=30;ctx.stroke(border);
 for(const b of land.tiles){
  const {x,y}=b;
  ctx.save();ctx.translate(x,y);
  if(b.span){
   if(navigable(x,y-s)&&navigable(x,y+s))ctx.rotate(pi/2);
   ctx.fillStyle=Z===1?'#332419bd':'#120e0d89';ctx.fillRect(-t,-t,s,s);
   for(let j=-t;j<t;j+=11.5){line(j,-t,j,t,'#0009',3);line(j+2,-t,j+2,t,'#cba77960',1.8)}
   for(let sign of [-1,1]){
    line(-t,sign*32,t,sign*32,'#0c0909',7);line(-t,sign*32,t,sign*32,'#b99258',2);
    for(let j=-34;j<t;j+=23){ctx.fillStyle='#bd9867';ctx.fillRect(j,sign*32-2,4,4)}
   }
  }
  if(land.anchors.includes(b)){
   for(let r of [56,61,78]){ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.strokeStyle=cc+'68';ctx.lineWidth=r===61?3:1;ctx.stroke()}
   for(let j=0;j<24;j++){ctx.rotate(pi/12);line(0,61,0,j%3===0?83:70,cc+'81',1.3)}
   ctx.rotate(pi/4);ctx.strokeStyle=cc+'55';ctx.strokeRect(-39,-39,78,78);
  }
  ctx.restore()
 }
 ctx.restore();
 land.lights=[];
 for(let p of edges){
  let {x1:x,y1:y,x2:a,y2:b,dx,dy}=p;
  line(x,y,a,b,'#0c0908',10);line(x,y,a,b,'#56483b',7);line(x-dx*3,y-dy*3,a-dx*3,b-dy*3,'#d2ae7a',1.5);
  line(x-dx*9,y-dy*9,a-dx*9,b-dy*9,'#98815d90',1.5);
  for(let j=0;j<4;j++){
   let X=x+(a-x)*j/4,Y=y+(b-y)*j/4;
   line(X+dx*3,Y+dy*3,X-dx*9,Y-dy*9,'#0d0909',2)
  }
  if(Math.abs((x*3+y*7)/s)%4<.93){
   let X=(x+a)/2,Y=(y+b)/2;
   land.lights.push({x:X,y:Y});
   ctx.fillStyle='#121016';ctx.fillRect(X-7,Y-13,14,17);ctx.fillStyle='#80664a';ctx.fillRect(X-9,Y-14,18,4);
   let f=ctx.createRadialGradient(X,Y,3,X,Y,88);f.addColorStop(0,cc+'59');f.addColorStop(1,cc+'00');ctx.fillStyle=f;ctx.fillRect(X-89,Y-89,178,178)
  }
 }
}
function drawGround(W,H){
 if(!land){g.drawImage(images[Z+2],0,0,1080,608);return}
 const a=-ox/scale,b=-oy/scale,w=W/scale,h=H/scale;
 g.drawImage(land.surface,0,0);
 const color=colors[Z];
 for(const p of land.lights){
  if(p.x<a-45||p.x>a+w+45||p.y<b-30||p.y>b+h+30)continue;
  let v=sin(6*clock+p.x*p.y);
  glow(p.x,p.y-19,30+4*v,color);gem(p.x,p.y-19,4,8+v*3,color);gem(p.x,p.y-18,2,5,'#fff7d3')
 }
 const mark=missionTarget();
 if(mark){
  const r=R.task===6?98:R.task===7?85:52,c='#ffe298';
  glow(mark.x,mark.y,r*1.26,'#f89921');oval(mark.x,mark.y,r,c,2);
  oval(mark.x,mark.y,r*.88,c+'9e',1.2);
  if(!mark.hp){
   const x=mark.x,y=mark.y-24+sin(clock*4)*6;
   gem(x,y,13,22,'#9d542e');gem(x,y,11,19,c);gem(x,y,6,13,'#ef9427');gem(x,y,2,9,'white');
   ink(L(R.task===6?'驻守|HOLD':R.task===7?'清场|CLEAR':R.task===8?mission.count?'送达|DELIVER':'拾取|TAKE':'闪入|DASH'),x,y-32,20,c);
   if(R.task===6){g.beginPath();g.arc(x,mark.y,r-3,-pi/2,tau*mission.step/2.6-pi/2);g.strokeStyle='#fff8cc';g.lineWidth=9;g.stroke()}
  }
 }
}
function viewPort(){
 let w=innerWidth,h=innerHeight;
 if(land){
  let top=portrait?Math.max(78,.115*h):0, vh=portrait?h*.69-top:h;
  scale=portrait?Math.max(w/684,Math.min(w/546,vh/610)):Math.min(w/1040,h/575);
  ox=clamp(w/2-P.x*scale,Math.min(0,w-land.width*scale),0);
  oy=top+clamp(vh*.55-P.y*scale,Math.min(0,vh-land.height*scale),0);
  if(land.width*scale<w)ox=(w-land.width*scale)/2;
  if(land.height*scale<vh)oy=top+(vh-land.height*scale)/2;
  return [top,vh]
 }
 scale=portrait?Math.min(w/694,h*.6/608):Math.min(w/1080,h/608);
 if(portrait&&boss)DuelArt.camera(w,h);
 else if(portrait)ox=clamp(w/2-P.x*scale,w-1080*scale,0);
 else ox=(w-1080*scale)/2;
 oy=(h*(portrait?.74:1)-608*scale)/2;
 return [0,h]
}
function radar(W,H,top,height){
 if(!land)return;
 let w=portrait?Math.min(W*.35,152):Math.min(W*.146,189),f=w/land.width,h=f*land.height;
 let x=portrait?(W-w)/2:W-w-Math.max(W*.04,20)-54,y=portrait?top+height-h-6:9;
 g.save();g.translate(x,y);
 g.fillStyle='#08090cbd';g.fillRect(0,0,w,h);g.strokeStyle='#d8b27989';g.lineWidth=1;g.strokeRect(0,0,w,h);
 for(const b of land.tiles){g.fillStyle=b.span?'#938263':'#7a756b';g.fillRect((b.x-tile/2)*f,(b.y-tile/2)*f,tile*f+.5,tile*f+.5)}
 if(mission?.sign&&!mission.sign.found)gem(mission.sign.x*f,mission.sign.y*f,3,4,'#ffb698');
 if(altar)gem(altar.x*f,altar.y*f,3,4,'#a6ffe9');
 for(const e of foes)oval(e.x*f,e.y*f,e.heavy||e.tag?3:2,e.tag?'#ffffa1':'#ff644d');
 let q=missionTarget();if(q)gem(q.x*f,q.y*f,4,5,'#ffdd5b');
 oval(P.x*f,P.y*f,4.5,'#12202e');oval(P.x*f,P.y*f,3,'#ddffff');g.restore()
}
function guideEdges(W,H,top,height){
 let q=wardAim()||missionTarget()||nearest(P);
 if(!q)return;
 let a=q.x*scale+ox,b=q.y*scale+oy;
 if(a>5&&a<W-5&&b>top+5&&b<top+height-5)return;
 let x=clamp(a,22,W-22),y=clamp(b,top+(portrait?24:75),top+height-(portrait?73:48));
 g.save();g.translate(x,y);g.rotate(Math.atan2(b-y,a-x));oval(0,0,13,'#050404bd');
 const col=wardAim()||missionTarget()?'#ffda78':'#ff8260';beam(-4,-7,5,0,col,3);beam(5,0,-4,7,col,3);g.restore()
}
