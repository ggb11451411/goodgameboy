const T=THREE
const canvas=document.getElementById('play'),glCtx=canvas.getContext('webgl2',{antialias:true,alpha:false})||canvas.getContext('webgl',{antialias:true,alpha:false}),renderer=glCtx?new T.WebGLRenderer({canvas,context:glCtx}):cpu()
const camera=new T.OrthographicCamera(-50,50,50,-50,.1,1800),world=new T.Scene(),sun=new T.DirectionalLight(0xffefd6,2.24)
sun.position.set(-5,9,4)
world.add(sun,new T.HemisphereLight(0xf5fbff,0xafbde2,1.86))
world.background=new T.Color(0x91cccb)
function latheCar(points){
 const p=[],f=[],n=points.length
 for(const [z,y,top,width] of points){
   const r=.024
   for(const [x,h] of [[-width,y+r],[-width+r,y],[width-r,y],[width,y+r],[width,top-r],[width-r,top],[-width+r,top],[-width,top-r]])p.push(x,h,z)
 }
 for(let i=1;i<n;i++)for(let j=0;j<8;j++){
  const a=(i-1)*8+j,b=(i-1)*8+(j+1)%8
  f.push(a,b,a+8,b,b+8,a+8)
 }
 const end=(n-1)*8
 for(let j=1;j<7;j++)f.push(0,j+1,j,end,end+j,end+j+1)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(f)
 const h=g.toNonIndexed();h.computeVertexNormals();return h
}
function roundedPillar(bottom,top,n=10){return new T.CylinderGeometry(top,bottom,1,n)}
const baseForms=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,10),new T.ConeGeometry(.5,1,8),new T.DodecahedronGeometry(.5),new T.CylinderGeometry(.5,.5,1,64),new T.TorusGeometry(.5,.026,6,64).rotateX(-PI/2),new T.IcosahedronGeometry(.5)]
const extraForms=[
 latheCar([[-.5,.077,.177,.177],[-.42,.058,.21,.213],[-.22,.058,.212,.222],[.24,.058,.202,.222],[.42,.059,.18,.209],[.5,.085,.15,.17]]),
 latheCar([[-.393,.187,.239,.183],[-.205,.176,.341,.163],[.064,.171,.341,.164],[.285,.163,.219,.187]]),
 new T.CylinderGeometry(.5,.5,1,glCtx?12:8).rotateZ(PI/2),
 new T.SphereGeometry(.5,glCtx?10:6,glCtx?7:4),
 roundedPillar(.48,.36,8), new T.CylinderGeometry(.5,.5,1,18),
 new T.CylinderGeometry(.34,.5,1,4).rotateY(PI/4),
 new T.CylinderGeometry(.1,.5,1,12)
]
const pools=[],tmp=new T.Object3D(),mat=new T.Matrix4(),root=new T.Object3D(),ink=new T.Color(),proj=new T.Vector3(),origin=new T.Vector3()
let W=390,H=844,D=1,zoom=65,anim=0,fieldHeight=60,viewCos=.8,viewYaw=.485
function sizeScene(){
 W=innerWidth;H=innerHeight;D=Math.min(2,devicePixelRatio,Math.sqrt(1840000/(W*H)))
 renderer.setSize(Math.round(W*D),Math.round(H*D),false)
}
// Draw openings in obstructing walls around every competitor.
const sight={value:Array.from({length:pilots.length},()=>new T.Vector3())}
function facade(material){
 material.userData.facade=true
 material.onBeforeCompile=shader=>{
  shader.uniforms.uView=sight
  shader.fragmentShader='uniform vec3 uView[7];\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',[
   '#include <clipping_planes_fragment>',
   'for(int j=0;j<7;j++){',
   'vec3 cut=uView[j];',
   'if(cut.z<=0.)continue;',
   'vec2 delta=(gl_FragCoord.xy-cut.xy)*vec2(1.,1.12);',
   'if(dot(delta,delta)<cut.z*cut.z){',
   'float alpha=smoothstep(.62,1.,length(delta)/cut.z);',
   'float screen = fract(52.982 * fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));',
   'if(screen>=alpha)discard;',
   '}}'
  ].join('\n'))
 }
 return material
}
let architectural=false
function batch(i){
 if(!pools[i]){
  const arch=i>=14&&i<21||i>=40,basic=i>=7&&i<14
  let material=basic?new T.MeshBasicMaterial():new T.MeshLambertMaterial({flatShading:i!==24})
  if(arch)material=facade(material)
  const shape=i<21?baseForms[i%7]:extraForms[i>=40?i-40:i-21]
  const count=i===0?8500:i===14?9600:i===23?2400:i===1||i===3||i===24?2400:1300
  let m=new T.InstancedMesh(shape,material,count)
  m.frustumCulled=false;m.count=0;m.instanceMatrix.setUsage(T.DynamicDrawUsage);world.add(m);pools[i]=m
 }
 return pools[i]
}
function at(x,h,z,scale=1,rot=0,tilt=0){root.position.set(x,h,z);root.rotation.set(tilt,rot,0,'YXZ');root.scale.setScalar(scale);root.updateMatrix()}
function part(i,x,h,z,w,b,l,col,rx=0,ry=0,rz=0){
 if(architectural){if(i<7)i+=14;else if(i>=21)i+=19}
 let m=batch(i);if(m.count>=m.instanceMatrix.count)return
 tmp.position.set(x,h,z);tmp.scale.set(w,b,l);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.updateMatrix();mat.multiplyMatrices(root.matrix,tmp.matrix)
 m.setMatrixAt(m.count,mat);m.setColorAt(m.count++,ink.set(col))
}
const box=(...v)=>part(0,...v),disc=(...v)=>part(1,...v),lit=(...v)=>part(7,...v),orb=(...v)=>part(24,...v)
// A pair of rounded, articulated limbs can share the same instance pool.
function limb(x,y,z,u,v,w,r,color){
 const dx=u-x,dy=v-y,dz=w-z
 part(25,(u+x)/2,(v+y)/2,(w+z)/2,r,Math.hypot(dx,dy,dz),r,color,Math.atan2(Math.hypot(dx,dz),dy),Math.atan2(dx,dz))
}
function cpu(){
 const c=canvas,ctx=c.getContext('2d',{willReadFrequently:true,alpha:false}),vp=new T.Matrix4(),m=new T.Matrix4(),tr=new T.Matrix4(),color=new T.Color(),v=new T.Vector3(),p=new Float32Array(360000)
 let w,h,img,data,zbuf,veilBuffer
 function setSize(a,b){
 let s=Math.min(1,Math.sqrt(486000/(a*b)))
 w=c.width=Math.floor(a*s);h=c.height=Math.floor(b*s);veilBuffer=new Uint8Array(w*h);zbuf=new Float32Array(w*h)
 }
 function rgb(col,f=1){let i=col.getHex();return 0xff000000|((i>>16)*f)|(((i>>8&255)*f)<<8)|(((i&255)*f)<<16)}
 function blend(x,y,t){
 const q=1-t
 return 0xff000000|(((x&255)*q+(y&255)*t)|0)|((((x>>8)&255)*q+((y>>8)&255)*t)<<8)|((((x>>16)&255)*q+((y>>16)&255)*t)<<16)
 }
 function render(world,cam){
 world.updateMatrixWorld();cam.updateMatrixWorld();vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 // On the parallel ground plane every tile has the same affine transform.
 const sx=w*H/W/fieldHeight,sy=h*viewCos/fieldHeight,cos=Math.cos(viewYaw),sin=Math.sin(viewYaw)
 ctx.setTransform(cos*sx,sin*sy,-sin*sx,cos*sy,w/2,h/2)
 for(let tile of groundBlocks.values())if(tile.visible){
  const size=tile.scale.x+.65/sy
  ctx.drawImage(tile.material.map.image,tile.position.x-focusX-size/2,tile.position.z-focusY-size/2,size,size)
 }
 ctx.resetTransform();img=ctx.getImageData(0,0,w,h);data=new Uint32Array(img.data.buffer);
 // Camera depth along the ground plane varies linearly by screen row.
 // Clip sinking geometry outside the hole in software just as in WebGL.
 const cp=vp.elements,zc=cp[2]*focusX+cp[10]*focusY+cp[14],slope=cp[10]/cp[9]
 for(let y=0;y<h;y++)zbuf.fill(zc+(1-2*y/h)*slope+.0000006,y*w,(y+1)*w)
 veilBuffer.fill(0)
 for(const cut of sight.value){
  let cx=cut.x,cy=h-cut.y,r=cut.z
  if(!r)continue
  const right=Math.min(w,Math.ceil(cx+r)),bottom=Math.min(h,Math.ceil(cy+r))
  for(let Y=Math.max(0,Math.floor(cy-r));Y<bottom;Y++){
   const dy=(Y-cy)*1.12
   for(let X=Math.max(0,Math.floor(cx-r));X<right;X++){
    const gap=(X-cx)*(X-cx)+dy*dy
    if(gap<r*r){
     let t=Math.max(0,(Math.sqrt(gap)/r-.62)/.38)
     if(((X*1117+Y*379)&1023)>=1024*t*t*(3-2*t))veilBuffer[X+Y*w]=1
    }
   }
  }
 }
 const draw=[];world.traverseVisible(m=>{if(m.geometry&&m.renderOrder!==-12&&(!m.isInstancedMesh||m.count))draw.push(m)});draw.sort((a,b)=>a.renderOrder-b.renderOrder);draw.forEach(obj=>{
 if(!obj.geometry)return
 const veil=obj.material.userData.facade
 let tex=obj.material.map?.pixels,uv=obj.geometry.attributes.uv?.array;let pos=obj.geometry.attributes.position,idx=obj.geometry.index,norm=obj.geometry.attributes.normal
 for(let n=0;n<(obj.isInstancedMesh?obj.count:1);n++){
 if(obj.isInstancedMesh){obj.getMatrixAt(n,m);m.premultiply(obj.matrixWorld);if(obj.instanceColor)obj.getColorAt(n,color);else color.copy(obj.material.color)}
 else{m.copy(obj.matrixWorld);color.copy(obj.material.color)}
 tr.multiplyMatrices(vp,m)
 if(obj.isInstancedMesh){
 const e=tr.elements
 if(Math.abs(e[12])>1+.65*(Math.abs(e[0])+Math.abs(e[4])+Math.abs(e[8]))||
    Math.abs(e[13])>1+.65*(Math.abs(e[1])+Math.abs(e[5])+Math.abs(e[9]))||e[14]>1)continue
 }
 for(let i=0;i<pos.count;i++){
 v.fromBufferAttribute(pos,i).applyMatrix4(tr);let j=i*3
 p[j]=(1+v.x)*w*.5;p[j+1]=(1-v.y)*h*.5;p[j+2]=v.z
 if(obj.isPoints&&v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1)data[Math.floor(p[j+1])*w+Math.floor(p[j])]=0xffffddcc
 }
 if(obj.isPoints)continue
 for(let i=0;i<(idx?idx.count:pos.count);i+=3){
 let a=(idx?idx.array[i]:i)*3,b=(idx?idx.array[i+1]:i+1)*3,d=(idx?idx.array[i+2]:i+2)*3
 let ax=p[a],ay=p[a+1],bx=p[b],by=p[b+1],cx=p[d],cy=p[d+1],ux=bx-ax,uy=by-ay,vx=cx-ax,vy=cy-ay,area=ux*vy-uy*vx
 if(area>=-.01||p[a+2]>1||p[b+2]>1||p[d+2]>1)continue
 let xl=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),xr=Math.min(w-1,Math.max(ax,bx,cx)),yt=Math.max(0,Math.ceil(Math.min(ay,by,cy))),yb=Math.min(h-1,Math.max(ay,by,cy))
 if(xr<xl||yb<yt)continue
 v.fromBufferAttribute(norm,a/3).transformDirection(m)
 let shade=obj.material.isMeshBasicMaterial?1:Math.min(1,.65+.39*Math.max(0,v.y-.55*v.x+.45*v.z))
 let col=rgb(color,shade),opacity=obj.material.opacity
 if(obj.material.userData.sunlit)shade=Math.min(1,.62+.45*Math.max(0,v.y-.8*v.x+.65*v.z))
 if(obj.material.opacity===0)continue
 for(let Y=yt;Y<=yb;Y++)for(let X=xl;X<=xr;X++){
 let u=((X-ax)*vy-(Y-ay)*vx)/area,l=((Y-ay)*ux-(X-ax)*uy)/area
 if(u<0||l<0||l+u>1)continue
 let z=p[a+2]*(1-u-l)+p[b+2]*u+p[d+2]*l,k=Y*w+X
 if(z<zbuf[k]&&z>-1){
 if(veil&&veilBuffer[k])continue
 if(tex&&uv){
 let qa=1-u-l,qb=u,qc=l,sum=1
 let A=a/3*2,B=b/3*2,C=d/3*2
 let X1=clamp((tex.w*(uv[A]*qa+uv[B]*qb+uv[C]*qc)/sum)|0,0,tex.w-1),Y1=clamp((tex.h*(1-(uv[A+1]*qa+uv[B+1]*qb+uv[C+1]*qc)/sum))|0,0,tex.h-1)
 let pixel=tex.arr[Y1*tex.w+X1]
 if(obj.material.transparent){
 let t=(pixel>>>24)/255*opacity
 if(t<.03)continue
 data[k]=blend(data[k],pixel,t)
 }else if(shade<1)data[k]=blend(0xff000000,pixel,shade)
 else data[k]=pixel
 }else if(opacity<1)data[k]=blend(data[k],col,opacity)
 else data[k]=col
 if(obj.material.depthWrite)zbuf[k]=z}
 }
 }
 }
 })
 ctx.putImageData(img,0,0)
 }
 return {setSize,render}
}

