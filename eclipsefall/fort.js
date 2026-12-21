import * as T from './three.js'

// The keep is assembled in local frames. The positive Z face of each wall
// looks into the courtyard. Each piece can cut away independently at the camera.
export function fort(scene,M){
 const {PI,sin,cos}=Math,sides=[-1,1],tau=PI*2
 const lime=0x9e8d78,stone=0x776d65,grey=0x53535a,iron=0x302c32,black=0x19181d,
       slate=0x303445,bronze=0x976339,gold=0xe5ae69,cloth=0x941f22,oak=0x61412c,
       moss=0x47543d,lichen=0x696747,ember=0xffa13b
 const material=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 const palette=new Map(),batches=[],lamps=[]
 let data=[],rgb=[],X,Z,C,S,seed=22403
 const rand=()=>(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
 const set=(x,z,a=0)=>{X=x;Z=z;C=cos(a);S=sin(a)}
 const local=(x,y,z)=>[X+x*C+z*S,y,Z-x*S+z*C]
 function face(c,A,B,D,E,k=1){
   if(!palette.has(c))palette.set(c,new T.Color(c))
   const col=palette.get(c),light=k*(.89+rand()*.22)
   for(const [x,y,z] of E?[A,B,D,A,D,E]:[A,B,D]){
     data.push(X+x*C+z*S,y,Z-x*S+z*C)
     const v=light*(y<-.8?.55:1)
     rgb.push(col.r*v,col.g*v,col.b*v)
   }
 }
 function finish(range=94,cut=true){
   if(!data.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(data,3))
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   g.computeVertexNormals();g.computeBoundingBox()
   const obj=new T.Mesh(g,material)
   obj.castShadow=range<90;obj.receiveShadow=range<90
   scene.add(obj);batches.push({obj,box:g.boundingBox,range,cut})
   data=[];rgb=[]
 }
 function rect(x,y,z,w,h,c,k){
   const a=x-w/2,b=x+w/2
   face(c,[a,y,z],[b,y,z],[b,y+h,z],[a,y+h,z],k)
 }
 function box(x,y,z,w,h,d,c,k=1,a=0){
   const vx=cos(a)*w*.5,vz=-sin(a)*w*.5,ux=sin(a)*d*.5,uz=cos(a)*d*.5
   const base=[[x-vx-ux,y,z-vz-uz],[x-vx+ux,y,z-vz+uz],[x+vx+ux,y,z+vz+uz],[x+vx-ux,y,z+vz-uz]]
   const top=base.map(([u,v,r])=>[u,v+h,r])
   for(let j=0;j<4;j++){
     let next=(j+1)%4
     face(c,base[j],base[next],top[next],top[j],k)
   }
   face(c,...top,k*1.22)
   if(y>2.5)face(c,...base,k*.57)
 }
 function shaft(x,y,z,r,h,R,c,n=10,k=1,cap=false){
   const v=(i,b)=>[x+sin(tau*(i-.5)/n)*(b?R:r),y+h*b,z+cos(tau*(i-.5)/n)*(b?R:r)]
   for(let i=0;i<n;i++){
     face(c,v(i,0),v(i+1,0),v(i+1,1),R?v(i,1):null,k)
     if(cap&&R&&i>0&&i<n-1)face(c,v(0,1),v(i,1),v(i+1,1),null,k*1.2)
   }
 }
 function brazier(x,y,z){
   shaft(x,y-.85,z,.089,.66,.093,iron,6)
   shaft(x,y-.32,z,.13,.21,.26,bronze,8)
   shaft(x,y-.11,z,.28,.11,.28,iron,8,1,true)
   shaft(x,y,z,.241,.23,0,ember,6,3)
   lamps.push(new T.Vector3(...local(x,y+.12,z)))
 }
 function seal(x,y,z,r){
   const point=(a,b)=>[x+sin(a)*r*b,y+cos(a)*r*b,z]
   for(let j=0;j<24;j++){
     const a=j*PI/12,b=a+PI/12
     if(j!==17&&j!==18)face(gold,point(a,1),point(b,1),point(b,.91),point(a,.91))
     if(j%3===0)face(gold,point(a-.094,1.14),point(a,1.58),point(a+.094,1.14))
   }
   rect(x,y-1.7*r,z,.108*r,3.67*r,gold)
   rect(x,y-.05*r,z,.86*r,.1*r,gold)
 }
 function banner(x,y,z,w,h){
   box(x,y,z,1.24*w,.114,.144,bronze)
   rect(x,y-h*.72,z,w,.72*h,cloth)
   for(const s of sides)rect(x+s*w*.445,y-h*.72,z+.025,.026*w,.72*h,gold)
   seal(x,y-h*.36,z+.035,w*.26)
   for(let j=0;j<12;j++){
     const u=x+w*(j/12-.5),v=u+w/12,a=y-h*.72
     face(j===0||j===11?bronze:cloth,[u,a,z],[v,a,z],[v,a-h*(.12+rand()*.17),z+.17],[u,a-h*(.14+rand()*.12),z+.15])
   }
 }
 function ivy(x,y,z,width,h){
   for(let j=0;j<8;j++){
     const u=x+width*(rand()-.5),l=h*(.3+.7*rand())
     for(let i=0;i<7;i++){
       const v=y-i*l/7,r=(.17+rand()*.27)*(1-i*.086),a=u+cos(i*1.63+j)*.15
       face(i%3?moss:lichen,[a-r,v,z],[a,v-r*1.52,z+.21],[a+r,v,z],[a,v+.16,z+.07])
     }
   }
 }
 function turret(r,h,spire=false,near=true){
   const n=near?12:8
   shaft(0,-24,0,r*1.18,24,r,grey,n)
   shaft(0,0,0,r,h,r,stone,n)
   for(let j=0;j<(near?4:2);j++){
     const b=h-1-j*4.28
     if(b<.2)break
     shaft(0,b-.26,0,r*1.045,.21,r*1.035,grey,n)
     shaft(0,b-.05,0,r*1.05,.1,r*1.05,lime,n)
     for(let i=0;i<n;i++){
       if(!near&&i%2)continue
       const a=tau*i/n,v=(u,y)=>[sin(a)*r*cos(PI/n)*1.018+u*cos(a),y,cos(a)*r*cos(PI/n)*1.018-u*sin(a)]
       const w=r*.059
       face(rand()<.15?ember:black,v(-w,b-2.78),v(w,b-2.78),v(w,b-1.4),v(-w,b-1.4),1.7)
       face(black,v(-w,b-1.4),v(w,b-1.4),v(0,b-1.14))
       if(near)face(lime,v(-w*1.9,b-2.97),v(w*1.9,b-2.97),v(w*1.9,b-2.78),v(-w*1.9,b-2.78))
     }
   }
   shaft(0,h,0,r,.57,r*1.18,grey,n)
   shaft(0,h+.57,0,r*1.18,.27,r*1.18,lime,n,1,true)
   for(let i=0;i<n;i++){
     const a=tau*i/n,u=sin(a),v=cos(a)
     if(!spire&&rand()<.12)continue
     box(u*r,h+.83,v*r,r*3.4/n,.87,r*.234,stone,1,a)
     if(near)box(u*r,h+1.7,v*r,r*3.7/n,.17,r*.26,lime,1,a)
   }
   if(spire){
     shaft(0,h+.81,0,r*.9,r*.81,r*.88,grey,n)
     shaft(0,h+.81+r*.8,0,r*1.12,r*.44,r*.74,slate,n)
     shaft(0,h+.81+r*1.24,0,r*.78,r*2.27,0,slate,n)
     shaft(0,h+.81+r*3.13,0,r*.124,r*.71,0,gold,6)
   }
 }
 // Inset lancets and the ironwork of the old cells. Main face lies at z=0.
 function lancet(x,y,w,h,glazed){
   const r=w/2,q=y+h-w*.7
   const tint=glazed?ember:black
   rect(x,y,.038,w,q-y,tint,glazed?1.94:1)
   face(tint,[x-r,q,.038],[x+r,q,.038],[x,y+h,.038],null,glazed?1.94:1)
   for(const s of sides){
     const u=x+s*r
     rect(u,y,.061,.106,q-y,lime)
     face(lime,[u-s*.054,q,.061],[u+s*.054,q,.061],[x,y+h+.18,.061],[x,y+h-.08,.061])
   }
   for(let i=-1;i<=1;i++)rect(x+i*w*.231,y,.078,.047,h-Math.abs(i)*.34*w,iron)
   rect(x,q-.52,.08,w,.081,bronze)
   box(x,y-.17,.065,w+.31,.22,.42,lime)
 }
 function rampart(x,z,a,y,w,h,style='guard'){
   set(x,z,a)
   const cells=style==='prison',shrine=style==='nave',ruin=style==='ruin',top=y+h
   const n=Math.max(1,Math.floor(w/4.2)),b=w/n
   box(0,-4,-.76,w,top+4,1.46,grey)
   const count=Math.ceil(w/1.53)
   for(let j=0;j<Math.floor(h/.64);j++){
     const span=w/count
     for(let i=0;i<=count;i++){
       const u=Math.max(0,(i-.5*(j%2))*span),v=Math.min(w,(i+1-.5*(j%2))*span)
       if(v-u<.06)continue
       const c=rand()<(j<2?.26:.07)?lichen:stone
       rect((u+v-w)/2,y+j*.64,.001+rand()*.014,v-u-.034,.602,c,(.72+rand()*.56)*(j<1?.66:1))
     }
   }
   for(let level of [y+.22,y+.82,top-.66,top-.32])box(0,level,-.66,w+.12,.19,1.64,level===top-.32?lime:stone)
   for(let j=0;j<n;j++){
     const X=(j+.5)*b-w/2
     const u=X-b/2+.34
     box(u,y-.2,.13,.63,h+.23,.55,stone)
     box(u,y,.37,.87,1.12,.68,grey)
     box(u,y+1.12,.37,.93,.21,.79,lime)
     box(u,top-.84,.15,.87,.47,.68,lime)
     if(cells){
       const Y=y+1.68
       rect(X+.2,Y,.028,b*.67,2.72,black)
       for(let i=-3;i<=3;i++)box(X+.2+i*b*.087,Y,.12,.066,2.7,.078,iron)
       for(let i=0;i<2;i++)box(X+.2,Y+.41+i*1.94,.141,b*.68,.09,.108,bronze)
       for(const s of sides)box(X+.2,Y+(s>0?2.72:-.195),.06,b*.79,.2,.4,stone)
     }else if(shrine){
       for(let i of sides)lancet(X+.18+i*b*.155,y+1.84,b*.23,h-3.37,rand()<.39)
     }else if(!ruin||j%3)lancet(X+.28,y+2.11,b*.195,Math.min(h-3.19,2.98),rand()<.28)
     if(j%3===1||(!j&&n===1))brazier(u,y+2.41,.44)
     if(!cells&&!shrine&&!ruin&&j%3===1)banner(X+.16,top-.63,.28,b*.59,Math.min(h-1,5.7))
     if(rand()<.58)ivy(X+.1,top-.36,.33,b*.7,h*.54)
   }
   for(let i=0;i<Math.floor(w/1.57);i++){
     if(ruin&&rand()<.49)continue
     const u=(i+.51)*1.57-w*.5, H=ruin?.24+rand():1.12
     box(u,top,-.51,.87,H,1.18,stone)
     box(u,top+H,-.51,.93,.154,1.25,lime)
     if(shrine&&i%3===0)shaft(u,top+H+.14,-.52,.45,2.58,0,slate,6)
   }
   finish(88)
 }
 function arch(x,z,a,y,r,h,gate=false){
   set(x,z,a)
   for(const s of sides){
     const X=(r+.66)*s
     box(X,y-4,0,1.18,h+4,1.26,grey)
     for(let i=0;i<6;i++)box(X,y+i*h/6,0,1.26,h/6-.043,1.47,stone)
     for(let level of [y+.06,y+.68,y+h-.44,y+h-.13])box(X,level,0,1.42,.21,1.58,lime)
     for(const k of sides){
       shaft(X,y+.88,k*.74,.18,h-.93,.177,bronze,6)
       if(k===1)brazier(X,y+3.18,k*1.01)
     }
     box(X,y+h,0,1.21,1.03*r+.89,1.23,stone)
     box(X,y+h+r+.82,0,1.33,.19,1.4,lime)
     shaft(X,y+h+r+1,0,.67,2.94,0,slate,6)
     finish(83)
   }
   const Y=y+h
   for(let i=0;i<18;i++){
     const v=(j,b,d)=>[cos(PI*j/18)*(r+b),Y+sin(PI*j/18)*(r+b),d]
     const c=i%3?stone:lime,b=i+.02,e=i+.98,D=.81+.12*rand()
     for(const s of sides){
       const d=s*D
       face(c,v(b,0,d),v(e,0,d),v(e,.7,d),v(b,.7,d))
       face(bronze,v(b,.14,d*1.01),v(e,.14,d*1.01),v(e,.24,d*1.01),v(b,.24,d*1.01))
       const u=v(b,.7,d*.68),q=v(e,.7,d*.68)
       face(stone,u,q,[q[0],Y+r+.87,q[2]],[u[0],Y+r+.87,u[2]],.93)
     }
     face(grey,v(b,0,-D),v(b,0,D),v(e,0,D),v(e,0,-D))
   }
   box(0,Y+r+.82,0,r*2+.37,.24,1.32,lime)
   if(gate){
     for(let i=-6;i<=6;i++){
       const u=i*r/7,b=Y+.37+.36*sin(i*1.67)
       box(u,b,0,.111,Y+r+.75-b,.136,iron)
       shaft(u,b-.31,0,.014,.32,.12,bronze,4)
     }
     for(let j=0;j<2;j++)box(0,Y+1+j*.67,0,r*2,.137,.2,iron)
     for(const s of sides)banner(s*(r+.63),Y+r+.48,1.06,1.76,Math.min(4.98,r+1.24))
   }
   finish(89,false)
 }
 // A blade snapped in the court well, surrounded by votive swords.
 function well(){
   set(0,-19)
   shaft(0,-3.6,0,2.23,3.82,2.24,grey,16,1,true)
   for(let j=0;j<3;j++)for(let i=0;i<16;i++){
     const a=tau*(i+j*.5)/16,r=j===2?1.85:1.83
     box(r*sin(a),.218+j*.306,r*cos(a),j===2?.77:.715,.288,j===2?.71:.53,j===2?lime:stone,1,a)
   }
   shaft(0,.21,0,1.67,.48,1.66,black,16,.74,true)
   const P=(u,y,d)=>[u-.18*y,y,d]
   for(const s of sides){
     const a=3.76+(s>0?.46:-.09)
     face(s===1?lime:grey,P(0,.64,.19),P(.49*s,.64,0),P(.49*s,a,0),P(0,4,.19))
     face(grey,P(0,.64,-.19),P(.49*s,.64,0),P(.49*s,a,0),P(0,4,-.19))
     for(let i=0;i<3;i++){
       const x=1.44*s+sin(i)*.41,z=i*.96-.91,y=1.37+rand()*.41
       box(x,.71,z,.091,y,.056,lime)
       box(x,y+.37,z,.43,.075,.098,bronze)
     }
     brazier(2.03*s,1.92,0)
   }
   rect(-.29,1.46,.222,.057,1.48,bronze)
   seal(-.41,2.25,.229,.39)
   finish(68)
 }
 function yew(){
   set(41,-45)
   box(0,-4,0,11.8,4.37,9.82,moss)
   for(const s of sides){
     box(0,.28,s*4.67,11.82,.49,.43,grey)
     box(s*5.62,.28,0,.43,.49,9.41,grey)
     for(let j=-3;j<=3;j++){
       box(j*1.67,.77,s*4.67,1.62,.21,.53,lime)
       box(s*5.62,.77,j*1.31,.53,.21,1.27,lime)
     }
   }
   for(let j=0;j<95;j++){
     const x=(rand()-.5)*10.68,z=(rand()-.5)*8.45,r=.11+rand()*.51
     shaft(x,.37,z,r,r*1.97,.035,rand()>.66?0x8c4b32:lichen,5)
   }
   for(let i=0;i<8;i++){
     const a=i*.7854
     box(3.68*sin(a),.46,3.68*cos(a),.14,1.39,.096,iron)
     box(3.68*sin(a),1.37,3.68*cos(a),.61,.11,.13,bronze)
   }
   shaft(0,.28,0,1.38,4.84,.53,oak,9)
   function branch(x,y,z,r,a,l,u,n){
     const X=x+sin(a)*l,Y=y+u,Z=z+cos(a)*l
     const p=(j,b)=>[b?X:x,(b?Y:y)+sin(j)*r*(b?.52:1),(b?Z:z)+cos(j)*r*(b?.52:1)]
     const at=(j,b)=>{
       const q=p(j,b),v=q[2]-(b?Z:z)
       return [q[0]+v*cos(a),q[1],(b?Z:z)-v*sin(a)]
     }
     for(let i=0;i<5;i++)face(oak,at(i*tau/5,0),at((i+1)*tau/5,0),at((i+1)*tau/5,1),at(i*tau/5,1))
     if(n){
       for(const s of sides)branch(X,Y,Z,r*.57,a+s*(.23+rand()),l*(.5+rand()*.27),u*.67+rand()-.35,n-1)
     }else if(rand()<.4){
       const d=1.23*rand()
       rect(X,Y-d,Z,.068,d,cloth)
       rect(X,Y-d,Z,.16,.088,gold)
     }
   }
   for(let j=0;j<10;j++)branch(0,2.21+j*.31,0,.53,j*2.4,1.8+rand(),.35+rand()*2.54,3)
   finish(88)
 }
 function rose(x,z,a,y,r){
   set(x,z,a)
   const v=(j,d,b)=>[sin(j)*d,y+cos(j)*d,b]
   for(let i=0;i<48;i++){
     const q=i*tau/48,b=q+tau/48,c=[0xa95125,0x692339,0x985923,0x591626][i%4]
     face(c,v(q,.1,.1),v(b,.1,.1),v(b,r,.1),v(q,r,.1),2.82)
     face(lime,v(q,r,.12),v(b,r,.12),v(b,r+.36,.12),v(q,r+.36,.12))
     face(bronze,v(q,r*.34,.18),v(b,r*.34,.18),v(b,r*.395,.18),v(q,r*.395,.18))
   }
   for(let i=0;i<12;i++){
     const a=i*tau/12
     const X=sin(a)*r*.67,Y=cos(a)*r*.67
     const p=(j,d)=>[X+sin(j)*d,y+Y+cos(j)*d,.24]
     for(let j=0;j<12;j++)face(gold,p(j*tau/12,r*.17),p((j+1)*tau/12,r*.17),p((j+1)*tau/12,r*.144),p(j*tau/12,r*.144))
     const b=a+tau/24
     face(gold,v(b-.019,r*.35,.19),v(b+.019,r*.35,.19),v(b+.019,r,.19),v(b-.019,r,.19))
   }
   seal(0,y,.25,r*.195)
   finish(93,false)
 }
 // Avoid projecting architecture into paths, including the full stair shaft.
 const occupied=new Set(M.cells.map(({x,z})=>x+512*z))
 for(const o of M.stairs){
   for(let j=.5;j<o.len;j++)for(let i=.5-o.w/2;i<o.w/2;i++){
     occupied.add(Math.floor(o.x+o.dx*j+i*o.dz)+512*Math.floor(o.z+o.dz*j-i*o.dx))
   }
 }
 function clear(x,z,w,d){
   for(let i=Math.floor(x-w);i<x+w;i++)for(let j=Math.floor(z-d);j<z+d;j++)
     if(occupied.has(i+512*j))return false
   return true
 }
 const H=PI*.5
 function wall(x,z,a,y,w,h,style){
   const nearX=Math.abs(sin(a))>.5
   for(let j=0;j<8;j++){
     const X=x-sin(a)*j,Z=z-cos(a)*j
     if(!clear(X,Z,nearX?1.26:w/2+.42,nearX?w/2+.42:1.26))continue
     rampart(X,Z,a,y,w,h,style)
     return
   }
 }
 function crossing(x,z,a,y,r,h,g){
   for(let j=r;j<r+7;j++){
     if(sides.some(s=>!clear(x+s*(j+.65)*cos(a),z-s*(j+.65)*sin(a),.945,.945)))continue
     arch(x,z,a,y,j,h,g);return
   }
 }
 function keep(x,z,r,h,spire=true){
   if(!clear(x,z,r*1.25,r*1.25))return
   set(x,z);turret(r,h,spire)
   if(r>3)banner(0,h+.36,r*1.012,r*.82,Math.min(h*.58,r*2.25))
   finish(109)
 }
 // The gaoler's two cages stand in the walled recesses beside the cells.
 function cage(x,z,r,h){
   set(x,z)
   shaft(0,-4,0,r+.07,4.77,r+.05,grey,9)
   for(let j=0;j<12;j++){
     const a=tau*j/12
     shaft(sin(a)*r,.61,cos(a)*r,.055,h,.041,iron,5)
   }
   for(let y of [.64,h*.46+.66,h+.39]){
     shaft(0,y,0,r+.073,.153,r+.073,bronze,12)
   }
   shaft(0,h+.49,0,r+.11,.53,.12,iron,12)
   shaft(0,h+1,0,.12,.44,0,gold,6)
   finish(52)
 }
 cage(-28.5,-13.5,1.13,2.24);cage(-33.5,-10,.82,1.72)
 // The raised walks sit on vaulted stonework rather than unsupported slabs.
 set(0,0)
 for(const [x,z,w,d] of [[6,-58,23.96,23.96],[6,-39,9.76,13.8],[-22,-30.94,13.97,1.92],[21,-60,5.68,5.69],[29,-62.58,9.79,6.84]]){
   box(x,-4,z,w,9.71,d,grey)
   box(x,4.84,z,w+.15,.38,d+.15,stone)
   box(x,.48,z,w+.11,.43,d+.11,stone)
 }
 for(let i=-16;i<=8;i+=4){
   box(i,4.94,-27,3.98,.44,5.91,grey)
   if(i===-16)box(-20,4.84,-27.51,3.98,.53,4.93,grey)
   for(const s of sides){
     box(i+s*1.53,4.44,-27,.87,.68,5.82,stone)
     box(i+s*1.68,4.07,-27,.48,.41,5.76,grey)
   }
 }
 finish(102,false)
 // Tiled prison roof, seen when looking back from the rampart.
 set(0,0)
 for(const s of sides){
   face(slate,[0,9.64,-7.17],[s*7.8,6.51,-7.17],[s*7.8,6.51,7.59],[0,9.64,7.59])
   for(let j=-7;j<8;j+=2)
     face(iron,[0,9.72,j],[s*7.8,6.59,j],[s*7.8,6.59,j+.13],[0,9.72,j+.13])
   box(7.7*s,6.1,0,.32,.52,14.83,stone)
   shaft(7.73*s,-3.6,5.72,.69,10.4,.6,stone,8)
   shaft(7.73*s,6.8,5.72,.79,2.39,0,slate,8)
 }
 for(const s of sides)face(grey,[-7.8,6.42,7.23*s],[0,9.62,7.23*s],[7.8,6.42,7.23*s])
 finish(72,false)
 // The old court and the prisoners' wing. A high walk spans the yard.
 well()
 keep(-11,-37,4.13,15.9,false);keep(18,-37,3.58,16.7)
 keep(-40,-27,3.12,13.5);keep(-41,-3,3.64,8.43,false)
 keep(36,-8,3.41,11.84,false);keep(12,-2,2.32,9.12)
 wall(-37.5,-15,H,0,19,9.7,'prison')
 wall(-24.8,-2.95,PI,0,21.32,8.5,'prison')
 wall(-17,-33,0,0,22,11.9,'prison')
 wall(-10,-.32,PI,0,4.85,7.2,'ruin')
 wall(22.9,-7.85,PI,0,17,6.38,'ruin')
 wall(33,-17.5,-H,0,15,8.25)
 wall(18,-27,0,0,9,7.54,'ruin')
 crossing(-15,-13,H,0,3.72,4.15,true)
 crossing(15,-16.5,-H,0,3.45,4.33)
 crossing(6,-38,0,6,3.32,4.52,true)
 // Barracks silhouette on the ruin edge.
 set(23,-8.32,PI)
 for(let i=-2;i<=2;i++){
   const u=i*2.52
   box(u,-1,0,1.28,1.72,.67,oak)
   for(const s of sides)box(u+s*.41,-.02,.395,.123,.73,.11,iron)
   for(let j=-2;j<=2;j++){
     const h=1.28+rand()*1.07
     shaft(u+j*.22,.66,0,.039,h,.039,oak,5)
     shaft(u+j*.22,h+.66,0,.112,.38,0,lime,5)
   }
 }
 finish(39)
 // The first battle chamber is an open, crenellated redoubt.
 keep(-10.35,-72,3.3,19.21);keep(24,-74,3.66,21.92)
 keep(-11.23,-50.3,3.11,14.82,false)
 wall(-7.88,-58.5,H,6,22.93,8.74)
 wall(6,-72,0,6,22.97,9.3)
 wall(20,-67,-H,6,5.61,6.42,'ruin')
 wall(20,-51,-H,6,7.83,5.21,'ruin')
 crossing(20,-58,-H,6,3.71,4.71,true)
 crossing(29,-41,0,0,2.81,5.16)
 // The cloister is overgrown. The nave beyond it still has its wheel window.
 yew()
 keep(43,-64,3.41,13.6,false);keep(57,-66,3.9,16.55)
 wall(45,-61,0,0,22.8,7.93,'ruin')
 wall(49,-28,PI,0,19,5.74,'ruin')
 crossing(58,-46,-H,0,3.7,5.22)
 keep(85,-63,3.64,20.59);keep(85,-29,3.61,14.32)
 wall(70,-59.85,0,0,24,12.1,'nave')
 wall(74,-20,PI,0,19,10.5,'nave')
 wall(84,-54,-H,0,8.2,15.17,'nave');wall(84,-38,-H,0,8.2,15.17,'nave')
 for(let j=0;j<3;j++)crossing(60+10*j,-46,-H,0,12.35,5.21)
 set(84,-46,-H)
 box(0,5.72,-.74,9.78,9.44,1.43,grey)
 box(0,5.63,0,9.88,.32,.81,lime)
 box(0,14.96,0,10.27,.43,.89,lime)
 face(stone,[-12.3,14.98,-.11],[0,20,-.11],[12.3,14.98,-.11])
 finish(113,false)
 rose(84,-46,-H,10.2,3.75)
 // Distant, inhabited outer ward. Densest spires frame the west and east.
 for(let i=0;i<34;i++){
   const a=i*tau/34,x=22+sin(a)*86,z=-33+cos(a)*74
   const r=3.2+rand()*3.4,h=6.2+rand()*24
   set(x,z,a+PI)
   box(0,-18,-2.13,17,18+h*.48,4,grey)
   turret(r,h,i%4!==0,false)
   if(i%3===2||i===33)finish(134,false)
 }
 set(0,0)
 for(let x=-88;x<124;x+=12)for(let z=-116;z<68;z+=12){
   face(rand()<.6?iron:moss,[x,-3.5,z],[x,-3.5,z+12],[x+12,-3.5,z+12],[x+12,-3.5,z],.52)
 }
 finish(150,false)
 // A dusting of rubble and grass in the ground-level creases.
 set(0,0)
 for(const o of M.cells){
   if(o.z>-8&&Math.abs(o.x)<8||rand()>.51)continue
   const k=o.x+o.z*512
   const sides=[[1,0],[-1,0],[0,-1],[0,1]].filter(([x,z])=>!occupied.has(k+x+z*512))
   if(!sides.length)continue
   const [dx,dz]=sides[0],x=o.x+.5+dx*.31,z=o.z+.5+dz*.31,y=o.layer*6
   if(rand()<.54)box(x,y,z,.3,.054+rand()*.19,.26,stone,.8,rand())
   else for(let j=0;j<7;j++){
     const u=x+.21*(rand()-.5),v=z+.21*(rand()-.5)
     face(j%2?moss:lichen,[u-.052,y,v],[u+.046,y,v],[u+.63*(rand()-.5),y+.16+.37*rand(),v+.53*(rand()-.5)])
   }
 }
 finish(57,false)
 const player=new T.Vector3(),eye=new T.Vector3(),ray=new T.Ray(),hit=new T.Vector3()
 function update(t,p,cam){
   player.set(p.x,(p.y??p.layer*6)+1.31,p.z)
   const distance=cam?eye.copy(cam.position).distanceTo(player):0
   if(distance>0)ray.set(eye,ray.direction.subVectors(player,eye).normalize())
   for(const {obj,box,range,cut} of batches){
     obj.visible=box.distanceToPoint(player)<range
     if(!cut||!obj.visible||!distance)continue
     if(box.containsPoint(eye)||ray.intersectBox(box,hit)&&hit.distanceTo(eye)<distance-.19)obj.visible=false
   }
 }
 update.lamps=lamps
 return update
}
