const ggbT = globalThis.GGB?.t ?? (text => text);
import {clamp,colors,maps} from './engine.js';
const canvas=document.getElementById('world'), c=canvas.getContext('2d',{alpha:false});
const bg=new Image();bg.src=new URL('./city.webp',import.meta.url).href;
const dark='#101029', pale='#fffcda';
let W,H,sc,cam=0,dy=0,t=0,fx=[],old=[],phase=-1,sky,skyKey='',isPortrait;
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const sin=Math.sin,cos=Math.cos;
const rand=n=>Math.abs(Math.sin(n*45.37+997)*899.51)%1;
const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
function line(x,y,X,Y,col,width=1){c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function poly(a,col,stroke='',sw=1.5){
 c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();
 if(col){c.fillStyle=col;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=sw;c.stroke()}
}
function disk(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
function text(v,x,y,size,col='white',edge=0,align='center'){
 c.textAlign=align;c.font='italic 900 '+size+'px Arial, "PingFang SC", "Microsoft Yahei", sans-serif';
 if(edge){c.strokeStyle=dark;c.lineWidth=edge;c.strokeText(v,x,y)}
 c.fillStyle=col;c.fillText(v,x,y);
}
export function fit(){
 const w=innerWidth,h=innerHeight,r=w/h;
 isPortrait=r<1;W=clamp(r*558,isPortrait?625:830,1480);H=W/r;
 sc=Math.min(w/W*Math.min(2,devicePixelRatio||1),2780/W,2260/H);
 canvas.width=Math.round(W*sc);canvas.height=Math.round(H*sc);skyKey='';
}
export function resetView(){old=[];fx=[];phase=-1;fit()}
function skyline(id){
 const targetH=isPortrait?Math.min(H,W*1.5):H;
 const k=[id,!!bg.naturalWidth,W,H].join('.');
 if(k!==skyKey){
   skyKey=k;sky=document.createElement('canvas');sky.width=Math.ceil(Math.max(targetH*2.5,W)*sc);sky.height=Math.ceil(targetH*sc);
   let ctx=sky.getContext('2d');
   if(bg.naturalWidth){
     if(id===1)ctx.filter='hue-rotate(-41deg) saturate(1.24) brightness(.78)';
     if(id===2)ctx.filter='hue-rotate(152deg) saturate(.8) brightness(1.02)';
     ctx.drawImage(bg,0,0,sky.width,sky.height);
   }else{
     let grad=ctx.createLinearGradient(0,0,0,sky.height);grad.addColorStop(0,'#6352c1');grad.addColorStop(.56,'#ff9f65');grad.addColorStop(1,'#4c3776');ctx.fillStyle=grad;ctx.fillRect(0,0,sky.width,sky.height)
   }
 }
 const wid=sky.width/sc,top=isPortrait?(H-targetH)*.64:0;
 if(top>0){const fg=c.createLinearGradient(0,0,0,top+4);fg.addColorStop(0,'#100e29');fg.addColorStop(1,['#6555bc','#41479c','#49897a'][id]);box(0,0,W,top+3,fg);box(0,top+targetH-1,W,H,'#17172d')}
 const offset=(cam+240)*.015;
 const sx=clamp(wid*.68-W*.81+offset,0,wid-W);
 c.drawImage(sky,-sx,top,wid,targetH);if(top>0){const grad=c.createLinearGradient(0,top-1,0,top+targetH*.22);grad.addColorStop(0,['#6555bc','#41479c','#49897a'][id]);grad.addColorStop(1,'#23215c00');box(0,top-1,W,targetH*.22+4,grad)}
 const wash=c.createLinearGradient(0,0,0,H);wash.addColorStop(0,'#17113366');wash.addColorStop(.3,'#17113300');wash.addColorStop(1,'#12112c33');c.fillStyle=wash;c.fillRect(0,0,W,H);
}
function city(id){
 let u=cam*.23;
 const hue=['#4f3866','#343062','#2f4675'][id];
 for(let j=Math.floor(u/175)-1;j<=(u+W)/175+1;j++){
   let x=j*175-u,y=456+Math.floor(rand(j)*95)-100+dy;
   let w=145+60*rand(j+1),tall=rand(j+30)>.52;
   if(tall){
     for(let off of [0,14])line(x+33+off,y,x+33+off,y-109,hue,3);
     for(let i=0;i<6;i++){line(x+33,y-18*i,x+47,y-18*i-18,hue,1);line(x+47,y-18*i,x+33,y-18*i-18,hue,1)}
     line(x+40,y-107,x+40,y-141,hue,3);box(x+26,y-109,28,4,hue);
     disk(x+40,y-142,3.5,'#ff4758');disk(x+40,y-142,1.7,pale);
     c.beginPath();c.strokeStyle=hue;c.lineWidth=1.2;c.moveTo(x+33,y-85);c.quadraticCurveTo(x-92,y+10,x-333,y-90);c.stroke();
   }else{
     box(x+24,y-37,63,37,hue);box(x+102,y-17,30,18,hue);line(x+80,y-37,x+80,y-75,hue,3);
   }
   box(x,y,w,H,hue);box(x+6,y+5,w*.36,H,'#24214a88');
   for(let a=0;a<6;a++)for(let b=0;b<5;b++)box(x+12+a*22,y+14+b*26,13,11,rand(a+b*10+j*3)>.7?'#ffb87597':'#29224399');
   box(x,y,w,3,'#ffb27b95');
 }
}
function roof(r,j,ledge=false){
 const x=r.x-cam,y=r.y,w=r.end-r.x;
 if(x>W+80||x+w<-50)return;
 const left=Math.max(0,Math.floor(-x/120)),right=Math.min(w/120,(W-x)/120+1);
 c.save();c.translate(x,y);c.beginPath();c.rect(0,-7,w,H);c.clip();
 if(!ledge){
  box(0,6,w,H,'#15132d');
  for(let k=left;k<right;k++){
   let z=k*120;box(z,25,115,200,'#1f1c3a');box(z+4,35,105,131,'#13132b');
   box(z+10,39,92,4,'#31294c');
   for(let n=0;n<3;n++)for(let f=0;f<3;f++){
     let col=rand(k*127+j*9+n*5+f)>.72?'#db746890':'#363059';
     box(z+10+n*32,52+f*39,26,32,col);box(z+10+n*32,58+f*39,26,3,'#17152e');
   }
   if(k%4===0){
    box(z+65,25,28,185,'#171732');box(z+66,25,5,184,'#655680');box(z+72,25,8,184,'#372c53');
    for(let s=0;s<4;s++)box(z+61,33+s*49,32,9,'#2c294a');
   }
  }
  for(let edge of [0,w-22]){box(edge,6,22,205,dark);for(let k=0;k<5;k++)poly([edge+1,26+k*18,edge+20,16+k*18,edge+20,24+k*18,edge+1,34+k*18],'#ef6548')}
 }
 box(0,0,w,26,dark);box(0,2,w,7,'#61506b');box(0,12,w,7,'#2b274a');
 box(0,-3,w,4,ledge?'#88ffff':'#fff1bd');box(0,0,w,2,ledge?'#05adc6':'#ff9255');
 for(let k=left;k<right;k++){
   box(k*120+6,13,64,3,ledge?'#43e3fb':'#947ca1');
   box(k*120+74,13,25,3,'#574e7b');box(k*120,2,3,8,'#24213c');
 }
 if(ledge)for(let k=0;k<w;k+=35)poly([k,23,k+17,23,k+9,29,k-8,29],'#193a59');
 c.restore();
}
function chev(x,y,sz,col,up=false){
 c.save();c.translate(x,y);if(up)c.rotate(-Math.PI*.5);c.scale(sz,sz);
 poly([-8,-12,0,-12,10,0,0,12,-8,12,1,0],col);c.restore()
}
function obstacle(o){
 let x=o.x-cam,y=o.y,w=o.w,h=o.h;
 if(x>W+75||x+w<-35)return;
 c.save();c.translate(x,y);
 if(o.kind==='boost'||o.kind==='spring'){
   let spring=o.kind==='spring',col=spring?'#c388ff':'#4fffe8';
   box(0,-h,w,h+5,dark);box(1,-h,w-2,5,col);box(8,1,w-16,4,col);
   for(let j=0;j<4;j++)chev(w*(j+.5)/4,-h-17-sin(t*.14-j*1.5)*2,.87,col,spring);
   let glow=c.createLinearGradient(0,0,0,-46);glow.addColorStop(0,col+'9f');glow.addColorStop(1,col+'00');box(0,-46,w,46,glow);
 }else{
   const gate=o.kind==='gate';
   if(gate){
     for(let z of [10,w-12]){box(z-3,-h-35,7,39,dark);disk(z,-h-34,5,'#ff7d74');disk(z,-h-35,2,pale)}
     box(w*.52,-h-34,5,h+66,'#352e56aa');
   }
   box(-3,-h-3,w+6,h+5,'#24132d');box(0,-h,w,h,'#ff5752');
   box(4,-h+4,w-8,h-8,'#962943');box(7,-h+7,w-14,h-14,'#4c233d');
   let len=gate?-14:-h+3;
   box(0,len,w,12,'#ff784c');for(let i=0;i<w-13;i+=19)poly([i,len+12,i+8,len,i+16,len,i+8,len+12],dark);
   for(let i=0;i<2;i++)box(i*(w-6),-h+8,5,h-16,'#ffa078');
   if(gate){
     for(let i=0;i<Math.max(1,Math.floor(h/38));i++){
       let Y=-h+19+32*i;c.save();c.translate(w/2,Y);c.rotate(Math.PI/2);chev(0,0,1.23,'#fff6de');c.restore()
     }
     box(-4,-4,w+8,5,'#fff3bd');
   }else{
     let Y=-h/2+6;
     for(let i=0;i<w/73;i++){let a=(i+.5)*w/Math.ceil(w/73);poly([a,Y-17,a+18,Y+12,a-18,Y+12],'#ffcd62');text('!',a,Y+9,20,dark)}
     box(-3,-h-3,w+6,4,'#ffdeae');
   }
 }
 c.restore();
}
function goal(m){
 let x=m.finish-cam,y=m.roofs.at(-1).y;
 if(x>W+120)return;
 box(x-8,y-283,16,286,dark);box(x-4,y-280,8,280,'#ffcd27');
 for(let k=0;k<17;k++)for(let i=0;i<2;i++)box(x-14+i*14,y-238+k*14,14,14,(i+k)%2?dark:'#fffdf4');
 poly([x-86,y-291,x+102,y-291,x+86,y-243,x-102,y-243],dark);text('FINISH',x,y-255,32,'#ffcf28');
}
function joint(x,y,X,Y,a,b,col,hi){
 const ang=Math.atan2(Y-y,X-x),L=Math.hypot(X-x,Y-y);
 c.save();c.translate(x,y);c.rotate(ang);
 poly([-a*.45,-a*.7,a*.4,-a,L,-b,L+b*.65,-b*.1,L,b,a*.4,a,-a*.45,a*.44],col,'#090b1e',1.6);
 poly([1,-a+.6,L,-b+.5,L*.59,-b*.2,4,-a*.32],hi);c.restore()
}
function foot(x,y,angle,col){
 c.save();c.translate(x,y);c.rotate(angle);
 poly([-6,-6,4,-6,8,-2,17,1,19,5,1,6,-7,4],col,dark,1.7);poly([-6,1,2,3,18,2,18,5,2,6,-6,4],'#fbedd5');
 line(3,-3,9,0,dark,2);line(-1,-3,5,0,dark,1.5);c.restore();
}
function runner(x,y,p,i,frame,ready=false){
 const gold=i===0,C=colors[i],cloth=gold?'#ffbb11':'#3450d0',lite=gold?'#ffec75':'#5481ff',shade=gold?'#bb4920':'#252470';
 const ink='#0d0e20',pant='#222036',edge='#494058',v=p.stride,air=!p.on,sl=p.slide>0&&p.on,dash=p.dash,hit=p.stun;
 c.save();c.translate(x,y);
 if(p.safe>0&&p.safe%8<2)c.globalAlpha*=.54;
 if(sl)c.scale(1.07,.83);
 if(ready)c.translate(0,1.4*sin(frame*.057+i));
 const bounce=ready?0:Math.abs(cos(v))*3;
 const hipY=sl?-14:air?-31:-34+bounce+(p.land?3:0);
 const tilt=sl?-16:dash?26:hit?-8:ready?5:air?10:12;
 const nx=tilt,ny=hipY-(sl?10:dash?14:24);
 function leg(front){
   const a=v+(front?0:Math.PI);
   let X=sin(a)*19+3,Y=hipY+14-6*sin(a),fx=sin(a-.83)*24-4,fy=-5-Math.max(0,-cos(a))*21;
   if(fy> -5)fy=-5;
   if(air||dash){X=front?20:-10;Y=hipY+(front?-4:14);fx=front?10:-27;fy=hipY+(front?12:9);if(p.vy>5&&!dash){fy+=8;fx+=5}}
   if(sl){X=front?22:13;Y=front?-16:-6;fx=front?40:-4;fy=-5}
   if(ready){X=front?14:-2;Y=hipY+13;fx=front?14:-15;fy=-5}
   joint(0,hipY,X,Y,9,7,front?pant:'#18182d',front?edge:'#343048');
   joint(X,Y,fx,fy,7.1,4.6,front?pant:'#16162a',front?edge:'#302840');
   line(X*.3+fx*.7-4,Y*.3+fy*.7,X*.3+fx*.7+3,Y*.3+fy*.7,C,2);
   foot(fx,fy,sl?-.24:ready?0:fx<0?.68:-.05,front?cloth:shade)
 }
 function arm(front){
   let a=sin(v)*(front?-1:1);
   if(air||dash)a=front?-1:1;
   if(ready)a=front?-.69:.56;
   let ax=nx-2+13*a-7,ay=ny+14,fx=ax+11+9*a,fy=ay-12*a;
   if(dash){ax=nx-18;ay=ny+9;fx=ax-15;fy=ay+(front?-2:7)}
   if(sl){ax=nx+(front?14:-12);ay=ny+10;fx=ax+(front?12:-8);fy=ay+10}
   joint(nx-3,ny+4,ax,ay,6.4,4.8,front?cloth:shade,front?lite:cloth);
   joint(ax,ay,fx,fy,4.9,3.3,pant,front?edge:'#33304a');disk(fx,fy,4.35,ink);line(fx-2,fy-2,fx+1,fy-2,C,1.5);
 }
 for(let a=0;a<2;a++){
   const arr=[];let len=(a?41:59)+(dash?17:0);
   for(let j=0;j<=9;j++)arr.push(nx-len*j/9,ny+2-6*j/9+sin(frame*.25-j*.6+a*2)*(4+j*.19)+(a?j*.9:0));
   for(let j=9;j>=0;j--)arr.push(arr[2*j],arr[2*j+1]+(1-j/9)*(a?5:7));
   poly(arr,a?(gold?'#ff7830':'#248edc'):C);
 }
 leg(false);arm(false);leg(true);
 poly([-10,hipY+2,nx-11,ny+4,nx+6,ny-3,nx+9,ny+6,9,hipY+2,2,hipY+6],cloth,ink,2);
 poly([-8,hipY,nx-9,ny+9,nx+3,ny+10,4,hipY+2],shade);
 line(nx+4,ny+3,-4,hipY,ink,4);line(-9,hipY+1,8,hipY+2,ink,4);
 arm(true);
 c.save();c.translate(nx,ny);c.rotate(dash?.3:hit?-.28:.12);
 poly([-14,-3,-13,-15,-7,-23,1,-25,11,-22,17,-12,14,-3,5,3,-5,1,-15,5],cloth,ink,1.7);
 poly([-13,-7,-7,-20,3,-24,11,-20,-2,-19],lite);
 poly([-14,1,-8,-10,8,-4,3,1],shade);
 poly([-3,-11,4,-18,12,-17,17,-11,14,-3,7,1,1,-3],ink);
 poly([0,-12,9,-9,16,-14,10,-5],gold?'#fff294':'#51ffff');
 line(-8,-2,1,1,C,3);c.restore();c.restore()
}
const legends={double:ggbT('二段跳'),boost:ggbT('加速'),hit:ggbT('碰撞'),smash:ggbT('突破'),fall:ggbT('失足'),recover:ggbT('回到赛道'),bump:ggbT('被撞减速'),strike:ggbT('撞击命中'),spring:ggbT('弹射')};
function particles(p,i,prior){
 let col=colors[i];
 const lost=p.fall&&!prior?.fall,hit=p.stun&&!prior?.stun,got=p.gems>prior?.gems,go=p.dash&&!prior?.dash;
 let jump=p.leaps>prior?.leaps||p.land&&!prior?.land;
 if(reduce)return;
 let n=lost||hit||go?23:got?9:jump?8:p.dash?3:p.boost||p.slide?2:t%4===0&&p.on?1:0;
 if(hit)col='#ff705e';if(got)col='#fcffb4';
 for(let j=0;j<n;j++)fx.push({x:p.x-5,y:p.y-(got||hit||go||p.dash?12+Math.random()*39:1),vx:-2+Math.random()*9,vy:-Math.random()*6,life:8+Math.random()*11,col});
}
function indication(s,player,w,paleColor){
 const x=s?W-22:22,y=clamp(player.y+dy-38,125,H-130)-dy;
 c.save();c.translate(x,y);c.scale(s?1:-1,1);poly([-4,-14,10,0,-4,14],paleColor,dark,2);c.restore();
 text(w+' m',x+(s?-34:34),y+5,16,paleColor,4);
}
export function draw(g,side,vs,frame,onCue){
 let m=maps[g.track],self=g.p[side],op=g.p[1-side],ready=frame<=0;
 if(g.track!==phase){phase=g.track;old=[];fx=[]}
 t=ready?performance.now()*.06:g.t;
 const lead=vs?clamp((op.x-self.x)*.25,-W*.14,W*.11):0;
 let nextCam=self.x-W*(isPortrait?.23:.254)+lead;
 cam=nextCam;
 dy=H*(isPortrait?.62:.706)-382;dy+=Math.max(0,147-(self.y+dy))*.90;
 let shake=!reduce&&self.impact>10?sin(t*7)*(self.impact-10)*.57:0;
 c.setTransform(sc,0,0,sc,0,0);c.lineJoin='round';c.lineCap='round';
 skyline(m.id);city(m.id);
 c.save();c.translate(shake,dy);
 for(let j=0;j<m.roofs.length;j++)roof(m.roofs[j],j);
 for(let r of m.ledges)roof(r,0,true);
 goal(m);
 for(let o of m.items)obstacle(o);
 for(let gem of m.gems){
   let x=gem.x-cam,y=gem.y+sin(t*.084+gem.id)*3;
   if(x<0||x>W+12||gem.id<=self.lastGem)continue;
   disk(x,y,14,'#fff9603b');poly([x,y-11,x+8,y,x,y+11,x-8,y],'#ffbb19','#fffadd',2);
   poly([x,y-7,x+3,y,x,y+4,x-3,y],pale)
 }
 for(let o of m.ops){
   let x=o.x-cam+o.w*.5;
   if(x<-10||x>W+50||o.x<self.x-20)continue;
   let gate=o.kind==='gate',gap=o.kind==='gap',h=o.kind==='high';
   if(o.kind==='spring'||(!gap&&!h&&o.x>5500&&m.id>0))continue;
   if(gap&&o.w<300&&o.x>5400)continue;
   let y=o.y-(gate?204:gap&&o.w>300?255:h?223:183);
   let msg=gate?ggbT('滑铲'):gap&&o.w>300?ggbT('二段跳'):h?ggbT('上层加速'):ggbT('跳跃');
   if(gap&&m.items.some(b=>b.kind==='spring'&&Math.abs(b.x-o.x)<120))continue;
   c.save();c.globalAlpha=clamp((W+37-x)/102,.15,1)*clamp((o.x-self.x+15)/80,0,1);
   let z=msg.length*10+15;
   poly([x-z+5,y-19,x+z+4,y-19,x+z-5,y+9,x-z-4,y+9],'#13132cde');
   text(msg,x,y+1,17,h?'#68fffe':'#fff8dd');c.restore()
 }
 if(frame!==old.time){
   for(let i=0;i<2;i++){
     if(!vs&&i!==side)continue;
     let p=g.p[i],prev=old[i];
     if(prev&&!ready){
       particles(p,i,prev);
       if(i===side){
         if(p.fxT>prev.fxT||p.fx&&p.fx!==prev.fx)onCue(p.fx);
         else if(p.gems>prev.gems)onCue('gem');
         else if(p.land>prev.land)onCue('land');
         else if(!p.cd&&prev.cd)onCue('charge')
       }
     }
     old[i]={...p}
   }
   old.time=frame;
   for(let a of fx){a.x-=a.vx;a.y+=a.vy;a.vy+=.44;a.life--}fx=fx.filter(a=>a.life>0)
 }
 for(let a of fx){c.globalAlpha=clamp(a.life/10,0,1);line(a.x-cam,a.y,a.x-cam-7,a.y+a.vy,a.col,2.6)}c.globalAlpha=1;
 const sep=vs?clamp(1-Math.abs(op.x-self.x)/80,0,1):0;
 for(let i of [1-side,side]){
   if(!vs&&i!==side)continue;
   let p=g.p[i],x=p.x-cam+(i===side?-1:1)*sep*17,y=p.y-(i===side?0:sep*11);
   if(x<-5||x>W+5){if(i!==side&&!p.fall)indication(x>W,p,Math.round(Math.abs(p.x-self.x)/25),colors[i]);continue}
   if(p.fall&&p.fall<35)continue;
   c.save();
   if(p.on){c.fillStyle='#0c0c22b3';c.beginPath();c.ellipse(x,y,31,5,0,0,7);c.fill()}
   if(p.dash||p.boost)for(let j=3;j>=1;j--){
     c.globalAlpha=(4-j)*.105;runner(x-j*(p.dash?20:10),y,p,i,t);
     line(x-10,y-10-j*10,x-j*(p.dash?55:35),y-10-j*10,colors[i],4);
   }
   c.globalAlpha=i!==side&&sep>.2?.86:1;
   runner(x,y,p,i,t,ready);
   c.globalAlpha=1;
   let labelY=y-(p.slide?61:99)-(i===side?0:sep*19);
   if(vs||g.t<150){
     poly([x-22,labelY-14,x+22,labelY-14,x+19,labelY+4,x+5,labelY+4,x,labelY+10,x-5,labelY+4,x-25,labelY+4],colors[i],dark,1.4);
     text(i===side?ggbT('你'):ggbT('对手'),x-1,labelY+1,14,dark);
   }
   c.restore();
 }
 if(legends[self.fx]&&self.fxT>0){
   const y=clamp(self.y-128-(31-self.fxT)*1.3,108,262);
   text(legends[self.fx],clamp(self.x-cam,75,W-75),y,22,self.stun||self.fall?'#ff896e':'#fff593',5)
 }
 c.restore();
 if(self.dash&&!reduce){
   for(let k=0;k<26;k++){let x=rand(t+k*13)*W,y=rand(k+17)*H;if(y>H*.32&&y<H*.76)continue;line(x,y,x-68-rand(k)*150,y,colors[side]+'8f',1.2+rand(k)*3)}
 }
 const gr=c.createLinearGradient(0,H*.76,0,H);gr.addColorStop(0,'#100e2300');gr.addColorStop(1,'#070719ce');box(0,H*.76,W,H*.24,gr);
}
addEventListener('resize',fit);fit();
