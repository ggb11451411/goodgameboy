const Render=(()=>{
  const cv=document.getElementById('world'),c=cv.getContext('2d',{alpha:false});
  c.imageSmoothingEnabled=false;
  const hc=document.createElement('canvas');hc.width=1440;hc.height=810;
  hc.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  cv.after(hc);const h=hc.getContext('2d');h.scale(3,3);
  function rect(x,y,w,ht,col){h.fillStyle=col;h.fillRect(x,y,w,ht)}
  const white='#fff9df',navy='#060d23',gold='#ffcb45';
  function label(s,x,y,size=10,col=white,align='left',edge=0,mono=false){
    h.font='900 '+size+'px '+(mono?'"Courier New", monospace':'"PingFang SC","Noto Sans CJK SC",system-ui,sans-serif');
    h.textAlign=align;h.textBaseline='middle';
    if(edge){h.lineWidth=edge;h.lineJoin='round';h.strokeStyle=navy;h.strokeText(s,x,y)}
    h.fillStyle=col;h.fillText(s,x,y);
  }
  function hud(g){
    const cam=g.cam|0;
    for(const p of g.players){
      let x=p.id?324:9,col=ink[p.id];
      rect(x,6,121,21,'#040b20df');rect(x,6,2,21,col);
      label((p.id+1)+'P',x+7,13.4,10,col,'left',0,true);
      if(p.out){label('等待补给',x+43,16.4,8.5,'#bbccde');continue}
      for(let j=0;j<g.hpMax;j++){
        const w=42/g.hpMax;
        rect(x+26+j*w,10,w-2,5.5,p.hp>j?col:'#323c53');
        if(p.hp>j)rect(x+26+j*w,10,w-2,1,'#ffffffa1');
      }
      label('×'+p.stock,x+71,13,9.3,white,'left',0,true);
      label(p.weapon,x+106,16.7,14.2,gold,'center',0,true);
      rect(x+92,9,1,15,'#839eba66');
      for(let j=0;j<p.bombs;j++){
        let u=x+27+j*9;rect(u,19,5,4,gold);rect(u+1,18,3,6,gold);rect(u+3,17,2,2,white);
      }
      label('B',x+10,21.5,7.5,gold,'left',0,true);
      if(p.dead>0)label('倒地',x+77,21.5,7,'#ff7368','center');
    }
    rect(171,6,138,21,'#040b20df');
    label('ST '+String(g.stage+1).padStart(2,'0')+'-'+(g.leg+1),178,14,9.4,gold,'left',0,true);
    label(String(g.score).padStart(7,'0'),302,14,10,white,'right',0,true);
    rect(178,21,124,2.4,'#3a4761');rect(178,21,Math.max(2,124*g.cam/g.arenaX),2.4,gold);
    if(g.chain>=3)label(g.chain+' HIT',240,36,10,gold,'center',2.5,true);
    const b=g.boss;
    if(b&&!g.bossEnd){
      rect(119,31,242,15,'#080d1fe8');
      label(b.name,124,38.2,8.5,'#ffcc97');
      rect(177,36,178,5.7,'#44273c');rect(177,36,178*Math.max(0,b.hp/b.max),5.7,b.phase===2?'#ff354e':'#ff643b');
      rect(177,36,178*Math.max(0,b.hp/b.max),1.65,'#ffb87b');
      for(let j=1;j<12;j++)rect(177+178*j/12,36,.75,5.7,navy);
      if(g.link>0)label('协攻 +20%',240,54,8.3,ink[0],'center',2.3);
    }
    for(const p of g.players){
      if(p.out)continue;
      const col=ink[p.id],x=Math.round(p.x)-cam;
      if(p.dead){
        let y=p.y-26;rect(x-9,y-5,18,17,navy);rect(x-6,y+1,12,4,col);rect(x-2,y-3,4,12,col);
        let save=p.rescue&&g.living().length;
        label(save?'靠近救援 '+Math.ceil(p.dead):'复活 '+Math.ceil(p.dead),clamp(x,39,441),y-15,8.2,col,'center',2.2);
        if(save){rect(x-14,y+15,28,3,navy);rect(x-14,y+15,28*p.rescueTime/.64,3,col)}
        continue;
      }
      let y=Math.round(p.y)-(p.prone?21:37);
      if(y<34)y=p.y+11;
      if(g.count===2&&abs(g.players[1].x-g.players[0].x)<22&&abs(g.players[1].y-g.players[0].y)<28)y-=p.id*11;
      label((p.id+1)+'P',x,y-4,7.7,col,'center',2.4,true);
      rect(x-2,y,4,1.6,col);rect(x-1,y+1.6,2,1.4,col);
    }
    for(let d of g.drops)if(d.owner!=null&&d.x>=cam-12&&d.x<=cam+492){
      let x=d.x-cam;rect(x-8,d.y+11,16,1.8,ink[d.owner]);
    }
    for(let o of g.words){h.globalAlpha=clamp(o.life*4,0,1);label(o.msg,Math.round(o.x)-cam,o.y,8.5,o.col,'center',2.4);h.globalAlpha=1}
    if(g.ready>0){
      const blink=Math.floor(g.t*6)%2;
      rect(0,83,480,37,'#1a081cd9');
      label('警报   /   '+b.name,240,101,16,blink?'#ffce72':'#ff764e','center',2.4);
    }else if(g.noticeTime>0||g.intro>0){
      const title=g.intro>0&&!g.leg;
      const text=title?String(g.stage+1).padStart(2,'0')+'   '+g.zone[0]:g.notice;
      const y=g.bossEnd?98:title?56:g.boss?66:45;
      h.globalAlpha=Math.min(1,Math.max(g.intro,g.noticeTime)*3.6);
      if(text){
        rect(240-(title?74:84),y-12,title?148:168,24,'#07122be6');
        rect(240-(title?74:84),y-12,2.1,24,gold);rect(240+(title?72:82),y-12,2.1,24,gold);
        label(text,240,y-.5,title?13:10.3,white,'center');
      }
      if(title)label(g.zone[4],240,y+22,8.3,white,'center',2.5);
      h.globalAlpha=1;
    }
  }
  function draw(g){
    const X=g.cam|0,t=g.t;
    h.clearRect(0,0,480,270);
    c.save();c.fillStyle=navy;c.fillRect(0,0,480,270);
    if(g.shake>.38)c.translate(Math.round(g.shake*sin(190*t)),Math.round(g.shake*cos(227*t)*.63));
    Scene.bg(c,g.stage,X,t);
    c.save();c.translate(-X,0);
    for(let f of g.floors)if(!f.off&&f.x+f.w>=X-4&&f.x<X+484)Scene.floor(c,g.stage,f,t);
    for(let m of g.beacons)if(abs(m.x-X-240)<270)FX.beacon(c,m,t);
    for(let z of g.traps)if(abs(z.x-X-240)<340)FX.trap(c,z,t);
    for(let b of g.boxes)if(abs(b.x-X-240)<262)FX.box(c,b);
    for(let o of g.drops)if(o.x>X-18&&o.x<X+502&&(o.life>2||Math.floor(t*11)%2))Art.pickup(c,o,t);
    for(let e of g.enemies)if(e.hp>0){
      if(e.warn>0){
        c.fillStyle=Math.floor(t*12)%2?'#ff4046':'#ffdd74';c.fillRect(Math.round(e.x)-1,Math.round(e.y-e.h)-9,3,5);c.fillRect(Math.round(e.x)-1,Math.round(e.y-e.h)-3,3,2);
        if(e.kind==='sniper'){
          c.save();c.translate(e.x,e.y-e.h*.58);c.rotate(e.aim);
          c.fillStyle='#ff204598';c.fillRect(0,0,500,1);
          for(let i=0;i<480;i+=11){c.fillStyle='#ff6e6d';c.fillRect(i,0,5,1)}
          c.restore();
        }
      }
      Art.enemy(c,e,t);
    }
    if(g.boss&&(!g.bossEnd||g.bossEnd>1.3)){
      Art.boss(c,g.boss,t);if(!g.bossEnd)Raid.draw(c,g.boss,t);
    }
    for(let p of g.players){
      if(p.out||p.dead)continue;
      if(p.inv>0&&Math.floor(t*14)%2)c.globalAlpha=.62;
      Art.hero(c,p,t);c.globalAlpha=1;
    }
    for(let o of g.shots)FX.bullet(c,o);
    for(let o of g.explosions)FX.explosion(c,o);
    for(let o of g.particles){c.fillStyle=o.col;c.fillRect(Math.round(o.x),Math.round(o.y),o.r,o.r)}
    for(let o of g.rings){
      c.strokeStyle=o.col;c.lineWidth=3;c.beginPath();c.arc(o.x,o.y,o.r,0,PI*2);c.stroke();
      c.strokeStyle=white;c.lineWidth=1;c.beginPath();c.arc(o.x,o.y,o.r*.92,0,PI*2);c.stroke();
    }
    for(let o of g.bad)FX.orb(c,o,t);
    c.restore();Scene.front(c,g.stage,X,t);
    if(g.flash>0){c.globalAlpha=g.flash*2.5;c.fillStyle='#ffe7ba';c.fillRect(0,0,480,270)}
    c.restore();hud(g);
  }
  return {draw};
})();
