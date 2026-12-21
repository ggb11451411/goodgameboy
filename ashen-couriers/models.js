import {build,PI,tau,sin,cos,mult,mix,hex} from './engine.js';
export {character} from './knights.js';
export const random=(seed=19)=>()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
const gilt=0xb89458,shade=0x222127,iron=0x424246,old=0x78532e,rim=0xedc888,white=0xffedc6,coal=0x191a1d;
export const accents=[0xffad43,0x98d9ff];
export const themes=[
 [0x8d9091,0x9c9fa2,0x6f7176,0x6f7072,0xb9793a,0x70211c],
 [0x7b6c5f,0xb7aaa0,0x706357,0x8e7e6d,0xf58a2f,0x823a13],
 [0x414753,0x828895,0x5e6573,0x707882,0xeb9d6c,0x4b425b],
 [0x383e4f,0x697684,0x4d5060,0x676b74,0x90b5e7,0x261e27],
 [0x4d525c,0x8f9fb5,0x767b89,0x9297a3,0xffdc91,0x273752],
 [0x593a2c,0xab8073,0x5d3c32,0x98775f,0xff9129,0x882515]
];
// Dressed ashlar. All surfaces keep their own local UVs on the moving platforms.
function block(m,x,y,z,w,h,d,c,bev=.037,sz=4.75){
 const b=Math.min(w*.155,d*.166,bev),a=w*.5,f=d*.5,l=y-h/2,u=y+h/2,k=Math.min(h*.23,b*.79);
 const corners=[[a-b,f],[-a+b,f],[-a,f-b],[-a,-f+b],[-a+b,-f],[a-b,-f],[a,-f+b],[a,f-b]];
 const edge=corners.map(([i,j])=>[x+i,u-k,z+j]),low=edge.map(([x,_,z])=>[x,l,z]),top=corners.map(([i,j])=>[x+i*(1-k/a),u,z+j*(1-k/f)]);
 m.stone(top,mult(c,1.19),sz);
 for(let j=0;j<8;j++){
  const n=(j+1)%8,mode=j===2||j===6?2:1;
  const color=mult(c,[.736,1.07,.91,.74,.59,.49,.59,.68][j]);
  m.stone([edge[j],edge[n],low[n],low[j]],color,sz,mode);
  m.face([top[j],top[n],edge[n],edge[j]],mult(c,[1.21,1.44,1.285,1.16,.82,.92,.84,1.02][j]))
 }
 m.face(low,coal)
}
function pier(m,x,y,z,s,h,c){
 const {cyl,box}=m;
 block(m,x,y+.139*s,z,.84*s,.275*s,.84*s,c,.063*s);
 for(let i=0;i<3;i++)cyl(x,y+(.289+i*.067)*s,z,(.492-i*.055)*s,.075*s,mult(c,1.18-.13*i),8,(.478-i*.058)*s);
 cyl(x,y+h*.5,z,.322*s,h-.397*s,mult(c,.75),10,.293*s);
 for(let j=0;j<8;j++){
  const a=j*PI/4;
  cyl(x+cos(a)*.254*s,y+h*.5,z+sin(a)*.254*s,.093*s,h-.456*s,mult(c,.79+.144*cos(a)),6,.079*s)
 }
 for(let j=0;j<3;j++)cyl(x,y+h+(.046-j*.102)*s,z,(.45-j*.047)*s,(.125+j*.019)*s,mult(c,1.18-j*.121),8,(.475-j*.047)*s);
 block(m,x,y+h+.128*s,z,.882*s,.151*s,.884*s,c,.073*s);
}
function arch(m,x,y,z,w,h,c,broken=0){
 const {rod,face}=m;
 const f=(i,k,r,d)=>{
  const a=1-i/10;return [x+k*(w*(1-a*a)+r*(1-i/20)),y+h*a+r*(1-a)*.76,z+d]
 };
 for(let k of [-1,1]){
  for(let i=0;i<10;i++){
   if(broken&&i<(k>0?broken:broken+2))continue;
   let a=f(i,k,0,.206),b=f(i+1,k,0,.206),d=f(i,k,.254,.206),e=f(i+1,k,.254,.206);
   m.stone([a,b,e,d],mult(c,.86+.062*(i%3)),2.51,1);
   face([a,b,f(i+1,k,0,-.181),f(i,k,0,-.181)],mult(c,.51));
   face([d,e,f(i+1,k,.254,-.184),f(i,k,.254,-.184)],mult(c,1.15));
   rod(a,b,.043,mult(c,1.46),5);rod(d,e,.052,mult(c,.94),5);
   if(i%2===0)rod(a,d,.012,mult(c,.443),4);
  }
 }
}
function spire(m,x,y,z,s,c){
 const {cyl}=m;
 cyl(x,y+.026*s,z,.381*s,.17*s,c,8,.322*s);
 cyl(x,y+.641*s,z,.282*s,1.125*s,mult(c,.7),8,.027*s);
 for(let i=0;i<4;i++){
  const a=i*PI/2;
  cyl(x+cos(a)*.24*s,y+.262*s,z+sin(a)*.24*s,.091*s,.431*s,c,5,.009*s)
 }
 cyl(x,y+1.26*s,z,.059*s,.25*s,gilt,6,.008*s)
}
function flag(m,x,z,h,cloth){
 const {rod,face,cyl}=m;
 rod([x,-.07,z],[x,h,z],.026,iron,7,.023);
 cyl(x,h+.104,z,.056,.256,gilt,6,.001);
 rod([x-.39,h-.126,z],[x+.39,h-.126,z],.027,gilt,7);
 for(let i=0;i<13;i++){
  const pt=(j,t)=>[x+(j-6.5)*.052+.106*t*t,h-.148-t*(1.439-.179*Math.abs((j-6.5)/6.5)+.106*cos(j*41.8)),z+.07*sin(j*1.23+t*.53)+.065*t+.079*t*t];
  const c=mult(cloth,.51+.346*sin(i*1.2)+.158);
  for(let j=0;j<4;j++)face([pt(i,j/4),pt(i+1,j/4),pt(i+1,(j+1)/4),pt(i,(j+1)/4)],c);
  if(i===1||i===12)rod(pt(i,0),pt(i,1),.007,old,4)
 }
 for(let side of [-1,1]){
  const o=[x,h-.78,z+.142];
  rod([x,h-.319,z+.133],[x+side*.16,h-.642,z+.139],.013,gilt,4);
  rod([x+side*.16,h-.642,z+.139],o,.011,gilt,4);
  rod(o,[x,h-.96,z+.144],.013,rim,4,.001)
 }
}
function brazier(m,x,y,z,s){
 const {cyl,rod}=m;
 for(let j=0;j<3;j++)cyl(x,y+(.072+j*.071)*s,z,(.273-j*.041)*s,.067*s,iron,8);
 cyl(x,y+.446*s,z,.131*s,.475*s,iron,9,.083*s);
 for(let j=0;j<4;j++)cyl(x,y+(.242+j*.121)*s,z,.14*s,.036*s,gilt,8);
 cyl(x,y+.72*s,z,.112*s,.255*s,shade,10,.29*s);cyl(x,y+.849*s,z,.305*s,.052*s,bronze(),12);
 for(let j=0;j<8;j++){
  const c=cos(j*PI/4)*s,f=sin(j*PI/4)*s;
  rod([x+.112*c,y+.62*s,z+.112*f],[x+.329*c,y+1.007*s,z+.329*f],.036*s,iron,5,.009*s)
 }
 cyl(x,y+.891*s,z,.243*s,.059*s,0xffad32,10,.178*s)
}
function bronze(){return 0xa5783b}
function altar(m,x,z){
 const {cyl,rod,face,group,band}=m;
 for(let k=0;k<4;k++)cyl(x,.061+k*.088,z,.841-k*.087,.102,k%2?iron:0x67615c,10);
 cyl(x,.582,z,.432,.512,shade,8,.314);
 for(let i=0;i<8;i++){
  let dx=cos(i*PI/4),dz=sin(i*PI/4);
  cyl(x+.378*dx,.567,z+.378*dz,.051,.5,gilt,6,.028)
 }
 cyl(x,.849,z,.312,.249,iron,8,.522);
 cyl(x,.978,z,.55,.045,brass(),12);
 for(let k of [-1,1]){
  rod([x+k*.303,.945,z],[x+k*.541,1.58,z],.078,old,6,.046);
  rod([x+k*.541,1.58,z],[x+k*.437,1.996,z],.049,rim,6,.004)
 }
 group(x,1.6,z,0,PI/2,0,1,()=>{
  band(0,0,0,.505,.041,gilt,36);band(0,0,0,.415,.012,white,36);
 });
 cyl(x,1.368,z,.001,.592,0xffb54d,6,.157);
 cyl(x,1.856,z,.157,.445,white,6,.006)
}
function brass(){return 0xd7a364}
export function distant(theme,i){
 const color=theme===1?0x625047:0x44464a,rand=random(i+732);
 return build(m=>{
  const w=2.87;
  for(let n=-1;n<=1;n++){
   const h=-.12+rand()*.34;
   pier(m,w*n*2,-9,0,1.76,9+h,color);
   block(m,n*w*2,-12.06,0,2.33,7.1,2.31,color);
   spire(m,n*w*2,h+.281,0,2.04,color);
   if(n<1)arch(m,w*(2*n+1),-1.43,0,w-.32,3.23,color,n===0?2+(i%4):0)
  }
 })
}
export function terrain(l,theme,id){
 const lights=[];
 const mesh=build(m=>{
  const {box,cyl,rod,face,group,band,orb}=m;
  const {w,d,kind}=l,rand=random(508+53*theme+id*153),pal=themes[theme],c=pal[3],edge=mult(c,.87);
  const gate=kind==='post',clock=kind==='clock',beam=kind==='wood',sun=kind==='sun',moon=kind==='moon';
  const X=w/2,Z=d/2;
  const lamp=(x,z,s=1)=>{brazier(m,x,0,z,s);lights.push([x,.943*s,z,s])};
  if(beam){
   const slabs=Math.max(4,Math.ceil(w/.61));block(m,0,-.23,0,w-.052,.25,d-.13,0x353339,.032);
   for(let n=0;n<slabs;n++){
    const px=-X+w*(n+.5)/slabs;
    block(m,px,-.08,0,w/slabs-.013,.16,d,0x776e60,.037);
    for(let k of [-1,1]){
     cyl(px,.011,k*(Z-.143),.046,.031,brass(),7);
     box(px,-.105,k*(Z+.008),w/slabs-.072,.128,.049,iron,.016)
    }
   }
   for(let k of [-1,1]){
    box(0,.009,k*(Z-.229),w-.054,.015,.029,rim);
    box(0,-.303,k*(Z-.289),w,.089,.074,old);
    for(let u of [-1,1]){
     cyl(u*(X-.215),-.085,k*(Z-.136),.098,.42,gilt,6,.074);
     cyl(u*(X-.215),.136,k*(Z-.136),.056,.039,white,6);
    }
   }
   return
  }
  const step=mult(c,.94);
  block(m,0,-.67,0,w-.323,1.19,d-.282,0x404145,.15);
  block(m,0,-3.89,0,w-.8,6.33,d-.802,0x323338,.13);
  block(m,0,-7.72,0,w-.96,3.99,d-.984,0x383b40,.13);
  for(const [y,h,o,col] of [[-.151,.27,0,c],[-.304,.081,.031,step],[-.434,.201,-.16,0x434349],[-.553,.063,-.084,old],[-.761,.378,-.115,edge],[-.96,.082,-.087,0x5c5953],[-1.136,.207,-.22,shade]]){
   block(m,0,y,0,w+o,h,d+o,col,.094)
  }
  // Worn paving broken into strips of masonry with reflected light and dark edges.
  let nx=Math.max(4,Math.floor(w*2.64)),nz=Math.ceil(d*2.64);
  const tile=(i,j)=>{
   const x=(i/nx-.5)*(w-.131),z=(j/nz-.5)*(d-.131),k=.004*sin(i*139+j*17);
   const fall=.95+.142*Math.cos(3.18*(j/nz))-.066*Math.cos(2.18*i)+.08*sin(j*5+i*.92);
   let col=mult(c,fall*(.79+.08*sin(x+z*.72)-.124*(Math.abs(x)/X)**5));
   const torchD=Math.min((x+X-.61)**2+(z+Z-1)**2,(x-X+.53)**2+(z+Z-.48)**2);
   if(torchD<4&&id===0)col=mix(col,0xffa342,.366*(1-torchD*.25)**2);
   if(gate)col=mix(col,0xe99f50,.37*Math.max(0,1-(x*x+(z+1.36)**2)*.221));
   if(sun||moon)col=mix(col,sun?0xba7139:0x7897bd,.34);
   return [[x,.005+k,z],col]
  };
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
   let ts=[tile(i,j),tile(i+1,j),tile(i+1,j+1),tile(i,j+1)];
   m.stone(ts.map(a=>a[0]),ts.map(a=>a[1]),5.556)
  }
  for(let s of [-1,1]){
   const tint=sun?0xf4a14a:moon?0x98d7f4:0xc4ac7b;
   box(0,.012,s*(Z-.139),w-.326,.012,.024,tint);
   box(s*(X-.15),.012,0,.021,.013,d-.268,tint);
   box(0,-.37,s*(Z-.056),w-.17,.027,.039,0x97805c);
   for(let n=0;n<Math.ceil(w*1.9);n++){
    let x=-X+.221+(w-.442)*(n/(Math.ceil(w*1.9)-1));
    box(x,-.758,s*(Z-.045),.048,.369,.055,old,.012);
    box(x,-.598,s*(Z-.027),.11,.048,.08,step,.025)
   }
  }
  const count=Math.max(2,Math.round(w/2.5));
  for(let i=0;i<=count;i++){
   const px=-X+.373+(w-.746)*i/count;
   pier(m,px,-6.77,Z-.297,.84,5.54,0x3e3f42);
   if(i<count){
    let dx=(w-.746)/count;
    arch(m,px+dx/2,-2.935,Z-.306,dx/2-.144,1.187,0x504e4c)
   }
  }
  for(let k of [-1,1]){
   for(let j of [-1,1]){
    const x=k*(X-.27),z=j*(Z-.27);
    cyl(x,.017,z,.092,.053,old,7);cyl(x,.052,z,.044,.038,rim,6);
   }
  }
  for(let i=0;i<w*5.2;i++){
   const x=(rand()-.5)*(w-.35),z=(rand()>.5?1:-1)*(Z-.136-.367*rand());
   if(i%3===0){
    const h=.046+rand()*.105;
    cyl(x,h*.224,z,h,h*.7,mult(c,.37+rand()*.52),5,h*.59);
   }
   if(i%2&&!clock){
    for(let j=0;j<5;j++){
     const x1=x+rand()*.133,lean=(rand()-.63)*.31;
     face([[x1,.011,z],[x1+lean,.062+rand()*.272,z+rand()*.044],[x1+.022,.012,z]],mult(0x876a49,.5+rand()*.71));
    }
   }
  }
  if(clock){
   const r=Math.min(X,Z)*.79;
   cyl(0,.027,0,r,.043,0x332f32,48);band(0,.054,0,r,.061,gilt,48);band(0,.054,0,r*.91,.021,old,48);
   band(0,.056,0,r*.685,.016,bronze(),42);band(0,.058,0,r*.586,.063,iron,46);
   for(let j=0;j<24;j++)group(0,0,0,j*PI/12,0,0,1,()=>{
    box(0,.066,r*.792,.018,.011,r*.213,bronze());
    if(j%3===0)face([[-.12,.07,r*.713],[0,.07,r*.42],[.12,.07,r*.713]],gilt)
   })
  }else if(gate&&id===0){
   // The opening vigil has a single broken, vaulted bay flanked by votive fires.
   for(let sign of [-1,1]){
    const x=sign*2.44,z=-Z+.58;
    pier(m,x,0,z,1.28,3.38,c);spire(m,x,3.61,z,.89,c);
    flag(m,x+.58*sign,z+.14,2.7,sign>0?0x283b4d:0x80291d);
    lamp(sign*1.62,z+.94,1.29);
    for(let j=0;j<4;j++){
     let tx=(3.57+j*.703)*sign;
     block(m,tx,.105+j*.053,z,.689,.201+j*.12,.68,edge,.056);
     if(j===3)pier(m,tx,0,z,.94,1.94,c)
    }
   }
   arch(m,0,3.11,-Z+.58,2.28,2.91,edge,3);
   for(let j=0;j<3;j++)cyl(0,.009+j*.054,-Z+1.413,1.29-.257*j,.071,0x5a534d,20);
   for(let k=0;k<2;k++)band(0,.017,0,2.873+.112*k,k?.011:.032,old,56);
   for(let j=0;j<16;j++)group(0,0,0,j*PI/8,0,0,1,()=>face([[-.073,.023,2.865],[0,.023,2.53],[.073,.023,2.865]],gilt));
  }else if(gate){
   altar(m,0,-1.32);lights.push([0,1.63,-1.32,1.45]);
   for(let s of [-1,1]){
    pier(m,1.652*s,0,-2.23,.866,2.654,c);
    spire(m,1.652*s,2.817,-2.23,.72,edge);
    lamp(s*2.428,-1.391,.881);
   }
   arch(m,0,2.554,-2.23,1.54,2.11,edge);
  }else if(id===0){
   pier(m,-X+.62,0,-Z+.586,1.03,2.931,edge);
   spire(m,-X+.62,3.081,-Z+.586,.811,edge);
   flag(m,-X+1.29,-Z+.673,2.867,pal[5]);
   for(let i=0;i<5;i++){
    const h=(5-i)*.158,px=-X+.443+i*.633;
    block(m,px,h*.5,-Z+.242,.616,h,.468,edge,.061)
   }
   lamp(-X+.637,-Z+1.372,1.132);lamp(X-.434,-Z+.449,.782);
  }else if(!moon&&!sun&&w>4.1){
   const z=-Z+.413;
   pier(m,X-.47,0,z,.814,1.391,edge);spire(m,X-.47,1.504,z,.55,c);
   for(let i=0;i<3;i++)block(m,X-.837-i*.71,.119,z,.693,.302+rand()*.097,.581,edge);
   lamp(-X+.417,z,.91)
  }else if(sun||moon){
   flag(m,-X+.417,-Z+.216,1.719,sun?0x862915:0x325980);
   lamp(X-.442,-Z+.317,.72);
  }
 });
 mesh.lights=lights;return mesh
}
export const circle=(r,w,c)=>build(({band})=>band(0,0,0,r,w,c,64));
export const pad=[0,1,2].map(i=>build(m=>{
 const {band,box,cyl,face,group}=m,c=i===2?0xffebaa:accents[i],edge=i===1?0x5a788d:0x986124;
 cyl(0,.026,0,1.053,.074,iron,40,1.017);cyl(0,.073,0,.988,.047,edge,40);
 cyl(0,.104,0,.943,.037,0x242326,44);band(0,.131,0,.918,.03,c,48);
 band(0,.131,0,.862,.016,edge,48);band(0,.137,0,.677,.017,c,48);
 band(0,.135,0,.542,.014,edge,48);
 for(let j=0;j<24;j++)group(0,0,0,PI*j/12,0,0,1,()=>{
  face([[0,.143,.834],[.036,.143,.751],[0,.143,.711],[-.036,.143,.751]],j%2===0?c:edge);
  if(j%6===0)face([[-.042,.142,.948],[.042,.142,.948],[0,.143,1.113]],c);
 });
 if(i===0){
  for(let j=0;j<8;j++)group(0,0,0,PI*j/4,0,0,1,()=>face([[-.069,.146,.12],[0,.146,j%2?.347:.533],[.069,.146,.12]],c));
  cyl(0,.14,0,.117,.025,white,12)
 }else if(i===1){
  for(let j=0;j<27;j++){
   const arc=(j,r,dx)=>[dx+r*cos(PI*.457+PI*1.086*j/27),.151,r*sin(PI*.457+PI*1.086*j/27)];
   face([arc(j,.475,.05),arc(j+1,.475,.05),arc(j+1,.494,.243),arc(j,.494,.243)],c)
  }
  for(let k of [-1,1])face([[.204,.164,.279*k],[.26,.164,0],[.204,.164,0],[.156,.164,0]],white);
  face([[.04,.161,0],[.2,.161,.061],[.39,.161,0],[.2,.161,-.061]],c)
 }else{
  for(let k=0;k<4;k++)group(0,0,0,k*PI/2,0,0,1,()=>face([[-.109,.154,0],[0,.154,.54],[.109,.154,0]],white));
 }
}));
export const stamp=build(m=>{
 const {orb,cyl,group,band,rod}=m;
 group(0,0,0,0,PI/2,0,1,()=>{
  cyl(0,0,0,.273,.068,gilt,22);cyl(0,.04,0,.227,.026,0x6b4426,22);
  band(0,.062,0,.218,.014,white,24);
  for(let j=0;j<8;j++)group(0,0,0,j*PI/4,0,0,1,()=>m.face([[-.04,.071,0],[0,.071,j%2?.102:.196],[.044,.071,.016]],white))
 });
 for(let k of [-1,1])rod([0,.374*k,0],[.29,.006,0],.017,rim,5);
 for(let k of [-1,1])rod([0,.374*k,0],[-.29,.006,0],.017,rim,5)
});
export const propeller=build(m=>{
 const {box,cyl,face}=m;
 cyl(0,.141,0,.128,.231,iron,9,.091);cyl(0,.278,0,.10,.043,gilt,9);
 cyl(0,.325,0,.055,.061,0xe18736,9,.009);
 for(let k of [-1,1]){
  box(.528*k,.087,0,.947,.086,.057,iron,.013);
  box(.528*k,.143,0,.927,.013,.036,0xee8630);
  for(let j=0;j<6;j++){
   const a=(.148+j*.151)*k;
   face([[a,.149,-.017],[a+.11*k,.149,-.028],[a+.076*k,.153,-.113]],gilt);
   m.box(a,.084,0,.031,.115,.082,old,.004)
  }
 }
});
export const spark=[0xffb951,0xffffd5,0xf4942a,0xaaddff,0xd3350b,0xffdc83].map(c=>build(({orb})=>orb(0,0,0,.541,1,.51,c,5,3)));
export const lightning=build(({face})=>{
 for(let i of [-1,1]){
  const p=[[.084*i,0,0],[.716+.19*i,2,0],[-.344+.19*i,2.35,0],[.31+.084*i,4.21,0],[-.28+.073*i,7.74,0]];
  for(let j=0;j<4;j++)face([p[j],p[j+1],[p[j+1][0]-.093*i,p[j+1][1],0],[p[j][0]-.093*i,p[j][1],0]],i===1?0xadd8ff:0xf1f8ff)
 }
});
export const plane=build(m=>{
 const {box,cyl,rod,face,group}=m;
 block(m,0,-.147,.176,1.981,.289,1.49,0x56504a,.174);
 for(let k of [-1,1]){
  rod([k*.21,-.03,-2.12],[k*.98,-.046,.59],.026,old,6,.127);
  rod([k*.24,.04,-1.82],[k*2.98,.32,.08],.124,gilt,6,.014);
  face([[k*.985,-.142,.7],[0,-.59,1],[0,-.13,-2.482]],0x383638);
  for(let j=0;j<11;j++){
    const r=3.32-.79*j/10,a=k*(.48+.041*j);
    const tip=[k*r,.393-.038*j,-.38+.221*j];
    face([[a,0,-1.2+.143*j],tip,[a,.016,-.71+.152*j]],mult(0x857e73,1.4-.062*j));
    face([[a,.022,-.93+.151*j],tip,[a,.02,-.69+.151*j]],iron);
    rod([a,.024,-1.24+.142*j],tip,.016,gilt,4,.004);
   }
  for(let j=0;j<4;j++)box(.933*k,-.119,-.376+.32*j,.156,.316,.121,bronze(),.036)
 }
 cyl(0,.012,0,.721,.055,iron,16);
 m.band(0,.05,0,.673,.027,white);
});
export const eclipse=build(m=>{
 const {band,cyl,face,group,orb}=m;
 orb(0,0,0,2.53,2.53,2.52,0x19191d,28,14);
 group(0,0,.364,0,PI/2,0,1,()=>{
  for(const [r,w,c]of [[2.577,.083,white],[2.71,.034,gilt],[2.928,.021,rim],[3.79,.014,gilt]])band(0,0,0,r,w,c,64);
  for(let j=0;j<32;j++)group(0,0,0,j*PI/16,0,0,1,()=>{
   face([[-.123,.083,2.71],[0,.063,j%4===0?4.76:j%2?3.15:3.771],[.123,.073,2.701]],j%2?gilt:rim)
  })
 });
});
