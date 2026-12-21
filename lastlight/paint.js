import {rng,dist,clamp,mix,towers} from './world.js';
import {aim} from './engine.js';
// All units, scenery and weather are drawn at the same low resolution.
const themes=[
 ['#08223b','#0c3a53','#0e6376','#20949b','#8cdaca','#163e40','#215451','#316558','#458266','#0c2736','#104347','#1a6052','#42936a','#867153','#a48d67','#c0a880','#f4cd74'],
 ['#201f3b','#343158','#814047','#c46141','#f8ac53','#603540','#864039','#a5543a','#c87745','#392434','#753033','#b5412b','#f28b39','#9e6e52','#bf8c60','#e6ad72','#ffe197'],
 ['#0c2146','#123c6a','#216899','#5facc6','#bbf3ff','#52789a','#789db0','#90b5ca','#add8e1','#1a3659','#2e5472','#558aa1','#d0eff6','#68809c','#8e9fab','#b0b8bf','#fff6d8'],
 ['#100e34','#2c245a','#4c4091','#8157b3','#c0a5ff','#263158','#354473','#525886','#7575a9','#1c173d','#413068','#664391','#ad77bf','#715879','#896f92','#b193aa','#9efadc'],
 ['#170f2e','#2b1c38','#692640','#b23a46','#fda267','#2d263d','#443448','#594459','#725368','#1b112c','#451b37','#83263f','#d54e48','#776063','#937272','#b68a7a','#ffe6ad']
];
const ink='#091727',shine='#fff4b6',gold='#f5ac44',rock='#495774',pale='#a3b3b8';
const round=Math.round,cos=Math.cos,sin=Math.sin,pi=Math.PI;
let c;
function canvas(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))}
function oval(x,y,w,h,col){
 c.fillStyle=col;
 for(let r=-h;r<=h;r++){
   const l=round(w*Math.sqrt(1-r*r/((h+.35)*(h+.35))));
   c.fillRect(round(x)-l,round(y)+r,2*l+1,1);
 }
}
function poly(color,...p){
 c.fillStyle=color;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill();
}
function line(color,size,...p){
 c.strokeStyle=color;c.lineWidth=size;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke();
}
function ring(x,y,r,col,width=1,sy=1){
 c.beginPath();c.ellipse(x,y,r,r*sy,0,0,pi*2);c.lineWidth=width;c.strokeStyle=col;c.stroke();
}
function glow(x,y,r,col,power=1){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=power;box(x-r,y-r,r*2,r*2,g);c.restore();
}
function here(p,fn){c.save();c.translate(round(p.x),round(p.y));fn();c.restore()}
function sparkle(x,y,col,size=2){
 box(x-size,y,size*2+1,1,col);box(x,y-size,1,size*2+1,col);box(x,y,1,1,'#fffce3');
}
function pebble(x,y,n,col=rock){
 oval(x+1,y+1,n+1,Math.ceil(n*.4),'#081a2d89');
 poly(ink,x-n,y,x-n+1,y-n*.6,x-1,y-n-1,x+n-1,y-n*.65,x+n+1,y,x+2,y+1);
 poly(col,x-n+1,y-1,x-n+2,y-n*.6,x-1,y-n,x+n*.65,y-n*.65,x+1,y);
 box(x-n*.35,y-n,Math.max(1,n*.75),1,'#b1c1be80');
}
function pine(x,y,h,p,rand){
 oval(x-2,y,round(h*.35),round(h*.13),'#06142b70');
 box(x-2,y-h*.45,4,h*.46,p[9]);box(x-1,y-h*.38,1,h*.34,'#915646');
 for(let k=0;k<3;k++){
   const w=h*(.34-.065*k),b=y-h*(.14+k*.21),t=b-h*.42;
   for(let j=0;j<3;j++){
     const d=j===0?1:0;
     poly(p[9+j],x-w-d+j*1.2,b-j,x-w*.55,b-w*.48-j,x-w*.77+d+j,b-w*.48-j,x,t-d-j,x+w*.84-d-j,b-w*.52-j,x+w*.55,b-w*.5-j,x+w+d-j*2,b-j,x+2,b-2-j,x,b+1-j);
   }
   for(let j=0;j<w*.8;j++){
     const dx=Math.floor((rand()-.22)*w),dy=b-(w-Math.abs(dx))*.76-rand()*2;
     box(x+dx,dy,1+rand()*2,1,p[dx<-.9?10:12]);
   }
   box(x,t-1,1,3,p[12]);
 }
}
function hut(x,y,p){
 oval(x-2,y+1,14,4,'#020e224f');
 box(x-9,y-12,19,14,ink);box(x-8,y-11,16,11,'#8a6859');box(x-7,y-6,6,6,'#302639');
 box(x+3,y-6,4,4,'#ff964c');box(x+4,y-6,1,4,'#ffdf8d');
 box(x+5,y-22,4,9,ink);box(x+6,y-22,2,6,'#977b72');
 poly(ink,x-13,y-8,x-5,y-21,x+5,y-21,x+13,y-8);
 poly('#853734',x-11,y-10,x-5,y-20,x+4,y-20,x+10,y-10);
 box(x-5,y-20,10,2,'#ec8254');box(x-9,y-12,16,1,'#be5638');
 if(p===themes[2])box(x-6,y-21,12,2,'#cef3ff');
 glow(x+5,y-5,12,'#ff8634',.4);
}
function terrain(canvasNode,g,proj){
 const w=canvasNode.width,h=canvasNode.height;
 c=canvasNode.getContext('2d');
 const p=themes[g.zone],rand=rng(952+g.id*135),int=n=>Math.floor(rand()*n);
 const route=new Float32Array(w*h).fill(9999),isle=new Float32Array(w*h).fill(9999);
 const fill=(map,a,r)=>{
   for(let y=Math.max(0,round(a.y-r));y<=Math.min(h-1,round(a.y+r));y++)
     for(let x=Math.max(0,round(a.x-r));x<=Math.min(w-1,round(a.x+r));x++){
       let d=(x-a.x)**2+(y-a.y)**2,i=x+y*w;if(d<map[i])map[i]=d;
     }
 };
 for(const a of g.points)fill(route,proj(a),82);
 for(const a of g.places)fill(isle,proj(a),68);
 const colors=p.concat(['#0a172b','#15243a','#2a384c','#414b59','#536075','#554948','#eac192','#10213d']);
 const palette=colors.map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)));
 const raw=c.createImageData(w,h),pixels=raw.data,edge=new Float32Array(w*h);
 const waves=[],lamps=[],grass=[];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=y*w+x,d=route[i]=Math.sqrt(route[i]),q=isle[i]=Math.sqrt(isle[i]);
   const z=sin(x*.044+y*.079)*5+cos(x*.154-y*.067)*3+sin(x*.47+y*.36)+cos(y*.42-x*.19)*1.2+rand()*1.5;
   let shore=edge[i]=Math.min(d-56,q-43)+z*1.28+5*sin(y*.084-x*.053);
   let cliff=9999;
   for(let j=1;j<=Math.min(13,y);j++)cliff=Math.min(cliff,edge[i-j*w]+j*.065);
   const trail=d+sin(y*.37+x*.43)*.75+rand()*1.3;
   let col=0,shade=0;
   if(shore>0){
     const deep=Math.min(shore,cliff),ripple=4*sin(.08*x+.3*y)+2*cos(.05*x-.7*y);
     col=deep+ripple>23?0:deep+ripple>11?1:deep>4?2:deep>1?3:4;
     if(cliff<=0)col=17+(Math.floor(x*.32+sin(y*.3))%7===1?2:Math.floor(x*.29+sin(y*.16))%4?1:0);
     else if(y>7&&edge[i-7*w]<3)col=1;
     else if(rand()<.002)waves.push({x,y,d:rand()*6,l:2+int(8)});
     shade=rand()*4-3;
   }else if(shore>-2)col=21;
   else if(shore>-5)col=20;
   else if(trail<14){
     col=trail>12?13:14;
     shade=(rand()-.5)*12+2*z;
   }else if(trail<16)col=22;
   else{
     col=clamp(round(6.35+z*.12+sin(.53*y+.03*x)*.25+rand()*.45),5,8);
     shade=rand()*9-5;
     if(rand()<.019)grass.push([x,y]);
   }
   for(let k=0;k<3;k++)pixels[4*i+k]=palette[col][k]+shade;
   pixels[4*i+3]=255;
 }
 c.putImageData(raw,0,0);
 for(const [x,y] of grass){
   box(x,y,2+int(3),1,p[5]);
   if(rand()<.66){box(x,y-2,1,2,p[8]);box(x+2,y-1,1,1,p[8])}
   if(rand()<.12)box(x+2,y-1,1,1,p[16]);
 }
 for(let i=0;i<4000;i++){
   const x=int(w),y=int(h),j=y*w+x;
   if(route[j]<10){
     const n=int(5)+1;box(x-n*.5,y,n,1,p[13]);if(n>2)box(x-n*.5,y-1,n-1,1,p[15]);
   }else if(edge[j]>10&&rand()<.19)box(x,y,1+int(8),1,'#92dbff26');
   else if(route[j]>14&&route[j]<21&&rand()<.2)pebble(x,y,int(3)+1,p[13]);
 }
 const decor=[],centers=[...g.places,g.goal,...g.gates].map(proj);
 for(let b=0;b<2300;b++){
   const x=int(w),y=int(h),i=x+y*w;
   if(edge[i]>6&&rand()<.024){pebble(x,y,3+int(6));box(x-4,y+2,11,1,p[3]);continue}
   if(route[i]<23||isle[i]<25||edge[i]>-3)continue;
   let n=11+int(23);
   if(route[i]<32)n-=4;
   if(centers.some(a=>Math.hypot(x-a.x,y-a.y-6)<34))continue;
   if(y>n&&(route[i-w*round(n*.7)]<19||isle[i-w*round(n*.6)]<22))continue;
   if(decor.some(a=>(a.x-x)**2+(a.y-y)**2<(a.hut?24:9)**2))continue;
   decor.push({x,y,n,hut:n>=24&&y>23&&rand()<.072});
 }
 for(const a of decor.sort((a,b)=>a.y-b.y)){
   if(a.hut)hut(a.x,a.y,p);
   else if(rand()<.28)pebble(a.x,a.y,int(6)+3);
   else pine(a.x,a.y,a.n,p,rand);
 }
 for(const path of g.routes){
   for(let k=42;k<path.length-33;k+=63+int(33)){
     const a=proj(path[k]),b=proj(path[k+1]),s=rand()<.5?-19:19;
     const x=round(a.x+(a.y-b.y)*s),y=round(a.y+(b.x-a.x)*s);
     if(x<4||x>=w-4||y<7||y>=h-4||isle[y*w+x]<27||route[y*w+x]<16)continue;
     if(lamps.some(l=>dist(l,{x,y})<48))continue;
     lamps.push({x,y:y-9});
     oval(x,y,4,2,'#05163277');box(x-1,y-10,3,10,ink);
     box(x-3,y-11,7,5,ink);box(x-2,y-12,5,1,'#61342c');box(x-2,y-10,5,3,gold);box(x-1,y-10,3,2,shine);
   }
 }
 // Shadows around the sea, with a lighter path for contrast.
 const fade=c.createRadialGradient(w/2,h/2,h*.12,w/2,h/2,Math.hypot(w,h)*.52);
 fade.addColorStop(0,'#060d2000');fade.addColorStop(.68,'#050d2010');fade.addColorStop(1,'#03081d97');box(0,0,w,h,fade);
 return {waves,lamps,p};
}
function lighthouse(t){
 oval(-1,2,19,8,'#04102280');oval(0,0,16,7,ink);oval(0,-2,14,6,'#667082');
 poly(ink,-12,1,-7,-31,8,-31,12,2,5,5,-7,4);
 poly('#90959c',-10,0,-6,-28,6,-28,10,1,3,4,-4,3);
 poly('#f6daa5',-5,2,-3,-29,5,-29,8,2,3,4);
 poly('#a63531',-8,-10,-7,-17,7,-17,9,-10,3,-8);
 poly('#f25836',-3,-9,-3,-15,6,-16,7,-10,2,-9);
 box(-2,-4,6,8,ink);box(-1,-3,4,7,'#703836');box(1,-3,1,6,'#ffae54');
 box(0,-23,3,5,ink);box(1,-22,1,3,gold);
 box(-10,-32,21,5,ink);box(-8,-30,17,1,'#c67339');
 box(-7,-43,15,11,ink);box(-5,-42,11,9,gold);box(-3,-42,7,9,shine);
 box(-4,-42,1,9,'#9e532b');box(4,-42,1,9,'#9e532b');
 poly(ink,-11,-42,-2,-51,3,-51,11,-42);poly('#d04d37',-8,-44,0,-51,8,-44);box(0,-55,1,7,ink);box(0,-55,7,3,'#ef5532');
 glow(0,-38,26,'#ff8625',.72+.16*sin(t*4));glow(0,-38,10,'#ffae49');
 sparkle(0,-38,shine,4);
}
function portal(t){
 glow(0,-7,24,'#24c9ff',.5);
 oval(0,1,16,6,ink);oval(0,-8,12,14,ink);oval(0,-8,9,11,'#114156');
 for(let i=0;i<7;i++){
   const a=i*pi/6;here({x:13*cos(a),y:-5-15*sin(a)},()=>{
     box(-4,-4,9,10,ink);box(-3,-4,7,7,rock);box(-3,-4,6,1,pale);box(-1,-2,2,4,'#6affe9');
   });
 }
 for(let j=0;j<4;j++){
   const k=(t*1.35+j*.25)%1;
   ring(0,-6-k*5,k*10,'#4efee4',1,.6);
 }
 box(-13,1,27,2,'#32b9af');box(-8,0,16,2,'#affff0');
 glow(0,-3,17,'#1eecec',.5);
}
function pad(t,sel){
 oval(0,3,17,11,'#07132581');oval(0,1,16,11,ink);
 oval(0,0,15,11,'#735947');oval(0,-2,15,10,sel?shine:'#e0be79');
 oval(0,-2,13,9,'#6f614f');oval(0,-2,11,8,sel?'#87633e':'#3b3835');
 for(let i=0;i<6;i++){
   const a=i*pi/3;box(cos(a)*14-1,sin(a)*9-3,2,2,'#8e6744');
 }
 box(-1,-7,3,11,shine);box(-5,-3,11,3,shine);
 glow(0,-2,14,'#ffc24c',.15+.10*sin(t*4));
}
function turret(type,r=0,dir=-Math.PI/2,frost=false,kick=0,t=0){
 const col=towers[type].color;
 oval(-1,2,17,7,'#09152886');oval(0,1,15,7,ink);oval(0,0,14,6,rock);
 box(-12,-15,25,17,ink);box(-10,-14,21,16,rock);box(-8,-13,13,15,'#798596');
 for(let j=0;j<3;j++){box(-10,-10+4*j,21,1,'#293853');box(-5+(j%2)*4,-9+4*j,1,3,'#34465a')}
 box(-3,-9,7,9,ink);box(-2,-8,5,6,'#392634');box(-1,-7,3,4,col);
 box(-14,-18,29,6,ink);box(-13,-17,27,3,pale);box(-9,-14,20,2,'#314054');
 for(const u of [-13,8]){
   box(u,-21,6,6,ink);box(u+1,-20,4,4,pale);
   if(r>0){box(u,-17,5,10,ink);box(u+1,-17,3,9,col);box(u+2,-16,1,4,shine)}
 }
 if(r>=2){box(-13,-13,27,1,col);glow(0,-19,21,col,.2)}
 c.save();c.translate(0,-19+kick);
 if(type===0||type===1){
   c.rotate(dir+pi/2);
   if(type===0){
     line(ink,5,-12,-2,-7,-7,0,-8,7,-7,12,-2);
     line(gold,2,-12,-2,-7,-7,0,-8,7,-7,12,-2);
     line('#ffdc9a',1,-12,-2,0,5,12,-2);
     for(const dx of r===2?[-5,0,5]:[0]){
       box(dx-2,-10,5,19,ink);box(dx-1,-10,3,18,'#af5429');box(dx,-12,1,17,shine);
       poly(r===3?'#ff7438':shine,dx-3,-10,dx,-15,dx+3,-10);
     }
     box(-2,4,5,4,gold);box(-1,5,3,2,ink);
   }else{
     for(const x of r===3?[-5,5]:[0]){
       box(x-6,-12,13,18,ink);box(x-5,-11,10,16,'#33425b');box(x-4,-10,2,14,'#939ba0');
       for(const j of [-10,0])box(x-5,j,11,2,'#ee8246');
       box(x-7,-15,15,5,ink);box(x-6,-14,13,3,'#965439');box(x-4,-14,9,2,'#271d2b');box(x-2,-14,5,1,col);
     }
   }
 }else{
   const y=round(sin(t*3)*1.5);
   for(const side of [-1,1])line(type===2?'#598ebe':'#995f9f',3,side*4,2,side*10,-6,side*9,-12);
   if(type===2){
     poly(ink,0,y-17,8,y-6,0,y+5,-8,y-6);poly(col,0,y-15,6,y-6,0,y+3,-6,y-6);
     poly('#278ac0',0,y-13,5,y-6,0,y+1);box(-2,y-10,2,7,'#ffffff');
   }else{
     oval(0,y-6,8,8,ink);oval(0,y-6,6,6,'#9052dc');oval(-1,y-7,4,4,col);
     line('#fff9ff',2,3,y-13,-3,y-6,2,y-6,-2,y);
   }
   if(r===2)for(let i=0;i<3;i++)sparkle(cos(t*2+i*2.1)*11,y-7+sin(t*2+i*2.1)*7,'#fff');
   if(r===3)ring(0,y-6,10,col);
   glow(0,y-6,16,col,.38);
 }
 c.restore();
 for(let j=0;j<=Math.min(r,2);j++)box(-Math.min(r,2)*3-2+6*j,3,4,3,gold);
 if(frost){oval(0,-11,15,15,'#90edff99');sparkle(0,-15,'#fff',7)}
}
function foe(type,t,hurt=false){
 const boss=type>=9;
 const pal=['#46debd','#ff7651','#ea9f49','#ff81b2','#a198ff','#b8d957','#cade84','#a3eeff','#ff5261','#ff603b','#ffc656','#61cffe','#76ffc2','#fc4168'];
 const col=hurt?'#fff4d1':pal[type],dark=['#166072','#91343b','#a04c3e','#a53b65','#513b95','#527843','#446658','#357bbb','#8d2b55','#b63636','#9e4332','#346abc','#24717e','#852954'][type];
 const step=round(sin(t*11)*1.4);
 oval(0,1,boss?17:9,boss?5:3,'#050a1e77');
 if(type===2||type===1||type===6||type===9){
   if(type===9)c.scale(1.45,1.45);if(type===6)c.scale(.7,.7);
   for(const s of [-1,1]){
     for(let j=0;j<2;j++)box(s*(5+j*2)-1,-4,3,5+step*s,ink);
     box(6*s-2,-8+step*s,4,5,ink);box(9*s-3,-10+step*s,7,6,ink);
     box(9*s-2,-10+step*s,5,4,col);box(9*s,-10+step*s,1,2,dark);
   }
   oval(0,-6,7,6,ink);oval(0,-7,6,4,dark);oval(-1,-8,4,3,col);
   if(type!==1){box(-4,-10,9,3,rock);box(-3,-11,6,2,pale)}
   box(-5,-6,11,4,ink);box(-3,-5,2,2,shine);box(2,-5,2,2,shine);
 }else if(type===3||type===4||type===7||type===11){
   if(boss)c.scale(1.55,1.55);
   c.translate(0,step);
   for(let j=-1;j<=1;j++)line(dark,2,j*4,-7,j*4+step,-4,j*4-step,-1);
   if(type!==3)for(let s of [-1,1])poly(dark,3*s,-6,14*s,-7+step*2,7*s,-14,2*s,-11);
   oval(0,-11,8,7,ink);oval(0,-12,7,5,dark);oval(-1,-13,5,4,col);box(-4,-15,4,2,'#fff');
   box(-5,-11,11,4,ink);box(-3,-10,2,2,shine);box(2,-10,2,2,shine);
 }else{
   if(boss)c.scale(1.6,1.6);
   c.translate(0,step*.6);
   poly(ink,-8,0,-6,-12,-3,-16,3,-16,7,-11,8,0,3,-2,0,1,-4,-2);
   poly(dark,-6,-2,-5,-11,-2,-15,3,-15,5,-10,6,-2,1,-5,-1,-2);
   oval(0,-11,6,6,col);oval(0,-10,5,4,ink);
   box(-3,-11,2,3,col);box(2,-11,2,3,col);box(-1,-5,3,2,col);
   if(type===5||type===8||boss){
     for(const s of [-1,1]){box(7*s-2,-10,5,8,ink);box(7*s-1,-9,3,5,col);box(7*s-1,-6,3,4,rock)}
     if(type===8||boss){box(-6,-16,13,3,pale);box(-1,-18,3,8,rock);box(9,-18,2,21,gold);sparkle(10,-18,col,4)}
   }
 }
 if(boss){
   const y=type===9?-16:-21;
   box(-6,y+2,13,3,gold);for(let j=-1;j<2;j++)box(j*5-1,y,3,4,shine);
   glow(0,y,14,col,.39);
 }
}
const icons=new Map();
export function icon(type,monster=false,rank=0){
 const key=[type,monster,rank].join('-');
 if(!icons.has(key)){
   const art=canvas(50,50);c=art.getContext('2d');c.translate(25,42);
   if(monster){if(type<9)c.scale(1.7,1.7);foe(type,.33)}
   else turret(type,rank,-1.03);
   icons.set(key,art.toDataURL());
 }
 return icons.get(key);
}
function flash(a,b,col,seed){
 const rand=rng(seed);let last=a;
 for(let j=1;j<=7;j++){
   const p=mix(a,b,j/7);
   if(j!==7){p.x+=rand()*10-5;p.y+=rand()*10-5}
   line(col,3,last.x,last.y,p.x,p.y);line('#fff',1,last.x,last.y,p.x,p.y);
   last=p;
 }
}
export class Scene{
 constructor(board,g,portrait){
   this.b=board;this.g=g;this.fx=[];this.portrait=portrait;
   this.proj=portrait?p=>({x:p.y,y:p.x}):p=>({x:p.x,y:p.y});
   this.back=canvas(board.width=portrait?320:480,board.height=portrait?480:320);
   this.env=terrain(this.back,g.map,this.proj);
   this.ctx=board.getContext('2d',{alpha:false});
   this.spots=g.posts.map(this.proj);
   this.t=0;
 }
 local(x,y){
   const r=this.b.getBoundingClientRect();
   return this.proj({x:clamp((x-r.left)*this.b.width/r.width,0,this.b.width),y:clamp((y-r.top)*this.b.height/r.height,0,this.b.height)});
 }
 event(name,a,b,v){
   if(!a)return;
   const from=this.proj(a),to=b?this.proj(b):from;
   if(['bolt','launch','frost','zap'].includes(name)&&a.spent)from.y-=21;
   if(b&&b.uid)to.y-=8;
   const life=({bolt:.13,zap:.16,frost:.35,boom:.42,kill:v?.84:.32,wall:.3})[name]||.55;
   this.fx.push({name,from,to,v,life,age:0,seed:Math.floor(Math.random()*1e6)});
 }
 draw(dt,sel=-1,drag=null,aiming=false,hover=-1){
   c=this.ctx;this.t+=dt;
   const t=this.t,proj=this.proj,g=this.g,w=c.canvas.width,h=c.canvas.height;
   const {lamps,waves,p}=this.env;
   c.drawImage(this.back,0,0);
   for(const v of waves){
     const y=v.y+sin(v.d+t)*1.7;
     c.globalAlpha=.45+.38*cos(t*2.2+v.d);
     box(v.x+cos(v.d+t*.9)*3,y,v.l,1,p[3]);if(v.d>3.5)box(v.x+3,y+2,v.l*.45,1,p[4]);
   }
   c.globalAlpha=1;
   if(!g.running){
     for(let k=0;k<g.map.routes.length;k++){
       const path=g.map.routes[k];
       for(let j=20+Math.floor((t*19)%58);j<path.length-15;j+=58){
         const a=proj(path[j]),b=proj(path[j+4]);
         here(a,()=>{
           c.rotate(Math.atan2(b.y-a.y,b.x-a.x));line('#6e513bbf',4,-3,-4,1,0,-3,4);line('#fff2b6',2,-3,-4,1,0,-3,4);
         });
       }
     }
   }
   for(const lamp of lamps)glow(lamp.x,lamp.y,15+sin(t*7+lamp.x)*2,'#ff912c',.52);
   const focus=g.posts[sel];
   if(focus){
     const a=proj(focus);
     const wide=focus.type>=0?towers[focus.type].tiers[focus.rank][1]:hover<0?103:towers[hover].tiers[0][1];
     const col=focus.type>=0?towers[focus.type].color:hover>=0?towers[hover].color:'#ffe684';
     c.fillStyle=col+'23';c.beginPath();c.arc(a.x,a.y,wide,0,pi*2);c.fill();c.setLineDash([5,3]);ring(a.x,a.y,wide,col,1.4);c.setLineDash([]);
   }
   for(const f of g.fields)if(f.type==='fire'){
     const a=proj(f.a);oval(a.x,a.y,43,35,'#ff661a52');
     for(let i=0;i<22;i++){
       const x=a.x+sin(i*8)*i*1.9,y=a.y+cos(i*8)*i*1.6-(t*26+i*9)%12;
       box(x,y,2,4,'#ff622b');box(x,y+2,2,2,shine);
     }
   }
   for(const v of g.map.gates)here(proj(v),()=>portal(t));
   const start=proj(g.map.goal);
   here(start,()=>lighthouse(t));
   for(let i=0;i<g.posts.length;i++){
     const u=g.posts[i],pos=this.spots[i];
     here(pos,()=>{
       if(u.type===-1)pad(t+i,sel===i);
       else{
         const a=u.dir==null?-.86:this.portrait?pi/2-u.dir:u.dir;
         const kick=Math.max(0,1-(towers[u.type].tiers[u.rank][2]-u.reload)*7)*2;
         turret(u.type,u.rank,a,u.ice>0,kick,t);
       }
       if(i===sel){ring(0,0,20,shine,2,.68);glow(0,1,21,'#ffe691',.18)}
       if(i===1&&!g.wave&&g.map.id===0&&!g.posts.some(p=>p.type>=0)&&sel===-1){
         const dy=round(sin(t*4)*2);
         line(ink,6,-6,dy-25,0,dy-19,6,dy-25);line('#ffe460',3,-6,dy-25,0,dy-19,6,dy-25);
       }
     });
   }
   for(const e of [...g.foes].sort((a,b)=>this.portrait?a.x-b.x:a.y-b.y)){
     const pos=proj(e);here(pos,()=>{
       if(e.veil)c.globalAlpha=.35;
       foe(e.type,t+e.uid*.4,e.blink>.04);
       const boss=e.type>=9;
       if(e.armor>0||e.guard>0||e.shield>0)ring(0,boss?-14:-8,boss?22:12,'#ffe899',1.5);
       if(e.slow>0||e.stun>0)sparkle(8,-3,e.stun>0?'#ffdf53':'#90efff',3);
       if(e.hp<e.max||boss){
         const y=boss?-40:-22,w=boss?38:16;
         box(-w/2-1,y-1,w+2,4,ink);box(-w/2,y,w,2,'#3d1830');
         box(-w/2,y,Math.ceil(w*e.hp/e.max),2,e.expose>0?'#85efff':'#fd715b');
       }
     });
   }
   for(const f of g.fields)if(f.type==='bomb'){
     let a=proj(f.a),b=proj(f.b),v=f.left/.32;
     const o=mix(b,a,v);o.y-=22*v+37*sin(pi*v);
     glow(o.x,o.y,9,'#ff6e1c');oval(o.x,o.y,3,3,ink);box(o.x-1,o.y-2,3,3,gold);
   }else if(f.type==='ray')this.ray(proj(f.a),proj(f.b),f.left);
   for(const fx of this.fx){
     const {name,from:a,to:b,v,seed}=fx;fx.age+=dt;
     const f=clamp(fx.age/fx.life,0,1),z=1-f;
     c.globalAlpha=Math.min(1,z*2);
     if(name==='bolt'){
       const m=mix(a,b,f),n=mix(a,b,Math.max(0,f-.28));
       line('#ad4a1f',3,m.x,m.y,n.x,n.y);line('#ffeaa4',1.5,m.x,m.y,n.x,n.y);glow(m.x,m.y,5,'#ffb233');
     }else if(name==='zap'||name==='freeze')flash(a,b,name==='zap'?'#ad66f4':'#60dafa',seed+Math.floor(f*3));
     else if(name==='frost'||name==='rage'||name==='shell'||name==='heal'){
       const col=name==='frost'?'#89eeff':name==='heal'?'#83ffad':'#ff7959',p=v?a:b;
       if(name==='frost')line(col,1.4,a.x,a.y,b.x,b.y);
       ring(p.x,p.y,(v||45)*f,col,2*z);glow(p.x,p.y,52,col,z*.58);
       for(let m=0;m<6;m++)sparkle(p.x+22*cos(m*5),p.y+25*sin(m*5)-f*20,col,2);
     }else{
       let n=name==='boom'?26:name==='kill'?(v?42:8):12;
       let col=name==='build'?v:name==='leak'?'#ff493a':name==='kill'?'#8beaff':'#ff9a2f';
       const r=name==='boom'?(v===2?58:41):name==='kill'?(v?48:14):20;
       if(name==='boom'){ring(a.x,a.y,r*f,'#ffbd56',4*z,.84);glow(a.x,a.y,r,'#ff6b13',1.3*z)}
       if(name==='leak') {c.strokeStyle='#ff3c33';c.lineWidth=8*z;c.strokeRect(0,0,w,h)}
       const rand=rng(seed);
       for(let k=0;k<n;k++){
         const a1=rand()*pi*2,d=(.35+rand()*.8)*r*f;
         box(a.x+cos(a1)*d,a.y+sin(a1)*d-14*sin(f*pi),round(z*2)+1,round(z*2)+1,k%2?col:shine);
       }
     }
     c.globalAlpha=1;
   }
   this.fx=this.fx.filter(v=>v.age<v.life);
   if(aiming){box(0,0,w,h,'#06102955');if(drag){const [a,b]=aim(drag.a,drag.b);this.ray(proj(a),proj(b),5)}}
   for(let i=0;i<48;i++){
     const snow=g.map.zone===2;
     c.globalAlpha=.35+.31*sin(i*2+t*1.7);
     box((i*67+sin(i*4+t)*5+t*3)%w,((i*131+(snow?14:-5)*t)%h+h)%h,snow?2:1,snow?2:1,p[16]);
   }
   c.globalAlpha=1;
 }
 ray(a,b,left){
   const t=this.t;c.globalAlpha=clamp(left*3,.12,1);line('#ff9b403f',31,a.x,a.y,b.x,b.y);
   for(let j=0;j<18;j++){
     const p=mix(a,b,j/17);const n=4+5*(.5+.5*cos(j*3+t*13));
     box(p.x-3,p.y-n,6,n,'#ffbe5466');box(p.x,p.y-n-2,1,1,shine);
   }
   line('#ff9328',6,a.x,a.y,b.x,b.y);line('#fffbc8',2,a.x,a.y,b.x,b.y);
   for(const p of [a,b]){glow(p.x,p.y,16,gold);sparkle(p.x,p.y,shine,5)}
   c.globalAlpha=1;
 }
}
