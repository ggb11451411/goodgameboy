'use strict';
// Pose sheets share the existing keeper palette. Load only the chapter
// needed for this duel. If a sheet is missing the original atlas still plays.
const DuelArt=(()=>{
 const sheets=[],frames=[
  [[0,301,620,945,1254],0,310, [137,145,143,109]],
  [[0,304,562,951,1254],315,614,[136,148,118,111]],
  [[0,320,620,951,1254],618,923,[127,135,125,124]],
  [[0,307,607,950,1254],928,1254,[137,161,136,121]],
  [[0,311,620,952,1254],0,310,[135,139,136,126]],
  [[0,310,620,953,1254],315,624,[141,143,135,114]],
  [[0,304,620,957,1254],626,932,[137,118,118,118]],
  [[0,307,611,935,1254],939,1254,[136,145,138,102]],
  [[0,306,615,939,1254],0,310,[141,145,145,98]],
  [[0,314,614,942,1254],334,596,[121,133,133,104]],
  [[0,300,590,945,1254],614,933,[145,151,132,109]],
  [[0,298,600,943,1254],942,1254,[139,159,130,115]]
 ];
 const tint=['#ff9758','#ff4167','#ff7045','#37cce4','#ff642e','#ff5824','#e385d0','#c5e27a','#8cbbff','#ffe3b2','#ff632e','#ff9844','#fa494c'];
 // Keep the attacker's hands and the player in the same phone viewport.
 // Ease only when zooming back in. Never wait for a pan to show a leap.
 let lens=null;
 function camera(w,h){
  const a=Math.min(P.x,boss.x),b=Math.max(P.x,boss.x);
  const room=clamp(b-a+210,694,1080),focus=(P.x*3+boss.x*2)/5;
  if(lens?.actor!==boss)lens={actor:boss,x:focus,width:room,last:elapsed};
  const dt=Math.max(0,elapsed-lens.last);lens.last=elapsed;
  lens.width=Math.max(room,lens.width-dt*160);
  scale=Math.min(w/lens.width,h*.6/608);
  const half=w/scale/2;
  lens.x+=clamp(focus-lens.x,-dt*610,dt*610);
  lens.x=clamp(lens.x,b+101-half,a-101+half);
  ox=clamp(w*.5-lens.x*scale,Math.min(0,w-1080*scale),0)
 }
 function load(id){
  if(id===1)return;
  const n=Math.floor((id?id-1:0)/4);
  if(sheets[n])return;
  let pic=new Image();sheets[n]={pic};
  pic.onload=()=>{sheets[n].ready=true};
  pic.onerror=()=>{sheets[n]=null};
  pic.src='motion'+n+'.webp'
 }
 function pose(e,idx,h,lift){
  const d=e.move,id=e.ref,j=id?id-1:0,frame=sheets[Math.floor(j/4)];
  if(e.hp<=0){sprite(idx,0,-lift,h,e.look);return}
  const age=d?.t??-10,lim=d?.span||0;
  let wind=d&&age<0?clamp(1+age/d.wind,0,1):0;
  let strike=age>=0&&age<lim?1:0,weight=strike*Math.max(0,1-age/.36)**2;
  let n=e.broken>0?3:!d?0:age<0?(wind>.24?1:0):age<lim?2:3;
  if(id===3&&d?.key==='sound')n=age<-.54?0:age<-.26?1:age<.1?2:3;
  if(id===10&&d&&['stalk','blackmane'].includes(d.key))n=age<0?0:age<.23?1:age<.5?2:3;
  if(id===0&&n===2&&age>.15)n=3;
  if(d&&!d.resting){
   // Multi-beat moves return to anticipation between distinct releases.
   const second={clapper:.68,needle:.69,weigh:.39,keel:.6,fluke:.47,bellows:.75,rend:.51,behead:.72,sentence:.55}[d.key];
   if(second&&age>0&&age<second&&age>second*.39&&(d.key!=='sentence'||e.phase))n=1;
   if(d.key==='reprisal'&&!d.angry&&age>=0)n=3;
   if(d.key==='listen'&&age>=0)n=d.tension>30?2:1;
   if(d.key==='rut'&&age>=0)n=age<.43?1:2;
   if(d.key==='hind'&&age>=0)n=3;
   if(d.key==='fluke'&&age>=0)n=age<.34?3:1;
   if(d.key==='vent'&&age>0)n=2;
   if(d.key==='pinion'&&age>0)n=Math.floor(age*5)%2?1:2;
   if(d.key==='spool'&&age>0)n=Math.floor(age*7)%2?1:2
  }
  if(d?.crashed||d?.brokenCore)n=3;
  let lean=e.walk?.04*sin(e.step):-wind*.053+weight*.085;
  if(strike){
   // Follow-through, recoil and balance are distinct from the wind-up.
   if(id===3)lean+=.12*cos(age*6);
   else if(id===5)lean+=.035*sin(age*19);
   else if(id===6||id===9)lift+=6*sin(age*8);
   else if(id===8||id===11)lift+=8*sin(pi*age/lim);
   else if(id===2&&d.key==='weigh')lean-=.16*Math.sin(age*pi/lim);
   else if(id===7||id===10)lean+=.055*sin(age*15);
   else lean-=.08*sin(pi*age/lim)
  }
  const pitch=d?.lift||0,contact=weight*9,look=e.look;
  const swing=look*contact;
  if(!d&&!e.broken||!frame?.ready||id===1){
   if(id===1&&d){
    const pose=age<0?(wind<.34?0:1):age<lim?2:0;
    if(sprites[keeperFrame(id,pose)])idx=keeperFrame(id,pose)
   }
   sprite(idx,swing,-lift-pitch,h,look,lean*look);
  }else{
   const [cuts,y1,y2,heights]=frames[j],w=cuts[n+1]-cuts[n],height=y2-y1;
   const hh=heights[n],ww=hh*w/height;
   g.save();g.translate(swing,-lift-pitch);g.scale(look,1);g.rotate(lean);
   const offset=(id===2&&n===2||id===4&&n===2||id===12&&n===2)?-.34:-.5;
   g.drawImage(frame.pic,cuts[n],y1,w,height,ww*offset,-hh,ww,hh);g.restore()
  }
  if(d&&e.ref===1&&!d.resting){
   const pulling=d.key==='hem'||d.key==='suture';
   const handX=look*(age<0?34:59),handY=-lift-(age<0?94:83);
   const q=d.p;
   if(pulling){
    // Silk runs from her raised wrist, then peels off in opposite directions.
    for(let j of [-1,1]){
     let x=q.x-e.x+j*(age<0?62:96),y=q.y-e.y;
     g.beginPath();g.moveTo(handX,handY);
     g.quadraticCurveTo((handX+x)/2,handY-42*j+sin(12*age)*14,x,y);
     g.strokeStyle='#ff4f6b99';g.lineWidth=1.9;g.stroke()
    }
   }
  }
  if(d&&age<0){
   const c=tint[id],r=13+wind*11;
   let x=look*(id===4||id===12?-31:id===0?-35:id===3?0:31);
   let y=-[116,78,120,96,129,68,89,85,114,105,63,119,134][id]-pitch;
   glow(x,y,r*1.4,c);
   if(wind>.53){
    for(let i=0;i<4;i++){
     let a=i*pi/2+age*2;
     beam(x+cos(a)*r*.51,y+sin(a)*r*.51,x+cos(a)*r,y+sin(a)*r,'#fff6cf',1.6)
    }
   }
  }
 }
 function outline(h){
  g.beginPath();
  if(h.kind==='wire'){
   const a=dir(h,h.q);
   g.arc(h.x,h.y,h.r,a+pi/2,a+pi*1.5);g.arc(h.q.x,h.q.y,h.r,a-pi/2,a+pi/2);g.closePath()
  }else if(h.kind==='box')g.rect(h.x-h.w,h.y-h.r,h.w*2,h.r*2);
  else if(h.kind==='all')g.rect(84,86,912,453);
  else if(h.kind==='wave'){
   g.rect(h.x-h.w,86,h.w*2,h.y-h.r-86);g.rect(h.x-h.w,h.y+h.r,h.w*2,539-h.r-h.y)
  }else{
   g.arc(h.x,h.y,h.r,h.a-h.arc,h.a+h.arc);
   if(h.inner)g.arc(h.x,h.y,h.inner,h.a+h.arc,h.a-h.arc,true);
   else if(h.arc<pi)g.lineTo(h.x,h.y);
   g.closePath()
  }
 }
 function chain(p,q,color){
  const r=dist(p,q),a=dir(p,q);
  g.save();g.translate(p.x,p.y);g.rotate(a);
  beam(0,0,r,0,'#261e23',7);
  for(let i=0;i<r;i+=13)oval(i,0,9,color,2.4,i%2?3:6);
  g.restore()
 }
 function root(p,q,col){
  let r=dist(p,q);
  g.save();g.translate(p.x,p.y);g.rotate(dir(p,q));
  let y=0;
  for(let j=0;j<r;j+=23){
   let v=sin(j*7)*11;
   beam(j,y,j+24,v,'#271710',9);beam(j,y,j+24,v,col,3.5);
   beam(j+8,v,j+16,v+(j%2?19:-19),col,2);y=v
  }
  g.restore()
 }
 function feather(x,y,r,t){
  g.save();g.translate(x,y);g.rotate(t);
  for(let j=0;j<9;j++){
   const v=j/9;
   let l=(1-v)*r*.58;
   for(let s of [-1,1])beam(v*r,0,v*r+l*.54,s*l*.26,'#fff4d9',Math.max(1,r*.048))
  }
  beam(-r*.2,0,r,0,'#d29a51',2.4);g.restore()
 }
 function arrow(x,y,a,c,len=13){
  for(let i of [-1,1])beam(x,y,x+len*cos(a+pi+.62*i),y+len*sin(a+pi+.62*i),c,2.5)
 }
 function stripes(h,active){
  const skin=h.skin,time=elapsed,beat=active?1:.24+h.progress*.4;
  const bright=active?'#fff7c9':'#e5e5de';
  g.save();outline(h);g.clip();g.globalAlpha=beat*.73;
  if(skin==='feather'||skin==='roots'||skin==='sun'||skin==='cannon'||skin==='scale'||skin==='grate'){
   for(let j=0;j<34;j++){
    const x=100+(j*137+time*(skin==='cannon'?h.right?-410:410:0)+9999)%921;
    const y=74+(j*71+time*(skin==='feather'?182:skin==='sun'?90:0))%487;
    if(skin==='cannon')beam(x-65,y,x+65,y,bright,2);
    else if(skin==='feather')feather(x,y,43,-1.13);
    else if(skin==='sun')beam(x,y-57,x,y+42,'#ffba58',2);
    else if(skin==='grate')beam(x,y-160,x,y+160,'#ffb165',6);
    else if(skin==='scale')arrow(x,y,pi/2,'#f6e5d3');
    else root({x,y},{x:x+42,y:y-68},'#98b27f')
   }
  }else if(h.kind==='wire'){
   const {q}=h;
   if(skin==='rope')chain(h,q,bright);
   else if(skin==='thorn'||skin==='fracture'||skin==='shard')root(h,q,bright);
   else if(skin==='thread'||skin==='pin'||skin==='silk'){
    const a=dir(h,q),r=dist(h,q);
    g.save();g.translate(h.x,h.y);g.rotate(a);
    for(let i=-1;i<2;i++){
     let last=0;
     for(let j=1;j<=21;j++){
      let f=j/21,y=sin(f*pi)*sin(time*18+f*11)*i*h.r*.77;
      beam((j-1)*r/21,last,j*r/21,y,i?'#ff4163':'#fff5ce',2.8);last=y
     }
    }
    for(let j=5;j<r;j+=31)beam(j,-7,j+7,7,'#fff1d2',2);
    if(skin==='pin')gem(active?r:h.progress*r,0,24,6,bright);
    g.restore()
   }else{
    let a=dir(h,q),r=dist(h,q);
    beam(h.x,h.y,q.x,q.y,bright,skin==='hand'?8:2.5);
    for(let j=18;j<r;j+=47){
     const v=polar(h,a,j);
     if(skin==='star'||skin==='scope')gem(v.x,v.y,4,9,bright);
     else if(skin==='paw'||skin==='horn'||skin==='blade')arrow(v.x,v.y,a,bright);
     else if(skin==='feather'||skin==='wing')feather(v.x,v.y,38,a+.64);
     else if(skin==='molten'||skin==='jet')gem(v.x,v.y,10,22,'#fff9bc')
    }
   }
  }else if(skin==='spear'){
   const y=active?560:100+290*h.progress;
   for(let i of [-1,0,1]){
    let x=h.x+i*27;
    beam(x,60,x,y-25,'#ffbd8a',3);gem(x,y-22,8,29,'#fff8de');gem(x,y-24,3,20,'#ff5262');
    for(let j=y+31;j<535;j+=43)arrow(x,j,pi/2,'#ffab99',9)
   }
  }else if(skin==='surf'||skin==='splash'||skin==='wake'){
   for(let j=0;j<44;j++){
    const x=h.x+(j%7-3)*14+sin(j*6+time*9)*9,y=76+j*11;
    beam(x,y,x+23,y-18,'#b4fcff',3);gem(x,y,4,3,'#cfeaff')
   }
  }else if(h.kind==='sector'){
   const radius=h.inner+(h.r-h.inner)*h.progress;
   if(!active) {g.beginPath();g.arc(h.x,h.y,radius,h.a-h.arc,h.a+h.arc);g.strokeStyle=bright;g.lineWidth=2;g.stroke()}
   if(skin==='bronze'||skin==='silk'){
    for(let j=0;j<32;j++){
     let a=tau*j/32+time*.3;
     beam(h.x+cos(a)*(h.r-12),h.y+sin(a)*(h.r-12),h.x+cos(a)*h.r,h.y+sin(a)*h.r,'#ffdb98',3)
    }
   }else if(skin==='paw'||skin==='blade'||skin==='fang'||skin==='wing'){
    for(let j=0;j<3;j++){
     const r=h.r-24-j*18;
     g.beginPath();g.arc(h.x,h.y,r,h.a-h.arc,h.a-h.arc+h.arc*2*(active?1:h.progress));g.strokeStyle=bright;g.lineWidth=active?7:2;g.stroke()
    }
   }else if(skin==='jet'||skin==='fracture'||skin==='star'){
    for(let j=0;j<25;j++){
     let a=h.a-h.arc+h.arc*2*j/24;
     const v=polar(h,a,(j*71+time*235)%h.r);
     gem(v.x,v.y,5,13,bright)
    }
   }
  }
  g.restore()
 }
 function paint(h,c){
  let active=Duels.live(h);
  if(h.onlyLive&&!active)return;
  let color=h.amber?'#ffcb42':h.preview?'#e7ba91':c;
  outline(h);
  g.fillStyle=color+(active?(h.preview?'20':'66'):h.progress>.73?'45':'27');g.fill();
  g.lineWidth=active?4.6:2.6;
  if(h.preview||!active&&h.progress<.61)g.setLineDash([10,7]);
  g.strokeStyle=active?'#fff1c7':h.amber?'#ffde6c':color;g.stroke();g.setLineDash([]);
  if(h.ghost){
   const m=h.ghost;g.globalAlpha=active?.86:.47;
   sprite(m.kind?2:keeperFrame(12),m.x,m.y,m.kind?85:129,cos(m.a)<0?-1:1);g.globalAlpha=1
  }
  stripes(h,active)
 }
 function props(b){
  for(let q of b.props){
   const {x,y}=q;
   g.save();g.translate(x,y);
   if(b.ref===5){
    glow(0,0,99,'#68e2e5');oval(0,0,66,'#14546991');oval(0,0,66,'#7ef9ff',3);
    for(let i=-1;i<2;i++){
     let f=i*23;
     beam(f-5,-8,f,10,'#bcfdff',3);beam(f+5,-8,f,10,'#bcfdff',3)
    }
   }else if(b.ref===7){
    oval(0,0,50,'#2a1c19',0,21);
    root({x:-32,y:5},{x:27,y:-59},'#ad7749');root({x:32,y:4},{x:-16,y:-37},'#88634c');
    oval(0,0,59,'#afe8bd91',2,24)
   }else if(b.ref===11){
    oval(0,0,41,'#100c14cc',0,18);
    g.fillStyle='#191421';g.fillRect(-22,-85,44,88);
    g.strokeStyle='#c79455';g.lineWidth=3;g.strokeRect(-22,-85,44,88);
    gem(0,-80,24,22,'#b38144');gem(0,-80,18,16,'#433232');
    oval(0,-50,10,'#fcc374',3);beam(0,-39,0,-9,'#b38144',3)
   }else{
    g.rotate(x<540?-.2:.21);
    beam(0,2,0,-82,'#281a17',27);
    for(let i=-2;i<3;i++)beam(i*4,2,i*4,-92+i*i*2,i%2?'#553533':'#8d5d38',3.5);
    for(let m of [-68,-63,-59,-26,-21,-16])beam(-17,m,17,m,'#d6b685',3);
    beam(-39,-52,39,-52,'#563725',10);beam(-39,-55,39,-55,'#c68a4b',2)
   }
   g.restore()
  }
 }
 function floor(){
  if(!boss||boss.hp<=0)return;
  let d=boss.move;
  g.save();g.beginPath();g.rect(85,87,910,450);g.clip();
  if(d){
   for(let h of d.marks)paint(h,tint[boss.ref]);
   for(let h of d.safe){
    outline(h);g.fillStyle='#0c252be1';g.fill();g.lineWidth=3;g.strokeStyle='#84fbe3';g.stroke();
    if(h.skin==='feather')feather(h.x,h.y,132,-.65);
    if(h.skin==='wood'){
     let r=dist(h,h.q);g.save();g.translate(h.x,h.y);g.rotate(dir(h,h.q));
     for(let i=0;i<r;i+=34)beam(i,-h.r+4,i,h.r-4,'#75755188',28);
     g.restore()
    }
    if(h.skin==='mast'||h.skin==='shade'){
     let v=h.q?{x:(h.x+h.q.x)/2,y:(h.y+h.q.y)/2}:h;
     ink(L('掩护|COVER'),v.x,v.y+5,17,'#baffe9')
    }
   }
   if(d.key==='listen'&&!d.resting){
    for(let i=0;i<8;i++){
     const q=polar(d.o,i*pi/4,805);
     beam(d.o.x,d.o.y,q.x,q.y,'#f4dded6a',1.75)
    }
   }
   if(d.key==='deluge'&&d.t<0){
    const q=d.marks[0];if(q)for(let j=0;j<4;j++)arrow(540+j*64*(q.x<540?1:-1),q.y,q.x<540?0:pi,'#8afcff',21)
   }
   for(let h of d.decor)chain(h.o,h.q,'#f3c89b')
  }
  props(boss);
  g.restore()
 }
 function above(){
  if(!boss||boss.hp<=0)return;
  const d=boss.move;
  if(boss.shelter>0||boss.quenched>0){
   const left=Math.max(boss.shelter,boss.quenched);
   let y=P.y+34;
   beam(P.x-36,y,P.x+36,y,'#08191a',8);beam(P.x-36,y,P.x-36+72*left/2.9,y,'#90ffea',5);
   ink(L(boss.ref===5?'淬刃|TEMPER':'破冕|VEIL'),P.x,y+21,17,'#adfff6')
  }else if(boss.ref===5||d?.key==='listen'&&!d.resting){
   const gauge=boss.ref===5?boss.heat:satTension(d);
   const c=gauge>.64?'#ff4c39':boss.ref===5?'#ff9946':'#eb9adb';
   let x=P.x,y=P.y+26;
   g.fillStyle='#130d1c';g.fillRect(x-39,y-1,78,10);
   g.fillStyle=c;g.fillRect(x-37,y+1,74*gauge,6);
   ink(L(boss.ref===5?'炉温|HEAT':'丝颤|SILK'),x,y+26,17,c)
  }
  if(d?.hook){
   let {x,y}=d.hook;
   beam(x-12,y+14,x+14,y-24,'#231929',12);beam(x-12,y+14,x+14,y-24,'#f2cc95',6);
   beam(x-23,y-11,x-12,y+14,'#d3ae7e',5);beam(x-12,y+14,x+16,y+10,'#d3ae7e',5)
  }
  if(!d||d.resting)return;
  // At phone width the keeper can be off screen. Mirror the shield cue
  // above the player's feet, only for a parryable threat that can reach them.
  const incoming=d.marks.find(h=>h.amber&&h.age<0&&h.age>-.42&&Duels.insideMark(h,P));
  if(incoming){
   const x=P.x,y=P.y-103,r=11-incoming.age*53;
   glow(x,y,33,'#ffac42');gem(x,y,r,r,'#ffe39f');gem(x,y,r-4,r-4,'#543b1a');
   gem(x,y,6,10,'#fff8e2')
  }
 }
 function satTension(d){return Math.min(1,d.tension/46)}
 function title(x,y,u,w){
  let d=boss.move;
  const attacking=d&&!d.resting;
  let txt=attacking?L(d.name)+'  ·  '+L(d.hint):L(boss.name)+(boss.phase?'   II':'');
  if(d?.key==='reprisal'&&d.angry)txt=L('驳回  ·  弹反|Reprisal  ·  Parry');
  if(d?.crashed)txt=L('失衡  ·  反击|Stagger  ·  Strike');
  if(boss.broken>0)txt=L('破架  ·  反击|Broken  ·  Strike');
  const color=attacking?(d.t<0?'#ffe2b5':'#fff4dc'):'#ffe0ac';
  const size=Math.min(u*19,w/(Math.max(11,txt.length)*(en?.58:1)));
  g.save();
  g.fillStyle='#0c0b11be';g.fillRect(x-w*.51,y-33*u,w*1.02,31*u);
  ink(txt,x,y-11*u,Math.max(11,size),color);
  if(attacking){
   const r=d.t<0?1+d.t/d.wind:1-d.t/d.span;
   g.fillStyle=d.t<0?'#ffb359':'#f65b47';
   g.fillRect(x-r*w/2,y-6*u,r*w,2.6*u)
  }
  g.restore()
 }
 return {floor,pose,above,title,load,camera}
})();
