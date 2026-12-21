import * as T from './three.js'

const clamp=x=>Math.min(255,Math.max(0,x)), pack=(r,g,b)=>0xff000000|clamp(r)|clamp(g)<<8|clamp(b)<<16
const blend=(a,b,k)=>pack((a&255)*(1-k)+(b&255)*k,(a>>>8&255)*(1-k)+(b>>>8&255)*k,(a>>>16&255)*(1-k)+(b>>>16&255)*k)
const convert=c=>pack(c>>>16,c>>>8&255,c&255)

// CPU renderer for browsers without a hardware or software WebGL context.
// Perspective depth is interpolated as reciprocal distance, with the ground
// solved separately so that the near plane never cuts out a paving slab.
export class Soft {
 constructor(canvas,zone){
  this.canvas=canvas;this.domElement=canvas
  this.ctx=canvas.getContext('2d',{alpha:false})
  this.zone=zone
  this.pool=new Float32Array(3*256*256)
  this.bounds=new WeakMap()
  this.clip=new Float64Array(12)
  this.frustum=new T.Frustum()
  this.clouds=new Float32Array(2048)
  for(let i=0;i<2048;i++){
   const a=Math.PI*i/1024
   this.clouds[i]=Math.sin(a*4)+.55*Math.sin(a*13)+.28*Math.sin(a*41)+.17*Math.sin(a*117)
  }
 }
 setSize(width,height){
  const s=Math.min(1,Math.sqrt((this.limit||291000)/(width*height)))
  const W=this.w=this.canvas.width=Math.round(width*s),H=this.h=this.canvas.height=Math.round(height*s)
  this.frame=this.ctx.createImageData(W,H);this.pix=new Uint32Array(this.frame.data.buffer)
  this.z=new Float32Array(W*H)
 }
 dispose(){
  this.pix=this.frame=this.z=this.tiles=this.pave=this.clouds=this.day=this.night=this.ceiling=this.pool=this.floorMesh=null
 }
 ground(mesh){
  const p=mesh.geometry.attributes.position.array,tex=mesh.material.map.image
  // Each 1 m column carries a bit per occupied floor. The deck directly
  // above the camera is a solid ceiling except where the plans cut a shaft.
  this.tiles=new Uint8Array(512*512)
  this.levels=0
  for(let i=0;i<p.length;i+=18){
   const x0=p[i]+256,x1=p[i+6]+256,layer=Math.round(p[i+1]/6)
   const bit=1<<layer
   this.levels|=bit
   for(let j=p[i+2]+256;j<p[i+8]+256;j++)
    for(let x=x0;x<x1;x++)this.tiles[(j<<9)+x]|=bit
  }
  const data=tex.getContext('2d').getImageData(0,0,768,768).data
  this.pave=new Uint8Array(768*768)
  this.day=new Uint32Array(768*768)
  this.night=new Uint32Array(768*768)
  this.ceiling=new Uint32Array(768*768)
  for(let i=0;i<this.pave.length;i++){
   const r=data[4*i],g=data[4*i+1],b=data[4*i+2]
   this.pave[i]=r
   this.day[i]=pack(.91*r,.91*g,.96*b+5)
   this.night[i]=this.zone===1?pack(.38*r,.43*g,.56*b+5):pack(.17*r,.2*g,.29*b+3)
   this.ceiling[i]=pack(.26*r,.25*g,.3*b+3)
  }
 }
 // Floor diffuse irradiance plus streaks on the camera-to-flame axis.
 lights(scene,camera){
  this.dark=!!scene.userData.interior
  this.lamps=scene.userData.lamps||[]
  this.frustum.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  const {pool,cam}=this
  pool.fill(0)
  this.left=Math.round(cam.x*8)-128
  this.top=Math.round(cam.z*8)-128
  for(const l of this.lamps){
   const x=l.x*8-this.left,z=l.z*8-this.top
   const dist=Math.hypot(cam.x-l.x,cam.z-l.z)+.001
   const dx=(cam.x-l.x)/dist,dz=(cam.z-l.z)/dist
   const floor=Math.max(0,Math.min(2,Math.floor(l.y/6)))
   const base=floor<<16,height=Math.max(.22,l.y-6*floor)
   const center=dist*height/(Math.max(.2,cam.y-6*floor)+height+.01)
   const gain=1/(.91+.059*height*height)
   for(let j=Math.max(0,z-60|0);j<Math.min(z+60,256);j++){
    for(let i=Math.max(0,x-60|0);i<Math.min(x+60,256);i++){
     const a=(i-x)/8,b=(j-z)/8
     const across=a*dz-b*dx,along=a*dx+b*dz-center
     const falloff=Math.max(0,1-(a*a+b*b)/55)
     pool[base+j*256+i]+=gain*falloff*(118/(1+.7*(a*a+b*b))+222/(1+27*across*across+.85*along*along))
    }
   }
  }
 }
 environment(camera){
  const {w,h,pix,z,pave,tiles,zone,fx,fy,haze,clouds,levels,day,night,ceiling}=this
  const e=camera.matrixWorld.elements,cam=camera.position
  const hi=convert([0x1b3049,0x162e42,0x673543,0x0c061d,0x210e1a,0x282736][zone])
  const sun=convert([0xffae51,0xb9ecff,0xff8134,0xba69ff,0xff5321,0xffebb8][zone])
  let point=new T.Vector3(.13,.15,-1).add(cam).project(camera)
  const cx=(1+point.x)*w*.5,cy=(1-point.y)*h*.5,rad=(zone===5?.11:.093)*fy
  const eclipse=zone===0||zone===5||zone===4
  const disc=point.z<1&&zone!==3
  const tilt=Math.floor(Math.atan2(e[8],e[10])*326)
  const planes=new Float64Array(3),layers=new Int8Array(3)
  const dx=e[0]/fx,dz=e[2]/fx
  for(let j=0,k=0;j<h;j++){
   const u=(h*.5-j-.5)/fy,vy=u*e[5]-e[9],vz=u*e[6]-e[10],vx=u*e[4]-e[8]
   const color=blend(haze,hi,1-Math.exp(-Math.abs(vy)*(vy>0?4.3:2.15)))
   const veil=blend(hi,haze,.24)
   const yy=(j-cy)/rad
   let rx=vx-dx*(w*.5-.5),rz=vz-dz*(w*.5-.5)
   // At a fixed screen row all plane depths are shared. Test positive
   // intersections nearest first, with the reverse order for upward rays.
   const upward=vy>0
   let count=0
   for(let layer=upward?0:2;layer>=0&&layer<3;layer+=upward?1:-1){
    if(!(levels&(1<<layer)))continue
    const d=(6*layer-cam.y)/vy
    if(d>.04&&d<154){layers[count]=layer;planes[count++]=d}
   }
   for(let i=0;i<w;i++,k++,rx+=dx,rz+=dz){
    let a,b,dist=0,hit=0,mask=0
    for(let n=0;n<count;n++){
     const d=planes[n]
     a=cam.x+d*rx;b=cam.z+d*rz
     if(a< -256||a>=256||b< -256||b>=256)continue
     mask=tiles[(Math.floor(b+256)<<9)+Math.floor(a+256)]
     if(mask&(1<<layers[n])){dist=d;hit=layers[n];break}
    }
    if(dist){
     z[k]=1/dist
     // Canvas textures are flipped on upload. Keep the three deck materials
     // and 6 m tiling identical to the WebGL path, including their colour.
     const uv=(Math.floor(128*a)+33792)%768+((Math.floor(-128*b)+33792)%768)*768
     const sheltered=this.dark||zone===1&&hit<2||!!(mask>>(hit+1))
     const tone=(upward?ceiling:sheltered?night:day)[uv]
     const X=a*8-this.left,Y=b*8-this.top
     let light=0
     if(X>=0&&Y>=0&&X<255&&Y<255){
      const floor=upward?Math.max(0,hit-1):hit
      const t=(floor<<16)+(Y|0)*256+(X|0),x=X%1,y=Y%1,F=this.pool
      light=((F[t]*(1-x)+F[t+1]*x)*(1-y)+(F[t+256]*(1-x)+F[t+257]*x)*y)*Math.max(0,pave[uv]-28)/95
      if(upward)light*=.39
     }
     const c0=dist<=4?tone:blend(tone,haze,Math.min(1,(dist-4)*.008))
     pix[k]=light<1?c0:pack((c0&255)+light,(c0>>>8&255)+light*.52,(c0>>>16&255)+light*.16)
     continue
    }
    let col=color
    if(vy>.01){
     const cl=clouds[(i+tilt*2+j)&2047]*.21+clouds[(i*4+j*21+tilt*4)&2047]*.08+clouds[(j*7+tilt)&2047]*.17
     if(cl>.14)col=blend(color,veil,(cl-.14)*Math.min(.72,vy*5))
    }
    if(disc){
     const xx=(i-cx)/rad,r=Math.sqrt(xx*xx+yy*yy)
     if(eclipse&&r<.985)col=blend(0xff12101a,sun,Math.max(0,(r-.88)*1.57))
     else {
      const v=1/(1+r*r*.35)
      col=blend(col,sun,v)
      if(r<1.7)col=blend(col,0xffdbfaff,Math.max(0,1-Math.sqrt(Math.max(0,r-.99))*1.5))
     }
    }
    pix[k]=col
   }
  }
 }
 // Sort in screen space and walk both edges in scanline order.
 triangle(x0,y0,z0,x1,y1,z1,x2,y2,z2,c,alpha){
  let t
  if(y0>y1){t=x0;x0=x1;x1=t;t=y0;y0=y1;y1=t;t=z0;z0=z1;z1=t}
  if(y1>y2){t=x1;x1=x2;x2=t;t=y1;y1=y2;y2=t;t=z1;z1=z2;z2=t}
  if(y0>y1){t=x0;x0=x1;x1=t;t=y0;y0=y1;y1=t;t=z0;z0=z1;z1=t}
  const {w,h,pix,z}=this
  const start=Math.max(0,Math.ceil(y0)),end=Math.min(h,Math.ceil(y2))
  if(end<=start)return
  const x02=(x2-x0)/(y2-y0),z02=(z2-z0)/(y2-y0)
  const x01=(x1-x0)/(y1-y0),x12=(x2-x1)/(y2-y1)
  const grad=(z1-z0-z02*(y1-y0))/(x1-x0-x02*(y1-y0))
  for(let j=start;j<end;j++){
   let a=x0+x02*(j-y0),b=j<y1?x0+x01*(j-y0):x1+x12*(j-y1)
   let x=Math.max(0,Math.ceil(Math.min(a,b))),last=Math.min(w,Math.ceil(Math.max(a,b)))
   let d=z0+z02*(j-y0)+grad*(x-a)
   for(let k=j*w+x;k<j*w+last;k++,d+=grad){
    if(d<=z[k])continue
    if(alpha<1)pix[k]=blend(pix[k],c,alpha)
    else if(this.brick&&d>.059){
      const v=this.view,m=this.cam,u=(k-j*w-w*.5)/this.fx,l=(h*.5-j)/this.fy
      const X=m.x+(v[0]*u+v[4]*l-v[8])/d,Y=m.y+(v[1]*u+v[5]*l-v[9])/d,Z=m.z+(v[2]*u+v[6]*l-v[10])/d
      let light=0
      for(let i=0;i<Math.min(5,this.lamps.length);i++){
        let o=this.lamps[i],dx=o.x-X,dy=o.y-Y,dz=o.z-Z,a=dx*dx+dy*dy+dz*dz
        if(a<30)light+=211/(.68+a*1.08)*(1-a/30)
      }
      const m1=(Math.floor((X+Z)*113)+15360)%768,m2=(Math.floor(Y*97)+7680)%768
      const rough=.73+.0032*(this.pave?.[m2*768+m1]||82),lum=light*(c&255)*.032
      pix[k]=pack(((c&255)+lum)*rough,((c>>>8&255)+lum*.461)*rough,((c>>>16&255)+lum*.144+4)*rough)
      z[k]=d
    }else{pix[k]=c;z[k]=d}
   }
  }
 }
 // A rail or overhead beam can straddle the eye plane when walking
 // underneath it. Clip before rasterising to avoid painting across a deck.
 clipped(A,B,C,color,alpha){
  const {b,clip:p}=this,mx=this.w*.5,my=this.h*.5
  let prev=C,at=0
  for(let n=0;n<3;n++){
   const cur=n===0?A:n===1?B:C
   const d=b[prev+2],f=b[cur+2]
   if((d<.04)!==(f<.04)){
    const u=(.04-d)/(f-d),k=(1-u)*Math.max(.04,d)*25,l=u*Math.max(.04,f)*25
    p[at++]=mx+(b[prev]-mx)*k+(b[cur]-mx)*l
    p[at++]=my+(b[prev+1]-my)*k+(b[cur+1]-my)*l
    p[at++]=25
   }
   if(f>=.04){p[at++]=b[cur];p[at++]=b[cur+1];p[at++]=1/f}
   prev=cur
  }
  for(let i=3;i+5<at;i+=3)this.triangle(p[0],p[1],p[2],p[i],p[i+1],p[i+2],p[i+3],p[i+4],p[i+5],color,alpha)
 }
 draw(o){
  const g=o.geometry,m=o.material,skin=o.isSkinnedMesh,attr=g.attributes,arr=attr.position.array,si=attr.skinIndex?.array
  const normal=attr.normal?.array,col=m.vertexColors&&attr.color?.array,idx=g.index?.array
  if(!normal||!m.color||m.opacity<.015)return
  if(o.frustumCulled&&!skin&&!this.frustum.intersectsObject(o))return
  this.brick=!!(this.dark&&m.normalMap)
  const base=o.matrixWorld.elements,cam=this.cam
  const d2=(base[12]-cam.x)**2+(base[14]-cam.z)**2
  if(d2>46**2&&skin)return
  let chunks
  if(!idx&&!skin&&arr.length>5000&&o.matrixWorld.equals(this.unit??=new T.Matrix4())){
   chunks=this.bounds.get(g)
   if(!chunks){
    chunks=[]
    for(let i=0;i<arr.length;i+=432)chunks.push({box:new T.Box3().setFromArray(arr.subarray(i,i+432))})
    this.bounds.set(g,chunks)
   }
   for(const c of chunks)c.hide=!this.frustum.intersectsBox(c.box)||c.box.distanceToPoint(cam)>(this.dark?(this.zone===1?37:cam.z>11?36:59):118)
  }
  if(skin)o.skeleton.update()
  const mat=skin?o.skeleton.boneMatrices:base
  if(!this.b||this.b.length<arr.length)this.b=new Float32Array(arr.length)
  const b=this.b,{w,h,fx,fy,view:v}=this
  const end=idx?arr.length:Math.min(g.drawRange.count*3,arr.length)
  for(let i=0,j=0;i<end;i+=3,j+=4){
   if(chunks&&i%432===0&&chunks[i/432].hide){i+=429;continue}
   let k=skin?si[j]<<4:0
   const x=arr[i],y=arr[i+1],z=arr[i+2]
   const X=mat[k]*x+mat[k+4]*y+mat[k+8]*z+mat[k+12]-cam.x
   const Y=mat[k+1]*x+mat[k+5]*y+mat[k+9]*z+mat[k+13]-cam.y
   const Z=mat[k+2]*x+mat[k+6]*y+mat[k+10]*z+mat[k+14]-cam.z
   const f=-(v[8]*X+v[9]*Y+v[10]*Z),p=1/Math.max(.04,f)
   b[i]=w*.5+fx*p*(v[0]*X+v[1]*Y+v[2]*Z)
   b[i+1]=h*.5-fy*p*(v[4]*X+v[5]*Y+v[6]*Z)
   b[i+2]=f
  }
  const count=Math.min(g.drawRange.count,idx?idx.length:arr.length/3)
  for(let i=0;i<count;i+=3){
   if(chunks&&i%144===0&&chunks[i/144].hide){i+=141;continue}
   const A=(idx?idx[i]:i)*3,B=(idx?idx[i+1]:i+1)*3,C=(idx?idx[i+2]:i+2)*3
   const f=b[A+2],q=b[B+2],r=b[C+2]
   if(f<.04&&q<.04&&r<.04||f>125&&q>125&&r>125)continue
   const x=b[A],y=b[A+1],j=b[B],k=b[B+1],l=b[C],n=b[C+1]
   if(x<0&&j<0&&l<0||x>w&&j>w&&l>w||y<0&&k<0&&n<0||y>h&&k>h&&n>h)continue
   const area=(j-x)*(n-y)-(k-y)*(l-x)
   if((m.side===T.FrontSide? -area:Math.abs(area))<.24)continue
   const offset=skin?si[(A/3)*4]<<4:0
   const a=normal[A],u=normal[A+1],c=normal[A+2]
   const nx=mat[offset]*a+mat[offset+4]*u+mat[offset+8]*c,ny=mat[offset+1]*a+mat[offset+5]*u+mat[offset+9]*c,nz=mat[offset+2]*a+mat[offset+6]*u+mat[offset+10]*c
   const norm=(area>0?-1:1)/Math.sqrt(nx*nx+ny*ny+nz*nz+.00001)
   const light=(nx*.51+ny*.66-nz*.55)*norm
   const intensity=m.isMeshBasicMaterial?1:Math.sqrt(.55+Math.max(0,light)*1.25+.21*ny*norm)*(this.dark?(skin?.65:this.brick?.247:.47):1)
   let warmth=0
   if(!this.brick&&f<24&&!m.isMeshBasicMaterial&&this.lamps.length){
    const sx=((x-w*.5)*f+(j-w*.5)*q+(l-w*.5)*r)/(3*fx)
    const sy=((h*.5-y)*f+(h*.5-k)*q+(h*.5-n)*r)/(3*fy),sz=-(f+q+r)/3
    const X=cam.x+sx*v[0]+sy*v[4]+sz*v[8],Y=cam.y+sx*v[1]+sy*v[5]+sz*v[9],Z=cam.z+sx*v[2]+sy*v[6]+sz*v[10]
    for(const lamp of this.lamps){
     const dx=lamp.x-X,dy=lamp.y-Y,dz=lamp.z-Z,d=dx*dx+dy*dy+dz*dz
     if(d<46)warmth+=Math.max(0,(dx*nx+dy*ny+dz*nz)*norm/Math.sqrt(.2+d)+.16)*(1-d/46)*156/(1+d*.39)
    }
   }
   const rim=skin?Math.max(0,1-Math.abs((nx*v[8]+ny*v[9]+nz*v[10])*norm))**4*79:0
   const R=255*Math.sqrt(m.color.r*(col?col[A]:1))*intensity+rim
   const G=255*Math.sqrt(m.color.g*(col?col[A+1]:1))*intensity+rim*.78
   const Bc=255*Math.sqrt(m.color.b*(col?col[A+2]:1))*intensity+rim*.59
   const d=(f+q+r)/3,fog=Math.min(1,Math.max(0,d-6)*.0087)
   const tint=blend(pack(R+warmth,G+warmth*.54,Bc+warmth*.21),this.haze,fog)
   const alpha=m.transparent?m.opacity:1
   if(f<.04||q<.04||r<.04)this.clipped(A,B,C,tint,alpha)
   else this.triangle(x,y,1/f,j,k,1/q,l,n,1/r,tint,alpha)
  }
 }
 render(scene,camera){
  scene.updateMatrixWorld();camera.updateMatrixWorld()
  this.view=camera.matrixWorld.elements;this.cam=camera.position
  this.fx=camera.projectionMatrix.elements[0]*this.w*.5
  this.fy=camera.projectionMatrix.elements[5]*this.h*.5
  this.haze=convert(scene.fog.color.getHex())
  const solid=[],glass=[]
  scene.traverseVisible(o=>{
   if(!o.isMesh||o.material.isShaderMaterial)return
   if(o.material.userData.walkingSurface){
    if(this.floorMesh!==o){this.ground(o);this.floorMesh=o}
   }else (o.material.transparent?glass:solid).push(o)
  })
  this.z.fill(0)
  this.lights(scene,camera)
  this.environment(camera)
  for(const m of solid)this.draw(m)
  for(const m of glass)this.draw(m)
  this.ctx.putImageData(this.frame,0,0)
 }
}
