const ggbT=globalThis.GGB?.t ?? (s=>s);
import {stages,moving,clamp,on,active,arrived} from './routes.js';
export function fresh(role,level,cp=0,t=0){
 const s=stages[level]||stages[0],id=s.land[cp]?.save?cp:0,l=s.land[id];
 return {x:s.flight?0:id?l.x:level?(role?-.48:-1.82):0,y:s.flight?3:(l?.y??0),z:s.flight?0:id?l.z:(role?-1.3:1.3),u:0,v:0,w:0,angle:s.flight?Math.PI:level?(role?.65:1.03):.42,
 g:!s.flight,ground:id,cp:id,time:t,grace:.14,dash:0,cool:0,boost:false,skill:false,pose:0,ping:0,saveTime:0,knock:0};
}
export function field(s,flags,t){
 return s.land.map(l=>moving(l,t)).map(l=>active(l,flags)?l:null);
}
export function surface(p,land,limit=p.y+.154,margin=.11){
 let id=-1,high=-99;
 for(let j=0;j<land.length;j++){
  const l=land[j];
  if(l&&l.y>high&&l.y<=limit&&Math.abs(l.x-p.x)<=l.w*.5+margin&&Math.abs(l.z-p.z)<=l.d*.5+margin){
   const cx=Math.max(0,Math.abs(p.x-l.x)-l.w*.5+.47),cz=Math.max(0,Math.abs(p.z-l.z)-l.d*.5+.47);
   if(cx+cz>.78+margin)continue;
   high=l.y;id=j;
  }
 }
 return id;
}
export const storm=(l,t)=>(t+(l.storm||0))%4.45;
const ease=(a,b,by)=>a<b?Math.min(a+by,b):Math.max(b,a-by);
export function step(p,role,level,flags,t,dt,input,fx){
 const s=stages[level]||stages[0],{x:dx,z:dz,jump,skill}=input;
 const act=(key)=>fx(key,p.x,p.y+.22,p.z);
 p.pose=Math.max(0,p.pose-dt*1000);p.cool=Math.max(0,p.cool-dt);p.knock=Math.max(0,p.knock-dt);
 if(input.ping){p.ping=(p.ping+1)%999999;act('ping')}
 if(input.reset){
  const next=fresh(role,level,p.cp,t);next.ping=p.ping;Object.assign(p,next);act('back');return
 }
 if(s.flight){
  p.u=ease(p.u,dx*6.84,dt*32);p.w=ease(p.w,dz*5.91,dt*30);
  p.x=clamp(p.x+p.u*dt,-5.38,5.38);p.y=clamp(p.y-p.w*dt,.44,5.75);
  if((jump||skill)&&!p.cool){p.cool=.55;p.pose=490;act('ping')}
  return;
 }
 const land=field(s,flags,t);
 if(p.g&&p.ground>=0&&land[p.ground]&&land[p.ground].speed){
  const l=land[p.ground],prev=moving(s.land[p.ground],t-dt);
  p.x+=l.x-prev.x;p.z+=l.z-prev.z;p.y+=l.y-prev.y;
 }
 if(p.g&&!land[p.ground]){p.g=false;p.ground=-1}
 if(Math.hypot(dx,dz)>.06&&!p.knock&&!p.dash){
  const delta=Math.atan2(dx,dz)-p.angle;
  p.angle+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*22)
 }
 if(p.g){p.grace=.13;p.boost=false}
 else p.grace-=dt;
 if(jump)p.buffer=.155;
 else p.buffer=(p.buffer||0)-dt;
 const canJump=p.g||p.grace>0;
 if(p.buffer>0&&canJump&&!p.knock){
  p.v=8.85;p.g=false;p.grace=0;p.buffer=0;p.ground=-1;act('jump')
 }else if(role&&(skill||jump)&&!p.boost&&!p.knock&&(!p.g||skill)){
  p.v=p.g?12.37:9.22;p.g=false;p.grace=0;p.ground=-1;p.buffer=0;p.boost=true;p.pose=463;act('gust')
 }
 if(!role&&skill&&!p.cool&&!p.boost&&!p.knock){
  const a=Math.hypot(dx,dz)>.06?Math.atan2(dx,dz):Math.PI/2;
  p.angle=a;p.dash=.251;p.cool=.77;p.pose=318;p.boost=true;p.g=false;p.grace=0;p.ground=-1;
  p.u=Math.sin(a)*17.75;p.w=Math.cos(a)*17.75;p.v=Math.max(p.v,0);act('dash')
 }
 const oldY=p.y;
 if(p.dash>0){
  p.dash=Math.max(0,p.dash-dt);
  if(!p.dash){p.u*=.346;p.w*=.346}
 }else{
  if(!p.knock){
   const acc=(p.g?51:39)*dt;p.u=ease(p.u,dx*5.98,acc);p.w=ease(p.w,dz*5.98,acc)
  }
  p.v-=24*dt;p.y+=p.v*dt
 }
 p.x+=p.u*dt;p.z+=p.w*dt;
 let idx=surface(p,land,oldY+.17,.135);
 if(idx>=0&&p.y<=land[idx].y+.008&&p.v<=0&&!p.dash){
  const l=land[idx];
  if(!p.g&&p.v<-4)act('land');
  p.g=true;p.y=l.y;p.v=0;p.ground=idx;
  if(l.save&&p.cp!==idx&&l.x>(land[p.cp]?.x??-Infinity)&&Math.abs(p.x-l.x)<l.w/2-.41&&Math.abs(p.z-l.z)<l.d/2-.43){
   p.cp=idx;act('save')
  }
 }else{p.g=false;p.ground=-1}
 p.skill=p.pose>0;
 let strike=false;
 for(let [x,y,z,r,speed]of s.spin){
   const a=t*speed,bx=p.x-x,bz=p.z-z;
   if(Math.abs(bx*Math.sin(a)+bz*Math.cos(a))<.29&&Math.hypot(bx,bz)<r+.168&&p.y-y<.47&&p.y-y>-.25)strike=true
 }
 if(p.g&&land[p.ground]?.storm!=null&&storm(land[p.ground],t)>3.59)strike=true;
 if(strike&&!p.knock&&!p.dash&&!(p.shield>0)){
  p.v=5.9;p.u=-4;p.w=0;p.knock=.29;p.shield=1.26;p.g=false;p.grace=0;act('hit')
 }
 p.shield=(p.shield||0)-dt;
 if(p.y< -4.53||Math.abs(p.z)>11||p.x< -16){
  const lastPing=p.ping; Object.assign(p,fresh(role,level,p.cp,t));p.ping=lastPing;p.shield=1.3;act('back');
 }
}
export function goal(level,f,players,t){
 const s=stages[level];if(!s)return '';
 if(!level)return s.tip;
 if(s.flight)return ggbT('烬卫左右移动，霜卫控制升降，穿过金环');
 if((f&3)!==3){
  if(level===2&&(f&1))return ggbT('霜卫用二段跳登上月印高台，为烬卫放下踏板');
  if(level===3&&(f&2))return ggbT('跳过旋刃，烬卫冲过宽沟踩亮金色日印');
  if(level===4&&(f&1))return ggbT('烬卫别离开！霜卫过桥踩蓝色月印，固定吊桥');
  if(s.pair&&players.some((p,i)=>on(p,s.pads[i])))return ggbT('留在封印上，等队友踩亮另一边');
  return s.tip
 }
 const n=players.filter(p=>arrived(s,p)).length;
 if(n===1)return ggbT('一人已到达，等队友一起投信');
 if(n===2)return ggbT('传信中…');
 if(level===4)return ggbT('地板闪红时跳起避雷，乘移动平台抵达祭坛');
 if(level===5)return ggbT('在空中避开旋刃，到祭坛旁会合');
 return ggbT('跳过断崖，两人一起到祭坛旁投信')
}
