const ggbT=globalThis.GGB?.t ?? (s=>s);
// Coordinates are (east, height, south). Times use the room clock in seconds.
const island=(x,y,z,w,d,kind='grass',props={})=>({x,y,z,w,d,kind,...props});
const start=()=>island(0,0,0,7.8,6.8,'grass',{save:true});
const end=(x,y=0,z=0)=>island(x,y,z,6.5,6,'post',{save:true});
const deck=(x,y,z,w,d,need,props={})=>island(x,y,z,w,d,'wood',{need,...props});
export const stages=[
 {name:ggbT('守夜庭院'),theme:0,tip:ggbT('跑一跑，试试跳跃和专属技能'),land:[island(0,0,0,13,8,'post',{save:true}),island(9,.7,-1.5,3.6,4),island(-9,1.1,1,3.6,3.8)],pads:[],stamps:[],spin:[]},
 {name:ggbT('断钟回廊'),theme:0,tip:ggbT('同时站上各自的日印和月印，升起吊桥'),pair:true,
 land:[start(),deck(5.8,0,0,4.4,2.85,3),island(10,0,0,4.8,5.4,'grass',{save:true}),island(15,.46,-1.6,3.5,4.2),end(21)],
 pads:[[1.75,0,1.65],[1.75,0,-1.65]],stamps:[[5.9,1,0],[15,1.4,-2.25],[20,1,1.6]],spin:[]},
 {name:ggbT('余火深渊'),theme:1,tip:ggbT('烬卫朝右跳起再冲刺，踩下金色日印召来浮台'),
 land:[start(),deck(6.5,0,0,3.5,3.2,1,{dx:2.45,speed:1.35}),island(11.4,0,0,4.5,6,'grass',{save:true}),
 deck(14.6,1.14,1.1,3.15,2.6,2),island(16.65,2.38,-1.2,4.6,4.8,'grass',{save:true}),island(21,1.2,1.2,3.35,4),end(26.8,0,.25)],
 pads:[[11,0,0],[16.6,2.38,-1.4]],stamps:[[6.35,1,0],[16.6,3.4,-2.7],[21,2.3,1.8]],spin:[]},
 {name:ggbT('沉降钟楼'),theme:2,tip:ggbT('霜卫先用二段跳登上高台，给烬卫开升降梯'),
 land:[start(),deck(4.55,1.25,-.6,2.4,3.2,2,{dy:1.25,speed:1.65}),island(7.8,2.5,-.65,4.4,5,'grass',{save:true}),
 island(13.7,2.5,.3,5.9,6.1,'clock',{save:true}),deck(19.4,2.4,.25,5.9,2.35,1,{dz:2.3,speed:1.42}),island(24.4,2.36,.1,4.6,5,'grass',{save:true}),end(30.8,1.8,-1.6)],
 pads:[[24.3,2.36,.25],[7.7,2.5,-.75]],stamps:[[8.7,3.55,-2.2],[13.75,3.6,2.2],[19.5,3.5,.2]],spin:[[13.7,2.5,.3,2.82,1.55]]},
 {name:ggbT('雷鸣长堤'),theme:3,tip:ggbT('烬卫留在金色日印上，帮霜卫维持吊桥'),hold:true,
 land:[start(),deck(7.3,.05,.2,7.35,2.65,1,{hold:true}),island(13.6,0,0,5.65,5.7,'grass',{save:true}),
 island(18.6,.3,-1.8,3.7,3.8,'clock',{storm:0}),island(23.5,.55,1.15,4.4,4.6,'clock',{storm:2.1,save:true}),
 deck(27.4,.4,0,2.9,3.2,3,{dz:2.9,speed:1.45}),end(32.4,0,-1.4)],
 pads:[[2.72,0,.2],[13.6,0,0]],stamps:[[7.3,1,.2],[18.6,1.35,-1.9],[23.5,1.6,1.2]],spin:[]},
 {name:ggbT('双月圣堂'),theme:4,tip:ggbT('烬卫走近处的金色石道，霜卫走远处的银蓝石道'),pair:true,
 land:[start(),island(7.15,.1,3.15,3.9,3.6,'sun',{save:true}),island(7.15,2.26,-3.15,4,3.8,'moon',{save:true}),
 island(12.2,2.75,-3.85,3.6,3.4,'moon',{dz:1.1,speed:1.24}),island(17.4,2.3,-3,4,4.4,'moon',{save:true}),
 island(16.75,0,3.15,5.3,4.6,'sun',{save:true}),deck(19.6,1.1,-1.1,3,3.2,3),deck(20.35,.16,2,3.05,3,3),
 island(23.75,0,0,4.65,6,'clock',{save:true}),island(29.45,.45,.2,4.36,4.8,'clock',{save:true}),end(35.8,1.14,-.8)],
 pads:[[16.9,0,3.1],[17.45,2.3,-3.2]],stamps:[[7.1,1,3.5],[12.2,3.8,-3.85],[29.45,1.7,1.9]],spin:[[23.75,0,0,2.46,1.7],[29.45,.45,.2,2.18,-2.25]]},
 {name:ggbT('日蚀之门'),theme:5,tip:ggbT('烬卫控制左右，霜卫控制升降。一起穿过金环，击碎日蚀封印'),flight:true,land:[],pads:[],spin:[],stamps:[]}
];
export const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
export const count=n=>((n&4)>0)+((n&8)>0)+((n&16)>0);
export function moving(l,t){
 if(!l.speed)return l;
 const s=Math.sin(t*l.speed);
 return {...l,x:l.x+s*(l.dx||0),y:l.y+s*(l.dy||0),z:l.z+s*(l.dz||0)};
}
export const on=(p,pos,d=1.14)=>p&&pos&&p.g&&Math.abs(p.y-pos[1])<.28&&Math.hypot(p.x-pos[0],p.z-pos[2])<d;
export const active=(l,f)=>!l.need||(l.need&f)===l.need;
export function arrived(s,p){
 const l=s.land.at(-1);
 return l&&on(p,[l.x,l.y,l.z],2.12);
}
export function ring(t){
 const age=Math.max(0,t-2.5), n=Math.floor(age/6.4), phase=age-n*6.4;
 const targets=[[-3.15,1.75],[3.2,4.85],[-1.65,4.55],[2.7,1.7],[-3.2,3.45],[.25,2.4]];
 const [x,y]=targets[n%targets.length];
 return {x,y,n,phase,z:(phase-5.3)*8,open:phase>=4.65&&phase<5.95};
}
export function progress(i,flags,a,b,t){
 const s=stages[i];
 if(!s||!i)return {flags,done:false};
 if(s.flight){
  const r=ring(t),mark=(r.n+1)<<8;
  if(r.open&&a&&b&&mark>(flags&~255)&&Math.hypot(a.x-r.x,b.y-r.y)<1.65){
   flags=mark|(flags&31)|(4<<count(flags));
  }
  return {flags,done:count(flags)===3};
 }
 const f=on(a,s.pads[0]),r=on(b,s.pads[1]);
 if(s.hold)flags=(flags&2)||((flags&1||f)&&r)?(flags|3):((flags&~1)|(f?1:0));
 else if(s.pair){if(f&&r)flags|=3}
 else flags|=(f?1:0)|(r?2:0);
 s.stamps.forEach(([x,y,z],j)=>{
  if([a,b].some(p=>p&&Math.hypot(p.x-x,p.y+.88-y,p.z-z)<1.3))flags|=4<<j;
 });
 return {flags,done:(flags&3)===3&&arrived(s,a)&&arrived(s,b)};
}
