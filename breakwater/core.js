'use strict';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),abs=Math.abs,cos=Math.cos,sin=Math.sin,PI=Math.PI;
const ink=['#5df2ff','#ff986d'],guns={R:'步枪',S:'散射',M:'机枪',L:'激光',F:'烈焰','+':'急救包',B:'爆破弹'};
const Controls={left:1,right:2,up:4,down:8,fire:16,jump:32,bomb:64,lock:128};
class Run{
  constructor(stage=0,count=2,arcade=false,leg=0,score=0){
    this.count=count;this.stage=stage;this.score=score;this.arcade=arcade;
    this.hpMax=arcade?1:3;this.outcome='';this.kills=0;this.elapsed=0;
    this.players=Array.from({length:count},(_,id)=>({id,hp:this.hpMax,stock:arcade?5:3,weapon:'R',bombs:2,downs:0}));
    this.start(leg);
  }
  start(leg){
    Object.assign(this,Campaign.make(this.stage,leg,this.count),{enemies:[],shots:[],bad:[],particles:[],explosions:[],words:[],rings:[],t:0,cam:0,shake:0,flash:0,lock:false,boss:null,bossEnd:0,chain:0,comboT:0,outcome:'',checkpoint:36,intro:2.15,notice:'',noticeTime:0,ready:0,lag:0,link:0});
    for(const p of this.players){
      this.spawnAt(p,33+p.id*49,226);
      p.rescue=true;p.hp=this.hpMax;p.stock=Math.max(1,p.stock);p.bombs=Math.max(p.bombs,1);
      p.cool=0;p.inv=1.1;p.last=0;p.jumpBuf=0;p.bombCool=0;p.flash=0;
    }
    this.unspawned=this.spawn;delete this.spawn;
    this.api={players:[],shot:(...a)=>this.shot(...a),sound:Sfx.sound,spark:(...a)=>this.spark(...a),
      harm:(...a)=>this.harm(...a),shake:power=>this.vibrate(power)};
  }
  spawnAt(p,x,y){
    Object.assign(p,{x,y,vx:0,vy:0,ground:true,pl:this.floors.find(f=>f.kind==='ground'&&x>=f.x&&x<=f.x+f.w),airTime:0,face:1,aim:0,prone:false,skip:null,dead:0,out:false,inv:2.05,coyote:.089,jumpBuf:0,rescueTime:0,held:0});
  }
  safeSpot(x,offset=0){
    let best=Infinity,pos=0;
    for(const f of this.floors){
      if(f.kind!=='ground'||f.x+f.w<this.cam+23||f.x>this.cam+457)continue;
      let xx=clamp(x+offset,Math.max(this.cam+19,f.x+12),Math.min(this.cam+461,f.x+f.w-12));
      if(abs(xx-x-offset)<best){pos=xx;best=abs(xx-x-offset)}
    }
    return pos;
  }
  living(){return this.players.filter(p=>!p.out&&!p.dead)}
  vibrate(n){this.shake=Math.max(n,this.shake)}
  spark(x,y,col,n=6,v=85){
    for(let i=0;i<n&&this.particles.length<220;i++){
      let a=Math.random()*2*PI,s=v*(.2+.9*Math.random()),life=.13+Math.random()*.26;
      this.particles.push({x,y,col,vx:cos(a)*s,vy:sin(a)*s-24,life,full:life,r:Math.random()>.6?2:1});
    }
  }
  explode(x,y,size=1){
    this.explosions.push({x,y,t:0,size});this.spark(x,y,'#ffcd5a',Math.ceil(11*size),120*size);this.spark(x,y,'#ff6336',Math.ceil(7*size),95*size);
    Sfx.sound(size>=1.25?'boom':'pop');this.vibrate(Math.min(4,size*1.3));
  }
  word(x,y,msg,col='#fff6cc',life=.84){this.words.push({x,y,msg,col,life})}
  hint(msg,life=2){this.notice=msg;this.noticeTime=life}
  updateFX(d){
    const step=(a,f)=>a.filter(o=>{o.life-=d;f(o);return o.life>0});
    this.particles=step(this.particles,o=>{o.x+=o.vx*d;o.y+=o.vy*d;o.vy+=350*d});
    this.explosions=this.explosions.filter(o=>(o.t+=d)<.42);
    this.words=step(this.words,o=>o.y-=d*22);this.rings=step(this.rings,o=>o.r+=d*515);
    this.shake=Math.max(0,this.shake-d*14);this.flash=Math.max(0,this.flash-d);
  }
  shot(x,y,vx,vy,r=3,color='#ff4e33',life=6,gravity=0){this.bad.push({x,y,vx,vy,r,color,life,gravity})}
  hurt(p,fall=false){
    if(p.dead||p.out||this.bossEnd>0||(!fall&&p.inv>0))return;
    if(fall)this.spawnAt(p,this.safeSpot(p.x,-32),226);
    p.hp--;p.inv=1.75;this.chain=this.comboT=0;
    this.spark(p.x,p.y-14,ink[p.id],18,118);this.vibrate(2.5);Sfx.sound('hurt');
    if(p.hp>0)return;
    p.downs++;p.dead=this.count===2&&p.rescue&&this.living().length===2?4.25:1.25;
    p.x=this.safeSpot(p.x);p.y=226;p.vx=0;p.vy=0;p.prone=false;p.ground=true;
    this.explode(p.x,p.y-14,1.16);
  }
  harm(x,y,w,h){
    for(const p of this.players){
      if(p.out||p.dead||p.inv>0)continue;
      if(p.x+5>x&&p.x-5<x+w&&p.y-1>y&&p.y-(p.prone?9:24)<y+h)this.hurt(p);
    }
  }
  down(p,d){
    let mate=this.players[1-p.id],help=mate&&!mate.out&&!mate.dead&&p.rescue;
    if(help&&abs(mate.x-p.x)<34&&abs(mate.y-p.y)<38){
      p.rescueTime+=d;
      if(p.rescueTime>=.64){
        this.spawnAt(p,p.x,226);p.rescue=false;p.hp=this.hpMax;
        this.word(p.x,p.y-30,'救援成功',ink[p.id]);Sfx.sound('pickup');return;
      }
    }else p.rescueTime=0;
    p.dead-=d;if(!help)p.dead=Math.min(p.dead,1.15);
    if(p.dead>0)return;
    p.dead=0;p.stock--;
    if(p.stock<1){p.out=true;p.hp=0;return}
    this.spawnAt(p,this.safeSpot(help?mate.x-18:p.x),226);p.hp=this.hpMax;p.weapon='R';p.bombs=Math.max(1,p.bombs);
    this.spark(p.x,215,ink[p.id],15);
  }
  grab(p,kind){
    if(kind==='B')p.bombs=Math.min(5,p.bombs+1);
    else if(kind==='+'){
      if(p.hp===this.hpMax){
        const mate=this.players.find(q=>q!==p&&!q.dead&&!q.out&&q.hp<this.hpMax);
        if(mate)mate.hp++;else this.score+=400;
      }else p.hp++;
    }else p.weapon=kind;
    this.word(p.x,p.y-32,guns[kind],ink[p.id]);this.spark(p.x,p.y-16,ink[p.id],12);Sfx.sound('pickup');
    this.score+=100;
  }
  shoot(p){
    const w=p.weapon;
    const [cool,speed,damage,life]=({R:[.143,365,1.8,1.39],M:[.074,435,1.54,1.22],S:[.228,350,1.17,1.13],L:[.221,594,4.15,.93],F:[.067,244,1.82,.57]})[w];
    p.cool=cool;p.flash=.075;Sfx.sound(w);
    const spread=w==='S'?[-.34,-.17,0,.17,.34]:[w==='F'?sin(this.t*41)*.118:0];
    let x=p.x+cos(p.aim)*13,y=p.y-(p.prone?7:16)+sin(p.aim)*13;
    for(const a of spread){
      let ang=p.aim+a;
      this.shots.push({x,y,vx:cos(ang)*speed,vy:sin(ang)*speed,ang,life,r:w==='F'?5:w==='L'?3:2,damage,w,id:p.id,hits:[],age:0});
    }
    if(!p.prone&&w!=='F'&&w!=='L')this.particles.push({x:p.x,y:p.y-15,vx:-p.face*42,vy:-62,life:.38,full:.38,col:'#ffe271',r:1});
  }
  bomb(p){
    if(!p.bombs||p.bombCool>0||this.ready>0||this.bossEnd>0)return;
    p.bombs--;p.bombCool=.68;p.inv=Math.max(.85,p.inv);
    this.bad=[];this.flash=.135;this.vibrate(4);Sfx.sound('boom');
    this.rings.push({x:p.x,y:p.y-13,r:10,life:.95,col:ink[p.id]});
    for(const e of this.enemies)if(e.hp>0&&e.x<this.cam+478)this.hit(e,12,p.id);
    if(this.boss&&this.boss.hp>0)this.hit(this.boss,18,p.id);
  }
  move(p,keys,d){
    let press=keys&~p.last;p.last=keys;
    if(p.out)return;if(p.dead){this.down(p,d);return}
    let x=!!(keys&2)-!!(keys&1),y=!!(keys&8)-!!(keys&4),jump=!!(keys&32);
    for(const key of ['cool','flash','inv','bombCool','coyote','jumpBuf'])p[key]=Math.max(0,p[key]-d);
    if(p.ground&&p.pl){
      p.coyote=.089;
      if(p.pl.off>0||p.x<p.pl.x-3||p.x>p.pl.x+p.pl.w+3){p.ground=false;p.pl=null}
      else p.y=p.pl.y;
    }
    if(press&32)p.jumpBuf=.124;
    if(jump)p.held+=d;else p.held=0;
    if(p.ground&&p.held>.32&&y!==1)p.jumpBuf=.1;
    if(p.jumpBuf>0&&(p.ground||p.coyote>0)){
      const drop=y>0&&p.pl&&p.pl.kind!=='ground'&&p.pl.kind!=='bounce';
      if(drop){p.skip=p.pl;p.vy=70;p.y+=3}
      else{p.vy=this.slowWater?-395:-462;Sfx.sound('jump');this.spark(p.x,p.y-1,'#adcfda',4,48)}
      p.pl=null;p.ground=false;p.coyote=0;p.jumpBuf=0;p.airTime=0;
    }
    if(x)p.face=x;
    p.prone=p.ground&&y===1&&!x;
    p.vx=keys&128?0:x*134;p.x=clamp(p.x+p.vx*d,this.cam+10,this.cam+470);
    if(!p.ground){
      let prev=p.y;
      p.airTime+=d;p.vy+=d*(this.slowWater?816:1320);p.y+=d*p.vy;
      if(p.y<42){p.y=42;p.vy=Math.max(0,p.vy)}
      if(p.vy>=0){
        let pl;
        for(const f of this.floors){
          if(f.off>0||f===p.skip||p.x<f.x-3||p.x>f.x+f.w+3||prev>f.y+.9||p.y<f.y)continue;
          if(!pl||f.y<pl.y)pl=f;
        }
        if(pl){
          p.y=pl.y;p.vy=0;p.airTime=0;p.pl=pl;p.ground=true;p.skip=null;
          if(pl.kind==='bounce'){p.ground=false;p.pl=null;p.vy=this.slowWater?-478:-614;Sfx.sound('jump');this.spark(p.x,p.y,ink[p.id],11)}
          if(pl.kind==='crumble'&&!pl.fall)pl.fall=.59;
        }
      }
      if(p.y>278){this.hurt(p,true);return}
    }else if(p.pl&&(p.x<p.pl.x-3||p.x>p.pl.x+p.pl.w+3)){p.ground=false;p.pl=null}
    p.aim=y&&!p.prone?Math.atan2(y,x):(p.face===1?0:PI);
    if((keys&16)&&p.cool<=0&&this.ready<=0)this.shoot(p);
    if(press&64)this.bomb(p);
    for(const o of this.drops){
      if(o.life<=0||abs(o.x-p.x)>15||abs(o.y-(p.y-14))>24)continue;
      if((o.kind==='B'&&p.bombs>=5)||(o.owner!=null&&o.owner!==p.id&&!this.players[o.owner].out))continue;
      this.grab(p,o.kind);o.life=0;
    }
  }
  hit(e,n,id){
    if(e.hp<=0)return;
    const boss=e===this.boss;
    let x=e.x,y=boss?e.y:e.y-e.h*.5;
    if(boss){
      if(e.lastBy!==undefined&&e.lastBy!==id&&this.t-e.lastTime<.47){n*=1.2;this.link=.45}
      e.lastBy=id;e.lastTime=this.t;
    }
    e.hp-=n;if(!boss||this.t-(e.flicker??-1)>.135){e.flash=boss?.035:.064;e.flicker=this.t}Sfx.sound('hit');
    if(e.hp>0)return;
    if(boss){
      this.bossEnd=2.38;this.flash=.16;this.bad=[];this.shots=[];this.score+=e.elite?6000:2500;
      this.explode(x,y,2.1);this.vibrate(5);this.kills++;this.hint(e.name+'  ·  击破',2.24);
    }else{
      this.explode(x,y,e.kind==='brute'?1.33:.84);
      const pts=(e.kind==='brute'?320:e.kind==='missile'?50:120)*Math.min(5,1+Math.floor(this.chain/4));
      this.word(x,y-12,'+'+pts);this.score+=pts;this.chain++;this.comboT=2.6;this.kills++;
      if(this.kills%8===0&&e.kind!=='missile'){
        let yy=Math.min(206,y+13);
        this.drops.push({kind:'ML+SF'[(this.kills/8+this.stage)%5],x,y:yy,anchor:yy,life:13});
      }
    }
  }
  projectiles(d){
    this.bad=this.bad.filter(o=>{
      o.life-=d;o.vy+=o.gravity*d;o.x+=o.vx*d;o.y+=o.vy*d;
      if(o.life<=0||o.x<this.cam-12||o.x>this.cam+505||o.y>265||o.y< -175)return false;
      for(let p of this.players){
        if(!p.out&&!p.dead&&p.inv<=0&&abs(p.x-o.x)<o.r+4.6&&o.y>p.y-(p.prone?9:23)-o.r&&o.y<p.y+o.r-1){
          this.hurt(p);this.spark(o.x,o.y,o.color,5);return false;
        }
      }
      return true;
    });
    const targets=this.boss?[this.boss]:this.enemies;
    this.shots=this.shots.filter(o=>{
      o.x+=o.vx*d;o.y+=o.vy*d;o.age+=d;o.life-=d;
      if(o.w==='F')o.r=4+o.age*10;
      if(o.life<0||o.y< -5||o.y>258||o.x<this.cam-7||o.x>this.cam+484)return false;
      for(let b of this.boxes){
        if(b.hp<=0||abs(b.x-o.x)>o.r+10||abs(b.y-11-o.y)>o.r+11||o.hits.includes(b))continue;
        b.hp-=o.damage;b.flash=.08;this.spark(o.x,o.y,'#ffdc65',6);
        if(b.hp<=0){this.explode(b.x,b.y-12,.63);this.drops.push({x:b.x,y:b.y-20,anchor:b.y-20,kind:b.kind,life:14})}
        o.hits.push(b);if(o.w!=='L'&&o.w!=='F')return false;
      }
      for(let e of targets){
        if(e.hp<=0||o.hits.includes(e))continue;
        let y=e===this.boss?e.y:e.y-e.h/2;
        if(abs(o.x-e.x)>e.w*.47+o.r||abs(o.y-y)>e.h*.49+o.r)continue;
        this.hit(e,o.damage,o.id);o.hits.push(e);this.spark(o.x,o.y,'#fff5b2',3);
        if(o.w!=='L'&&o.w!=='F')return false;
      }
      return true;
    });
  }
  enemiesStep(d,live){
    while(this.unspawned.length&&this.unspawned[0].x<this.cam+499)this.enemies.push(this.unspawned.shift());
    this.enemies=this.enemies.filter(e=>{
      if(e.hp<=0||e.x<this.cam-62)return false;
      if(!live.length)return true;
      const p=live.reduce((a,b)=>abs(a.x-e.x)<abs(b.x-e.x)?a:b);
      const dx=p.x-e.x,dy=p.y-14-(e.y-e.h*.58),dist=Math.hypot(dx,dy)||1;
      const face=dx<0?-1:1;
      e.t+=d;e.flash=Math.max(0,e.flash-d);e.cd-=d;
      if(!e.warn){e.face=face;e.aim=Math.atan2(dy,dx)}
      if(e.pl&&e.pl.off>0)e.pl=null;
      if(e.kind==='missile'){
        const turn=Math.min(1,d*2);
        e.vy+=(clamp(dy*2.1,-86,86)-e.vy)*turn;
        e.x-=d*143;e.y+=e.vy*d;e.face=-1;
        if(e.t>4.4)return false;
        if(Math.random()<.28)this.spark(e.x+10,e.y-4,'#ffcc72',2,38);
      }else if(e.kind==='drone'){
        e.y=e.base+sin(e.phase+e.t*2.5)*26;
        e.x=e.start+sin(e.t*2)*23-Math.max(0,e.t-1.5)*16;
      }else if(e.kind==='hopper'){
        if(e.y>=e.base&&e.cd<=0){e.vx=face*68;e.vy=-277;e.cd=1.51}
        if(e.vy||e.y<e.base){
          e.vy+=d*680;e.x+=e.vx*d;e.y+=e.vy*d;
          if(e.pl)e.x=clamp(e.x,e.pl.x+6,e.pl.x+e.pl.w-6);
          if(e.y>=e.base){e.y=e.base;e.vx=e.vy=0}
        }
      }else if((e.kind==='trooper'||e.kind==='brute')&&e.pl){
        e.vx=abs(dx)>97?face*(e.kind==='brute'?17:32):0;
        e.x=clamp(e.x+e.vx*d,e.pl.x+12,e.pl.x+e.pl.w-12);
      }
      if(e.kind==='mine'){
        if(dist<34&&!e.warn)e.warn=.31;
        if(e.warn>0&&(e.warn-=d)<=0){
          this.harm(e.x-26,e.y-34,52,41);this.explode(e.x,e.y-9,1.1);return false;
        }
      }else if(e.kind!=='missile'&&e.kind!=='hopper'&&e.x>this.cam+3&&e.x<this.cam+463){
        const sniper=e.kind==='sniper',gun=e.kind==='gun',heavy=e.kind==='brute';
        if(e.cd<=0&&dist<381&&!e.warn&&e.t>.52){
          e.warn=sniper?.93:heavy?.56:.32;
          e.aim=Math.atan2(dy,dx);
        }
        if(e.warn>0&&(e.warn-=d)<=0){
          const speed=(sniper?226:gun?102:heavy?121:96)+this.stage*2.7;
          const angles=heavy?[-.23,0,.23]:gun&&this.stage>2?[-.09,.09]:[0];
          for(let off of angles){
            let a=e.aim+off;
            this.shot(e.x+cos(a)*10,e.y-e.h*.58+sin(a)*10,speed*cos(a),speed*sin(a),sniper?3.2:2.8,sniper?'#ff2d75':'#ff582b');
          }
          e.warn=0;e.cd=(sniper?2.6:gun?1.47:heavy?2.38:1.86)-this.stage*.03;Sfx.sound(sniper?'laser':'enemy');
        }
      }
      this.harm(e.x-e.w*.38,e.y-e.h*.84,e.w*.76,e.h*.78);
      return true;
    });
  }
  hazards(d,live){
    for(let z of this.traps){
      if(z.x<this.cam-95||z.x>this.cam+491)continue;
      z.clock=(z.clock+d)%z.period;
      let age=z.clock-2.01;z.age=age;
      z.warn=age>=-.88&&age<0;
      z.active=age>=0&&age<(z.type==='grid'?.43:z.type==='bolt'?.22:.71);
      if(age<0)z.fired=false;
      z.h=z.type==='bolt'?220:z.type==='steam'?45:z.type==='acid'?29:z.type==='grid'?48:57;
      if(!z.active)continue;
      if(!z.fired){
        z.fired=true;
        if(z.type==='rocket'){
          this.enemies.push({x:this.cam+492,y:145,vx:-130,vy:0,h:10,w:19,kind:'missile',aim:PI,face:-1,hp:1,cd:1,flash:0,t:0});
          Sfx.sound('launch');
        }else{Sfx.sound(z.type==='bolt'||z.type==='grid'?'laser':'enemy');this.spark(z.x,z.y,'#ffbd6f',8)}
      }
      if(z.type==='rocket')continue;
      this.harm(z.x-z.span*.5+3,z.y-z.h,z.span-6,z.h);
    }
  }
  camera(d){
    if(this.lock)return;
    const group=this.players.filter(p=>!p.out);
    if(!group.length)return;
    let a=Math.min(...group.map(p=>p.x)),b=Math.max(...group.map(p=>p.x));
    const target=Math.min(a-22,(a+b)*.5-161,this.arenaX);
    this.cam=Math.min(this.arenaX,Math.max(this.cam,Math.min(this.cam+d*234,target)));
    if(b-a>396){this.lag+=d;if(this.lag>.64)this.hint('等队友跟上',.42)}
    else this.lag=0;
    if(this.cam>=this.arenaX-.1){
      this.cam=this.arenaX;this.lock=true;this.bad=[];this.shots=[];this.enemies=[];this.boxes=[];
      this.boss=Raid.make(this.stage,!!this.leg,this.cam,226,this.count);
      this.ready=1.3;this.noticeTime=0;Sfx.sound('warn');
      for(let p of group)if(!p.dead)p.inv=Math.max(1.8,p.inv);
    }
  }
  step(d,inputs){
    if(this.outcome)return;
    this.elapsed+=d;this.t+=d;this.updateFX(d);
    for(let key of ['intro','noticeTime','comboT','ready','link'])this[key]=Math.max(0,(this[key]||0)-d);
    if(this.comboT<=0)this.chain=0;
    if(this.bossEnd>0){
      let b=this.boss;this.bossEnd-=d;
      if(this.bossEnd>1&&Math.floor(this.bossEnd*6)!==Math.floor((this.bossEnd+d)*6))this.explode(b.x+(Math.random()-.5)*b.w,b.y+(Math.random()-.5)*b.h,1.25+Math.random()*.6);
      if(this.bossEnd<=0){
        if(!this.leg){this.start(1);this.hint('前线补给  ·  生命已恢复',2.15)}
        else{this.outcome=this.stage===11?'win':'clear';Sfx.sound('clear')}
      }
      return;
    }
    for(const f of this.floors){
      if(f.x+f.w<this.cam-20||f.x>this.cam+525)continue;
      if(f.kind==='lift')f.y=f.base+sin(this.t*1.85+f.x*.05)*22;
      if(f.kind==='crumble'){
        if(f.off>0)f.off=Math.max(0,f.off-d);
        if(f.fall>0){
          f.fall-=d;f.shake=1-f.fall/.59;
          if(f.fall<=0){f.off=1.64;f.fall=f.shake=0;this.spark(f.x+f.w*.5,f.y,'#d1e3fc',11)}
        }
      }
    }
    for(let o of this.drops){o.y=o.anchor+sin(this.t*3.94+o.x)*3.2;o.life-=d}
    this.drops=this.drops.filter(o=>o.life>0&&o.x>this.cam-40);
    this.boxes=this.boxes.filter(o=>o.hp>0&&o.x>this.cam-20);
    for(let b of this.boxes)b.flash=Math.max(0,b.flash-d);
    for(const p of this.players)this.move(p,inputs[p.id]||0,d);
    if(this.players.every(p=>p.out)){this.outcome='lost';Sfx.sound('hurt');return}
    this.camera(d);
    let live=this.living();
    if(!this.lock){
      for(let m of this.beacons)if(!m.active&&live.some(p=>p.x>=m.x)){
        this.checkpoint=m.x;m.active=true;
        for(let p of this.players){
          if(p.out){this.spawnAt(p,m.x+22,226);p.stock=1;p.hp=this.hpMax}
          else if(!p.dead)p.hp=Math.min(this.hpMax,p.hp+1);
        }
        Sfx.sound('pickup');this.hint('补给信标  ·  恢复装甲',1.17);
      }
      this.hazards(d,live);this.enemiesStep(d,live);
    }else if(this.boss&&this.boss.hp>0){
      this.boss.flash=Math.max(0,this.boss.flash-d);
      this.api.players=live;if(this.ready<=0)Raid.step(this.boss,d,this.api);
    }
    if(!this.bossEnd&&this.ready<=0)this.projectiles(d);
  }
}
