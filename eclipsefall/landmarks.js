import * as T from './three.js'

// All four landscapes grow around the actual outline, including the full
// projection of any stairwell. Only the particles and machinery move.
export function landmarks(scene,M,zone){
 const {min,max,abs,cos,sin,PI,hypot,floor}=Math, tau=2*PI
 let seed=9132715+zone
 function rand(a=0,b=1){seed=(1664525*seed+1013904223)>>>0;return a+(b-a)*seed/4294967296}
 const pick=arr=>arr[floor(rand(0,arr.length))], signs=[-1,1]
 const high=new Set(),occ=new Set(), code=(x,z)=>floor(x)*4096+floor(z)
 let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity
 for(const {x,z,layer} of M.cells){
   if(layer>0)high.add(code(x,z));occ.add(code(x,z));x0=min(x,x0);x1=max(x+1,x1);z0=min(z,z0);z1=max(z+1,z1)
 }
 for(const {x,z,w,len,dx,dz} of M.stairs)for(let j=.5;j<len;j++)for(let u=.5-w/2;u<w/2;u++){
   occ.add(code(x+dx*j-dz*u,z+dz*j+dx*u));high.add(code(x+dx*j-dz*u,z+dz*j+dx*u))
 }
 function empty(x,z,r,cells=occ){
   for(let i=floor(x-r);i<=x+r;i++)for(let j=floor(z-r);j<=z+r;j++)if(cells.has(code(i,j)))return false
   return true
 }
 const lamps=[],palette=new Map(),batches=new Map(),objects=[],anchors=[]
 const clay=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 const lit=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 let batch
 function at(x,z,reach=98,motion=null,glow=false){
   const span=reach>=98?58:37
   if(reach>98)reach=135
   const id=motion?'m'+batches.size:[floor(x/span),floor(z/span),reach,glow].join(',')
   if(!batches.has(id))batches.set(id,{v:[],c:[],reach,motion,glow})
   batch=batches.get(id)
 }
 function face(col,k,a,b,c,d){
   let color=palette.get(col)
   if(!color){color=new T.Color(col);palette.set(col,color)}
   const {r,g,b:f}=color
   batch.v.push(...a,...b,...c)
   if(d)batch.v.push(...a,...c,...d)
   for(let i=0;i<(d?6:3);i++)batch.c.push(k*r,k*g,k*f)
 }
 // Square beams, columns, and tapered shafts, oriented in any direction.
 function rod(c,A,B,r,R=r,n=6,k=1,cap=false){
   const [x,y,z]=A,dx=B[0]-x,dy=B[1]-y,dz=B[2]-z
   const d=hypot(dx,dz),l=hypot(d,dy)
   if(l<.0001)return
   const u=d?.999*dz/d:1,v=d?-.999*dx/d:0
   const X=-v*dy/l,Y=(v*dx-u*dz)/l,Z=u*dy/l
   let p,q
   for(let j=0;j<=n;j++){
     const a=tau*(j+.5)/n,s=sin(a),h=cos(a),ex=u*h+X*s,ey=Y*s,ez=v*h+Z*s
     const P=[x+r*ex,y+r*ey,z+r*ez],Q=R?[B[0]+R*ex,B[1]+R*ey,B[2]+R*ez]:B
     if(j){
       face(c,k*(1-.047*(j%3)),p,q,R?Q:P,R?P:null)
       if(cap&&R)face(c,k*1.11,q,B,Q)
     }
     p=P;q=Q
   }
 }
 function post(c,x,y,z,r,h,R=r,n=8,k=1,cap=true){rod(c,[x,y,z],[x,y+h,z],r,R,n,k,cap)}
 function block(c,x,y,z,w,h,d,k=1){
   const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2,H=y+h
   const A=[a,y,l],B=[a,y,r],C=[b,y,r],D=[b,y,l],E=[a,H,l],F=[a,H,r],G=[b,H,r],I=[b,H,l]
   face(c,.93*k,A,B,F,E);face(c,k,B,C,G,F);face(c,.85*k,C,D,I,G)
   face(c,.91*k,D,A,E,I);face(c,1.18*k,E,F,G,I);face(c,.6*k,A,D,C,B)
 }
 // Vertical elliptic loop about a horizontal axis, or a horizontal disc rim.
 function ring(c,x,y,z,r,h,t,angle=0,n=24,k=1,horiz=false){
   const pt=(a,b)=>[x+cos(angle)*cos(a)*(r+b),y+(horiz?0:sin(a)*(h+b)),z+sin(angle)*cos(a)*(r+b)+(horiz?sin(a)*(h+b):0)]
   let A=pt(0,-t),B=pt(0,t)
   for(let i=1;i<=n;i++){
     const C=pt(tau*i/n,t),D=pt(tau*i/n,-t)
     face(c,k,A,B,C,D);A=D;B=C
   }
 }
 function seated(x,z,r,free=.45){
   if(!empty(x,z,r+free)||anchors.some(a=>(a.x-x)**2+(a.z-z)**2<(a.r+r+free)**2))return false
   anchors.push({x,z,r});return true
 }
 // Evenly spaced prop niches at the outside lip of the walkable stone.
 function niches(gap,offset,r,limit,fn){
   const out=[]
   for(let j=0;j<M.edges.length&&out.length<limit;j++){
     const {x,z,dx,dz,layer}=M.edges[j],u=x+dx*.5+dz*offset,v=z+dz*.5-dx*offset
     if(out.some(o=>(o[0]-u)**2+(o[1]-v)**2<gap*gap))continue
     if(!seated(u,v,r,.24))continue
     out.push([u,v]);at(u,v,64);fn(u,layer*6,v,dz,-dx,out.length)
   }
 }
 const oxide=0x903420,dark=0x211923,brass=0xd19844,ivory=0xe7d4b3,slate=0x524656,coal=0x342832
 function gleam(x,y,z,c,s=.24){
   post(c,x,y-s,z,s,s*1.32,s*.68,5,4)
   post(c,x,y+.3*s,z,.69*s,s*.92,0,5,3.4);lamps.push(new T.Vector3(x,y+s*.4,z))
 }
 function rock(x,y,z,r,h,c=slate){
   const n=6
   rod(c,[x,y-h,z],[x,y-.39*h,z],r*.71,r,n,.68)
   rod(c,[x,y-.39*h,z],[x+r*.08,y,z],r,r*.81,n,.94,true)
 }
 function scatter(n,margin,fn){
   for(let i=0;i<n;i++){
     const x=rand(x0-margin,x1+margin),z=rand(z0-margin,z1+margin)
     fn(x,z,i)
   }
 }
 // The river and furnace share tessellation only. Their ripples, light,
 // color and flow are distinct and remain visible on the software renderer.
 function basin(y,lava){
   const span=6
   for(let x=x0-92;x<x1+92;x+=span)for(let z=z0-92;z<z1+92;z+=span){
     at(x,z,128,null,lava)
     const p=(a,b)=>[a,y+.07*sin(a*.71+b*.43)+.1*cos(b-.17*a),b]
     let c=lava?0xd43209:0x2e5056
     let q=.73+.28*sin(x*.31+z*.15)+rand(0,.19)
     face(c,q,p(x,z),p(x,z+span),p(x+span,z+span));face(c,q*.89,p(x,z),p(x+span,z+span),p(x+span,z))
   }
   for(let k=0;k<3;k++){
     at(0,0,140,(m,t)=>{m.position.z=sin(t*.56+k)*.42;m.position.x=sin(t*.31+k*4)*1.28;m.position.y=.047*sin(t*.91+k)},true)
     scatter(470,9,(x,z)=>{
       const w=rand(.14,lava?1.82:1.08),d=rand(.017,lava?.24:.08),Y=y+.23,skew=lava?rand(-.7,.68):.19
       face(lava?pick([0xffec74,0xff8216,0x8a1506]):pick([0xffc7a3,0x8daead,0x4b868a]),rand(.53,1.3),
        [x-w,Y,z-skew],[x,Y,z-d],[x+w,Y,z+skew],[x,Y,z+d])
     })
   }
 }
 if(zone===2){
   basin(-1.55,false)
   const vermilion=0xc93418,roof=0x282832,bark=0x41251c
   // Elbows and emphatically horizontal foliage pads of old shoreline maples.
   function maple(x,y,z,s,big=false){
     let start=y
     y=max(start+.96, empty(x,z,6.85*s,high)?0:6)
     if(y>start)post(bark,x,start,z,.62*s,y-start,.59*s,7)
     const a=rand(0,tau),dx=cos(a)*s,dz=sin(a)*s
     const root=[x,y,z],bend=[x+dx*.8,y+s*2.4,z+dz*.8],fork=[x-dx*.23,y+s*4.04,z-dz*.23]
     rod(bark,root,bend,.59*s,.35*s,7);rod(bark,bend,fork,.35*s,.28*s)
     const n=big?9:5
     for(let i=0;i<n;i++){
       const t=i*2.4+a,r=rand(1.32,3.43)*s,A=cos(t)*r,B=sin(t)*r
       const u=x+A,v=z+B,h=y+s*(4.83+i*.43)
       const crook=[x+.73*A,h-s*.93,z+.73*B]
       rod(bark,i?fork:bend,crook,.19*s,.12*s,4)
       rod(bark,crook,[u,h,v],.13*s,.046*s,4)
       for(let j=0;j<(big?4:2);j++){
         const w=s*rand(.88,2.1),X=u+s*rand(-.92,.92),Z=v+s*rand(-.92,.92),Y=h+rand(-.29,.4)*s
         const f=pick([0x8b1019,0xd82712,0xf34315,0xd72114,0xe15b0f])
         post(f,X,Y-.47*s,Z,w*.25,s*.6,w,5,.55,false)
         rod(f,[X,Y+.12*s,Z],[X+.32*w,Y+.73*s,Z],w,.22*w,5,1.22,true)
       }
     }
   }
   function pagoda(x,y,z,s,tiers){
     rock(x,y,z,6*s,23,0x514846)
     const beam=(c,a,b,h,d,u,k=1)=>block(c,x+a*s,y+s*b,z,h*s,d*s,u*s,k)
     beam(slate,0,0,10,.95,10)
     for(let i=0;i<tiers;i++){
       const level=i*3.52+.83,r=4.26-i*.36
       beam(roof,0,level,r*1.5,3.51,r*1.5)
       beam(0xeb8231,0,level+.41,1.54*r,1.56,1.54*r,1.55)
       for(let j=-2;j<=2;j++)for(let b of signs){
         const D=r*.79*s
         block(vermilion,x+D*b,y+level*s,z+D*j*.5,.26*s,2.73*s,.26*s)
         block(vermilion,x+D*j*.5,y+level*s,z+D*b,.26*s,2.73*s,.26*s)
       }
       beam(oxide,0,level+2.02,r*2.11,.45,r*2.11)
       for(let b of signs){
         for(let u of signs){
           const A=[x+b*r*s*.39,y+s*(level+4.42),z+u*r*s*.39],B=[x+b*r*s*1.4,y+s*(level+2.91),z+u*r*s*1.4]
           const P=[x+b*r*s*1.35,y+s*(level+2.34),z],Q=[x,y+s*(level+2.34),z+u*r*s*1.35]
           face(roof,.88,A,B,P,[A[0],A[1],z])
           face(roof,1.23,A,B,Q,[x,A[1],A[2]])
           rod(brass,B,P,.08*s,.09*s,4);rod(brass,B,Q,.08*s,.09*s,4)
         }
       }
     }
     const top=y+s*(tiers*3.52+1.6)
     post(roof,x,top-1.8*s,z,1.2*s,3*s,0);post(brass,x,top,z,.175*s,4*s,.05*s)
     for(let i=0;i<6;i++)post(brass,x,top+s*i*.39,z,(.81-i*.083)*s,.18*s,.16*s)
   }
   // A sequence of gates frames a view without placing posts on the path.
   function torii(x,y,z,dx,dz,d){
     const pt=(v,h)=>[x+v*dz,y+h,z-v*dx],line=(c,a,b,h,r)=>rod(c,pt(a,h),pt(b,h),r,r,4)
     const h=6.15+d*.39
     for(let s of signs){
       const [a,,b]=pt(s*d,0)
       post(roof,a,-2.09,b,.61,2.76+y,.53)
       rod(vermilion,pt(s*d,.59),pt(s*(d-.36),h),.374,.26,9)
       for(let v of [.69,.92,h-1.69,h-.58])post(brass,a-.36*s*dz*v/h,y+v,b+.36*s*dx*v/h,.38,.12,.38)
       rod(roof,pt(s*(d+.37),h+.49),pt(s*(d+1.71),h+.79),.356,.258,4)
       rod(oxide,pt(s*(d+.13),h-.27),pt(s*(d+1.18),h+.02),.26,.2,4)
     }
     line(vermilion,-d-.82,d+.82,h-1.37,.221);line(vermilion,-d-.43,d+.43,h,.416)
     line(roof,-d-.48,d+.48,h+.48,.356)
     post(brass,x,y+h-1.3,z,.48,1.33,.52,4)
     post(roof,x,y+h-1.21,z,.51,1.11,.54,4)
     for(let i=-3;i<=3;i++){
       const a=i*d*.22,b=h-1.7-.32*cos(i*.43)
       if(i>-3)rod(brass,pt(a-.22*d,h-1.7-.32*cos((i-1)*.43)),pt(a,b),.043,.043,4)
       face(ivory,1.2,pt(a-.1,b),pt(a+.1,b),pt(a,b-.5),pt(a-.18,b-.59))
     }
   }
   const corridors=[[0,7,0,0,-1],[12,14,0,1,0],[43,-10,0,1,0],[61,-27,0,0,-1],[61,-30,0,0,-1],[13,-55,1,-1,0],[10,-55,1,-1,0],[6,-53,1,-1,0],[2,-52,1,-1,0]]
   for(const point of [M.start,...corridors.map(([x,z,layer,dx,dz])=>({x,z,layer,dx,dz})),M.exit]){
     const {x,z,layer,dx=0,dz=-1}=point
     for(let d=3;d<=10;d+=.5)if(signs.every(s=>empty(x+s*d*dz,z-s*d*dx,.64))){
       at(x,z);torii(x,layer*6,z,dx,dz,d);for(const s of signs)anchors.push({x:x+s*d*dz,z:z-s*d*dx,r:.7});break
     }
   }
   for(const [x,z,s,n] of [[-16,-10,1.1,4],[40,-28,.89,3],[83,-33,1.94,6],[-39,-76,2.6,6],[26,-86,1.8,5],[-32,23,1.9,5]]){
     if(!seated(x,z,5*s))continue
     at(x,z,144);pagoda(x,rand(.2,3),z,s,n)
   }
   for(const [x,z] of [[12,6],[43,9],[9,-32],[61,-66],[-4,-21],[49,-61]]){
     if(!seated(x,z,4))continue
     at(x,z);rock(x,.28,z,4.74,5);maple(x,.19,z,2.77,true)
   }
   niches(8,2.9,1.49,38,(x,y,z)=>{
     rock(x,y-.3,z,1.95,10)
     maple(x,y-.48,z,rand(1.17,1.83))
   })
   niches(7,.83,.38,42,(x,y,z)=>{
     post(slate,x,-1.92,z,.52,3.32+y,.36,4)
     post(slate,x,y+1.32,z,.69,.18,.55,4)
     post(0xff9419,x,y+1.52,z,.44,.68,.44,4,2.2)
     post(roof,x,y+2.2,z,.8,.49,.13,4)
     post(brass,x,y+2.61,z,.089,.28,.11,6)
     lamps.push(new T.Vector3(x,y+1.84,z))
   })
   scatter(120,67,(x,z)=>{
     const r=rand(3,12)
     if(!seated(x,z,r))return
     const h=rand(3,22)
     at(x,z,137);rock(x,h,z,r,h+6,0x6d3d43)
     if(rand()>.58)maple(x,h-.83,z,rand(1.46,2.54))
   })
   for(let i=0;i<2200;i++){
     const a=pick(M.cells),x=a.x+rand(),z=a.z+rand(),y=a.layer*6+.021
     at(x,z,42)
     const r=rand(.029,.133),dx=cos(i)*r,dz=sin(i)*r
     face(pick([0xc8350a,0xf88414,0x992019]),1,[x+dx,y,z+dz],[x-dz*.55,y+.01,z+dx*.55],[x-dx,y,z-dz])
   }
 }
 if(zone===3){
   const violet=0xba55ff,bone=0xb3a090,ash=0x3b3146
   function cluster(x,y,z,k,n=6){
     for(let j=0;j<n;j++){
       const a=j*2.41+z,L=rand(.98,2.21)*k,r=rand(.104,.32)*k,dx=cos(a)*k,dz=sin(a)*k
       const c=pick([0x6736b1,violet,0x4740bf,0x9c76f6,0x7f4fff])
       rod(c,[x+dx*.16,y,z+dz*.16],[x+dx*.63,y+L,z+dz*.63],r*.69,r,5,1.19)
       rod(c,[x+dx*.63,y+L,z+dz*.63],[x+dx*.84,y+L+r*2.3,z+dz*.84],r,0,5,2.21)
     }
   }
   // Collapsed ribs guarding an inward spiral over the bottomless well.
   at(0,-30,150)
   post(0x170c24,0,-38,-30,9,30,7.3,17)
   ring(violet,0,-6,-30,7.8,7.8,.15,0,42,2,true)
   post(0x422355,0,-10,-30,5.9,7,5,11)
   cluster(0,-3,-30,5.95,8)
   for(let j=0;j<13;j++){
     const t=j*2.399,dx=cos(t),dz=sin(t),r=7.15
     let A=[r*dx,-9,r*dz]
     const h=rand(12.9,23.4)
     for(let i=1;i<=9;i++){
       const u=i/9,s=r-.24+2.22*sin(u*4.51)-1.75*u
       const B=[dx*s,h*u-9,-30+dz*s]
       rod(bone,A,B,.67*(1-u)+.169,.68*(1-u)+.08,6);A=B
     }
   }
   at(0,-30,125,(m,t)=>{m.rotation.y=t*.092;m.position.set(0,17+.69*cos(t),-30)},true)
   for(let k=0;k<10;k++){
     const a=k*tau/10,r=k%2?3.8:4.56,b=k%2?1.35:2.11
     post(violet,cos(a)*r,0,sin(a)*r,.52,b,0,5,1.5)
     post(0xa2a5ff,cos(a)*r,0,sin(a)*r,.52,-b,0,5,1.2)
   }
   ring(0x9154e1,0,0,0,4.1,4.1,.044,0,40,3,true)
   // Interlocking vault walls and fractured caves enclose the spiral.
   at(0,-30,165)
   const cap=[0,56,-30],N=48
   let last,first
   for(let j=0;j<=N;j++){
     const a=tau*(j%N)/N,r=j===N?first[2]+30:rand(86,103)
     const x=sin(a)*r,z=-30+cos(a)*r,pt=j===N?first:[x,rand(27,46),z]
     if(!first)first=pt
     if(last){
       at(x,z,142)
       face(ash,.44,cap,last,pt)
       face(slate,rand(.49,.94),last,[last[0],-43,last[2]],[pt[0],-43,pt[2]],pt)
     }
     last=pt
     at(x,z,142)
     rod(ash,[x,-34,z],[x+8,52,z],15,10,7)
   }
   scatter(205,20,(x,z)=>{
     const h=rand(2.98,18)
     at(x,z,111);post(ash,x,46,z,rand(1.71,5.3),-h-9,0,6)
     if(h>16)post(0x65437e,x,43,z,2.15,-h-7,0,5)
     if(hypot(x,z+30)<12||!seated(x,z,2.27))return
     const y=rand(-6,24)
     rock(x,y,z,2.44,28,ash);cluster(x,y-.5,z,2.07,3)
   })
   niches(6.75,2.31,1.7,51,(x,y,z,dx,dz,i)=>{
     if(hypot(x,z+30)<12)return
     if(i%3){
       const h=rand(1.9,6.65)
       post(ash,x,y-30,z,2.38,30+h,1.57,7)
       post(slate,x,y+h,z,1.71,.38,1.9,7)
       cluster(x,y+h+.32,z,1.5,4)
       // Recessed sarcophagus shelves; ivory reliefs face the path.
       const near=x-dx*1.53,wall=z-dz*1.53
       for(let j=.3;j<h-.4;j+=1.15){
         block(dark,near,y+j,wall,abs(dz)*1.43+.16,.83,abs(dx)*1.43+.16)
         rod(bone,[near-.13*dx-.55*dz,y+j+.31,wall-.13*dz+.55*dx],[near-.13*dx+.28*dz,y+j+.31,wall-.13*dz-.28*dx],.115,.17,6)
         post(bone,near-.15*dx+.46*dz,y+j+.15,wall-.15*dz-.46*dx,.204,.278,.15,5)
       }
     }else{
       rock(x,y-.31,z,2.31,20);cluster(x,y-.51,z,1.8)
     }
   })
   niches(6,.99,.44,46,(x,y,z)=>{
     post(ash,x,y-17,z,.53,18.2,.37,5)
     post(brass,x,y+1.11,z,.45,.18,.51)
     gleam(x,y+1.6,z,0xa97ffd,.32)
   })
 }
 if(zone===4){
   const iron=0x413239,rust=0x814431,heat=0xff6b0d
   basin(-3,true)
   function chimney(x,z,y,r){
     at(x,z,128)
     const b=rand(1.17,1.67)
     post(iron,x,-5,z,r,y+5,r*.64,10)
     for(let j=0;j<5;j++){
       const h=y*(.46+.12*j),w=r*(.89-j*.042)
       post(rust,x,h,z,w,b*.65,w,10)
       if(j===4)post(heat,x,h+1,z,w*.97,.31,w*.97,10,3.21)
     }
     post(dark,x,y-.16,z,.87*r,.96,.78*r,10)
     post(heat,x,y+.81,z,.72*r,.07,.72*r,10,3.5)
     for(let i=0;i<8;i++){
       const t=i*tau/8,a=x+sin(t)*r*.88,c=z+cos(t)*r*.88
       rod(rust,[a,-4,c],[x+sin(t)*r*.71,y*.82,z+cos(t)*r*.71],r*.087,r*.087,5)
       rod(heat,[a,2,c],[x+sin(t)*r*.77,y*.53,z+cos(t)*r*.77],.135,.114,4,3.6)
     }
   }
   function gear(x,y,z,r,angle,rate){
     const c=cos(angle),s=sin(angle)
     at(x,z,91,(m,t)=>{m.position.set(x,y,z);m.rotation.set(0,-angle,t*rate,'YXZ')})
     for(const dz of [-.35,.35])for(let j=0;j<2;j++)ring(j?brass:rust,0,0,dz,r*(j?.905:1),r*(j?.905:1),r*(j?.022:.07),0,36)
     rod(iron,[0,0,-.72],[0,0,.72],.28*r,.28*r,10,1,true)
     for(let i=0;i<24;i++){
       const t=tau*i/24,X=cos(t)*r,Y=sin(t)*r
       if(i%3===0)rod(dark,[0,0,0],[X,Y,0],r*.13,r*.064,4)
       rod(iron,[X*.94,Y*.94,0],[X*1.14,Y*1.14,0],r*.096,r*.09,4,1.13,true)
     }
     at(x,z,98)
     rod(brass,[x-s*1.14,y,z+c*1.14],[x+s*1.14,y,z-c*1.14],1.1,1.1,10)
     for(let u of signs)post(iron,x+u*1.1*s,-4,z-u*1.1*c,.55,y+4,.37,6)
   }
   for(let s of signs){
     chimney(14*s,-8,25,3.49)
     anchors.push({x:14*s,z:-8,r:3.85})
     gear(14*s,16,-8,5.6,0,s*.17)
     at(s*14,-8)
     block(rust,0,18,-8,31,1.08,1.75)
     for(let j=0;j<16;j++){
       const x=s*3.7
       ring(brass,x,17-j*.79,-8,.32,.54,.082,j%2?1.09:0,9)
     }
   }
   for(let [x,z] of [[-27,-14],[-58,-31],[35,-6],[58,34],[31,-52],[61,-44]]){
     if(!seated(x,z,4.5))continue
     gear(x,7,z,6.31,rand(-.9,.9),rand(.13,.37))
   }
   // Overhead trusses carry vertical chains and moving furnace rams.
   for(let j=0;j<M.stairs.length;j++){
     const {x,z,dx,dz,len,w,layer}=M.stairs[j],u=x+dx*len*.5,v=z+dz*len*.5
     at(u,v,98)
     for(let s of signs){
       const a=u+s*dz*(w*.5+1),b=v-s*dx*(w*.5+1)
       if(empty(a,b,.65)){
         post(iron,a,-4,b,.68,19+layer*6,.68,6)
         for(let i=0;i<3;i++)post(rust,a,layer*6+i*5,b,.84,.24,.84,6)
       }
     }
     rod(rust,[u-dz*(w*.5+2),layer*6+14,v+dx*(w*.5+2)],[u+dz*(w*.5+2),layer*6+14,v-dx*(w*.5+2)],.95,.92,4)
     at(u,v,74,(m,t)=>{m.position.set(u,layer*6+10.99+sin(t*1.42+j)*1.11,v)})
     post(brass,0,0,0,.37,5,.34,8)
     post(iron,0,0,0,1.48,1.11,1.04,6)
     post(heat,0,-.09,0,1.41,.096,1.41,6,3)
   }
   scatter(87,59,(x,z)=>{
     const r=rand(2.55,5)
     if(!seated(x,z,r))return
     chimney(x,z,rand(13,46),r)
   })
   niches(5.22,2.13,1.13,53,(x,y,z,dx,dz,i)=>{
     post(iron,x,-4,z,1.34,4+y+.33,1.13,8)
     post(rust,x,y+.31,z,1.29,.23,1.29)
     if(i%3===0){
       rod(heat,[x-.54*dx,y+.44,z-.54*dz],[x-1.48*dx,-3,z-1.48*dz],.58,.42,4,4)
       for(let s of signs)post(dark,x+.75*s*dz,y+.46,z-.75*s*dx,.21,1.06,.13)
       gleam(x,y+.73,z,heat,.47)
     }else{
       const h=rand(1.3,4.5)
       post(oxide,x,y+.52,z,.41,h,.41,6)
       for(const j of [0,.65,1])post(brass,x,y+.53+j*h,z,.53,.15,.53,6)
       if(i%2===0)gleam(x,y+h+1.04,z,heat)
     }
   })
 }
 if(zone===5){
   const marble=0xbab2b0,sun=0xffd181,old=0x7b6d6e,gold=0xc89550
   // Massive asteroid sanctuaries taper to a detached, inverted finial.
   function island(x,y,z,r,h){
     post(slate,x,y,z,r,-h*.28,.79*r,7)
     post(old,x,y-.24*h,z,r*.74,-h*.78,.03,6)
     post(gold,x,y-.15*h,z,r*.96,-.38,.95*r)
     post(marble,x,y-.56,z,r*1.037,.56,r*1.074)
     post(gold,x,y-h,z,.56,-1.6,0)
   }
   function column(x,y,z,r,h,detail){
     for(const [s,h0,H,w] of [[old,0,.34,1.5],[gold,.34,.17,1.34],[marble,.51,.71,1.22],[gold,1.22,.25,1.27],
       [marble,1.47,h-2.55,1],[gold,h-1.08,.23,1.16],[old,h-.85,.58,1.23],[ivory,h-.27,.28,1.51]])
       post(s,x,y+h0,z,w*r,H,w*r,8)
     if(!detail)return
     for(let i=0;i<8;i++){
       const a=i*tau/8,u=x+.93*r*cos(a),v=z+.93*r*sin(a)
       post(old,u,y+1.58,v,r*.085,h-2.82,r*.085,4)
       rod(gold,[u,y+h-1.92,v],[u+r*cos(a)*.42,y+h+.88,v+r*sin(a)*.42],.18*r,0,5)
     }
     post(gold,x,y+h,z,.23*r,2.72,0)
   }
   // Armillaries turn on separate axes over the central throne hall.
   for(let i=0;i<4;i++){
     at(0,-56,135,(m,t)=>{m.position.set(0,34,-56);m.rotation.set(.3+i*.91,.08*t*(i%2?1:-1),.25*t+i,'YXZ')},true)
     const r=11.3+i*1.37
     ring(gold,0,0,0,r,r,.137,0,64,2.2)
     for(let j=0;j<32;j++){
       const a=j*tau/32
       rod(sun,[r*cos(a),r*sin(a),0],[(r+(j%4?.53:2))*cos(a),(r+(j%4?.53:2))*sin(a),0],.186,0,4,1.67)
     }
   }
   at(0,-56,145)
   post(dark,0,34,-56,5.7,5.26,0,12)
   post(dark,0,34,-56,5.7,-5.26,0,12)
   ring(sun,0,34,-56,5.89,5.89,.21,0,42,4)
   // Throne back and monumental vanes face the player on the last approach.
   const tx=M.exit.x,tz=M.exit.z-10,ty=M.exit.layer*6
   at(tx,tz,155)
   if(empty(tx,tz,3.7)){
     island(tx,ty,tz,4.61,16)
     for(let j=0;j<4;j++)block(j%2?marble:gold,tx,ty+j*.36,tz,7-j*.72,.36,6-j*.65)
     block(old,tx,ty+1.42,tz,4.21,1.05,3.15)
     block(dark,tx,ty+2.46,tz,3.35,.31,2.57)
     block(0x711421,tx,ty+2.67,tz-1.39,3.21,5.5,.44)
     for(let s of signs){
       block(gold,tx+s*2.04,ty+2,tz,.47,1.86,3.5)
       post(gold,tx+s*1.96,ty+1.8,tz-1.42,.47,9,0,6)
       for(let i=0;i<8;i++)rod(i%2?marble:gold,[tx+s*.45,ty+3,tz-1.7],[tx+s*(i*1.27+.43),ty+15-i*.92,tz-2.54],.52,0,5)
     }
     ring(gold,tx,ty+8,tz-2,6.56,6.56,.27,0,42,1.9)
   }
   niches(10.2,2.14,1.48,40,(x,y,z,dx,dz,i)=>{
     island(x,y,z,1.62,rand(4.71,11))
     column(x,y,z,.78,i%3?rand(6.15,14.84):rand(3.65,5.38),i%3===1)
   })
   niches(7.72,1.01,.54,37,(x,y,z)=>{
     post(old,x,y-4,z,.64,5.1,.35,6)
     post(gold,x,y+1.1,z,.38,.31,.55,6)
     ring(sun,x,y+2.1,z,.79,.79,.045,x,14,2.3)
     gleam(x,y+1.91,z,sun,.28)
   })
   scatter(118,46,(x,z)=>{
     let r=rand(2.1,6)
     if(!seated(x,z,r*1.09))return
     const y=rand(-18,20)
     at(x,z,130);island(x,y,z,r,rand(12,26))
     if(r>4.73)column(x,y,z,1.66,rand(9,26),false)
   })
   for(let i=0;i<8;i++){
     at(0,-56,147,(m,t)=>{m.position.set(0,cos(t*.37+i)*1.4,-56);m.rotation.y=(i%2?1:-1)*t*.015})
     for(let j=0;j<13;j++){
       const a=rand(0,tau),r=rand(14,76),b=rand(.26,2.72),X=sin(a)*r,Z=cos(a)*r
       island(X,j%2?rand(21,43):rand(-17,-9),Z,b,rand(2,6))
     }
   }
 }
 for(const {v,c,reach,motion,glow} of batches.values()){
   if(!v.length)continue
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(v,3))
   g.setAttribute('color',new T.Float32BufferAttribute(c,3))
   g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()
   const mesh=new T.Mesh(g,glow?lit:clay)
   if(reach<=64&&!glow&&!motion){mesh.castShadow=true;mesh.receiveShadow=true}
   scene.add(mesh);objects.push({mesh,motion,reach})
 }
 const eye=new T.Vector3()
 function update(t,p,cam){
   eye.set(p.x,p.y??0,p.z)
   for(const {mesh,motion,reach} of objects){
     if(motion)motion(mesh,t)
     else mesh.visible=mesh.geometry.boundingBox.distanceToPoint(eye)<reach
   }
 }
 update.lamps=lamps
 return update
}