// Rebuild streets from the map's metre coordinates. A few local tiles add
// readable paving, planting and road paint even at the smallest hole size.
function canvasMap(c,mip=true,read=true){
 const t=new T.CanvasTexture(c)
 t.colorSpace=T.SRGBColorSpace
 t.generateMipmaps=mip;t.anisotropy=glCtx?Math.min(4,renderer.capabilities.getMaxAnisotropy()):1
 if(!mip)t.minFilter=T.LinearFilter
 if(!glCtx&&read)t.pixels={arr:new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer),w:c.width,h:c.height}
 return t
}
function makeSurface(w,h=w){
 const c=document.createElement('canvas');c.width=w;c.height=h
 return c.getContext('2d')
}
function randomStream(seed){
 return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
}
const climates=[
 ['#e7c6a1','#b3c968','#536173','#dfb396'],['#eed6ba','#9dbf77','#586273','#e5b49b'],
 ['#c5c2bd','#91bb63','#47556c','#d7bea7'],['#d0cfbe','#80ba85','#526375','#d6c4ab'],
 ['#ddd1bd','#8bb273','#505970','#d8bca8'],['#e1c8a9','#a5be74','#4c596c','#d4aa94']
]
let groundBlocks=new Map(),geoLayers=[],patterns
const driveable=r=>r.w>=4.4&&!['pedestrian','path','footway','steps','cycleway'].includes(r.type)
const junctions=new Map()
function curb(x,y){
 const c=junctions.get(x+','+y)
 return c&&c.arms>2?c.half+.65:0
}
function streetDesign(){
 const [stone,leaf,road,brick]=climates[arena%climates.length]
 const rnd=randomStream(171+arena)
 function textile(base,type){
  const g=makeSurface(256)
  g.fillStyle=base;g.fillRect(0,0,256,256)
  if(type==='stone'||type==='brick'){
   const w=type==='stone'?32:16,h=type==='stone'?32:8
   g.fillStyle='#31243738';g.fillRect(0,0,256,256)
   for(let y=0;y<256;y+=h)for(let x=-w;x<256;x+=w){
    let xx=x+((y/h)%2)*(type==='stone'?0:w/2)
    g.fillStyle=base;g.fillRect(xx,y,w-1,h-1)
    g.fillStyle=rnd()>.45?'#fff5dd':'#673241';g.globalAlpha=rnd()*.105;g.fillRect(xx,y,w-1,h-1);g.globalAlpha=1
    g.fillStyle='#ffffff48';g.fillRect(xx,y,w-1,1)
   }
  }
  if(type==='grass'){
   g.fillStyle='#24652e1a';g.fillRect(0,0,128,256)
   for(let i=0;i<1450;i++){
    g.fillStyle=rnd()<.5?'#376e4851':'#eafd8855';g.fillRect(rnd()*256,rnd()*256,1+rnd()*2,1+rnd()*5)
   }
  }
  if(type==='water'){
   for(let i=0;i<180;i++){
    g.fillStyle=rnd()<.45?'#f2f4eb50':'#157aa43d'
    g.fillRect(rnd()*256,rnd()*256,rnd()*15+3,1+rnd()*1.6)
   }
  }
  for(let i=0;i<12000;i++){
   g.fillStyle=rnd()<.5?'#14244319':'#ffffff17'
   g.fillRect(rnd()*256,rnd()*256,rnd()*1.9+.3,rnd()*1.9+.3)
  }
  const p=g.createPattern(g.canvas,'repeat')
  p.setTransform(new DOMMatrix().scale(.043,.043))
  return p
 }
 patterns={stone:textile(stone,'stone'),grass:textile(leaf,'grass'),road:textile(road,'asphalt'),brick:textile(brick,'brick'),water:textile('#47a6bc','water'),lot:textile('#858d99','asphalt')}
 function indexed(o){
  const p=new Path2D()
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity
  for(const [x,y] of o.p){p.lineTo(x,y);x0=Math.min(x,x0);y0=Math.min(y,y0);x1=Math.max(x,x1);y1=Math.max(y,y1)}
  return {...o,line:p,x0,x1,y0,y1}
 }
 geoLayers=[GEO.areas.map(indexed),GEO.roads.map(indexed).sort((a,b)=>a.w-b.w)]
 // Keep all markings out of the middle of intersections, including T junctions.
 junctions.clear()
 for(const r of geoLayers[1])if(driveable(r))for(let i=0;i<r.p.length;i++){
  let key=r.p[i].join(','),c=junctions.get(key)||{arms:0,half:0}
  c.arms+=i===0||i===r.p.length-1?1:2
  c.half=Math.max(c.half,r.w*.5)
  junctions.set(key,c)
 }
}
function groundTexture(tx,ty,width,res){
 const g=makeSurface(res),px=res/width
 g.setTransform(px,0,0,px,-tx*px,-ty*px)
 const {stone,grass,road,brick,water,lot}=patterns
 g.fillStyle=stone;g.fillRect(tx-1,ty-1,width+2,width+2)
 const near=o=>o.x1>=tx-18&&o.x0<=tx+width+18&&o.y1>=ty-18&&o.y0<=ty+width+18
 const roads=geoLayers[1].filter(near),cars=roads.filter(driveable)
 function stroke(path,color,w,dash=[]){
  g.strokeStyle=color;g.lineWidth=w;g.setLineDash(dash);g.stroke(path)
 }
 for(const a of geoLayers[0])if(near(a)){
  const park=a.type==='park'||a.type==='grass'
  const style=park?grass:a.type==='water'?water:a.type==='parking'?lot:brick
  stroke(a.line,'#74635177',.74);stroke(a.line,'#f7e9cc',.5)
  g.fillStyle=style;g.fill(a.line)
  stroke(a.line,park?'#33654177':'#6d546733',.22)
 }
 g.lineCap='round';g.lineJoin='round'
 for(const r of roads){
  if(r.type==='pedestrian'||r.type==='steps'||r.w<4.4){
   if(r.type==='steps'){stroke(r.line,'#ada69b',r.w);stroke(r.line,'#e9dcba',r.w,[.28,.15]);continue}
   stroke(r.line,'#a4977f92',r.w+.24)
   stroke(r.line,r.type==='cycleway'?'#699d92':r.type==='pedestrian'?brick:stone,r.w)
  }
 }
 for(const r of cars)stroke(r.line,'#948a8188',r.w+1.25)
 for(const r of cars)stroke(r.line,'#f6e7ce',r.w+.85)
 for(const r of cars)stroke(r.line,'#252e4390',r.w+.26)
 for(const r of cars)stroke(r.line,road,r.w)
 g.lineCap='butt'
 for(const r of cars){
  if(r.w<6.5)continue
  g.setLineDash([])
  for(let i=1;i<r.p.length;i++){
   const [x,y]=r.p[i-1],[u,v]=r.p[i],len=Math.hypot(u-x,v-y)
   const start=curb(x,y),end=curb(u,v)
   if(len-start-end<1)continue
   g.save();g.translate(x,y);g.rotate(Math.atan2(v-y,u-x))
   const cross=len-start-end>9
   const left=start+(cross&&start?3.4:0),right=len-end-(cross&&end?3.4:0)
   for(let side of [-1,1]){
    g.fillStyle='#f7eddbbd';g.fillRect(left,side*(r.w/2-.5)-.069,right-left,.138)
    if(r.w>12)for(let j=left;j<right-2.2;j+=5.2)g.fillRect(j,side*r.w*.24,2.2,.13)
    if(right-left>18){
     const a=left+(right-left)*.45
     g.fillStyle='#292f41';g.fillRect(a,side*(r.w/2-.24)-.18,1.1,.36)
     g.fillStyle='#7a8899';for(let n=0;n<6;n++)g.fillRect(a+.1+n*.17,side*(r.w/2-.24)-.16,.045,.32)
    }
   }
   if(r.w>10){
    g.fillStyle='#ffca61';g.fillRect(left,-.195,right-left,.135);g.fillRect(left,.06,right-left,.135)
   }else{
    g.fillStyle='#fff2ce';for(let j=left;j<right-2;j+=4.6)g.fillRect(j,-.073,2,.145)
   }
   if(cross){
    g.fillStyle='#f9f2dfed'
    for(let k=-r.w*.5+.7;k<r.w*.5-.8;k+=.8){
     if(start)g.fillRect(start,k,2.22,.44)
     if(end)g.fillRect(len-end-2.22,k,2.22,.44)
    }
    if(start)g.fillRect(start+2.78,-r.w*.5+.5,.28,r.w*.5-.85)
    if(end)g.fillRect(len-end-3.06,.35,.28,r.w*.5-.85)
   }
   g.restore()
  }
 }
 return canvasMap(g.canvas,true,false)
}
const floorGeo=new T.PlaneGeometry(1,1).rotateX(-PI/2)
function resetStreets(){
 for(const m of groundBlocks.values()){world.remove(m);m.material.map.dispose();m.material.dispose()}
 groundBlocks.clear();streetDesign()
}
let lastSector=''
function surfaceAround(x,y,aspect,lobby){
 const spanZ=fieldHeight/viewCos
 const scale=spanZ*Math.max(1,aspect*viewCos)
 const unit=scale<104?64:scale<216?128:256
 const res=glCtx?1024:640
 const a=Math.abs(Math.cos(viewYaw)),b=Math.abs(Math.sin(viewYaw))
 const wide=fieldHeight*aspect
 let extentX=(wide*a+spanZ*b)/2,extentY=(wide*b+spanZ*a)/2
 const x0=Math.floor((x-extentX)/unit),x1=Math.floor((x+extentX)/unit),z0=Math.floor((y-extentY)/unit),z1=Math.floor((y+extentY)/unit)
 const sector=[unit,x0,x1,z0,z1].join(',')
 if(lastSector===sector&&groundBlocks.size)return
 lastSector=sector
 for(const m of groundBlocks.values())m.visible=false
 for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){
  const key=unit+'_'+i+'_'+j
  let mesh=groundBlocks.get(key)
  if(!mesh){
   const map=groundTexture(i*unit,j*unit,unit,res)
   mesh=new T.Mesh(floorGeo,new T.MeshBasicMaterial({map}))
   mesh.position.set((i+.5)*unit,0,(j+.5)*unit);mesh.scale.set(unit+.012,1,unit+.012)
   mesh.renderOrder=-12;world.add(mesh)
  }
  mesh.visible=true;groundBlocks.delete(key);groundBlocks.set(key,mesh)
 }
 for(const [key,m] of groundBlocks){
  if(groundBlocks.size<=13)break
  if(!m.visible){world.remove(m);m.material.map.dispose();m.material.dispose();groundBlocks.delete(key)}
 }
}
// Every exterior wall is mapped separately, so windows remain upright on
// irregular building outlines. The upper strip of each atlas holds roofing.
const cityStyles=[
 ['#bc6349','#883f35','#594c4a','#eec39d'],['#f0d2a6','#d1ac84','#697184','#fff1da'],
 ['#488098','#255065','#35455a','#b3d6e5'],['#9a4333','#713930','#536379','#f6d5ac'],
 ['#d4dbd0','#98afa8','#6b8286','#f3f5dd'],['#e7ab71','#a17258','#435976','#ffddbe'],
 ['#47787f','#265160','#486470','#a8e7df'],['#e9c7a6','#c4926c','#426d74','#fff6d9']
]
const buildingsByZone=[[0,0,1,3,5,7],[1,1,5,7,0,3],[2,4,6,2,1,3]]
const exteriors=[],fallMaterials=[]
function architecturalMap(style){
 const [wall,grout,roof,trim]=cityStyles[style],glass=style===2||style===6
 const rnd=randomStream(444+style),g=makeSurface(1024),w=64,h=72
 function rect(x,y,a,b,col){g.fillStyle=col;g.fillRect(x,y,a,b)}
 rect(0,0,1024,1024,wall)
 rect(0,0,1024,160,roof)
 for(let i=0;i<32;i++){
  rect(i*32,0,1,160,'#10162f33');rect(i*32+1,0,1,160,'#ffffff25')
  for(let j=0;j<5;j++){
   rect(i*32,j*32,32,31,rnd()<.48?'#ffffff08':'#1013220b')
   rect(i*32,j*32,32,1,'#171a2840')
  }
 }
 for(let floor=0;floor<12;floor++){
  const y=1024-(floor+1)*h
  for(let i=0;i<16;i++){
   const x=i*w
   if(!glass){
    if(style===0||style===3){
     for(let j=0;j<h;j+=5){
      rect(x,y+j,w,1,'#693c353b')
      for(let q=0;q<4;q++)rect(x+q*16+(j%2)*8,y+j,15,4,rnd()>.5?'#61233722':'#ffe9bd0f')
     }
    }else{
     rect(x,y,w,2,grout);rect(x,y+2,w,2,trim)
     for(let j=0;j<4;j++)rect(x,y+h*.25*j,w,1,'#7b5d431a')
    }
   }
   const storefront=!floor,wide=storefront||glass
   let a=x+(wide?3:14),b=y+(storefront?15:glass?3:11),ww=wide?58:36,hh=storefront?57:glass?64:44
   if(!wide){
    rect(a-4,b-4,ww+8,hh+9,grout)
    rect(a-3,b-3,ww+6,hh+6,trim)
    rect(a-6,b+hh+4,ww+12,5,'#24152155');rect(a-6,b+hh,ww+12,4,trim)
    if(style===1||style===7){rect(a-5,b-7,ww+10,5,trim);rect(a-4,b+hh-12,ww+8,2,'#333f4b')}
   }
   const lit=rnd()<(storefront?.32:.055)
   let grad=g.createLinearGradient(a,b,a+ww*.42,b+hh)
   grad.addColorStop(0,lit?'#f9bb62':glass?'#83cddd':'#497993')
   grad.addColorStop(.51,lit?'#ffebac':glass?'#366b8e':'#22384b')
   grad.addColorStop(1,lit?'#ffae48':glass?'#243c56':'#142942')
   rect(a,b,ww,hh,grad)
   rect(a,b,ww,5,'#1727423d')
   rect(a,b,ww,rnd()*hh*.45,'#f4f6ed22')
   rect(a,b,2,hh,'#11182c65')
   rect(a+ww/2-1,b,2,hh,wide?'#152e49':'#d2cbbc')
   rect(a,b+hh*.32,ww,1.6,wide?'#264961':'#e6d6b5')
   if(glass){rect(x,y+1,2,h,'#d4ece8');rect(x,y+h-5,w,4,'#1c374d')}
   if(storefront){rect(x,y,w,12,'#243449');rect(x+8,y+4,20+rnd()*25,3,trim)}
  }
 }
 const map=canvasMap(g.canvas)
 const material=facade(new T.MeshLambertMaterial({map,flatShading:true}))
 material.userData.sunlit=true
 return material
}
let houses=[],visibleHomes=[]
const projected=new T.MeshBasicMaterial({color:0x1e233c,transparent:true,opacity:.24,depthWrite:false})
function houseMesh(o){
 const shape=new T.Shape(o.p.map(([x,y])=>new T.Vector2(x-o.x,o.y-y)))
 for(const ring of o.holes||[])shape.holes.push(new T.Path(ring.map(([x,y])=>new T.Vector2(x-o.x,o.y-y))))
 const zone=arenas[arena].palette??arena
 const style=buildingsByZone[zone][Math.abs(o.id||o.bi)%6]
 const g=new T.ExtrudeGeometry(shape,{depth:o.h,bevelEnabled:false,steps:1,curveSegments:2}).rotateX(-PI/2)
 const pos=g.attributes.position,uv=g.attributes.uv,norm=g.attributes.normal
 const floors=clamp(Math.round(o.h/3.3),1,12)
 for(let i=0;i<pos.count;){
  if(Math.abs(norm.getY(i))>.75){
   for(let j=i;j<i+3;j++)uv.setXY(j,.5+pos.getX(j)/(4*o.s+1),.922+clamp(pos.getZ(j)/(12*o.s+1),-.073,.073))
   i+=3
  }else{
   const tx=norm.getZ(i),tz=-norm.getX(i),end=Math.min(i+6,pos.count)
   let lo=Infinity,hi=-Infinity
   for(let j=i;j<end;j++){
    const x=pos.getX(j)*tx+pos.getZ(j)*tz;lo=Math.min(lo,x);hi=Math.max(hi,x)
   }
   const n=clamp(Math.round((hi-lo)/3.05),1,16)
   for(let j=i;j<end;j++){
    const x=pos.getX(j)*tx+pos.getZ(j)*tz
    const u=(x-lo)/Math.max(.001,hi-lo)
    uv.setXY(j,(u*(64*n-1)+.5)/1024,(.5+pos.getY(j)/o.h*(floors*72-1))/1024)
   }
   i=end
  }
 }
 const m=new T.Mesh(g,exteriors[style]??=architecturalMap(style))
 const shade=new T.Mesh(g,projected)
 shade.matrixAutoUpdate=false;shade.frustumCulled=false;shade.renderOrder=-8
 world.add(m,shade)
 m.shade=shade;m.styleIndex=style
 houses[o.bi]=m
 return m
}
function landmark(o,m){
 if(!o.name||m.scale.y<.3)return
 const h=o.h,stone=0xe6cfaa,verdigris=0x36978b
 if(o.name==='Louis XIII'){
 part(3,0,h+1,0,2.3,2,4,0x47615a);box(0,h+2.1,0,1,2,1,0x517667);part(6,0,h+3.4,0,1.25,1.1,1.25,0x465956)
 }else if(['Empire State Building','Bank of America Tower','4 Times Square'].includes(o.name)){
 for(let j=0;j<3;j++)box(0,h+2+4*j,0,14-4*j,4,14-4*j,0x8696ac)
 disc(0,h+16,0,1,15,1,0xf4e5c6);lit(0,h+23,0,1.3,1.4,1.3,0xff5041)
 }else if(o.name==='Basilique Notre-Dame'){
 for(let side of [-1,1]){
 let x=-31-side*6,y=-15+side*12
 box(x,h+9,y,12,18,12,stone)
 for(let j of [-3,0,3])box(x+j,h+10,y,1.9,12,12.3,0x304657)
 box(x,h+18,y,13,1.8,13,0xf4dfb8)
 for(let i of [-5,5])for(let j of [-5,5]){
 box(x+i,h+20,y+j,2,6,2,stone);part(2,x+i,h+24,y+j,2,4,2,verdigris)
 }
 }
 }else if(o.name==='Marché Bonsecours'){
 disc(0,h+3,0,17,6,17,stone);part(3,0,h+7,0,17,16,17,0x9eb4c1)
 disc(0,h+16,0,4,5,4,0xffedcd);part(2,0,h+20,0,5,6,5,0x32435b)
 }else if(o.name==='Hôtel de Ville de Montréal'){
 box(0,h+6,0,15,12,15,stone);box(0,h+9,0,15.25,4,15.25,0x264157)
 part(2,0,h+17,0,22,14,22,verdigris);disc(0,h+25,0,.65,9,.65,0xffc768)
 }else if(o.name==='Le Grand Chapiteau'){
 part(2,0,h+5,0,o.s,13,o.s,0xeee9c1);part(2,0,h+9,0,o.s*.45,7,o.s*.45,0x309ed7)
 }else if(o.name.startsWith('Chapelle Notre')){
 disc(0,h+4,0,6,8,6,stone);part(2,0,h+13,0,9,15,9,verdigris)
 }
}
function building(o,t,tilt){
 const m=houses[o.bi]||houseMesh(o)
 m.visible=true;visibleHomes.push(m)
 // Sinking buildings must pass in front of the mouth as they tip over.
 m.material=t?(fallMaterials[m.styleIndex]??=new T.MeshLambertMaterial({map:exteriors[m.styleIndex].map,flatShading:true})):exteriors[m.styleIndex]
 m.position.copy(root.position);m.rotation.copy(root.rotation);m.scale.copy(root.scale)
 const h=o.h,roof=h+.08,stone=0xf4dec1,id=o.bi
 m.shade.visible=!tilt&&!(Math.hypot(o.x-focusX,o.y-focusY)<o.s*.42&&mode==='play')
 if(m.shade.visible){
  m.shade.matrix.set(1,.38,0,o.x,0,.0001,0,.012,0,-.3,1,o.y,0,0,0,1)
  m.shade.matrixWorldNeedsUpdate=true
 }
 landmark(o,m)
 if(tilt)return
 const glass=m.styleIndex===2||m.styleIndex===6
 const details=o.s>6&&Math.hypot(o.x-focusX,o.y-focusY)<zoom*1.32+o.s
 const farDetail=glCtx?zoom>165:zoom>110
 if(o.name==='Toronto City Hall'){
  // The council chamber is flanked by two curved, ribbed towers.
  disc(0,h+3,0,33,6,33,0xaac9d2);orb(0,h+5,0,32,7,32,0xdad9d0)
  for(const side of [-1,1])for(let n=0;n<15;n++){
   const ang=(n-7)*.115,xx=side*35*Math.cos(ang),zz=35*Math.sin(ang),height=side>0?30:24
   box(xx,h+height/2,zz,8,height,4.28,0xcac5aa,0,-side*ang)
   box(xx-side*2,h+height/2,zz,5,height-.8,4.1,0x44738c,0,-side*ang)
  }
 }else if(o.name?.includes('Vancouver Law Courts')||o.name==='Province House'){
  const r=Math.min(o.s*.28,15)
  disc(0,h+1,0,r,2,r,stone);orb(0,h+2,0,r,r*.77,r,0x4d9589)
  disc(0,h+3+r*.34,0,.5,4,.5,0xe8cf91)
 }else if(o.s>10&&details){
  const size=clamp(o.s*.143,1.35,5.6)
  if((arena===2||arena===10)&&id%4===0){
   for(const side of [-1,1])for(const z of [-1,1])box(side*1.18,h+1.1,z*1.18,.21,2.2,.21,0x384557)
   disc(0,h+3.55,0,3.85,3.4,3.85,0x995635)
   for(let a=0;a<3;a++)disc(0,h+2.1+a*1.36,0,3.98,.16,3.98,0x493e3b)
   part(2,0,h+5.88,0,4.4,1.5,4.4,0x526173)
  }else if(id%4===0){
   // A bank of ridged skylights with folded flashing.
   box(0,h+.19,0,size*2.07,.38,size*1.38,0x40505e)
   for(const side of [-1,1]){
    box(0,h+.43+size*.088,side*size*.31,size*1.94,.11,size*.66,0x6998ac,side*.32)
    for(const a of [-.95,-.47,0,.47,.95])box(a*size,h+.51+size*.088,side*size*.31,.086,.14,size*.67,0xdce4e3,side*.32)
   }
   box(0,h+.55+size*.19,0,size*2.01,.12,.12,0xe8efe9)
  }else if(id%6===5){
   // Setback rooftop mechanical room and flues.
   box(0,h+.78,0,size*1.57,1.56,size*.96,glass?0x77949e:0xb57958)
   box(0,h+1.62,0,size*1.64,.15,size*1.05,0xcac4af)
   for(const side of [-1,1]){
    disc(side*size*.44,h+2.08,0,.51,1.06,.51,0x596c7b)
    disc(side*size*.44,h+2.62,0,.72,.13,.72,0xc9c3b5)
   }
  }else if(id%5===3){
   box(0,h+.3,0,size*2.2,.6,size*1.36,0xe7d9b7)
   box(0,h+.68,0,size*2.1,.16,size*1.25,0x739970)
   for(let j=-1;j<=1;j++)orb(j*size*.54,h+1,0,size*.55,size*.4,size*.5,j?0x448962:0x80ad57)
  }else{
   box(.26,roof+.03,-.32,size*1.86,.06,size*1.36,0x293c4c)
   box(0,roof+.52,0,size*1.65,1.04,size,glass?0xbacbd5:0xcec6b9)
   for(const side of [-1,1]){
    disc(side*size*.38,roof+1.09,0,size*.64,.12,size*.64,0x4f6576)
    disc(side*size*.38,roof+1.17,0,size*.45,.05,size*.45,0x24394b)
    disc(side*size*.38,roof+1.23,0,size*.15,.13,size*.15,0x85969f)
   }
   if(id%4===2){
    for(let j=0;j<3;j++)box(-size*.52+j*size*.52,h+.4,size*.95,size*.48,.14,size*.64,0x3b698c,-.38)
   }
   if(id%4===1){
    disc(-size,h+1.7,size*.55,.17,3.4,.17,0x647487)
    box(-size,h+3,size*.55,1.5,.085,.08,0xd8d9cd)
    lit(-size,h+3.4,size*.55,.22,.18,.2,0xff6049)
   }
  }
 }
 const a=o.p
 for(let j=0;j<a.length;j++){
  const [x,y]=a[j],[u,v]=a[(j+1)%a.length],l=Math.hypot(u-x,v-y)
  if(l<1.2)continue
  at((u+x)/2,0,(y+v)/2,1,Math.atan2(y-v,u-x))
  box(0,h+.19,0,l+.25,.44,.41,glass?0xb8d9dc:stone)
  if(!details||l<3.4||farDetail)continue
  if(!glass){
   box(0,h-.36,0,l+.13,.24,.54,0xaa8063)
   box(0,3.22,0,l+.13,.23,.49,0xeedbc3)
   box(0,.29,0,l+.15,.58,.26,0x947967)
   if(l>5&&h>4.3&&(j+id)%3===0){
    const fabric=[0xd15147,0x288585,0xe4a548,0x485e89][id%4]
    const n=clamp(Math.round(l/4),1,9),step=l/n
    for(let b=0;b<n;b++){
     const cx=-l/2+step*(b+.5)
     box(cx,2.76,0,step*.87,.29,2.45,fabric)
     box(cx,2.91,0,.16,.064,2.46,0xffefcb)
     for(const side of [-1,1])box(cx+side*step*.26,2.91,0,.16,.064,2.46,0xffefcb)
    }
   }
  }else{
   if(h>9)box(0,h*.62,0,l,.25,.26,0xb5d3df)
   const n=clamp(Math.round(l/4),1,10)
   for(let b=0;b<n;b++)box(-l/2+l*b/n,h*.5,0,.23,h,.33,0xc1d8d9)
   box(0,3.07,0,l,.18,1.8,0x497187)
  }
 }
}
// Normalized street meshes. Each object's local +Z axis points along its route.
const ruePalette = {
  coats: [0xf64c38,0x378df2,0x1c928b,0xffb824,0x2e3858,0x9380f9,0xe56a92,0x74bb58,0xfff2d9,0x3165a4],
  skin: [0xb56942,0xf1b78d,0xd99665,0x80503b,0xffcfaa],
  hair: [0x463028,0x2e2835,0x955439,0xd68a3d,0x282639],
  autos: [0xffba25,0xe94b39,0x428cea,0xeef4f2,0x39b8ac,0x455671,0xf86147,0x93cdef,0xffefe1,0x9b76c2,0x2573a8,0xffda41],
  leaves: [[0x248351,0x54bf69,0x9adb63],[0x138667,0x41b985,0x68d696],
    [0x5b9c3a,0x8fca48,0xc2e45e],[0x148567,0x2fac75,0x83d170],
    [0xb85a25,0xef912a,0xffcb39],[0x1a775e,0x429957,0x8fc851],
    [0x207449,0x4fa95f,0x8ed667],[0x306b61,0x369676,0x73bd7b]],
  canopies: [0xe63843,0xffab15,0x0e9c95,0x2a73bd,0xd74739]
}
function street(o,lod,clock){
  const ratio=o.s/zoom,id=o.id|0, seed=(Math.imul(id^0x53a6ab1f,0x9e3779b1)>>>0),
    P=ruePalette, near=lod===0, far=lod>=2, metal=0x2a3b4a, ivory=0xfff6db
  switch(o.type){
    case 'person': {
      const coat=P.coats[(seed>>>6)%10],skin=P.skin[(seed>>>13)%5],hair=P.hair[(seed>>>21)%5]
      const jeans=seed&1?0x293d55:0x455d78,phase=clock*(6+Math.min(o.speed||0,3)*2)+id
      const step=o.speed>0?Math.sin(phase):0,bob=Math.abs(step)*.053
      if(far){
        if(ratio>0.009){
         for(const side of [-1,1]){
          box(side*.155,.53,step*side*.27,.25,.85,.245,jeans,step*side*.36)
          box(side*.39,1.32,-side*step*.24,.224,.63,.244,coat,-step*side*.46)
         }
         part(25,0,1.33+bob,0,.78,.92,.57,coat)
         part(6,0,1.93+bob,.075,.61,.69,.66,skin)
         part(6,0,2.12+bob,0,.69,.52,.68,hair)
        }else{
         box(0,1,0,.66,1.84,.5,coat);part(6,0,2,0,.59,.65,.58,hair)
        }
        break
      }
      part(25,0,1.31+bob,0,.73,.91,.52,coat)
      orb(0,1.64+bob,-.014,.74,.39,.51,coat)
      orb(0,2.028+bob,.055,.565,.61,.59,skin)
      orb(0,2.2+bob,-.023,.63,.415,.65,hair)
      orb(0,2.04+bob,-.135,.57,.47,.38,hair)
      for(let side of [-1,1]){
       const stride=step*.41*side,lift=o.speed>0?Math.max(0,side*Math.cos(phase))*.22:0
       const foot=.16*side,knee=.135*side,front=stride*.44+.13+lift*.68
       limb(knee,.99+bob,0,knee,.56+lift*.65,front,.296,jeans)
       limb(knee,.56+lift*.65,front,foot,.12+lift,stride,.23,jeans)
       orb(foot,.102+lift,stride+.065,.281,.211,.457,ivory)
       const elbow=.424*side
       limb(side*.296,1.66+bob,0,elbow,1.305+bob,-stride*.53,.245,coat)
       limb(elbow,1.305+bob,-stride*.53,elbow,1.08+bob,-stride+.15,.186,skin)
       if(near)orb(side*.107,2.066+bob,.332,.051,.074,.04,0x272033)
      }
      if(near&&seed&4){
       orb(0,1.36+bob,-.3,.569,.72,.325,seed&8?0xbd5a36:0x243c54)
       box(0,1.32+bob,-.466,.26,.095,.058,0xfab349)
      }
      if(seed&16){
       orb(0,2.292+bob,0,.655,.315,.671,coat)
       disc(0,2.273+bob,.256,.668,.065,.54,coat)
      }
      break
    }
    case 'car':
    case 'bus': {
     const bus=o.type==='bus',taxi=!bus&&((arena===2&&id%3===0)||(seed>>>15)%12===0)
     const color=bus?0xf0eee7:taxi?0xffb519:P.autos[(seed>>>15)%12]
     const glass=0x23415e,width=bus?.26:.43,tyre=bus?.092:.148
     if(ratio<(glCtx?.023:.046)&&!bus){
      part(21,0,0,0,1,1,1,color);part(22,0,0,0,1,1,1,glass)
      box(0,.34,-.071,.295,.018,.286,taxi?0xffec9b:color)
      for(const side of [-1,1])box(0,.082,.306*side,.455,.134,.145,metal)
      break
     }
     if(bus){
      box(0,.188,0,width,.267,.996,color)
      box(0,.212,0,width+.004,.111,1,glass)
      box(0,.108,0,width+.009,.052,.998,0x1d7ac0)
      box(0,.329,-.14,.17,.035,.31,0x96acb8)
      if(!far){
       for(let j=-4;j<=4;j++)box(0,.215,j*.107,width+.008,.117,.016,0xb9d2dc)
       for(let j of [-1,1])box(0,.155,j*.328,width+.011,.203,.058,metal)
       for(let j=-1;j<=1;j++)disc(0,.353,-.14+j*.089,.07,.012,.07,0x485962)
       box(0,.292,.503,.204,.041,.012,0x1d2b38)
       lit(0,.292,.512,.124,.013,.008,0xffba4b)
      }
     }else{
      part(21,0,0,0,1,1,1,color)
      part(22,0,0,0,1,1,1,glass)
      box(0,.34,-.071,.295,.018,.286,color)
      if(!far){
       box(0,.263,-.066,.372,.137,.022,0x182c40)
       box(0,.257,.17,.346,.015,.176,0x72afc5,.51)
       if(taxi){
        box(0,.379,-.053,.147,.057,.071,0xffe8a0)
        for(let j=-4;j<5;j++)box(0,.171,j*.061,.447,.025,.028,0x202333)
       }else box(0,.352,-.062,.237,.009,.162,0x355677)
       for(const sign of [-1,1]){
        box(sign*.219,.228,.145,.063,.039,.052,color)
        box(sign*.22,.181,-.148,.012,.016,.055,0xd2dfec)
        lit(sign*.13,.142,.484,.093,.041,.024,0xfff7c1)
        lit(sign*.14,.15,-.495,.09,.044,.02,0xff3935)
       }
       box(0,.115,.502,.174,.045,.018,0x172634)
       box(0,.115,-.506,.104,.039,.013,ivory)
       box(0,.089,.487,.323,.023,.034,0x6c7981)
      }
     }
     if(!far)for(let side of [-1,1])for(let axle of [-1,1]){
      let x=side*width*.464
      part(23,x,tyre*.51,axle*.316,tyre*.48,tyre,tyre,0x192336)
      if(near){
       part(23,x+side*tyre*.226,tyre*.51,axle*.316,tyre*.081,tyre*.58,tyre*.58,0xb6c7ce)
       part(23,x+side*tyre*.274,tyre*.51,axle*.316,tyre*.022,tyre*.24,tyre*.24,0x3e5368)
      }
     }
     break
    }
    case 'tree': {
      const leaf=arena===1&&id%3===0?[0xc85855,0xf3868e,0xffb3a0]:P.leaves[(seed>>>14)&7], pine=((seed>>>22)%13===0), h=.91+((seed>>>6)%40)*.01,
        sway=far?0:Math.sin(1.46*clock+id*1.726)*.018
      disc(0,h*.38,0,.127,h*.76,.127,0x805438)
      if(pine){
        part(2,0,h,0,.934,h*1.35,.934,0x1d7657)
        if(!far){
          part(2,sway,h*1.29,0,.759,h*1.19,.759,0x249c70)
          part(2,sway,h*1.55,0,.52,h*.934,.52,0x61b875)
        }
      }else{
        part(3,sway,h*.93,0,1,h*.98,.975,far?leaf[1]:leaf[0])
        if(!far){
          part(3,.167+sway,1.12*h,-.117,.736,h*.774,.752,leaf[1])
          part(3,-.154+sway,1.21*h,.096,.765,h*.806,.702,leaf[1])
          part(6,-.23+sway,1.424*h,.102,.501,h*.473,.564,leaf[2])
          if(near)part(6,.237+sway,h*.947,.235,.552,h*.529,.591,leaf[1])
        }
      }
      break
    }
    case 'lamp': {
      disc(0,1.44,0,.085,2.88,.085,metal)
      if(far){box(0,2.96,0,.372,.52,.372,ivory);break}
      disc(0,.282,0,.207,.564,.207,metal)
      box(0,2.99,0,.334,.427,.334,0xffdf8b)
      part(2,0,3.327,0,.646,.285,.646,metal)
      disc(0,2.737,0,.461,.091,.461,metal)
      if(near){
        for(let side=-1;side<=1;side+=2){
          box(side*.166,2.986,.164,.033,.426,.037,metal)
          box(side*.166,2.986,-.164,.033,.426,.037,metal)
        }
        disc(0,.055,0,.34,.11,.34,metal)
        disc(0,2.598,0,.16,.054,.16,0xc99150)
        part(3,0,3.463,0,.124,.17,.124,0xe6af52)
      }
      break
    }
    case 'bench': {
      const wood=(seed&1)?0xc36e33:0xad552d
      box(0,.244,0,1,.064,.297,wood)
      box(0,.416,-.134,1,.171,.046,wood)
      if(!far){
        for(let side=-1;side<=1;side+=2){
          box(side*.37,.131,0,.075,.254,.23,metal)
          if(near){
            box(side*.458,.349,.039,.032,.186,.035,metal)
            box(side*.457,.441,-.037,.037,.038,.225,metal)
          }
        }
        box(0,.519,-.134,1,.034,.052,0xe79046)
        if(near)box(0,.275,.104,.986,.014,.041,0xd98742)
      }
      break
    }
    case 'umbrella': {
      const fabric=P.canopies[seed%5]
      disc(0,.509,0,.03,1.018,.03,metal)
      part(2,0,1.035,0,1,.283,1,fabric)
      if(!far){
        disc(0,.896,0,.984,.061,.984,fabric)
        part(2,0,1.095,0,.644,.18,.644,ivory)
        part(2,0,1.153,0,.302,.092,.302,fabric)
      }
      if(near){
        disc(0,.022,0,.196,.044,.196,metal)
        disc(0,1.191,0,.042,.083,.042,metal)
      }
      break
    }
    case 'bin': {
      disc(0,.689,0,.844,1.278,.844,0x277068)
      disc(0,1.345,0,.97,.181,.97,metal)
      if(!far){
        disc(0,1.446,0,.661,.032,.661,0x112230)
        disc(0,.12,0,.89,.138,.89,metal)
        disc(0,1.16,0,.865,.075,.865,0x59b69d)
      }
      break
    }
    case 'cone': {
      box(0,.076,0,.902,.152,.902,0x3a3f49)
      part(2,0,.679,0,.86,1.223,.86,0xff561f)
      if(!far){
        part(2,0,.907,0,.547,.813,.547,ivory)
        part(2,0,1.036,0,.407,.591,.407,0xff561f)
      }
      break
    }
  }
}

