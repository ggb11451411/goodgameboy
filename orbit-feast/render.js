const T=THREE
const canvas=document.getElementById('play'),glCtx=canvas.getContext('webgl2',{antialias:true,alpha:false})||canvas.getContext('webgl',{antialias:true,alpha:false}),renderer=glCtx?new T.WebGLRenderer({canvas,context:glCtx}):cpu()
const camera=new T.OrthographicCamera(-50,50,50,-50,.1,1800),world=new T.Scene(),sun=new T.DirectionalLight(0xffefd9,2.14)
sun.position.set(-5,9,4)
world.add(sun,new T.HemisphereLight(0xfffaff,0xaab8f8,2.05))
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
const cityBudget=window.GGBFrameBudget()
function sizeScene(){
 W=innerWidth;H=innerHeight;D=Math.min(2,devicePixelRatio,Math.sqrt(1840000/(W*H)))*cityBudget.scale
 renderer.setSize(Math.round(W*D),Math.round(H*D),false)
}
function batch(i){
 if(!pools[i]){
  const basic=i>=7&&i<14
  let material=basic?new T.MeshBasicMaterial():new T.MeshLambertMaterial({flatShading:i!==24})
  const shape=i<21?baseForms[i%7]:extraForms[i>=40?i-40:i-21]
  const count=i===0?8500:i===14?9600:i===23?2400:i===1||i===3||i===24?2400:1300
  let m=new T.InstancedMesh(shape,material,count)
  m.frustumCulled=false;m.count=0;m.instanceMatrix.setUsage(T.DynamicDrawUsage);world.add(m);pools[i]=m
 }
 return pools[i]
}
function at(x,h,z,scale=1,rot=0,tilt=0){root.position.set(x,h,z);root.rotation.set(tilt,rot,0,'YXZ');root.scale.setScalar(scale);root.updateMatrix()}
function part(i,x,h,z,w,b,l,col,rx=0,ry=0,rz=0){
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
 w=c.width=Math.floor(a*s);h=c.height=Math.floor(b*s);zbuf=new Float32Array(w*h);veilBuffer=new Uint8Array(w*h)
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
 veilBuffer.fill(255)
 for(const spot of windowsToStreet.value){
  const cx=spot.x,cy=h-spot.y,r=spot.z
  if(r<.5)continue
  const right=Math.min(w,Math.ceil(cx+r)),bottom=Math.min(h,Math.ceil(cy+r/1.26)),sq=r*r
  for(let Y=Math.max(0,Math.floor(cy-r/1.26));Y<bottom;Y++){
   const dy=(Y-cy)*1.26
   for(let X=Math.max(0,Math.floor(cx-r));X<right;X++){
    const d=((X-cx)**2+dy*dy)/sq
    if(d>=1)continue
    const t=Math.max(0,(d-.31)/.69),k=X+Y*w
    veilBuffer[k]=Math.min(veilBuffer[k],22+233*t*t*(3-2*t))
   }
  }
 }

 const draw=[];world.traverseVisible(m=>{if(m.geometry&&m.renderOrder!==-12&&(!m.isInstancedMesh||m.count))draw.push(m)});draw.sort((a,b)=>a.renderOrder-b.renderOrder);draw.forEach(obj=>{
 if(!obj.geometry)return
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
 const end=obj.geometry.userData.mid===obj.geometry.drawRange.count?obj.geometry.userData.midVertex:pos.count
 for(let i=0;i<end;i++){
 v.fromBufferAttribute(pos,i).applyMatrix4(tr);let j=i*3
 p[j]=(1+v.x)*w*.5;p[j+1]=(1-v.y)*h*.5;p[j+2]=v.z
 if(obj.isPoints&&v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1)data[Math.floor(p[j+1])*w+Math.floor(p[j])]=0xffffddcc
 }
 if(obj.isPoints)continue
 const drawEnd=Math.min(obj.geometry.drawRange.count,idx?idx.count:pos.count)
 for(let i=0;i<drawEnd;i+=3){
 let a=(idx?idx.array[i]:i)*3,b=(idx?idx.array[i+1]:i+1)*3,d=(idx?idx.array[i+2]:i+2)*3
 let ax=p[a],ay=p[a+1],bx=p[b],by=p[b+1],cx=p[d],cy=p[d+1],ux=bx-ax,uy=by-ay,vx=cx-ax,vy=cy-ay,area=ux*vy-uy*vx
 if(area>=-.01||p[a+2]>1||p[b+2]>1||p[d+2]>1)continue
 let xl=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),xr=Math.min(w-1,Math.max(ax,bx,cx)),yt=Math.max(0,Math.ceil(Math.min(ay,by,cy))),yb=Math.min(h-1,Math.max(ay,by,cy))
 if(xr<xl||yb<yt)continue
 v.fromBufferAttribute(norm,a/3).transformDirection(m)
 let shade=obj.material.isMeshBasicMaterial?1:Math.min(1,.65+.39*Math.max(0,v.y-.55*v.x+.45*v.z))
 let col=rgb(color,shade),opacity=obj.material.opacity
 if(obj.material.userData.sunlit)shade=Math.min(1,.715+.39*Math.max(0,v.y-.8*v.x+.65*v.z))
 if(obj.material.opacity===0)continue
 for(let Y=yt;Y<=yb;Y++)for(let X=xl;X<=xr;X++){
 let u=((X-ax)*vy-(Y-ay)*vx)/area,l=((Y-ay)*ux-(X-ax)*uy)/area
 if(u<0||l<0||l+u>1)continue
 let z=p[a+2]*(1-u-l)+p[b+2]*u+p[d+2]*l,k=Y*w+X
 if(z<zbuf[k]&&z>-1){
 if(tex&&uv){
 let qa=1-u-l,qb=u,qc=l,sum=1
 let A=a/3*2,B=b/3*2,C=d/3*2
 let X1=clamp((tex.w*(uv[A]*qa+uv[B]*qb+uv[C]*qc)/sum)|0,0,tex.w-1),Y1=clamp((tex.h*(1-(uv[A+1]*qa+uv[B+1]*qb+uv[C+1]*qc)/sum))|0,0,tex.h-1)
 let pixel=tex.arr[Y1*tex.w+X1]
 if(obj.material.transparent){
 let t=(pixel>>>24)/255*opacity
 if(obj.material.userData.foreground){
  t*=veilBuffer[k]/255
  if(shade<1)pixel=blend(0xff58261d,pixel,shade)
 }
 if(t<.03)continue
 data[k]=blend(data[k],pixel,t)
 }else if(shade<1)data[k]=blend(0xff58261d,pixel,shade)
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
 ['#f0d6b5','#9cca66','#696780','#dfb396'],['#eed6ba','#96c677','#686a81','#e5b49b'],
 ['#dad6d1','#8cc976','#595f7b','#d7bea7'],['#d0cfbe','#80ba85','#626881','#d6c4ab'],
 ['#ddd1bd','#8bb273','#626481','#d8bca8'],['#e1c8a9','#a5be74','#636885','#d4aa94']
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
// A hand-painted window and shop kit in a single texture page. Every
// facade uses entire bays and floor counts, including the rounded towers.
const walls9=[
 ['#82c7ff','#4664ad','#304988'],['#63e2d7','#218aaa','#18538b'],
 ['#b3c3ff','#646ccd','#434791'],['#75bdec','#2d699f','#304478'],
 ['#fab179','#dd5d3c','#9d3a36'],['#ffce69','#f39741','#ac5534'],
 ['#ff8786','#cd4962','#9c3559'],['#86dacf','#3babaa','#28758d'],
 ['#fff0bf','#e9c692','#b77d62'],['#aeb8fc','#797bd0','#534e9c'],
 ['#ffb993','#e2826c','#b45150'],['#fcf4da','#dfdacc','#aaa2b2'],
 ['#72addc','#3e75a8','#3d5077'],['#a3d88d','#58ab88','#378283'],
 ['#ee8b61','#b94437','#872c39'],['#f7c8ef','#cc7abc','#90508f']
]
const chips9=['#fff5d5','#eee5d7','#c2bbce','#897f9f','#514866','#373459','#242545','#596593',
 '#e9f9ff','#b2d9ff','#819bca','#4663a4','#283874','#42517b','#34556b','#f8fcff',
 '#fc5c41','#ffd343','#00baa1','#168fbd','#e38bd1','#ed6e8c','#f17f3d','#cf453d',
 '#473c59','#a67061','#bd523f','#ff9961','#885949','#e6ae68','#7995b0','#6c83aa',
 '#66c268','#248980','#2c8773','#398795','#efefe7','#c6d0e5','#2f4877','#769bd0']
function districtAtlas(){
 const g=makeSurface(2048),rnd=randomStream(7809)
 const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 function grad(x,y,w,h,...stops){
  const c=g.createLinearGradient(x,y,x+w,y+h)
  stops.forEach((s,i)=>c.addColorStop(i/(stops.length-1),s))
  return c
 }
 for(let k=0;k<16;k++){
  g.save();g.translate(k%4*512,(k>>2)*416)
  const [top,base,shade]=walls9[k],glass=k<4
  fill(0,0,512,416,grad(0,0,35,390,top,base,shade))
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   let x=i*64,y=j*52
   const hue=rnd()
   if(glass){
    fill(x,y,64,52,grad(x,y,0,52,'#12255645','#e7ffff10','#ccfaff05','#19255c22'))
    fill(x,y,64,52,hue<.15?'#0b237523':hue<.36?'#d7fcff2e':'#70bbff11')
    fill(x,y,2.6,52,shade);fill(x+2.6,y,1.5,52,'#dfffffa9')
    fill(x,y,64,2,k%2?'#1f3d746a':shade)
    if(k===2||k===1)fill(x,y+48,64,4,'#212d689e')
    if(k===3){fill(x+25,y,2,52,'#23376e8e');fill(x+29,y,2,52,'#b7e6ff69')}
   }else{
    fill(x,y,64,52,grad(x,y,0,52,'#3b163928','#febb780d','#ffcf7d09'))
    if(k%4===0||k===14){
     for(let q=0;q<4;q++)fill(x+rnd()*52,y+q*12,11,4,q%2?'#72282e22':'#fff6bf22')
    }else if(k===11||k===8)fill(x,y,64,2,shade)
    const wide=(k===7||k===12||k===10),w=wide?43:31,h=30,xx=x+(64-w)/2,yy=y+9
    fill(xx-4,yy-3,w+10,h+10,'#2814384a')
    fill(xx-3,yy-3,w+6,h+6,k===6||k===13?shade:'#fff1cf')
    fill(xx,yy,w,h,grad(xx,yy,w/3,h,hue<.065?'#e88e49':'#1b3361',hue<.065?'#ffdc8e':'#355992',hue<.065?'#fffaca':'#759fc4'))
    fill(xx,yy,w,4,'#1c214569')
    fill(xx+2,yy+1,w-4,3+rnd()*7,hue>.8?'#ffefcf92':'#d9ffff28')
    fill(xx+w*.5-1,yy,2,h,k%2?'#f9efd3':'#b6d1e5')
    if(!wide||k===7)fill(xx,yy+10,w,1.6,'#b4cad9')
    fill(xx-5,yy+h+2,w+10,4,'#f8ebda')
    fill(xx-5,yy+h+6,w+10,2,shade)
   }
  }
  if(glass){
   g.beginPath();g.rect(0,0,512,416);g.clip()
   for(const [x,s,c] of [[-80,47,'#f2ffff26'],[-26,9,'#f0ffff45'],[155,110,'#e7ffff21'],[294,20,'#fcffff1b'],[439,128,'#27307618']]){
    g.beginPath();g.moveTo(x,0);g.lineTo(x+s,0);g.lineTo(x+s-182,416);g.lineTo(x-182,416);g.fillStyle=c;g.fill()
   }
  }
  fill(0,0,512,18,grad(0,0,0,18,'#25224769','#24255100'))
  g.restore()
 }
 // Paint, metal trim, flashing, stone, clay and dark glass.
 for(let k=0;k<chips9.length+16;k++){
  let x=k%32*64,y=1664+Math.floor(k/32)*32
  fill(x,y,64,32,k<40?chips9[k]:walls9[k-40][1])
 }
 const labels=['BAKERY','CAFE','MARKET','SKATE','VINYL','BOOKS','MÉTRO','NOODLE']
 for(let k=0;k<8;k++){
  const x=k*256,y=1728
  fill(x,y,256,160,'#393750')
  for(let i=0;i<4;i++){
   const a=x+9+60*i
   fill(a,y+42,54,102,grad(a,y+47,0,92,'#161e42','#325780','#93b6da'))
   fill(a+2,y+43,50,12,'#15204083')
   fill(a+5,y+53,7,71,'#d0f7ff5c')
   fill(a+3,y+108,49,3,'#c5d9de95')
   fill(a+3,y+135,49,4,'#fff4d384')
   if(i!==1){
    for(let j=0;j<3;j++)fill(a+6+j*14,y+106-rnd()*16,9,14,['#ffc567','#ffe9bd','#f66f51'][j])
   }else fill(a+39,y+86,4,23,'#fcdd97')
  }
  fill(x,y,256,39,chips9[[23,18,22,11,20,19,33,16][k]])
  g.font='900 26px system-ui';g.fillStyle='#fffcdf';g.textAlign='center';g.fillText(labels[k],x+128,y+29)
  fill(x,y+39,256,5,'#10132267')
 }
 for(let k=0;k<16;k++){
  const x=128*k,y=1888
  if(k<6){
   fill(x,y,128,128,['#9c9bb2','#b2b1c0','#838db4','#7393bc','#a29b9b','#92899c'][k])
   for(let i=0;i<4;i++)for(let j=0;j<4;j++)fill(x+1+i*32,y+1+j*32,31,31,rnd()<.5?'#ffffff13':'#211b400a')
   for(let b=0;b<7;b++){g.strokeStyle='#2315320b';g.lineWidth=3;g.strokeRect(x+b*1.5,y+b*1.5,128-b*3,128-b*3)}
  }else if(k===6){
   fill(x,y,128,128,'#dbe1ed')
   for(let r of [50,42,35,27,18,9]){g.fillStyle=r===50?'#344464':r===9?'#afb8cc':'#405273';g.strokeStyle='#99a1b4';g.lineWidth=3;g.beginPath();g.arc(x+64,y+64,r,0,TAU);g.fill();g.stroke()}
   for(let j=0;j<8;j++){const a=j*TAU/8;g.beginPath();g.moveTo(x+64,y+64);g.lineTo(x+64+45*Math.cos(a),y+64+45*Math.sin(a));g.stroke()}
  }else if(k===7){
   fill(x,y,128,128,'#344575')
   for(let i=0;i<4;i++)for(let j=0;j<8;j++)fill(x+i*32+1,y+j*16+1,30,14,grad(x+i*32,y+j*16,29,14,'#72b1df','#445d9b'))
  }else if(k===8){
   for(let i=0;i<8;i++)fill(x+16*i,y,16,128,i%2?'#fff8cb':'#f24c48')
  }else if(k===9){
   fill(x,y,128,128,'#344470');g.beginPath();g.arc(x+64,y+64,52,0,TAU);g.strokeStyle='#fbf1cd';g.lineWidth=5;g.stroke()
   g.fillStyle='#fbf1cd';g.font='bold 66px sans-serif';g.fillText('H',x+64,y+88)
  }else{
   const color=['#d7654e','#54649a','#478695','#494466','#4e80b4','#ac3f3c'][k-10]
   fill(x,y,128,128,color)
   for(let i=0;i<16;i++){fill(x+i*8,y,2,128,'#2a214544');fill(x+2+i*8,y,1,128,'#fff8cc42')}
  }
 }
 return canvasMap(g.canvas)
}

// Fade a tight oval through foreground masonry, preserving the roofline.
// Committed loads never use this paint, even when right above a hole.
const windowsToStreet={value:pilots.map(()=>new T.Vector3())}
function sightLines(paint){
 paint.userData.foreground=true
 paint.onBeforeCompile=shader=>{
  shader.uniforms.playerView=windowsToStreet
  shader.fragmentShader='uniform vec3 playerView[7];\n'+shader.fragmentShader.replace('#include <opaque_fragment>',[
   'float visibility=1.0;',
   'for(int slot=0;slot<7;slot++){',
   ' vec3 spot=playerView[slot];',
   ' if(spot.z<0.5)continue;',
   ' vec2 offset=(gl_FragCoord.xy-spot.xy)*vec2(1.,1.26);',
   ' visibility=min(visibility,dot(offset,offset)/(spot.z*spot.z));',
   '}',
   'diffuseColor.a*=mix(0.085,1.,smoothstep(.31,1.,visibility));',
   '#include <opaque_fragment>'
  ].join('\n'))
 }
}
function updateSight(){
 for(const a of actors){
  const spot=windowsToStreet.value[a.i]
  if(inGallery||!alive(a)){spot.z=0;continue}
  proj.set(a.x,ringHeight(a.d),a.y).project(camera)
  const r=(a.d*(a.i?.70:.72)+(a.i?1.25:3.5))*canvas.height/fieldHeight
  spot.set((1+proj.x)*canvas.width*.5,(1+proj.y)*canvas.height*.5,r)
  if(spot.x< -r||spot.x>canvas.width+r||spot.y< -r||spot.y>canvas.height+r)spot.z=0
 }
}

const quarters=[
 [14,8,4,10,11,7],[8,11,10,8,4,14],[12,11,4,6,9,8],[7,11,12,10,8,13],
 [6,12,11,4,8,7],[4,8,11,5,12,9],[10,4,8,14,13,7],[9,5,12,7,8,11],
 [5,10,13,4,8,7],[14,5,8,4,12,10],[8,7,14,11,4,6],[14,13,4,10,8,11],
 [7,12,4,8,11,5],[4,7,8,14,5,10],[6,7,5,9,4,13]
]
let houses=[],visibleHomes=[],wallPaint,fallPaint,veilPaint
const projected=new T.MeshBasicMaterial({color:0x2e245b,transparent:true,opacity:.32,depthWrite:false})
function masonry(){
 if(wallPaint)return
 const map=districtAtlas()
 wallPaint=new T.MeshLambertMaterial({map,flatShading:true})
 fallPaint=wallPaint.clone()
 veilPaint=new T.MeshLambertMaterial({map,flatShading:true,depthWrite:true,transparent:true,opacity:1})
 sightLines(veilPaint)
 for(const p of [wallPaint,fallPaint,veilPaint])p.userData.sunlit=true
}
const paintUV=Array.from({length:56},(_,i)=>[i%32*64+26,1664+Math.floor(i/32)*32+14,8,4])
const tileUV=Array.from({length:16},(_,i)=>[128*i+2,1890,124,124])
function skinUV(k,width,height,seed){
 if(k<0){
  return [((seed%8)*256)+2,1730,252,155]
 }
 const n=clamp(Math.round(width/(k<4?3:3.4)),1,8),m=clamp(Math.round(height/3.22),1,8)
 const u=64*(seed%(9-n))
 return [(k%4)*512+u+1,Math.floor(k/4)*416+1,64*n-2,m*52-2]
}
// Local-space volumes share a single draw call per building. The walls,
// window bays, roof, canopy and service gear all ride the same rigid body.
function houseMesh(o){
 masonry()
 const pos=[],uv=[],faces=[]
 const W=o.w,D=o.depth,H=o.h,K=o.key,mn=Math.min(W,D),seed=K>>>5
 const tone=quarters[arena][(K>>>14)%6],glass=o.high?([0,3,0,2,1,3,0,1][seed%8]):tone
 const rim=o.high?8:(tone%3===0?0:1),accent=[16,17,18,19,20,22,23][(K>>>19)%7]
 const roof=tileUV[seed%6],capColor=40+tone
 let top=0
 function vert(x,y,z,u,v){
  pos.push(x,y,z);uv.push(u/2048,1-v/2048)
  if(y>top)top=y
 }
 function loop(w,d,cut=0,n=0,x=0,z=0,yaw=0){
  const a=w*.5,b=d*.5,k=Math.min(w,d)*cut,p=[]
  if(n)for(let i=0;i<n;i++)p.push([Math.cos(TAU*i/n)*a,Math.sin(TAU*i/n)*b])
  else if(k)p.push([-a+k,-b],[a-k,-b],[a,-b+k],[a,b-k],[a-k,b],[-a+k,b],[-a,b-k],[-a,-b+k])
  else p.push([-a,-b],[a,-b],[a,b],[-a,b])
  const co=Math.cos(yaw),si=Math.sin(yaw)
  return p.map(([i,j])=>[x+i*co+j*si,z-i*si+j*co])
 }
 function cover(p,y,tex){
  const [u,v,w,h]=typeof tex==='number'?paintUV[tex]:tex
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity
  for(let [x,z] of p){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
  const a=pos.length/3
  for(let [x,z] of p)vert(x,y,z,u+(x-x0)*w/Math.max(.001,x1-x0),v+(z-z0)*h/Math.max(.001,z1-z0))
  for(let j=1;j<p.length-1;j++)faces.push(a,a+j+1,a+j)
 }
 function side(p,q,y,Y,tex,wall){
  for(let i=0;i<p.length;i++){
   const j=(i+1)%p.length,[x,z]=p[i],[xx,zz]=p[j],b=pos.length/3
   const width=Math.hypot(x-xx,z-zz)
   const use=wall!=null&&width>(o.round?.45:1.28)
   const target=use?skinUV(wall,width,Y-y,(K+i)%65521):(typeof tex==='number'?paintUV[tex]:tex)
   const [u,v,w,h]=target
   vert(x,y,z,u,v+h);vert(q[i][0],Y,q[i][1],u,v)
   vert(q[j][0],Y,q[j][1],u+w,v);vert(xx,y,zz,u+w,v+h)
   faces.push(b,b+1,b+2,b,b+2,b+3)
  }
 }
 function slab(p,y,Y,c,roof=c,wall=null,q=p){
  side(p,q,y,Y,c,wall)
  if(roof!==null)cover(q,Y,roof)
 }
 function block(x,y,z,w,h,d,c,roof=c,yaw=0){
  slab(loop(w,d,0,0,x,z,yaw),y,y+h,c,roof)
 }
 function tube(x,y,z,w,h,d,c,roof=c,n=10){
  slab(loop(w,d,0,n,x,z),y,y+h,c,roof)
 }
 const round=o.round?16:0,cut=o.clipped
 const plan=(s=1,shift=0)=>loop(s*W,s*D,cut,round,shift,0)
 const plinth=plan(1),base=plan(.964),zoning=H>13
 const ledge=clamp(.042*mn,.18,.46)
 const lobby=Math.min(H*.54,zoning?4.3:3.05)
 let crown=.944,wallTop=H,upperWidth=.87
 const deco=o.high&&K%4===0&&!o.round
 const gable=!o.high&&!o.landmark&&H<15.5&&D<18&&(arena===14||arena===13||arena===11||K%10===4)
 const mansard=!gable&&!o.high&&mn>5&&H>6.5&&(arena===1||arena===10||arena===0||K%8===5)
 const tower=o.name==='Calgary Tower',hall=o.name==='Toronto City Hall'
 slab(plinth,.02,.32,3,2)
 slab(base,.31,lobby,5,null,-1)
 slab(plinth,lobby-.18,lobby+.19,o.high?12:capColor,rim)
 if(tower){
  const w=mn*.39
  tube(0,lobby,0,w,H-lobby-5,w,2,1,16)
  slab(loop(w,w,0,16),H-10,H-6,0,1,null,loop(mn*.96,mn*.96,0,16))
  tube(0,H-6,0,mn,3.4,mn,12,2,16)
  tube(0,H-2.6,0,mn*1.03,2.4,mn*1.03,16,23,24)
  tube(0,H-.2,0,mn*.94,.34,mn*.94,1,2,24)
  tube(0,H+.14,0,mn*.79,.45,mn*.79,4,16,24)
  for(let i=0;i<18;i++){
   const a=i*TAU/18
   block(mn*.446*Math.sin(a),H+.14,mn*.446*Math.cos(a),mn*.062,.4,mn*.035,13,8,a)
  }
  tube(0,H+.52,0,w,2.8,w,1,8,16)
  tube(0,H+3.28,0,w*.58,1,w*.58,11,11,16)
  tube(0,H+4,0,.68,7,.68,15)
  tube(0,H+11,0,.81,.56,.81,16)
 }else if(hall){
  slab(base,lobby,H,2,roof,11)
  const rad=mn*.32
  for(let sideSign of [-1,1])for(let j=-5;j<=5;j++){
   const a=.156*j,px=sideSign*rad*Math.cos(a),pz=rad*Math.sin(a),h=sideSign===1?30:19
   block(px,H,pz,rad*.27,h,rad*.168,2,1,-sideSign*a)
   block(px*.935,H,pz*.935,rad*.164,h-.5,rad*.157,11,38,-sideSign*a)
  }
  tube(0,H,0,rad*.91,4,rad*.91,2,15,16)
 }else{
  const body=plan(crown)
  const stepped=deco||o.high&&K%7===3
  if(stepped){
   const split=H*.62
   slab(body,lobby+.19,split,12,roof,glass)
   slab(plan(.963),split-.29,split+.23,10,8)
   crown=.74;upperWidth=.7
   slab(plan(crown),split+.23,H,12,roof,glass)
  }else{
   slab(body,lobby+.19,H,o.high?12:capColor,roof,glass)
   if(o.high&&H>18)for(let i=1;i<(H>34?3:2);i++){
    let y=mix(lobby,H,i/(H>34?3:2))
    slab(plan(.969),y-.22,y+.22,glass===0?11:12,10)
   }
  }
  const lid=plan(crown+.032)
  slab(lid,H-.18,H+.26,o.high?11:rim,roof)
  wallTop=H+.26
  if(gable||mansard){
   const eaves=plan(.995),raise=clamp(mn*(gable?.36:.24),1.35,4.18)
   const peak=gable?loop(W*.947,D*.04,cut):plan(.715)
   slab(eaves,wallTop,wallTop+raise,tileUV[10+[0,1,2,3,5][K%5]],mansard?roof:rim,null,peak)
   wallTop+=raise;upperWidth=.58
  }
  if(o.name==='Empire State Building'){
   for(let i=0;i<3;i++)slab(plan(.59-i*.139),H+4*i,H+4*(i+1),2,0,11)
   tube(0,H+12,0,1.24,13,1.24,2,15)
  }else if(/Basilique Notre-Dame|Chapelle Notre/.test(o.name)){
   for(let s of [-1,1]){
    const x=W*.295*s
    block(x,H,0,W*.214,11,D*.31,2,0)
    slab(loop(W*.242,D*.33,0,0,x),H+11,H+20,33,15,null,loop(1,1,0,0,x))
   }
  }else if(/Vancouver Law Courts|Province House|Hôtel de Ville de Montréal|Marché Bonsecours|Regina City Hall/.test(o.name)){
   const d=mn*.43
   tube(0,H,0,d,3,d,1,0,12)
   for(let j=0;j<5;j++){
    const a=j*.29
    slab(loop(d*Math.cos(a),d*Math.cos(a),0,12),H+3+d*.52*Math.sin(a),H+3+d*.52*Math.sin(a+.29),33,33,null,loop(d*Math.cos(a+.29),d*Math.cos(a+.29),0,12))
   }
   tube(0,H+3+d*.45,0,.38,5,.38,17,0,6)
  }
  if(!o.landmark&&!gable&&mn>5){
   const w=W*upperWidth,d=D*upperWidth,unit=Math.min(w,d)
   const variant=(K>>>3)%8
   const zpad=wallTop+.014
   function foot(x,z,a,b,dy=0){
    block(x+unit*.028,zpad+dy,z-unit*.026,a+.084*unit,.018,b+.076*unit,13,13)
   }
   const ph=o.high?Math.min(4.1,unit*.28):Math.min(2.35,unit*.245)
   if(variant===1&&o.high){
    tube(0,zpad,0,unit*.827,.38,unit*.827,11,tileUV[9],16)
    for(let j=0;j<4;j++)tube(Math.sin(PI/2*j)*unit*.391,zpad+.38,Math.cos(PI/2*j)*unit*.391,.35,.17,.35,16,17,6)
   }else if(variant===2&&!mansard){
    // Roof garden with a gravel path, planters and a shaded pergola.
    foot(0,0,w*.69,d*.64)
    block(0,zpad+.03,0,w*.72,.41,d*.66,34,32)
    block(w*.035,zpad+.45,0,w*.15,.042,d*.66,2,1)
    block(0,zpad+.45,d*.05,w*.72,.042,d*.105,2,1)
    for(let i of [-1,1])for(let j of [-1,1]){
     const px=i*w*.238,pz=j*d*.229,r=unit*.134
     block(px,zpad+.44,pz,r*1.3,r*.33,r*1.25,25,28)
     tube(px,zpad+.44+r*.33,pz,r*1.34,r*.66,r*1.34,i===j?34:33,i===j?34:32,7)
     tube(px,zpad+.44+r*.9,pz,r*.86,r*.23,r*.86,33,32,7)
    }
   }else if(variant===3&&o.high){
    // Stepped mechanical crown with a glazed lantern and a radio mast.
    foot(0,0,w*.54,d*.59)
    slab(loop(w*.56,d*.54,.11),zpad+.04,zpad+ph,11,2,glass)
    slab(loop(w*.598,d*.58,.11),zpad+ph,zpad+ph+.32,13,8)
    tube(0,zpad+ph+.32,0,unit*.24,.7,unit*.24,11,10,12)
    tube(0,zpad+ph+.95,0,.29,4.54,.29,8,15,6)
    tube(0,zpad+ph+5.42,0,.46,.43,.46,16,17,6)
   }else if(variant===6&&unit>6.5){
    // Three ridges of factory skylights.
    foot(0,0,w*.7,d*.56)
    block(0,zpad+.05,0,w*.716,.36,d*.58,13,5)
    for(let j=-1;j<=1;j++){
     const x=w*.224*j
     slab(loop(w*.19,d*.53,0,0,x,0),zpad+.4,zpad+1.3,10,tileUV[7],null,loop(w*.174,d*.46,0,0,x,0))
    }
   }else{
    const x=w*.17*(K%2?-1:1),z=d*.124
    foot(x,z,w*.42,d*.37)
    slab(loop(w*.413,d*.36,.064,0,x,z),zpad+.034,zpad+ph,o.high?11:capColor,rim,o.high?glass:(unit>6.1?tone:null))
    block(x,zpad+ph,z,w*.442,.16,d*.391,rim,o.high?2:1)
    if(o.high&&unit>7.1){
     for(let j of [-1,1]){
      const px=x+j*.092*w
      block(px+.17,zpad+ph+.17,z-.13,.156*unit,.044,.16*unit,13,13)
      block(px,zpad+ph+.21,z,.145*unit,.45,.145*unit,3,tileUV[6])
     }
    }
    if(variant===5||variant===0){
     foot(-x*1.13,-d*.123,w*.268,d*.42,.008)
     block(-x*1.13,zpad+.05,-d*.123,w*.268,.38,d*.424,12,tileUV[7])
    }
   }
  }
 }
 const midIndex=faces.length,midVertex=pos.length/3
 // Wall projections and roof equipment are cached for all close passes.
 if(!tower&&!hall){
  if(!gable&&!mansard){
   const band=plan(crown+.032),inner=plan(Math.max(.5,crown+.032-.52/mn))
   const above=H+clamp(.043*mn,.44,.88)
   side(band,band,H+.26,above,rim,null)
   for(let i=0;i<band.length;i++){
    const j=(i+1)%band.length
    cover([band[i],band[j],inner[j],inner[i]],above,15)
   }
   side([...inner].reverse(),[...inner].reverse(),H+.26,above,3,null)
  }
  if(!o.landmark&&mn>4.5){
   const u=clamp(mn*.12,.7,2.35),w=upperWidth*W,d=upperWidth*D
   if(gable||mansard){
    block(W*.23,wallTop-.95,-.02,.8,2,.96,26,rim)
    block(W*.23,wallTop+1,-.02,1.06,.17,1.12,4,3)
    if(mansard&&W>10)for(let i=-1;i<=1;i++){
     block(i*W*.23,wallTop-1.72,D*.391,1.26,1.34,1.54,2,rim)
     block(i*W*.23,wallTop-1.55,D*.391+.785,.91,.85,.06,11)
    }
   }else{
    let v=(K>>>3)%8
    if(v!==1&&v!==2&&v!==3&&v!==6){
     for(let j=0;j<2;j++)block((j-.5)*u*1.08,wallTop+.04,-d*.31,u,.58*u,u,3,tileUV[6])
     if(v===4&&mn>10){
      const x=w*.245
      block(x,wallTop,-d*.145,2.52,1.86,2.6,5)
      tube(x,wallTop+1.86,-d*.145,3.42,3.1,3.42,25,25)
      for(let j of [2.17,4.34])tube(x,wallTop+j,-d*.145,3.5,.21,3.5,5,5)
      slab(loop(3.84,3.84,0,10,x,-d*.145),wallTop+4.96,wallTop+6.12,13,3,null,loop(.35,.35,0,10,x,-d*.145))
     }else if(v===0&&o.high){
      const x=w*.235
      tube(x,wallTop,-d*.18,.27,6.2,.27,1,1,6)
      for(let b of [3.76,5.13])block(x,wallTop+b,-d*.18,1.97,.104,.14,2,15)
      tube(x,wallTop+6.14,-d*.18,.36,.38,.36,16,16,6)
     }
    }
   }
  }
  if(o.high&&!o.round&&K%3!==1&&mn>6.2){
   // Articulated vertical mullions on the curtain wall.
   const set=deco||K%7===3,level=set?H*.62:H
   const verticals=(scale,y,z)=>{
    const a=scale*W*.5,b=scale*D*.5,c=scale*mn*cut
    const n=Math.max(1,Math.min(6,Math.round((a-c)*.43)))
    const k=Math.max(1,Math.min(6,Math.round((b-c)*.43)))
    for(let side of [-1,1]){
     for(let i=0;i<=n;i++)block((2*i/n-1)*(a-c-.084),y,side*b,.176,z-y,.238,K%2?9:11,8)
     for(let i=0;i<=k;i++)block(side*a,y,(2*i/k-1)*(b-c-.084),.24,z-y,.176,K%2?9:11,8)
    }
   }
   verticals(.944,lobby+.19,level-.17)
   if(set)verticals(.74,level+.22,H-.17)
  }
  if(!o.round){
   // Ground-floor shop awnings, arcade pillars and balconies.
   const count=Math.min(4,Math.max(1,Math.round(W/6)))
   const width=(1-2*cut)*W*.97
   for(let s of [-1,1]){
    if(!o.high&&W>4){
     for(let j=0;j<count;j++){
      const px=width*((j+.5)/count-.5)
      block(px,lobby*.73,s*(D*.472+.36),width/count*.94,.27,1.38,accent,K%3===1?tileUV[8]:accent)
      block(px,lobby*.73-.22,s*(D*.472+1.01),width/count*.94,.29,.16,accent)
     }
     if(K%4===1&&H>10&&width>4){
      for(let l=1;l<=Math.min(4,Math.floor((H-lobby)/3.15));l++){
       let y=lobby+l*(H-lobby)/(Math.floor((H-lobby)/3.15)+1)
       block(0,y,s*.498*D,width*.56,.23,1.19,rim,1)
       block(0,y+.23,s*(.498*D+.48),width*.54,.65,.13,13,0)
      }
     }
    }else if(o.high&&W>5){
     const m=Math.min(6,Math.ceil(width/4))
     for(let j=0;j<=m;j++)block(width*(j/m-.5),.26,s*.484*D,.29,lobby,.34,2,rim)
     if(K%3===0)block(0,lobby-.53,s*.515*D,width*.58,.17,1.98,11,10)
    }
   }
   if(mn>6&&!o.high){
    for(let s of [-1,1])block(s*(W*.484+.22),lobby*.78,0,1.34,.235,D*.64,accent,K%3===1?tileUV[8]:accent)
   }
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.setIndex(faces);geometry.computeVertexNormals()
 geometry.userData.mid=midIndex;geometry.userData.midVertex=midVertex
 const mesh=new T.Mesh(geometry,wallPaint)
 mesh.angle=Math.atan2(-o.dy,o.dx)
 // A solid projected silhouette has no doubled alpha from overlapping roofs.
 const xz=o.local.map(([u,v])=>[u,v])
 const shape=new T.BufferGeometry()
 let shades=[],tri=[]
 for(let layer of [0,1])for(let [x,y] of xz)shades.push(x,layer,y)
 const n=xz.length
 for(let j=1;j<n-1;j++)tri.push(n,n+j+1,n+j)
 for(let j=0;j<n;j++){
  const k=(j+1)%n;tri.push(j,n+j,n+k,j,n+k,k)
 }
 shape.setAttribute('position',new T.Float32BufferAttribute(shades,3))
 shape.setIndex(tri);shape.computeVertexNormals()
 const shade=new T.Mesh(shape,projected)
 shade.matrixAutoUpdate=false;shade.frustumCulled=false;shade.renderOrder=-8
 mesh.shade=shade;mesh.peak=top
 world.add(mesh,shade)
 houses[o.bi]=mesh
 return mesh
}
// Keep a rigid transform even when the pivot and angular speed change.
let inGallery=false,viewSin=.76,viewSinYaw=0,viewCosYaw=1
function building9(o){
 const f=o.body,x=f?f.x:o.x,y=f?f.y:o.y,z=f?f.z:0
 const dx=x-focusX,dy=y-focusY,hh=fieldHeight*.5,hw=hh*W/H
 const sx=dx*viewCosYaw-dy*viewSinYaw,sy=dx*viewSinYaw+dy*viewCosYaw
 const height=o.h+(o.landmark?32:6.7),swing=f?Math.sin(f.angle)*height:0
 const pad=o.extent+1.1+swing
 if(Math.abs(sx)>hw+pad+height*.54||sy*viewCos>hh+height*viewSin+pad||sy*viewCos< -hh-pad-height*.27)return
 const m=houses[o.bi]||houseMesh(o)
 m.visible=true;visibleHomes.push(m)
 m.position.set(x,z,y);m.rotation.set(0,m.angle,0)
 if(f){
  loadAxis.set(f.ny,0,-f.nx)
  loadRot.setFromAxisAngle(loadAxis,f.angle)
  m.quaternion.premultiply(loadRot)
 }
 let occludes=false
 if(!inGallery&&!f?.captured){
  const halfX= Math.abs(o.dx*viewCosYaw-o.dy*viewSinYaw)*o.w*.5+
               Math.abs(o.dy*viewCosYaw+o.dx*viewSinYaw)*o.depth*.5
  const halfY= Math.abs(o.dy*viewCosYaw+o.dx*viewSinYaw)*o.w*.5+
               Math.abs(o.dx*viewCosYaw-o.dy*viewSinYaw)*o.depth*.5
  for(const a of actors)if(alive(a)){
   let u=x-a.x,v=y-a.y
   const across=Math.abs(u*viewCosYaw-v*viewSinYaw),ahead=u*viewSinYaw+v*viewCosYaw
   const radius=a.d*(a.i?.70:.72)+(a.i?1.25:3.5)
   if(across>halfX+radius||ahead< -halfY-radius*1.26||ahead>halfY+m.peak*viewSin/viewCos+radius*1.26)continue
   occludes=true;break
  }
 }
 m.material=f?.captured?fallPaint:occludes?veilPaint:wallPaint
 m.renderOrder=occludes?19:0
 const g=m.geometry,close=fieldHeight<(glCtx?165:118)||f?.captured||o.landmark
 g.setDrawRange(0,close?g.index.count:g.userData.mid)
 const h=Math.max(0,z+o.h*(f?Math.cos(f.angle):1))
 m.shade.visible=h>.1
 if(m.shade.visible){
  const t=f?h*Math.tan(f.angle):0
  m.shade.matrix.set(1,h*.46+(f?t*f.nx:0),0,x, 0,.0001,0,.017, 0,-h*.33+(f?t*f.ny:0),1,y, 0,0,0,1)
  m.shade.matrixWorldNeedsUpdate=true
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
 if(o.p){building9(o);return}
 const t=fall?fall.t:0,a=fall?.a,ratio=o.s/zoom
 let x=o.x,y=o.y
 const settle=t*t*(3-2*t)
 if(fall){
  const slip=t
  const remaining=1-slip*slip*(3-2*slip),spin=fall.turn*t*.62
  x=a.x+(fall.rx*Math.cos(spin)-fall.ry*Math.sin(spin))*remaining
  y=a.y+(fall.rx*Math.sin(spin)+fall.ry*Math.cos(spin))*remaining
 }
 const shrink=1-t**4,tilt=fall?fall.pitch*settle:o.hit*.28
 if(!fall&&(ratio<(glCtx?.0025:.003)||Math.abs(x-focusX)>fieldHeight*(1+W/H)+o.s||Math.abs(y-focusY)>fieldHeight*(1+W/H)+o.s))return
 // Exact orthographic bounds on the ground plane before touching Three.
 // Falling objects still use their full 3D trajectory.
 let margin=ratio*3+.04
 if(!fall){
  const dx=x-focusX,dy=y-focusY,pad=fieldHeight*(margin+.001)*.5
  if(Math.abs(dx*viewCosYaw-dy*viewSinYaw)>fieldHeight*.5*W/H+pad||
     Math.abs((dx*viewSinYaw+dy*viewCosYaw)*viewCos)>fieldHeight*.5+pad)return
 }
 let z=fall?fall.z:0
 proj.set(x,z,y).project(camera)
 if(proj.z>1||proj.z< -1||Math.abs(proj.x)>1+margin*H/W||Math.abs(proj.y)>1+margin)return
 let h=Math.max(.022,.00013*zoom),lod=ratio>(glCtx?.012:.031)?0:ratio>(glCtx?.008:.016)?1:2
 if(!fall&&cityBudget.level>=2&&ratio<.018)lod=Math.min(2,lod+1)
 let turn=o.angle+(fall?fall.turn*settle:0)
 at(x,z+h,y,shrink*o.s,turn,fall?0:tilt)
 if(fall){
  loadAxis.set(Math.cos(fall.axis),0,-Math.sin(fall.axis))
  loadRot.setFromAxisAngle(loadAxis,tilt)
  root.quaternion.premultiply(loadRot)
  root.updateMatrix()
 }
 if(!fall&&(lod<2||o.type==='person'&&ratio>.009))cast(o)
 street(o,lod,anim)
}
function initScene(){
 sizeScene()
 for(let m of houses)if(m){world.remove(m,m.shade);m.geometry.dispose();m.shade.geometry.dispose()}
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
 let view=lobby?.81:arena===2?.723:.765
 inGallery=lobby;viewSin=view
 viewCos=Math.sqrt(1-view*view)
 viewYaw=.485+(lobby?.14*Math.sin(anim*.10):0)
 viewSinYaw=Math.sin(viewYaw);viewCosYaw=Math.cos(viewYaw)
 let dist=lobby?(arena===2?118:101)+4*Math.cos(anim*.2):(42+d*3.29)*Math.max(.94,Math.min(1.46,H/W*.615))
 focusX=player.x+(lobby?Math.sin(anim*.14)*8+4:0)
 focusY=player.y+(lobby?Math.cos(anim*.14)*6+5:0)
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
 visibleHomes.length=0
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
 for(const f of loads)if(f.captured)building9(f.o)
 for(let f of falls)if(f.o.s>zoom*.00135)model(f.o,f)
 for(let p of sparks){
  const fade=Math.min(1,p.t*8)
  at(p.x,p.z,p.y,p.w*fade,9*p.t,17*p.t)
  if(p.dust)part(3,0,0,0,1.55,1.18,1.5,p.color)
  else if(p.dust===false)box(0,0,0,1.36,.49,.96,p.color)
  else part(13,0,0,0,1,.74,1,p.color)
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
 updateSight()
 renderer.render(world,camera)
}
