// BREAKWATER | Tide Engine
// All attack state is serializable. World coordinates enter and leave only at
// the edges of this module. Movement and hazards share a fixed battle clock.
(() => {
  'use strict';
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mix = (a, b, p) => a + (b - a) * p;
  const ease = t => t * t * (3 - 2 * t);
  const names = [
    ['堤防哨蟹','裂港巨钳'], ['暴雨旋翼','雷暴母舰'],
    ['熔管游蛇','铸炉火螭'], ['巡街装甲','霓虹铁卫'],
    ['霜羽','极夜冰鳐'], ['潜伏者','幽渊巨腕'],
    ['沼泽钻头','腐蚀掘进机'], ['风蝎','天穹毒尾'],
    ['焰须','地心浮母'], ['石牙','沉殿巨鲨'],
    ['轨道哨站','天基炮垒'], ['蚀光幼体','赤蚀巨鲸']
  ];
  const colors = ['#ff9244','#5beaff','#ff6225','#ff4c9b','#88ddff','#ac8aff',
    '#baf648','#ecce57','#ff672e','#39e5d6','#65bdff','#ff335c'];
  const dimensions = [[76,62],[88,54],[76,62],[84,62],[92,53],[74,72],
    [82,57],[78,63],[76,68],[88,53],[83,69],[93,72]];
  function make(stage, elite, arenaX, floorY, players) {
    const kind = stage, scale = elite ? 1 : .73;
    const [w,h] = dimensions[kind].map(n=>Math.round(n*scale));
    const max = Math.round((elite ? 164 + kind*15 : 66 + kind*7) *
      (kind === 11 && elite ? 1.16 : 1) * (players===2 ? 1.62 : 1));
    const y = floorY - h/2 - 1;
    return {kind, elite:!!elite, name:names[kind][+!!elite], x:arenaX + 406,
      y, w,h, aim:Math.PI, face:-1, hp:max, max, flash:0, phase:1, ox:arenaX,
      floor:floorY, rest:y, color:colors[kind], t:0, turn:0, next:.56,
      events:[], move:[], pulse:0, warning:0};
  }
  function script(b,api) {
    const e=b.elite, rage=b.phase===2, n=b.turn++, f=b.floor, g=b.rest,
      x0=b.x-b.ox, home=x0<240 ? 72:408, away=480-home,
      dir=home<240?1:-1, speed=1+(rage?.11:0)+b.kind*.012,
      ink=b.color, p=api.players[n%api.players.length],
      main=clamp(p.x-b.ox,23,457), other=clamp(api.players[(n+1)%api.players.length].x-b.ox,23,457);
    let x=x0,y=b.y,t=0, end=0;
    // A new movement starts where the previous movement ends, even on slow frames.
    function move(X,Y,d,arc=0,linear=false) {
      b.move.push({t:b.t+t,d,x,y,X,Y,arc,linear});
      t+=d; x=X; y=Y; end=Math.max(end,t);
    }
    function pause(d){t+=d}
    function act(type, delay, tell, duration, data={}) {
      const tt=t+delay;
      b.events.push({type,t:b.t+tt,tell,d:duration, ...data});
      end=Math.max(end,tt+tell+duration);
    }
    function fan(delay,count,spread,v,offset=0,w=.53,r=3) {
      act('fan',delay,w,.09,{count,spread,v:v*speed,offset,r,target:n});
    }
    function ring(delay,count,v,arc=0){
      act('ring',delay,.6,.13,{count,v:v*speed,arc});
    }
    function shell(delay,X,foam=false) {
      act('shell',delay,.39,foam?2.23:1.11,{X:clamp(X,18,462),foam});
    }
    // Full and half-height columns, floor traps, and horizontal rail shots.
    function column(delay,X,width=26,height=f-16,w=.78,d=.27,style='bolt') {
      act('col',delay,w,d,{X:clamp(X,width/2,480-width/2),width,height,style});
    }
    function beam(delay,Y,h=8,w=.76,d=.26) {
      act('beam',delay,w,d,{Y,h});
    }
    function wave(delay,X,sign,speed=166,height=16,w=.57) {
      act('wave',delay,w,(sign===1?484-X:X+4)/speed,{X,sign,speed,height});
    }
    function slam() {
      act('slam',0,0,.22,{X:x,Y:y});
    }
    function rush(target,d=.92,w=.76) {
      const dir=Math.sign(target-x);
      act('rush',0,w,d,{x,X:target,Y:y,dir});
      pause(w);move(target,y,d,0,true);
    }
    function field(delay,mid,width,count,step=.15,style='spike',height=44) {
      for(let i=0;i<count;i++) {
        const X=mid+(i-(count-1)/2)*width;
        if(X>=5 && X<=475) column(delay+i*step,X,26,height,.68,.46,style);
      }
    }
    // Distinct patterns are used for the sentry and command variants.
    switch(b.kind) {
      case 0: {
        const k=n%(e?3:2);
        if(k===0) {
          move(home,g,.27);fan(0,e?3:1,.28,86);
          if(e || rage)fan(1.01,rage?3:1,.31,90);
        } else if(k===1) {
          const target=e&&rage?away:home+dir*54;
          move(target,g,e?.98:.78,e?95:56);slam();
          wave(0,x,target===away?-dir:dir,141,14);
          if(rage)wave(.99,x,target===away?-dir:dir,152,14);
        } else {
          move(home,g,.42);beam(0,f-21,8,.92,.28);
          if(rage)fan(1.48,3,.42,89);
        }
        break;
      }
      case 1: {
        if(n%2===0) {
          move(home,79,.51);
          const start=dir>0?88:392;
          for(let i=0;i<(e?4:2);i++) column(i*.38,start+dir*i*(e?102:186),24,f-18,.82,.24);
          if(rage)column(1.58,main,32,f-18,.79,.34);
          move(away,91,1.87,20);
        } else {
          move(home,g-3,.71);
          fan(0,e?4:2,.25,103);
          if(e)fan(.8,3,.32,99,.12);
          if(rage)column(1.62,other,24,f-24,.82,.27);
        }
        break;
      }
      case 2: {
        const k=n%(e?3:2);
        if(k===0) {
          const center=clamp(main,103,377);
          shell(0,center-57); shell(.38,center+57);
          if(e)shell(.76,main);
          if(rage)column(1.97,other,29,96,.8,.58,'vent');
        } else if(k===1) {
          move(away,g,1.35,111);slam();
          // The vents follow the serpent's path back to its entry point.
          for(let i=1;i<=(e?4:2);i++)column((i-1)*.23,away-dir*i*(e?81:134),31,rage?99:55,.68,.42,'vent');
        } else {
          rush(away,1.15);slam();
          if(rage)wave(.18,x,-dir,169);
        }
        break;
      }
      case 3: {
        const k=n%(e?3:2);
        if(k===0){
          move(home,g,.27);beam(0,f-21,10,.8,.39);
          if(e || rage)beam(1.25,f-82,12,.65,.32);
          if(e&&rage)beam(2.31,f-11,15,.7,.21);
        } else if(k===1){
          move(home+dir*67,g,.7);
          fan(0,e?3:1,.22,148,0,.79,4);
          fan(rage?.78:1.02,e&&rage?3:1,.32,152,0,.72,4);
        } else {
          shell(0,main);shell(.34,other+71);shell(.68,main-71);
          if(rage)shell(1.02,main+139);
        }
        break;
      }
      case 4: {
        const k=n%(e?3:2);
        if(k===0) {
          move(home,87,.56);
          field(0,clamp(main,120,360),79,e?5:3,.12,'spike',rage?76:46);
          move(away,g,1.82,57);
        } else if(k===1) {
          wave(0,home,dir,166,19);
          if(e || rage)wave(.03,away,-dir,166,19);
          if(rage)beam(1.64,f-86,8,.65,.21);
        } else {
          move(home,f-92,.66);rush(away,.97);
          move(away,g,.5);fan(0,rage?5:3,.31,105);
        }
        break;
      }
      case 5: {
        const k=n%(e?3:2);
        if(k===0) {
          const mark=clamp(main,89,391);
          column(0,mark,32,117,.86,.68,'arm');
          column(.48,mark-dir*79,29,86,.74,.65,'arm');
          if(e)column(.86,mark+dir*79,29,144,.84,.66,'arm');
          if(rage)column(1.65,other,30,112,.72,.57,'arm');
        } else if(k===1) {
          move(home,115,.68);
          ring(0,e?13:9,77,.05);
          if(rage||e)ring(.96,e?13:9,82,.29);
          pause(1.78);move(home,g,.65);
        } else {
          for(let i=0;i<3;i++)for(const s of [-1,1])
            column(i*.31,240+s*(208-i*68),38,rage?155:96,.68,.38,'arm');
          move(away,g,1.55,114);slam();
        }
        break;
      }
      case 6: {
        const k=n%(e?3:2);
        if(k===0) {
          for(let i=0;i<(e?3:2);i++)shell(.4*i,[main,other+101,main-100][i],true);
          if(rage)fan(1.85,3,.24,101);
        } else if(k===1) {
          rush(away,e?.97:1.21,.87);slam();
          column(.04,240,68,12,.79,1.6,'pool');
          if(rage)fan(.68,e?3:1,.33,124);
        } else {
          move(away,g,1.25,112);slam();
          field(0,240,104,4,.2,'spike',rage?76:43);
        }
        break;
      }
      case 7: {
        const k=n%(e?3:2);
        if(k===0){
          fan(0,1,0,184,0,.7,4);fan(.88,e?3:1,.25,157,0,.61,3);
          if(rage)fan(1.66,3,.35,161,0,.58);
        } else if(k===1){
          const predicted=clamp(main+p.vx*.44,27,453);
          column(0,predicted,43,113,.87,.42,'tail');
          column(.57,main,41,77,.78,.44,'tail');
          if(e)column(1.19,other,47,136,.79,.48,'tail');
          if(rage)wave(1.6,home,dir,191,13);
        } else {
          move(away,g,1.41,101);slam();
          wave(0,away,-dir,184,19);
          if(rage)wave(.82,away,-dir,184,19);
        }
        break;
      }
      case 8: {
        const k=n%(e?3:2);
        if(k===0) {
          move(240,89,.85,38);
          const qty=e?13:9;
          ring(0,qty,79,.41);ring(.82,qty,82,.41+Math.PI/qty);
          if(rage)ring(1.64,qty,85,.41);
          pause(rage?2.29:1.55);move(away,g,.91);
        } else if(k===1) {
          const idx=Math.floor(clamp(main-30,0,385)/82);
          for(let i=0;i<6;i++){
            if(i===idx)continue;
            column(Math.abs(idx-i)*.16,35+i*82,e?39:26,rage?131:71,.84,.61,'vent');
          }
          column(1.34,35+idx*82,39,94,.85,.65,'vent');
        } else {
          shell(0,main);shell(.31,other+68);shell(.62,other-68);
          if(rage)beam(1.61,f-21,8,.82,.29);
        }
        break;
      }
      case 9: {
        const k=n%(e?3:2);
        if(k===0) {
          move(home,f-92,.46);rush(away,.84,.8);
          move(away,g,.51);
          if(e&&rage)rush(home,1.22,.81);
        } else if(k===1) {
          move(away,g,1.51,111);slam();
          wave(0,away,-dir,187,17);
          if(e||rage)field(.75,240,103,4,.19,'spike',48);
        } else {
          field(0,240,93,5,.19,'spike',rage?84:52);
          fan(1.3,3,.23,118);
        }
        break;
      }
      case 10: {
        const k=n%(e?3:2);
        if(k===0) {
          column(0,main,32,f-19,.83,.39);
          beam(.23,f-20,10,.87,.27);
          if(e||rage){
            beam(1.45,f-82,10,.73,.32);
            column(1.46,other+dir*73,26,f-19,.76,.41);
          }
        } else if(k===1) {
          move(home,102,.63);
          fan(0,e?3:1,.29,187,0,.76,4);
          fan(.87,e?3:1,.35,168,0,.71,4);
          if(rage)fan(1.76,3,.23,182,0,.69,4);
          pause(rage?2.55:1.71);move(home,g,.54);
        } else {
          for(let i=0;i<3;i++){
            column(0,53+152*i,32,f-20,.91,.35);
            column(1.13,127+152*i,32,f-20,.82,.35);
          }
          if(rage)beam(1.59,f-15,17,.85,.25);
        }
        break;
      }
      case 11: {
        const k=n%(e?4:3);
        if(k===0) {
          const mid=clamp(main,100,380);
          for(let i=-1;i<=1;i++)column(i===0?.57:0,mid+i*84,36,f-21,.79,.34);
          if(e||rage)fan(1.38,3,.26,135);
        } else if(k===1) {
          move(away,g,1.62,112);slam();
          wave(0,away,-dir,183,17);
          if(rage||e)wave(.05,home,dir,183,17);
          if(rage)beam(1.78,f-21,7,.82,.29);
        } else if(k===2) {
          move(240,98,.89,32);
          ring(0,e?15:10,92,.21);
          if(e||rage)ring(.84,e?15:10,97,.41);
          if(e&&rage)ring(1.68,15,100,.21);
          pause(e&&rage?2.41:1.62);move(home,g,.88);
        } else {
          beam(0,f-82,14,.73,.36);
          beam(.89,f-12,19,.76,.26);
          for(let i=0;i<3;i++)column(1.88,72+i*161,39,f-16,.8,.46);
          if(rage)beam(2.75,f-22,9,.74,.24);
        }
        break;
      }
    }
    b.next=b.t+end+(rage?.49:.76)+(e?0:.21);
  }
  function shellPos(a,f,t){
    const u=clamp(t/.92,0,1);
    return [mix(a.x,a.X,u),mix(a.y,f-5,u)-4*u*(1-u)*Math.min(94,a.y-24)];
  }
  function step(b,dt,api) {
    if(!b || b.hp<=0 || !api.players.length)return;
    b.t+=dt;
    b.pulse=Math.max(0,b.pulse-dt);
    b.warning=Math.max(0,b.warning-dt);
    if(b.hp<=b.max*.49 && b.phase===1) {
      b.phase=2; b.pulse=.68;
      api.sound('warn');api.spark(b.x,b.y,b.color,13);
    }
    if(b.t>=b.next)script(b,api);
    const O=b.ox,f=b.floor,t=b.t;
    while(b.move.length && t>=b.move[0].t) {
      const m=b.move[0], u=clamp((t-m.t)/m.d,0,1);
      const linear=m.linear?u:ease(u);
      b.x=O+mix(m.x,m.X,linear);
      b.y=mix(m.y,m.Y,linear)-m.arc*4*u*(1-u);
      if(u<1)break;
      b.move.shift();
    }
    const target=api.players[(b.turn-1+api.players.length)%api.players.length];
    b.aim=Math.atan2(target.y-(target.prone?6:16)-b.y,target.x-b.x);
    b.face=target.x>b.x?1:-1;
    for(const a of b.events) {
      const passed=t-a.t, u=passed-a.tell;
      if(passed<0)continue;
      if(!a.locked) {
        a.locked=true;
        if(a.type==='fan') {
          const p=api.players[a.target%api.players.length];
          a.aim=Math.atan2(p.y-(p.prone?6:15)-b.y,p.x-b.x)+a.offset;
        }
        if(a.type==='shell') {a.x=b.x-O; a.y=b.y-9;}
        if(b.warning<=0 && a.tell>.5) {api.sound('warn');b.warning=.49;}
      }
      if(a.type==='fan' && u<0)b.aim=a.aim;
      if(u<0 || u>=a.d)continue;
      if(!a.fired) {
        a.fired=true;
        switch(a.type) {
          case 'fan':case 'ring':{
            const ring=a.type==='ring';
            api.sound(ring?'launch':'enemy');
            for(let j=0;j<a.count;j++) {
              const angle=ring?a.arc+j*TAU/a.count:a.aim+(j-(a.count-1)*.5)*a.spread;
              const x=Math.cos(angle), y=Math.sin(angle);
              api.shot(b.x+x*b.w*.38,b.y+y*b.h*.38,x*a.v,y*a.v,a.r||3,
                ring?b.color:'#ff6944',5.3,0);
            }
            break;
          }
          case 'rush':api.sound('launch');api.shake(2);break;
          case 'wave':api.sound('enemy');api.spark(O+a.X,f-4,b.color,5);break;
          case 'col':
            if(!b.lastHit || t-b.lastHit>.17) {
              api.sound(a.style==='bolt'?'laser':'boom');
              api.shake(1.4);b.lastHit=t;
            }
            api.spark(O+a.X,f-5,b.color,5);break;
          case 'beam':api.sound('laser');api.shake(2.3);break;
          case 'slam':api.sound('boom');api.shake(3);api.spark(O+a.X,f-6,b.color,14);break;
          case 'shell':api.sound('launch');break;
        }
      }
      switch(a.type) {
        case 'wave':{
          const X=a.X+a.sign*a.speed*u;
          api.harm(O+X-7,f-a.height,14,a.height);break;
        }
        case 'rush':
          b.face=a.dir;
          api.harm(b.x-b.w*.39,b.y-b.h*.4,b.w*.78,b.h*.79);break;
        case 'col':
          api.harm(O+a.X-a.width*.5,f-a.height,a.width,a.height);break;
        case 'beam':api.harm(O,a.Y-a.h*.5,480,a.h);break;
        case 'shell':{
          if(u<.92) {
            const [x,y]=shellPos(a,f,u);
            api.harm(O+x-4,y-4,8,8);
          } else {
            if(!a.burst) {
              a.burst=true;api.spark(O+a.X,f-4,b.color,9);api.sound('boom');api.shake(1.3);
            }
            api.harm(O+a.X-15,f-16,30,16);
          }
          break;
        }
      }
    }
    b.events=b.events.filter(a=>t<a.t+a.tell+a.d);
  }
  const warn='#ffd04a', hot='#ff5541', white='#fffedb', dark='#291634';
  function box(c,x,y,w,h,color){
    c.fillStyle=color;
    c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  }
  function dash(c,x,y,w,h,count,vertical,color){
    for(let i=0;i<count;i++)box(c,x+(vertical?0:i*9),y+(vertical?i*9:0),w,h,color);
  }
  function chevron(c,x,y,d,color){
    for(let i=-4;i<=4;i++)box(c,x-d*Math.abs(i),y+i,3,1,color);
  }
  function arrow(c,x,y,color){
    for(let i=-4;i<=4;i++)box(c,x+i,y-Math.abs(i),1,3,color);
  }
  function wheel(c,x,y,r,n,angle,color) {
    for(let i=0;i<n;i++){
      const a=angle+i/n*TAU;
      box(c,x+r*Math.cos(a)-1,y+r*Math.sin(a)-1,2,2,color);
    }
  }
  function splash(c,x,f,w,h,color,t) {
    box(c,x-w/2,f-4,w,4,color);
    for(let i=0;i<7;i++) {
      const y=(Math.sin(i*4.92+t*31)+1)*h*.39+h*.19;
      box(c,x-w/2+i*w/7,f-y,w/7+1,y,color);
      box(c,x-w/2+i*w/7,f-y,w/7+1,2,white);
      box(c,x-w/2+i*w/7,f-y-7+Math.sin(i+t*19)*3,2,2,color);
    }
  }
  function draw(c,b,t) {
    if(!b || b.hp<=0)return;
    c.save(); c.translate(b.ox,0);
    const f=b.floor, X=b.x-b.ox,Y=b.y,col=b.color;
    t=b.t; // pause-safe
    if(b.pulse>0) {
      wheel(c,X,Y,33+(1-b.pulse/.68)*31,36,t*1.8,col);
      wheel(c,X,Y,26+(1-b.pulse/.68)*29,23,-t*1.5,white);
    }
    for(const a of b.events) {
      const passed=t-a.t,u=passed-a.tell;
      if(passed<0 || u>=a.d || !a.locked)continue;
      const flash=(Math.floor(t*14)%2)===0, alarm=flash?warn:hot,
        lit=flash?white:warn, q=clamp(passed/(a.tell||1),0,1);
      switch(a.type) {
        case 'fan':
        case 'ring':{
          const ring=a.type==='ring', r=Math.min(b.w,b.h)*.46;
          for(let i=0;i<a.count;i++) {
            const ang=ring?a.arc+TAU*i/a.count:a.aim+(i-(a.count-1)*.5)*a.spread;
            const dx=Math.cos(ang),dy=Math.sin(ang);
            const xx=X+dx*r,yy=Y+dy*r;
            box(c,xx-2,yy-2,5,5,dark);box(c,xx-1,yy-1,3,3,lit);
            for(let j=0;j<(ring?3:12);j++) {
              const z=j*8+6+(passed*24)%8;
              box(c,xx+z*dx,yy+z*dy,2,2,alarm);
            }
            if(!ring)wheel(c,xx,yy,4+9*(1-q),9,t*2,lit);
          }
          break;
        }
        case 'rush':{
          const x=Math.min(a.x,a.X),w=Math.abs(a.x-a.X),h=b.h*.82,y=a.Y-h*.5;
          c.globalAlpha=u<0?.11+.12*q:.22;
          box(c,x,y,w,h,u<0?hot:col);c.globalAlpha=1;
          dash(c,x,y,6,1,Math.floor(w/9),false,alarm);
          dash(c,x,y+h,6,1,Math.floor(w/9),false,alarm);
          if(u<0)for(let j=0;j<w-20;j+=32)
            chevron(c,a.x+a.dir*(j+passed*54%32),a.Y,a.dir,lit);
          else for(let i=0;i<9;i++)box(c,X-a.dir*(33+Math.sin(i*11+t*28)*17),
            y+5+i*(h-10)/8,-a.dir*(12+i%3*6),1,i%2?white:col);
          break;
        }
        case 'beam':{
          const y=a.Y-a.h*.5;
          if(u<0) {
            c.globalAlpha=.14+.21*q;
            box(c,0,y,480,a.h,hot);c.globalAlpha=1;
            dash(c,0,a.Y,5,1,54,false,alarm);
            for(const side of [0,1])for(let j=0;j<4;j++)
              chevron(c,side?472-j*8:6+j*8,a.Y,side?-1:1,lit);
          } else {
            box(c,0,y-2,480,a.h+4,hot);
            box(c,0,y,480,a.h,col);
            box(c,0,y+2,480,a.h-4,white);
            for(let j=0;j<22;j++)box(c,(t*316+j*21)%480,a.Y+Math.sin(t*42+j*4.3)*(a.h+3),8,1,col);
          }
          break;
        }
        case 'col':{
          const w=a.width,h=a.height,x=a.X-w/2,y=f-h;
          if(u<0) {
            c.globalAlpha=.12+.14*q;
            box(c,x,y,w,h,hot);c.globalAlpha=1;
            for(const xx of [x,x+w-1]) dash(c,xx,y,1,4,Math.ceil(h/9),true,alarm);
            box(c,x,f-3,w,3,dark);
            box(c,x,f-3,w*q,2,lit);
            arrow(c,a.X,f-10-6*Math.cos(9*t),lit);
            if(h>60)arrow(c,a.X,y+10,lit);
          } else if(a.style==='bolt'){
            box(c,x,y,w,h,col);
            box(c,x+4,y,w-8,h,white);
            for(let j=0;j<h;j+=4){
              const off=Math.round(Math.sin(t*35+j*.14)*5);
              box(c,x+off-2,y+j,4,4,col);box(c,x+w+off-3,y+j,4,4,col);
            }
          } else if(a.style==='arm' || a.style==='tail'){
            for(let j=0;j<h;j+=7) {
              const off=Math.sin(t*18+j*.12)*2;
              box(c,x+off,y+j,w,6,dark);box(c,x+2+off,y+j,w-4,5,col);
              box(c,x+5+off,y+j,3,4,white);
              box(c,x+w*.57+off,y+j+1,6,3,dark);
            }
            for(let k=0;k<10;k++)box(c,a.X-k,y-9+k,k*2+1,1,k<5?white:hot);
          } else if(a.style==='spike'){
            box(c,x,f-4,w,4,white);
            for(let j=0;j<h;j+=3) {
              const radius=2+(w*.5-2)*(j/h);
              box(c,a.X-radius,y+j,radius*2,3,col);box(c,a.X-radius,y+j,3,3,white);
            }
          } else splash(c,a.X,f,w,h,col,t);
          break;
        }
        case 'wave':{
          const x=a.X+a.sign*a.speed*Math.max(0,u);
          if(u<0) {
            for(let j=0;j<4;j++)chevron(c,a.X+a.sign*(8+j*9),f-11,a.sign,lit);
            dash(c,Math.max(0,a.sign>0?x:x-95),f-1,4,1,11,false,alarm);
          } else {
            for(let j=0;j<8;j++) {
              const h=a.height*(1-j/9),xx=x+a.sign*(5-j*3);
              box(c,xx,f-h,3,h,col);box(c,xx,f-h,3,2,white);
            }
            chevron(c,x,f-7,a.sign,white);
          }
          break;
        }
        case 'shell':{
          if(u<.92) {
            box(c,a.X-15,f-2,30,2,hot);
            for(const s of [-1,1])chevron(c,a.X+s*(18-12*clamp((u+.39)/1.31,0,1)),f-7,-s,lit);
            if(u<0)wheel(c,a.x,a.y,11-6*q,8,t*5,lit);
            else for(let j=5;j>=0;j--){
              const [x,y]=shellPos(a,f,u-j*.026);
              if(j===0){
                box(c,x-5,y-5,10,10,dark);box(c,x-4,y-4,8,8,col);
                box(c,x-2,y-3,4,4,white);
              } else box(c,x-2,y-2,6-j,6-j,j<3?warn:hot);
            }
          } else splash(c,a.X,f,30,16,col,t);
          break;
        }
        case 'slam':{
          for(const s of [-1,1])box(c,a.X+s*11,f-3,s*u*295,3,lit);
        }
      }
    }
    c.restore();
  }
  window.Raid={make,step,draw};
})();
