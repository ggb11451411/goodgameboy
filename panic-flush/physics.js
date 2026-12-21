'use strict';
const GAME=(()=>{
  const X=245, G=1120, STEP=1/120, RATE=60, MIN_A=21, MAX_A=69, MAX_P=100;
  const clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
  const pipe=(x,y,amp=0,speed=1.7,phase=0)=>({x,y,amp,speed,phase,type:'pipe'});
  const hang=(...args)=>({...pipe(...args),type:'hang'});
  const chapterNames=['稳住别抖','马桶长腿了','谁开了风扇','水管迷宫','极限憋气'];
  const chaptersEN=['Steady now','On the move','Wind tunnel','Pipe maze','Last drop'];
  const levels=[];
  // Each row specifies a distinct layout in world coordinates. Coordinates grow downwards.
  function row(name,en,x,y,r,opts={}){
    const id=levels.length+1, chapter=Math.floor(levels.length/10);
    const level={id,name,en,x,y,r,chapter,dx:0,dy:0,f:1.4,phase:0,wind:0,gust:0,wf:1.24,blocks:[],
      lid:0,open:.60,goal:[1.3,1.5,1.6,1.65,1.75][chapter],tank:[4.8,4.55,4.3,4.05,3.95][chapter],
      p:50,a:39,...opts};
    level.need=Math.round(level.goal*RATE);level.capacity=Math.round(level.tank*RATE);
    levels.push(level);
  }
  row('初来乍到','First flush',734,-72,68,{p:51,a:39});
  row('差一点点','A little further',842,-68,64,{p:48});
  row('近在眼前','Too close',578,-63,67,{p:57});
  row('垫起脚尖','On tiptoe',732,-138,64,{p:54,a:34});
  row('低一点','Take it down',688,-36,57,{p:65,a:43});
  row('最远那间','End stall',858,-100,54,{p:52,a:41});
  row('高处见','Up there',614,-171,58,{p:49,a:42});
  row('小号马桶','Pocket size',780,-61,44,{p:45});
  row('隔墙有水','Over the wall',705,-64,56,{blocks:[pipe(471,-147)],p:58,a:32});
  row('高抛练习','High arc',819,-94,55,{blocks:[pipe(501,-179)],p:62,a:34});
  row('先跟上','Keep up',725,-70,65,{dx:86,f:1.1});
  row('升降梯','Going up',761,-95,62,{dy:55,f:1.45});
  row('左右横跳','Side shuffle',707,-65,58,{dx:128,f:1.55});
  row('兜个圈子','Round we go',698,-100,62,{dx:72,dy:61,f:1.45});
  row('盖上了','Mind the lid',751,-78,63,{lid:3.9,open:.63});
  row('短跑冠军','Sprinter',668,-56,50,{dx:87,f:2.3});
  row('蹦蹦床','Trampoline',740,-121,57,{dy:76,f:1.85,p:59,a:42});
  row('上上下下','Bob and weave',774,-100,57,{dx:70,dy:51,f:1.9,phase:1.6});
  row('慢慢合上','Closing time',748,-74,53,{dx:92,f:1.45,lid:4.5,open:.59});
  row('移动靶','Moving target',711,-94,57,{dx:104,dy:46,f:1.52,blocks:[pipe(475,-137)],p:59,a:40});
  row('顺风局','Tailwind',810,-63,60,{wind:225,p:56});
  row('迎风而上','Headwind',763,-75,61,{wind:-268,p:53});
  row('倒灌','Backdraft',635,-118,59,{wind:295,p:51,a:41});
  row('穿堂风','Cross breeze',730,-71,55,{gust:242,wf:1.23});
  row('暴风眼','In the eye',820,-80,52,{wind:-188,gust:162,wf:1.47,p:66});
  row('小心回旋','Whirlwind',708,-86,57,{dx:72,f:1.58,wind:193,gust:119,wf:1.66});
  row('风吹盖子','Blown shut',765,-54,56,{wind:-170,lid:3.6,open:.56,phase:2.6});
  row('空中接力','Updraft',744,-99,52,{dy:52,wind:156,gust:175,wf:1.18,f:1.62});
  row('侧风漂移','Drifting',687,-88,49,{dx:93,f:1.37,gust:267,wf:2.05});
  row('风口浪尖','Full blast',766,-108,50,{blocks:[pipe(496,-166)],wind:-183,gust:134,wf:1.72,p:68,a:41});
  row('挡板','The barricade',734,-70,60,{blocks:[pipe(458,-180)],p:58,a:36});
  row('压低弧线','Low clearance',810,-52,54,{blocks:[hang(563,-126)],a:49,p:65});
  row('管道之间','Thread the gap',755,-64,55,{blocks:[pipe(488,-123),hang(488,-198)],p:57,a:37});
  row('伸缩管','Pop-up pipe',705,-87,53,{blocks:[pipe(481,-157,63,2.25)],p:59,a:42});
  row('窗户开了','Open window',792,-72,54,{blocks:[pipe(545,-124,46,1.6),hang(545,-195,46,1.6)],a:45,p:62});
  row('一高一低','Up and under',790,-65,53,{blocks:[pipe(411,-145),hang(668,-202)],p:62,a:41});
  row('反向机关','Opposites',758,-75,52,{blocks:[pipe(482,-149,54,2),hang(586,-205,48,2,3.14)],a:43,p:57});
  row('高高挂起','Above it all',749,-119,52,{dy:40,blocks:[pipe(529,-208)],p:64,a:43});
  row('看准时机','Perfect timing',761,-72,51,{lid:4,open:.56,blocks:[pipe(502,-141,57,1.57,1.3)],p:59,a:44});
  row('双管齐下','Double trouble',807,-90,50,{dx:51,blocks:[pipe(435,-159),pipe(635,-145,48,1.65)],p:64,a:45});
  row('再来一阵','Second wind',758,-79,51,{blocks:[hang(532,-159)],wind:94,gust:162,a:46,p:52});
  row('狭路相逢','Narrow escape',685,-82,48,{dx:86,f:1.99,blocks:[pipe(441,-145)],p:58,a:42});
  row('高空作业','Cloud nine',775,-157,50,{dy:47,f:1.51,wind:-168,gust:96,p:67,a:43});
  row('见缝插针','Through the slot',757,-71,46,{blocks:[pipe(483,-132),hang(483,-192)],lid:3.55,open:.54,a:43,p:59});
  row('乱流','Turbulence',749,-88,48,{dx:93,dy:40,f:1.66,gust:269,wf:1.22,p:60,a:42});
  row('快闪','Blink',722,-63,47,{dx:97,f:2.17,lid:3.7,open:.58,phase:1.3,wind:-134,p:61,a:43});
  row('水上芭蕾','Water ballet',799,-82,46,{dx:55,f:1.62,blocks:[pipe(503,-145,49,1.8),hang(503,-211,49,1.8)],wind:126,a:43,p:56});
  row('顶住逆风','Against the wind',744,-114,47,{blocks:[pipe(454,-190),pipe(606,-164,46,1.97)],wind:-237,gust:119,wf:1.4,p:76,a:44});
  row('最后一扇门','One last door',761,-73,45,{dx:75,f:1.44,lid:3.27,open:.54,blocks:[hang(450,-178),pipe(564,-112,42,1.92)],gust:129,a:43,p:59});
  row('滴水不漏','The final flush',740,-97,47,{dx:80,dy:38,f:1.52,wind:-84,gust:172,wf:1.26,lid:4.1,open:.60,blocks:[pipe(471,-161,48,1.67)],goal:2,tank:4.35,a:45,p:65});
  function target(l,t){
    const u=t*l.f+l.phase;
    const cycle=l.lid?((t/l.lid+l.phase/6.283)%1):0;
    const shut=l.lid?clamp(Math.min(cycle-l.open,1-cycle)*l.lid*5.7,0,1):0;
    return {x:l.x+l.dx*Math.sin(u),y:l.y+l.dy*Math.cos(u),r:l.r,shut,closed:shut>.78};
  }
  function wind(l,t){return l.wind+l.gust*Math.sin(t*l.wf+.32)}
  function edge(b,t){return b.y+b.amp*Math.sin(t*b.speed+b.phase)}
  function launch(l,clock,a,p){
    const vel=540+5.4*p,r=a*Math.PI/180;
    return {x:X,y:0,vx:vel*Math.cos(r),vy:-vel*Math.sin(r),ax:wind(l,clock),time:0};
  }
  function step(d,l,t,dt=STEP,tar=target(l,t)){
    const prevY=d.y,prevX=d.x;
    d.x+=dt*(d.vx+.5*dt*d.ax);d.y+=dt*(d.vy+.5*dt*G);
    d.vx+=dt*d.ax;d.vy+=dt*G;d.time+=dt;
    for(const b of l.blocks){
      if(d.x>b.x-22&&d.x<b.x+22&&(b.type==='pipe'?d.y>edge(b,t)-2:d.y<edge(b,t)+2))return 'pipe';
    }
    const {x,y,r,closed}=tar;
    const off=d.x-x;
    if(off>r-2&&off<r+60&&d.y>y-116&&d.y<y+15)return 'tank';
    if(d.vy>0&&prevY<=y+1&&d.y>=y-1){
      const part=clamp((y-prevY)/Math.max(.001,d.y-prevY),0,1);
      const diff=prevX+(d.x-prevX)*part-x;
      if(Math.abs(diff)<r-2){d.y=y;return closed?'lid':'in'}
      if(Math.abs(diff)<r+12)return 'edge';
    }
    if(Math.abs(off)<r-2&&d.y>=y-2&&d.y<y+9&&d.vy>15){
      d.y=y;return closed?'lid':'in';
    }
    if(off>-(r+9)&&off<r+7&&d.y>y+2&&d.y<y+56)return 'short';
    if(Math.abs(off)<r*.46&&d.y>=y+55&&d.y<=92)return "short";
    if(d.y>92||d.x>1050||d.x<-10||d.time>2.45)return d.x<x?'short':'long';
    return '';
  }
  function solve(l,t,a,p,points=null,dt=STEP){
    const d=launch(l,t,a,p);let result='';
    while(!result){
      result=step(d,l,t+d.time+dt,dt);
      if(points)points.push([d.x,d.y]);
    }
    return {result,d};
  }
  return {levels,target,wind,edge,launch,step,solve,clamp,X,G,STEP,RATE,MIN_A,MAX_A,MAX_P,chapterNames,chaptersEN};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=GAME;
