import {build,sin,cos,PI,tau,mix,mult,hex} from './engine.js';
import {clamp} from './routes.js';

const umber=0x352723,iron=0x353236,links=0x222329,ink=0x121318;
const bronze=0xa67b46,brass=0xc59852,silver=0xa2a5a4;
function forge(c,a,v,ridge=0){
 const bright=Math.max(0,-sin(a)*.624+cos(a)*.23+v*.72);
 const highlight=Math.pow(Math.abs(cos(a+.67+v*.34)),18)*(.24+.52*Math.max(0,v+.2));
 const rear=Math.pow(Math.abs(sin(a-.15+v*.23)),12);
 const diff=.355+.45*bright+.38*Math.max(-.5,v)+.239*cos(a*4+v*2)+ridge;
 let k=mult(c,diff);
 k=mix(k,[244,234,206],clamp(highlight,0,.68));
 k=mix(k,[184,202,215],rear*.285);
 return k;
}
// Every row is a cross-section of the hand-built plate, from hem to crown.
function plate(m,c,rows,n=14,ribs=0){
 let last;
 for(let j=0;j<rows.length;j++){
  const [y,w,d,z=0,bend=0,edge=0]=rows[j],below=rows[Math.max(0,j-1)],above=rows[Math.min(j+1,rows.length-1)];
  const vertical=sin(Math.atan2(below[1]-above[1],above[0]-below[0]));
  let start;
  for(let i=0;i<n;i++){
   const a=i*tau/n,ft=cos(a),u=sin(a),h=1+(i%2?0:ribs*.047);
   const col=forge(c,a,vertical,(i%2?-.095:.095)*ribs+edge);
   let k=m.put(w*u*h,y+bend*ft*ft*ft,d*ft*h+z,col);
   m.wear(k,.13+u*.301+ft*.117,.5+y*.813+ft*.012);
   if(!i)start=k;
  }
  if(last!==undefined)m.strip(last,start,n);
  last=start
 }
}
function jewel(m,x,y,z,r,color){
 const dark=mult(color,.42),lite=mix(color,0xfff4cf,.6);
 const l=[x-r,y,z],a=[x,y+r*1.6,z],b=[x+r,y,z],d=[x,y-r*1.6,z],tip=[x,y,z+.04];
 m.face([l,a,tip],lite);m.face([a,b,tip],color);m.face([b,d,tip],lite);m.face([d,l,tip],dark)
}
function parts(role){
 const pale=!!role,metal=pale?0x929da6:0x636167,trim=pale?0xbcc6c8:0xc4985c;
 const under=pale?0x34383e:0x26232a,fabric=pale?0x245273:0x8d1a15,light=pale?0x9be4ff:0xffad43;
 const helm=build(m=>{
  const {cyl,rod,group,face,orb}=m;
  plate(m,metal,[[-.172,.143,.129,.005],[-.137,.162,.154,0],[-.03,.162,.179,.005],[.061,.169,.178],[.132,.126,.139],[.169,.068,.109],[.186,.004,.003,-.018]],16,.97);
  plate(m,ink,[[-.034,.17,.191],[.036,.171,.19]],16);
  plate(m,trim,[[.028,.176,.196,0,-.006],[.043,.174,.191,0,-.005]],16);
  plate(m,metal,[[-.158,.12,.145,.04,-.045],[-.12,.153,.173,.044,-.015],[-.042,.169,.205,pale?.058:.021,.01],[-.03,.166,.186,.015]],16,.8);
  for(const s of [-1,1]){
   const tip=pale?.285:.244;
   face([[0,-.029,tip],[s*.148,-.029,.151],[s*.108,-.151,.146],[0,-.203,.197]],s<0?mult(metal,1.17):mult(metal,.49));
   rod([0,-.029,tip+.006],[0,-.202,.2],.008,trim,5);
   rod([0,-.006,.197],[.118*s,-.004,.149],.0074,light,5);
   rod([0,.043,.194],[s*.164,.062,.05],.009,trim,6);
   rod([s*.152,-.026,.102],[s*.143,-.121,.09],.013,trim);
   for(let i=0;i<4;i++){
    const x=.023+i*.027;
    const z=tip-(tip-.151)*x/.148;
    rod([s*x,-.055,z+.001],[s*x*.88,-.122+i*.004,z-.013],.0058,ink,4);
   }
   orb(s*.161,.024,.005,.027,.044,.045,trim,7,5);
   if(!pale){
    // Swept gilt vanes at each temple.
    for(let n=0;n<5;n++){
     const x=.145*s,yt=.418-.047*n,zt=-.208-n*.039;
     const a=[x,.025-n*.012,.022],b=[x+s*.066,.163-n*.024,-.111],q=[s*(.33-n*.012),yt,zt];
     const tail=[s*.221,.131-n*.026,-.18-n*.012];
     face([a,b,q,tail],mult(trim,1.38-n*.143));
     face([a,[s*.157,.161-n*.027,-.11],q,b],mult(trim,.72-n*.084));
     face([b,q,tail],mult(trim,1.14-n*.069));
     rod(a,b,.012,brass,5,.006);rod(b,q,.008,trim,5,.001)
    }
   }else{
    for(let i=0;i<3;i++)rod([.093*s,.115-i*.027,0],[.097*s,.154-i*.035,-.217],.022,silver,5,.002)
   }
  }
  if(pale){
   for(const side of [-1,1]){
    face([[0,.028,.21],[.126*side,.098,.091],[.073*side,.162,-.058],[0,.262,-.075]],mult(metal,side===-1?1.5:.66));
    rod([0,.262,-.075],[.09*side,.144,-.123],.014,silver,5)
   }
   rod([0,.032,.211],[0,.264,-.076],.012,silver,6)
  }
  rod([0,.036,.197],[0,.165,.108],.012,trim,5);
  rod([0,.165,.108],[0,.201,-.025],.013,trim,6,.007);
  rod([0,.197,-.023],[0,.112,-.128],.009,trim);
 });
 const torso=build(m=>{
  const {box,cyl,rod,group,face,orb}=m;
  plate(m,links,[[-.255,.29,.196],[-.055,.253,.18],[.345,.259,.163],[.535,.269,.17],[.686,.198,.15]],16,.85);
  plate(m,fabric,[[-.299,.177,.212,0,-.083],[-.021,.146,.194]],14);
  plate(m,under,[[-.194,.309,.192],[-.104,.29,.197],[.062,.255,.181]],16);
  for(let j=0;j<3;j++){
   const h=.008+j*.085,r=.295-j*.017;
   plate(m,metal,[[h,r,.201,.01,-.023,.07],[h+.022,r,.2,.01,-.021],[h+.111,r-.037,.177,.012,-.006]],16,.639);
   plate(m,trim,[[h,r+.003,.206,.013,-.023],[h+.011,r+.003,.206,.013,-.023]],16)
  }
  plate(m,metal,[[.207,.24,.18,.02,-.028],[.335,.299,.207,.03,-.032],[.464,.345,.226,.024],[.56,.319,.191,.009],[.651,.223,.137,.006]],20,.88);
  for(let i of [-1,1]){
   for(let j=0;j<3;j++){
    const h=.277+j*.067;
    rod([0,h,.245],[.128*i,h+.062,.217],.009,trim,5);
    rod([.128*i,h+.062,.217],[.271*i,h+.157,.124],.009,trim,5,.002)
   }
   for(let j=0;j<4;j++){
    const x=.201+j*.014,h=-.018-j*.063;
    group(x*i,h,.078,.73*i,0,-.05*i,1,()=>{
     box(0,0,.003,.188,.089,.152,mult(metal,.85+j*.045),.022);
     box(0,-.039,.006,.187,.011,.157,trim,.02);
    })
   }
   for(let j=0;j<6;j++)rod([i*.045,.32+j*.036,.241],[i*(.086+j*.019),.36+j*.036,.218-.007*j],.006,bronze,4);
   orb(.19*i,.57,.156,.051,.045,.038,trim,7,4)
  }
  // The tabard breaks into ragged folds below the belt.
  for(let j=0;j<12;j++){
   const edge=(n,k)=>{
    const a=n/6-1,split=.15*Math.abs(a)+.06*sin(n*3.6);
    return [a*(.137+k*.057),-.031-k*(.557-split),.238+.022*cos(n*1.33)+.037*k-.06*a*a]
   };
   const stripe=(j===0||j===11);
   face([edge(j,0),edge(j+1,0),edge(j+1,1),edge(j,1)],mult(stripe?bronze:fabric,.86+.327*cos(j*1.33)));
   if(!stripe)face([edge(j,.81),edge(j+1,.81),edge(j+1,.839),edge(j,.839)],bronze);
  }
  jewel(m,0,-.242,.302,.061,trim);
  rod([0,.235,.228],[0,.532,.26],.012,trim,6);
  group(0,-.006,0,0,0,.07,1,()=>plate(m,umber,[[-.045,.287,.222],[.048,.288,.216]],16));
  box(0,0,.224,.151,.083,.022,bronze,.008);box(0,.003,.243,.108,.048,.013,ink);jewel(m,0,0,.25,.023,light);
  plate(m,fabric,[[.522,.329,.196,-.013,-.026],[.623,.311,.222,-.01],[.679,.228,.199],[.714,.183,.149]],20,.93);
  plate(m,trim,[[.641,.292,.219],[.659,.28,.209]],18);
  plate(m,metal,[[.66,.196,.168],[.753,.165,.145]],14);
  jewel(m,.006,.52,.256,.054,trim);jewel(m,.006,.52,.288,.032,light)
 });
 const sword=build(m=>{
  const {rod,box,orb,face}=m;
  // A sheathed blade slung across the armored back.
  rod([0,-.52,0],[0,.587,0],.057,umber,6,.081);
  for(let s of [-1,1]){
   rod([s*.043,-.54,-.033],[s*.065,.56,-.052],.008,brass,5);
   rod([0,.558,-.018],[s*.173,.522,-.02],.035,trim,7,.025);
   rod([s*.173,.522,-.02],[s*.256,.59,-.007],.025,brass,6,.01)
  }
  for(let y of [-.527,-.443,.336,.438,.54,.6,.86])m.cyl(0,y,0,y>.55?.043:.083,.024,trim,8);
  rod([0,.56,0],[0,.924,0],.039,under,7,.034);
  for(let k=0;k<6;k++)m.cyl(0,.61+k*.043,0,.042,.011,bronze,7);
  orb(0,.923,0,.071,.068,.059,trim,10,5);orb(0,.923,-.038,.048,.045,.029,ink,8,4);
  jewel(m,0,.568,-.067,.057,light)
 });
 const pauldron=build(m=>{
  for(let j=0;j<3;j++){
   let y=-.152+j*.087,r=.162+j*.013;
   plate(m,metal,[[y,r,.166],[y+.039,r+.008,.177],[y+.096,r-.047,.145]],16,.85);
   plate(m,trim,[[y-.011,r,.17],[y+.005,r+.002,.169]],16);
  }
  plate(m,metal,[[.032,.209,.201],[.094,.187,.184],[.154,.125,.113],[.182,.036,.036],[.186,0,0]],16,.89);
  plate(m,trim,[[.017,.201,.2],[.036,.21,.207]],16);
  for(let side of [-1,1]){
   const x=side*.204;
   for(let i=0;i<4;i++){
    const b=.03+.021*i;
    m.rod([x,b,0],[x*.82,b+.031,.077],.008,bronze,4,.003);
    m.rod([x,b,0],[x*.82,b+.031,-.077],.008,bronze,4,.003)
   }
   m.rod([x*.75,.097,0],[x*1.15,.176,-.041],.027,trim,5,.002)
  }
  for(let i=0;i<10;i++)m.orb(.182*cos(i*tau/10),.08,.186*sin(i*tau/10),.011,.011,.011,trim,5,3)
 });
 const arm=build(m=>{
  plate(m,links,[[-.362,.085,.088],[-.313,.097,.096],[-.146,.113,.108],[0,.088,.089]],9);
  for(let j=0;j<4;j++)m.cyl(0,-.29+.038*j,0,.101+j*.003,.029,mult(metal,.68),10,.091+j*.003)
 });
 const bracer=build(m=>{
  m.orb(0,.005,-.009,.119,.119,.13,metal,9,5);
  plate(m,metal,[[-.291,.068,.071],[-.121,.103,.12],[-.081,.113,.119]],12,.94);
  m.cyl(0,-.119,0,.112,.024,trim,9);
  m.cyl(0,-.305,0,.11,.11,metal,10,.069);
  m.cyl(0,-.36,0,.112,.021,trim,10);
  m.orb(0,-.408,.007,.092,.111,.098,umber,8,5);
  for(let k=0;k<4;k++)m.box(0,-.379-.027*k,.011,.181-k*.006,.021,.175-k*.011,metal,.036)
 });
 const thigh=build(m=>{
  plate(m,under,[[-.461,.108,.11],[-.17,.139,.16],[0,.133,.118]],12);
  plate(m,metal,[[-.383,.106,.119],[-.181,.137,.161]],14,.64);
  m.cyl(0,-.34,0,.131,.04,umber,10)
 });
 const greave=build(m=>{
  plate(m,under,[[-.442,.076,.069],[-.253,.077,.085]],10);
  plate(m,metal,[[-.368,.088,.094],[-.251,.09,.114,-.015],[-.143,.122,.132,-.013],[-.078,.117,.132]],13,1.24);
  m.rod([0,-.12,.134],[0,-.356,.1],.016,trim,5,.007);
  m.orb(0,0,.021,.131,.14,.135,under,10,6);
  plate(m,metal,[[-.123,.026,.036,.126],[-.028,.129,.103,.077],[.055,.116,.111,.067],[.111,.04,.05,.096]],12,.9);
  m.cyl(0,-.108,0,.121,.018,trim,12);
  m.cyl(0,-.346,0,.104,.028,bronze,12)
 });
 const sabaton=build(m=>{
  m.box(0,-.083,.071,.19,.077,.422,0x1c191a,.048);
  m.box(0,-.015,.006,.201,.151,.265,umber,.035);
  for(let j=0;j<5;j++)m.box(0,.048-j*.02,.035+j*.051,.212-j*.007,.078,.118,mult(metal,1.08-j*.112),.022);
  m.box(0,-.051,.268,.177,.033,.042,trim,.011)
 });
 return {helm,torso,sword,pauldron,arm,bracer,thigh,greave,sabaton,fabric,trim};
}
const suits=[parts(0),parts(1)];
function mantle(role){
 const mesh=build(m=>{
  for(let j=0;j<=9;j++){
   for(let i=0;i<=16;i++){
    const col=mult(suits[role].fabric,.73+.23*cos(i*1.72+j*.12)+.14*sin(i*2.3)-j*.025);
    const c=(i===1||i===15||j===8)?mix(col,bronze,.6):col;
    const k=m.put(0,0,0,c);m.wear(k,i*.037,j*.049);
    if(i>0&&j>0)m.faceIndices(k-18,k-17,k,k-18,k,k-1)
   }
  }
 });
 return mesh;
}
const cloth=[mantle(0),mantle(1)];
function drape(role,t,run,air){
 const mesh=cloth[role],v=mesh.v;
 let k=0;
 for(let j=0;j<=9;j++){
  const q=j/9;
  for(let i=0;i<=16;i++){
   const f=i/8-1,edge=.091*sin(i*335.4)+.093*cos(i*2.62)+.062*sin(i*7)+Math.abs(f)*.104;
   v[k++]=f*(.325+.292*q)+q*q*(.137*sin(t*3.1-j*.41)+.16)+.016*sin(j*.86+i*.122);
   v[k++]=.643-q*(1.286-run*.35-air*.33)+Math.pow(q,5)*edge+q*q*.074*sin(i*.33+t*5-j*.32);
   v[k++]=-.145-.182*Math.min(1,q*7)-q*q*(.285+.77*run+.43*air)-.061*cos(i*1.72+j*.12)+.094*f*f+.056*q*sin(t*5-j*.74+i*.25);
   k+=3
  }
 }
 return mesh;
}
export function character(R,role,p,t,scale=1,fly=false){
 const suit=suits[role],{angle:a,x,y,z}=p,run=fly?0:Math.min(1,Math.hypot(p.u,p.w)/5.98),fast=p.skill&&!role;
 const phase=13.6*t+role*1.17,stride=sin(phase)*run,air=p.g||fly?0:1;
 const bounce=.013*sin(t*2+role)+.057*run*Math.abs(cos(phase));
 const lean=fly?.155:fast?.625:run*.265+air*.058+.031;
 const hip=1.018+bounce-.027*run-.092*air-(fly?.111:0);
 const draw=(what,dx,dy,dz,pitch=0,roll=0,yaw=0)=>R.draw(what,x+scale*(dx*cos(a)+dz*sin(a)),y+dy*scale,z+scale*(dz*cos(a)-dx*sin(a)),a+yaw,scale,pitch,roll);
 draw(suit.torso,0,hip,0,lean,-stride*.073,-.115*stride);
 draw(drape(role,t,run,air),0,hip,.41*lean,lean*.29,.064*sin(t*2),-.093*stride);
 draw(suit.sword,.014,hip+.281,.49*lean-.367,lean+.134,-.689,-.105*stride);
 draw(suit.helm,-.054*stride,hip+.856*cos(lean),.85*sin(lean)+.026,-.061+.18*lean+.026*sin(t*2.26),-.052*stride,.092*sin(t*1.07+role));
 for(let s of [-1,1]){
  const q=cos(phase)*s;
  const sx=.356*s-.042*stride,sy=hip+.538*cos(lean)-s*stride*.029,sz=.551*sin(lean)+s*stride*.063;
  const shoulder=fly?.62:.197+air*.636+run*.115;
  const arm=.274+s*.17+stride*s*.691+lean+air*.27,lower=arm-.665-run*.71-air*.315;
  draw(suit.pauldron,sx,sy,sz,arm*.19,shoulder*s*.59);
  draw(suit.arm,sx,sy,sz,arm,shoulder*s);
  draw(suit.bracer,sx+s*.333*sin(shoulder),sy-.333*cos(arm)*cos(shoulder),sz-.333*sin(arm)*cos(shoulder),lower,.061*s);
  const upper=.04-stride*s*.716-run*.244+air*(s*.63-.266)-(fly?.5:0);
  const knee=upper+.09+Math.max(0,q)*run*1.16+.142*run+.51*air+(fly?.884:0);
  const tx=s*.166,ty=hip,tz=-s*.045*stride+s*.069*(1-run);
  const kx=tx+.047*s,ky=ty-.459*cos(upper),kz=tz-.459*sin(upper);
  draw(suit.thigh,tx,ty,tz,upper,.106*s);
  draw(suit.greave,kx,ky,kz,knee,.022*s);
  const yy=Math.max(.123,ky-.44*cos(knee));
  draw(suit.sabaton,kx,yy,kz-.44*sin(knee),Math.min(.714,(yy-.127)*1.2),.009*s,.131*s)
 }
}
