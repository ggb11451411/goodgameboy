/* Mesh batching for the railway bed, catenary, guardrails and signal lights. */
(function(){
'use strict'
const T=THREE, sky=0xd9eef4, ink=0x243857;
class Shapes{
 constructor(){this.p=[];this.c=[];this.i=[]}
 quad(c,a,b,d,e){
  const k=this.p.length/3,col=new T.Color(c);
  this.p.push(...a,...b,...d,...e);
  for(let i=0;i<4;i++)this.c.push(col.r,col.g,col.b);
  this.i.push(k,k+1,k+2,k,k+2,k+3)
 }
 box(x,y,z,w,h,l,c){
  const r=x+w/2,t=y+h/2,f=z+l/2,b=y-h/2,a=x-w/2,k=z-l/2;
  this.quad(c,[a,b,f],[r,b,f],[r,t,f],[a,t,f]);
  this.quad(c,[r,b,f],[r,b,k],[r,t,k],[r,t,f]);
  this.quad(c,[a,b,k],[a,b,f],[a,t,f],[a,t,k]);
  this.quad(c,[a,t,f],[r,t,f],[r,t,k],[a,t,k]);
  if(b>2.4)this.quad(c,[a,b,k],[r,b,k],[r,b,f],[a,b,f]);
 }
 build(basic=false){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);g.computeVertexNormals();
  const m=new T.Mesh(g,new (basic?T.MeshBasicMaterial:T.MeshLambertMaterial)({vertexColors:true,side:T.DoubleSide}));m.frustumCulled=false;return m;
 }
}
function paint(w,h,draw){
 const a=document.createElement('canvas');a.width=w;a.height=h;
 draw(a.getContext('2d'),w,h);
 const tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
const plane=(tex,w,h,lit=false,alpha=false)=>{
 const mat=new (lit?T.MeshLambertMaterial:T.MeshBasicMaterial)({map:tex,transparent:alpha,depthWrite:!alpha,side:T.DoubleSide});
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),mat);mesh.frustumCulled=false;return mesh
}
function ballast(){
 return paint(512,1024,(g,w,h)=>{
  g.fillStyle='#677582';g.fillRect(0,0,w,h);
  let seed=500;
  function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
  for(let i=0;i<24000;i++){
   const x=rnd()*w,y=rnd()*h,a=3+9*rnd(),b=a*rnd();
   g.fillStyle=['#515f71','#566579','#82909a','#93a0a8','#a8afb0','#697585','#667485'][i%7];
   g.beginPath();g.moveTo(x,y);g.lineTo(x+a,y-b);g.lineTo(x+1.4*a,y+b*.5);g.lineTo(x+b,y+a);g.fill();
  }
  for(let i=0;i<6;i++){
   const y=i*h/6+43;
   g.fillStyle='#2e374aaa';g.fillRect(36,y+9,441,66);
   g.fillStyle=['#ad8b75','#b4957e','#aa876c'][i%3];g.fillRect(42,y,442,60);
   g.fillStyle='#e1b998';g.fillRect(42,y,442,5);
   for(let j=0;j<21;j++){
    g.fillStyle=j%3?'#4b303022':'#ffddaa30';g.fillRect(43+rnd()*325,y+6+rnd()*52,rnd()*112,1+rnd()*3)
   }
   for(const x of [124,388]){
    g.fillStyle='#473832';g.fillRect(x-40,y,76,60);
    g.fillStyle='#667584';g.fillRect(x-37,y+1,71,52);
    g.fillStyle='#30364b';for(let u of [-30,24])g.fillRect(x+u,y+17,10,18)
   }
  }
  for(const x of [124,388]){g.fillStyle='#1b253d88';g.fillRect(x-27,0,40,h)}
  for(const x of [1,492]){g.fillStyle='#37405160';g.fillRect(x,0,19,h)}
 })
}
function makeRail(scene){
 const panels=[],signalBoards=[],p=new Shapes(),length=5.4,tex=ballast(),material=new T.MeshLambertMaterial({map:tex}),section=new T.Group();
 for(let l=-1;l<2;l++){
  let x=l*2.72;
  const tile=new T.Mesh(new T.PlaneGeometry(2.723,length+.004),material);
  tile.rotation.x=-Math.PI/2;tile.position.set(x,-.12,-length/2);
  section.add(tile);
  for(const sign of [-1,1]){
   const s=x+sign*.70;
   p.box(s,-.071,-length/2,.084,.105,length,0x6c7280);
   p.box(s,-.017,-length/2,.129,.039,length,0xb8c3cf);
   p.box(s+.039,.005,-length/2,.032,.006,length,0xf9faf0);
  }
 }
 for(const k of [-1,1]){
  p.box(k*4.28,-.19,-length/2,.45,.39,length,0xbbc7ce);
  p.box(k*4.13,.01,-length/2,.093,.015,length,0xffb119);
  p.box(k*4.41,.08,-length/2,.19,.18,length,0x7593a8);
  for(let j=0;j<3;j++){
   const z=-j*1.8-.89;
   p.box(k*4.41,.53,z,.085,1.02,.09,0xcbdad5);
   p.box(k*4.41,.8,z,.105,.16,.11,0xff7845)
  }
  for(let y of [.38,.67,1.04])p.box(k*4.41,y,-length/2,.097,y===1.04?.091:.042,length,y===1.04?0xfffaf0:0x89a9b7);
  for(let x of [4.54,4.72]){
   p.box(k*x,6.5+(x-4.5)*2,-length*.5,.021,.021,length,ink)
  }
 }
 section.add(p.build());
 for(let i=0;i<29;i++){const piece=section.clone();scene.add(piece);panels.push(piece)}
 const post=new Shapes(),glow=new Shapes(),hanger=new T.Group();
 for(let k of [-1,1]){
  let x=k*4.56;
  post.box(x,3.65,0,.176,7.3,.176,0x8298a7);
  post.box(x,1.12,0,.27,2.24,.27,0x35536b);
  for(let j=0;j<5;j++)post.box(x,.42+.38*j,0,.287,.165,.29,0xffb725);
  post.box(x,6.59,0,1.33,.106,.108,0x51677f);
  post.box(x,6.95,0,1.29,.106,.108,0x51677f);
  post.box(x,5.42,0,.237,.104,.26,0xfff9db);
  post.box(x,4.95,0,.234,.086,.259,0xfff9db);
  post.box(x,4.36,0,.27,.83,.15,0x43516a);
  glow.box(x,4.57,.09,.166,.174,.087,0x0dffbc);
  glow.box(x,4.18,.09,.16,.174,.087,0x271f2c);
  for(const u of [4.15,4.82])post.box(u*k,6.76,0,.084,.55,.079,0xcfdcd9)
 }
 hanger.add(post.build(),glow.build(true));
 const flag=paint(128,320,g=>{
  g.fillStyle='#ec3d28';g.fillRect(0,0,128,320);
  g.fillStyle='#fff4db';g.fillRect(0,12,128,5);
  g.beginPath();g.arc(64,75,39,0,Math.PI*2);g.fill();
  g.fillStyle='#ed492c';g.beginPath();g.arc(81,61,25,0,Math.PI*2);g.fill();
  g.fillStyle='#fff9db';g.font='900 61px sans-serif';g.textAlign='center';g.fillText('海',64,186);g.fillText('風',64,252);
  g.fillRect(0,289,128,5);g.fillRect(0,300,128,5)
 });
 const banner=plane(flag,.86,2.16);banner.position.set(-5.14,3.18,0);banner.rotation.y=.46; hanger.add(banner);
 for(let j=0;j<8;j++){const h=hanger.clone();scene.add(h);signalBoards.push(h)}
 return d=>{
  for(let i=0;i<panels.length;i++)panels[i].position.z=(d+.8)%length+(1-i)*length;
  for(let i=0;i<signalBoards.length;i++)signalBoards[i].position.z=(d+6)%21.6-i*21.6-8.9
 }
}
function gate(){
 const m=new T.Group(),p=new Shapes();
 for(let k of [-1,1]){
  p.box(k*4.17,2.65,-.5,.194,5.3,.32,0x354c66);
  p.box(k*1.24,2.36,-.5,.165,4.72,.32,0x354c66);
  for(let j=0;j<9;j++)p.box(k*1.24,j*.49+.2,-.5,.18,.215,.36,0xffda36);
  const sign=paint(512,224,g=>{
   g.fillStyle='#fffadd';g.fillRect(0,0,512,224);g.fillStyle=k<0?'#0c88af':'#e95821';g.fillRect(9,9,494,206);
   g.save();if(k<0){g.translate(512,0);g.scale(-1,1)}
   g.fillStyle='white';g.beginPath();g.moveTo(108,82);g.lineTo(279,82);g.lineTo(279,23);g.lineTo(418,112);g.lineTo(279,203);g.lineTo(279,146);g.lineTo(108,146);g.fill();g.restore()
  });const board=plane(sign,2.76,1.28);board.position.set(k*2.72,4.47,-.2);m.add(board)
 }
 p.box(0,5.23,-.44,8.68,.27,.5,0x9cb6ba);p.box(0,2,-.47,2.46,4,.5,0x29354e);
 const stop=plane(paint(256,384,g=>{
  g.fillStyle='#15253e';g.fillRect(0,0,256,384);g.fillStyle='#ff5031';
  for(let k=0;k<2;k++)for(let i=0;i<5;i++){
   g.setTransform(1,0,-.45,1,i*71-1,337*k);g.fillRect(0,0,33,47)
  }
  g.resetTransform();g.lineCap='round';g.lineWidth=36;g.strokeStyle='#ff502e';g.beginPath();g.moveTo(62,124);g.lineTo(194,260);g.moveTo(194,124);g.lineTo(62,260);g.stroke()
 }),2.46,3.97);stop.position.y=2;m.add(stop,p.build());return m
}
// The pack reads as two red engines even when it occupies only a few pixels.
// Bake the highlights into one batch so both renderers keep the same night colours.
function jetpack(){
 const m=new T.Group(),p=new Shapes(),steel=0x819aba,navy=0x172a4c;
 const hot=0xff411c,amber=0xff980f,ice=0x73faff,white=0xfffbe9;
 p.box(0,.115,-.076,.72,.69,.34,navy);
 p.box(0,.16,.1,.43,.58,.17,amber);
 p.box(0,.165,.19,.35,.474,.05,0x183765);
 for(const s of [-1,1]){
  const x=s*.347;
  for(const y of [.032,.198]){
   p.quad(white,[0,y+.081,.22],[s*.129,y,.22],[s*.129,y+.087,.22],[0,y+.169,.22]);
  }
  // Two-tone swept stabilizers behind the tanks.
  p.quad(0xd12622,[x,.37,0],[s*.684,-.042,0],[s*.724,-.25,0],[x,-.155,0]);
  p.quad(amber,[x,.34,.014],[s*.664,-.02,.014],[s*.696,-.154,.014],[x,.019,.014]);
  const loop=(y,r)=>Array.from({length:8},(_,i)=>{
   const a=(i-.5)*Math.PI*.25;
   return [x+r*Math.sin(a),y,r*Math.cos(a)]
  });
  let prev=loop(.701,0);
  for(const [y,r,c] of [
   [.638,.132,amber],[.527,.205,hot],[.411,.218,hot],
   [.309,.219,white],[-.066,.218,hot],[-.139,.196,0xc52928],
   [-.182,.22,navy],[-.252,.19,steel],[-.307,.151,navy],
   [-.376,.193,steel],[-.433,.2,navy],[-.48,.172,ice],
   [-.619,.128,0x26dfff],[-.838,0,0x188dfb]
  ]){
   const edge=loop(y,r);
   for(let i=0;i<8;i++){
    const j=(i+1)%8;
    const tint=new T.Color(c).multiplyScalar([1,.6,.36,.43,.5,.7,.86,1.24][i]);
    p.quad(tint,prev[i],prev[j],edge[j],edge[i]);
   }
   prev=edge;
  }
  p.box(x,.09,.207,.094,.19,.012,navy);p.box(x,.102,.216,.05,.1,.012,ice);
  p.quad(0xffffff,[x-.109,-.464,.179],[x+.109,-.464,.179],[x,-.728,.087],[x,-.728,.087]);
 }
 const glow=plane(paint(128,128,g=>{
  const light=g.createRadialGradient(64,64,4,64,64,64);
  light.addColorStop(0,'#fffbccee');light.addColorStop(.46,'#ffeb88c0');light.addColorStop(.7,'#ff893a68');light.addColorStop(1,'#ff680000');
  g.fillStyle=light;g.fillRect(0,0,128,128);
 }),2.56,2.56,false,true);
 glow.position.z=-.25;
 m.add(p.build(true),glow);
 return m
}
function token(kind){
 if(kind==='boost')return jetpack();
 const gold=kind==='coin',m=new T.Group(),size=gold?.36:.55;
 const col={coin:'#ffae00',shield:'#12c2fa',double:'#a451ed',magnet:'#fa2858'}[kind];
 const decal=paint(128,128,g=>{
  const disc=(r,c)=>{g.beginPath();g.arc(64,64,r,0,Math.PI*2);g.fillStyle=c;g.fill()};
  disc(63,gold?'#ffe455':'#fff7e5');disc(55,gold?'#d57600':col);
  if(gold){
   const grad=g.createLinearGradient(0,12,0,102);grad.addColorStop(0,'#ffef4b');grad.addColorStop(1,'#ff9d00');disc(49,grad);
   for(let j of [0,1]){g.fillStyle=j?'#fffad0':'#ea7605';g.beginPath();for(let i=0;i<10;i++){const r=i%2?21:42,an=Math.PI*i/5;g.lineTo(64+r*Math.sin(an),65-r*Math.cos(an)-j*5)}g.fill()}
  }else{
   g.fillStyle='#fff';g.strokeStyle='#fff';g.lineWidth=13;
   if(kind==='magnet'){g.beginPath();g.moveTo(39,38);g.lineTo(39,69);g.arc(64,69,25,Math.PI,0,true);g.lineTo(89,38);g.stroke();g.fillStyle='#253c69';g.fillRect(32,45,14,6);g.fillRect(82,45,14,6)}
   if(kind==='shield'){g.beginPath();g.moveTo(64,27);g.lineTo(95,39);g.quadraticCurveTo(95,83,64,101);g.quadraticCurveTo(33,83,33,39);g.fill();g.fillStyle='#178dd4';g.beginPath();g.moveTo(64,42);g.lineTo(64,86);g.lineTo(81,48);g.fill()}
   if(kind==='double'){g.font='900 54px Arial';g.textAlign='center';g.fillText('×2',64,83)}
  }
 });
 const ring=new T.Mesh(new T.CylinderGeometry(size,size,.13,18,1,true),new T.MeshBasicMaterial({color:gold?0xe99000:col,side:T.DoubleSide}));ring.rotation.x=Math.PI/2;m.add(ring);
 const front=plane(decal,size*2.05,size*2.05);front.material.alphaTest=.5;front.position.z=.068;
 const back=front.clone();back.position.z=-.068;back.rotation.y=Math.PI;m.add(front,back);
 if(!gold){
  const r=new T.Mesh(new T.TorusGeometry(.685,.036,4,24),new T.MeshBasicMaterial({color:col}));m.add(r)
 }
 return m
}
function shadow(){
 const mesh=plane(paint(128,128,g=>{
  const grad=g.createRadialGradient(64,64,0,64,64,64);
  grad.addColorStop(0,'rgba(18,21,40,.74)');grad.addColorStop(.57,'rgba(13,19,42,.48)');grad.addColorStop(1,'rgba(18,21,40,0)');g.fillStyle=grad;g.fillRect(0,0,128,128)
 }),1,1,false,true);mesh.rotation.x=-Math.PI/2;return mesh
}
// After the first junction the line crosses a station platform. On the
// moonlit stretch a succession of steel portals frames the open water.
function districts(scene){
 const groups=[];
 for(const night of [false,true]){
  const b=new Shapes(),e=new Shapes(),base=new T.Group();

  for(const side of [-1,1]){
   const x=side*4.94;
   if(night){
    b.box(x,4.32,0,.5,9.36,.61,0xb33d42);
    b.box(x,1.1,0,.65,2.5,.76,0x614a7b);
    b.box(side*4.8,7.5,0,1.08,.64,.76,0xf84d53);
    b.box(side*4.63,4.28,.34,.097,6,.055,0x682e55);
    e.box(side*4.64,4.3,.39,.089,5.8,.057,0x74edff);
    e.box(side*4.94,2.27,.41,.56,.074,.06,0xffb749);
    b.box(side*4.36,2.44,5,.11,.11,10.03,0xb74861);
    e.box(side*4.32,1.05,5,.07,.075,10.03,0x72f7fc);
    const a=side*4.89,c=side*2.58;
    b.quad(0xc23949,[a,5.6,.33],[a,6.2,.33],[c,8.41,.33],[c,7.81,.33]);
    e.quad(0xfa8d52,[a,5.88,.34],[a,5.98,.34],[c,8.19,.34],[c,8.09,.34]);
    e.box(side*1.37,-.036,4.88,.05,.055,9.76,0x45d4f5)
   }else{
    const s=5.75*side;
    b.box(side*6.46,.33,5,3.5,.52,10.04,0xaaa3ab);
    b.box(side*4.86,.6,5,.28,.04,10,0xffcd46);
    b.box(side*5.13,.61,5,.076,.04,10,0xffffff);
    b.box(s,2.64,0,.26,5.58,.22,0x145871);
    b.box(s,1.51,0,.35,1.94,.32,0xd65c32);
    b.box(side*5.69,5.7,5,4.92,.34,10.04,0x27878d);
    b.box(side*3.2,5.66,5,.12,.36,10,0xe46823);
    b.box(side*5.7,5.27,0,4.75,.26,.38,0x334766);
    e.box(side*3.68,5.458,4.9,.22,.08,8.5,0xfffadb);
    for(let j=0;j<2;j++){
     const h=1.5,z=3.7+j*1.9;
     b.box(6.8*side,h-.48,z,1,.2,1.68,0x2382a3);
     b.box(7.16*side,h,z,.13,.9,1.68,0x386187);
     b.box(6.88*side,h-.63,z,.3,.53,.15,0x24334d)
    }
    const u=side*5.14;
    b.box(u,4.84,-.2,.047,1.2,.054,0x4d3e59);
    e.box(u,4.03,-.2,.45,.69,.42,0xff6243);
    e.box(u,4.03,.02,.46,.103,.08,0xffeca6);
    b.box(u,3.65,-.2,.34,.083,.34,0x262240);
   }
  }
  if(night){
   b.box(0,8.48,0,10.45,.59,.57,0xc24a58);
   b.box(0,8.99,0,11.08,.42,.85,0x604763);
   e.box(0,8.45,.32,8.2,.1,.034,0x30f2ff);
   for(const k of [-1,1])e.box(k*1.1,8.2,.39,1.98,.12,.06,0xffb323)
  }
  // Allow the flight camera to pass below the upper chord without clipping.
  if(night)for(const batch of [b,e])for(let j=1;j<batch.p.length;j+=3){
   const h=batch.p[j];batch.p[j]+=3.45*Math.max(0,Math.min(1,(h-5.1)/2.7))
  }
  base.add(b.build(),e.build(true));
  const group=new T.Group();
  for(let k=0;k<8;k++){const unit=base.clone();unit.position.z=-10*k;group.add(unit)}
  group.visible=false;scene.add(group);groups.push(group)
 }
 let entry=-1,lastZone=0,segments=[];
 return function(d,turnD,zone){
  if(d<5){segments=[];entry=-1;lastZone=0}
  if(lastZone!==zone&&turnD>0){entry=turnD;lastZone=zone;segments=zone?[entry+84,entry+262]:[]}
  groups.forEach((g,k)=>{
   g.visible=false;if(zone!==k+1)return;
   for(const begin of segments)if(d>=begin-125&&d<=begin+82){g.visible=true;g.position.z=d-begin;break}
  })
 }
}
window.railModels={makeRail,token,gate,shadow,districts}
})();
