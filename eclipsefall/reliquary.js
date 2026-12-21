import * as T from './three.js'
import {ground} from './grade.js'

export function reliquaries(scene,zone,M){
 const {sin,cos,PI}=Math, tau=PI*2
 const glaze=new T.Color([0x59483e,0x66829a,0x853124,0x634d76,0x633c33,0x494257][zone])
 const enamel=new T.Color([0x238492,0x97ebff,0xf0572e,0xb796ff,0xff762e,0xe4bb75][zone])
 const bronze=new T.Color(0x93623a), gold=new T.Color(0xfed178), light=gold.clone().multiplyScalar(2.5)
 // Turn a fluted urn with inlaid eight-point suns, rolled lip and stepped foot.
 function turn(rich){
   const pos=[],rgb=[],n=16,band=rich?gold:bronze, star=rich?light:gold
   function face(c,a,b,d,e){
     for(const v of e?[a,b,d,a,d,e]:[a,b,d]){
       pos.push(...v);rgb.push(c.r,c.g,c.b)
     }
   }
   function pt(i,h,r,u=0){
     const a=tau*i/n
     return [sin(a)*r+cos(a)*u,h,cos(a)*r-sin(a)*u]
   }
   const body=rich?glaze.clone().lerp(bronze,.31):glaze
   const profile=[[-.056,.175],[.073,.193,body],[.089,.19,band],[.12,.153,bronze],[.36,.278,body],
    [.39,.283,band],[.414,.274,enamel],[.639,.274,body],[.66,.28,band],[.704,.264,bronze],
    [.804,.142,body],[.855,.133,enamel],[.873,.174,band],[.9,.171,bronze],[.939,.069,body],[.96,.051,band],[1,0,star]]
   for(let i=0;i<n;i++){
     for(let j=1;j<profile.length;j++){
       const [h,r]=profile[j-1],[y,R,c]=profile[j]
       const a=pt(i,h,r),b=pt(i+1,h,r),d=pt(i,y,R)
       if(R)face(c,a,b,pt(i+1,y,R),d)
       else face(c,a,b,d)
     }
     if(i%4===0){
       const ray=k=>pt(i,.528+cos(k*PI/8)*(k%2?.028:k%4?.067:.108),.276,sin(k*PI/8)*(k%2?.028:k%4?.067:.108))
       for(let k=0;k<16;k++)face(k%2?star:band,pt(i,.528,.302),ray(k+1),ray(k))
     }else if(i%2===0){
       face(enamel,pt(i,.45,.276),pt(i,.524,.276,.034),pt(i,.602,.276),pt(i,.524,.276,-.034))
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   g.computeVertexNormals()
   return g
 }
 const pottery=[turn(false),turn(true)]
 const urns=M.urns.map((u,i)=>{
   const h=u.rich?.985:.6+.22*(.5+.5*sin(i*29)),k=u.rich?1:.78+.12*cos(i*3)
   const g=pottery[+!!u.rich].clone().scale(k,h,k).rotateY(i*2.83).translate(u.x,ground(u.x),u.z)
   return {u,h,g,visible:false,broken:u.broken}
 })
 // One draw for all nearby urns. Repack only on entry, exit or breakage.
 function batch(size,material){
   const g=new T.BufferGeometry()
   for(const key of ['position','color','normal'])
     g.setAttribute(key,new T.BufferAttribute(new Float32Array(size*3),3).setUsage(T.DynamicDrawUsage))
   const mesh=new T.Mesh(g,material)
   mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh)
   // A small offset keeps the fallback rasterizer from caching static bounds.
   mesh.position.y=.001
   return function draw(items){
     let count=0
     for(const src of items){
       for(const key in g.attributes)g.attributes[key].array.set(src.attributes[key].array,count*3)
       count+=src.attributes.position.count
     }
     mesh.visible=count>0
     if(!count)return
     for(const a of Object.values(g.attributes)){
       a.array.fill(0,count*3);a.needsUpdate=true
     }
     g.setDrawRange(0,count)
   }
 }
 const vessels=batch(urns.length*pottery[0].attributes.position.count,new T.MeshStandardMaterial({vertexColors:true,roughness:.43,metalness:.28}))
 const capacity=192
 const fragments=batch(capacity*3,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 const bits=[]
 function burst({u,h},t){
   for(let i=0;i<38;i++){
     const spark=i>=18,a=Math.random()*tau,speed=.45+Math.random()*2.6
     const size=spark?.009+.016*Math.random():.044+.082*Math.random()
     const col=spark?(u.rich?light:enamel):(i%4?glaze:u.rich?gold:bronze)
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(9,3))
     g.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0],3))
     g.setAttribute('color',new T.Float32BufferAttribute(9,3))
     bits.push({g,col,size,spark,t,x:u.x,y:ground(u.x)+h*(.27+Math.random()*.52),z:u.z,
       vx:sin(a)*speed,vy:.55+Math.random()*3.35,vz:cos(a)*speed,a,life:(spark?.44:1.18)+Math.random()*.35})
   }
   if(bits.length>capacity)bits.splice(0,bits.length-capacity)
 }
 let last=0
 return function update(t,x,z){
   let dirty=false
   for(const pot of urns){
     const u=pot.u,near=(x-u.x)**2+(z-u.z)**2<676
     if(near&&u.broken&&!pot.broken)burst(pot,t)
     pot.broken=u.broken
     const show=near&&!u.broken
     if(show!==pot.visible){pot.visible=show;dirty=true}
   }
   if(dirty)vessels(urns.filter(p=>p.visible).map(p=>p.g))
   const dt=T.MathUtils.clamp(t-last,0,.06);last=t
   if(!bits.length)return
   for(let i=bits.length-1;i>=0;i--){
     const p=bits[i],age=t-p.t,f=1-age/p.life
     if(f<=0||age<0){bits.splice(i,1);continue}
     p.vy-=dt*(p.spark?4:13)
     p.x+=dt*p.vx;p.z+=dt*p.vz;p.y+=dt*p.vy
     const floor=ground(p.x)+.022
     if(p.y<floor){p.y=floor;p.vy=Math.abs(p.vy)*.36;p.vx*=.64;p.vz*=.64}
     const {position,color}=p.g.attributes
     const r=p.size*Math.min(1,f*4),a=p.a+age*9,b=p.a+age*14
     const e=p.spark?5*f*f:.76
     for(let j=0;j<3;j++){
       const l=j*tau/3,u=cos(l)*r,v=sin(l)*r*(p.spark?1.85:.68)
       position.setXYZ(j,p.x+cos(a)*u+sin(a)*sin(b)*v,p.y+cos(b)*v,p.z+sin(a)*u-cos(a)*sin(b)*v)
       color.setXYZ(j,p.col.r*e,p.col.g*e,p.col.b*e)
     }
   }
   fragments(bits.map(p=>p.g))
 }
}
