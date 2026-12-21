const ggbT = globalThis.GGB?.t ?? (text => text);
/* RUSHLINE. The same 60Hz simulation runs on each client and in the finish judge.
   Commands are [integer tick, jump | slide | dash]. Physics never uses wall time. */
export const names=[ggbT('落日天台'),ggbT('霓虹高架'),ggbT('云顶疾行')];
export const colors=['#ffce27','#47f5ff'];
export const Hz=60, DEADLINE=60*145, FRAME=1000/60;
export const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
// Hand-authored sections: H hurdle, G gate, T twin hurdles, B booster, P spring,
// ^ ascending express path, C cut, D wide cut, L long cut, $ energy, U/E roof step.
const patterns=[
 'H G B C H $ G C ^ H G D B T C P L G ^ T D H G B C T G $ D ^ H B L G T C $ B H',
 'C G H B D ^ T G C U H G P L T B D G ^ C T U D B G T P L ^ G H E C B T D G P L G ^ T C B G D T H B',
 'B D T G ^ L H G P L T U D B ^ G D T G C ^ B L H T G E D P L G T U C B D H ^ L T G B D ^ G H P L T G D B L G T D H B'
];
export function course(id=0){
 const roofs=[],items=[],gems=[],ops=[],ledges=[];
 let x=800,level=382,begin=-1300,n=0;
 const gem=(xx,yy)=>gems.push({x:Math.round(xx),y:Math.round(yy),id:gems.length});
 const place=(kind,xx,y,w,h)=>items.push({kind,x:xx,y,w,h,id:items.length});
 function cut(width,newLevel){
   roofs.push({x:begin,end:x,y:level});
   ops.push({kind:'gap',x,w:width,y:level,high:newLevel<level});
   let long=width>=300;
   for(let i=0;i<5;i++)gem(x-24+(width+48)*i/4,level-58-(long?144:83)*Math.sin(Math.PI*i/4));
   x+=width;begin=x;level=newLevel;
 }
 const spacing=[516,480,452][id];
 
 for (let ch of patterns[id].split(' ')){
   n++;
   let xx=Math.round(x),y=level;
   if(ch==='C'||ch==='D'||ch==='L'||ch==='U'||ch==='E'){
     let newLevel=ch==='U'?338:ch==='E'?410:[382,366,406,382][(n+id*3)%4];
     let width=ch==='C'?136:ch==='L'?345+id*15:ch==='D'?230+id*13:162;
     cut(width,newLevel);x+=spacing-60;
   }else if(ch==='^'){
     // A quicker upper line above street-level obstacles.
     ledges.push({x:xx,end:xx+445,y:y-97},{x:xx+535,end:xx+925,y:y-148});
     place('gate',xx+223,y-40,105,47);
     place('barrier',xx+660,y,70,66);
     place('boost',xx+54,y-97,106,7);
     place('boost',xx+715,y-148,107,7);
     for(let i=0;i<5;i++)gem(xx+101+i*70,y-140);
     for(let i=0;i<4;i++)gem(xx+585+i*85,y-190);
     ops.push({kind:'high',x:xx,y,w:925});x+=960+spacing;
   }else if(ch==='G'){
     place('gate',xx,y-40,111,140);
     for(let i=0;i<3;i++)gem(xx+12+40*i,y-18);
     ops.push({kind:'gate',x:xx,y,w:111});x+=spacing+34;
   }else if(ch==='P'){
     place('spring',xx,y,114,10);ops.push({kind:'spring',x:xx,y,w:114});x+=84;
   }else if(ch==='B'){
     place('boost',xx,y,144,8);x+=spacing-100;
   }else if(ch==='$'){
     for(let i=0;i<5;i++)gem(xx+65*i,y-38);x+=spacing+86;
   }else{
     let w=ch==='H'?62:128,h=ch==='H'?62:86;
     place('barrier',xx,y,w,h);ops.push({kind:'barrier',x:xx,y,w});
     for(let i=-1;i<=1;i++)gem(xx+w/2+i*57,y-h-73+i*i*25);x+=spacing+(ch==='T'?70:0);
   }

 }
 const finish=x+260;roofs.push({x:begin,end:finish+1500,y:level});
 return {id,roofs,ledges,items,gems,ops,finish,base:[5.92,6.56,7.02][id],meters:Math.round(finish/25)};
}
export const maps=patterns.map((_,i)=>course(i));
export function spawn(track){
 const p=()=>({x:0,y:382,v:0,vy:0,on:true,jumps:0,coyote:5,boost:0,dash:0,cd:0,slide:0,stun:0,
  safe:0,fall:0,miss:0,land:0,combo:0,impact:0,knock:0,attack:0,buffer:0,lastGem:-1,gems:0,
  lastItem:-1,seg:0,target:0,hits:0,leaps:0,fx:'',fxT:0,ix:0,stride:0,slam:0,gix:0,oix:0});
 return {t:0,track,p:[p(),p()],end:0,winner:-1};
}
export function copy(g){return {...g,p:g.p.map(p=>({...p}))}}
function effect(p,name,ticks=20){p.fx=name;p.fxT=ticks}
function leap(p){
 p.jumps=(p.on||p.coyote>0)?1:2;
 p.coyote=0;p.vy=p.jumps===1?-12.25:-11.5;
 p.on=false;p.slide=0;p.slam=0;p.leaps++;p.buffer=0;
 effect(p,p.jumps===1?'jump':'double',14);
}
function move(p,m,t,inputs){
 while(p.ix<inputs.length&&inputs[p.ix][0]<t)p.ix++;
 for(let k of ['boost','cd','dash','slide','stun','safe','land','knock','attack','impact','buffer','fxT','coyote','slam'])if(p[k])p[k]--;
 if(!p.fxT)p.fx='';
 if(p.fall){
   p.fall--;p.vy+=.56;p.y+=p.vy;p.x+=1.4;
   if(!p.fall){
     let r=m.roofs[p.target];p.seg=p.target;p.x=r.x+44;p.y=r.y;p.on=true;p.vy=0;p.jumps=0;p.safe=45;p.coyote=5;
     effect(p,'recover',24);
   }
   return;
 }
 for(;p.ix<inputs.length&&inputs[p.ix][0]===t;p.ix++){
   const cmd=inputs[p.ix][1];
   if(p.stun>12)continue;
   if(cmd===1)p.buffer=7;
   if(cmd===2){
     if(p.on){if(p.slide<9)p.slide=35;effect(p,'slide',12)}
     else{p.vy=15;p.slam=27;p.dash=0;effect(p,'drop',10)}
     p.buffer=0;
   }
   if(cmd===3&&!p.cd&&!p.stun){
     p.dash=15;p.cd=234;p.slide=0;p.slam=0;p.vy=Math.min(0,p.vy)*.3;
     effect(p,'dash',16);
   }
 }
 if(p.buffer&&(p.on||p.jumps<2||p.coyote))leap(p);
 const speed=m.base+1.12*p.x/m.finish;
 const goal=p.stun?speed*(p.stun>24?.06:.42):p.dash?speed*2.45:p.boost?speed*1.34:speed;
 p.v=goal;p.x+=goal;p.stride+=goal*.049;
 let before=p.y,was=p.on;
 if(!p.dash||p.on)p.vy+=.54;
 p.vy=Math.min(19,p.vy);
 p.y+=p.vy;p.on=false;
 while(m.roofs[p.seg+1]&&m.roofs[p.seg+1].x<=p.x+6)p.seg++;
 const floor=m.roofs[p.seg];
 let surface=null;
 if(p.x<=floor.end+5&&before<=floor.y+5&&p.y>=floor.y&&p.vy>=0)surface=floor.y;
 for(let l of m.ledges)if(p.x>l.x-5&&p.x<l.end+5&&before<=l.y+4&&p.y>=l.y&&p.vy>=0)surface=l.y;
 if(surface!==null){
   if(!was){p.land=7;if(p.slam)p.slide=29}
   p.on=true;p.coyote=5;p.y=surface;p.vy=0;p.jumps=0;p.slam=0;
 }else if(!p.coyote&&!p.jumps)p.jumps=1;
 let next=m.roofs[p.seg+1];
 if(p.y>Math.max(floor.y+50,446)||(p.x>floor.x-8&&p.x<floor.x+16&&p.y>floor.y+8)){
   p.miss++;p.combo=0;p.fall=57;p.target=p.x>floor.end&&next?p.seg+1:p.seg;
   p.boost=p.dash=p.slide=p.stun=0;p.vy=1;effect(p,'fall',52);return;
 }
 let h=p.slide&&p.on?28:66;
 while(m.items[p.oix]&&m.items[p.oix].x+m.items[p.oix].w<p.x-24)p.oix++;
 for(let i=p.oix;i<m.items.length;i++){
   const ob=m.items[i];if(ob.x>p.x+14)break;
   if(ob.id<=p.lastItem||ob.x+ob.w<p.x-12)continue;
   if(ob.kind==='boost'||ob.kind==='spring'){
     if(p.y<ob.y-13||p.y>ob.y+12||p.vy<0)continue;
     p.lastItem=ob.id;
     if(ob.kind==='boost'){p.boost=71;p.cd=Math.max(0,p.cd-40);effect(p,'boost',28)}
     else{p.vy=-15.55;p.boost=Math.max(p.boost,58);p.on=false;p.coyote=0;p.slide=p.slam=p.dash=0;p.jumps=1;effect(p,'spring',26)}
   }else if(p.y>ob.y-ob.h+2&&p.y-h<ob.y-1){
     p.lastItem=ob.id;
     if(p.safe)continue;
     if(p.dash){p.combo++;effect(p,'smash',29);continue}
     p.miss++;p.combo=0;p.stun=45;p.safe=51;p.impact=18;p.boost=p.slide=0;p.vy=-4.5;p.on=false;effect(p,'hit',35);
   }
 }
 while(m.gems[p.gix]&&m.gems[p.gix].x<p.x-35)p.gix++;
 for(let i=p.gix;i<m.gems.length;i++){
   let g=m.gems[i];if(g.x>p.x+22)break;
   if(g.id>p.lastGem&&Math.abs(g.y-(p.y-h*.53))<42&&Math.abs(p.x-g.x)<23){
     p.lastGem=g.id;p.gems++;p.cd=Math.max(0,p.cd-12);
   }
 }
}
export function tick(g,logs,versus=true){
 if(g.end)return g;
 let map=maps[g.track],P=g.p;
 for(let i=0;i<(versus?2:1);i++)move(P[i],map,g.t,logs[i]);
 if(versus){
   for(let i=0;i<2;i++){
     let a=P[i],b=P[1-i];
     if(!a.dash||b.dash||a.attack||b.safe||a.fall||b.fall||b.slide||a.x-b.x>48||b.x-a.x>56||Math.abs(b.y-a.y)>53)continue;
     b.stun=29;b.boost=0;b.knock=21;b.safe=96;
     a.attack=23;a.hits++;a.boost=Math.max(a.boost,26);
     effect(a,'strike',32);effect(b,'bump',29);
   }
 }
 g.t++;
 if(P[0].x>=map.finish||versus&&P[1].x>=map.finish||g.t>=DEADLINE){
   g.end=g.t;let diff=P[0].x-P[1].x;
   g.winner=!versus||diff>.001?0:diff<-.001?1:2;
 }
 return g;
}
export function adjudicate(id,logs,limit=DEADLINE){
 const g=spawn(id);
 while(!g.end&&g.t<Math.min(limit,DEADLINE))tick(g,logs);
 if(!g.end)return null;
 return {end:g.end,winner:g.winner,stats:g.p.map(p=>[Math.min(Math.round(p.x/25),maps[id].meters),p.gems,p.miss,p.hits])};
}
