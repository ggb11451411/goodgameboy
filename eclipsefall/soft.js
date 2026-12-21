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
  this.clouds=new Float32Array(2048)
  for(let i=0;i<2048;i++){
   const a=Math.PI*i/1024
   this.clouds[i]=Math.sin(a*4)+.55*Math.sin(a*13)+.28*Math.sin(a*41)+.17*Math.sin(a*117)
  }
 }
 setSize(width,height){
  const s=Math.min(1,Math.sqrt(291000/(width*height)))
  const W=this.w=this.canvas.width=Math.round(width*s),H=this.h=this.canvas.height=Math.round(height*s)
  this.frame=this.ctx.createImageData(W,H);this.pix=new Uint32Array(this.frame.data.buffer)
  this.z=new Float32Array(W*H)
 }
 dispose(){
  this.pix=this.frame=this.z=this.tiles=this.pave=this.clouds=null
 }
 ground(mesh){
  const p=mesh.geometry.attributes.position.array,tex=mesh.material.map.image
  this.tiles=new Uint8Array(256*512)
  for(let i=0;i<p.length;i+=18){
   const x0=Math.round(128+2*p[i]),x1=Math.round(128+2*p[i+6])
   for(let j=Math.round(384+2*p[i+2]);j<384+2*p[i+8];j++)this.tiles.fill(1,j*256+x0,j*256+x1)
  }
  this.pave=new Uint8Array(768*768)
  const data=tex.getContext('2d').getImageData(0,0,768,768).data
  for(let i=0;i<this.pave.length;i++)this.pave[i]=data[i*4]
 }
 environment(camera){
  const {w,h,pix,z,pave,tiles,zone,fx,fy,haze,clouds}=this
  const e=camera.matrixWorld.elements,cam=camera.position
  const hi=convert([0x1b3049,0x132345,0x673543,0x0c061d,0x210e1a,0x282736][zone])
  const sun=convert([0xffae51,0xc5ffff,0xff8134,0xba69ff,0xff5321,0xffebb8][zone])
  let point=new T.Vector3(.13,.15,-1).add(cam).project(camera)
  const cx=(1+point.x)*w*.5,cy=(1-point.y)*h*.5,rad=(zone===5?.11:.093)*fy
  const eclipse=zone===0||zone===5||zone===4
  const disc=point.z<1&&zone!==3
  const tilt=Math.floor(Math.atan2(e[8],e[10])*326)
  let table=new Uint32Array(256)
  const dx=e[0]/fx,dz=e[2]/fx
  for(let j=0,k=0;j<h;j++){
   const u=(h*.5-j-.5)/fy,vy=u*e[5]-e[9],vz=u*e[6]-e[10],vx=u*e[4]-e[8]
   const dist=-cam.y/vy,depth=1/dist
   const hasGround=dist>0&&dist<149&&tiles
   const f=hasGround?Math.min(1,Math.max(0,dist-4)*.008):0
   const color=blend(haze,hi,1-Math.exp(-Math.abs(vy)*(vy>0?4.3:2.15)))
   const veil=blend(hi,haze,.24)
   const yy=(j-cy)/rad
   let a=cam.x+dist*(vx-dx*w*.5),b=cam.z+dist*(vz-dz*w*.5)
   if(hasGround)for(let i=0;i<256;i++)table[i]=blend(pack(i*.91,i*.91,i*.96+5),haze,f)
   for(let i=0;i<w;i++,k++,a+=dx*dist,b+=dz*dist){
    if(hasGround&&a>-63&&a<63&&b>-191&&b<63&&tiles[(Math.floor(384+2*b)<<8)+Math.floor(128+2*a)]){
     z[k]=depth
     pix[k]=table[pave[(Math.floor(128*a)+12288)%768+((Math.floor(-128*b)+12288)%768)*768]]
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
    else{pix[k]=c;z[k]=d}
   }
  }
 }
 draw(o){
  const g=o.geometry,m=o.material,skin=o.isSkinnedMesh,attr=g.attributes,arr=attr.position.array,si=attr.skinIndex?.array
  const normal=attr.normal?.array,col=m.vertexColors&&attr.color?.array,idx=g.index?.array
  if(!normal||!m.color||m.opacity<.015)return
  const base=o.matrixWorld.elements,cam=this.cam
  const d2=(base[12]-cam.x)**2+(base[14]-cam.z)**2
  if(d2>56**2)return
  if(skin)o.skeleton.update()
  const mat=skin?o.skeleton.boneMatrices:base
  if(!this.b||this.b.length<arr.length)this.b=new Float32Array(arr.length)
  const b=this.b,{w,h,fx,fy,view:v}=this
  for(let i=0,j=0;i<arr.length;i+=3,j+=4){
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
  const count=idx?idx.length:arr.length/3
  for(let i=0;i<count;i+=3){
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
   const intensity=m.isMeshBasicMaterial?1:Math.sqrt(.55+Math.max(0,light)*1.25+.21*ny*norm)
   const rim=skin?Math.max(0,1-Math.abs((nx*v[8]+ny*v[9]+nz*v[10])*norm))**4*79:0
   const R=255*Math.sqrt(m.color.r*(col?col[A]:1))*intensity+rim
   const G=255*Math.sqrt(m.color.g*(col?col[A+1]:1))*intensity+rim*.78
   const Bc=255*Math.sqrt(m.color.b*(col?col[A+2]:1))*intensity+rim*.59
   const d=(f+q+r)/3,fog=Math.min(1,Math.max(0,d-6)*.0087)
   const tint=blend(pack(R,G,Bc),this.haze,fog)
   this.triangle(x,y,1/Math.max(.04,f),j,k,1/Math.max(.04,q),l,n,1/Math.max(.04,r),tint,m.transparent?m.opacity:1)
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
   if(o.material.map?.image?.width===768&&o.material.vertexColors){
    if(!this.tiles)this.ground(o)
   }else (o.material.transparent?glass:solid).push(o)
  })
  this.z.fill(0)
  this.environment(camera)
  for(const m of solid)this.draw(m)
  for(const m of glass)this.draw(m)
  this.ctx.putImageData(this.frame,0,0)
 }
}
