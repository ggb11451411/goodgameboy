import {ground} from './grade.js'
import {crypt,wetStone} from './crypt.js?v=ramp4'
import * as T from './three.js'

// High vault, haze, sun, hewn stone, brass, pennant, ash
const pigments=[
 [0x29384d,0xf4b483,0xffb548,0x615957,0xb9894b,0x9b2518,0xffb354],
 [0x132345,0xadcddd,0x9eedff,0x536378,0x93b2c5,0x235c88,0xf1faff],
 [0x673543,0xffcc8e,0xff8949,0x775449,0xe0ad56,0xc22415,0xff5924],
 [0x0c061d,0x8963b3,0xcb77ff,0x514263,0x9476c9,0x62398f,0xf4ccff],
 [0x210e1a,0xd24b2b,0xff4513,0x4b3f41,0x945b3c,0x50161a,0xff8624],
 [0x282736,0xdad0bc,0xffebc7,0x605f6b,0xcda161,0x4c3547,0xffedcb]
]
export function realm(scene, zone, rects){
 let seed=107+zone*171
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296,
 range=(a,b)=>a+(b-a)*rnd(),TAU=2*Math.PI,
 [high,haze,sun,rock,gilt,cloth,spark]=pigments[zone].map(a=>new T.Color(a)),
 snow=zone===1, leaves=zone===2, cave=zone===3, forge=zone===4, crown=zone===5,
 sides=[-1,1], shade=(c,n)=>c.clone().multiplyScalar(n)
 scene.background=haze
 scene.fog=new T.FogExp2(haze, cave?.019:forge?.014:.0122)
 const hemi=new T.HemisphereLight([0xe5efff,0xe9f6ff,0xffeddf,0xe7deff,0xffdacb,0xeff4ff][zone],shade(haze,.28),1.35);scene.add(hemi)
 const key=new T.DirectionalLight(sun.clone().lerp(new T.Color(0xfff6e3),.66),2.72)
 key.position.set(6,6,-10)
 const rim=new T.DirectionalLight(0xbcd9ff,.86);rim.position.set(-5,3,5)
 key.castShadow=true
 Object.assign(key.shadow.camera,{left:-14,right:14,bottom:-14,top:14,near:1,far:68})
 key.shadow.camera.updateProjectionMatrix();key.shadow.mapSize.set(1024,1024)
 key.shadow.normalBias=.035;key.shadow.bias=-.00032;key.shadow.radius=2
 scene.add(key,rim,key.target)
 const noise=new T.DataTexture(Uint8Array.from({length:256*256},()=>rnd()*256),256,256,T.RedFormat)
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.minFilter=noise.magFilter=T.LinearFilter;noise.needsUpdate=true
 const sky=new T.Mesh(new T.SphereGeometry(300,40,20),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,fog:false,
  uniforms:{hi:{value:high},lo:{value:haze},sun:{value:sun},clock:{value:0},n:{value:noise},zone:{value:zone}},
  vertexShader:`
  varying vec3 w;
  void main(){w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}
  `,
  fragmentShader:`
  varying vec3 w;
  uniform vec3 hi,lo,sun;
  uniform float clock,zone;
  uniform sampler2D n;
  float N(vec2 p){return texture2D(n,p).r;}
  float layers(vec2 p){
    return .49*N(p)+.25*N(p*2.17)+.142*N(p*4.5)+.08*N(p*10.2)+.038*N(p*21.);
  }
  void main(){
   vec3 d=normalize(w);
   vec2 q=vec2(atan(d.x,-d.z),asin(d.y));
   vec2 u=q*vec2(.024,.093)+vec2(clock*.00048,0.);
   float a=layers(u),b=layers(u*2.1+a*.012);
   float h=clamp(d.y*.99+a*.24-.1,0.,1.);
   vec3 c=mix(lo,hi,1.-exp(-h*4.2));
   float cloud=smoothstep(.34,.76,a*.52+b*.48)*smoothstep(-.02,.16,d.y);
   c=mix(c,hi*.56,cloud*.94);
   float r=length(d-normalize(vec3(.13,.15,-1.)))/(zone==5.?.118:.093);
   float corona=max(0.,r-1.);
   float v=atan(d.y-.147,d.x-.128);
   float ray=layers(vec2(sin(v),cos(v))*.1+clock*.0006);
   c+=sun*(1.-cloud*.65)*(exp(-r*.96)*1.65+exp(-corona*7.)*ray*1.9+exp(-corona*60.)*4.);
   if(zone==0.||zone==5.||zone==4.){
    vec3 eclipse=hi*.032+sun*(.014+pow(min(1.,r),27.)*.24);
    c=mix(eclipse,c,smoothstep(.975,1.,r+ray*.014));
   }
   if(zone==3.) c=mix(c,hi,smoothstep(.035,.35,d.y));
   c=mix(c,lo,(1.-smoothstep(-.08,.06,d.y))*.98);
   c=mix(c,hi*.5,smoothstep(.08,.6,-d.y));
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 }))
 sky.renderOrder=100; sky.frustumCulled=false; scene.add(sky)

 // Mortar, chipped bevels, hairline fractures, fine grit. One texture per realm.
 const tile=document.createElement('canvas');tile.width=tile.height=768
 const g=tile.getContext('2d')
 g.fillStyle='#18191d';g.fillRect(0,0,768,768)
 for(let j=0;j<8;j++)for(let i=-1;i<5;i++){
  const x=i*192+(j%2)*96,y=j*96,b=range(82,125)+(snow?69:0)
  function slab(o,l){
   g.fillStyle='rgb('+l+','+(l+1)+','+(l+3)+')'
   g.beginPath();g.moveTo(x+range(4,13),y+o)
   g.lineTo(x+184,y+o);g.lineTo(x+191,y+o+range(2,9));g.lineTo(x+191,y+86)
   g.lineTo(x+range(176,187),y+94);g.lineTo(x+range(6,17),y+94)
   g.lineTo(x+1,y+85);g.lineTo(x+1,y+o+6);g.fill()
  }
  slab(0,b+45);slab(2,b)
  if(rnd()<.7){
   let u=x+rnd()*192,v=y;g.strokeStyle='#1f1c2159'
   g.beginPath();g.moveTo(u,v)
   for(let k=0;k<6;k++){u+=range(-18,18);v+=range(2,16);g.lineTo(u,v)}
   g.stroke()
  }
 }
 const img=g.getImageData(0,0,768,768),D=img.data
 for(let y=0;y<768;y++) for(let x=0;x<768;x++){
  let f=0
  for(let u=4;u<=128;u*=2){
   let a=x/u,b=y/u,i=a|0,j=b|0,k=a-i,l=b-j
   let val=(i,j)=>noise.image.data[(i%(768/u))+256*(j%(768/u))]-128
   f+=((1-k)*(1-l)*val(i,j)+k*(1-l)*val(i+1,j)+(1-k)*l*val(i,j+1)+k*l*val(i+1,j+1))*.074
  }
  let grit=range(-6,6)+(rnd()<.016?-35:0)
  for(let c=0;c<3;c++)D[(y*768+x)*4+c]+=grit+f
 }
 g.putImageData(img,0,0)
 const tex=new T.CanvasTexture(tile),norm=wetStone(tex)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace

 const build=()=>({p:[],c:[]}),stone=build(),fire=build(),floor=build(),uv=[]
 function tri(A,B,C,col,target=stone){
  target.p.push(...A,...B,...C)
  for(let i=0;i<3;i++)target.c.push(col.r,col.g,col.b)
 }
 function quad(A,B,C,D,col,target=stone){tri(A,B,C,col,target);tri(A,C,D,col,target)}
 function bake(data,mat,uv){
  if(!data.p.length)return
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(data.p,3))
  shape.setAttribute('color',new T.Float32BufferAttribute(data.c,3))
  if(uv)shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  shape.computeVertexNormals()
  const mesh=new T.Mesh(shape,new mat.type({vertexColors:true,side:T.DoubleSide,...mat.params}))
  mesh.receiveShadow=!!uv
  scene.add(mesh)
 }
 function spire(x,y,z,r,h,R,col,n=6,dx=0,dz=0,target=stone){
  function v(i,top){
   let a=TAU*(i+.5)/n,b=top?R:r
   return [x+Math.cos(a)*b+dx*top,y+h*top,z+Math.sin(a)*b+dz*top]
  }
  for(let i=0;i<n;i++){
   const a=v(i,0),b=v(i+1,0),c=v(i+1,1),d=v(i,1)
   tri(a,d,b,col,target)
   if(R>0){tri(d,c,b,col,target);tri(d,[x+dx,y+h,z+dz],c,col,target)}
  }
 }
 function box(x,y,z,w,h,d,c,target=stone){
  let a=x-w/2,b=x+w/2,u=z-d/2,v=z+d/2,H=y+h
  quad([a,H,u],[a,H,v],[b,H,v],[b,H,u],c,target)
  if(!h)return
  for(const i of [a,b])quad([i,y,u],[i,H,u],[i,H,v],[i,y,v],c,target)
  for(const i of [u,v])quad([a,y,i],[a,H,i],[b,H,i],[b,y,i],c,target)
 }
 function flag(x,y,z,w,h){
  let last
  for(let i=0;i<=8;i++){
   let a=x+i*w/8,b=y-.25*Math.sin(i*.78)-i*.08,f=z+.26*Math.sin(i*1.27),tip=b-h*range(.58,1)
   if(last)quad(last[0],last[1],[a,tip,f],[a,b,f],shade(cloth,range(.78,1.1)))
   last=[[a,b,f],[a,tip,f]]
  }
 }
 function tower(x,z,y,r,h,fine){
  const c=shade(rock,range(.48,.98)),top=y+h
  spire(x,y,z,r*1.2,h,r,c,8)
  spire(x,top-.4,z,r,.55,r*1.21,shade(c,1.66),8)
  spire(x,top,z,r*1.17,range(2.1,5)*r,0,snow?shade(haze,1.55):shade(c,.39),8)
  for(let i=0;i<4;i++){
   const u=x+r*Math.cos(i*1.57),v=z+r*Math.sin(i*1.57)
   spire(u,y,v,r*.27,h+r*.48,r*.15,shade(c,1.23),4)
   spire(u,top+r*.48,v,r*.195,r,0,gilt,4)
  }
  if(fine){
   for(let j=0;j<4;j++){
    const b=top-(j+1)*r*1.6
    spire(x,b,z,r*1.19,.32,r*1.18,gilt,8)
    for(const side of sides)for(let i=-1;i<=1;i++)
     box(x+i*r*.42,b+r*.26,z+side*r*.99,.085*r,.89*r,.012,rnd()<.45?shade(sun,2.5):shade(rock,.14),fire)
   }
  }
 }
 function arch(x,z,r,h,alongZ){
  for(const sign of sides){
   const a=x+(alongZ?0:r*sign),b=z+(alongZ?r*sign:0)
   spire(a,-26,b,1.06,h+26,.71,rock,8)
   spire(a,h-.38,b,.8,.36,1.11,gilt,8)
   spire(a,h,b,1,h*.49,0,rock,6)
   let prev
   for(let i=0;i<11;i++){
    const angle=i*.125,xi=sign*r*(Math.cos(angle)-i*.0315),yi=h+r*.89*Math.sin(angle)
    let p=(k,v)=>[x+(alongZ?v:xi*k),yi+(k-1)*r,z+(alongZ?xi*k:v)]
    let pts=[p(1,-.53),p(1,.53),p(1.16,.53),p(1.16,-.53)]
    if(prev)for(let j=0;j<4;j++){let k=(j+1)%4;quad(prev[j],prev[k],pts[k],pts[j],shade(rock,j===0?.36:i%2?1:1.24))}
    prev=pts
   }
  }
 }
 function tree(x,z,h){
  spire(x,-.5,z,.37,h,.08,shade(rock,.32),5)
  for(let i=0;i<6;i++){
   let y=h*(i+1)/8,r=h*(.35-.045*i)
   if(snow){
    spire(x,y,z,r,h*.36,0,new T.Color(0x1a313c),6)
    spire(x,y+.27,z,r*.94,h*.35,0,shade(haze,1.36),6)
   }else{
    const a=range(-3,3),b=range(-2.2,2.2)
    spire(x,y,z,.15,2,.08,shade(rock,.36),5,a,b)
    for(let k=0;k<6;k++){
     const c=new T.Color([0xb62715,0xff8524,0xe33218,0x8f131a][k%4])
     spire(x+a+range(-1,1),y+range(1.5,2.2),z+b+range(-1,1),range(1,2.4),range(.45,1.45),.15,c,6)
    }
   }
  }
 }
 const inside=(x,z,pad=0)=>rects.some(([u,v,w,d])=>Math.abs(x-u)<w*.5+pad&&Math.abs(z-v)<d*.5+pad)
 for(let i=0;i<155;i++){
  const x=range(-137,137),z=range(-230,81),r=range(4,15)
  if(inside(x,z,r+5))continue
  const h=range(-4,Math.min(Math.abs(x)*.93+5,63))
  spire(x,-48,z,r*1.6,48+h,r*.55,shade(rock,range(.4,.8)),6)
  if(cave){spire(x,h,z,r*.67,range(8,45),0,shade(gilt,.77),5,r*.44)}
  else if(rnd()<.7)tower(x,z,h-5,r*.34,range(6,32),i%3===0)
  else spire(x,h-2,z,r*.66,range(6,22),0,snow?haze:shade(rock,.66),5)
 }
 for(const s of sides){
  for(let i=0;i<13;i++)arch(s*68,-i*13,6.5,7,true)
  if(!cave)for(let i=0;i<8;i++)tower(s*range(16,34),-159-i*4,-22,range(2.2,5.4),range(29,65),true)
 }
 // Split the union at every boundary. No coplanar overlays at bridge joints.
 const bounds=k=>[...new Set(rects.flatMap(v=>[v[k]-v[k+2]/2,v[k]+v[k+2]/2]))].sort((a,b)=>a-b)
 const X=[...new Set([...bounds(0),-28,-10,10,28])].sort((a,b)=>a-b),Z=bounds(1)
 function edge(x,z,len,dx,dz){
  const w=!!dx
  box(x+dx*.27,-6,z+dz*.27,w?.52:len,5.97,w?len:.52,shade(rock,.54))
  box(x-dx*.12,.009,z-dz*.12,w?.064:len,0,w?len:.064,gilt)
  const n=Math.ceil(len/1.4)
  for(let i=0;i<n;i++){
   const s=len*((i+.5)/n-.5),a=x+dz*s,b=z+dx*s
   box(a+dx*.26,-.18,b+dz*.26,w?.53:len/n-.025,range(.19,.39),w?len/n-.025:.53,shade(rock,range(.66,1.36)))
   if(rnd()<.16&&!inside(a+dx*.92,b+dz*.92,.69)){
    let h=range(.2,1.6)
    spire(a+dx*.92,-5,b+dz*.92,.95,h+5,.48,rock,6)
    spire(a+dx*.92,h,b+dz*.92,.55,.14,.64,gilt,6)
   }
   if(rnd()<.32){
    const u=a+dx*range(3,6),v=b+dz*range(3,6)
    if(inside(u,v,2.25))continue
    const h=range(3,14)
    spire(u,-18,v,range(2,3.3),18,1.8,shade(rock,.59),5)
    if(leaves||snow)tree(u,v,h*.85)
    else if(cave||crown){
     for(let j=0;j<5;j++)spire(u+range(-1,1),crown?range(1,10):0,v+range(-1,1),range(.36,1.3),range(2,h),0,shade(j%2?gilt:rock,range(.4,1.36)),5,range(-2,2))
    }else{
     spire(u,0,v,.79,h,.63,rock,8)
     for(const y of [.3,h*.84,h])spire(u,y,v,.89,.22,.84,gilt,8)
     if(rnd()<.45)flag(u,h*.83,v,2.25,3.9)
     if(forge)spire(u,h,v,.62,2.8,0,shade(sun,3),5,0,0,fire)
    }
   }
  }
 }
 for(let i=1;i<X.length;i++)for(let j=1;j<Z.length;j++){
  let a=X[i-1],b=X[i],c=Z[j-1],d=Z[j],x=(a+b)/2,z=(c+d)/2
  if(!inside(x,z))continue
  quad([a,0,c],[a,0,d],[b,0,d],[b,0,c],new T.Color(0xffffff),floor)
  uv.push(a/6,c/6,a/6,d/6,b/6,d/6,a/6,c/6,b/6,d/6,b/6,c/6)
  for(const s of sides){
   const u=s>0?b:a,v=s>0?d:c
   if(!inside(u+s*.001,z))edge(u,z,d-c,s,0)
   if(!inside(x,v+s*.001))edge(x,v,b-a,0,s)
  }
 }
 for(let z=-9;z>=-142;z-=24){
  let r=5.8
  while(r<19&&(inside(r,z,1.65)||inside(-r,z,1.65)))r++
  if(r<19){arch(0,z,r,5.3,false);for(const s of sides)flag(r*s,4.84,z,-1.29*s,3.5)}
 }
 for(const data of [floor,stone,fire])for(let i=0;i<data.p.length;i+=3)data.p[i+1]+=ground(data.p[i])
 bake(floor,{type:T.MeshStandardMaterial,params:{map:tex,normalMap:norm,normalScale:new T.Vector2(.66,.66),roughness:.325,metalness:.15}},uv)
 bake(stone,{type:T.MeshLambertMaterial})
 bake(fire,{type:T.MeshBasicMaterial})
 const room=crypt(scene,zone,tex,norm,rects)
 const motes=new T.BufferGeometry(),xyz=new Float32Array(3*920)
 for(let i=0;i<xyz.length;i++)xyz[i]=rnd()*32
 motes.setAttribute('position',new T.BufferAttribute(xyz,3))
 const dust=new T.Points(motes,new T.PointsMaterial({color:spark,size:snow?.062:leaves?.082:.044,transparent:true,opacity:.83,depthWrite:false,blending:leaves?T.NormalBlending:T.AdditiveBlending}))
 dust.frustumCulled=false;scene.add(dust)
 return (t,x,z)=>{
  dust.position.y=ground(x);sky.material.uniforms.clock.value=t
  room(t,x,z)
  const day=zone===0&&Math.abs(x)<9?T.MathUtils.smoothstep(-z,2.6,10.5):1
  const cx=Math.round(x*8)/8,cz=Math.round(z*8)/8,cy=ground(cx)
  key.target.position.set(cx,cy,cz)
  key.position.set(cx+14,cy+17,cz-22)
  key.intensity=.24+day*2.21;rim.intensity=.44+day*.38;hemi.intensity=.32+day*1.03
  scene.fog.color.copy(haze).lerp(new T.Color(0x151327),1-day)
  const p=motes.attributes.position.array
  for(let i=0;i<p.length;i+=3){
   const j=31*i
   p[i]=x-16+((j*.71+1653-x+t*.47+Math.sin(t+j))%32+32)%32
   p[i+1]=-1+((j*3.43+(leaves||snow?-1:1)*t*(.36+(j%19)*.063))%17+17)%17
   p[i+2]=z-16+((j*2.134-z+Math.cos(t*.6+j))%32+32)%32
  }
  motes.attributes.position.needsUpdate=true
 }
}
