import * as T from './three.js'
import {ground} from './grade.js'

export function belfry(scene,zone,o){
 const {sin,cos,PI}=Math, tau=2*PI, sides=[-1,1]
 const stone=[0x8d796a,0x849faa,0x996549,0x74638c,0x604745,0x88808a][zone]
 const gold=0xd49f55,bronze=0x89603a,iron=0x383138,shadow=0x504343,patina=0x44615a
 const masonry=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const enamel=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.36,side:T.DoubleSide})
 const pillars=[],meshes=[],palette=new Map()
 let pos=[],rgb=[],seed=45
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function face(c,a,b,d,e){
   if(!palette.has(c))palette.set(c,new T.Color(c))
   const t=palette.get(c),k=.82+rand()*.32
   for(let p of e?[a,b,d,a,d,e]:[a,b,d]){
     pos.push(...p)
     rgb.push(t.r*k,t.g*k,t.b*k)
   }
 }
 function finish(material){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   g.computeVertexNormals()
   const m=new T.Mesh(g,material)
   m.position.set(o.x,0,o.z);meshes.push(m);scene.add(m)
   pos=[];rgb=[]
   return m
 }
 function shaft(x,y,z,r,h,R,c,n=8,cap=true){
   function p(i,b){
     const a=tau*(i+.5)/n,d=b?R:r
     return [x+d*cos(a),y+b*h,z+d*sin(a)]
   }
   for(let i=0;i<n;i++){
     face(c,p(i,0),p(i,1),R?p(i+1,1):p(i+1,0),R?p(i+1,0):null)
     if(cap&&R&&i>0&&i<n-1)face(c,p(0,1),p(i+1,1),p(i,1))
   }
 }
 function bar(a,b,r,c){
   const A=new T.Vector3(...a),B=new T.Vector3(...b),D=B.clone().sub(A).normalize()
   const u=new T.Vector3(0,Math.abs(D.y)>.99?0:1,Math.abs(D.y)>.99?1:0).cross(D).setLength(r)
   const v=D.clone().cross(u)
   const p=(q,i)=>q.clone().addScaledVector(u,[1,-1,-1,1][i%4]).addScaledVector(v,[1,1,-1,-1][i%4]).toArray()
   for(let i=0;i<4;i++)face(c,p(A,i),p(A,i+1),p(B,i+1),p(B,i))
 }
 // Narrow screens are separate from the upper arcade, so the camera
 // can pass through a column without hiding the canopy behind it.
 for(const s of sides)for(const z of [-4.94,0,4.94]){
   const x=4.86*s,y=ground(o.x+x)-.37
   shaft(x,y,z,.68,.65,.67,shadow)
   shaft(x,y+.65,z,.69,.22,.54,stone)
   shaft(x,y+.87,z,.55,.062,.55,gold)
   shaft(x,y+.93,z,.45,3.13-y,.375,shadow)
   for(let i=0;i<8;i++){
     let a=i*PI/4,u=x+.36*sin(a),v=z+.36*cos(a)
     shaft(u,y+.9,v,.126,3.16-y,.103,stone,5)
   }
   for(const a of [y+.96,2.52,3.84])shaft(x,a,z,.507,.078,.507,bronze)
   shaft(x,4,z,.46,.27,.72,stone)
   pillars.push({x,z,m:finish(masonry)})
 }
 function arch(X,Z,r,turn,high){
   const h=high?2.82:2.04
   const p=(x,y,z)=>turn?[X+z,y,Z+x]:[X+x,y,Z+z]
   for(const s of sides){
     // Pointed haunches with inset bronze archivolts and broken spandrels
     const v=(t,f,d)=>p(s*(r*(1-.71*t*t-.29*t)+f*t),4.28+h*(1.46*t-.46*t*t)+f*(1-t*.62),d)
     for(let j=0;j<11;j++){
       const a=(j+.014)/11,b=(j+.986)/11,k=j===10?.59:.41
       for(let side of sides){
         const d=side*(.274+rand()*.048)
         face(j===10?bronze:stone,v(a,0,d),v(b,0,d),v(b,k,d),v(a,k,d))
         face(gold,v(a,.081,d*1.015),v(b,.081,d*1.015),v(b,.115,d*1.015),v(a,.115,d*1.015))
       }
       for(let f of [0,k])face(f?stone:shadow,v(a,f,-.31),v(b,f,-.31),v(b,f,.31),v(a,f,.31))
     }
   }
   const ring=(x,y,r,w,c)=>{
     const q=(i,d)=>p(x+sin(i*PI/8)*d,y+cos(i*PI/8)*d,0)
     for(let i=0;i<16;i++)face(c,q(i,r),q(i+1,r),q(i+1,r-w),q(i,r-w))
   }
   const y=4.28+h-.91
   ring(0,y,.67,.085,bronze)
   for(let j=0;j<4;j++)ring(.34*sin(j*PI/2),y+.34*cos(j*PI/2),.234,.041,gold)
   bar(p(0,y+.65,0),p(0,y+1.12,0),.05,iron)
 }
 for(const s of sides){
   arch(0,s*4.94,4.86,false,true)
   for(let i of sides)arch(s*4.86,i*2.47,2.47,true,false)
   for(let z of [-4.94,0,4.94]){
     const x=s*4.86,h=z?1.52:2.63
     shaft(x,4.27,z,.743,.15,.71,bronze)
     shaft(x,4.42,z,.536,h,.418,stone)
     shaft(x,4.42+h,z,.54,.21,.51,gold)
     shaft(x,4.63+h,z,.51,h*.92,0,shadow)
     for(let j of sides){
       shaft(x+j*.467,4.42,z,.14,h*.67,.121,bronze,5)
       shaft(x+j*.467,4.42+h*.67,z,.16,.78,0,stone,5)
     }
   }
   bar([s*4.86,5.24,0],[s*2.82,6.54,0],.123,bronze)
   bar([s*4.86,6.52,0],[0,6.52,0],.223,iron)
   bar([0,6.53,0],[0,7.34,4.94*s],.114,bronze)
   bar([s*4.86,6.51,0],[0,8.64,0],.156,stone)
   for(let j=0;j<9;j++){
     const x=s*(j*.43+.73)
     bar([x,6.52,0],[x,8.64-.435*Math.abs(x),0],.037,bronze)
   }
 }
 shaft(0,8.46,0,.35,.38,.24,gold)
 shaft(0,8.84,0,.21,1.53,0,iron)
 finish(masonry)

 // The inside is hollow. Profile y is measured from the lip.
 const profile=[[.19,2.72],[.24,2.36],[.51,2.3],[.69,2.13],[.76,1.9],[.83,1.06],[.94,.6],[1.17,.28],[1.33,.12],[1.34,.04],[1.32,0],[1.18,0],[.97,.25],[.79,.61],[.62,1.53],[.47,2.04],[.02,2.14]]
 for(let i=1;i<profile.length;i++){
   const [r,y]=profile[i-1],[R,Y]=profile[i]
   shaft(0,y-3.07,0,r,Y-y,R,i>11?iron:i===4||i===9||i===11?gold:bronze,32,false)
 }
 for(let [r,h] of [[1.24,.22],[1.026,.53],[.87,1],[.812,1.68],[.808,1.8],[.72,2.12]])
   shaft(0,h-3.07,0,r,.063,r-.014,gold,32,false)
 for(let i=0;i<20;i++){
   const a=tau*i/20,p=(u,h,r)=>[r*sin(a+u),h-3.07,r*cos(a+u)]
   face(i%2?patina:gold,p(-.11,1.41,.824),p(0,1.642,.815),p(.11,1.41,.824),p(0,1.08,.84))
   bar(p(0,.49,1.01),p(0,.91,.868),.026,patina)
 }
 for(let s of sides)bar([s*.41,-.8,0],[s*.16,0,0],.077,bronze)
 shaft(0,-2.79,0,.077,2,.077,iron)
 shaft(0,-3.07,0,.068,.17,.218,gold)
 shaft(0,-2.9,0,.218,.19,.086,bronze)
 const bell=finish(metal)
 bell.position.y=6.52
 // Sample the floor slope at every vertex so the circle wraps the grade.
 function point(a,r){
   const x=sin(a)*r
   return [x,ground(o.x+x)+.027,r*cos(a)]
 }
 for(let i=0;i<96;i++){
   const a=i*tau/96,b=a+tau/96
   for(let [r,w] of [[1.03,.034],[2.99,.049],[3.33,.019]]){
     face(0xffffff,point(a,r),point(b,r),point(b,r-w),point(a,r-w))
   }
   if(i%4===0){
     face(0xe5c68b,point(a-.074,1.38),point(a,1.09),point(a+.074,1.38),point(a,i%12===0?2.93:2.07))
     face(0xffffff,point(a-.032,3.16),point(a,3.04),point(a+.032,3.16),point(a,3.29))
   }
 }
 finish(enamel)
 return (t,x,z,cam)=>{
   x-=o.x;z-=o.z
   const near=x*x+z*z<55*55
   for(const m of meshes)m.visible=near
   if(!near)return
   if(cam){
     const dx=cam.position.x-o.x-x,dz=cam.position.z-o.z-z
     for(let p of pillars){
       const u=Math.max(0,Math.min(1,((p.x-x)*dx+(p.z-z)*dz)/(dx*dx+dz*dz+.001)))
       p.m.visible=Math.hypot(x+u*dx-p.x,z+u*dz-p.z)>1.08
     }
     bell.visible=cam.position.y<3.1||Math.hypot(x+dx,z+dz)>2
   }
   bell.rotation.z=sin(t*(o.active?4.5:.92))*(o.active?.31:.023)
   enamel.color.setHex(o.lit?0xffc448:o.active?0xff3317:0xc69956).multiplyScalar(o.active?1.22+.49*sin(t*9):o.lit?1.58:.71)
   metal.emissive.setHex(o.lit?0x884002:o.active?0x9c1403:0x1b1006)
   metal.emissiveIntensity=o.active?.84+.51*sin(t*9):.73
 }
}
