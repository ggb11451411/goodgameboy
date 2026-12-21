import * as T from './three.js'
import {wetStone} from './crypt.js?v=depth8'

// Tiles are generated once, at surface creation. The plank seams and rivets
// are baked into the same height field used for the wet specular highlights.
function paving(zone,stone,norm,random){
 if(!zone||typeof document==='undefined'||!stone?.image)return [stone,norm]
 const canvas=document.createElement('canvas'),D=768
 canvas.width=canvas.height=D
 const c=canvas.getContext('2d')
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const stroke=(x,y,X,Y,color,w=1)=>{
   c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 }
 const oval=(x,y,r,h,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);c.fill()}
 function nail(x,y){
   oval(x,y,3.8,3.8,'#1b1412')
   oval(x,y-.7,2.9,2.9,'#80674f')
   stroke(x-1.6,y-1.9,x+1.8,y-1.9,'#dcbd86')
 }
 if(zone===1){
   // Quarter sawn boards: staggered scarf joints, paired spikes, pitch caulk.
   rect(0,0,D,D,'#271c19')
   for(let x=0;x<D;x+=48){
     const seam=Math.floor(random()*340)
     for(let y=seam-384;y<D;y+=384){
       const v=83+random()*44
       rect(x+1,y+1,46,382,'rgb('+v+','+v*.723+','+v*.535+')')
       rect(x+2,y+1,2,382,'#ffe5ab40')
       rect(x+43,y+1,3,382,'#1a100d55')
       rect(x+2,y+1,43,2,'#ffdfa644')
       const a=x+13+random()*23,b=y+66+random()*248
       for(let i=0;i<47;i++){
         const u=x+4+random()*38
         c.beginPath()
         const k=1+2*random(),phase=random()*6.28
         for(let j=0;j<=400;j+=8){
            const bend=1.75*Math.sin(j*.028+phase)+Math.sin(j*.073+phase)*.48+Math.sign(u-a)*Math.max(0,1-Math.abs(y+j-b)/45)*k
            c.lineTo(u+bend,y+Math.min(381,j)+1)
         }
         c.lineWidth=.25+random()*1.42;c.strokeStyle=i%3?'#12090a1a':'#ffcd841a';c.stroke()
       }
       oval(a,b,4.4,14,'#31140f44');oval(a,b,2.7,9,'#f7ce7236');oval(a,b,1.64,7,'#1b101083')
       for(let j of [10,374])for(let i of [10,38])nail(x+i,y+j)
     }
   }
 }else if(zone===4){
   // Riveted cast iron sheets. Vent grilles open onto the furnace light.
   rect(0,0,D,D,'#181619')
   for(let y=0;y<D;y+=192)for(let x=0;x<D;x+=192){
     rect(x+2,y+2,188,188,'#a0998c')
     rect(x+4,y+4,186,186,'#272527')
     rect(x+4,y+4,183,183,['#595453','#595958','#625b54','#535254'][random()*4|0])
     for(let j of [13,179])for(let i of [13,96,179]){nail(x+i,y+j);nail(x+j,y+i)}
     if((x+y*2)%768===0){
       rect(x+29,y+29,134,134,'#a57b53')
       rect(x+30,y+30,132,132,'#352823')
       for(let i=38;i<=146;i+=12){
         rect(x+37,y+i,118,9,'#87715c');rect(x+37,y+i,118,7,'#241f1e')
         rect(x+37,y+i+3,118,2,'#cc4c22')
       }
       rect(x+91,y+32,9,128,'#504b49')
     }else for(let i=33;i<164;i+=16)for(let j=32;j<165;j+=16){
        const s=(i+j)%32===1?1:-1
        stroke(x+i-3,y+j-4*s,x+i+3,y+j+4*s,'#343137',3)
        stroke(x+i-4,y+j-4*s,x+i+2,y+j+4*s,'#928573',1.2)
     }
   }
 }else{
   c.drawImage(stone.image,0,0,D,D)
   if(zone===2){
     rect(0,0,D,D,'#70461a22')
     for(let j=0;j<69;j++){
       const x=random()*D,y=random()*D,a=random()*Math.PI*2,d=3+random()*6
       c.save();c.translate(x,y);c.rotate(a)
       oval(1,1,d*.39,d,'#29150b8e')
       oval(0,0,d*.39,d,['#a03114','#912519','#69331a','#d0953c'][random()*4|0])
       stroke(0,-d,0,d*1.34,'#efa75883',.79);c.restore()
     }
   }else if(zone===3){
     rect(0,0,D,D,'#32295840')
     for(let j=0;j<14;j++){
       let x=random()*D,y=random()*D
       for(let i=0;i<14;i++){
         const X=x+random()*48-20,Y=y+random()*22
         stroke(x,y,X,Y,'#211a3099',4);stroke(x+1,y,X+1,Y,'#ad95c983',1.1);x=X;y=Y
       }
     }
   }else{
     rect(0,0,D,D,'#fff0de37')
     for(let j=0;j<=D;j+=384)for(let i of [-5,0,5]){
       stroke(0,j+i,D,j+i,i?'#695848':'#f9db8b',i?2:3)
       stroke(j+i,0,j+i,D,i?'#695848':'#f9db8b',i?2:3)
     }
     for(let x=192;x<D;x+=384)for(let y=192;y<D;y+=384){
       for(let r of [18,64,69]){c.strokeStyle='#d7ac65';c.lineWidth=2;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke()}
       for(let i=0;i<16;i++){
         const angle=i*Math.PI/8,u=Math.sin(angle),v=Math.cos(angle)
         stroke(x+24*u,y+24*v,x+(i%2?41:58)*u,y+(i%2?41:58)*v,'#f2d896',2)
       }
     }
   }
 }
 if(zone===1||zone===4){
   const image=c.getImageData(0,0,D,D),data=image.data
   for(let i=0;i<data.length;i+=4){
     const grain=(random()-.5)*19-(random()<.009?48:0)
     for(let j=0;j<3;j++)data[i+j]+=grain
   }
   c.putImageData(image,0,0)
 }
 const tex=new T.CanvasTexture(canvas)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace
 return [tex,wetStone(tex)]
}

