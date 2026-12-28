/* BREAKWATER / combat effects. Timed from the simulation clock. */
(()=>{
'use strict';
const {sin,cos,round:R,floor:F,max,min,PI}=Math,tau=PI*2;
const K='#080f20',N='#182339',U='#30435a',M='#5d778e',H='#98b9c9',W='#fffef1',T='#ff3244',O='#ff7524',Y='#ffbe30',J='#fff691',A='#69f7ff',G='#39ffa6';
function q(c,col,x,y,w=1,h=1){c.fillStyle=col;c.fillRect(R(x),R(y),w,h)}
function d(c,col,x,y,a,b=a){
 a=R(a);b=R(b);x=R(x);y=R(y);c.fillStyle=col;
 for(let i=-b;i<=b;i++){let k=F((a+.4)*Math.sqrt(1-i*i/((b+.35)*(b+.35))));c.fillRect(x-k,y+i,2*k+1,1)}
}
function l(c,col,x,y,X,Y,w=1){
 let n=max(1,R(max(Math.abs(X-x),Math.abs(Y-y))));c.fillStyle=col;
 for(let i=0;i<=n;i++)c.fillRect(R(x+(X-x)*i/n)-F(w/2),R(y+(Y-y)*i/n)-F(w/2),w,w)
}
function start(c,x,y){c.save();c.translate(R(x),R(y));c.imageSmoothingEnabled=false}
function sheet(w,h){
 if(typeof OffscreenCanvas==='function')return new OffscreenCanvas(w,h);
 let z=document.createElement('canvas');z.width=w;z.height=h;return z
}
const burst=sheet(64*16,64),fire=burst.getContext('2d');
for(let i=0;i<16;i++){
 const c=fire,u=i/16,rise=F(u*11),k=min(1,u*4+.2),R0=R(14*k);
 start(c,32+64*i,32);
 if(i>3) {
  c.globalAlpha=min(1,1.52*(1-u));
  for(let n=0;n<9;n++){
   const a=n*2.4,x=R(cos(a)*(6+u*7)),y=R(sin(a)*8-rise),z=R(2+sin(PI*u)*4+n%3);
   d(c,N,x,y,z);d(c,U,x,y-1,z-1);d(c,n%2?M:'#79505a',x-1,y-2,z-2);if(i<11)d(c,'#c05b33',x-1,y+1,z-2,2)
  }
  c.globalAlpha=1
 }
 for(let n=0;n<12;n++){
  let a=n*2.4,x=cos(a),y=sin(a),a1=R0+R(6*u)+n%6,b=max(2,a1-9+R(u*9));
  if(i<10)l(c,n%2?Y:O,x*b,y*b,x*a1,y*a1,2);
  if(i+n%5<15){q(c,n%2?J:Y,x*(a1+3),y*(a1+3)+u*6,2,1);q(c,O,x*a1,y*a1+u*6)}
 }
 if(i<12){
  const s=max(1,R(R0*(1-u*1.23)));
  d(c,'#7e2129',0,1,s+1);d(c,T,0,0,s);
  for(let n=0;n<9;n++){
   const a=n*2.4,x=R(cos(a)*(s-1)),y=R(sin(a)*(s-1)),z=R(1+(1-u)*4+n%3);
   d(c,'#a1282c',x,y,z);d(c,O,x,y-1,z-1);d(c,Y,x,y-2,z-2)
  }
  d(c,Y,0,0,s);d(c,J,-1,-1,max(1,s-2));d(c,W,0,0,max(1,s-4));
  if(i<5){l(c,W,-5,0,6,0,3);l(c,W,0,-6,0,6,3);q(c,J,-16,0,33);q(c,W,-10,0,20)}
 }
 c.restore()
}
function explosion(c,o){
 const i=F((o.t||0)*16/.42);if(i>15||i<0)return;
 const s=R(32*(o.size||1));start(c,o.x,o.y);c.drawImage(burst,i*64,0,64,64,-s,-s,s*2,s*2);c.restore()
}
function bullet(c,o){
 const a=o.ang||0,x=-cos(a),y=-sin(a),color=o.id===1?'#ff8250':'#3fe6ff',u=o.age||0;
 start(c,o.x,o.y);
 const line=(col,b,e,w)=>l(c,col,b*x,b*y,e*x,e*y,w);
 if(o.w==='F'){
  let z=max(3,min(8,R((o.r||3)+u*7)));
  for(let i=3;i>=0;i--){
   let f=sin(u*45+i*2)*i*.83,X=x*4*i-y*f,Y=y*4*i+x*f,k=max(1,z-i);
   d(c,i%2?'#ec3627':'#ff6921',X,Y,k);d(c,i===0?J:Y,X,Y,k-1)
  }
  d(c,W,0,0,1);q(c,Y,x*9-y*6,y*9+x*6,2,2)
 }else if(o.w==='L'){
  const len=min(37,8+F(u*760));
  line('#144496',0,len,5);line('#26b2ff',0,len-2,3);line(A,0,len-3,2);line(W,0,len-5,1);
  d(c,A,0,0,3);d(c,W,0,0,2)
 }else if(o.w==='S'){
  line('#871e35',0,5,4);line(O,0,5,3);line(J,0,3,2);q(c,W,0,0,2,2)
 }else{
  const m=o.w==='M',col=m?'#cf83ff':color;
  line(m?'#552f92':'#234058',0,m?8:7,4);line(col,0,m?8:7,3);line(W,0,5,1);q(c,W,-1,-1,2,2)
 }
 c.restore()
}
function orb(c,o,t){
 const r=max(2,R(o.r||3)),pulse=sin(t*23+o.x*.05)>0;
 start(c,o.x,o.y);
 d(c,K,0,0,r+2);d(c,pulse?J:'#ffab35',0,0,r+1);d(c,o.color||T,0,0,r);d(c,W,0,0,max(1,r-2));
 if(pulse&&r>=4){q(c,W,-r+1,-2,2);q(c,W,-r+2,-3)}
 c.restore()
}
const colors={rocket:T,steam:'#d2f4ff',flame:O,acid:'#abf232',grid:'#da72ff',bolt:'#72edff'};
function trap(c,z,t){
 const width=max(5,R(z.span||20)),h=R(z.h||38),L=-F(width/2),Rr=L+width-1,col=colors[z.type]||T;
 const time=z.age??t;
 start(c,z.x,z.y);
 q(c,K,L-1,-2,width+2,6);q(c,U,L,-1,width,4);q(c,H,L,1,width);
 for(let x=L+2;x<Rr-1;x+=4){q(c,K,x,-1,2,4);q(c,z.warn?T:z.active?col:M,x,-1,2)}
 for(let x of [L,Rr-1]){q(c,K,x-1,-4,4,6);q(c,U,x,-3,2,4);q(c,z.warn?T:z.active?col:H,x,-3,2)}
 if(z.warn){
  let blink=sin(t*30)>0,fg=blink?J:T;
  c.globalAlpha=blink?.24:.13;q(c,T,L,-h,width,h);c.globalAlpha=1;
  for(let x of [L,Rr]){
   for(let y=0;y<h;y+=7)q(c,fg,x,-h+y,1,min(4,h-y));
   q(c,fg,x===L?x:x-4,-h,5,2)
  }
  for(let y=0;y<h-17;y+=15){
   let Y=-((y+F(time*40))%max(1,h-16))-3;
   for(let s of [-1,1])l(c,T,0,Y,s*4,Y+(z.type==='rocket'?-3:3),2)
  }
  let Y=-h+7;
  d(c,K,0,Y,7);d(c,fg,0,Y,6);q(c,K,-1,Y-4,3,5);q(c,K,-1,Y+2,3,2)
 }
 if(!z.active||z.type==='rocket'){c.restore();return}
 c.globalAlpha=.26;q(c,col,L,-h,width,h);c.globalAlpha=1;
 c.beginPath();c.rect(L,-h,width,h);c.clip();
 if(z.type==='steam'){
  for(let i=0;i<10;i++){
   let k=((time*2.5+i*.173)%1),x=R(sin(i*17+time*3)*(width*.27)),y=-R(k*h),f=max(2,min(11,R(width*(.15+k*.2))));
   c.globalAlpha=.98-.53*k;d(c,'#83a2b9',x,y,f);d(c,'#c6e5ef',x,y-1,f-1);d(c,W,x-1,y-1,max(1,f-3))
  }
  c.globalAlpha=1;for(let x=L+3;x<Rr;x+=6)q(c,W,x,-R(h*.35),1,R(h*.35));
 }else if(z.type==='flame'){
  for(let x=L;x<=Rr;x+=3){
   let s=.78+.22*sin(t*21+x*2.8),a=R(h*s),b=R(a*.74),f=R(a*.33);
   q(c,T,x,-a,4,a);q(c,O,x,-a+3,3,a);q(c,Y,x,-b,4,b);q(c,J,x,-f,4,f);
   q(c,W,x,-R(f*.6),3,f);q(c,Y,x,-((F(t*94)+x*x)%h),2,3)
  }
 }else if(z.type==='acid'){
  for(let x=L;x<=Rr;x+=2){
   let y=-h+R(2+sin(t*7+x*.4)*2);
   q(c,'#378732',x,y,2,h);q(c,'#68c51b',x,y,2,R(h*.65));q(c,col,x,y,2,4);q(c,W,x,y,2)
  }
  for(let i=0;i<width/4;i++){
   let x=L+F((i*11+3)%width),y=-((F(t*27+i*7))%h);d(c,col,x,y,1+i%3);q(c,W,x-1,y-1)
  }
 }else if(z.type==='grid'){
  for(let x=L;x<=Rr;x+=7){q(c,'#8634ba',x,-h,3,h);q(c,col,x+1,-h,1,h)}
  for(let y=0;y<h;y+=9){q(c,col,L,-h+y,width,2);q(c,W,L,-h+y,width)}
  let y=-R((time*68)%h);q(c,col,L,y-1,width,5);q(c,W,L,y,width,2);
 }else{
  for(let m=0;m<2;m++){
   let x=0,y=-h;
   for(let i=1;i<=8;i++){
    let X=R(sin(F(time*31)+i*16.27+m*4)*width*.44),Y=-h+R(h*i/8);
    l(c,'#0e83f4',x,y,X,Y,5);l(c,col,x,y,X,Y,3);l(c,W,x,y,X,Y);
    x=X;y=Y
   }
  }
 }
 c.restore()
}
function box(c,b){
 start(c,b.x,b.y);const flash=b.flash>0;
 q(c,K,-11,-22,22,22);q(c,'#663438',-10,-21,20,20);q(c,'#b96229',-9,-20,18,17);
 q(c,Y,-9,-20,18,2);q(c,'#6a3626',-9,-16,18,13);q(c,K,-8,-15,16,11);
 for(let s of [-1,1]){
  let x=s===1?6:-9;
  q(c,U,x,-21,3,20);q(c,H,x,-21,3,2);q(c,M,x,-18,2,15);q(c,W,x,-20);q(c,K,x,-4,3);
  for(let y of [-21,-6]){q(c,U,x-1,y,5,5);q(c,H,x-1,y,5);q(c,K,x+1,y+2)}
 }
 q(c,M,-5,-19,10);q(c,O,-4,-20,7,2);q(c,J,-3,-20,5);
 for(let x of [-4,-1,2]){q(c,Y,x,-12,2,6);q(c,J,x,-13,2,2);q(c,O,x,-8,2,2)}
 if(b.hp<=1){l(c,K,-7,-20,-1,-16,2);l(c,K,-1,-16,-3,-12);l(c,K,7,-4,2,-7)}
 if(flash){c.globalAlpha=.75;q(c,W,-11,-22,22,22)}
 c.restore()
}
function beacon(c,m,t){
 start(c,m.x,m.y);const col=m.active?G:A,f=R(sin(t*6));
 q(c,K,-8,-5,16,5);q(c,U,-7,-4,14,3);q(c,H,-6,-4,12);
 q(c,K,-3,-33,6,30);q(c,M,-2,-31,4,27);q(c,H,-2,-30,1,26);q(c,N,1,-29,1,25);
 for(let i=0;i<3;i++){q(c,K,-4,-7-i*5,8,3);q(c,col,-3,-6-i*5,6)}
 q(c,K,-1,-38,2,10);q(c,H,0,-37,1,5);
 d(c,K,0,-38,2);q(c,sin(t*8)>0?W:col,-1,-39,2,2);
 d(c,K,0,-26,9);d(c,M,0,-26,8);d(c,N,0,-26,7);d(c,m.active?'#116747':'#12566f',0,-26,6);
 q(c,col,-5,-28,11,4);q(c,col,-2,-31,4,11);q(c,W,-4,-27,9,2);q(c,W,-1,-30,2,9);
 for(let s of [-1,1]){
  q(c,col,s*11,-28,1,5);if(f>0||m.active)q(c,col,s*13,-29,1,7);
  if(m.active){let y=-((F(t*16)+(s>0?12:1))%20)-5;q(c,col,s*8,y,3);q(c,col,s*8+1,y-1,1,3)}
 }
 c.restore()
}
window.FX=Object.freeze({explosion,bullet,orb,trap,box,beacon})
})();
