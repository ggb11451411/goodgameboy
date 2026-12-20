import {Vector3,Object3D,Matrix4,PerspectiveCamera,Quaternion} from './three.js'
export {Matrix4,PerspectiveCamera,Quaternion}
export const V=(x,y,z)=>new Vector3(x,y,z),UP=V(0,1,0),TAU=Math.PI*2
export function joint(parent,x=0,y=0,z=0){
 const o=new Object3D();o.position.set(x,y,z);parent?.add(o);o.points=[];o.faces=[];return o
}
export const [STEEL,IRON,BRASS,LEATHER,RED,BLACK,CLOTH,GILT,EDGE,SKIN,BONE,OXIDE,SILK,DAMASK,SLATE,BLOOD]=Array.from({length:16},(_,i)=>i)
function vertex(b,m,p,n,uv){
 b.points.push(p.x,p.y,p.z,n.x,n.y,n.z,m,uv?.[0]||0,uv?.[1]||0)
}
// Sections contain height, two radii and optional forward and lateral offsets.
export function shell(o,mat,sections,n=12,detail=null,from=0,to=TAU,cap=true){
 let points=[],angle=i=>from+(to-from)*i/n
 for(let j=0;j<sections.length;j++){
   const [y,w,d=w,z=0,x=0]=sections[j],row=[]
   for(let i=0;i<=n;i++){
     let a=angle(i),p=V(x+Math.sin(a)*w,y,z+Math.cos(a)*d)
     if(detail)detail(p,a,j,i)
     row.push(p)
   }
   points.push(row)
 }
 const loop=to-from>6.28
 for(let j=0;j<points.length-1;j++){
   const a=points[j],b=points[j+1],start=o.points.length/9
   for(let i=0;i<=n;i++){
     let ip=i===n?(loop?1:n):i+1,im=i===0?(loop?n-1:0):i-1
     const v=b[i].clone().sub(a[i])
     for(const row of [a,b]){
       const norm=row[ip].clone().sub(row[im]).cross(v).normalize()
       vertex(o,mat,row[i],norm,o.wrap?.(angle(i),1,row[i],j+Number(row===b)))
     }
     if(i<n){let k=start+i*2;o.faces.push(k,k+2,k+1,k+2,k+3,k+1)}
   }
 }
 if(cap&&loop)for(const j of [0,points.length-1]){
   const row=points[j],first=o.points.length/9
   for(let i=0;i<n;i++){
     vertex(o,mat,row[i],V(0,j?1:-1,0),o.wrap?.(angle(i),0,row[i],j))
     if(i>1)o.faces.push(first,first+i-1,first+i)
   }
 }
}
export function gem(o,m,x,y,z,w,h=w,d=w,n=8){
 shell(o,m,[[-1,.045],[-.62,.78],[0,1],[.62,.78],[1,.045]].map(([k,r])=>[y+k*h,w*r,d*r,z,x]),n,null,0,TAU,false)
}
export function beam(o,m,a,b,r,s=r,n=6){
 const axis=b.clone().sub(a),len=axis.length()
 if(len<.0001)return
 const rot=new Quaternion().setFromUnitVectors(UP,axis.normalize())
 shell(o,m,[[0,r,r],[len,s,s]],n,p=>p.applyQuaternion(rot).add(a),0,TAU,false)
}
export function facet(o,m,coords,reverse=false){
 const a=coords[0],norm=coords[1].clone().sub(a).cross(coords[2].clone().sub(a)).normalize(),k=o.points.length/9
 if(reverse)norm.negate()
 for(let i=0;i<coords.length;i++){
   vertex(o,m,coords[i],norm)
   if(i>1)o.faces.push(k,k+i-1,k+i)
 }
}
export function finish(root){
 root.parts=[]
 root.traverse(b=>{
   if(!b.points.length)return
   for(let j=0;j<b.faces.length;j+=3){
     const tri=b.faces.slice(j,j+3),u=tri.map(v=>b.points[v*9+7])
     if(!u[0]||Math.max(...u)-Math.min(...u)<156)continue
     const mid=u.slice().sort((a,b)=>a-b)[1]
     for(let i=0;i<3;i++)if(Math.abs(u[i]-mid)>141){
       const offset=tri[i]*9,dup=b.points.slice(offset,offset+9)
       dup[7]=mid;b.faces[j+i]=b.points.length/9;b.points.push(...dup)
     }
   }
   root.parts.push(b);b.points=new Float32Array(b.points);b.faces=new Uint32Array(b.faces)
 })
 return root
}
const palette=[
 [93,95,100,.73,.68],[43,45,49,.505,.57],[101,77,54,.5,.44],[55,34,26,.19,.25],
 [86,32,19,.1,.16],[10,12,17,.065,.18],[25,31,42,.09,.19],[165,119,57,.62,.52],
 [150,157,164,1.08,.84],[23,104,114,.28,.37],[208,199,172,.48,.61],[74,34,24,.37,.32],
 [31,63,131,.16,.22],[162,28,15,.18,.18],[81,107,122,.29,.42],[84,9,6,.23,.26]]
