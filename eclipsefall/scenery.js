import * as T from './three.js'
import {ground} from './grade.js'

// Local frames keep carved details vertical on the two grades. Geometry is
// static and shares one material. Distant landmarks have their own batches.
export function scenery(scene,zone,M){
 let seed=303+zone*497,origin,X,Y,Z,C,S,K
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const sides=[-1,1],{sin,cos,PI}=Math, tau=2*PI
 const stone=[0x76665d,0x7f959f,0x7d6254,0x665675,0x634941,0x897a78][zone]
 const brass=[0xcc9147,0xbdd7de,0xe5a044,0xad98de,0xcc6e36,0xe1ae5b][zone]
 const silk=[0x8e1b14,0x205075,0xd62613,0x502379,0x772820,0x59283a][zone]
 const glow=[0xffb348,0x88dfff,0xff5521,0xb048ff,0xff4206,0xffcb64][zone]
 const oak=0x563424,iron=0x27252a,ash=0x483c35
 const batches=new Map(),palette=new Map()
 function at(x,z,a=0,k=1,y=ground(x),far=false){
   X=x;Z=z;K=k;Y=y;C=cos(a);S=sin(a)
   const key=far?'sky'+Math.round(z/42):Math.round(x/17)+','+Math.round(z/17)
   if(!batches.has(key))batches.set(key,{v:[],c:[],far})
   origin=batches.get(key)
 }
 function face(col,a,b,c,d){
   if(!palette.has(col))palette.set(col,new T.Color(col&0xffffff).multiplyScalar(col>0xffffff?5:1))
   const color=palette.get(col),shade=.81+rand()*.32
   for(const p of d?[a,b,c,a,c,d]:[a,b,c]){
     const [x,y,z]=p
     origin.v.push(X+(x*C+z*S)*K,Y+y*K,Z+(z*C-x*S)*K)
     const ao=shade*Math.min(1,.48+Math.max(0,y)*.75)
     origin.c.push(color.r*ao,color.g*ao,color.b*ao)
   }
 }
 // Bevelled sections, cones and tilted struts
 function shaft(x,y,z,r,h,R,col,n=8,dx=0,dz=0){
   const v=(i,t)=>[x+t*dx+cos(i*tau/n)*(t?R:r),y+t*h,z+t*dz+sin(i*tau/n)*(t?R:r)]
   for(let i=0;i<n;i++){
     face(col,v(i,0),v(i,1),R?v(i+1,1):v(i+1,0),R?v(i+1,0):null)
     if(R&&i>0&&i<n-1)face(col,v(0,1),v(i+1,1),v(i,1))
   }
 }
 function box(x,y,z,w,h,d,col,a=0){
   const p=(u,v,k)=>[x+cos(a)*u*w/2-sin(a)*v*h,y+sin(a)*u*w/2+cos(a)*v*h,z+k*d/2]
   for(const s of sides){
     face(col,p(-s,0,s),p(s,0,s),p(s,1,s),p(-s,1,s))
     face(col,p(s,0,s),p(s,0,-s),p(s,1,-s),p(s,1,s))
   }
   for(const s of sides){
     let v=(s+1)/2
     face(col,p(-s,v,-1),p(-s,v,1),p(s,v,1),p(s,v,-1))
   }
 }
 function ring(x,y,z,r,w,col,n=24,end=n){
   const p=(i,q)=>[x+cos(i*tau/n)*q,y+sin(i*tau/n)*q,z]
   for(let i=0;i<end;i++)face(col,p(i,r),p(i+1,r),p(i+1,r-w),p(i,r-w))
 }
 function sword(x,y,z,a,h){
   const bar=(t,l,w,c)=>box(x-t*sin(a),y+t*cos(a),z,w,l,w*.33,c,a)
   bar(-.08,h,.102,0xa8adb7);bar(h-.12,.054,.42,brass)
   bar(h-.068,.28,.075,oak);bar(h+.21,.078,.116,brass)
 }
 function candle(x,y,z){
   const h=.11+rand()*.28
   shaft(x,y,z,.059,h,.056,0xf5c995,6)
   shaft(x,y+h,z,.036,.123,0,0x1ffb62d,5,.014)
 }
 function standard(w,h){
   box(0,h,0,w*1.24,.084,.095,brass)
   const p=(i,y)=>[w*(i/14-.5),y,.066*sin(i*1.75)]
   for(let i=0;i<14;i++){
     const y=j=>h*.12+Math.abs(7-j)*.087+.19*rand()
     const l=y(i),r=y(i+1)
     face(i===0||i===13?brass:silk,p(i,h),p(i,l),p(i+1,r),p(i+1,h))
     if(i%4)face(silk,p(i,l),p(i+.37,l-rand()*.55),p(i+1,r))
   }
   ring(0,h*.65,.08,w*.291,.038,brass)
   box(0,h*.29,.086,.032,h*.59,.01,brass)
   box(0,h*.62,.088,w*.78,.024,.01,brass)
   for(let i=0;i<8;i++)box(-sin(i*PI/4)*w*.31,h*.65+cos(i*PI/4)*w*.31,.084,.038,i%2?.071:.15,.01,brass,i*PI/4)
 }
 function altar(){
   box(0,0,0,1.8,.17,.7,stone)
   for(const s of sides)box(s*.62,.17,0,.28,.5,.42,ash)
   box(0,.66,0,1.92,.13,.66,stone)
   box(0,.79,0,.66,.015,.66,silk)
   box(0,.39,.341,.66,.42,.012,silk)
   box(0,.445,.35,.61,.036,.013,brass)
   for(let i=0;i<8;i++)candle(i*.206-.74,.8,rand()*.4-.2)
 }
 function ruin(){
   for(let j=0;j<10;j++){
     let x=(rand()-.5)*1.82,z=(rand()-.5)*.73,r=.032+rand()**3*.2
     shaft(x,-.045,z,r,r*.64+.044,r*.55,rand()<.6?stone:ash,4,r*.24)
   }
   for(let j=0;j<16;j++){
     let x=rand()-.5,z=rand()*.5-.25
     face(zone===1?0xd6edff:zone===2?silk:0x8c7449,[x,0,z],[x+.036,0,z+.035],[x+.52*(rand()-.5),.08+rand()*.37,z+.2*(rand()-.5)])
   }
 }
 function grave(){
   box(0,-.18,0,.76,.36,.41,ash)
   const a=rand()*.38-.19
   box(0,.13,0,.47,.82,.21,stone,a)
   box(-.76*sin(a),.89,0,.54,.095,.27,stone,a)
   for(let j=0;j<4;j++)box(-(.47-j*.065)*sin(a),.62-j*.065,.107,.25+rand()*.08,.016,.009,ash,a)
   ring(-.63*sin(a),.77,.109,.088,.014,brass,9)
   if(rand()>.48)sword(.4,0,.19,-.27,.8)
 }
 function cart(){
   for(const s of sides){
     box(.85,.19,s*.43,2.75,.13,.12,oak,-.11)
     for(let i=0;i<3;i++)box(0,.39+i*.132,s*.6,1.7,.105,.087,oak,.06)
     ring(0,.46,s*.78,.52,.088,iron,14)
     for(let i=0;i<7;i++)box(0,.46,s*.782,.047,.48,.048,oak,i*tau/7)
   }
   box(0,.41,0,.2,.15,1.8,iron);box(0,.32,0,1.7,.068,1.16,oak,.06)
   for(let i=0;i<6;i++)sword(rand()-.5,.5,rand()-.5,rand()-.5,.52+rand()*.52)
 }
 // Oath banners at the lintel and reliquaries along the inner walls
 if(zone===0){
   at(0,23)
   for(const s of sides){
     box(s*1.18,.012,0,.035,.005,8.89,brass)
     for(let j=0;j<29;j++){
       let z=j*.31-4.34,l=rand()*.29
       face(silk,[s*1.16,.016,z],[s*1.16,.016,z+.31],[s*(1.16-l),.016,z+.153])
     }
   }
   for(const s of sides){
     at(s*(s<0?3.81:4.81),18.32);standard(s<0?1.55:1.04,4.98)
     at(s*4.24,18.87);altar()
     at(s*4.69,29.24,PI);ruin();grave()
     at(s*6.89,-3.7,-s*PI/2);standard(2,5.25);altar()
     for(let j=0;j<3;j++){
       at(s*1.59,10.65+j*2.63,-s*PI/2,.62)
       ruin();candle(.3,0,.1);candle(.5,0,.06)
       at(s*4.97,20.4+j*3.76,-s*PI/2)
       ruin();sword(-.21,0,0,.25,1.11)
     }
   }
   at(-6.36,4.56,PI/2);cart()
 }
 // Processional monuments. Each site preserves a different fragment of the rite.
 function monument(){
   for(let j=0;j<3;j++)shaft(0,j*.31,0,2.48-j*.23,.31,2.45-j*.23,j===1?ash:stone)
   shaft(0,-19,0,2.35,19,2.33,ash)
   if(zone===0){
     for(const s of sides){
       box(s*1.58,.87,0,.41,4.85,.57,oak)
       for(let i=0;i<3;i++)box(s*1.58,1.24+i*1.96,0,.51,.17,.67,brass)
       box(s*1.57,3.74,0,.24,1.92,.31,oak,s*.76)
     }
     box(0,5.17,0,4.38,.42,.57,oak)
     shaft(0,4.46,0,.17,.77,.22,iron)
     let r=1.28,y=2.02
     for(const [R,h] of [[1.29,.16],[1,.29],[.86,.5],[.77,.97],[.51,.44],[.18,.19]]){
       shaft(0,y,0,r,h,R,0x836039,14);y+=h;r=R
       shaft(0,y-.079,0,r+.036,.072,r+.028,brass,14)
     }
   }else if(zone===1){
     for(const s of sides){
       for(let j=0;j<3;j++){
         let x=s*(1.56+j*.24),h=8-j*1.5
         box(x,.84,0,.3,h,.72,stone)
         shaft(x,h+.84,0,.26,2.58,0,0xdbf8ff,4)
       }
       box(1.6*s,6.7,0,.44,3.11,.56,stone,s*.59)
     }
     for(const r of [1.61,1.39,.46])ring(0,5,.31,r,.094,brass)
     for(let i=0;i<12;i++){
       let a=i*PI/6
       ring(sin(a)*.91,5+cos(a)*.91,.29,.252,.058,brass,10)
       box(0,5,.24,.077,1.52,.074,brass,a)
     }
     for(let j=-2;j<=2;j++)box(j*.52,.8,0,.16,2.85,.23,stone)
   }else if(zone===2){
     for(const s of sides){
       shaft(s*1.52,.94,0,.24,4.7,.19,silk)
       shaft(s*1.52,.94,0,.3,1.07,.26,iron)
       box(s*1.48,5.57,0,3.15,.28,.61,iron,s*.14)
       box(s*1.48,5.45,0,3.13,.13,.49,brass,s*.14)
     }
     box(0,4.57,0,4.66,.22,.35,silk)
     for(let j=-8;j<=8;j++){
       let y=4+.008*j*j
       box(j*.19,y,0,.26,.055,.09,brass)
       if(j%2)box(j*.19,y,0,.11,rand()+.42,.04,j%3?silk:0xf2d5a1,PI+rand()*.38)
     }
   }else if(zone===3){
     for(let i=0;i<13;i++){
       let a=i*2.4,x=sin(a)*i/10,z=cos(a)*i/10,h=(14-i)*(.35+rand()*.36),r=.52-i*.024
       shaft(x,.87,z,r,h,r*.93,i%2?0x532079:0x8a53ab,5,x,z)
       shaft(x*2,.87+h,z*2,r*.93,h*.25,0,0x1000000+glow,5,x*.21,z*.21)
     }
   }else if(zone===4){
     for(const s of sides)box(s*1.34,.91,0,.35,4.15,.58,iron)
     ring(0,4,.48,2.48,.57,iron)
     ring(0,4,.49,2.31,.071,0x1ff570a)
     for(let i=0;i<20;i++){
       let a=i*PI/10
       box(-sin(a)*2.34,4+cos(a)*2.34,.44,.31,.44,.29,stone,a)
       if(i%4===0)box(0,4,.41,.28,2,.16,iron,a)
     }
     for(let j=0;j<6;j++)ring(0,6.48+j*.65,0,.45,.15,brass,10)
   }else{
     for(let j=-3;j<=3;j++){
       let h=6-Math.abs(j)*.94
       shaft(j*.48,.92,0,.33,h,.22,stone,5)
       shaft(j*.48,.92+h,0,.255,1.54,0,brass,5)
     }
     box(0,1.06,.58,2.32,.76,1.33,ash)
     for(const s of sides)box(s,1.79,.63,.36,.48,1.42,brass)
     ring(0,5,.51,2.58,.18,brass,42)
     ring(0,5,.51,1.92,.046,0x1ffcb64,42)
     for(let i=0;i<24;i++)box(0,5,.39,.094,i%3?2.96:4,.14,brass,i*PI/12)
   }
 }
 at(0,-151,0,zone===5?4.5:3.2,-1,true);monument()
 for(const l of M.links){
   const s=Math.sign(l.x),b=-66*l.stage
   at(l.x+s*20,b-22,-s*PI/2,1.83,ground(l.x),true);monument()
   if(l.high!==!!l.stage){
     at(s*20,b-56,-s*.78,1.74,0,true);monument()
   }else{
     // Decapitated witnesses holding the oath sword
     at(s*18,b-54,-s*1.21,2.2,0,true)
     shaft(0,-12,0,1.78,13,1.53,ash)
     shaft(0,1,0,1.61,.23,1.64,brass)
     shaft(0,1.23,0,1.33,2.85,.69,stone,12)
     for(let i=-4;i<=4;i++)shaft(sin(i*.52)*1.24,1.23,cos(i*.52)*1.24,.16,2.92,.09,stone,5,-sin(i*.52)*.59,-cos(i*.52)*.59)
     shaft(0,4,0,.61,1,.93,stone)
     shaft(0,5,0,.91,.42,.4,stone)
     if(l.high)shaft(0,5.21,0,.52,1.29,.19,ash,9,.12,.17)
     for(let j of sides)shaft(j*.24,3.9,1.18,.24,1.1,.36,stone,7,j*.6,-1.16)
     box(0,1.24,1.37,.24,3,.11,iron)
     box(0,3.84,1.37,1.71,.11,.26,brass)
     shaft(0,4.21,1.37,.09,.53,.11,brass)
   }
   at(l.x+s*12.92,b-21,-s*PI/2);altar()
   if(l.stage!==M.bell.stage||s!==Math.sign(M.bell.x)){at(s*10,b-22,-s*.61,1.14,0,true);monument()}
   for(let i=0;i<4;i++){
     at(s*11.91,b-58+i*2.6,-s*1.57,.78,0)
     if(i%2)sword(0,0,0,.16,1)
     else grave()
     ruin()
   }
   at(5.8*s,b-32.4,-s*1.5,.79)
   if(l.high)cart()
   else {grave();ruin()}
 }
 const inside=(x,z,d)=>M.rects.some(([a,b,w,h])=>Math.abs(x-a)<w*.5+d&&Math.abs(z-b)<h*.5+d)
 const taken=[]
 for(const [x,z,w,h] of M.rects){
   if(zone===0&&z>=0)continue
   for(const s of sides)for(const t of sides){
     let u=x+s*(w*.5-.36),v=z+t*(h*.5-.47)
     if(inside(u+s*.53,v+t*.61,0)||taken.some(([a,b])=>Math.hypot(a-u,b-v)<2))continue
     taken.push([u,v]);at(u,v,-s*1.57,.55+rand()*.43);ruin()
     if(Math.abs(u)>14&&rand()<.34)grave()
     else if(rand()<.54)sword(0,0,0,.3-rand()*.6,.79)
   }
 }
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const meshes=[]
 for(const {v,c,far} of batches.values()){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(v,3))
   g.setAttribute('color',new T.Float32BufferAttribute(c,3))
   g.computeVertexNormals();g.computeBoundingBox()
   const m=new T.Mesh(g,material)
   scene.add(m)
   if(!far){m.castShadow=true;m.receiveShadow=true;meshes.push(m)}
 }
 const eye=new T.Vector3()
 return (t,x,z)=>{
   eye.set(x,ground(x),z)
   for(const m of meshes)m.visible=m.geometry.boundingBox.distanceToPoint(eye)<39
 }
}
