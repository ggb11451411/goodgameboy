import {mapFor,dist,at,clamp,rng,mix,lineDist,towers,enemies} from './world.js';

export const STEP=1/30;
export const WALL=152;
export function aim(a,b){
 const d=dist(a,b);
 if(d<9) return [{x:a.x-39,y:a.y},{x:a.x+39,y:a.y}];
 return [a,mix(a,b,Math.min(1,WALL/d))];
}
// Fixed waves keep retries comparable. Endless adds a guardian every five waves.
export function waveFor(map,n,loop=false) {
 const id=map.id,z=map.zone,rand=rng(id*8383+n*711+114);
 const list=[],pool=[0,0,1];
 if(n+id>2)pool.push(2);
 if(id>=3&&n>2)pool.push(3);
 if(id>=6&&n>1)pool.push(4);
 if(id>=8&&n>3)pool.push(5);
 if(id>=12&&n>1)pool.push(7);
 if(id>=17&&n>3)pool.push(8);
 let count=Math.round(4+Math.min(n,20)*1.57+id*.19+(loop?2:0));
 const boss=loop?n%5===0:map.boss&&n===map.waves;
 let t=0;
 for(let i=0;i<count;i++){
   if(boss&&i===Math.floor(count*.32))list.push({time:t,type:9+(loop?(n/5-1)%5:z),route:n%map.routes.length});
   let type=pool[Math.floor(rand()*pool.length)];
   if(n===1)type=id<2?0:(i%4===2?1:0);
   if(n===2&&id<3)type=i%3?1:0;
   if(n===3&&id<2)type=i%4===0?2:0;
   if(n%4===0&&i%3!==0)type=id>=12&&n>=8?7:1;
   if(n%5===0&&i%4===0)type=id>=17&&n>=10&&i%8===0?8:2;
   if(n>=4&&n<=6&&type===8&&i%3)type=2;
   if(i===1&&n===3&&[3,6,12].includes(id))type=({3:3,6:4,12:7})[id];
   if(i===0&&n===4&&[8,17].includes(id))type=id===8?5:8;
   list.push({time:t,type,route:(i+n-1)%map.routes.length});
   t+=(.57+rand()*.39)*(type===1?.54:1)*(i%6===5?1.9:1)*Math.max(.46,1-(n-1)*.038-z*.05);
 }
 return list;
}
export class Battle {
 constructor(id,loop=false,emit=()=>{}){
   this.map=mapFor(id);this.loop=loop;this.emit=emit;
   this.gold=this.map.gold;this.hp=10;this.wave=0;this.kills=0;this.time=0;this.energy=100;
   this.posts=this.map.places.map(p=>({...p,type:-1,rank:0,order:0,spent:0,ice:0,reload:0,shots:0}));
   this.foes=[];this.queue=[];this.fields=[];this.running=false;this.over='';this.serial=0;
 }
 save(){
   const {map,emit,...state}=this;
   return {id:map.id,...state};
 }
 static restore(state,emit){
   return Object.assign(new Battle(state.id,state.loop,emit),state);
 }
 get stars(){return this.hp<=0?0:this.hp===10?3:this.hp>=6?2:1}
 get next(){return waveFor(this.map,this.wave+1,this.loop)}
 get canCall(){return !this.over && (!this.running||(!this.queue.length && (this.loop||this.wave<this.map.waves)))}
 get refundRate(){return this.wave===0?1:.8}
 get bonus(){return this.running?Math.min(25,5+this.foes.length*2):0}
 build(i,type,rank=0){
   const p=this.posts[i],def=towers[type];
   if(!p||this.over||!def||!(p.type<0?rank===0:p.type===type&&(p.rank===0?rank===1:p.rank===1&&(rank===2||rank===3))))return false;
   const cost=def.cost[rank];
   if(cost>this.gold)return false;
   this.gold-=cost;p.type=type;p.rank=rank;p.spent+=cost;
   this.emit('build',p,null,def.color);return true;
 }
 sell(i){
   const p=this.posts[i];if(!p||p.type===-1||this.over)return;
   this.gold+=Math.floor(p.spent*this.refundRate);
   Object.assign(p,{type:-1,rank:0,order:0,spent:0,ice:0,reload:0,shots:0});
   this.emit('sell',p);
 }
 call(){
   if(!this.canCall||!this.posts.some(p=>p.type!==-1))return false;
   this.gold+=this.bonus;
   this.queue=this.next;this.wave++;this.clock=0;this.running=true;this.emit('wave');return true;
 }
 wall(a,b){
   if(!this.running||this.over||this.energy<100)return false;
   const [from,to]=aim(a,b);
   this.energy=0;this.fields.push({type:'ray',a:from,b:to,left:4.5});
   this.emit('wall',from,to);return true;
 }
 spawn(type,route,d=0,n=this.wave){
   const path=this.map.routes[route],m=enemies[type],id=this.map.id;
   const boss=type>=9;
   const span=clamp(path.length/700,.84,1.4);
   const growth=this.loop?Math.pow(1.18,Math.max(0,n-12)):1;
   const hpScale=(.89+id*.029+Math.sin(id/7)*.14)*(.87+.108*n+.0115*n*n)*span*(id===17?.89:1);
   const max=Math.ceil(m[2]*(boss?(.86+n*.076)*span:hpScale)*growth);
   const e={...at(path,d),type,route,max,hp:max,d,uid:++this.serial,age:0,n,
     speed:m[3]*(1+id*.005),cd:type===9?4:type===3?1.7:3.5,slow:0,power:1,
     veil:0,guard:0,shield:0,expose:0,stun:0,blink:0,armor:0,phase:0};
   this.foes.push(e);return e;
 }
 hurt(e,damage,kind){
   if(e.hp<=0)return;
   if(e.type===2&&kind===0)damage*=.5;
   if(e.expose>0)damage*=1.45;
   if(e.armor>0)damage*=.7;
   if(e.guard>0)damage*=.22;
   if(e.shield>0){const soak=Math.min(e.shield,damage);damage-=soak;e.shield-=soak}
   e.hp-=damage;e.blink=.09;
   if(e.hp>0)return;
   this.gold+=enemies[e.type][4];this.kills++;
   this.energy=Math.min(100,this.energy+(e.type===6?.6:2));
   this.emit('kill',e,null,e.type>=9);
   if(e.type===5)for(const step of [-22,-11,0])this.spawn(6,e.route,Math.max(0,e.d+step),e.n);
 }
 attack(p){
   if(p.type<0)return;
   p.ice=Math.max(0,p.ice-STEP);p.reload-=STEP;
   if(p.ice>0||p.reload>0)return;
   const t=p.type,r=p.rank,[hit,range,delay]=towers[t].tiers[r];
   const list=this.foes.filter(e=>e.hp>0&&!e.veil&&dist(e,p)<=range);
   if(!list.length){p.reload=.06;return}
   list.sort((a,b)=>p.order===1?b.hp-a.hp:(p.order===2?-1:1)*(this.remaining(a)-this.remaining(b)));
   const target=list[0];
   p.reload=Math.max(-STEP,p.reload)+delay;
   p.shots++;p.dir=Math.atan2(target.y-p.y,target.x-p.x);
   if(t===0){
     for(const e of list.slice(0,r===2?3:1)){
       this.hurt(e,hit*(e.type>=9&&r===3?2:1),r===3?-1:0);this.emit('bolt',p,e,r);
     }
   }else if(t===1){
     // Damage and impact are resolved together after a short ballistic flight.
     const offset=target.stun>0?0:target.speed*.28*(target.slow>0?target.power:1);
     const pos=at(this.map.routes[target.route],target.d+offset);
     this.fields.push({type:'bomb',a:{x:p.x,y:p.y},b:pos,left:.32,r,hit});
     this.emit('launch',p,pos);
   }else if(t===2){
     const pulse=r===2&&p.shots%3===1;
     for(const e of this.foes){
       if(e.hp<=0||!((pulse&&dist(e,p)<=range)||dist(e,target)<(r===0?34:46)))continue;
       if(e.type!==7){
         e.slow=1.75;e.power=e.type>=9?.78:r===0?.62:.48;
         if(pulse)e.stun=e.type>=9?.25:.9;
       }
       if(r===3)e.expose=2;
       this.hurt(e,hit,2);
     }
     this.emit('frost',p,target,pulse?range:0);
   }else{
     const struck=new Set();let last=p,next=target;
     for(let j=0;j<(r===2?7:r===1?4:3)&&next;j++){
       const e=next;struck.add(e);
       this.hurt(e,hit*(j===0?1:.79)+(r===3?Math.min(95,e.max*.055):0),3);
       this.emit('zap',last,e,j);last=e;next=null;
       let best=78;
       for(const v of this.foes)if(v.hp>0&&!v.veil&&!struck.has(v)){
         const d=dist(e,v);if(d<best){best=d;next=v}
       }
     }
   }
 }
 remaining(e){return this.map.routes[e.route].length-e.d}
 ability(e){
   if(e.type===4)e.veil=(e.age%3.7>2.45&&e.lit<=0)?1:0;
   if(e.type===8)for(const v of this.foes)if(v!==e&&dist(e,v)<50)v.armor=.13;
   if(e.type===13&&e.hp<=e.max*.5&&!e.phase){
     e.phase=1;e.speed*=1.47;e.shield=e.max*.14;
     for(const k of [-32,-18,0])this.spawn(4,e.route,Math.max(0,e.d+k),e.n);
     this.emit('rage',e);
   }
   if(e.cd>0)return;
   e.cd=6;
   switch(e.type){
     case 3:case 12:{
       const big=e.type===12;e.cd=big?3.5:2;
       for(const v of this.foes)if(v.hp>0&&(v!==e||big)&&dist(e,v)<68)v.hp=Math.min(v.max,v.hp+v.max*(v.type>=9?.027:.14));
       this.emit('heal',e);break;
     }
     case 9:e.guard=2;this.emit('shell',e);break;
     case 10:for(const k of [0,-14,-28])this.spawn(1,e.route,Math.max(0,e.d+k),e.n);e.cd=5;break;
     case 11:{
       const p=this.posts.filter(p=>p.type!==-1&&dist(p,e)<135).sort((a,b)=>dist(a,e)-dist(b,e))[0];
       if(p){p.ice=2.8;this.emit('freeze',e,p)}e.cd=4;break;
     }
   }
 }
 field(f){
   f.left-=STEP;
   if(f.type==='bomb'&&f.left<=0){
     this.emit('boom',f.b,null,f.r);
     for(const e of this.foes)if(e.hp>0&&dist(e,f.b)<(f.r===2?58:f.r===0?36:43)){
       if(f.r===2)e.stun=Math.max(e.stun,e.type>=9?.12:.38);
       this.hurt(e,f.hit,1);
     }
     if(f.r===3)this.fields.push({type:'fire',a:f.b,left:2.3});
   }else if(f.type==='fire'||f.type==='ray'){
     const fire=f.type==='fire';
     for(const e of this.foes){
       if(e.hp<=0||(fire?dist(e,f.a)>44:lineDist(e,f.a,f.b)>17))continue;
       if(!fire){e.slow=.52;e.power=e.type>=9?.65:.28;e.veil=0;e.lit=1}
       this.hurt(e,STEP*(fire?33:34+this.map.id*1.4+this.wave*3),-1);
     }
   }
 }
 tick(){
   if(!this.running||this.over)return;
   this.time+=STEP;this.clock+=STEP;
   this.energy=Math.min(100,this.energy+STEP*3.5);
   while(this.queue.length&&this.queue[0].time<=this.clock){
     const q=this.queue.shift();this.spawn(q.type,q.route);
   }
   for(const e of this.foes){
     if(e.hp<=0)continue;
     e.age+=STEP;e.cd-=STEP;e.lit=(e.lit||0)-STEP;
     e.slow-=STEP;e.blink-=STEP;e.armor-=STEP;e.expose-=STEP;e.guard-=STEP;e.stun-=STEP;
     this.ability(e);
     if(e.stun<=0)e.d+=e.speed*(e.slow>0?e.power:1)*STEP;
     if(this.remaining(e)<=1){
       this.hp=Math.max(0,this.hp-enemies[e.type][5]);e.hp=0;this.emit('leak',this.map.goal);continue;
     }
     Object.assign(e,at(this.map.routes[e.route],e.d));
   }
   for(const f of this.fields)this.field(f);
   this.fields=this.fields.filter(f=>f.left>0);
   for(const p of this.posts)this.attack(p);
   this.foes=this.foes.filter(e=>e.hp>0);
   if(this.hp===0)this.over='loss';
   if(!this.foes.length&&!this.queue.length&&!this.over){
     this.gold+=23+Math.min(25,this.wave*2);
     this.running=false;this.fields=[];
     for(const p of this.posts){p.ice=0;p.reload=0}
     if(this.wave===this.map.waves&&!this.loop)this.over='win';
     else this.emit('clear');
   }
   if(this.over){this.running=false;this.emit(this.over)}
 }
}
