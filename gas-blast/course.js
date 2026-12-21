'use strict';
const Course=(()=>{
  const H=460,R=28,ground=417,ceiling=41,stepTime=1/120;
  const chapters=[['公共厕所','Public toilets'],['泡泡澡堂','Bubble baths'],['排风机房','Ventilation'],['失重马桶','Zero-G loo'],['末日肠胃','Gut reaction']];
  // Each route is a bespoke sequence, read left to right. Digit = preferred height.
  // p/l plungers, t/d telescoping plungers, b bucket, s shower, g double gates,
  // m moving gate, q squeezing gate, k duck, f fan; w/v are air columns.
  // A star marks a roll, + grants a shield, ! grants a chilli rush. Gaps use speed units.
  const rows=[
    ['有屁快放','Liftoff',173, 'p3* l6* b4*'],
    ['憋着别放','Hold it',180, 'b4* s6 p3* l7*'],
    ['一上一下','Up and down',182, 'l5* b3 l7* p4* s6'],
    ['皮搋子阵','Plunger patrol',190, 'p4* p2 l6* l7 p4*'],
    ['别碰黄鸭','Duck! Duck!',188, 'p4* k3* s6 k7* b4'],
    ['空中取纸','Paper route',190, 'g4* b4 s6* g5 p3* l5'],
    ['水桶腰','Bucket list',195, 'b5* l7 b3* k6 g4* p5'],
    ['花洒偷袭','Shower time',197, 's6 p4* s5 b3* s6 k4 p3*'],
    ['走中间','Middle seat',201, 'g5* g3 k6* g6 b3 g5*'],
    ['公厕大逃亡','Stall escape',204, 'p4* s6 k3 g5* l7 b3 k5 g4*'],
    ['肥皂保险','Soap policy',200, 'p4+ g3* k4 b4* s6 g5*'],
    ['弹簧屁','Spring loaded',203, 't4* d6 t4* d6 t3* s6'],
    ['该洗澡了','Bubble trouble',204, 's6* k6+ b3 g4* d6 k3 g6*'],
    ['鸭群出没','Quack attack',206, 'k4* k7 k3+ k5* s6 k2 k5* p4'],
    ['抽水马桶','Double flush',207, 'g4* t4 d5* p4 g6 d6 t4*'],
    ['浮动水位','High tide',209, 'm4* k6 b4+ d6* m5 t3 g4*'],
    ['澡堂滑梯','Waterslide',212, 'd6 p5* t3 s6 g5* k4 b4 m5*'],
    ['左搓右搓','Scrub a dub',211, 'm3* m5 m6* k5 l7+ t3 d6 m4*'],
    ['捏紧鼻子','Hold your nose',213, 'k4 t3* g5 l7+ b3* d6 k5 m5* l6'],
    ['鸭王归来','King duck',216, 'g4* k6 d6 m4* k5+ b3 m6 k4 t4* d6'],
    ['下水道逆流','Updraft',203, 'p4* w4 l6* k4 b3 w5 g4*'],
    ['喷气试验','Downwash',207, 's6* v5 b4* g5 t4 v5 m6*'],
    ['排气扇','Blades out',213, 'f6* p4 f3* d6 g6+ f5 p4*'],
    ['风往哪吹','Which way?',215, 'w5 g3* v4 g6* k4 w5 f7 g4*'],
    ['离心力','Spin cycle',218, 'f4* f7 d6 f3* t4 l6+ f5 g6*'],
    ['漏风了','Air leak',220, 'v5 b3* s6 w4 m4* f3 d6 t4* g4'],
    ['辣椒加速','Chilli kick',215, 'g5* p4! f6 m3* s6 k5 v5 b4*'],
    ['穿风引线','Wind tunnel',222, 'f6 v5 p3* d6 w4 k6* g5 m4 t3*'],
    ['大喘气','Catch your breath',224, 'm6* w4 l6 f4* p4+ v6 b4 f3 g6* d6'],
    ['反向排气','Reverse thrust',225, 'g4 f6* v5 t4 d6! k3* w5 m5 f4 p3* l6'],
    ['太空厕所','Space station',205, 'p4* d6 m5* f5+ t4 g6 k4*'],
    ['失重了','Float away',209, 'k4* g4 m6* b4 f3 g6 t4* s6'],
    ['开合测试','Mind the gap',210, 'q5* p4 q4* d6 f7 t3 q5*'],
    ['蓝色星球','Pale blue dot',213, 's6* w4 b4 m4* f6 v5 g5 q4*'],
    ['轨道偏移','Off course',217, 'm4* q5 k5+ f6 d6* t4 v5 m6* b3'],
    ['卫星马桶','Satellite loo',216, 'k3 f6* g4 p3 k6* m4 l7 f5 q5*'],
    ['万有引力','Gravity well',218, 'v4 g5* t4 d6! f3 w5* m4 m6 q5*'],
    ['漂浮的纸','Floating paper',220, 'f6 m4* k3 v5 p4* q5 s6 k6 g4* t4'],
    ['第一次登月','Moon landing',222, 'm5* f7 w4 d6 b3* v5 t4 q4 l7 m5*'],
    ['火箭返航','Re-entry',225, 't4* m5 v4 f6 p4! q5* k3 l6 w5 m4* q5'],
    ['吃坏肚子','Bad leftovers',225, 'g5* k4 s6 t4* v5 p3 d6 g5+ f7 m4*'],
    ['禁止明火','No open flames',226, 'b4! f3* l6 q5 k7 m4* p3 d6 f4 g6*'],
    ['金刚铁臀','Buns of steel',229, 'q4* f6 d6 t4 m5+ f4* w5 q4 k5 g6*'],
    ['一泻千里','Full throttle',232, 'm5* t4 v5 b3* m6 f3! w5 d6 q5* g4'],
    ['排队憋气','Wait your turn',230, 'd6 g5* k4 b4 t3* m6 v4 f6 q4* d6 k5'],
    ['高压锅','Pressure cooker',234, 'q4* w5 f6 m5 v4 b4* f3 t4+ l6 m4 q6*'],
    ['左右为难','Split decision',235, 'k5* f6 g4 d6 v5 m4* k4 w5 f7 q4* p4'],
    ['一口仙气','Second wind',237, 'f6 q4* p3 d6 m4 v4 g6* k5 d6 w4 t3* q5'],
    ['肠道极限','Gut check',237, 't4* f4 k6 q4 w5 d6* m5 b4 v5 f4 m6* g4'],
    ['最后一屁','The final toot',239, 'p4* s6 k5 q4 f6 v5 t4* m6 d6 w4 f6 q5 k3 m5* g4']
  ];
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const levels=rows.map(([zh,en,speed,route],i)=>{
    const ch=Math.floor(i/10),id=i+1;
    const space=ch===3;
    const cols=route.split(' '),obs=[],items=[];
    let x=i===0?404:429;
    cols.forEach((code,j)=>{
      const type=code[0],lane=+code[1],tag=code[2];
      const target=lane*46;
      const gap=[264,241,229,222,206][ch]-(i%10)*1.6;
      const phase=(j*1.9+id*.834)%6.283;
      const o={type,x,lane,target,gap,phase,rate:1.85+((j*2+i)%5)*.14};
      obs.push(o);
      if(tag){
        let y=target,ix=x;
        if('kpftb'.includes(type)) y=target-14;
        if('lsd'.includes(type)) y=target+8;
        if(type==='f'||type==='k') y=lane>=5?target-141:target+143;
        if(type==='w')y=170;
        if(tag!== '*'){ix=x-134;y=target}
        if(j===0&&i===0){ix=x-57;y=214}
        items.push({type:tag,x:ix,y:clamp(y,64,H-64),id:items.length});
      }
      const beat=i===0?1.98:[1.71,1.59,1.49,1.57,1.45][ch]+((id*3+j*5)%7)*.033;
      x+=Math.round(speed*beat);
    });
    return {id,zh,en,speed,ch,space,obs,items,finish:x+59,acc:space?650:1060,cap:space?267:330};
  });
  function geometry(o,t){
    let top=0,bot=H,cy=0,r=0,w=44,wind=0;
    let v=Math.sin(o.rate*t+o.phase),y=o.target,gap=o.gap;
    switch(o.type){
      case 'p':bot=y+109;break;
      case 't':bot=y+91+v*46;break;
      case 'l':top=y-103;break;
      case 'd':top=y-88+v*45;break;
      case 's':top=y-86;w=57;break;
      case 'b':bot=y+86;w=55;break;
      case 'm':y+=v*54;top=y-gap/2;bot=y+gap/2;break;
      case 'q':gap+=v*44-6;top=y-gap/2;bot=y+gap/2;break;
      case 'g':top=y-gap/2;bot=y+gap/2;break;
      case 'k':cy=y+v*50;r=44;break;
      case 'f':cy=y+v*37;r=56;break;
      case 'w':case 'v':wind=o.type==='w'?-535:535;w=92;break;
    }
    return {x:o.x,top:Math.max(0,top),bot:Math.min(H,bot),cy,r,w,wind,type:o.type};
  }
  function state(){return {frame:0,x:0,y:304,vy:0,mask:0,papers:0,shield:false,safe:0,boost:0,mode:'play',hit:'',last:0}}
  function collide(y,g,dx,extra=0){
    const r=R+extra,over=Math.max(0,dx-g.w);
    if(g.r)return dx*dx+(y-g.cy)**2<(g.r+r)**2;
    if(over>=r||g.wind)return false;
    return (g.top>0&&over**2+Math.max(0,y-g.top)**2<r*r)||(g.bot<H&&over**2+Math.max(0,g.bot-y)**2<r*r);
  }
  // Course moves on a fixed clock. Replay, live play and collision tests use exactly the same step.
  function step(l,s,on,event=null){
    if(s.mode!=='play')return;
    let speed=l.speed*(s.boost>0?1.42:1);
    s.x+=speed*stepTime;const t=++s.frame*stepTime;
    s.safe=Math.max(0,s.safe-stepTime);
    s.boost=Math.max(0,s.boost-stepTime);
    let wind=0;
    for(const o of l.obs){
      if(o.x>s.x+93)break;
      if(Math.abs(o.x-s.x)<92&&(o.type==='w'||o.type==='v'))wind+=o.type==='w'?-535:535;
    }
    let accel=(on?-l.acc*1.07:l.acc)+wind;
    if(on&&!s.last&&s.vy>0)s.vy*=.69;
    s.last=on?1:0;
    s.vy=clamp(s.vy+stepTime*accel,-l.cap,l.cap);
    s.y+=s.vy*stepTime;
    if(s.y>=ground){s.y=ground;s.vy=0}
    if(s.y<=ceiling){s.y=ceiling;s.vy=0}
    for(const item of l.items){
      if((s.mask>>item.id)&1)continue;
      if((s.x-item.x)**2+(s.y-item.y)**2<58**2){
        s.mask|=1<<item.id;
        if(item.type==='*')s.papers++;
        else if(item.type==='+')s.shield=true;
        else s.boost=2.2;
        if(event)event(item.type,item);
      }
    }
    if(!s.safe&&!s.boost){
      for(const o of l.obs){
        if(o.x>s.x+95)break;
        let d=Math.abs(s.x-o.x);if(d>95)continue;
        const g=geometry(o,t);
        if(collide(s.y,g,d)){
          if(s.shield){s.shield=false;s.safe=1.08;if(event)event('pop',o);break}
          s.mode='hit';s.hit=o.type;return;
        }
      }
    }
    if(s.x>=l.finish){s.x=l.finish;s.mode='win'}
  }
  return {levels,geometry,state,step,stepTime,chapters,ground,ceiling,H,R,clamp,collide};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Course;
