// Units are metres and seconds. The player stays near the origin.
// The layout RNG is independent of graphics and frame rate.
(function (root) {
'use strict'
const pitch=2.72, clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), lanes=[-1,0,1];
const lengths={train:16, block:2.35, jump:.75,duck:.7,ramp:7,gate:1};
const names=['magnet','shield','boost','double'];
class Run{
 constructor(seed,notify=()=>{}){
  this.seed=seed>>>0;this.emit=notify;
  Object.assign(this,{d:0,time:0,speed:13,lane:0,x:0,y:0,vy:0,ground:0,grounded:true,grace:0,slide:0,landing:0,queue:0,
    dead:false,crash:'',score:0,coins:0,streak:0,chain:0,combo:1,inv:0,magnet:0,shield:0,boost:0,double:0,
    jumps:0,slides:0,dodges:0,roofs:0,items:0,turns:0,zone:0,revived:false,fork:344,dir:0,turnD:-1000,
    id:0,objects:[],cursor:267,row:0,last:-1,special:3,variant:0});
  this.intro();
 }
 rand(){let t=this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return t/4294967296}
 pick(a){return a[Math.floor(this.rand()*a.length)]}
 add(kind,lane,d,y=0,variant=0,move=0){
  const a={id:++this.id,kind,lane,d,x:lane*pitch,y,len:lengths[kind]||0,variant,move};
  this.objects.push(a);return a
 }
 line(l,d,n=6,y=.9,gap=2.4){for(let k=0;k<n;k++)this.add('coin',l,d+k*gap,y)}
 arc(l,d){
  const gap=clamp(this.estimate(d)*.109,1.65,3);
  for(let i=-3;i<=3;i++)this.add('coin',l,d+i*gap,1.02+1.64*(1-i*i/9))
 }
 estimate(d){return 13+15*(1-Math.exp(-Math.max(0,d-80)/1120))}
 train(l,d,ramp=false,moving=false,variant=this.variant++%3){
  if(ramp){
   this.add('ramp',l,d);
   for(let i=0;i<3;i++)this.add('coin',l,d+i*2.5,.89+i*1.1);
   d+=7;this.line(l,d+.2,7,4.02)
  }
  this.add('train',l,d,0,variant,moving?.36:0)
 }
 intro(){
  this.train(-1,5,false,false,0); this.line(0,5,10);this.line(1,9,6);
  this.add('train',1,35,0,1);this.add('jump',0,41);this.arc(0,41);
  this.line(0,53,5);this.add('duck',0,73);this.line(0,68,5,.51);
  this.train(-1,66,false,false,2); this.add('shield',0,86,1.15);
  this.train(0,106,false,false,0);this.line(1,95,5);this.line(-1,96,5);
  this.train(1,111,true,false,1);this.line(-1,111,8);
  this.add('block',-1,149);this.add('jump',1,149);this.arc(1,149);this.line(0,137,6);
  this.add('magnet',0,158,1.1);
  this.train(-1,179,false,true,0);this.add('duck',1,179);this.line(0,169,8);this.line(1,171,7,.54);
  this.train(0,205,true,false,2);this.train(1,209,false,false,1);this.add('jump',-1,209);this.arc(-1,209);
  this.line(0,232,4);this.add('jump',0,246);this.add('jump',-1,246);this.add('jump',1,246);this.arc(0,246);
 }
 remix(){
  // After learning the basics only the first two obstacles repeat.
  this.objects=this.objects.filter(o=>o.d<=86);
  this.cursor=108;this.fork=310+Math.floor(this.rand()*122);
  this.special=1;this.variant=Math.floor(this.rand()*3);
 }
 rowAt(d){
  const v=this.estimate(d),hard=d>690;
  let type=this.pick(hard?[0,1,1,2,3,4,4,5,6,7,8,9]:[0,1,2,3,4,5,6,8]);
  if(type===this.last)type=(type+3)%10;
  if(d-this.turnD<145 && this.dir!==0)type=(this.row%2)?(this.dir<0?3:2):(this.dir<0?8:4);
  this.last=type;
  const l=this.pick(lanes),[a,b]=this.rand()>.5?lanes.filter(x=>x!==l):lanes.filter(x=>x!==l).reverse();
  let length=0;
  const wall=(m)=>this.add('block',m,d),low=m=>this.add('jump',m,d),high=m=>this.add('duck',m,d);
  switch(type){
   case 0: this.train(a,d);if(hard)wall(b);else low(b);length=16;break;
   case 1: this.train(a,d,false,true);this.train(b,d,false,this.rand()<.5);length=16;break;
   case 2: lanes.forEach(m=>low(m));this.arc(l,d);break;
   case 3: this.train(l,d,true);this.train(a,d+4);high(b);length=23;break;
   case 4: lanes.forEach(m=>high(m));this.line(l,d-6,6,.52);break;
   case 5: low(a);high(b); if(hard){wall(l);this.arc(a,d)}break;
   case 6: wall(a);wall(b);break;
   case 7: this.train(a,d,false,true);low(l);high(b);this.arc(l,d);length=16;break;
   case 8: this.train(a,d,true);this.train(b,d+6,true);this.line(l,d,6);length=29;break;
   case 9: this.train(a,d);this.train(b,d,false,true);low(l);this.arc(l,d);length=16;break;
  }
  if([0,1,5,6].includes(type)&&!(type===5&&hard))this.line(l,d-5,6);
  if([0,1,7,9].includes(type))this.line(l,d+9,4);
  if(--this.special<=0){
   this.add(this.pick(names),this.pick(lanes),d+length+7,1.12);
   this.special=3+Math.floor(this.rand()*3)
  }
  this.row++;
  // Keep enough space after the longest object to cross both lanes.
  const gap=length>0?Math.max(15,v*(hard?.85:1.06)):Math.max(21,v*(hard?1.02:1.34));
  return d+length+gap+this.rand()*5
 }
 fill(){
  while(this.cursor<this.d+137){
   if(this.cursor>this.fork-67){
    if(!this.placed){
     this.add('gate',0,this.fork);this.placed=true;
     for(const l of [-1,1])this.line(l,this.fork-20,8);
    }
    break
   }
   this.cursor=this.rowAt(this.cursor)
  }
 }
 input(k){
  if(this.dead)return;
  if(k==='L'||k==='R'){
   const lane=clamp(this.lane+(k==='L'?-1:1),-1,1);
   if(lane!==this.lane){this.lane=lane;this.emit('switch')}
  }else if(k==='U'){
   if(this.boost>0)return;
   if(this.grounded||this.grace>0)this.jump();else this.queue=.15
  }else if(k==='D'&&!this.boost){
   if(!this.grounded)this.vy=-24;
   this.queue=0;
   if(this.slide<.48){this.slide=.82;this.emit('slide');this.slides++}
  }
 }
 jump(){
  this.queue=this.grace=this.slide=0;this.grounded=false;this.jumps++;
  this.vy=11.98;this.emit('jump')
 }
 hit(o){
  if(this.boost>0||this.inv>0||this.shield>0){
   if(!this.boost&&!this.inv){this.shield=0;this.inv=1.7;this.emit('shield')}
   o.gone=true;return
  }
  this.dead=true;this.crash=o.kind;this.emit('crash',o)
 }
 revive(){
  if(!this.dead||this.revived)return false;
  this.dead=false;this.revived=true;this.inv=3;
  this.y=this.vy=this.slide=this.queue=this.ground=this.grace=0;this.grounded=true;
  for(const o of this.objects)if(o.d-this.d<14&&o.kind!=='gate'&&o.len)o.gone=true;
  if(this.crash==='gate')this.lane=1;
  this.emit('revive');return true
 }
 take(o){
  o.gone=true;
  if(o.kind==='coin'){
   this.streak++;this.chain=1.6;this.combo=1+Math.min(4,Math.floor(this.streak/12));
   this.coins+=this.double?2:1;this.score+=12*this.combo*(this.double?2:1);this.emit('coin',o)
  }else{
   this.items++;this[o.kind]=({magnet:10,shield:1,boost:5.5,double:10})[o.kind];
   if(o.kind==='boost')this.slide=this.queue=0;
   this.emit('item',o);
  }
 }
 advance(dt){
  if(this.dead)return;
  this.time+=dt;
  const lastX=this.x,oldY=this.y,oldGround=this.grounded, wasBoost=this.boost;
  for(const f of ['magnet','double','boost','slide','queue','chain','inv','grace','landing'])this[f]=Math.max(0,this[f]-dt);
  if(wasBoost&&!this.boost)this.inv=Math.max(this.inv,1.65);
  if(!this.chain){this.streak=0;this.combo=1}
  this.speed=this.estimate(this.d)*(this.boost?1.36:1);
  const step=dt*this.speed;
  this.d+=step;this.score+=step*(this.double?2:1)*this.combo;
  const tx=this.lane*pitch;this.x+=clamp(tx-this.x,-dt*16.8,dt*16.8);
  this.fill();
  // Ground is the topmost surface reachable from above. Can't teleport to roofs from the side.
  let floor=0,roof=null;
  for(const o of this.objects){
   if(o.gone)continue;
   if(o.move){
    o.pos=o.d+Math.min(13,(o.d-this.d)*o.move);
    if(o.pos-this.d<27&&!o.warn){o.warn=true;this.emit('train',o)}
   }
   let dz=(o.pos??o.d)-this.d;
   if(Math.abs(o.x-this.x)>1.36)continue;
   if(o.kind==='ramp'&&dz<=0&&dz>=-7.04){
    const h=Math.min(3.1,-dz*3.1/7);
    if(this.y>=h-.45)floor=Math.max(h,floor)
   }
   if(o.kind==='train'&&dz<=.10&&dz>=-16.05&&this.y>=2.92){
    floor=3.1;roof=o
   }
  }
  this.ground=floor;
  if(this.boost){
   this.y+=(5.2-this.y)*(1-Math.exp(-dt*11));this.vy=0;this.grounded=false;
  }else{
   this.vy-=32*dt;this.y+=this.vy*dt;
   this.grounded=this.y<=floor+.012&&(this.vy<=0||floor>oldY);
   if(this.grounded){
    if(!oldGround&&this.vy< -4){this.landing=.13;this.emit('land')}
    this.y=floor;this.vy=0;this.grace=.09;
    if(roof&&!roof.visit){roof.visit=true;this.roofs++;this.score+=80;this.emit('roof')}
    if(this.queue)this.jump()
   }
  }
  for(const o of this.objects){
   if(o.gone)continue;
   const z=(o.pos??o.d)-this.d,dx=Math.abs(this.x-o.x);
   if(!o.len){
    if(o.kind==='coin'&&(this.magnet||this.boost)&&z<8&&z>=-1){
     const f=1-Math.exp(-dt*13);
     o.x+=(this.x-o.x)*f;o.y+=(this.y+1-o.y)*f;o.d-=Math.max(0,z)*f;
    }
    if(z<=.72&&z>=-1.06&&((dx<.91&&o.y>this.y-.24&&o.y<this.y+2.22)||this.boost||(this.magnet&&o.kind==='coin')))this.take(o);
    continue;
   }
   if(o.kind==='gate'||o.passed||z>.1||z< -o.len+.04)continue;
   let touch=false;
   if(dx<1.19){
    if(o.kind==='jump')touch=this.y<.88;
    if(o.kind==='duck')touch=!(this.slide>0&&this.y<.38)&&this.y<2.93;
    if(o.kind==='train')touch=this.y<2.91;
    if(o.kind==='ramp')touch=this.y< -z*3.1/7-.47;
    if(o.kind==='block')touch=this.y<2.7;
    if(touch){
     // Forgive the tail of a timely lateral move.
     if(Math.abs(tx-o.x)>2&&dx>.82)continue;
     if((z<-.43&&Math.abs(lastX-o.x)>=1.19||o.d===5)&&!this.boost&&!this.inv&&o.len>2){
      const side=o.d===5?1:Math.sign(lastX-o.x);
      this.x=o.x+side*1.26;this.lane=o.lane+side;
      this.streak=this.chain=0;this.combo=1;this.emit('bump');continue
     }
     this.hit(o);if(this.dead)return;
    }else if(!o.passed&&(o.kind==='duck'||o.kind==='jump')){
     o.passed=true;this.score+=50*this.combo;this.dodges++;this.emit('near',o)
    }
   }
  }
  if(this.d>=this.fork){
   const gate=this.objects.find(o=>o.kind==='gate');
   if(this.lane===0&&Math.abs(this.x)<1.36){this.hit(gate);if(this.dead)return}
   this.dir=this.lane||Math.sign(this.x)||1;
   this.turnD=this.fork;this.turns++;this.score+=250;
   this.zone=(this.zone+1)%3;
   // West runs through the station over train roofs, east is a rhythmic slalom.
   this.cursor=this.fork+Math.max(42,this.speed*2.4);this.fork+=390+Math.floor(this.rand()*109);
   this.placed=false;this.emit('turn',this.dir);
   this.line(this.dir,this.turnD+6,7);this.add(this.dir===-1?'magnet':'double',this.dir,this.turnD+25,1.1);
   this.fill()
  }
  this.objects=this.objects.filter(o=>!o.gone&&(o.pos??o.d)+o.len>this.d-10);
 }
 tick(seconds){const n=Math.ceil(seconds*120);for(let i=0;i<n&&!this.dead;i++)this.advance(seconds/n)}
}
root.RailRun=Run
})(typeof window==='undefined'?globalThis:window)
