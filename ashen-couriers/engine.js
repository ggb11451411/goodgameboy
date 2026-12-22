// Compact indexed meshes shared by the GPU pipeline and the software z-buffer.
import {clamp} from './routes.js';
const sin=Math.sin,cos=Math.cos,PI=Math.PI,tau=2*PI;
const hex=c=>Array.isArray(c)?c:[c>>16,(c>>8)&255,c&255];
const mult=(c,k)=>hex(c).map((v,i)=>Math.min(255,Math.max(0,v*k+Math.max(0,1-k)*[5,7,10][i])));
const mix=(c,d,t)=>hex(c).map((v,i)=>v*(1-t)+hex(d)[i]*t);
function axes(y=0,x=0,z=0,s=1){
 const a=cos(y),b=sin(y),c=cos(x),d=sin(x),e=cos(z),f=sin(z);
 return [(a*e+b*d*f)*s,c*f*s,(a*d*f-b*e)*s,(b*d*e-a*f)*s,c*e*s,(a*d*e+b*f)*s,b*c*s,-d*s,a*c*s]
}
const vec=(m,x,y,z)=>[x*m[0]+y*m[3]+z*m[6],x*m[1]+y*m[4]+z*m[7],x*m[2]+y*m[5]+z*m[8]];
function build(fn){
 const xyz=[],idx=[],st=[],ground=[];let mat=axes(),p=[0,0,0];
 function put(x,y,z,col){
  let i=xyz.length/6; xyz.push(p[0]+mat[0]*x+mat[3]*y+mat[6]*z,p[1]+mat[1]*x+mat[4]*y+mat[7]*z,p[2]+mat[2]*x+mat[5]*y+mat[8]*z,...hex(col));return i;
 }
 function group(x,y,z,yaw,pitch,roll,s,draw){
  let old=mat,o=p,inner=axes(yaw,pitch,roll,s);
  p=vec(old,x,y,z).map((v,i)=>v+o[i]);
  mat=[...vec(old,...inner.slice(0,3)),...vec(old,...inner.slice(3,6)),...vec(old,...inner.slice(6))];
  draw();mat=old;p=o;
 }
 function face(pts,c){
  const i=xyz.length/6;
  for(let j=0;j<pts.length;j++){
   put(...pts[j],c);if(j>1)idx.push(i,i+j-1,i+j);
  }
 }
 function stone(pts,c,size=5,mode=0){
  const start=xyz.length/6;
  for(let j=0;j<pts.length;j++){
    const [x,y,z]=pts[j],i=put(x,y,z,Array.isArray(c)&&Array.isArray(c[0])?c[j]:c);
    if(mode===0&&Math.abs(y)<.055&&size===5.556)ground.push(i);
    st[2*i]=(mode===2?z:x)/size+4.125;
    st[2*i+1]=(mode===0?z:-y)/size+4;
    if(j>1)idx.push(start,i-1,i);
  }
 }
 function strip(a,b,n){
  for(let j=0;j<n;j++){let k=(j+1)%n;idx.push(a+j,b+j,a+k,b+j,b+k,a+k)}
 }
 function box(x,y,z,w,h,d,c,ch=0){
  const a=w/2,b=d/2,t=y+h/2,l=y-h/2,o=Math.min(ch,a*.9,b*.9);
  const f=o?[[a-o,b],[-a+o,b],[-a,b-o],[-a,-b+o],[-a+o,-b],[a-o,-b],[a,-b+o],[a,b-o]]:[[a,b],[-a,b],[-a,-b],[a,-b]];
  const top=f.map(([i,k])=>[x+i,t,z+k]),bottom=f.map(([i,k])=>[x+i,l,z+k]);
  face(top,mult(c,1.055));face(bottom,mult(c,.53));
  for(let i=0;i<f.length;i++){
    const j=(i+1)%f.length;let k=o?[.87,.96,1,.84,.63,.59,.65,.78][i]:[.87,1,.63,.65][i];
    face([top[i],top[j],bottom[j],bottom[i]],mult(c,k))
  }
 }
 function cyl(x,y,z,r,h,c,n=12,top=r,ratio=1){
  const upper=[],lower=[];
  for(let i=0;i<n;i++){const t=tau*i/n;upper.push([x+cos(t)*top,y+h/2,z+sin(t)*top*ratio]);lower.push([x+cos(t)*r,y-h/2,z+sin(t)*r*ratio])}
  face(upper,mult(c,1.07));face(lower,mult(c,.58));
  for(let i=0;i<n;i++){const a=(i+.5)*tau/n,j=(i+1)%n;let l=Math.max(-1,Math.min(1,(r-top)/h));
    face([upper[i],upper[j],lower[j],lower[i]],mult(c,.79+Math.sin(a-.82)*.19+.18*l))}
 }
 function orb(x,y,z,a,b,d,c,n=10,m=6){
  let first=xyz.length/6;
  for(let i=0;i<=m;i++){
   const ang=PI*(i/m-.5),cr=cos(ang),cy=sin(ang);
   for(let j=0;j<n;j++){
    const q=tau*j/n,dx=cr*cos(q),dz=cr*sin(q);
    const k=Math.max(.52,.87+cy*.22+dz*.092-dx*.145);
    put(x+a*dx,y+b*cy,z+d*dz,mult(c,k));
   }
   if(i)strip(first+(i-1)*n,first+i*n,n);
  }
 }
 function band(x,y,z,r,w,c,n=24,ratio=1){
  const a=xyz.length/6;
  for(let l of [r,r-w])for(let i=0;i<n;i++)put(x+cos(i*tau/n)*l,y,z+sin(i*tau/n)*l*ratio,c);
  strip(a,a+n,n)
 }
 function rod(a,b,r,c,n=7,rt=r){
  const [dx,dy,dz]=a.map((v,i)=>b[i]-v),len=Math.hypot(dx,dy,dz);
  group((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,Math.atan2(dx,dz),Math.acos(clamp(dy/(len||1),-1,1)),0,1,()=>cyl(0,0,0,r,len,c,n,rt))
 }
 fn({orb,band,box,cyl,face,group,rod,put,stone,strip,wear:(k,u,v)=>{st[2*k]=64+u;st[2*k+1]=v},faceIndices:(...args)=>idx.push(...args)});
 let uv=null;
 if(st.length){
  uv=new Float32Array(xyz.length/3);
  for(let j=0;j<uv.length;j+=2){uv[j]=st[j]??-1024;uv[j+1]=st[j+1]??0}
 }
 return {v:new Float32Array(xyz),i:new Uint32Array(idx),uv,ground};
}
const flagstone=typeof Image!=="undefined"?new Image():null;
if(flagstone)flagstone.src=new URL('./granite.webp',import.meta.url).href;
class Painter{
 constructor(canvas){
  this.el=canvas;
  let gl;try{gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'})}catch{}
  this.gl=gl;
  if(gl){
   const prog=gl.createProgram();
   for(let [kind,source] of [[gl.VERTEX_SHADER,`#version 300 es
    layout(location=0) in vec3 p;layout(location=1) in vec3 rgb;layout(location=2) in vec2 inUV;uniform vec2 size;out vec3 col;out vec2 uv;
    void main(){float d=1.0/p.z;gl_Position=vec4((p.xy/size*2.0-1.0)*vec2(d,-d),d*.999-.2,d);col=rgb/255.0;uv=inUV;}`],
    [gl.FRAGMENT_SHADER,`#version 300 es
    precision highp float;in vec3 col;in vec2 uv;uniform sampler2D slab;out vec4 pixel;
    void main(){
       vec3 c=col;
       if(uv.x>-512.0){vec3 a=texture(slab,uv).rgb;vec3 light=max(vec3(.18),a*3.48-.28);c*=uv.x>48.?mix(vec3(1.),light,.38):light;}
       pixel=vec4(c,1.);
    }`]]){
     const shader=gl.createShader(kind);gl.shaderSource(shader,source);gl.compileShader(shader);gl.attachShader(prog,shader);
   }
   gl.linkProgram(prog);gl.useProgram(prog);this.size=gl.getUniformLocation(prog,'size');
   gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
   gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
   for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?2:3,gl.FLOAT,false,32,i*12)}
   this.stone=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.stone);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([95,95,95,255]));
   gl.generateMipmap(gl.TEXTURE_2D);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   let anis=gl.getExtension('EXT_texture_filter_anisotropic');if(anis)gl.texParameterf(gl.TEXTURE_2D,anis.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(anis.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
   canvas.addEventListener('webglcontextlost',ev=>{ev.preventDefault()});
   canvas.addEventListener('webglcontextrestored',()=>location.reload());
  }else this.ctx=canvas.getContext('2d');
  if(flagstone)flagstone.decode().then(()=>{
   if(gl){gl.bindTexture(gl.TEXTURE_2D,this.stone);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,flagstone);gl.generateMipmap(gl.TEXTURE_2D)}
   else{
    const c=document.createElement('canvas');c.width=c.height=512;
    const brush=c.getContext('2d',{willReadFrequently:true});brush.imageSmoothingQuality='high';brush.drawImage(flagstone,0,0,512,512);
    const data=brush.getImageData(0,0,512,512).data, tex=new Float32Array(512*512);
    for(let i=0;i<tex.length;i++)tex[i]=Math.max(.18,data[i*4+1]*3.48/255-.28);
    this.tex=tex;
   }
  }).catch(()=>{});
  this.buf=new Float32Array(8*90000);this.ind=new Uint32Array(340000);this.quality=1;this.renderScale=1;
 }
 resize(){
  let oldW=this.W,oldH=this.H;
  this.W=Math.max(1,this.el.clientWidth);this.H=Math.max(1,this.el.clientHeight);
  const scale=Math.min(devicePixelRatio||1,2,Math.sqrt((this.gl?2560000:790000)*this.quality/(this.W*this.H)))*this.renderScale;
  const w=Math.round(this.W*scale),h=Math.round(this.H*scale);
  if(w===this.w&&h===this.h&&this.W===oldW&&this.H===oldH)return;
  this.w=this.el.width=w;this.h=this.el.height=h;
  if(!this.gl){
    this.image=this.ctx.createImageData(w,h);this.pixel=new Uint32Array(this.image.data.buffer);this.z=new Float32Array(w*h);
  }
 }
 begin(cam,fog){
  this.resize();this.vc=this.ic=0;this.cam=cam;this.S=sin(cam.pitch);this.C=cos(cam.pitch);this.f=cam.focal*this.h;this.fog=hex(fog);
 }
 point(x,y,z){
  const {x:a,y:b,z:c,d}=this.cam,yy=y-b,zz=z-c;
  const dep=d-yy*this.S-zz*this.C;
  return [(this.w*.5+this.f*(x-a)/dep)*this.W/this.w,(this.h*.5-this.f*(yy*this.C-zz*this.S)/dep)*this.H/this.h,dep]
 }
 draw(mesh,x=0,y=0,z=0,rot=0,s=1,pitch=0,roll=0,haze=0){
  let {v,i}=mesh,{x:cx,y:cy,z:cz,d}=this.cam;
  const {w,h,f,S,C}=this;
  if(v.length>=240){
   if(mesh.boundRadius===undefined){
    let max2=0;
    for(let j=0;j<v.length;j+=6)max2=Math.max(max2,v[j]**2+v[j+1]**2+v[j+2]**2);
    mesh.boundRadius=Math.sqrt(max2)+.001;
   }
   const radius=mesh.boundRadius*Math.abs(s),dy=y-cy,dz=z-cz;
   const far=Math.max(.05,d-dy*S-dz*C+radius);
   if(Math.abs(x-cx)>radius+w*.5*far/f||Math.abs(dy*C-dz*S)>radius+h*.5*far/f)return;
  }
  const m=axes(rot,pitch,roll,s);
  let a=this.vc,n=a/8,b=this.ic;const bytes=8*v.length/6;
  if(a+bytes>this.buf.length){let arr=new Float32Array((a+bytes)*2);arr.set(this.buf);this.buf=arr}
  if(b+i.length>this.ind.length){let arr=new Uint32Array((b+i.length)*2);arr.set(this.ind);this.ind=arr}
  const dst=this.buf,ids=this.ind;const [r,g,bl]=this.fog,lum=1-haze;
  let left=w,right=0,up=h,down=0;
  for(let j=0,k=0;j<v.length;j+=6,k+=2){
   const u=v[j],q=v[j+1],l=v[j+2],px=(x-cx)+u*m[0]+q*m[3]+l*m[6],py=(y-cy)+u*m[1]+q*m[4]+l*m[7],pz=(z-cz)+u*m[2]+q*m[5]+l*m[8];
   const inv=1/Math.max(.05,d-py*S-pz*C);
   const ix=w*.5+f*px*inv,iy=h*.5-f*(py*C-pz*S)*inv;
   if(ix<left)left=ix;if(ix>right)right=ix;if(iy<up)up=iy;if(iy>down)down=iy;
   dst[a++]=ix;dst[a++]=iy;dst[a++]=inv;
   dst[a++]=v[j+3]*lum+r*haze;dst[a++]=v[j+4]*lum+g*haze;dst[a++]=v[j+5]*lum+bl*haze;dst[a++]=mesh.uv?mesh.uv[k]:-1024;dst[a++]=mesh.uv?mesh.uv[k+1]:0;
  }
  if(left>=w||right<=0||up>=h||down<=0)return;
  // Shadows remain attached to each rider and stop at the lip of the walkway.
  if(mesh.ground?.length&&this.actors){
   for(let id of mesh.ground){
    let shade=1;
    const px=x+v[id*6],pz=z+v[id*6+2];
    for(const p of this.actors){
     const dy=p.y-y;if(dy<-.22||dy>3.41)continue;
     const dx=px-p.x-.116*dy,dz=pz-p.z-.16*dy;
     if(Math.abs(dx)>2.6||Math.abs(dz)>2.55)continue;
     const across=(dx*.795-dz*.607),along=(dx*.607+dz*.795)-.53;
     const weight=Math.max(0,1-dy*.308);
     shade*=1-weight*(.52*Math.max(0,1-(across*across*2.48+along*along*.739))+.29*Math.max(0,1-(dx*dx+dz*dz)*.86));
    }
    const k=(id+n)*8+3;dst[k]*=shade;dst[k+1]*=shade;dst[k+2]*=shade*.955+.045;
   }
  }
  for(let j=0;j<i.length;j++)ids[b++]=i[j]+n;
  this.ic=b;this.vc=a;
 }
 end(){
  const gl=this.gl;
  if(gl){
   gl.viewport(0,0,this.w,this.h);gl.uniform2f(this.size,this.w,this.h);
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.bufferData(gl.ARRAY_BUFFER,this.buf.subarray(0,this.vc),gl.STREAM_DRAW);
   gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,this.ind.subarray(0,this.ic),gl.STREAM_DRAW);
   gl.drawElements(gl.TRIANGLES,this.ic,gl.UNSIGNED_INT,0);
  }else{
   this.pixel.fill(0);this.z.fill(0);this.fill();this.ctx.putImageData(this.image,0,0);
  }
 }
 fill(){
  const {w,h,z,buf:v,ind:indices,pixel,tex}=this;
  // Interpolate reciprocal depth, not distance. This keeps angled surfaces and feet grounded.
  for(let l=0;l<this.ic;l+=3){
   let a=indices[l]*8,b=indices[l+1]*8,c=indices[l+2]*8;
   if(v[b+1]<v[a+1]){let j=a;a=b;b=j}if(v[c+1]<v[a+1]){let j=a;a=c;c=j}if(v[b+1]>v[c+1]){let j=b;b=c;c=j}
   const x=v[a],y=v[a+1],dx=v[b]-x,dy=v[b+1]-y,ex=v[c]-x,ey=v[c+1]-y;
   const det=dx*ey-dy*ex;
   const top=Math.max(0,Math.ceil(y)),bottom=Math.min(h,Math.ceil(y+ey));
   if(top>=bottom||Math.abs(det)<.04||ey<.001)continue;
   const ux=ey/det,uy=-ex/det,vx=-dy/det,vy=dx/det;
   const za=v[a+2],zb=v[b+2]-za,zc=v[c+2]-za,dzx=zb*ux+zc*vx,dzy=zb*uy+zc*vy;
   const cl=255<<24|v[a+5]<<16|v[a+4]<<8|v[a+3]|0;
   const rock=tex&&v[a+6]>-512;
   const mono=(v[a+3]===v[b+3]&&v[a+3]===v[c+3]&&v[a+4]===v[b+4]&&v[a+4]===v[c+4]&&v[a+5]===v[b+5]&&v[a+5]===v[c+5]);
   let ua,ub,uc,va,vb,vc;
   if(rock){
    ua=v[a+6]*za*512;ub=v[b+6]*v[b+2]*512;uc=v[c+6]*v[c+2]*512;
    va=v[a+7]*za*512;vb=v[b+7]*v[b+2]*512;vc=v[c+7]*v[c+2]*512;
   }
   for(let j=top;j<bottom;j++){
     let t=j-y,x1=x+ex*t/ey,x2=t<dy?x+dx*t/dy:x+dx+(ex-dx)*(t-dy)/(ey-dy);
     const from=Math.max(0,Math.ceil(Math.min(x1,x2))),to=Math.min(w,Math.ceil(Math.max(x1,x2)));
     let k=j*w+from,toK=j*w+to,depth=za+dzy*t+dzx*(from-x);
     if(rock){
      let ra=uy*t+ux*(from-x),rb=vy*t+vx*(from-x);
      for(;k<toK;k++,depth+=dzx,ra+=ux,rb+=vx)if(depth>=z[k]){
       const rc=1-ra-rb;
       const iu=((ua*rc+ub*ra+uc*rb)/depth)&511,iv=((va*rc+vb*ra+vc*rb)/depth)&511;
       const value=tex[(iv<<9)+iu],lum=v[a+6]>48?.62+.38*value:value;
       const r=(rc*v[a+3]+ra*v[b+3]+rb*v[c+3])*lum,g=(rc*v[a+4]+ra*v[b+4]+rb*v[c+4])*lum,blue=(rc*v[a+5]+ra*v[b+5]+rb*v[c+5])*lum;
       z[k]=depth;pixel[k]=0xff000000|(Math.min(255,blue)<<16)|(Math.min(255,g)<<8)|Math.min(255,r)|0;
      }
     }else if(mono){for(;k<toK;k++,depth+=dzx)if(depth>=z[k]){z[k]=depth;pixel[k]=cl}}
     else{
      let ra=uy*t+ux*(from-x),rb=vy*t+vx*(from-x);
      for(;k<toK;k++,depth+=dzx,ra+=ux,rb+=vx)if(depth>=z[k]){
        const rc=1-ra-rb;
        z[k]=depth;pixel[k]=0xff000000|((rc*v[a+5]+ra*v[b+5]+rb*v[c+5])<<16)|((rc*v[a+4]+ra*v[b+4]+rb*v[c+4])<<8)|(rc*v[a+3]+ra*v[b+3]+rb*v[c+3])|0;
      }
     }
   }
  }
 }
}
export {Painter,build,hex,mix,mult,tau,PI,sin,cos};
