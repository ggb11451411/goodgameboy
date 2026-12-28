/* Breakwater : atmospheric plates, harbour machinery and platform tiles */
(() => {
'use strict';
const W=480,H=270,Z=178,T=Math.PI*2, sin=Math.sin, cos=Math.cos, round=Math.round;
const palettes=[
  // high sky, middle, horizon, cloud, rim, far, haze, shade, plate, trim, beacon, water, glint, deep
  '312e63 f7755d ffd66f 7f3a5d ff9952 ce5f55 894455 27243e 473751 9c5b59 ffa95a 277080 75c8c3 092336',
  '0a1e35 2e506c 96c6bb 233a54 608198 618591 405673 161f34 22354a 487087 9cffe9 265568 96c1c9 0a172b',
  '1d1632 913a42 ff9743 532744 c44c30 ad4339 672e3a 251f34 43293b 915048 ffd097 9d3223 ffbd4a 2a1525',
  '0d0c30 492a6a d9619e 311956 9b4186 7e407f 502869 151632 28214d 533977 54f5ff 243276 d05dad 0d102d',
  '254373 77b7d1 f6eeb7 6a8cbe ffeac4 a1c9cd 547f9d 213956 3f6080 a4ddd8 ffa25b 3983a6 b9f6f2 0f304c',
  '185d71 10394b 081d32 1e5366 328397 134456 0f3344 061727 0c293d 205067 62f4dd 0e3246 277994 061021',
  '273a4a 688472 d1d768 455e5a a3bd6c 889656 505f44 152730 2a4141 658460 d5fa55 49744d b4d554 11282f',
  '175580 52aacb ffe7b2 728bbd fff6d2 a0c9d7 6088ab 273751 435676 a5bacc ff7c47 94bccd fff0d9 395979',
  '281e3d a13737 ffaf4e 4b1f35 da533a bc4b34 792938 271c32 452138 8a3d41 ff882f be3622 fff86a 431d34',
  '192945 326680 bbd6a8 2a4860 6c9b9f 629397 3c6c78 122537 1e3d51 58777c 85ffe4 1a5967 94d5bf 0b263a',
  '060922 171d4c 73406f 291443 6f4b97 483b77 372b61 11152f 212446 5a5084 5df6ff 14204d 4c468c 080f25',
  '1a0c28 8d1d3d ff6639 461632 bc2837 be3738 741f3b 1b122c 381b39 852841 f85548 6c2038 eb4739 100e25'
].map(row=>row.split(' ').map(v=>'#'+v));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const choose=(i,...arr)=>arr.includes(i);
let stage=-1,P,seed,sky,clouds,range,works,water,near,tile,lights,cam=0;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const J=(a,b)=>a+Math.floor(rand()*(b+1-a));
function mix(a,b,t){
 const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16);
 return '#'+[16,8,0].map(k=>round(((x>>k)&255)*(1-t)+((y>>k)&255)*t).toString(16).padStart(2,'0')).join('');
}
function paint(w,h,draw){
 const b=document.createElement('canvas'); b.width=w;b.height=h;
 const c=b.getContext('2d'); c.imageSmoothingEnabled=false;draw(c,w,h);return b;
}
function rect(c,col,x,y,w=1,h=1){
 if(w<=0||h<=0)return;
 c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h));
}
function line(c,col,x,y,xx,yy,weight=1){
 const d=Math.max(1,Math.ceil(Math.max(Math.abs(xx-x),Math.abs(yy-y))));
 c.fillStyle=col;
 for(let n=0;n<=d;n++)c.fillRect(round(x+(xx-x)*n/d),round(y+(yy-y)*n/d),weight,weight);
}
function oval(c,col,x,y,rx,ry=rx){
 for(let a=-ry;a<=ry;a++){
  const w=round(rx*Math.sqrt(Math.max(0,1-a*a/(ry*ry))));
  rect(c,col,x-w,y+a,2*w+1);
 }
}
function ramp(c,x,y,w,h,a,b,steps=41){
 const r=h/steps;
 for(let k=0;k<steps;k++) rect(c,mix(a,b,k/(steps-1)),x,y+round(r*k),w,round(r*(k+1))-round(r*k));
}
function halo(c,x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col+'90');g.addColorStop(.55,col+'40');g.addColorStop(1,col+'00');
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
function repeat(c,b,x,y=0){
 x=-((Math.floor(x)%b.width+b.width)%b.width);
 for(;x<W;x+=b.width)c.drawImage(b,x,y);
}
function heavens(c,w){
 ramp(c,0,0,w,91,P[0],P[1]);
 ramp(c,0,91,w,Z-90,P[1],P[2]);
 if(choose(stage,3,9,10,11)){
  for(let i=0;i<250;i++){let x=J(0,w),y=J(0,136);
   rect(c,i%9?'#ffffff60':'#f7efc8',x,y);
   if(i%47===0){rect(c,'#ffffff80',x-2,y,5);rect(c,'#ffffff80',x,y-2,1,5)}
  }
 }
 if(stage===5){
  for(let i=0;i<16;i++){
   let x=J(0,w+50),q=J(4,30);
   for(let y=0;y<167;y+=2)rect(c,'rgba(64,228,239,'+((1-y/167)*.078)+')',x-y*.46,y,q+y*.14,2);
  }
  for(let i=0;i<90;i++)rect(c,'#98fcff52',J(0,w),J(0,20),J(2,47));
 } else if(stage===10){
  halo(c,330,105,180,'#698cfe');
  for(let k=-1;k<6;k++)oval(c,['#5c6ebc','#9bcbff','#bff6fb','#91c8ee','#408ad2','#356ca8','#33529c'][k+1],340,282,240-k,239-k);
  for(let i=0;i<530;i++){
   let y=J(51,182),edge=round(Math.sqrt(226*226-(y-282)**2));
   if(!edge) continue;
   let x=J(340-edge+2,340+edge-25);
   rect(c,i%4?'#79b8d370':'#def3ff8f',x,y,J(4,40),J(1,3));
  }
  for(let y=101;y<180;y++)rect(c,'#111551'+round((y-101)*1.75).toString(16).padStart(2,'0'),0,y,w);
 } else if(stage===11){
  halo(c,259,95,124,'#ff5e32');
  oval(c,'#ec513c',259,95,50); oval(c,'#ffa24a',259,95,48);oval(c,'#ffe798',259,95,46);oval(c,'#2b102a',259,94,45);
  for(let n=0;n<48;n++){
   const a=rand()*T;line(c,'#ffaf55',259+48*cos(a),95+48*sin(a),259+J(48,52)*cos(a),95+J(48,52)*sin(a));
  }
 } else if(!choose(stage,1,2,8)){
  let x=[290,0,0,326,132,0,310,365,0,112][stage],y=[108,0,0,72,87,0,109,75,0,76][stage],r=stage===0?33:stage===3?21:25;
  halo(c,x,y,r*3.5,stage===3?'#f987ee':'#ffdb77');
  oval(c,stage===3?'#ffcade':'#fff7c9',x,y,r);
  if(choose(stage,3,9)){
   oval(c,stage===3?'#e6a9d3':'#efe6b7',x-4,y+5,5,3);
   oval(c,stage===3?'#e6a9d3':'#efe6b7',x+9,y-4,3,2);
  }
 }
}
function vapour(c,w){
 if(choose(stage,5,10))return;
 // Rasterize wind-sheared cumulus in three tones with underlit edges.
 for(let n=0;n<22;n++){
  const x=J(0,w),y=J(8,stage===0?96:137),k=J(15,56),h=J(7,19);
  if(stage===0&&Math.abs(x-290)<75&&y>78&&y<124)continue;
  let a=mix(P[3],P[4],y/235),b=mix(P[4],P[2],y/180),d=mix(P[3],P[0],.29);
  let details=Array.from({length:15},()=>[J(-k,k),J(1,h),J(5,15)]);
  for(let j=-w;j<=w;j+=w){
   if(x+j<-120||x+j>w+120)continue;
   for(let m=-k;m<k;m++){
    const px=x+j+m,thickness=1-(m/k)**2;
    let hh=Math.max(...details.map(([q,s,r])=>s*Math.max(0,1-((q-m)/r)**2)))*thickness;
    const height=round(hh*.75+thickness*h*.45),base=y+round(.85*sin(m*.15)+sin(m*.06));
    rect(c,a,px,base-height,1,height);
    if(height>4)rect(c,d,px,base-height,1,height*.42+sin(m*.3));
    if(height>5)rect(c,b,px,base-1,1,1+sin(m*.14));
   }
   rect(c,b,x+j-k*1.25,y+1,k*1.7);rect(c,a,x+j+k*.1,y+3,k*.97);
  }
 }
 for(let i=0;i<50;i++)rect(c,P[4]+'ca',J(0,w),J(20,145),J(10,65));
}
function ridge(c,w,base,amp,ink,shade){
 const heights=[];
 let phase=rand()*5;
 for(let x=0;x<=w;x++){
  let a=x*T/w;
  heights.push(round(base+amp*(sin(a*3+phase)*.5+sin(a*8+1.3)*.26+sin(a*11)*.13+cos(a*19+phase)*.1+cos(a*57)*.04+sin(a*83+phase)*.03)+J(-1,1)));
 }
 for(let x=0;x<w;x++){
  let h=heights[x];rect(c,ink,x,h,1,Z-h+3);
  if(shade&&heights[(x+9)%w]>h+1){
   let d=Math.max(2,Math.min(Z-h,(base-h+amp*.4)*.6));
   rect(c,shade,x,h,1,d*.52+1.6*sin(x*.65));
  }
 }
}
function metropolis(c,w,y,layer){
 const a=P[layer?7:6],b=P[layer?8:5],glow=stage===3?'#f075c6':P[10];
 for(let x=-1;x<w;){
  const width=J(12,35),h=J(15,stage===3?105:56),top=y-h;
  rect(c,a,x,top,width,h+1);rect(c,b,x,top,4,h);
  if(rand()<.5){
   rect(c,a,x+4,top-5,width-7,5);
   rect(c,a,x+8,top-14,1,14);rect(c,glow,x+8,top-14);
  }
  if(rand()<.36&&stage===3){
   rect(c,P[10],x+1,top+5,2,h*.56);rect(c,glow,x+4,top+1,width-5,2);
  }
  for(let yy=top+5;yy<y;yy+=5)for(let xx=x+6;xx<x+width-2;xx+=4)
   if(rand()<.47)rect(c,rand()<.26?glow+'9b':b,xx,yy,2,J(1,2));
  x+=width+J(0,4);
 }
}
function cliff(c,x,y,w,h,ice=false){
 for(let j=-w;j<w;j++){
  const s=Math.abs(j/w), k=Math.max(1,h*(1-s+sin(s*14)*.063+sin(j*.68)*.05)),v=y-k;
  rect(c,j>0?P[6]:P[5],x+j,v,1,k+4);
  if(ice)rect(c,j<0?'#e4f8f1':'#97bed4',x+j,v,1,k*J(1,3)*.17);
  if(rand()<.18)rect(c,P[6],x+j,v+k*.42,1,k*.58);
 }
}
function distant(c,w){
 switch(stage){
  case 3:metropolis(c,w,Z,0);break;
  case 4:
   ridge(c,w,116,27,P[5],'#daeadf');
   for(let x=0;x<w;x+=45)cliff(c,x,Z,J(29,68),J(29,95),true);break;
  case 5:
   ridge(c,w,144,36,P[5]);ridge(c,w,160,29,P[6]);
   for(let i=0;i<85;i++){
    let x=J(0,w),y=J(89,Z);
    for(let j=y;j<Z;j++)rect(c,P[6],x+3*sin(j*.18+i),j,2);
   }break;
  case 7:for(let x=0;x<w;x+=28)oval(c,P[5],x,Z,J(25,63),J(17,36));break;
  case 8:
   ridge(c,w,134,31,P[5]);
   for(let x=98;x<w;x+=216){
    cliff(c,x,Z,88,104);
    for(let k=0;k<3;k++){
     let a=x,y=79;
     for(let i=0;i<8;i++){const z=a+J(-9,12);line(c,P[10],a,y,z,y+12);a=z;y+=12}
    }
    smoke(c,x,81,-1,true);
   }break;
  case 10: break;
  case 11:
   ridge(c,w,134,53,P[5]);ridge(c,w,163,48,P[6]);break;
  default:
   ridge(c,w,120,40,P[5],mix(P[5],P[2],.22));
   ridge(c,w,148,27,P[6]);
   if(choose(stage,0,1,2))for(let x=0;x<w;x+=J(25,55)){
    rect(c,P[6],x,J(129,145),J(12,37),38);
    let h=J(101,138),q=J(2,6);
    if(stage!==0||x<237||x>314){
     rect(c,P[6],x+7,h,q,52);rect(c,P[6],x+5,h,q+4,2);
     rect(c,P[5],x+7,h+4,q);rect(c,P[5],x+7,h+7,q);
     for(let t=0;t<3;t++)rect(c,P[5],x+2+t*4,149,2);
    }
   }
 }
}
function beacon(c,x,y){
 rect(c,P[10],x-1,y,2);lights.push([x,y,rand()*T]);
}
function lattice(c,x,y,w,h,dir=1){
 rect(c,P[7],x,y,w,2);rect(c,P[7],x,y+h,w,2);
 rect(c,P[9],x,y-1,w);
 for(let a=0;a<w-6;a+=6)line(c,P[7],x+a,y+(dir>0?1:h),x+a+6,y+(dir>0?h:1)),dir=-dir;
}
function crane(c,x,y,h,dir=1){
 const a=P[7],b=P[8],d=P[9],v=y-h;
 for(let s of [-1,1]){
  line(c,a,x+s*14,y,x+s*4,v+14,4);line(c,b,x+s*14,y,x+s*4,v+14);
  line(c,a,x+s*13,y,x-s*7,v+30,2);
  rect(c,a,x+s*14-2,y-5,9,5);
 }
 rect(c,a,x-14,v+20,28,9);
 rect(c,b,x-7,v+12,16,14);
 rect(c,a,x-4,v+14,13,10);
 rect(c,P[10],x-3,v+15,7,2);
 rect(c,a,x-1,v-9,4,22);
 line(c,a,x+1,v-9,x-25*dir,v+7);
 line(c,a,x+1,v-9,x+63*dir,v+7);
 line(c,b,x+3,v-4,x+35*dir,v+7);
 lattice(c,x-(dir>0?30:66),v+7,96,5);
 rect(c,a,x-dir*23-6,v+6,13,11);rect(c,d,x-dir*23-6,v+7,13,2);
 beacon(c,x+1,v-10);
 const mx=x+dir*53;
 rect(c,b,mx-2,v+14,1,25);rect(c,b,mx+2,v+14,1,25);
 rect(c,a,mx-2,v+39,5,4);rect(c,a,mx,v+43,1,3);rect(c,a,mx,v+46,3);
}
function hull(c,x,y,w,h,air=false){
 const a=P[7],b=P[8],d=P[9],lo=y-h;
 for(let i=0;i<h;i++){
  const r=round(i*.82);
  rect(c,i>h*.68?a:b,x+r*.72,lo+i,w-r*1.97);
 }
 rect(c,a,x-4,lo-2,w+8,4);
 rect(c,d,x-4,lo-3,w+8);
 for(let i=11;i<w-17;i+=16){
  rect(c,a,x+i,lo+3,13,round(.31*h));rect(c,rand()<.42?P[10]:d,x+i+2,lo+4,7);
 }
 let m=x+w*.38;
 for(let i=0;i<4;i++){
  const ww=round((.39-i*.062)*w),xx=m-ww/2,yy=lo-9*(i+1);
  rect(c,a,xx,yy,ww,9);rect(c,b,xx,yy,ww,2);rect(c,d,xx,yy-1,ww);
  for(let j=5;j<ww-4;j+=5)rect(c,rand()<.43?P[10]:d,xx+j,yy+3,3,2);
 }
 rect(c,a,m-9,lo-49,17,13);rect(c,d,m-9,lo-50,17,2);rect(c,a,m-1,lo-69,2,24);beacon(c,m,lo-69);
 rect(c,a,m-11,lo-63,22,2);
 for(let i of [-1,1])line(c,a,m,lo-58,m+i*26,lo-21);
 rect(c,a,m+21,lo-34,9,26);rect(c,d,m+21,lo-34,9,2);
 for(let v of [-1,1]){
  let k=x+w*(v===1?.81:.12);
  rect(c,a,k-11,lo-9,22,8);rect(c,b,k-9,lo-9,17,3);
  line(c,a,k+7*v,lo-8,k+26*v,lo-13,3);line(c,a,k+7*v,lo-4,k+26*v,lo-9);
 }
 if(air){
  for(let v=0;v<3;v++){
   let xx=x+w*(.24+v*.23);rect(c,a,xx-8,y,16,5);rect(c,P[10],xx-6,y+5,12,2);
   halo(c,xx,y+6,10,P[10]);
  }
 }
}
function smoke(c,x,y,dir,large){
 const n=large?14:8;
 for(let j=0;j<n;j++){
  const a=j/(n-1),ux=x+(j*4+sin(j*1.82)*j*.83)*dir,uy=y-8-j*5;
  let col=mix(P[3],P[0],a*.48),glow=mix(P[3],P[4],(1-a)*.32);
  for(let q=0;q<3;q++){
   let px=ux+sin(q*3*j)*j*1.45,py=uy+cos(q*5*j)*j*.59;
   oval(c,glow,px,py+1,4+j,4+round(j*.64));
   oval(c,col,px,py-1,4+j,4+round(j*.64));
  }
 }
}
function factory(c,x,y,w){
 let a=P[7],b=P[8],d=P[9];
 for(let j=0;j<5;j++){
  const px=x+J(0,w),h=J(38,102),py=y-h;
  rect(c,a,px,py,9,h);rect(c,b,px,py,4,h);rect(c,a,px-2,py-3,13,4);
  for(let k=1;k<4;k++)rect(c,d,px,py+k*7,9,3);beacon(c,px+4,py-4);
  smoke(c,px+5,py,1,false);
 }
 lattice(c,x,y-36,w,7);
 for(let i=0;i<w;i+=24){
  const h=J(20,57);
  oval(c,b,x+i+11,y-h,11,7);rect(c,a,x+i,y-h,23,h);rect(c,b,x+i+1,y-h,9,h);
  for(let j=6;j<h;j+=10)rect(c,d,x+i,y-h+j,23,1);
  rect(c,a,x+i+14,y-h+5,4,h-8);rect(c,P[10],x+i+15,y-h+7,2,6);
 }
}
function spire(c,x,y,h,w){
 const a=P[7],b=P[8],d=P[9],top=y-h;
 for(let j=0;j<h;j++){
  const u=round(w*(j<h*.22?j/h*2.6:j<h*.76?.65:1));
  rect(c,a,x-u,top+j,2*u);rect(c,b,x-u,top+j,u*.48);
 }
 for(let k=0;k<3;k++)rect(c,d,x-w*.84,top+h*.25+k*4,w*1.68);
 rect(c,d,x-1,top+h*.47,3,h*.26);rect(c,P[10],x,top+h*.48,1,h*.2);
 beacon(c,x,top);
}
function temple(c,x,y,h){
 const a=P[7],b=P[8],d=P[9];
 for(let s=0;s<=3;s++){
  let px=x+s*22,top=y-h+(s===2?18:0);
  rect(c,a,px,top,12,y-top);rect(c,b,px,top,4,y-top);rect(c,d,px,top,2,y-top);
  rect(c,b,px-3,top-5,18,7);rect(c,d,px-3,top-6,18,2);
  for(let i=0;i<8;i++)rect(c,b,px+J(-2,10),top,1,J(1,25));
 }
 rect(c,a,x-4,y-h-15,42,9);rect(c,d,x-4,y-h-15,42);rect(c,b,x-2,y-h-17,33,2);
 rect(c,a,x+61,y-h-10,20,4);rect(c,a,x-5,y-7,87,7);
}
function jungle(c,x,y){
 let a=P[7],b=P[8],d=P[9],h=J(36,78);
 for(let i=0;i<h;i++)rect(c,a,x+sin(i*.08)*3,y-i,6);
 for(let i=0;i<6;i++){
  let px=x+J(-25,25),py=y-h+J(-14,9);
  line(c,a,x,y-h*.58,px,py,3);
  oval(c,d,px,py-1,14,9);oval(c,b,px,py,15,9);oval(c,a,px,py+4,14,6);
  for(let j=0;j<4;j++)rect(c,a,px+J(-10,10),py+6,1,J(8,31));
 }
}
function skyline(c,w){
 switch(stage){
  case 0:
   hull(c,109,Z+2,192,21);crane(c,51,Z,109);crane(c,428,Z,123,-1);
   lattice(c,350,160,179,8);rect(c,P[7],375,169,9,14);rect(c,P[7],495,169,9,14);
   factory(c,574,Z,109);crane(c,748,Z,95);hull(c,819,Z,130,16);break;
  case 1: case 2:
   for(let x=0;x<w;x+=240){
    factory(c,x+17,Z,119);
    if(stage===2)spire(c,x+181,Z,135,17);else crane(c,x+201,Z,90,-1);
    lattice(c,x,Z-24,240,8);
   }break;
  case 3:metropolis(c,w,Z,1);for(let x=57;x<w;x+=199)spire(c,x,Z,J(98,153),13);break;
  case 4:
   hull(c,180,Z,194,23);hull(c,570,Z,147,19);crane(c,846,Z,126);
   for(let x=0;x<w;x+=J(46,111))cliff(c,x,Z+1,J(28,70),J(12,66),true);break;
  case 5:
   for(let x=52;x<w;x+=257){
    lattice(c,x,144,258,9);spire(c,x,Z,97,16);
    oval(c,P[7],x+94,158,52,44);oval(c,P[9],x+94,153,44,35);oval(c,P[8],x+94,154,41,32);
    for(let k=-2;k<=2;k++)rect(c,P[7],x+94+k*13,125,3,54);
    rect(c,P[7],x+52,142,87,5);rect(c,P[7],x+50,159,95,7);
    for(let k=0;k<7;k++)rect(c,P[10],x+56+k*12,161,7,2);
   }break;
  case 6:
   for(let x=20;x<w;x+=J(46,106))jungle(c,x,Z);
   factory(c,200,Z,68);factory(c,671,Z,87);break;
  case 7:
   hull(c,72,148,160,19,true);hull(c,346,113,110,14,true);
   hull(c,561,133,184,22,true);hull(c,813,149,106,16,true);break;
  case 8:
   for(let x=36;x<w;x+=172){
    spire(c,x,Z,J(48,116),18);
    for(let k=1;k<5;k++)spire(c,x+k*24,Z,J(26,49),10);
   }break;
  case 9:
   for(let x=20;x<w;x+=178){temple(c,x,Z,J(56,106));spire(c,x+124,Z,J(31,92),12)}break;
  case 10:
   hull(c,44,154,188,18,true);hull(c,544,111,124,13,true);
   for(let x=356;x<w;x+=452){
    for(let i=0;i<3;i++){
     oval(c,P[7],x,115,66-i*2,66-i*2);oval(c,P[8],x,115,61-i*2,61-i*2);
    }
    oval(c,P[9],x,115,54);c.save();c.globalCompositeOperation='destination-out';oval(c,'#000',x,115,53);c.restore();
    for(let i=0;i<8;i++){
     let a=i*T/8;
     line(c,P[7],x,115,x+cos(a)*64,115+sin(a)*64,2);beacon(c,x+cos(a)*60,115+sin(a)*60);
    }
    oval(c,P[7],x,115,14);oval(c,P[10],x,115,6);oval(c,P[7],x,115,4);
   }break;
  case 11:
   for(let x=0;x<w;x+=240){
    spire(c,x+99,Z,111,16);spire(c,x+132,Z,149,20);spire(c,x+171,Z,92,11);
    for(let k=0;k<8;k++)spire(c,x+k*30,Z,J(24,68),11);
   }break;
 }
}
function ocean(c,w,h){
 ramp(c,0,0,w,h,P[11],P[13]);
 if(stage===7){
  for(let l=1;l<=3;l++)for(let x=0;x<w;x+=15)oval(c,mix(P[11],P[12],l*.18),x,l*25,J(20,40),J(16,29));
 }else{
  for(let i=0;i<940;i++){
   const y=J(0,h),x=J(0,w),q=J(2,15)+y*.16;
   rect(c,i%4?P[13]+'48':P[12]+'5a',x,y,q);
  }
  for(let x=0;x<w;x+=J(12,36))rect(c,P[13]+'57',x,0,J(6,17),J(4,20));
 }
}
function foreground(c,w){
 const a=mix(P[7],P[13],.46),b=P[8],d=P[9];
 if(stage===7){
  for(let i=0;i<26;i++){
   let x=J(0,w),y=J(179,255),k=J(6,29);
   rect(c,'#f7faf883',x,y,k);
   rect(c,'#f7faf84a',x+12,y+2,k+14);
  }
  return;
 }
 if(choose(stage,5,6,8,9)){
  for(let x=0;x<w;x+=J(17,52)){
   const y=J(174,214);
   if(choose(stage,6,9)){
    for(let i=0;i<9;i++){
     let len=J(11,35),spread=J(-23,23),base=x+J(-6,7);
     for(let j=0;j<len;j++){
      const f=j/len,px=base+sin(f*4+i)*2.5+spread*f*f;
      rect(c,a,px,y+32-j,f<.43?4:2,2);
      if(j%5===0)rect(c,a,px+1,y+32-j,4,2);
     }
    }
    oval(c,a,x,y+38,13,11);
   }else if(stage===8){
    for(let k=-2;k<3;k++){
     const px=x+k*7,h=J(16,48),ww=J(6,13),lean=J(-15,15);
     for(let i=0;i<h;i++){
      const wid=ww*(1-i/h),left=px+lean*i/h-wid;
      rect(c,a,left,229-i,2*wid);
      if(k%2&&i>12)rect(c,b,left,229-i,wid*.52);
     }
    }
   }else{
    const y0=y+33;
    for(let k=0;k<6;k++){
     const d=J(-16,16),end=y0-J(17,38);
     line(c,a,x,y0,x+d,end+10,4);
     line(c,a,x+d,end+10,x+d,end,3);
     line(c,a,x+d,end+8,x+d+6,end+4,2);
     line(c,a,x+d+6,end+4,x+d+6,end,2);
     rect(c,b,x+d,end,3,2);
    }
    oval(c,a,x,y0+5,17,9);
   }
  }
  return;
 }
 for(let x=34;x<w;x+=J(150,217)){
  const y=J(183,211),h=H-y;
  rect(c,a,x-5,y,15,h);rect(c,b,x-4,y,4,h);
  for(let i=0;i<h;i+=17){rect(c,a,x-7,y+i,19,6);rect(c,d,x-7,y+i,18)}
  rect(c,a,x-7,y-2,19,6);rect(c,d,x-7,y-3,19);
  rect(c,a,x-1,y-11,6,10);rect(c,P[10],x,y-10,4,4);
  for(let i=0;i<2;i++)for(let k=1;k<=85;k++)
   rect(c,a,x+k,y+i*6+14+k*.69+9*sin(k*.037),2,2);
 }
}
function deck(c,w,h){
 const black='#08101f',base=mix('#142134',P[7],.3),plate=mix('#35465b',P[9],.22),shine=mix('#8095a0',P[9],.34);
 rect(c,black,0,0,w,h);
 for(let i=0;i<w;i+=32){
  rect(c,base,i,0,31,h);
  rect(c,plate,i,3,30,5);rect(c,shine,i,3,30);rect(c,black,i+3,5,23,2);
  rect(c,shine,i+6,5,6);rect(c,shine,i+21,5,4);
  rect(c,plate,i,12,31,h-13);
  rect(c,base,i+1,13,29,h-15);rect(c,black,i+3,15,25,h-18);
  if(i%64===0){
   for(let k=0;k<5;k++)rect(c,plate,i+6,17+k*4,19,2);
  }else{
   line(c,plate,i+2,14,i+27,39,3);
   line(c,plate,i+2,39,i+27,14,3);
   line(c,shine,i+2,13,i+27,38);
   rect(c,black,i+11,22,10,10);rect(c,plate,i+12,23,8,8);
   rect(c,shine,i+14,25,4,3);
  }
  for(let j=0;j<3;j++){
   const y=43+j*8;rect(c,black,i,y,32,7);rect(c,plate,i,y+1,32,4);rect(c,shine,i,y+1,32);rect(c,base,i+7,y,5,7);
  }
  rect(c,shine,i,10,31);
  for(let j of [0,28])rect(c,shine,i+j,12,2,2);
 }
}
function load(i){
 stage=i;P=palettes[i];seed=911+379*i;lights=[];
 sky=paint(W,Z+1,heavens);clouds=paint(680,Z,vapour);seed=46281+i*5931;range=paint(720,Z+2,distant);
 works=paint(960,Z+3,skyline);water=paint(512,H-Z,ocean);
 near=paint(720,H,foreground);tile=paint(128,96,deck);
}
function bg(c,i,x,t){
 if(stage!==i)load(i);cam=x;c.save();c.imageSmoothingEnabled=false;
 c.drawImage(sky,0,0);repeat(c,clouds,x*.043+t*(stage===1?8:1.55));
 repeat(c,range,x*.12);
 if(choose(i,0,4,5,7,9)){
  for(let k=0;k<9;k++){
   let q=((138+t*(i===5?12:21)+k*11-x*.15)%610+610)%610-20;
   let r=63+sin(t*.71+k*.29)*6+Math.abs(4-k)*3+(i===5?30:0),wing=round(sin(t*7+k)*1.65);
   if(i===5){rect(c,P[7],q,r,5,2);rect(c,P[7],q-1,r-1,1,4)}
   else{line(c,P[7],q,r,q-3,r+wing);line(c,P[7],q,r,q+3,r+wing)}
  }
 }
 const tx=x*.274;repeat(c,works,tx);
 for(const [u,v,z] of lights){
  let px=((u-Math.floor(tx))%960+960)%960;
  if(px>W+2||sin(t*3+z)<.45)continue;
  rect(c,'#ffe3be',px-1,v,3);rect(c,P[10]+'66',px-2,v-1,5,3);
 }
 repeat(c,water,x*.324,Z);
 if(!choose(i,7,10)){
  for(let m=0;m<52;m++){
   const y=Z+(m*m*13%56)+sin(t*2+m)*1.3;
   let q=(((m*97+sin(t*1.7+m)*5-x*.339)%510)+510)%510-15;
   rect(c,m%4?P[12]+'95':P[12],q,y,2+(m*7)%12);
  }
  if(choose(i,0,3,4,8,9,11)){
   let sun=[290,0,0,326,132,0,0,0,111,112,0,259][stage];
   for(let j=0;j<32;j++){
    const d=sin(j*5+t*1.5)*18,ww=18+cos(j*27+t*2)*12;
    rect(c,(i===0?'#ffb467':P[4])+(j<17?'c9':'8b'),sun+d-ww/2,Z+1+round(j*1.21),ww);
   }
  }
 }
 repeat(c,near,x*.59);
 if(choose(stage,0,4,7))rect(c,P[2]+'0c',0,131,W,111);
 c.restore();
}
function floor(c,i,p,t){
 if(stage!==i)load(i);
 const y=round(p.y),w=round(p.x+p.w)-round(p.x),isGround=p.kind==='ground';
 const h=isGround?Math.max(12,H+3-y):p.h||14;
 if(w<=0)return;
 const a='#070f1c',b='#1e3043',d='#435a69',e='#8aabb3';
 const edge=({lift:'#52fcff',crumble:'#ff8441',bounce:'#8ef464'})[p.kind]||(stage===4?'#a5ecff':'#f7bc56');
 const cap=Math.min(21,Math.floor(w*.25));
 c.save();c.translate(round(p.x),y);c.imageSmoothingEnabled=false;
 if(p.shake)c.translate(round(sin(t*83)*2*p.shake),0);
 rect(c,a,0,-1,w,h+1);
 const start=Math.max(0,Math.floor((cam-p.x-5)/128)*128),end=Math.min(w,cam+W-p.x+8);
 for(let k=start;k<end;k+=128){
  let n=Math.min(w-k,128),m=Math.min(96,h);
  c.drawImage(tile,0,0,n,m,k,0,n,m);
  for(let j=0;j<n-17;j+=32){
   rect(c,b,k+j,0,2,3);rect(c,e,k+j+3,2,9);
  }
 }
 rect(c,edge,0,0,w,2);rect(c,'#ffefd1',0,0,w);
 for(let k=start;k<end;k+=32)rect(c,a,k,0,2,2);
 for(let x of [0,w-cap]){
  rect(c,a,x,2,cap,8);
  for(let n=0;n<cap-5;n+=6)line(c,edge,x+n,7,x+n+4,3,2);
  rect(c,d,x,9,cap);rect(c,edge,x,10,cap*.45);
  if(isGround){
   let px=x? w-5:0;
   rect(c,a,px,11,5,h-11);rect(c,d,px+1,11,3,h-11);
   for(let v=15;v<h;v+=12)rect(c,b,px,v,5,4);
  }
 }
 if(isGround){
  for(let k=start;k<end-17;k+=32){
   if(k<12||k>w-19)continue;
   if(i===4){
    for(let q=0;q<6;q++){
     let h=3+round((sin((k+q*21)*.4)+1)*6);
     rect(c,'#9bd8fa',k+q*4,2,2,h);rect(c,'#d4fdff',k+q*4,1,1,h+2);
    }
   }else if(choose(i,6,9)){
    rect(c,'#527349',k-4,3,13,4);
    for(let q=0;q<5;q++){
     let h=4+round((sin((k+q*31)*.6)+1)*5);
     rect(c,q%2?'#829447':'#5a783b',k+q*2,3,1,h);
    }
   }else if(choose(i,3,5,10,11)){
    rect(c,P[10],k-4,5,9,1);rect(c,P[10]+'77',k-4,6,8);
   }else if(choose(i,2,8)){
    for(let l=0;l<4;l++)rect(c,l===2?'#ffa02e':'#d44e25',k-8+l*4,13,2,3+2*l);
   }else if(choose(i,1,7)){
    rect(c,a,k-1,1,6,6);rect(c,'#b5d8ec',k+1,2,2,4);
   }
  }
 }
 if(!isGround){
  rect(c,a,0,h-2,w,2);rect(c,d,2,h-3,w-4);
  if(p.kind==='lift'){
   for(let j of [5,w-14]){
    rect(c,a,j,h,10,3);rect(c,edge,j+1,h+2,8);
    rect(c,'#42fafa8c',j+2,h+3,6,3+sin(t*26)*2);rect(c,'#eeffff',j+4,h+3,2,3);
   }
  }else if(p.kind==='bounce'){
   for(let x=w/2-8;x<w/2+12;x+=8){line(c,edge,x-3,7,x,4);line(c,edge,x,4,x+3,7)}
   rect(c,edge,4,h-3,w-8,2);
  }else if(p.kind==='crumble'){
   for(let x=18;x<w-8;x+=25){line(c,a,x,0,x-4,6,2);line(c,a,x-4,6,x+1,12,2)}
  }else if(w>=53){
   for(let j of [w*.2,w*.8-6]){rect(c,a,j,h,8,2);rect(c,'#80e1e8',j+2,h,4)}
  }
 }
 c.restore();
}
function front(c,i,x,t){
 c.save();
 if(i===1){
  for(let k=0;k<74;k++){
   let u=((k*71-x*.84-t*78)%500+500)%500,v=(k*31+t*262)%290-15;
   line(c,'#d2f4ff62',u,v,u-3,v+9);
  }
  const flash=(t+1.27)%8;
  if(flash<.078||flash>.18&&flash<.23)rect(c,'#d9f5ff29',0,0,W,H);
 }else if(choose(i,2,4,5,6,7,8,11)){
  const snow=i===4,sparks=choose(i,2,8,11),bubble=i===5;
  for(let k=0;k<(snow?51:24);k++){
   let u=((k*47-x*.8+sin(t*1.53+k)*8+t*(snow?-13:6))%500+500)%500;
   let v=((k*71+t*(snow?26:i===7?-6:sparks?-35:-16)*(1+k%4*.13))%290+290)%290-10;
   if(bubble&&k%4===0){rect(c,'#a4ecff67',u,v,2);rect(c,'#a4ecff67',u-1,v+1,1,2);rect(c,'#a4ecff67',u+2,v+1,1,2);rect(c,'#a4ecff67',u,v+3,2)}
   else rect(c,sparks?'#ffac58bf':snow?'#e9faffae':P[10]+'86',u,v,k%4===0?2:1,sparks?2:1);
  }
 }
 c.restore();
}
window.Scene={bg,floor,front};
})();