// One textured disk per skin, plus orbiting sparks above the physical rim.
// The bright edge is fixed at d/2 across all skins. The outer haze is unlit.
const wells=[],ringMaps=[],ringPlane=new T.PlaneGeometry(1,1).rotateX(-PI/2)
let wellCount=0
function ringHeight(d){return .088+d*.004}
function vortexTexture(k){
 const g=makeSurface(512),c=cssColor(k),p='#'+skins[k][2].toString(16).padStart(6,'0')
 const rnd=randomStream(209+k)
 g.translate(256,256)
 const gradient=g.createRadialGradient(0,0,0,0,0,256)
 for(const [r,x] of [[0,'#02010c'],[.26,'#030414'],[.49,'#080823'],[.63,'#13142f'],[.683,c+'fa'],[.70,p],[.715,'#ffffff'],[.731,c],[.742,'#140f29'],[.764,'#12092094'],[.79,c+'70'],[1,c+'00']])gradient.addColorStop(r,x)
 g.fillStyle=gradient;g.fillRect(-256,-256,512,512)
 g.globalCompositeOperation='lighter'
 for(let n=0;n<118;n++){
  const angle=rnd()*TAU,rad=26+rnd()*151,arc=.12+rnd()*1.5
  g.strokeStyle=n%3?c:p;g.globalAlpha=.025+rnd()*.27*(rad/174)**2
  g.lineWidth=.5+rnd()*2.7;g.beginPath()
  for(let i=0;i<=22;i++){
   let t=i/22,l=rad*(1-t*.20),a=angle+t*arc
   g.lineTo(Math.cos(a)*l,Math.sin(a)*l)
  }
  g.stroke()
 }
 for(let i=0;i<70;i++){
  let a=rnd()*TAU,r=65+rnd()*107
  g.fillStyle=i%2?p:c;g.globalAlpha=.16+rnd()*.62
  g.beginPath();g.arc(Math.sin(a)*r,Math.cos(a)*r,rnd()*1.6+.33,0,TAU);g.fill()
 }
 g.globalAlpha=.85;g.lineWidth=1.85;g.strokeStyle=p
 for(let n=0;n<10;n++){
  g.beginPath();g.arc(0,0,139,n*TAU/10,n*TAU/10+.215);g.stroke()
 }
 return canvasMap(g.canvas)
}
function holeShape(x,y,s,k,shield=0,eaten=0){
 let c=skins[k][1],c2=skins[k][2],m=wells[wellCount]
 if(!m){
  m=new T.Mesh(ringPlane,new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide}))
  world.add(m);wells.push(m)
 }
 m.renderOrder=2+wellCount++;m.visible=true
 m.material.map=ringMaps[k]??=vortexTexture(k)
 m.position.set(x,ringHeight(s)+.024*eaten,y);m.rotation.set(eaten,anim*(.82+k*.025)+k,0,'YXZ');m.scale.setScalar(s*1.4)
 at(x,ringHeight(s),y,s,-anim*(1.8+k*.06)+k,eaten)
 // Concave mouth profile, seen edge-on when a smaller hole tumbles in.
 part(11,0,-.024,0,.98,.035,.98,0x060419)
 part(12,0,.003,0,.994,.39,.994,c2)
 for(let i=0;i<16;i++){
  let a=i*TAU/16,r=.459-i%4*.043,v=.017+.006*(i%3)
  if(k===0)r=.24+.014*i
  if(k===1)r+=Math.sin(anim*5+a*3)*.024
  if(k===3||k===4||k===7)r=.42+.034*Math.sin((k+1)*a+anim*4)
  const altitude=.022+.023*(1+Math.cos(a*2+anim*2))
  part(k===5?9:13,Math.cos(a)*r,altitude,Math.sin(a)*r,v,k===5?.061:v,v,i%3?c:c2)
 }
 if(shield>0){
  let r=.85+.018*Math.sin(anim*9)
  part(12,0,.072,0,r,.45,r,0x96fffc)
  for(let i=0;i<10;i++){let a=i*TAU/10;lit(.43*Math.sin(a),.082,.43*Math.cos(a),.022,.085,.022,0xcaffff)}
 }
}
let shadePool
function initShades(){
 const g=makeSurface(64),s=g.createRadialGradient(32,32,0,32,32,32)
 s.addColorStop(0,'#0913289a');s.addColorStop(.58,'#15234269');s.addColorStop(1,'#10183100')
 g.fillStyle=s;g.fillRect(0,0,64,64)
 shadePool=new T.InstancedMesh(floorGeo,new T.MeshBasicMaterial({map:canvasMap(g.canvas),transparent:true,depthWrite:false}),2000)
 shadePool.instanceMatrix.setUsage(T.DynamicDrawUsage);shadePool.frustumCulled=false;shadePool.renderOrder=-5;shadePool.count=0;world.add(shadePool)
}
function cast(o){
 if(shadePool.count>=2000)return
 let car=o.type==='car'||o.type==='bus',human=o.type==='person',lamp=o.type==='lamp'
 let l=car?1.5:human?1.43:lamp?1.9:1.24
 let w=car?.78:human?.92:lamp?.58:1.37
 tmp.position.set(car?.034:lamp?.57:human?.39:.23,.014/o.s,car?-.04:lamp?-.43:human?-.29:-.18)
 tmp.scale.set(w,1,l);tmp.rotation.set(0,car?0:-.84,0);tmp.updateMatrix()
 if(!car){
  // Keep sunlight fixed in world space even as people turn corners.
  tmp.position.set(o.x+tmp.position.x*o.s,.036,o.y+tmp.position.z*o.s)
  tmp.scale.multiplyScalar(o.s);tmp.updateMatrix();mat.copy(tmp.matrix)
 }else mat.multiplyMatrices(root.matrix,tmp.matrix)
 shadePool.setMatrixAt(shadePool.count++,mat)
}
// A tier change never tweens the physical rim. Only the light and camera move.
function surge(a){
 const elapsed=clock-a.jumpAt
 if(elapsed<0||elapsed>.42)return
 const t=elapsed/.42,u=1-t,hue=skins[a.skin][2]
 at(a.x,ringHeight(a.d)+.021*a.d,a.y,a.d)
 const fade=(1-t*t)
 if(t<.55){
  const r=.61+.37*Math.min(1,t/.55)
  part(12,0,.012,0,r,.19*(1-t/.55),r,0xfff9e5)
 }
 for(let j=0;j<16;j++){
  const theta=j*TAU/16+t*.22,odd=j%2
  const r=.485+(.145+odd*.088)*(1-u**3),len=(odd?.072:.115)*fade
  part(7,Math.sin(theta)*r,.008+Math.sin(t*PI)*.024,Math.cos(theta)*r,.013*fade,.012*fade,len,j%3?hue:0xffffff,0,theta+.14)
 }
}
const loadAxis=new T.Vector3(),loadRot=new T.Quaternion()
function model(o,fall){
 const t=fall?fall.t:0,a=fall?.a,ratio=o.s/zoom
 let x=o.x,y=o.y
 const settle=t*t*(3-2*t)
 if(fall){
  const slip=o.p?Math.min(t*1.6,1):t
  const remaining=1-slip*slip*(3-2*slip),spin=fall.turn*t*.62
  x=a.x+(fall.rx*Math.cos(spin)-fall.ry*Math.sin(spin))*remaining
  y=a.y+(fall.rx*Math.sin(spin)+fall.ry*Math.cos(spin))*remaining
 }
 const shrink=1-t**4,tilt=fall?fall.pitch*settle:o.p?0:o.hit*.28
 if(!fall&&(ratio<(glCtx?.0025:.003)||Math.abs(x-focusX)>fieldHeight*(1+W/H)+o.s||Math.abs(y-focusY)>fieldHeight*(1+W/H)+o.s))return
 let z=fall?fall.z:0
 proj.set(x,z,y).project(camera)
 let margin=o.p?2.4*(o.s+o.h)/fieldHeight:ratio*3+.04
 if(proj.z>1||proj.z< -1||Math.abs(proj.x)>1+margin*H/W||Math.abs(proj.y)>1+margin)return
 if(o.p&&!fall){
  if(!o.footprintRadius){
   let r=0
   for(let i=0;i<o.p.length;i++){
    const p=o.p[i];r=Math.max(r,(p[0]-o.x)**2+(p[1]-o.y)**2)
   }
   o.footprintRadius=Math.sqrt(r)+(o.name?18:4)
  }
  const pad=2*(o.footprintRadius+o.h*.50)/fieldHeight
  if(Math.abs(proj.x)>1+pad*H/W||proj.y>1+pad||proj.y< -1-pad-o.h*1.6/fieldHeight)return
 }
 let h=Math.max(.022,.00013*zoom),lod=ratio>(glCtx?.012:.031)?0:ratio>(glCtx?.008:.016)?1:2
 let turn=o.angle+(fall?fall.turn*settle:0)
 at(x,z+(o.p?0:h),y,shrink*(o.p?1:o.s),turn,fall?0:tilt)
 if(fall){
  loadAxis.set(Math.cos(fall.axis),0,-Math.sin(fall.axis))
  loadRot.setFromAxisAngle(loadAxis,tilt)
  root.quaternion.premultiply(loadRot)
  if(o.p){
   const q=Math.min(t/.46,1),k=mix(1,fall.rim,q*q*(3-2*q))
   root.scale.x*=k;root.scale.z*=k
  }
  root.updateMatrix()
 }
 if(o.p){
  architectural=!fall;building(o,t,tilt);architectural=false;return
 }
 if(!fall&&(lod<2||o.type==='person'&&ratio>.009))cast(o)
 street(o,lod,anim)
}
function initScene(){
 sizeScene()
 for(let m of houses)if(m){world.remove(m,m.shade);m.geometry.dispose()}
 houses=[];visibleHomes=[]
 if(!shadePool)initShades()
 resetStreets()
}
let focusX=0,focusY=0
function updatePool(m){
 if(!m.count)return
 for(const a of [m.instanceMatrix,m.instanceColor])if(a){
  a.clearUpdateRanges();a.addUpdateRange(0,m.count*a.itemSize);a.needsUpdate=true
 }
}
function scene(dt){
 anim+=dt
 let lobby=['lobby','maps','skins','info','records'].includes(mode)
 const d=player.d,aspect=W/H
 // Parallel projection keeps two equal holes equally wide at every depth.
 let view=lobby?.741:arena===2?.48:.56
 viewCos=Math.sqrt(1-view*view)
 viewYaw=.485+(lobby?.14*Math.sin(anim*.10):0)
 let dist=lobby?(arena===2?163:128)+5*Math.cos(anim*.2):(40+d*3.46)*Math.max(.94,Math.min(1.46,H/W*.615))
 focusX=player.x+(lobby?Math.sin(anim*.18)*16:0)
 focusY=player.y+(lobby?Math.cos(anim*.18)*10:0)
 if(!dt||lobby)zoom=dist
 // Let the new size read against the old street scale before reframing.
 if(clock-player.jumpAt>=.22)zoom=mix(zoom,dist,1-Math.exp(-dt*5.1))
 fieldHeight=zoom*.90
 const half=fieldHeight/2
 camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half
 origin.set(focusX,0,focusY)
 camera.position.set(focusX+650*view*Math.sin(viewYaw),650*viewCos,focusY+650*view*Math.cos(viewYaw))
 camera.lookAt(origin);camera.updateProjectionMatrix();camera.updateMatrixWorld()
 pools.forEach(m=>m.count=0);shadePool.count=0
 for(const m of visibleHomes)m.visible=m.shade.visible=false
 visibleHomes=[]
 for(const m of wells)m.visible=false
 wellCount=0
 surfaceAround(focusX,focusY,aspect,lobby)
 if(!lobby){
  at(centerX,.07,centerY)
  for(let direction of [-1,1]){
   let b=direction*span
   lit(b,0,0,.55,.08,span*2,0xffcc70);lit(0,0,b,span*2,.08,.55,0xffcc70)
   for(let i=-span;i<span;i+=8){
    lit(b-.37*direction,0,i,.23,.08,4,0xff6535)
    lit(i,0,b-.37*direction,4,.08,.23,0xff6535)
   }
  }
 }
 for(let o of objects)if(!o.gone)model(o,null)
 for(let f of falls)if(f.o.s>zoom*.00135)model(f.o,f)
 for(let p of sparks){
  at(p.x,p.z,p.y,p.w,9*p.t,17*p.t)
  part(13,0,0,0,1,.74,1,p.color)
 }
 if(!lobby){
  for(let a of actors)if(alive(a)){
   holeShape(a.x,a.y,a.d,a.skin,a.shield-clock)
   surge(a)
  }
  for(let f of duels){
   const pull=(1-f.t)**2
   holeShape(f.a.x+f.rx*pull,f.a.y+f.ry*pull,f.s*(1-f.t*f.t),f.skin,0,f.t*1.42)
  }
 }
 pools.forEach(updatePool);updatePool(shadePool)
 for(const a of actors){
  const cut=sight.value[a.i]
  if(lobby||!alive(a)){cut.z=0;continue}
  proj.set(a.x,ringHeight(a.d),a.y).project(camera)
  const r=(a.i?.88*a.d/fieldHeight:Math.max(.124,.94*a.d/fieldHeight))*canvas.height
  cut.set((1+proj.x)*canvas.width*.5,(1+proj.y)*canvas.height*.5,r)
  if(cut.x< -r||cut.x>canvas.width+r||cut.y< -r||cut.y>canvas.height+r)cut.z=0
 }
 renderer.render(world,camera)
}
