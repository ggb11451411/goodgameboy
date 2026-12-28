import {WIDTH,center,escortX} from './lanes.js?v=ir3'
import {rect} from './rect.js'
import {clamp,rng,WPN,ALLY} from './mission.js'
const {abs,min,max,round,sin,cos,PI,floor,random:R}=Math
const atlas=new Image(),land=new Image(),fx=new Image()
function img(img,url){return new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src=url})}
export async function load(tank){
 await Promise.all([img(atlas,'/rush-core/atlas.webp'),img(land,tank?'/ironrush/fjord.webp':'/deadshift/route.webp'),img(fx,'/deadshift/assets/fx.webp')])
}
function off(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function spot(rgb,shade=false){
 let im=off(96,96),c=im.getContext('2d'),s=c.createRadialGradient(48,48,0,48,48,48)
 s.addColorStop(0,'rgba('+rgb+',1)');s.addColorStop(shade?.56:.28,'rgba('+rgb+',.65)');s.addColorStop(1,'rgba('+rgb+',0)')
 c.fillStyle=s;c.fillRect(0,0,96,96);return im
}
const black=spot('9,8,13',true),flare=spot('255,146,30'),frost=spot('64,203,255'),fog=spot('255,229,185')
function grad(c,y,h,...stops){const s=c.createLinearGradient(0,y,0,y+h);stops.forEach((st,i)=>s.addColorStop(i/(stops.length-1),st));return s}
function line(c,x,y,X,Y,col,w){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function disk(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()}
function path(c,fill,...pts){c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fillStyle=fill;c.fill()}
function rectR(c,x,y,w,h,col,r=4){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function shadow(c,x,y,w,h){c.drawImage(black,x-w*.46,y-h*.5,w,h)}
function label(c,s,x,y,h,col='#fff',border=3,stroke='#101524ed',width=1000,weight=1000){
 c.font=weight+' '+round(h)+'px "Arial Black",Arial,"Noto Sans CJK SC",sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 if(border){c.lineWidth=border;c.strokeStyle=stroke;c.strokeText(s,x,y+h*.04,width)}
 c.fillStyle=col;c.fillText(s,x,y,width)
}
function sprite(c,k,x,y,h,w=0){
 const [a,b,u,v,p]=rect[k];if(!w)w=h*u/v;c.drawImage(atlas,a,b,u,v,x-(p?p*w/u:w/2),y-h,w,h)
}
function effect(c,i,x,y,r){
 let w=fx.width/4;c.drawImage(fx,(i%4)*w+1,Math.floor(i/4)*w+1,w-2,w-2,x-r,y-r,r*2,r*2)
}
function shadowed(c,k,x,y,h,w=0){shadow(c,x+2,y,(w||h*.85)*1.38,h*.35);sprite(c,k,x,y,h,w)}
function deck(){
 let cv=off(1152,1650),c=cv.getContext('2d'),r=rng(70)
 c.fillStyle='#86888c';c.fillRect(0,0,1152,1650)
 let pixels=c.getImageData(0,0,1152,1650),d=pixels.data
 for(let i=0;i<d.length;i+=4){
  let x=i/4%1152,dist=abs(x-576)/576,v=(r()-.5)*37+sin(x*.047)*1.9-dist**9*42+sin(x*.012)*3
  d[i]+=v;d[i+1]+=v+.5;d[i+2]+=v+8
 }
 c.putImageData(pixels,0,0)
 for(let k=0;k<1650;k+=330){
  c.fillStyle='#34394299';c.fillRect(0,k,1152,3);c.fillStyle='#eae6d866';c.fillRect(0,k+4,1152,2)
  for(let i=0;i<2;i++){let x=i?1118:34;c.fillStyle='#d2dad5ad';c.fillRect(x-4,k,8,330);c.fillStyle='#ffd37ec4';c.fillRect(x+(i?7:-11),k,4,330)}
 }
 for(let k=0;k<1650;k+=165){
  c.fillStyle='#efeedea8';for(let i=0;i<2;i++)c.fillRect((i?768:384)-3,k,6,86)
 }
 for(let i=0;i<2700;i++){
   let u=r()*1152;c.fillStyle=r()<.5?'#38393e14':'#f4f2d912';c.fillRect(u,r()*1650,r()*5,r()*130)
 }
 for(let i=0;i<15;i++){
  let u=r()*1030+60,v=r()*1650
  for(let j=0;j<18;j++){let x=u+r()*17-6,y=v+r()*24-8;line(c,u,v,x,y,'#22273849',1+r()*2);u=x;v=y}
 }
 for(let i=0;i<4;i++){
  let u=r()*1000+50,v=r()*1200
  for(let j=0;j<4;j++){c.beginPath();c.moveTo(u+j*3,v);c.quadraticCurveTo(u+j*3+30,v+210,u+j*3+153,v+358);c.strokeStyle='#24263122';c.lineWidth=3;c.stroke()}
 }
 return cv
}
const shotColors=['#ffd571','#ffb930','#ffe998','#99f9ff','#ffb22b','#8cfaff','#ffe4a4','#ffe99e','#fd8854','#3ad9ff']
export class Scene{
 constructor(cv,tank){
  this.cv=cv;this.c=cv.getContext('2d',{alpha:false});this.tank=tank;this.terrain=tank?deck():land;this.time=0;this.reset()
  this.resize()
 }
 reset(){this.effects=[];this.words=[];this.kick=0;this.flash=0;this.tint=0;this.shake=true;this.lastDust=0;this.prevGate=0}
 resize(){
  let w=this.w=this.cv.clientWidth,h=this.h=this.cv.clientHeight
  let r=this.ratio=clamp(min(devicePixelRatio||1,2,Math.sqrt(2440000/w/h)),.75,2)
  this.cv.width=round(w*r);this.cv.height=round(h*r)
  this.wide=w>h*1.04;this.u=min(w/410,h/790);this.v=clamp(this.u,.75,1.6)
  this.rw=min(w*(this.tank?.987:.948),h*(this.tank?1.24:.96))
  this.floor=h*(this.wide?.804:.763)
  this.k=(this.tank?1.03:.76)/150;this.sy=(this.floor+(this.wide?-.017:.041)*h)*(1+this.k*151)/151
  this.c.imageSmoothingEnabled=true
  this.c.imageSmoothingQuality='low'
  this.gateCache=new Map()
 }
 project(x,z){let p=1/(1+this.k*z);return [this.w/2+x*.01*this.rw*p,this.floor-z*this.sy*p,p]}
 Y(z){return this.floor-z*this.sy/(1+this.k*z)}
 emit(k,a){
  let v=this.effects
  const fx=(kind,d,data)=>{v.push({kind,d,t:0,...data})}
  const sparks=(x,z,n,ice=false,large=false)=>{
   for(let i=0;i<n;i++)fx('fleck',.23+R()*.38,{x,z,xs:(R()-.5)*28,zs:(R()-.4)*14,h:3+R()*12,ice,large})
  }
  switch(k){
   case 'pop':
    if(a.big||this.time-this.prevGate>.16){this.words.push({...a,d:a.big?.96:.6,t:0});this.prevGate=this.time}
    break
   case 'beam':{
    let kind=a.kind
    if(a.target||R()<.4)fx('trace',kind===3?.16:kind===5?.21:.096,{...a,style:kind,kind:'trace'})
    break
   }
   case 'kill':
    if(!this.tank||R()<.24){
     fx('dead',.37,{x:a.x,z:a.z,key:'z'+a.t+0,spin:(R()-.5)*3})
     sparks(a.x,a.z,3,a.frost>0)
    }break
   case 'pass':this.kick=max(this.kick,a.n<0?5:1.5);sparks(a.x,2,14,!a.hot);fx('ring',.31,{x:a.x,z:2,r:min(a.w,18),ice:!a.hot});break
   case 'chips':
    for(let i=0;i<7;i++)fx('tile',.35+R()*.3,{x:a.x+R()*23-11.5,z:a.z,xs:30*(R()-.5),zs:6+R()*28,scale:1+2.75*R(),spin:9*(R()-.5)})
    break
   case 'reward':this.kick=5;sparks(a.x,a.z,25,true,true);fx('blast',.49,{x:a.x,z:a.z,r:21,ice:true});break
   case 'cast':this.kick=7;this.flash=.27;fx('ring',.63,{x:a.ice?0:a.x,z:15,r:a.ice?115:15,ice:a.ice});break
   case 'hurt':this.kick=8;this.tint=.55;break
   case 'evolve':this.kick=6;this.flash=.29;fx('ring',.5,{x:a.x,z:2,r:15});break
   case 'boss':this.kick=6;break
   case 'boom':
    if(a.r>10||R()<.45){
     if(a.salvo){
      for(const dz of [-11,0,11])fx('blast',.42,{x:a.x,z:a.z+dz,r:14})
     }else fx('blast',a.r>10?.48:.27,a)
     if(a.r>10){sparks(a.x,a.z,13,a.ice);this.kick=max(this.kick,a.r>20?4:2)}
    }
    break
  }
  if(v.length>320)v.splice(0,v.length-320)
 }
 advance(dt,g){
  this.time+=dt;this.kick*=Math.exp(-dt*10);this.tint=max(0,this.tint-dt*1.9);this.flash=max(0,this.flash-dt*1.3)
  const scroll=g.mode==='run'?(g.boss?.21:1)*dt*g.speed:0
  for(let a of [this.effects,this.words])for(let j=a.length-1;j>=0;j--){
    let f=a[j];f.t+=dt
    if(f.t>f.d){a.splice(j,1);continue}
    if(f.kind!=='trace'&&f.kind)f.z-=scroll
  }
  if(scroll&&this.time-this.lastDust>.05){
    this.lastDust=this.time
    for(let s of [-1,1])this.effects.push({kind:'dust',d:.54,t:0,x:g.x+s*(this.tank?6:3),z:this.tank?-5:-2,sg:s})
  }
 }
 ground(g){
  const c=this.c,W=this.w,H=this.h,t=this.time,sw=this.rw,bridge=this.tank
  let road=this.terrain,pos=g.distVis,repeat=bridge?135:242
  if(bridge){
    let m=max(W/land.width,H/land.height)*1.26,a=land.width*m,b=land.height*m
    c.drawImage(land,(W-a)*.5+sin(.008*pos)*(a-W)*.17,(H-b)*.5+sin(pos*.005-.8)*(b-H)*.43,a,b)
  }else{c.fillStyle='#936948';c.fillRect(0,0,W,H)}
  let inc=max(2,round(H/225))
  if(bridge&&this.k===0&&this.sy>0){
   // On a flat projection one texture tile spans a constant height.
   const span=repeat*this.sy,phase=(this.floor+pos*this.sy)%span
   for(let y=phase-span;y<H;y+=span){
    const top=round(y*this.ratio)/this.ratio
    c.drawImage(road,(W-sw)*.5,top,sw,round((y+span)*this.ratio)/this.ratio-top)
   }
  }else for(let y=0;y<H;y+=inc){
    let z=(this.floor-y)/(this.sy-(this.floor-y)*this.k),z1=(this.floor-y-inc)/(this.sy-(this.floor-y-inc)*this.k)
    let p=1/(1+this.k*(z+z1)*.5),w=sw*p*(bridge?1:2.94),xx=(W-w)*.5
    let sy=(((1-(z+pos)/repeat)%1+1)%1)*road.height,dh=min((z-z1)/repeat*road.height+.66,road.height-sy)
    if(bridge||w>=W-1)c.drawImage(road,0,sy,road.width,max(.01,dh),xx,y,w,inc+.65)
    else {
     let middle=w*.5,side=(W-middle)*.5
     c.drawImage(road,0,sy,road.width*.25,max(.01,dh),0,y,side+1,inc+.6)
     c.drawImage(road,road.width*.25,sy,road.width*.5,max(.01,dh),side,y,middle+.8,inc+.6)
     c.drawImage(road,road.width*.75,sy,road.width*.25,max(.01,dh),side+middle,y,side+1,inc+.6)
    }
  }
  if(g.level%3!==0){
   c.fillStyle=bridge?['','#b2dfff22','#102f5250'][g.level%3]:['','#5024433d','#29191341'][g.level%3]
   c.fillRect(0,0,W,H)
  }
  for(let side of [-1,1]){
   const start=floor((pos-35)/13),end=floor((pos+202)/13)
   const px=(q,d=50)=>W*.5+side*d*sw*.01/(1+q*this.k)
   for(let i=end;i>=start;i--){
    let z=i*13-pos,y=this.Y(z),p=1/(1+z*this.k),u=sw*p/100
    const seed=Math.imul((i+650)*(side+5),15733)>>>0
    if(bridge){
     if(i%2===0){
      let w=(i%3===0?62:42)*u,tx=px(z,74+seed%25)
      sprite(c,seed%7>2?'p8':'p6',tx,y+u*26,w,w*.72)
     }
     if(i%8===0){
      let x=px(z,57),ht=u*34
      c.save();c.translate(x,y);c.scale(side,1)
      c.fillStyle='#192736';c.fillRect(-u*3,-ht,u*6,ht+u*8)
      c.fillStyle='#e27629';c.fillRect(-u*2.7,-ht,u*4.3,ht+u*8)
      c.fillStyle='#533421';c.fillRect(0,-ht,u*.6,ht)
      for(let j=1;j<5;j++){c.fillStyle='#533829';c.fillRect(-u*3,-ht+u*j*9,u*6,u)}
      c.drawImage(flare,-u*6,-ht-u*6,u*12,u*12);disk(c,0,-ht,u*.92,'#ffd86c');c.restore()
     }
     const yd=this.Y(z-13),a=px(z),b=px(z-13)
     path(c,'#303944',a,y-u*1.9,b,yd-u*1.9,b,yd+u*1.2,a,y+u*1.2)
     line(c,a,y-2*u,b,yd-2*u,'#e9e5d5',u*.85)
     line(c,a,y-u*.75,b,yd-u*.75,i%2?'#e9a543':'#252834',u*1.04)
     c.fillStyle='#25323b';c.fillRect(a-.65*u,y-4.4*u,u*1.3,u*4);c.fillStyle='#e1edf2';c.fillRect(a-.48*u,y-4.3*u,u*.84,u*.9)
    }else{
     let key=[0,1,3,2,5,3,4,1,4,3,2,1,3,1,2,4,1][Math.abs(i*7+side*6+floor(g.level/3))%17]
     let x=px(z,61+seed%9)
     if(this.wide){
      let x2=px(z,100+seed%32)
      if(i%2===0)shadowed(c,'p'+(seed%9<5?3:1),x2,y,u*(18+seed%30))
     }
     if(i%2===0||key===3){
      let h=u*[16,39,12,11,26,21][key]
      shadow(c,x+h*.04,y-.02*h,h*(key===1?.54:1.15),h*.17);sprite(c,'p'+key,x,y,h)
     }
     if(i%3!==1){
      let a=px(z,53),d=px(z-13,53)
      c.fillStyle='#49362a';c.fillRect(a-u*.42,y-u*7,.86*u,u*7)
      line(c,a,y-u*6,d,this.Y(z-13)-u*6,'#36281f',.3*u);line(c,a,y-u*4,d,this.Y(z-13)-u*4,'#3a2b23',.24*u)
     }
    }
   }
  }
  c.fillStyle=grad(c,0,H*.33,bridge?'#d8e8f58c':'#f9d6958a',bridge?'#c6edff25':'#ffc87c29','#f3d59e00')
  c.fillRect(0,0,W,H*.33)
 }
 laneGuide(g){
  const c=this.c,mid=center(g.target),bottom=-9,top=125
  const [l,b]=this.project(mid-WIDTH/2,bottom),[r]=this.project(mid+WIDTH/2,bottom)
  const [L,t]=this.project(mid-WIDTH/2,top),[R]=this.project(mid+WIDTH/2,top)
  path(c,grad(c,t,b-t,'#59eaff00','#64ddff14','#45dcff2b'),L,t,R,t,r,b,l,b)
  const edge=grad(c,t,b-t,'#97f8ff00','#88eaff55','#adfcffeb')
  for(const [a,d] of [[L,l],[R,r]]){
   line(c,a,t,d,b,edge,Math.max(1.5,this.rw*.004))
  }
 }
 shells(g){
  const c=this.c,u=this.rw/100
  c.save()
  c.lineCap='round'
  for(const s of g.shells){
   // Both ends project from the same road coordinate, independent of the tank and targets.
   const [x,y,p]=this.project(s.x,s.z),[X,Y,q]=this.project(s.x,max(0,s.z-(s.kind===6?6:4)))
   const w=max(.95,u*p*(s.kind===6?1.22:s.kind===8?1:.72)),col=shotColors[s.kind]
   const head=y-5*u*p,tail=Y-5*u*q
   line(c,X,tail,x,head,col+'55',w*2.25)
   line(c,X,tail,x,head,col,w)
   line(c,X,tail,x,head,'#fffef0',w*.48)
   disk(c,x,head,w*.63,'#ffffea')
  }
  c.restore()
 }
 gate(a,g){
  let c=this.c,[x,y,p]=this.project(a.x,a.z),w=this.rw*.01*p*a.w,h=min(w*.92,this.h*(a.rail?.065:.085)*p,this.rw*.158*p),n=a.n
  let lock=a.kind==='!'&&a.lock>0,hot=a.hot,bad=a.kind==='/'||n<0||lock
  let item=a.kind==='!'?(lock?Math.ceil(a.lock):'+16'):a.kind==='x'?'×2':a.kind==='/'?'÷2':(n>0?'+':'−')+abs(n)
  const selected=abs(g.x-a.x)<a.w*.5&&a.z<47,lit=selected||a.hit>0
  let id=[bad,hot,round(w*2/h),a.rail,lit,lock].join('_'),tile=this.gateCache.get(id)
  if(!tile){
   let H=126,W=max(94,Math.round(w/h*H)),im=off(W+48,H+55),ctx=im.getContext('2d')
   ctx.translate(24,25)
   let hi=bad?'#ff5b39':hot?'#ff912a':'#40d8ff',base=bad?'#f32b14':hot?'#fd6414':'#0a85fa'
   ctx.fillStyle=grad(ctx,0,H,hi+'f9',base+'cc',base+(a.rail?'c6':'85'),base+'cd',hi+'f8');ctx.fillRect(3,0,W-6,H)
   ctx.fillStyle=grad(ctx,0,H,'#ffffffb0','#ffffff00','#ffffff0a','#ffffff00','#ffffff90')
   ctx.fillRect(3,0,W-6,H)
   path(ctx,'#ffffff21',W*.1,4,W*.4,4,W*.24,H-4,0,H-4)
   ctx.shadowColor=hi;ctx.shadowBlur=lit?21:10
   for(let k of [1,H-4]){
    ctx.fillStyle=hi;ctx.fillRect(5,k-4,W-10,11);ctx.fillStyle='#ffffffee';ctx.fillRect(4,k,W-8,lit?6:3)
   }
   ctx.shadowBlur=0
   for(let a of [0,W-5]){
    ctx.fillStyle='#182335';ctx.fillRect(a-4,-9,12,H+17)
    ctx.fillStyle='#8195a2';ctx.fillRect(a-3,-7,4,H+10)
    ctx.fillStyle=lit?'white':hi;ctx.fillRect(a-4,-6,10,14);ctx.fillRect(a-4,H-9,10,12)
    ctx.fillStyle='#172335';ctx.fillRect(a-9,H-2,22,12)
   }
   if(lit){ctx.fillStyle='#fff3';ctx.fillRect(7,2,W-19,H-4)}
   tile=im;this.gateCache.set(id,im)
  }
  c.drawImage(tile,x-w/2-h*24/126,y-h-h*25/126,w+h*48/126,h*181/126)
  let sz=min(h*.65,w/(item.length*.61+.22))
  label(c,item,x,y-h*.49,sz,'white',max(1.5,sz*.124),bad||hot?'#60170bd4':'#052553dd',w*.9)
  if(lock){
   rectR(c,x-w*.39,y-h*.16,w*.78,h*.08,'#40100e')
   rectR(c,x-w*.39,y-h*.16,w*.78*clamp(1-a.lock/a.cap,0,1),h*.08,'#ffe391')
   label(c,g.en?'BREAK  +16':'击破  +16',x,y-h*1.32,min(h*.32,w*.17),'#ffef8c',2)
  }
  if(selected&&!a.rail){let q=h*.2*(1+.09*sin(this.time*10));path(c,'#fff9c9',x-q,y+q*.98,x,y+q*.12,x+q,y+q*.98)}
 }

 wall(a,g,x,y,u){
  const c=this.c,w=u*28,h=min(w*1.14,this.h*.31),H=y-h,hp=clamp(a.hp/a.max,0,1),key='v'+(3+a.unit)
  shadow(c,x+u*2,y,w*1.32,u*9)
  path(c,'#53697b',x-w/2,H,x-w/2+u*2,H-u*2,x+w/2+u*2,H-u*2,x+w/2+u*2,y-u*2,x+w/2,y,x-w/2,y)
  c.fillStyle=grad(c,H,h,'#edfaff','#9eb0bf','#c4d8e4');c.fillRect(x-w/2,H,w,h)
  let n=8,sw=w/n,sh=h/9
  sprite(c,key,x,y-u*1.5,h*.88,w*.87)
  for(let j=0;j<9;j++)for(let i=0;i<n;i++){
   let left=x-w/2+sw*i,top=H+sh*j
   c.strokeStyle='#14243776';c.lineWidth=max(.7,u*.14);c.strokeRect(left,top,sw,sh)
   line(c,left,top+sh*.06,left+sw,top+sh*.06,'#fff8',u*.21)
   let cutoff=1-((8-j)+abs(i-3.5)*.15+((i*7+j*5)%9)*.14)/10.62
   if(hp<cutoff){
    c.fillStyle='#0e283f5e';c.fillRect(left,top,sw,sh)
    path(c,'#223248ba',left,top+sh*.25,left+sw*.22,top,left+sw*.72,top+sh*.54,left+sw,top+sh*.71,left+sw*.24,top+sh*.46,left,top+sh)
   }
  }
  if(a.hit>0){c.fillStyle='#ffdc7442';c.fillRect(x-w/2,H,w,h)}
  let hh=clamp(w*.154,11,23)
  rectR(c,x-w*.53,H-hh*2.06,w*1.06,hh*1.94,'#101f2cf4')
  label(c,ALLY[a.unit][g.en],x,H-hh*1.26,hh*.88,'#ffde7f',0,'',w)
  rectR(c,x-w/2,H-hh*.6,w,hh*.28,'#4e6270');rectR(c,x-w/2,H-hh*.6,w*hp,hh*.28,'#ff9e27')
  label(c,Math.ceil(a.hp),x,y-h*.12,w*.234,'#fff',max(2,w*.04),'#0c2337')
 }
 box(a,g,x,y,u){
  const c=this.c,h=min(u*15.5,this.h*.11)
  shadowed(c,'v7',x,y,h,h*.91)
  const q=y-h-4+sin(this.time*4+a.id)*u*.61
  let w=h*1.11,bg=a.hit>0?'#fe9026':'#ffc343'
  c.drawImage(flare,x-w*.8,q-w*.74,w*1.6,w)
  c.save();c.translate(x,q-u*3);c.rotate(-.085)
  c.fillStyle='#503014';c.strokeStyle='#fff39b';c.lineWidth=max(1,u*.65);c.lineJoin='round'
  const gun=a.gun
  c.scale(w/20,w/20);c.lineWidth=.8
  c.beginPath();c.moveTo(-10,-2);c.lineTo(-4,-1.4);c.lineTo(-3,-2.5);c.lineTo(5,-2.5);c.lineTo(5,-1.6);c.lineTo(10,-1.6);c.lineTo(10,-.3);c.lineTo(5,-.3);c.lineTo(5,.4);c.lineTo(1,.4);c.lineTo(2.1,3.3);c.lineTo(-.2,3.3);c.lineTo(-1,.4);c.lineTo(-2,.4);c.lineTo(-3.1,3);c.lineTo(-4.6,3);c.lineTo(-4,.1);c.lineTo(-10,1.9);c.closePath();c.stroke();c.fill()
  if(gun===1){disk(c,-1,1.6,2.6,'#ffc752');line(c,3,.6,10,.6,'#ffcd44',.9);line(c,3,-2.4,10,-2.4,'#ffcd44',1)}
  else if(gun===4){path(c,'#ffd23c',-10,-3,6,-3,10,-1,6,1,-10,1)}
  else if(gun===3){line(c,-3,-4,2,-4,'#ffd973',1.8);line(c,3,-.5,11,-.5,'#73eaff',.9)}
  else line(c,0,.3,8,.3,'#ffdd74',1.6)
  c.restore()
  if(gun)label(c,WPN[gun][g.en],x,q-u*10.8,clamp(u*4.25,10,20),'#ffe276',max(2,u),'#4a2c12',w*1.6)
  let sz=clamp(h*.437,14,32)
  label(c,Math.ceil(a.hp),x,y-h*.49,sz,a.hit>0?'#ffb95a':'#fff',max(3,sz*.17),'#33191b')
  rectR(c,x-w*.46,y-h*.065,w*.92,u*1.36,'#391a0e');rectR(c,x-w*.46,y-h*.065,w*.92*a.hp/a.max,u*1.36,bg)
 }
 entity(o,g){
  const c=this.c,[x,y,p]=this.project(o.x,o.z),u=this.rw*.01*p,t=this.time
  switch(o.type){
   case 'gate':this.gate(o,g);return
   case 'box':this.box(o,g,x,y,u);return
   case 'wall':this.wall(o,g,x,y,u);return
   case 'block':shadowed(c,'v8',x,y,u*12,u*o.w);return
   case 'drum':
    c.drawImage(flare,x-u*9,y-u*16,u*18,u*18);shadowed(c,'p2',x,y,u*10.6,u*11)
    disk(c,x,y-u*6,u*2.35,'#cf3012');label(c,'!',x,y-u*5.95,u*4,'white',1);return
   case 'mob':{
    let ph=o.frost>0?0:t*(o.t===2?13:9)+o.phase
    let h=(g.tank?8.26:14.1)*u*(o.elite?1.18:o.t===5?.85:1)
    if(this.wide)h*=g.tank?.8:.86
    let shake=sin(ph*2)*h*.029,key='z'+o.t+(o.z<11?2:sin(ph)>.14?1:0)
    if(o.z>164)return
    shadow(c,x+u*.8,y,h*.83,h*.25)
    sprite(c,key,x+cos(ph)*h*.023,y-abs(shake),h)
    if(o.frost>0){
     c.drawImage(frost,x-h*.63,y-h,h*1.26,h*1.1)
     path(c,'#a7ebff84',x-h*.32,y,x-h*.41,y-h*.59,x,y-h*.97,x+h*.34,y-h*.6,x+h*.31,y)
    }
    if(o.hit>0){c.drawImage(flare,x-h*.6,y-h*1.2,h*1.2,h*1.2)}
    if(o.hp<o.max&&(!g.tank||o.elite)){
     c.fillStyle='#21181a';c.fillRect(x-h*.33,y-h-u*.5,h*.66,3)
     c.fillStyle='#ff6831';c.fillRect(x-h*.33,y-h-u*.5,h*.66*o.hp/o.max,2)
    }return
   }
   case 'boss':{
    let h=min(u*36,this.h*.32),key=g.foe===3?'v5':'z'+o.t+(g.strike.length?2:sin(t*7)>.42?1:0)
    c.drawImage(flare,x-h,y-h*1.4,h*2,h*1.85)
    shadowed(c,key,x,y+sin(t*7)*h*.024,h)
    if(o.hit>0)c.drawImage(flare,x-h*.37,y-h*.8,h*.66,h*.66)
    return
   }
  }
 }
 warning(a){
  let c=this.c,z=51,[x,y]=this.project(a.x-a.w*.5,z),[X,Y]=this.project(a.x+a.w*.5,z)
  let width=this.rw*a.w/100,base=this.w*.5+a.x*this.rw*.01,l=base-width*.5,r=base+width*.5,b=this.floor+this.h*.083
  c.save();c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineTo(r,b);c.lineTo(l,b);c.closePath();c.clip()
  c.fillStyle='#ff251849';c.fillRect(l-width,y,width*3,b-y)
  const p=1-a.left/a.duration
  c.fillStyle='#fc331e8f';c.fillRect(0,y,this.w,(b-y)*p)
  for(let k=-this.h;k<this.h*3;k+=24)line(c,k,b,k+(b-y),y,'#ffab881e',9)
  c.restore()
  line(c,x,y,l,b,'#ff543b',2.3);line(c,X,Y,r,b,'#ff543b',2.3)
  label(c,'!',base,this.floor-this.h*.18,33,'white',6,'#f33d1f')
 }
 player(g,waiting){
  const c=this.c,u=this.rw/100,t=this.time,px=this.w/2+g.x*u,py=this.floor
  const running=!waiting,sh=g.shield>0
  if(g.ult>0||sh)c.drawImage(this.tank?flare:frost,px-u*18,py-u*23,u*36,u*34)
  if(!this.tank){
   const count=min(g.hp,37),h=min(u*21,this.h*.143)
   let offsets=[[0,0]]
   for(let j=1;j<count;j++){
    let i=j-1,row=i<2?0:i<6?1:i<12?2:i<20?3:i<30?4:5;
    let k=i-row*(row+1),d=(k%2?1:-1)*(k/2|0)
    let dx=(k%2?1:-1)*(6.8+abs(d)*5.4)+(row%2===0?0:(k%2?1:-1)*2.1)
    offsets.push([dx,row*-3.55-2.35])
   }
   let edge=Math.max(...offsets.map(a=>Math.abs(a[0]))),shift=clamp(g.x,-(46-edge),46-edge)-g.x
   for(let i=0;i<count;i++){
    const [dx,z]=offsets[i],x=px+(shift*(i===0?0:1)+dx)*u,y=py-z*u,ht=h*(i===0?1:i===1?.9:.79)
    let key=i===0?0:i===1?8:4,j=floor(t*(running?10.3:5)+i*1.56)%4
    let yy=y-(running?abs(sin(t*16+i*2.4))*.035:0)*h
    shadow(c,x+ht*.12,y,ht*.83,ht*.24)
    let s=ht*rect['run'+(key+j)][3]/170
    c.save();c.translate(x,yy-ht*.72);c.rotate(g.vx*.0014);sprite(c,'run'+(key+j),0,ht*.72,s);c.restore()
    if((running&&g.fire>.048&&(i===0||i<9&&(i+floor(g.time*12))%3===2))&&i!==1){
     c.save();c.globalCompositeOperation='lighter';effect(c,1,x+ht*.195,yy-ht*.925,h*.27);c.restore()
    }
   }
   let w=clamp(h*.59,31,72),yy=py-h-9
   rectR(c,px-w/2,yy,w,5,'#182416');rectR(c,px-w/2+1,yy+1,w-2,3,'#9ee752')
   label(c,'×'+g.hp,px,yy-h*.17,clamp(h*.28,16,28),'white',3)
  }else{
   const h=min(u*(22+g.rank*1.96),this.h*.18)
   let n=floor(t*14),yy=py+h*.22+sin(t*42)*.65
   for(let s of [-1,1]){let x=px+s*h*.28;c.fillStyle='#241d164d';c.fillRect(x-h*.096,yy,h*.19,this.h-yy)
    for(let j=0;j<12;j++){c.fillStyle='#b3a99837';c.fillRect(x-h*.096,yy+h*.078*j+(n%3)*1.8,h*.19,h*.04)}}
   for(let i of [1,2]){
    if(!g.allies[i])continue
    const x=this.w/2+escortX(g.x,i)*u
    shadowed(c,'v'+(3+i),x,yy+h*.35,h*.48)
   }
   c.save();c.translate(px,yy)
   shadow(c,0,-h*.18,h*1.24,h*.73)
   sprite(c,'v'+g.rank,0,g.fire*18,h)
   for(let s of [-1,1]){c.globalCompositeOperation='lighter';c.drawImage(flare,s*h*.29-h*.145,-h*.24,h*.29,h*.29)}
   if(running&&g.fire>.018&&abs(g.x-g.target)<.01)for(let i=0;i<2**g.rank;i++){
    let x=(i-(2**g.rank-1)/2)*h*.156
    effect(c,1,x,-h,h*(g.fire*2.25+.085))
   }
   c.restore()
   if(g.allies[0]){
    const x=clamp(this.w/2+escortX(g.x,0)*u,h*.35,this.w-h*.35),y=yy-h*.99+cos(t*5)*h*.06
    shadow(c,x,y+h*.51,h*.82,h*.37);sprite(c,'v3',x,y,h*.83)
    c.save();c.translate(x,y-h*.59);c.scale(1,.58);c.rotate(t*44)
    for(let i=0;i<4;i++){c.rotate(PI*.5);c.fillStyle='#282627ac';c.fillRect(-h*.016,0,h*.032,h*.51)}
    disk(c,0,0,h*.51,'#babfb533');c.restore()
   }
  }
 }
 drawVfx(g){
  let c=this.c,u=this.rw/100
  for(let f of this.effects){
   const p=f.t/f.d
   if(f.kind==='trace'){
    let b=f.style,off=b===5?13:16
    let x1=this.w*.5+(f.x+2.25)*u,y1=this.floor-min(off*u,this.h*.122)-f.origin*u
    let [x,y,s]=this.project(f.tx,f.tz)
    y-=s*u*(f.target?.type==='wall'?13:f.target?.type==='boss'?15:5)
    if(y>y1)y1=this.floor-2*u
    let end=min(1,.25+p*1.65),start=b===3||b===5?0:max(0,end-(b===4?.54:.26))
    let dx=x-x1,dy=y-y1,q=(b===3||b===4?1.12:.62)*u,col=shotColors[b]
    c.globalAlpha=1-p*.74
    line(c,x1+dx*start,y1+dy*start,x1+dx*end,y1+dy*end,col,q)
    line(c,x1+dx*start,y1+dy*start,x1+dx*end,y1+dy*end,'#fffade',q*.46)
    if(end===1&&f.target)c.drawImage(b===5?frost:flare,x-4*u,y-4*u,8*u,8*u)
    c.globalAlpha=1;continue
   }
   let [x,y,s]=this.project(f.x,f.z),k=u*s
   c.globalAlpha=1-p
   if(f.kind==='blast'){
    let radius=k*f.r*(.85+p*.42)
    c.globalCompositeOperation='lighter';effect(c,f.ice?8+floor(p*4):floor(p*8),x,y-3*k,radius)
    c.globalCompositeOperation='source-over'
   }else if(f.kind==='dead'){
    let h=k*(this.tank?6.4:12)
    c.save();c.translate(x,y-4*k-sin(p*3.14)*7*k);c.rotate(f.spin*p);sprite(c,f.key,0,h*.27,h*(1-p*.48));c.restore()
   }else if(f.kind==='tile'){
    let w=k*f.scale
    c.save();c.translate(x+f.xs*k*p,y-k*(f.zs*(1-p)+16*sin(p*PI)));c.rotate(f.spin*p);c.fillStyle='#537085';c.fillRect(-w*.35,-w*.49,w,w*1.12);c.fillStyle='#e6f7ff';c.fillRect(-w*.51,-w*.5,w,w);c.restore()
   }else if(f.kind==='fleck'){
    c.fillStyle=f.ice?'#97faff':p<.26?'#ffedac':'#ff812a'
    c.fillRect(x+f.xs*k*p,y-f.h*k*sin(p*PI)-f.zs*k*p,k*(f.large?1.6:.8),k*(f.large?1.05:.53))
   }else if(f.kind==='dust'){
    c.globalAlpha=(1-p)*.32;let w=(3+12*p)*k
    c.drawImage(fog,x+f.sg*p*4*k-w*.5,y-w*.45,w,w)
   }else if(f.kind==='ring'){
    c.beginPath();c.ellipse(x,y,k*p*f.r,k*p*f.r*.54,0,0,PI*2);c.strokeStyle=f.ice?'#b8fcff':'#ffe183';c.lineWidth=3;c.stroke()
   }
   c.globalAlpha=1
  }
 }
 render(g,dt,waiting){
  this.advance(dt,waiting?{mode:'idle'}:g)
  let c=this.c,W=this.w,H=this.h,imp=this.shake?this.kick:0
  c.setTransform(this.ratio,0,0,this.ratio,0,0)
  c.save();if(imp>.2)c.translate((R()-.5)*imp,(R()-.5)*imp)
  this.ground(g)
  if(g.tank&&!waiting)this.laneGuide(g)
  if(g.boss)for(let a of g.strike)this.warning(a)
  const act=g.active.slice().sort((a,b)=>b.z-a.z)
  for(let a of act)if(a.alive&&a.type!=='gate')this.entity(a,g)
  for(let a of act)if(a.alive&&a.type==='gate')this.entity(a,g)
  this.drawVfx(g);if(g.tank)this.shells(g);this.player(g,waiting)
  c.restore()
  c.fillStyle=grad(c,0,H*.19,'#08131cc2','#08131c22','#08131c00');c.fillRect(0,0,W,H*.19)
  c.fillStyle=grad(c,H*.81,H*.19,'#07101900','#07101948',waiting?'#04090beb':'#071019cc');c.fillRect(0,H*.81,W,H*.19)
  for(let f of this.words){
   const [x,y]=this.project(f.x,f.z),p=f.t/f.d,sz=clamp(this.v*(f.big?24:19),14,36)
   let ws=min(W*.56,(f.t.length+1)*sz)
   c.globalAlpha=min(1,(1-p)*3.4)
   label(c,f.t,clamp(x,ws*.5,W-ws*.5),y-H*.1-p*H*.075,sz*(1+.21*sin(PI*min(1,p*6))),f.color,3.7,'#15202e',ws)
   c.globalAlpha=1
  }
  if(this.tint>0){
   let v=c.createRadialGradient(W/2,H/2,0,W/2,H/2,H*.69);v.addColorStop(0,'#ff310000');v.addColorStop(1,'#ff2600')
   c.globalAlpha=this.tint;c.fillStyle=v;c.fillRect(0,0,W,H);c.globalAlpha=1
  }
  if(this.flash>0&&this.shake){c.globalAlpha=this.flash;c.fillStyle='#ffedc9';c.fillRect(0,0,W,H);c.globalAlpha=1}
 }
}

// The squad renderer shares the atlas, effects and bridge with the other runners.
export {sprite,shadow,rectR,grad,line,path,flare,frost,effect,label,disk}