const sat=x=>Math.min(1,Math.max(0,x)),byte=x=>Math.min(255,Math.max(0,x))|0
const light=new Uint32Array(256*256*16)
function makeLight(){
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){
   const x=(i-127.5)/127.5,y=(j-127.5)/127.5,z=Math.sqrt(Math.max(0,1-x*x-y*y))
   const a=sat(-x*.64+y*.68+z*.33),b=sat(.85*x+.4*y+.18*z)
   const diff=.39+a*.75+b*.33+.08*y
   const sky=sat(2*y*z-.08),bloom=sat(-.42*x+.61*y+.671*z)**34,line=(1-Math.min(1,Math.abs(y-.15*x-.29)))**24
   const spark=sat(x*.78+y*.32+z*.53)**56
   const rim=(1-z)**3*.83+sat(-.8*x+.53*y+.3*z)**12,flame=(sat(x*.95+y*.08+z*.27)**7+(1-z)**2*sat(x))*.94
   for(let m=0;m<16;m++){
     const [r,g,bl,s,e]=palette[m],spec=(sky*sky*66+bloom*193+line*69+spark*179)*s
     let metal=diff*(1-.24*s+.16*sky),ice=rim*e*182,heat=flame*e*63+spark*s*42
     light[(m<<16)+(j<<8)+i]=0xff000000|byte(r*metal+spec*.86+ice*.87+heat)|byte(g*metal+spec+ice*.95+heat*.78)<<8|byte(bl*metal+spec*1.02+ice+heat*.68)<<16
   }
 }
}
const detail=new Uint32Array(2048*1024)
let version=0
export const textures=typeof Image==="undefined"?Promise.resolve():Promise.all(['steel','lacquer'].map(async (name,i)=>{
 const image=new Image();image.src=name+'.webp';await image.decode()
 const c=document.createElement('canvas');c.width=c.height=1024
 const cx=c.getContext('2d');cx.drawImage(image,0,0,1024,1024)
 const bytes=new Uint32Array(cx.getImageData(0,0,1024,1024).data.buffer)
 for(let y=0;y<640;y++)for(let x=0;x<665;x++){
   const idx=y*1024+x,col=bytes[idx]
   if((col&255)<7&&((col>>8)&255)<7&&((col>>16)&255)<7){
     const fill=bytes[idx+(x%341<171?25:-25)]
     bytes[idx]=(fill&255)<12?(i?0xff1d1c1d:0xff383736):fill
   }
 }
 for(let j=0;j<1024;j++)detail.set(bytes.subarray(j*1024,(j+1)*1024),j*2048+i*1024)
 version++
})).catch(()=>{})
// Depth-buffered software path for WebGL-disabled browsers.
function software(canvas){
 const ctx=canvas.getContext('2d',{alpha:true})
 let frame,colors,depth,w,h,points=new Float32Array(4096*9)
 const mv=new Matrix4(),dust=new Int32Array(65536)
 for(let i=0;i<dust.length;i++)dust[i]=((Math.random()+Math.random()-1)*9)|0
 function drawPart(obj,view,focus,midX,midY){
   const m=mv.multiplyMatrices(view,obj.matrixWorld).elements,src=obj.points,tri=obj.faces
   if(points.length<src.length)points=new Float32Array(src.length)
   let p=points
   for(let i=0;i<src.length;i+=9){
     let x=src[i],y=src[i+1],z=src[i+2],k=1/(-m[2]*x-m[6]*y-m[10]*z-m[14])
     p[i]=midX+(m[0]*x+m[4]*y+m[8]*z+m[12])*k*focus
     p[i+1]=midY-(m[1]*x+m[5]*y+m[9]*z+m[13])*k*focus
     p[i+2]=k
     x=src[i+3];y=src[i+4];z=src[i+5]
     p[i+3]=127.5+126*(m[0]*x+m[4]*y+m[8]*z)
     p[i+4]=127.5+126*(m[1]*x+m[5]*y+m[9]*z)
   }
   for(let i=0;i<tri.length;i+=3){
     let a=tri[i]*9,b=tri[i+1]*9,c=tri[i+2]*9
     if(p[a+1]>p[b+1]){let k=a;a=b;b=k}
     if(p[b+1]>p[c+1]){let k=b;b=c;c=k}
     if(p[a+1]>p[b+1]){let k=a;a=b;b=k}
     let x=p[a],y=p[a+1],xb=p[b],yb=p[b+1],xc=p[c],yc=p[c+1],row=Math.max(0,Math.ceil(y)),end=Math.min(h,Math.ceil(yc))
     if(row>=end||p[a+2]<0||p[b+2]<0||p[c+2]<0)continue
     const bx=xb-x,by=yb-y,cx=xc-x,cy=yc-y,den=bx*cy-by*cx
     if(Math.abs(den)<.025)continue
     let d=p[a+2],u=p[a+3],v=p[a+4],mat=src[a+6]<<16
     const ddx=((p[b+2]-d)*cy-(p[c+2]-d)*by)/den,dux=((p[b+3]-u)*cy-(p[c+3]-u)*by)/den,dvx=((p[b+4]-v)*cy-(p[c+4]-v)*by)/den
     const ddy=(p[c+2]-d)/cy,duy=(p[c+3]-u)/cy,dvy=(p[c+4]-v)/cy
     const ab=bx/by,ac=cx/cy,bc=(xc-xb)/(yc-yb)
     const U=src[a+7],T=src[a+8],Ux=((src[b+7]-U)*cy-(src[c+7]-U)*by)/den,Tx=((src[b+8]-T)*cy-(src[c+8]-T)*by)/den,Uy=(src[c+7]-U)/cy,Ty=(src[c+8]-T)/cy
     for(;row<end;row++){
       let dy=row-y,l=x+dy*ac,r=row<yb?x+dy*ab:xb+(row-yb)*bc
       const start=Math.max(0,Math.ceil(Math.min(l,r))),last=Math.min(w,Math.ceil(Math.max(l,r))),dx=start-l
       let z=d+dy*ddy+dx*ddx,s=u+dy*duy+dx*dux,t=v+dy*dvy+dx*dvx
       let ru=U+dy*Uy+dx*Ux,rv=T+dy*Ty+dx*Tx
       for(let j=row*w+start,limit=row*w+last;j<limit;j++,z+=ddx,s+=dux,t+=dvx,ru+=Ux,rv+=Tx){
         if(z<=depth[j])continue
         depth[j]=z
         const color=light[mat|((t&255)<<8)|(s&255)],q=dust[j&65535]
         let R=color&255,G=(color>>8)&255,B=(color>>16)&255
         if(U){
           const texel=detail[((rv|0)<<11)+(ru|0)],b=.55+G*.0053
           if(texel){R=R*.145+(texel&255)*b;G=G*.145+((texel>>8)&255)*b;B=B*.145+((texel>>16)&255)*b}
         }
         colors[j]=0xff000000|byte(R+q)|byte(G+q)<<8|byte(B+q)<<16
       }
     }
   }
 }
 return (roots,cam)=>{
   if(!frame||w!==canvas.width||h!==canvas.height){
     w=canvas.width;h=canvas.height;frame=ctx.createImageData(w,h);depth=new Float32Array(w*h);colors=new Uint32Array(frame.data.buffer)
   }
   let e=cam.projectionMatrix.elements
   depth.fill(0);colors.fill(0)
   for(let root of roots)for(let part of root.parts)if(part.visible)drawPart(part,cam.matrixWorldInverse,e[5]*h*.5,(1-e[8])*w*.5,(1+e[9])*h*.5)
   ctx.putImageData(frame,0,0)
 }
}
function hardware(gl){
 const program=gl.createProgram()
 function attach(type,src){
   const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader)
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
   gl.attachShader(program,shader)
 }
 attach(gl.VERTEX_SHADER,`#version 300 es
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 n;
 layout(location=2) in float material;
 layout(location=3) in vec2 coords;
 uniform mat4 view, proj;
 out vec2 light, texUV;
 flat out float index;
 void main(){
   gl_Position=proj*view*vec4(pos,1.);
   light=0.5+(mat3(view)*n).xy*.492;
   index=material;texUV=coords;
 }`)
 attach(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 in vec2 light, texUV;
 flat in float index;
 uniform sampler2D atlas,details;
 out vec4 result;
 void main(){
   float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))));
   vec2 tile=vec2(mod(index,4.),floor(index/4.));
   vec3 c=texture(atlas,(tile+light)*.25).rgb;
   if(texUV.x>0.0){
     vec4 plate=texture(details,texUV/vec2(2048.,1024.));
     if(plate.a>.5)c=c*.145+plate.rgb*(0.55+c.g*1.3515);
   }
   result=vec4(c+(grain-.5)*.044,1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const proj=gl.getUniformLocation(program,'proj'),view=gl.getUniformLocation(program,'view'),m=new Matrix4()
 gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0)
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1024,1024,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 for(let i=0;i<16;i++)gl.texSubImage2D(gl.TEXTURE_2D,0,(i%4)*256,(i>>2)*256,256,256,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(light.buffer,i*262144,262144))
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 gl.uniform1i(gl.getUniformLocation(program,'details'),1)
 let uploaded=-1
 const buffers=new WeakMap()
 return (roots,cam)=>{
   if(uploaded!==version){
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,2048,1024,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(detail.buffer))
     gl.generateMipmap(gl.TEXTURE_2D);uploaded=version
   }
   gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight)
   gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT)
   gl.uniformMatrix4fv(proj,false,cam.projectionMatrix.elements)
   for(let root of roots)for(let part of root.parts){
     if(!part.visible)continue
     if(!buffers.has(part)){
       const id=gl.createVertexArray();gl.bindVertexArray(id);buffers.set(part,id)
       gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,part.points,gl.STATIC_DRAW)
       gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,part.faces,gl.STATIC_DRAW)
       for(let k=0;k<4;k++){gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,[3,3,1,2][k],gl.FLOAT,false,36,[0,12,24,28][k])}
     }else gl.bindVertexArray(buffers.get(part))
     gl.uniformMatrix4fv(view,false,m.multiplyMatrices(cam.matrixWorldInverse,part.matrixWorld).elements)
     gl.drawElements(gl.TRIANGLES,part.faces.length,gl.UNSIGNED_INT,0)
   }
 }
}
export function createEngine(){
 makeLight()
 let canvas=document.createElement('canvas'),draw,accelerated=false
 try{let gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true})
 if(gl){draw=hardware(gl);accelerated=true}}catch{}
 if(!draw){canvas=document.createElement('canvas');draw=software(canvas)}
 return {canvas,draw,accelerated}
}