// Cell footprints, wall endpoints and stair apertures are supplied by the
// same plan as collision. No hidden inset around each individual floor tile.
export function terrain(scene,M,zone,tex,norm){
 let seed=2477651+zone*36573
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const [map,normalMap]=paving(zone,tex,norm,random)
 const palette=[
   [0x615d59,0x373431,0x8a8073,0xb09861],
   [0x764633,0x362422,0xb47a48,0xcf9d59],
   [0x8d271a,0x33241d,0xc2401c,0xebad63],
   [0x49405d,0x241f35,0x7a6e91,0xbda5f3],
   [0x594f49,0x2b292c,0x94663e,0xe98336],
   [0xb6ab9a,0x61504d,0xe3d0aa,0xf7bd56]
 ][zone].map(k=>new T.Color(k))
 const [body,dark,cap,gold]=palette
 const tint=(col,f)=>col.clone().multiplyScalar(f)
 const floor={p:[],rgb:[],uv:[]},batches=new Map(),chunks=[],rails=[]
 function batch(x,z){
   const key=Math.floor(x/20)+','+Math.floor(z/20)
   if(!batches.has(key))batches.set(key,{p:[],rgb:[]})
   return batches.get(key)
 }
 function face(out,col,A,B,C,D){
   const seq=D?[A,B,C,A,C,D]:[A,B,C]
   for(const a of seq){
     out.p.push(...a);out.rgb.push(col.r,col.g,col.b)
     if(out.uv)out.uv.push(a[0]/6,a[2]/6)
   }
 }
 function mesh(data,mat){
   if(!data.p.length)return
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(data.p,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(data.rgb,3))
   if(data.uv)geo.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2))
   geo.computeVertexNormals();geo.computeBoundingBox()
   const m=new T.Mesh(geo,mat)
   scene.add(m);m.castShadow=true;m.receiveShadow=true
   return m
 }
 // Merge coplanar neighboring cells into bounded rectangles. The quad order
 // also makes floor data directly readable in the software renderer.
 const key=(x,z,layer)=>x+','+z+','+layer
 const cells=new Set(M.cells.map(c=>key(c.x,c.z,c.layer))),used=new Set()
 const avail=(x,z,l)=>cells.has(key(x,z,l))&&!used.has(key(x,z,l))
 const white=new T.Color(0xffffff)
 for(const {x,z,layer:l} of [...M.cells].sort((a,b)=>a.layer-b.layer||a.z-b.z||a.x-b.x)){
   if(!avail(x,z,l))continue
   let u=x+1,v=z+1
   while(u<x+4&&avail(u,z,l))u++
   height:while(v<z+4){
     for(let i=x;i<u;i++)if(!avail(i,v,l))break height
     v++
   }
   for(let i=x;i<u;i++)for(let j=z;j<v;j++)used.add(key(i,j,l))
   const y=l*6
   face(floor,white,[x,y,z],[x,y,v],[u,y,v],[u,y,z])
 }
 const tile=new T.MeshStandardMaterial({map:map??null,normalMap:normalMap??null,normalScale:new T.Vector2(.61,.61),roughness:[.39,.43,.62,.29,.47,.31][zone],metalness:zone===4?.47:.12,vertexColors:true,side:T.DoubleSide})
 tile.userData.walkingSurface=true
 mesh(floor,tile)
 const material=new T.MeshStandardMaterial({roughness:zone===5?.41:.72,metalness:zone===4?.53:.16,side:T.DoubleSide,vertexColors:true})
 // Reject a support whenever its footprint could cross a lower path or stair.
 const piers=[]
 function clearBelow(x,z,h){
   if(piers.some(q=>(q.x-x)**2+(q.z-z)**2<32))return false
   for(const s of M.stairs){
     const a=(x-s.x)*s.dx+(z-s.z)*s.dz,b=(z-s.z)*s.dx-(x-s.x)*s.dz
     if(a>=-1.4&&a<=s.len+1.4&&Math.abs(b)<s.w*.5+1.4)return false
   }
   for(let l=0;l<h;l++)for(let i=Math.floor(x-1);i<=x+1;i++)for(let j=Math.floor(z-1);j<=z+1;j++)
     if(cells.has(key(i,j,l)))return false
   piers.push({x,z});return true
 }
 // Local along-wall axis, vertical offset, and inward distance respectively.
 function trim(x,z,y,dx,dz,len,slope=0){
   const out=batch(x+dx*len*.5,z+dz*len*.5)
   const start=out.p.length
   function P(t,h,d){return [x+dx*t-dz*d,y+h+t*slope,z+dz*t+dx*d]}
   function beam(a,b,h,H,d,D,col,ends=true){
     const A=P(a,h,d),B=P(b,h,d),C=P(b,h,D),E=P(a,h,D),U=P(a,H,d),V=P(b,H,d),W=P(b,H,D),Z=P(a,H,D)
     face(out,col,U,Z,W,V)
     face(out,col,E,C,W,Z);face(out,col,B,A,U,V)
     if(ends){face(out,col,A,E,Z,U);face(out,col,C,B,V,W)}
     if(h>.045||slope)face(out,col,A,B,C,E)
   }
   const endCaps=(col,h,y,r=.12)=>{
     for(let i=0,n=Math.ceil(len/2.25);i<n;i++){
       const t=len*(i+.5)/n
       beam(t-r,t+r,-.14,h,-.122-r,-.122+r,col)
       beam(t-r*1.28,t+r*1.28,h,h+.064,-.122-r*1.28,-.122+r*1.28,y)
     }
   }
   // Carved sill and structural fascia just outside the navigation envelope.
   const skirt=slope?-.4:zone===1?-.44:zone===5?-.84:-.72
   beam(0,len,skirt,.15,-.27,.015,dark)
   beam(0,len,skirt,skirt+.117,-.34,.037,body,false)
   if(!slope&&zone!==1&&y===0&&zone!==5){
     face(out,tint(dark,.76),P(0,skirt,-.19),P(len,skirt,-.19),P(len,-9,-.19),P(0,-9,-.19))
   }
   if(zone===0){
     const n=Math.ceil(len/1.44)
     for(let j=0;j<n;j++){
       const a=j*len/n,b=(j+1)*len/n,H=slope?.6:.53+random()*.055
       beam(a+.009,b-.01,.124,H,-.37,.042,tint(body,.72+.6*random()))
       beam(a-.001,b-.014,H,H+.092,-.439,.09,tint(cap,.92+random()*.15))
       if(!slope&&j%2===0)beam(a+.093,b-.09,H+.09,H+.41,-.37,.043,body)
     }
   }else if(zone===1){
     for(let k=0;k<3;k++)beam(0,len,.154+k*.244,.383+k*.244,-.192,-.038,tint(body,.79+.58*random()))
     beam(0,len,.885,1.033,-.26,.018,cap)
     endCaps(dark,1.05,gold,.133)
   }else if(zone===2){
     beam(0,len,.337,.46,-.174,-.061,body)
     beam(0,len,.763,.945,-.209,-.023,cap)
     beam(0,len,.945,.99,-.22,-.012,dark)
     endCaps(body,1.096,gold,.1)
   }else if(zone===3){
     const n=Math.ceil(len/.92)
     for(let j=0;j<n;j++){
       const a=j*len/n,b=(j+1)*len/n,H=.47+.32*random()
       beam(a,b,.147,H,-.31,.058,tint(body,.66+random()*.6))
       const P0=P(a,H,.048),P1=P(b,H,.048),P2=P(b,H,-.3),P3=P(a,H,-.3),tip=P(a+(b-a)*random(),H+random()*.62+.11,-.21)
       face(out,cap,P0,P1,tip);face(out,body,P1,P2,tip);face(out,body,P2,P3,tip);face(out,j%4?body:gold,P3,P0,tip)
     }
   }else if(zone===4){
     beam(0,len,.424,.49,-.18,-.076,cap)
     beam(0,len,.954,1.045,-.187,-.057,gold)
     endCaps(body,1.062,dark,.079)
     for(let a=.13;a+.25<len;a+=.45)face(out,gold,P(a,.036,.018),P(a+.132,.036,.018),P(a+.239,.146,.018),P(a+.107,.146,.018))
   }else{
     beam(0,len,.13,.26,-.31,.036,cap)
     beam(0,len,.818,.914,-.25,.012,cap)
     beam(0,len,.913,.989,-.287,.042,gold)
     const n=Math.ceil(len/1.39)
     for(let j=0;j<n;j++){
       const t=(j+.5)*len/n
       beam(t-.143,t+.143,.258,.351,-.257,.01,cap)
       beam(t-.084,t+.084,.351,.819,-.203,-.039,body)
     }
   }
   rails.push({out,start,end:out.p.length,x,z,y,dx,dz,len,slope})
   if(!slope&&y>=6&&zone!==1&&zone!==5){
     for(let i=0,n=Math.ceil(len/6);i<n;i++){
       const t=len*(i+.5)/n,[a,,b]=P(t,0,.49)
       if(!clearBelow(a,b,y/6))continue
       const pier=(r,h1,h2,color)=>beam(t-r,t+r,h1,h2,.49-r,.49+r,color)
       if(zone===3){
         const s=.88+random()*.53
         for(let j=0;j<3;j++)pier(s*(1-j*.18),-1.7-j*.75,-.56-j*.75,j===1?body:dark)
         pier(s*.54,-y-6,-2.85,dark)
       }else{
         const r=zone===0?.64:zone===2?.24:.38
         pier(r,-y-5,-.64,zone===2?body:dark)
         pier(r*1.37,-1.35,-1.04,zone===4?gold:cap)
         pier(r*1.6,-1.04,-.69,zone===2?dark:body)
         beam(t-1.31,t+1.31,-.69,-.31,-.02,.96,dark)
       }
     }
   }
 }
 const edges=new Map()
 const edgeKey=(x,z,l,dx,dz)=>key(x,z,l)+','+dx+','+dz
 for(const {x,z,layer,dx,dz} of M.edges){
   if(!zone&&!layer&&Math.abs(x+dx*.5)<=8&&z+dz*.5>=-7.5)continue
   edges.set(edgeKey(x,z,layer,dx,dz),{x,z,layer,dx,dz})
 }
 for(const {x,z,layer,dx,dz} of edges.values()){
   if(edges.has(edgeKey(x-dx,z-dz,layer,dx,dz)))continue
   let count=0
   while(edges.has(edgeKey(x+dx*count,z+dz*count,layer,dx,dz)))count++
   for(let i=0;i<count;i+=10)trim(x+i*dx,z+i*dz,layer*6,dx,dz,Math.min(10,count-i))
 }
 // Staircases have actual risers, stringers, alternating nosing and an underside.
 // Half treads at the landings meet both stories flush. Maximum discrepancy
 // between tread and smooth collision ramp is one half riser (8.3 cm).
 for(const {x,z,layer,dx,dz,len,w} of M.stairs){
   const out=batch(x+dx*len*.5,z+dz*len*.5),r=w/2,y=layer*6,N=36
   const P=(a,b,h)=>[x+dx*a-dz*b,y+h,z+dz*a+dx*b]
   for(let i=0;i<=N;i++){
     const a=Math.max(0,(i-.5)*len/N),b=Math.min(len,(i+.5)*len/N),h=6*i/N
     const tone=tint(zone===2?new T.Color(0x9a7153):body,.9+.23*random())
     face(out,tone,P(a,-r,h),P(a,r,h),P(b,r,h),P(b,-r,h))
     if(i)face(out,dark,P(a,-r,h-6/N),P(a,r,h-6/N),P(a,r,h),P(a,-r,h))
     face(out,i%6===0?gold:cap,P(a,-r,h+.006),P(a,r,h+.006),P(a+.044,r,h+.006),P(a+.044,-r,h+.006))
     for(const side of [-1,1])face(out,dark,P(a,r*side,h),P(b,r*side,h),P(b,r*side,6*b/len-.295),P(a,r*side,6*a/len-.295))
   }
   face(out,dark,P(0,-r,-.295),P(len,-r,5.705),P(len,r,5.705),P(0,r,-.295))
   trim(x+dz*r,z-dx*r,y,dx,dz,len,6/len)
   trim(x+dx*len-dz*r,z+dz*len+dx*r,y+6,-dx,-dz,len,-6/len)
 }
 for(const data of batches.values()){
   const m=mesh(data,material)
   chunks.push(m);data.points=m.geometry.attributes.position
   data.points.setUsage(T.DynamicDrawUsage)
   data.p=data.rgb=null
 }
 const eye=new T.Vector3()
 // Moving down a flight can put its upper handrail directly between the
 // camera and the player. Cut away only that obstructing span. Restore its
 // original vertices as soon as the view clears, without extra draw calls.
 function obstructs(r,c){
   const ax=c.x-r.x,az=c.z-r.z,bx=eye.x-r.x,bz=eye.z-r.z
   if(Math.abs(ax)>r.len+1||Math.abs(az)>r.len+1)return false
   const d0=az*r.dx-ax*r.dz,d1=bz*r.dx-bx*r.dz
   if(Math.min(d0,d1)>.12||Math.max(d0,d1)<-.41)return false
   const t=Math.max(0,Math.min(1,(-.12-d0)/(d1-d0||1e-6)))
   const along=(ax+(bx-ax)*t)*r.dx+(az+(bz-az)*t)*r.dz
   if(along<-.12||along>r.len+.12)return false
   const h=c.y+(eye.y+1.37-c.y)*t-r.y-along*r.slope
   return h>-.88&&h<1.31
 }
 return (t,p,cam)=>{
   eye.set(p.x,p.y??p.layer*6,p.z)
   for(const m of chunks)m.visible=m.geometry.boundingBox.distanceToPoint(eye)<66
   for(const r of rails){
     const hide=!!cam?.position&&obstructs(r,cam.position)
     if(hide===!!r.saved)continue
     const attr=r.out.points
     if(hide){
       r.saved=attr.array.slice(r.start,r.end)
       for(let j=r.start+3;j<r.end;j++)attr.array[j]=attr.array[j-3]
     }else{
       attr.array.set(r.saved,r.start);r.saved=null
     }
     attr.needsUpdate=true
   }
 }
}
