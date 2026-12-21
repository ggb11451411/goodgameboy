import * as T from './three.js'
// Worn ashlar, packed height gradients and gloss. Sampling wraps at each mortar joint.
export function wetStone(tex){
 const N=768, src=tex.image.getContext('2d').getImageData(0,0,N,N).data
 const data=new Uint8Array(N*N*4)
 const f=(x,y)=>src[((x+N)%N+(y+N)%N*N)*4]
 const sat=x=>Math.min(255,Math.max(0,x))
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const i=(y*N+x)*4
   data[i]=sat(128+.54*(f(x-1,y)-f(x+1,y)))
   data[i+1]=sat(128+.54*(f(x,y+1)-f(x,y-1)))
   data[i+2]=248;data[i+3]=255
 }
 const n=new T.DataTexture(data,N,N,T.RGBAFormat)
 n.wrapS=n.wrapT=T.RepeatWrapping;n.generateMipmaps=true;n.magFilter=T.LinearFilter;n.minFilter=T.LinearMipMapLinearFilter;n.flipY=true;n.needsUpdate=true
 return n
}
export function crypt(scene,zone,tex,norm,M,more=[]){
 const lights=[],lamps=[],faces=[],tints=[],coords=[]
 let seed=83
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const gray=new T.Color(0xa49a93),edge=new T.Color(0xd9bc8d),iron=new T.Color(0x38323a),brass=new T.Color(0x9e6633)
 const tint=(col,i=1)=>col.clone().multiplyScalar(i)
 function panel(a,b,c,d,col){
   let uv=q=>[Math.abs(a[0]-b[0])+.001<Math.abs(a[2]-b[2])?q[2]:q[0],q[1]]
   const cross=new T.Vector3().crossVectors(new T.Vector3(...b).sub(new T.Vector3(...a)),new T.Vector3(...c).sub(new T.Vector3(...a)))
   const axis=Math.abs(cross.x)>Math.abs(cross.z)?2:0,horizontal=Math.abs(cross.y)>Math.max(Math.abs(cross.x),Math.abs(cross.z))
   for(const pt of [a,b,c,a,c,d]){
     faces.push(...pt);coords.push(pt[horizontal?0:axis]/2.7,pt[horizontal?2:1]/2.7)
     let ao=pt[1]<.1?.48:pt[1]>5?.57:1
     tints.push(col.r*ao,col.g*ao,col.b*ao)
   }
 }
 function cub(x,y,z,w,h,d,col){
   let a=x-w/2,b=x+w/2,u=z-d/2,v=z+d/2,H=y+h
   const A=[a,y,u],B=[a,y,v],C=[b,y,v],D=[b,y,u],E=[a,H,u],F=[a,H,v],G=[b,H,v],I=[b,H,u]
   panel(A,B,F,E,col);panel(B,C,G,F,col);panel(C,D,I,G,col);panel(D,A,E,I,col);panel(E,F,G,I,col);panel(A,D,C,B,col)
 }
 function wall(x1,z1,x2,z2,h=6.1){
   const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz),X=dx/len,Z=dz/len
   const place=(y,a,width,height,depth,c)=>cub(x1+a*X,y,z1+a*Z,width*Math.abs(X)+depth*Math.abs(Z),height,width*Math.abs(Z)+depth*Math.abs(X),c)
   place(0,len/2,len,h,.23,tint(iron,.5))
   const count=Math.ceil(len/1.26),w=len/count
   for(let row=0;row<11;row++){
     const height=h/11
     for(let i=0;i<count+(row%2);i++){
       let l=Math.max(0,(i-(row%2)*.5)*w),r=Math.min(len,(i+1-(row%2)*.5)*w)
       place(row*height+.009,(l+r)/2,r-l-.019,height-.018,.38+rand()*.038,tint(gray,.84+rand()*.36))
     }
   }
   for(const [y,height,d,c] of [[0,.27,.56,gray],[.27,.065,.6,edge],[4.96,.17,.54,gray],[5.13,.1,.6,edge]])place(y,len/2,len,height,d,c)
 }
 function portal(z,outer,r,top=2.52){
   for(const s of [-1,1]){
     wall(s*(r+.19),z,s*outer,z)
     for(let i=0;i<6;i++)cub(s*(r+.18),top*i/6,z,.4,top/6-.012,.87,tint(edge,.65+rand()*.25))
     for(let y of [0,top-.2])cub(s*(r+.18),y,z,.61,.21,1.04,edge)
   }
   const step=Math.PI/17
   for(let j=0;j<17;j++){
     const at=(a,R,q)=>[Math.cos(a)*R,top+Math.sin(a)*R,z+q]
     let a=j*step+.003,b=(j+1)*step-.003,o=r+(j===8?.59:.42),l=j===8?r-.21:r,d=j===8?.61:.45
     let c=tint(edge,.65+rand()*.33)
     for(const s of [-1,1]){
       let A=at(a,o,s*d),B=at(b,o,s*d)
       panel(at(a,l,s*d),at(b,l,s*d),B,A,c)
       const u=at(j*step,r+.22,s*.15),v=at((j+1)*step,r+.22,s*.15)
       panel(u,v,[v[0],6.4,v[2]],[u[0],6.4,u[2]],tint(gray,.59))
     }
     panel(at(a,l,-d),at(a,l,d),at(b,l,d),at(b,l,-d),tint(c,.61))
     panel(at(a,o,-d),at(a,o,d),at(b,o,d),at(b,o,-d),c)
     for(const q of [a,b])panel(at(q,l,-d),at(q,l,d),at(q,o,d),at(q,o,-d),tint(c,.69))
   }
 }
 function torch(x,y,z,dx,dz){
   cub(x,y-1.02,z,dx?.13:.32,1.07,dx?.32:.13,iron)
   cub(x+dx*.29,y-.67,z+dz*.29,dx?.65:.1,.1,dx?.1:.65,brass)
   x+=dx*.58;z+=dz*.58
   cub(x,y-.84,z,.096,.77,.096,iron)
   for(let i=0;i<3;i++)cub(x,y-.32+i*.08,z,.18+i*.075,.078,.18+i*.075,i===1?brass:iron)
   lamps.push(new T.Vector3(x,y,z))
 }
 function brazier(x,z,y=0){
   const base=new T.Group();base.position.set(x,y,z);scene.add(base)
   const add=(geo,y,c,lit=true)=>{
     const m=new T.Mesh(geo,lit?new T.MeshStandardMaterial({color:c,roughness:.42,metalness:.32}):new T.MeshBasicMaterial({color:c}));m.position.y=y;base.add(m);return m
   }
   for(let i=0;i<3;i++)add(new T.CylinderGeometry(.96-i*.14,1-i*.14,.14,10),.07+i*.14,[0x7e746d,0x62564b,0x91735a][i])
   add(new T.CylinderGeometry(.61,.56,.08,16),.46,0xffd065,false)
   const sword=new T.Group();base.add(sword);sword.rotation.z=-.17
   function part(w,h,y,c){
     const m=add(new T.BoxGeometry(w,h,.065),y,c);sword.add(m)
   }
   part(.12,1.42,1.1,0xc3ced9);part(.61,.07,1.81,0xc7964e);part(.059,.44,2.03,0x583727);part(.098,.11,2.28,0xe6ae52)
   let v=new T.Vector3(x,y+.94,z);v.hearth=true;v.floor=y;lamps.push(v)
 }
 if(zone===0){
   // Reliquary, barrel-vaulted passage and the outer watch.
   for(const s of [-1,1]){
     wall(5.65*s,18,5.65*s,30);wall(2.16*s,7.5,2.16*s,18)
     wall(7.55*s,-7.5,7.55*s,7.5)
     for(let z of [19,24.8,29]){
       cub(s*5.32,0,z,.58,5.85,.67,gray)
       for(let y of [.08,.51,4.74,5.12])cub(s*5.32,y,z,.82,.15,.86,edge)
     }
   }
   wall(-5.65,30,5.65,30)
   portal(18,5.66,1.82);portal(7.5,7.55,1.86);portal(-6.75,7.55,3.08,2.81)
   cub(0,6,24,11.6,.45,12.5,gray);cub(0,5.84,13,4.4,.47,11.5,gray);cub(0,6.12,.1,15.5,.4,15,gray)
   for(let z=29;z>7;z-=2.6)cub(0,5.43,z,z>18?11.1:4.22,.49,.28,tint(gray,.63))
   torch(3.7,2.58,18.23,0,1);torch(-5.44,2.94,20.9,1,0)
   torch(5.44,2.56,26.4,-1,0);torch(-1.95,2.22,14.45,1,0);torch(1.95,2.28,9.7,-1,0)
   for(let s of [-1,1]){
     torch(s*4.6,2.75,-6.54,0,1);torch(s*7.35,2.94,.2,-s,0)
     for(let i=0;i<8;i++)cub(s*(3.23+i*.19),.55,7.86,.057,3.5,.055,iron)
   }
   brazier(-2.91,22.9)
   // A relief of the broken sun and its brass rays on the burial wall.
   const halo=new T.Mesh(new T.TorusGeometry(1.11,.047,6,52,5.5),new T.MeshStandardMaterial({color:0xd2aa71,metalness:.51}))
   halo.position.set(0,2.92,29.65);scene.add(halo)
   for(let i=0;i<19;i++){let a=i*.331;cub(1.27*Math.cos(a),2.8+1.27*Math.sin(a),29.6,.06,.24,.1,brass)}
 }
 let rendered=0
 for(const q of M.gates)for(const s of [-1,1]){
   let x=q.cx+11.65*s,z=q.cz+5*s
   while(Math.abs(x-q.cx)>4&&!M.tile(x,z,q.layer))x-=s
   const v=new T.Vector3(x,q.y+2.63,z)
   const pillar=new T.Mesh(new T.CylinderGeometry(.21,.32,2.38,8),new T.MeshStandardMaterial({color:0x514539}))
   pillar.position.set(x,q.y+1.19,z);scene.add(pillar);lamps.push(v)
 }
 if(faces.length){
 const shape=new T.BufferGeometry()
 for(const [k,data,n] of [['position',faces,3],['color',tints,3],['uv',coords,2]])shape.setAttribute(k,new T.Float32BufferAttribute(data,n))
 shape.computeVertexNormals()
 const blocks=new T.Mesh(shape,new T.MeshStandardMaterial({vertexColors:true,roughness:.615,color:0xb5a39a,normalMap:norm,normalScale:new T.Vector2(.55,.55),side:T.DoubleSide}))
 scene.add(blocks)
 }
 for(let j=0;j<4;j++){let l=new T.PointLight(0xff8833,0,11,1.65);scene.add(l);lights.push(l)}
 const all=lamps
 all.push(...more)
 return (t,x,z,y)=>{
   // Boss deaths append a hearth while the scene is running.
   while(rendered<M.shrines.length){
     const o=M.shrines[rendered++]
     if(!o.hearth)brazier(o.x,o.z,o.y)
   }
   const closed=zone===0&&z>-5&&Math.abs(x)<9||zone===1&&y<10
   scene.userData.interior=closed
   const cost=o=>(x-o.x)**2+(z-o.z)**2+((y+2-o.y)*1.65)**2
   all.sort((a,b)=>cost(a)-cost(b))
   const near=scene.userData.lamps=all.filter(o=>cost(o)<16*16&&Math.abs(y+2-o.y)<3.35).slice(0,8)
   lights.forEach((l,i)=>{
     const v=near[i];if(!v){l.intensity=0;return}
     l.position.copy(v);l.position.y+=Math.sin(t*5+i)*.048
     l.intensity=(v.hearth?15.6:11.8)*(1+.065*Math.sin(14*t+i)+.045*Math.sin(23*t+i*3))
     l.color.setHex(v.hearth?0xff9330:0xff893a)
   })
 }
}
