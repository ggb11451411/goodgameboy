import * as T from './three.js'

// The three decks share a hull. Everything below head height stays on the
// *other* side of the walkable edge, in a gun bay or in a mast socket.
export function wreck(scene,M){
 const {sin,cos,PI,abs}=Math,tau=2*PI,sides=[-1,1]
 let seed=108676
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pitch=0x1d1c24,oak=0x764a34,cedar=0x4c3027,brass=0xc5904b,
       frost=0xaddae5,ink=0x182636,hook=0x515661,paint=0x932923,rope=0xa67e54
 const parts=new Map(),palette=new Map(),lamps=[]
 let b
 function group(key,layer,side=0,mast=null){
   if(!parts.has(key))parts.set(key,{v:[],c:[],layer,side,mast})
   b=parts.get(key)
 }
 function face(col,a,d,e,f,gain=1){
   if(!palette.has(col))palette.set(col,new T.Color(col&0xffffff).multiplyScalar(col>0xffffff?5:1))
   const c=palette.get(col),k=(.83+rand()*.3)*gain
   for(const p of f?[a,d,e,a,e,f]:[a,d,e]){
     b.v.push(...p)
     b.c.push(c.r*k,c.g*k,c.b*k)
   }
 }
 // Tapered strut in an arbitrary direction. Zero end radius makes a spike.
 function spar(a,d,r,col,R=r,n=5,caps=false){
   const v=new T.Vector3().fromArray(d).sub(new T.Vector3().fromArray(a)).normalize()
   const u=new T.Vector3(0,1,0)
   if(abs(v.y)>.96)u.set(1,0,0)
   u.cross(v).normalize()
   const w=new T.Vector3().crossVectors(v,u)
   const p=(q,s,i)=>[0,1,2].map((j)=>q[j]+s*(cos(i*tau/n)*u.getComponent(j)+sin(i*tau/n)*w.getComponent(j)))
   for(let i=0;i<n;i++){
     const l=p(a,r,i),m=p(a,r,i+1),h=p(d,R,i)
     face(col,l,m,p(d,R,i+1),R?h:null)
     if(caps&&R)face(col,h,p(d,R,i+1),d)
   }
 }
 const post=(x,y,z,r,h,c,R=r,n=8,cap=false)=>spar([x,y,z],[x,y+h,z],r,c,R,n,cap)
 function box(x,y,z,w,h,d,col){
   const a=x-w/2,u=x+w/2,l=z-d/2,v=z+d/2,k=y+h
   const A=[a,y,l],B=[u,y,l],C=[u,y,v],D=[a,y,v],E=[a,k,l],F=[u,k,l],G=[u,k,v],H=[a,k,v]
   face(col,D,C,G,H);face(col,B,A,E,F);face(col,A,D,H,E);face(col,C,B,F,G)
   face(col,E,H,G,F);face(col,A,B,C,D,.65)
 }
 function lamp(x,y,z){
   lamps.push(new T.Vector3(x,y,z))
   post(x,y-.29,z,.24,.13,pitch,.19,6)
   post(x,y-.16,z,.167,.35,0x1ff9e27,.162,6)
   post(x,y+.19,z,.246,.148,brass,.061,6)
   for(let i=0;i<4;i++)post(x+.167*cos(i*PI/2),y-.16,z+.167*sin(i*PI/2),.021,.35,pitch,.02,4)
 }
 function ropeWay(a,d,sag,r=.04,col=rope){
   let last=a
   for(let j=1;j<=6;j++){
     const t=j/6
     const next=a.map((q,i)=>q+(d[i]-q)*t-(i===1?sag*sin(PI*t):0))
     spar(last,next,r,col,r,3);last=next
   }
 }
 const width=z=>z< -58?Math.max(3,14+Math.floor((z+58)/1.55)):z>=18?14-Math.floor((z-17)/2):14
 // Continuous hull up to the main wale; the second deck has open gunports.
 function strake(s,X,y,z,d,port){
   const x=s*(X+.37),rx=s*(X+.25)
   const panel=(lo,hi,col,p=z,len=d)=>face(col,[x,y+lo,p-len*.5],[x,y+lo,p+len*.5],[x,y+hi,p+len*.5],[x,y+hi,p-len*.5])
   panel(-.04,1.32,cedar);panel(3.21,6.05,cedar)
   if(port){
     if(y===0){
       // The hold is below the waterline. Glacial ice fills the breaches.
       const Y=(a,h)=>[x+s*.019,h,z+a]
       for(let j=-2;j<=2;j++){
         const d=j*.5
         face(0x3d7d8d,Y(d-.25,1.29),Y(d+.25,1.29),Y(d+.25,3.22),Y(d-.25,3.22))
         face(0x286576,Y(d-.25,1.3),Y(d+.25,1.3),Y(d,1.97+rand()*.8))
       }
     }
     const len=(d-2.5)*.5
     for(const q of sides){
       panel(1.32,3.21,cedar,z+q*(d-len)*.5,len)
       box(rx,y+1.27,z+1.25*q,.47,2,.143,oak)
       spar([x,y+3.08,z+q*1.22],[x,y+2.72,z+q*.88],.105,brass,.095,4)
     }
     box(rx,y+1.19,z,.49,.16,2.76,brass)
     box(rx,y+3.17,z,.57,.18,2.76,oak)
     if(rand()>.43)for(let j=0;j<4;j++){
       const a=(rand()-.5)*2
       post(rx,y+3.22,z+a,.045+rand()*.07,-rand()*.66,frost,0,5)
     }
   }else panel(1.32,3.21,oak)
   for(const h of [.79,1.26,3.2,3.71,4.21,4.72,5.2,5.71]){
     const a=x-s*.02
     face(h===4.72?brass:pitch,[a,y+h,z-d*.5],[a,y+h,z+d*.5],[a,y+h+.036,z+d*.5],[a,y+h+.036,z-d*.5])
   }
   box(rx,y+.05,z-d*.5,.38,5.94,.32,cedar)
   box(rx,y+4.68,z-d*.5,.405,.21,.36,brass)
   if(d>=4){
     const p=z-d*.5
     spar([rx,y+3.68,p],[rx-1.9*s,y+5.57,p],.24,oak,.28,4)
     box(rx,y+5.44,z,.54,.31,d,oak)
   }
 }
 const occupancy=new Set(M.cells.map(({x,z,layer})=>layer+','+x+','+z))
 for(let layer=0;layer<=1;layer++){
   const y=6*layer
   for(const s of sides){
     for(let j=-76;j<24;){
       const X=width(j)
       let k=j+1
       while(k<24&&k<j+5&&width(k)===X)k++
       group('side'+s+'/'+layer+'/'+Math.floor((j+76)/19),layer,s)
       // At a taper, close the transverse face too.
       if(j> -76&&width(j-1)!==X){
         const prev=s*(width(j-1)+.37),x=s*(X+.37)
         face(cedar,[prev,y,j],[x,y,j],[x,y+6,j],[prev,y+6,j])
       }
       strake(s,X,y,(j+k)*.5,k-j,(layer===1||[-43,-38,-18,-13].includes(j))&&k-j>=4)
       j=k
     }
   }
   for(const z of [-76,24]){
     const l=z>0?width(23):width(-76)
     group('end'+z+'/'+layer,layer)
     for(let i=0;i<10;i++)box(0,y+.58*i,z+(z<0?-.18:.18),l*2+.84,.584,.32,i===6?oak:cedar)
     for(let i=-l;i<=l;i+=2)box(i,y,z,.29,5.9,.35,oak)
     box(0,y+5.28,z,l*2,.76,.63,pitch)
   }
   // Ship knees and beams stop at every opening. No overhead collisions on stairs.
   for(let z=-71;z<=20;z+=5){
     group('beams'+layer+'/'+Math.floor((z+76)/21),layer)
     let x=-width(z)
     const roof=(a)=>occupancy.has((layer+1)+','+a+','+z)
     while(x<width(z)){
       if(!roof(x)){x++;continue}
       const start=x
       while(x<width(z)&&roof(x))x++
       const span=x-start
       box((x+start)*.5,y+5.39,z+.5,span,.42,.43,cedar)
       box((x+start)*.5,y+5.34,z+.5,span,.09,.24,oak)
       if(span>=6){
         const a=(x+start)*.5+(rand()-.5)*(span-3)
         box(a,y+5.29,z+.5,.22,.61,.51,brass)
         if(z%10!==-1||span>18){
           post(a,y+4.61,z+.5,.033,.72,pitch,.033,4)
           lamp(a,y+4.37,z+.5)
         }
       }
     }
   }
 }
 function cask(x,y,z){
   post(x,y,z,.373,.49,oak,.472,9)
   post(x,y+.49,z,.472,.51,oak,.373,9,true)
   for(const [h,r] of [[.1,.418],[.74,.46]])post(x,y+h,z,r,.071,pitch,r,9)
   post(x,y+.965,z,.392,.06,brass,.392,9)
 }
 function crate(x,y,z){
   box(x,y,z,1.23,1.21,1.2,oak)
   for(let k of sides){
     for(let h of [0,1.04])box(x,y+h,z+k*.602,1.28,.14,.094,cedar)
     box(x+k*.56,y,z,.093,1.21,1.32,cedar)
     spar([x+k*.51,y+.13,z+k*.617],[x-k*.51,y+1.12,z+k*.617],.089,cedar,.089,4)
   }
 }
 function gun(s,y,z){
   const x=s*11.68
   const A=(u,h)=>[x+s*u,y+h,z]
   box(x,y+.34,z,2.38,.36,1.23,cedar)
   for(const q of sides){
     box(x,y+.61,z+q*.56,1.91,.64,.185,paint)
     box(x,y+1.23,z+q*.56,1.94,.08,.203,brass)
     for(const h of [-.68,.7]){
       const P=(v)=>[x+s*h,y+.39,z+v*q]
       spar(P(.61),P(.838),.377,oak,.377,8,true)
       spar(P(.83),P(.9),.127,brass,.12,6,true)
     }
   }
   spar(A(-.82,1.48),A(2.98,1.92),.484,hook,.284,10,true)
   spar(A(-1.19,1.44),A(-.8,1.48),.145,pitch,.484,10)
   spar(A(-1.37,1.41),A(-1.18,1.44),.141,brass,.176,8,true)
   for(const [u,r] of [[-.68,.52],[.32,.477],[2.78,.34]]){
     spar(A(u,1.57+u*.114),A(u+.13,1.59+u*.114),r,brass,r,10)
   }
   // Nearly black bore, with a raised brass muzzle ring.
   spar(A(2.976,1.918),A(2.992,1.92),.217,pitch,.217,9,true)
 }
 for(const s of sides){
   for(const start of [-53,-1]){
     group('battery'+s+start,1,s)
     box(s*12,5.75,start+3.5,4,.25,7,oak)
     gun(s,6,start+(start< -3?1.62:1.16))
     for(let i=0;i<2;i++){
       crate(s*(11.07+i*1.43),6,start+5.6)
       cask(s*(11.3+i*1.05),6,start+4.14)
     }
     cask(s*12.48,7.23,start+5.6)
   }
   for(const start of [-42,-18]){
     group('hold'+s+start,0,s)
     box(s*12,-.25,start+3.5,4,.25,7,oak)
     gun(s,0,start+(start< -30?1.51:2.13));gun(s,0,start+(start< -30?5.42:5.8))
     cask(s*11.48,0,start+3.86);crate(s*12.86,0,start+3.82)
   }
 }
 // Tall mast wells are deliberately left uncovered by the upper decks.
 for(const z of [8,-38]){
   for(let l=0;l<=2;l++){
     group('mast'+z+'/'+l,l,0,z)
     const y=l*6
     post(0,y-.19,z,.68,6.5,cedar,.612,11)
     post(0,y,z,1.22,.25,hook,1.05,11,true)
     post(0,y+.25,z,1.05,.61,oak,.75,11,true)
     for(const h of [.39,1.14,3.14,4.73])post(0,y+h,z,h<1?.99:.72,.122,h===1.14?brass:pitch,h<1?.98:.72,11)
     for(let i=0;i<4;i++)post(0,y+1.88+i*.083,z,.699,.071,rope,.699,11)
     for(const q of sides){
       box(0,y+3.11,z+.825*q,.113,.14,.72,brass)
       lamp(0,y+2.91,z+1.097*q)
     }
   }
   // Snapped spars, ladder shrouds, frayed edges and curved sail bellies.
   group('sail'+z,3)
   const forward=z<0,k=forward?-1:1,H=forward?31:36
   const tip=(y,x=0)=>[x+k*(y-18)*.135,y,z+(y-18)*.22]
   spar(tip(18),tip(H),.63,oak,.275,11,true)
   for(const h of [19,21.68,24.35,27.2,H-.56])spar(tip(h),tip(h+.19),.705-.018*(h-18),pitch,.69-.018*(h-18),9)
   const [X,Y,Z]=tip(H-3.6)
   post(X,Y,Z,.47,.96,oak,1.39,12,true)
   post(X,Y+.96,Z,1.39,.205,brass,1.41,12)
   for(let i=0;i<9;i++)post(X+1.27*sin(i*tau/9),Y+1.15,Z+1.27*cos(i*tau/9),.063,.82,cedar,.055,5)
   post(X,Y+1.9,Z,1.354,.13,pitch,1.37,12)
   for(const s of sides){
     const head=tip(H-3.58)
     // Ratlines touch the hull on the outboard face only.
     const ropePt=(i,a)=>{
       const t=i/21
       return [head[0]*(1-t)+s*17.6*t,head[1]*(1-t)+12.11*t,head[2]*(1-t)+(z+a*1.92)*t]
     }
     for(let j=-1;j<=1;j++)spar(head,ropePt(21,j),.064,pitch,.065,4)
     for(let i=5;i<=20;i++)spar(ropePt(i,-1),ropePt(i,1),.031,rope,.031,3)
     const broken=[s*13.7,16.79,z+s*4.3]
     ropeWay(tip(H-.3),broken,1.36,.058,pitch)
   }
   const h=forward?23.72:25.11
   const yard=x=>[tip(h)[0]+x,h+.135*k*x,z+1.82-.146*x]
   spar(yard(-13),yard(12.8),.26,oak,.227,8,true)
   for(const s of sides){
     ropeWay(tip(H-3.65),yard(12.6*s),1.1,.078,pitch)
     ropeWay(yard(12.6*s),[14.45*s,12.18,z-4],1.2,.052,pitch)
   }
   const rib=Array.from({length:34},(_,i)=>6.51-1.17*abs(i/16.5-1)-rand()*.65-(i%7===0?rand()*3.32:0))
   function cloth(i,t){
     const x=(i-16.5)*.687
     const a=yard(x)
     return [a[0]+sin(t*PI)*.94,a[1]-rib[i]*t,a[2]+t*.954+sin(PI*t)*2.72+.17*t*cos(x*3.2)]
   }
   for(let i=0;i<33;i++){
     let last=5
     if([2,8,23,29].includes(i))last=2
     if(i===1||i===24)last=0
     for(let j=0;j<last;j++){
       const c=i===0||i===32||j===0||i===7||i===25?paint:((i>13&&i<19)?0x263e4b:0x70828a)
       face(c,cloth(i,j/5),cloth(i+1,j/5),cloth(i+1,(j+1)/5),cloth(i,(j+1)/5))
     }
     if(last===5){
       const base=cloth(i,1)
       face(i%4?0x536779:paint,base,cloth(i+1,1),[base[0]+.29,base[1]-.25-rand()*1.43,base[2]+.23])
     }
   }
   // Long, wind-torn pennants above the crow's nest.
   const end=(i,j)=>[tip(H)[0]+i*.72,H+sin(i*.751)*.43-j*(1.63-i*.098),tip(H)[2]+sin(i*.55)*.81]
   for(let i=0;i<16;i++)face(i%5?paint:brass,end(i,0),end(i,1),end(i+1,1),end(i+1,0))
 }
 // Wood bulkheads follow the carved plan. Each span can cut away
 // independently when the third-person camera is on its far side.
 const ramp=(x,z,l)=>M.stairs.some(a=>{
   const u=(x+.5-a.x)*a.dx+(z+.5-a.z)*a.dz
   const v=(x+.5-a.x)*a.dz-(z+.5-a.z)*a.dx
   return (l===a.layer||l===a.layer+1)&&u>-.6&&u<a.len+.6&&abs(v)<a.w*.5+.11
 })
 const open=(x,z,l)=>occupancy.has(l+','+x+','+z)||ramp(x,z,l)
 const batteryRow=[-49,-48,-47,-46].find(z=>!open(0,z,1)&&open(6,z,1))??-49
 for(const [layer,rows] of [[0,[12,2,-9,-25,-44,-58]],[1,[9,-5,-30,batteryRow]],[2,[-30,-55]]]){
   const y=6*layer,height=layer===2?3.63:5.94
   for(const z of rows){
     const q=z+.5,limit=layer===1&&z===batteryRow&&z< -46?10:width(z)
     let x=-limit
     while(x<limit){
       const left=x,free=open(x,z,layer)
       while(x<limit&&open(x,z,layer)===free)x++
       const w=x-left,c=(x+left)*.5
       if(free){
         let shaft=false
         for(let i=left;i<x;i++)if(ramp(i,z,layer))shaft=true
         if(shaft||w<3||w>8||w===limit*2)continue
         group('lintel'+layer+'/'+z,layer)
         box(c,y+4.6,q,w+.7,.32,.67,cedar)
         box(c,y+4.74,q,w+.64,.078,.77,brass)
         if(layer<2)box(c,y+4.95,q,w,1.03,.44,oak)
         for(let side of sides){
           spar([c+side*w*.5,y+3.68,q],[c+side*(w*.5-.93),y+4.63,q],.14,brass,.14,4)
         }
       }else{
         group('wall'+layer+'/'+z+'/'+left,layer)
         b.cut=true
         box(c,y-.06,q,w,height+.06,.58,cedar)
         for(let j=0;j<height-.27;j+=.55){
           for(let v of sides){
             const h=q+.303*v
             face(j>2.72&&j<3.35?paint:oak,[left,y+j,h],[x,y+j,h],[x,y+j+.518,h],[left,y+j+.518,h])
           }
         }
         const n=Math.ceil(w/2.7)
         for(let j=0;j<=n;j++){
           const u=left+.17+(w-.34)*j/n
           box(u,y,q,.25,height,.91,pitch)
           box(u,y+height-.56,q,.28,.17,.97,brass)
           if(j<n)for(let sign of sides){
             const z1=q+sign*.343,xx=left+.17+(w-.34)*(j+1)/n
             spar([u,y+1,z1],[xx,y+height-.38,z1],.112,cedar,.112,4)
           }
         }
         box(c,y+height-.17,q,w,.195,.94,brass)
       }
     }
   }
 }
 // Ballast and the keel: solid planking behind the rail, iron lashings,
 // leaning crates, and hoops of salvaged casks.
 for(const [i,[x,z,w,d]] of [[-4,-21,9,8],[-5,-34,7,6],[-11,-55,7,6]].entries()){
   group('ballast'+i,0);b.cut=true
   const X=x+w*.5,Z=z+d*.5
   box(X,-.23,Z,w,.24,d,oak)
   box(X,0,Z,w-1.93,1.26,d-1.62,cedar)
   for(let j=0;j<3;j++)box(X,.29+j*.41,Z,w-1.88,.087,d-1.53,pitch)
   for(let j=-1;j<=1;j++){
     const u=X+j*1.51
     box(u,1.26,Z,.19,.06,d-1.56,brass)
     crate(u,1.31,Z+.89)
     if(i===j+1)crate(u,2.52,Z+.89)
     cask(u,1.32,Z-.78)
   }
   for(let sign of sides)for(let j=-1;j<=1;j++)cask(X+sign*(w*.5-.5),0,Z+j*1.14)
 }
 // Reinforce the open sides of the main gun saloon.
 for(const s of sides){
   group('saloon'+s,1,s)
   box(s*13,5.76,-17,2,.27,24,oak)
   for(const z of [-25.5,-20.5,-15.5,-10.5]){
     box(s*13,6,z,1.77,.85,1.62,cedar)
     box(s*13,6.85,z,1.94,.38,1.22,paint)
     spar([s*12.23,7.41,z],[s*15.52,7.88,z],.415,hook,.294,10,true)
     spar([s*12.12,7.41,z],[s*12.41,7.41,z],.15,brass,.44,9)
     for(const q of sides)box(s*13.21,7.12,z+q*.49,1.21,.19,.14,brass)
   }
   // Ribs and broken gunwale timbers frame the upper arena.
   group('ribs'+s,2,s)
   box(s*13,11.66,-43,2,.34,24,cedar)
   for(let i=0;i<7;i++){
     const z=-54.1+i*3.71,h=1.64+rand()*3.17
     spar([s*12.8,12,z],[s*14.02,12+h,z+.23],.38,cedar,.21,6)
     spar([s*14.02,12+h,z+.23],[s*14.23,12+h+.84,z+.15],.22,frost,0,5)
     if(i!==6){
       spar([s*12.9,12.48,z],[s*12.9,12.48,z+3.72],.21,oak,.21,5)
       ropeWay([s*13.01,13.44,z],[s*13.01,13.44,z+3.71],.47,.048,rope)
     }
   }
 }
 // A shattered yard and its sail collapsed beside an open hatch.
 group('fallen',2);b.cut=true
 box(-8,11.74,-19,8,.28,6,cedar)
 spar([-11.39,12.92,-21.34],[-4.83,14.37,-16.52],.44,oak,.264,9,true)
 for(let j=0;j<11;j++){
   const corner=(k,u)=>{
     const f=k/11
     return [-11.31+6.43*f,12.91+1.41*f-u*(.75+f)+sin(k*2.2)*.15,(-21.31+4.7*f)*(1-u)-21.47*u]
   }
   face(j%3?0x63868e:paint,corner(j,0),corner(j+1,0),corner(j+1,1),corner(j,1))
 }
 for(let i=0;i<3;i++)crate(-10.86+i*1.63,12,-17.15)
 // A ship's wheel faces the stern, backed against the after mast.
 group('helm',2,0,8)
 const helm=(a,r,d=9.32)=>[sin(a)*r,13.46+cos(a)*r,d]
 box(0,12,9.21,.33,1.57,.39,cedar)
 for(let j=0;j<16;j++){
   const a=j*tau/16
   spar(helm(a,.95),helm(a+tau/16,.95),.081,j%2?oak:brass,.081,6)
   if(j%2===0){
     spar(helm(a,0),helm(a,1.21),.068,oak,.051,6)
     spar(helm(a,1.18),helm(a,1.33),.072,brass,.048,6,true)
   }
 }
 spar(helm(0,0,9.16),helm(0,0,9.54),.224,brass,.18,9,true)
 // East-west iron axis and split compass rose on the battery.
 function rose(layer,z,r){
   const y=layer*6+.018
   const pt=(i,t)=>[r*t*cos(tau*i/64),y,z+r*t*sin(tau*i/64)]
   group('rose'+z,layer)
   const full=p=>occupancy.has(layer+','+Math.floor(p[0])+','+Math.floor(p[2]))
   for(let i=0;i<64;i++){
     const a=pt(i,1),d=pt(i+1,1)
     if(full(a)&&full(d)){
       face(i%4?brass:paint,a,d,pt(i+1,.977),pt(i,.977))
       if(i%2===0){
         const end=pt(i+.5,i%8?.91:.82)
         if(full(end))face(brass,pt(i,.975),pt(i+1,.975),end)
       }
     }
     if(i%4===0){
       const q=pt(i,i%8?.55:.82),u=pt(i+2,.29),v=pt(i-2,.29),o=pt(i,0)
       if([q,u,v,o,pt(i,.42)].every(full)){
         face(i%8?ink:brass,o,q,u);face(i%8?paint:oak,o,v,q)
       }
     }
   }
 }
 rose(1,-17,7);rose(2,-46,5.7)
 // Stern gallery and the long ice-covered bowsprit.
 group('poop',2)
 for(const q of sides){
   box(q*8.4,12,24.42,.45,6.84,.47,cedar)
   post(q*8.4,18.84,24.42,.42,.86,brass,0)
   for(let j=0;j<5;j++)box(q*8.4,13+j,24.42,.58,.16,.61,brass)
   ropeWay([q*8.4,18.5,24.42],[0,30,10.5],1.5)
   for(let i=0;i<4;i++){
     const x=q*(.8+i*1.96)
     box(x,12.1,24.48,.23,4.64,.23,oak)
     spar([x,16.6,24.48],[x+.8*q,15.64,24.48],.138,brass,.136,5)
   }
   lamp(q*8.42,17,24.09)
 }
 box(0,16.51,24.41,19.4,.39,1.47,oak)
 box(0,16.91,24.41,19.43,.15,1.47,frost)
 box(0,12.47,24.47,19.1,.75,.72,cedar)
 spar([0,12,-76.59],[0,17.25,-92],.55,oak,.225,9,true)
 for(const q of sides){
   spar([0,12.2,-76.58],[q*2.14,17.27,-78],.46,brass,.061,7)
   for(let j=0;j<5;j++)spar([q*1.08,14,-76.9],[q*(1.46+j*.91),17-j*.52,-77-j*.23],.327,hook,0)
   ropeWay([0,17.25,-92],[q*14.83,12,-57],2.24,.068)
   ropeWay([q*14.77,12.34,-52],[q*5.36,26.7,-36.24],1.36)
 }
 // Glacial spires and fragments of other wrecks in a broken field of ice.
 group('ice',4)
 for(let i=0;i<98;i++){
   const a=i*2.4,X=cos(a)*(29+rand()*61),Z=-26+sin(a)*(63+rand()*47)
   if(abs(X)<22&&Z<31&&Z>-83)continue
   const r=2.6+rand()*6,h=2+rand()**2*26
   spar([X,2,Z],[X+r*.62,6+h,Z+r*.47],r,rand()<.57?0x477797:0x6c9fae,r*.27,6)
   spar([X+r*.62,6+h,Z+r*.47],[X+r*.81,6+h+h*.31,Z+r*.61],r*.29,frost,0,6)
   if(i%4)continue
   spar([X,6,Z],[X-9,20,Z-3],.42,cedar,.24,5)
   spar([X-12,14,Z-2],[X+1,18.9,Z-2],.23,oak,.16)
   face(ink,[X-12,14,Z-2],[X+1,18.9,Z-2],[X+5,10,Z],[X-5,6,Z])
 }
 // The moving water is an apron outside the hull, never a plane through it.
 // Shared wave field ensures junctions are watertight; one indexed draw.
 const verts=[],cols=[],indices=[]
 function apron(x0,z0,x1,z1,w,h){
   for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
     const x=x0+(x1-x0)*i/w,z=z0+(z1-z0)*j/h,k=verts.length/3
     verts.push(x,6.6,z);cols.push(0,0,0)
     if(i&&j)indices.push(k-w-2,k-1,k,k-w-2,k,k-w-1)
   }
 }
 for(const s of sides){
   apron(14.4*s,-90,112*s,42,25,66)
   for(let z=-76;z<24;z++){
     const r=width(z)+.39
     if(r<14)apron(s*r,z,s*14.4,z+1,Math.ceil((14.4-r)/3),1)
   }
 }
 apron(-14.4,-90,14.4,-76.3,12,7)
 apron(-14.4,24.31,14.4,42,12,9)
 apron(-112,-148,112,-90,56,12)
 apron(-112,42,112,96,56,12)
 const sea=new T.BufferGeometry()
 const pos=new T.Float32BufferAttribute(verts,3).setUsage(T.DynamicDrawUsage)
 const col=new T.Float32BufferAttribute(cols,3).setUsage(T.DynamicDrawUsage)
 sea.setAttribute('position',pos);sea.setAttribute('color',col);sea.setIndex(indices)
 const waves=new T.Mesh(sea,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 waves.frustumCulled=false;scene.add(waves)
 function surge(t){
   for(let i=0;i<pos.count;i++){
     const x=pos.getX(i),z=pos.getZ(i)
     const u=sin(x*.44+z*1.04+t*1.85),v=cos(x*.22-z*.27+t*1.35)
     const a=.46*u+.53*v+.19*sin(x*.97+z*.38+t*1.29)
     pos.setY(i,6.55+a)
     const shore=Math.min(Math.abs(x-14.4),Math.abs(x+14.4))<.15&&z>-76&&z<24
     const f=Math.max(0,(shore?.42:0)+(a-.75)*1.68),lift=.42+a*.26
     col.setXYZ(i,.02*lift+.43*f,.167*lift+.72*f,.263*lift+.77*f)
   }
   pos.needsUpdate=col.needsUpdate=true
 }
 surge(0);sea.computeVertexNormals()
 const solid=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const batches=[]
 for(const {v,c,layer,side,mast,cut} of parts.values()){
   if(!v.length)continue
   const geom=new T.BufferGeometry()
   geom.setAttribute('position',new T.Float32BufferAttribute(v,3))
   geom.setAttribute('color',new T.Float32BufferAttribute(c,3))
   geom.computeVertexNormals();geom.computeBoundingBox()
   const mesh=new T.Mesh(geom,solid)
   mesh.receiveShadow=layer<4
   mesh.castShadow=layer===3||mast!==null
   scene.add(mesh);batches.push({mesh,layer,side,mast,cut,box:geom.boundingBox})
 }
 const eye=new T.Vector3(),shoulder=new T.Vector3(),probe=new T.Line3(),ray=new T.Ray(),contact=new T.Vector3()
 let last=-1
 function update(t,p,cam){
   const y=p.y??p.layer*6
   eye.set(p.x,y,p.z)
   waves.visible=y>2
   if(waves.visible&&(t-last>.046||t<last)){surge(t);last=t}
   if(cam){
     shoulder.set(p.x,y+1.22,p.z);probe.set(shoulder,cam.position)
     ray.origin.copy(shoulder);probe.delta(ray.direction).normalize()
   }
   // Beyond a landing the deep hold is concealed by the closed deck above.
   const below=y<5.45||Math.hypot(p.x+7,p.z+44)<10
   for(const {mesh,layer,side,mast,cut,box} of batches){
     let visible=layer===4?y>2:layer===3?y>5:box.distanceToPoint(eye)<49&&Math.abs(y-(layer*6+2.9))<7
     if(!below&&layer===0)visible=false
     if(visible&&cam&&cut&&ray.intersectBox(box,contact)&&contact.distanceToSquared(shoulder)<probe.distanceSq())visible=false
     if(visible&&cam&&mast!==null){
       const x=cam.position.x-p.x,z=cam.position.z-p.z
       const u=Math.max(0,Math.min(1,((mast-p.z)*z-p.x*x)/(x*x+z*z+.00001)))
       visible=Math.hypot(p.x+u*x,p.z+u*z-mast)>1.16
     }
     if(visible&&cam&&box.distanceToPoint(eye)<6){
       if(side&&side*cam.position.x>width(Math.floor(cam.position.z)))visible=false
       if(!side&&(cam.position.z>24&&box.min.z>23||cam.position.z< -76&&box.max.z< -75))visible=false
     }
     mesh.visible=visible
   }
 }
 update.lamps=lamps
 return update
}
