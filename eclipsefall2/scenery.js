// Eclipsefall II • eighteen courts of the dead
// The meshes and texture fields are generated deterministically in world units.
// Batches are spatial, not one object per tile, beam or roof.
import * as T from '/eclipsefall/three.js'
const pi=Math.PI, tau=pi*2, {cos,sin,sqrt,abs,max,min,floor,hypot}=Math
const rand=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
const clamp=x=>max(0,min(1,x))
const vec=(x,y,z)=>new T.Vector3(x,y,z)
const hex=s=>parseInt(s,16)
const rgb=s=>new T.Color(s)
const looks=[
 // fog, zenith, key light, sky light, votive light, banner, stone
 '67484c 201b25 ffbd9c bccce1 ff450d b6141b 695f5e',
 '827575 111b26 eab794 b4d3e4 ff7031 742925 776153',
 '557776 09101f 95dcbc a9c0ff 41ffe1 527676 66736c',
 '7e8065 171614 e9df99 98c9cf cced56 6f281b 757569',
 'a06647 1f1422 ffb665 bfb7df ff4917 a92a0d 866959',
 '5e5663 100e19 e47768 96bcec ff3a19 90151d 686473',
 '83415f 1c1025 ff91c8 bcaaf0 ff2974 be1659 846171',
 'ac9986 282734 d6d5ff a8c9ed ff5423 cfc1a1 716860',
 '8697ac 202534 d6e9ff abcfff ffb667 953034 807f7b',
 '446a87 101531 80cbff 839edd 40caff ac841a 526e82',
 '536852 101a19 c1e781 98c0b6 8cff72 683638 626e61',
 '8e4049 200d21 ff9570 c4a2d4 ff7420 d00020 775952',
 'a09a8f 262633 ffdabb d0d6ff ff9733 bbb9ad a9a496',
 '32648f 10142b 94e5ff 91b1ff 31ccff 1f5968 517086',
 '964f31 1f0c17 ffb755 e5bbbd ff5116 cf3b10 856660',
 '654781 130e2c c294fc c0a7ff cf66ff 712c81 756479',
 '886359 1f1924 f6b78d b4c5da ff6928 9c2925 938779',
 '9b2829 130917 ff7059 dba6c9 ff2715 b00414 66505a'
].map(s=>s.split(' ').map(hex))
function cloth(r,n){
 // Four octaves of wrapped, interpolated grain for stone, water, and cloud banks.
 const a=new Float32Array(n*n)
 for(let d=4;d<=n;d*=2){
  const t=Float32Array.from({length:d*d},()=>r()-.5), w=Math.pow(4/d,.59)
  for(let y=0;y<n;y++){
   let j=y*d/n,b=floor(j),v=j-b;v=v*v*(3-2*v)
   let b0=b*d,b1=(b+1)%d*d
   for(let x=0;x<n;x++){
    let k=x*d/n,i=floor(k),p=(i+1)%d,u=k-i;u=u*u*(3-2*u)
    a[y*n+x]+=w*((1-v)*((1-u)*t[i+b0]+u*t[p+b0])+v*((1-u)*t[i+b1]+u*t[p+b1]))
   }
  }
 }
 return a
}
function surface(r,n,mode){
 const data=new Uint8Array(n*n*4),h=new Float32Array(n*n)
 const noise=cloth(r,n), grain=(x,y)=>noise[(x&n-1)+(y&n-1)*n]
 const boards=mode===2, blocks=mode===1
 const bw=n/(boards?2:5), bh=n/(boards?17:6)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const k=x+y*n,s=noise[k],g=grain(x*7,y*7),f=grain(x*13,y*13)
  if(!mode){data[k*4]=255*clamp(.5+s*.8);data[k*4+1]=255*clamp(.5+g*.8);data[k*4+2]=255*clamp(.5+f*.8);data[k*4+3]=r()*255;continue}
  let v=.635+s*.3+g*.28+f*.21+(r()-.5)*.235,z=g*.036+s*.065+f*.02
  if(blocks||boards){
   let Y=(y+(boards?.3:2.3)*f+(boards?1:3)*g)/bh,iy=floor(Y)
   let X=(x+(boards?.3:2.7)*g)/bw+.5*(iy&1),ix=floor(X),o=grain(ix*43,iy*67)
   let edge=min((.5-abs(X-ix-.5))*bw,(.5-abs(Y-iy-.5))*bh)
   if(boards){
    let streak=grain(x,y*19+floor(3*sin(x/n*tau*4))),line=sin(3.5*y+5*g+4*s+2*streak)
    v+=streak*.35+line*.059;z+=.012*line
   }
   v=(v+o*.31)*(.13+.87*clamp((edge-.53)/3.))+.13*clamp(1-abs(edge-3)/1.5)
   z+=o*.085+.18*clamp(edge/3)
  }
  if(mode===3) v+=sin(tau*y/n*53+s*3)*.086
  data[k*4]=255*clamp(v);h[k]=z
  const stain=s*.78+g*.17+f*.03
  data[k*4+3]=255*clamp((stain-.34)*45)
 }
 if(mode)for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const k=(x+y*n)*4
  data[k+1]=255*clamp(.5+1.8*(h[(x-1&n-1)+y*n]-h[(x+1&n-1)+y*n]))
  data[k+2]=255*clamp(.5+1.8*(h[(y-1&n-1)*n+x]-h[(y+1&n-1)*n+x]))
 }
 const tex=new T.DataTexture(data,n,n,T.RGBAFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;tex.minFilter=T.LinearMipMapLinearFilter;tex.magFilter=T.LinearFilter
 tex.anisotropy=2;tex.needsUpdate=true;return tex
}
let atlas
function material(maps,sun,timer,candles,lamp,i,quality){
 // One shader for slabs, cedar planks, fabric, gold leaf and lamp glass.
 const m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:22,specular:0x404043})
 m.onBeforeCompile=shader=>{
  for(let j=0;j<4;j++)shader.uniforms['tex'+j]={value:maps[j]}
  shader.uniforms.sunTint={value:rgb(sun)}
  shader.uniforms.lampTint={value:rgb(lamp)}
  shader.uniforms.age=timer
  shader.uniforms.offsetZone={value:new T.Vector2((i*.417)%1,(i*.695)%1)}
  shader.uniforms.candles={value:candles}
  shader.vertexShader='uniform float age;attribute vec3 detail; varying vec3 texinfo; varying vec3 spot;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntexinfo=detail;spot=position;if(detail.z>2.5&&detail.z<3.5){float sway=sin(2.9*position.y-age*2.3+position.x*.6)*.056+sin(position.y*1.1-age*1.3)*.104;transformed.xz+=vec2(sway*.67,sway);}')
  shader.fragmentShader='varying vec3 texinfo; varying vec3 spot;uniform sampler2D tex0,tex1,tex2,tex3;uniform vec2 offsetZone;uniform vec3 sunTint,lampTint;uniform float age;uniform vec4 candles[6];\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float m=texinfo.z;vec2 tuv=texinfo.xy+(m>.5&&m<2.5?offsetZone:vec2(0.));
   vec4 tx=(m<.5?texture2D(tex3,tuv):m<1.5?texture2D(tex1,tuv):m<2.5?texture2D(tex2,tuv):texture2D(tex3,tuv));
   vec3 dirt=texture2D(tex0,spot.xz*.057+spot.y*.043+offsetZone).rgb;
   float large=dirt.x;
   float pores=texture2D(tex0,(spot.xz+spot.y*.51)*.76).b;
   float wet=smoothstep(.25,.62,dirt.y*.49+dirt.z*.17+.5*large)*tx.r;
   float cracks=smoothstep(.245,.44,dirt.y*.25+tx.r*.4+pores*.35);
   float stain=m>.5&&m<2.5?tx.a*smoothstep(.35,.65,large):0.;
   diffuseColor.rgb*=(.17+tx.r*(.37+.77*large))*(.72+pores*.64)*(.62+.38*cracks);
   diffuseColor.rgb*=1.-wet*.46;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.002,.001)*(.5+tx.r),stain);
   if(m>3.5)totalEmissiveRadiance+=vColor*(1.+tx.r*2.)*mix(.33,1.,smoothstep(.07,.19,tuv.y));
   float light=0.;
   for(int j=0;j<6;j++){
    vec3 delta=candles[j].xyz-spot;
    float invD=1./(.81+dot(delta,delta));
    light+=candles[j].w*invD*invD;
   }
   totalEmissiveRadiance+=lampTint*light*(diffuseColor.rgb*18.+.035)*(.89+.065*sin(9.*age+spot.x));
  `).replace('#include <normal_fragment_maps>',`
   vec3 dpdx=dFdx(-vViewPosition),dpdy=dFdy(-vViewPosition);
   vec2 duvdx=dFdx(tuv),duvdy=dFdy(tuv);
   vec3 v1=cross(dpdy,normal),v2=cross(normal,dpdx);
   vec3 X=v1*duvdx.x+v2*duvdy.x,Y=v1*duvdx.y+v2*duvdy.y;
   float invlen=inversesqrt(max(1e-12,max(dot(X,X),dot(Y,Y))));
   normal=normalize(normal+invlen*((tx.g-.5)*X+(tx.b-.5)*Y)*(1.-.55*stain));
   specularStrength=.15+wet*1.56+stain*1.2;
   if(m>.5&&m<2.5){
    vec3 bounce=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
    float radiance=smoothstep(.0,.64,bounce.y)*wet;
    float broken=smoothstep(.32,.76,texture2D(tex0,bounce.xz+spot.xz*.025).g);
    totalEmissiveRadiance+=radiance*(vec3(.016,.021,.03)+sunTint*broken*.04);
   }
   float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),.0,1.),3.);
   totalEmissiveRadiance+=rim*sunTint*(.013+specularStrength*.032);
  `).replace('#include <fog_fragment>',`
    #include <fog_fragment>
    float abyss=smoothstep(2.,18.,cameraPosition.y-spot.y);
    vec2 q=spot.xz*.031+vec2(age*.008,-age*.0028);
    vec3 mist=texture2D(tex0,q).rgb;
    float veil=smoothstep(.13,.86,mist.r*.68+mist.g*.39+mist.b*.1);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*(.46+veil*.54),abyss*(.62+veil*.31));
  `)
 }
 return m
}
// A wraparound ink wash on the horizon, drawn once per descent. It fills the
// negative space behind the playable architecture without another draw call.
function horizon(i){
 const paper=document.createElement('canvas'),W=3072,H=512
 paper.width=W;paper.height=H
 const c=paper.getContext('2d'),r=rand(4176+13*i)
 const line=(x,y,X,Y,w)=>{c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
 const theme=[0,2,7,9,11,13,14,15].includes(i)
 for(let j=0;j<2;j++){
  c.fillStyle=c.strokeStyle=j?'#fff':'#aaa'
  let last=0,Y=290
  for(let x=7;x<W-7;x+=19+42*r()){
   const high=abs(x-1536)>325,h=high?64+158*r():24*r()
   const w=7+r()*23,b=308-h*(j?.79:1.14)
   c.beginPath();c.moveTo(x-w*1.3,H)
   for(let a of [1,-1]){
    if(a===-1)c.lineTo(x+w,b+4)
    for(let z=0;z<17;z++){
     const t=a===1?1-z/16:z/16
     c.lineTo(x-a*w*(.82+t*.55+r()*.24),b+(H-b)*t)
    }
   }
   c.fill()
   if(j&&r()>.6&&high){
    c.beginPath();c.lineWidth=2;c.moveTo(last,Y+18);c.quadraticCurveTo((x+last)/2,max(Y,b)+41,x,b+18);c.stroke()
    line(last,Y+17,x,b+17,2)
   }
   if(theme&&r()>.41){
    const n=1+floor(r()*5)
    for(let k=0;k<n;k++){
     const v=b-k*11,l=(w+2)*(1-k*.071)
     c.fillRect(x-l*.58,v-12,l*1.16,14)
     c.beginPath();c.moveTo(x-l,v-15);c.quadraticCurveTo(x-l*.5,v-9,x,v-20)
     c.quadraticCurveTo(x+l*.5,v-9,x+l,v-15);c.lineTo(x+l*.87,v-10);c.lineTo(x-l*.87,v-10);c.fill()
    }
    line(x,b-n*11,x,b-n*11-25,1.8)
   }else{
    for(let k=0;k<8;k++){
     const X=x+(r()-.5)*w*1.6,a=b-r()*w*1.45
     line(X,b+11,X-.43,a,r()*2+.8)
     for(let j=0;j<5;j++)line(X,a+j*2,X+(r()-.5)*11,a+2+j*2,1.4)
    }
   }
   last=x;Y=b
  }
 }
 const tex=new T.CanvasTexture(paper)
 tex.wrapS=T.RepeatWrapping;return tex
}
function firmament(i,palette,paper,timer){
 const [fog,zenith,key,hem,glow]=palette
 const sky=new T.ShaderMaterial({
  uniforms:{veil:{value:horizon(i)},sheet:{value:paper},clock:timer,night:{value:rgb(zenith)},dusk:{value:rgb(fog)},key:{value:rgb(key)},ember:{value:rgb(glow)},eclipse:{value:[5,9,13,15,17].includes(i)?1:0},radius:{value:i===17?.185:.077},tilt:{value:i===17?.20:.114}},
  vertexShader:`
   varying vec3 dir;
   void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}
  `,
  fragmentShader:`
   varying vec3 dir;
   uniform sampler2D sheet,veil;
   uniform float clock,eclipse,radius,tilt;
   uniform vec3 dusk,night,key,ember;
   void main(){
    vec3 n=normalize(dir);
    vec2 q=n.xz/(max(n.y,0.)+.19);
    float t=clock*.001;
    float d=length(n-normalize(vec3(-.499,tilt,-1.)));
    vec3 cloud=texture2D(sheet,q*.185+vec2(-t,t*.3)).rgb;
    float haze=clamp(.37*cloud.x+.26*cloud.y+.12*cloud.z+.54*texture2D(sheet,q*.078+vec2(-t,0.)).r,.0,1.);
    float smoke=haze*.6+.35*texture2D(sheet,n.xy*vec2(.8,2.)+vec2(t,0.)).g;
    vec3 sky=mix(dusk,night,smoothstep(.01,.55,n.y*(.4+smoke*1.7)));
    sky+=.15*key*max(.0,smoke-.5);
    sky*=.44+1.23*smoothstep(.32,.8,smoke);
    sky+=key*.05*exp(-d*5.)+ember*.78*exp(-d*8.);
    float r=d/radius,ring=abs(1.-r);
    sky+=key*exp(-ring*28.)*.38+ember*.54*exp(-ring*4.);
    vec2 uv=n.xy*vec2(2.,2.)+vec2(.39,-.32);
    vec3 face=mix((key*.035+ember*1.18)*(.68+1.26*texture2D(sheet,uv).r),night*.38,eclipse);
    face+=key*.68*pow(clamp(r,.0,1.),24.);
    sky=mix(sky,face,(1.-smoothstep(.978,1.,r))*(1.-smoothstep(.58,.93,smoke)*.7));
    float ridge=texture2D(sheet,n.xz*.57).r*.15+texture2D(sheet,n.xz*2.).r*.047+texture2D(sheet,n.xz*7.).r*.012-.053;
    sky=mix(sky,mix(dusk,night,.49),.71*(1.-smoothstep(ridge,ridge+.002,n.y)));
    float wrap=.5+.15915494*atan(n.x,-n.z);
    vec4 ink=texture2D(veil,vec2(wrap,.384+n.y*.87));
    float band=1.-smoothstep(.08,.28,n.y);
    sky=mix(sky,mix(night*.71,dusk*.52,band),ink.a*(.25+.57*ink.r)*smoothstep(radius*.65,radius*1.32,d));
    sky=mix(dusk*.68,sky,smoothstep(-.24,.025,n.y));
    float stratus=texture2D(sheet,n.xz*.49/(abs(n.y)+.11)+vec2(t*4.,0.)).r;
    sky=mix(night*.16,sky*(.72+stratus*.67),smoothstep(-.79,-.041,n.y));
    gl_FragColor=vec4(sky,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`,side:T.BackSide,depthWrite:false
 })
 const skybox=new T.Mesh(new T.SphereGeometry(415,42,28),sky)
 skybox.frustumCulled=false;skybox.renderOrder=5;return skybox
}
function motes(i,lights,glow,quality,timer){
 const lamps=!!lights,r=rand(7789+i),rain=i===10||i===13,fall=[1,7,8,9,10,12,13,15].includes(i)
 const g=new T.BufferGeometry(),maxN=lamps?lights.length:quality===2?1200:570
 g.setAttribute('position',new T.Float32BufferAttribute(lights?lights.flat():Array.from({length:3*maxN},()=>r()-.5),3))
 const m=new T.ShaderMaterial({
  uniforms:{clock:timer,base:{value:rgb(!lamps&&fall&&!rain?0xf1eee1:glow)}},
  vertexShader:`
   uniform float clock;varying float alpha;
   void main(){
    vec3 p=position;
    float phase=cos(dot(p,vec3(14.,80.,28.)))*6.2;
    float f=clock+phase;
    #ifdef LAMP
     p+=normalize(cameraPosition-p)*.63;float scale=1565.+54.*sin(f*7.)+25.*sin(f*11.);
    #else
     p=p*vec3(36.,20.,36.);
     p.y+=clock*${rain?'-10.7':fall?'-.95':'.58'};
     p.x+=clock*.45+cos(.53*f);
     p.z+=.8*sin(f*.74);
     p=cameraPosition+mod(p-cameraPosition+vec3(18.,10.,18.),vec3(36.,20.,36.))-vec3(18.,10.,18.);
     float scale=${rain?'38.':'23.'}+10.*abs(sin(f));
    #endif
    vec4 mv=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*mv;
    float d=length(mv.xyz);
    gl_PointSize=clamp(scale/max(.6,d),1.,${lamps?'210.':'16.'});
    alpha=(.63+.30*sin(f*3.))*(1.-smoothstep(.0,${lamps?'59.':'19.'},d));
    #ifndef LAMP
     alpha*=smoothstep(.5,2.,d);
    #endif
   }
  `,
  fragmentShader:`
   uniform vec3 base;varying float alpha;
   void main(){
    vec2 q=gl_PointCoord*2.-1.;
    #ifdef RAIN
     q.x*=7.;
    #endif
    float x=max(0.,1.-length(q));
    #ifdef LAMP
     x=x*x*x*.65;
    #endif
    gl_FragColor=vec4(base,alpha*x);
    #include <colorspace_fragment>
   }
  `,defines:lamps?{LAMP:1}:rain?{RAIN:1}:{},transparent:true,blending:T.AdditiveBlending,depthWrite:false
 })
 const points=new T.Points(g,m);points.frustumCulled=false
 return points
}
const tintCache=new Map()
const tint=c=>{if(!tintCache.has(c))tintCache.set(c,rgb(c));return tintCache.get(c)}
// Vertical and sloping faces use the same metric UV density. Vertices are never
// shared across hard edges, and tiny details need no extra draw calls.
function builder(quality){
 const v=[],c=[],attr=[],idx=[],tmp=vec()
 function face(a,b,d,e,col,m=0,lum=1){
  const start=v.length/3,f=tint(col),s=m===1?4.9:m===2?5:2.5
  let u=a.distanceTo(b)/s,w=a.distanceTo(e)/s
  v.push(a.x,a.y,a.z,b.x,b.y,b.z,d.x,d.y,d.z,e.x,e.y,e.z)
  attr.push(0,0,m,u,0,m,u,w,m,0,w,m)
  for(let j=0;j<4;j++){
   const l=lum*(j<2&&m!==4&&e.y>a.y+.3?.74:1)
   c.push(f.r*l,f.g*l,f.b*l)
  }
  idx.push(start,start+1,start+2,start,start+2,start+3)
 }
 function box(x,y,z,w,h,l,col,m=0,slx=0,slz=0){
  const pt=(X,Y,Z)=>vec(x+X*w,y+Y*h+X*w*slx+Z*l*slz,z+Z*l)
  const a=pt(-.5,-.5,-.5),b=pt(.5,-.5,-.5),d=pt(.5,-.5,.5),e=pt(-.5,-.5,.5)
  const f=pt(-.5,.5,-.5),g=pt(.5,.5,-.5),i=pt(.5,.5,.5),j=pt(-.5,.5,.5)
  face(f,j,i,g,col,m);face(e,d,i,j,col,m);face(d,b,g,i,col,m);face(b,a,f,g,col,m);face(a,e,j,f,col,m);face(a,b,d,e,col,m,.64)
 }
 function stem(a,b,ra,rb,col,n=6,m=0,cap=true){
  if(!quality){
   n=n>5?5:min(n,4)
   if(ra<.025&&rb<.025&&m!==4)return
  }
  const dir=tmp.subVectors(b,a).normalize()
  const X=vec(0,1,0)
  if(abs(dir.y)>.95)X.set(1,0,0)
  X.cross(dir).normalize()
  const Z=vec().crossVectors(dir,X)
  let aa,bb
  for(let j=0;j<=n;j++){
   const w=j*tau/n,x=cos(w),z=sin(w)
   const A=a.clone().addScaledVector(X,x*ra).addScaledVector(Z,z*ra),B=b.clone().addScaledVector(X,x*rb).addScaledVector(Z,z*rb)
   if(j){
    face(aa,A,B,bb,col,m)
    if(cap&&rb>.08)face(bb,B,b,b,col,m)
   }
   aa=A;bb=B
  }
 }
 const post=(x,y,z,h,r,R,col,n=6,m=0)=>stem(vec(x,y,z),vec(x,y+h,z),r,R,col,n,m)
 function finish(mat){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(v,3))
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('detail',new T.Float32BufferAttribute(attr,3))
  g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox()
  const mesh=new T.Mesh(g,mat);mesh.receiveShadow=true;mesh.castShadow=true
  return mesh
 }
 return {face,box,stem,post,finish}
}
export function scenery(scene,M,i,quality=1){
 const r=rand(33388+7723*i),palette=looks[i], [fog,zenith,key,sky,lamp,silk,stone]=palette
 atlas??=[0,1,2,3].map((n)=>surface(rand(83151+n),n===0?256:512,n))
 const candles=Array.from({length:6},()=>new T.Vector4(0,0,0,0))
 const timer={value:0},world=new T.Group(),base=material(atlas,key,timer,candles,lamp,i,quality)
 const lamps=[],cells=new Map(),meshes=[]
 const border=0x514a46,rock=0x3c3332,wood=0x4b2d25,red=0x651d1b,gold=0xb98644,iron=0x302e33,tile=0x373337,bone=0xd6bea0
 const timber=[1,2,7,11,14].includes(i)
 let B,box,post,stem,face
 function at(x,z){
  const k=floor((x+15)/32)+','+floor((z+15)/32)
  if(!cells.has(k))cells.set(k,builder(quality))
  B=cells.get(k);({box,post,stem,face}=B)
 }
 function lantern(x,y,z,s=.68){
  post(x,y-.53*s,z,.92*s,.33*s,.34*s,lamp,8,4)
  post(x,y+.39*s,z,.23*s,.43*s,.17*s,iron)
  post(x,y-.58*s,z,.12*s,.29*s,.44*s,iron)
  if(s>.62&&quality){
   for(let k=0;k<4;k++){
    let a=k*pi/2
    post(x+cos(a)*.33*s,y-.52*s,z+sin(a)*.33*s,.93*s,.026*s,.026*s,gold,4)
   }
   post(x,y-.57*s,z,-.52*s,.044*s,.026*s,silk,4)
  }
  lamps.push([x,y,z])
 }
 function pillar(x,y,z,h,w=.39,col=red){
  post(x,y,z,h,w,w*.8,col,9,2)
  post(x,y,z,.64,w*1.72,w*1.45,stone,8)
  post(x,y+.55,z,.17,w*1.53,w*1.57,border,8)
  post(x,y+.75,z,.11,w*1.13,w*1.08,gold,8)
  post(x,y+h-.69,z,.12,w*1.01,w*1.02,gold,8)
  box(x,y+h-.33,z,w*2.24,.29,w*2.24,wood)
  box(x,y+h-.13,z,w*3.1,.24,w*3.1,gold)
 }
 function roof(x,y,z,w,d,h,flip=false,fine=false){
  // Swept hip roof. The eave and every raised corner share the same curve.
  const point=(u,v,H)=>flip?vec(x+v,y+H,z+u):vec(x+u,y+H,z+v)
  function pos(u,v,f){
   const X=u*w*.5*(1.-.45*f),Z=v*d*.5*(1.-.985*f)
   return point(X,Z,h*(.93*f*f+.07*f+.355*(1.-.64*f)*Math.pow(abs(u*v),4)))
  }
  for(let a=0;a<4;a++){
   const s=a%2?-1:1,n=fine?10:4,count=fine?4:2
   const p=(u,v)=>a<2?pos(u,s,v):pos(s,u,v)
   for(let k=0;k<n;k++){
    let u=2*k/n-1,b=2*(k+1)/n-1
    for(let row=0;row<count;row++){
     const v=row/count,V=(row+1)/count
     const A=p(u,v),D=p(b,v),C=p(b,V),E=p(u,V)
     face(A,D,C,E,tile,0,.72+r()*.27)
     if(!row){
      const Y=vec(0,-.15,0)
      face(A.clone().add(Y),D.clone().add(Y),D,A,wood)
      if(fine)stem(A,D,.06,.06,gold,4,0,false)
     }
     if(k===0||fine&&k%2===0)stem(A,E,k===0?.112:.046,k===0?.112:.046,k===0?border:0x57514e,4,0,false)
    }
   }
  }
  const ridge=w*.3
  stem(point(-ridge,0,h),point(ridge,0,h),.142,.142,border,6)
  for(let s of [-1,1]){
   const A=point(s*ridge,0,h),D=point(s*(ridge+.32),0,h+.43)
   stem(A,D,.153,.021,gold,5)
   for(let k of [-1,1]){
    const P=pos(s,k,0),Q=point(s*(w*.5+.38),k*(d*.5+.21),h*.36+.54)
    stem(P,Q,.129,.018,gold,5)
   }
  }
 }
 function banner(x,y,z,w,h,flip=false,col=silk){
  const p=r()*5.6
  const fold=(X,V,O=0)=>{
   let u=X*w+.12*V*sin(V*5+p),v=V*h,
     d=.069*w*sin(X*8+V*2+p)+.11*w*V*sin(X*3+p-V*5)+O
   return flip?vec(x+d,y-v,z+u):vec(x+u,y-v,z+d)
  }
  const n=7
  for(let k=0;k<n;k++){
   const a=k/n-.5,b=(k+1)/n-.5,fin=.93+.12*r()
   for(let j=0;j<4;j++){
    const l=j*.22,t=j===3?fin:l+.22
    face(fold(a,l),fold(b,l),fold(b,t),fold(a,j===3?t-r()*.17:t),col,3,.77+sin(k*.91)*.21)
    if(k===0||k===n-1){
     const a0=k===0?a+.022:b-.044
     face(fold(a0,l,.006),fold(a0+.023,l,.006),fold(a0+.023,t,.006),fold(a0,t,.006),gold)
    }
   }
  }
  for(let k=0;k<12;k++){
   const a=k*pi/6,b=a+pi/6,P=(v,d)=>fold(cos(v)*d,.29+sin(v)*d*w/h,.028)
   face(P(a,.27),P(b,.27),P(b,.236),P(a,.236),gold)
  }
  for(let t of [-1,1])face(fold(-.04*t,.214,.031),fold(.04*t,.214,.031),fold(.12*t,.29,.031),fold(.0,.435,.031),gold)
 }
 function rope(a,b,sag=1,flags=false){
  const n=9
  const pt=t=>{const v=a.clone().lerp(b,t);v.y-=sin(t*pi)*sag;return v}
  for(let k=0;k<n;k++){
   const A=pt(k/n),D=pt((k+1)/n)
   stem(A,D,.031,.031,wood,3,0,false)
   if(flags&&k>0&&k<n-1){
    const C=pt((k+.52)/n),V=vec(.12,-(.45+r()*.58),.08)
    face(A,C,C.clone().add(V),A.clone().add(V),r()>.4?silk:0xcca76b,3)
   }
  }
 }
 function portico(x,y,z,width,flip,grand){
  const h=grand?6.3:5.35,w=width+.92
  const p=(u,v,d=0)=>flip?vec(x+d,y+v,z+u):vec(x+u,y+v,z+d)
  const beam=(l,b,dep,col)=>box(x,y+l,z,flip?dep:w+2.7,b,flip?w+2.7:dep,col)
  for(let s of [-1,1]){
   let Q=p(s*w*.5,0)
   pillar(Q.x,y,Q.z,h,.373)
   for(let j of [-1,1]){
    let A=p(s*(w*.5-.54),h-.91,j*.78)
    lantern(A.x,A.y,A.z,.87)
    stem(p(s*w*.5,h-1.1,j*.18),p(s*(w*.5+.96),h-.08,j*.72),.14,.16,wood)
   }
   let D=p(s*(w*.5+1.14),h-.31)
   banner(D.x,D.y,D.z,1.44,h-.65,flip)
  }
  beam(h-.04,.41,.63,red);beam(h-.33,.1,.71,gold);beam(h+.26,.18,1.46,wood)
  roof(x,y+h+.31,z,w+4.13,4.16,1.87,flip,true)
  if(grand){
   box(x,y+h+1.91,z,flip?1:w+1.3,.94,flip?w+1.3:1,red)
   roof(x,y+h+2.12,z,w+2.21,3.33,1.41,flip,true)
   rope(p(-w*.5,h-1.41),p(w*.5,h-1.41),.49,true)
  }
 }
 function pagoda(x,y,z,s,levels,inverted=false){
  const dir=inverted?-1:1
  for(let j=0;j<levels;j++){
   const w=s*(1.-j*.09),h=s*.59,D=w*.92,H=y+dir*h
   box(x,(y+H)/2,z,w,h,D,wood,2)
   box(x,H-dir*.21,z,w*1.13,.27,D*1.13,red)
   for(let a of [-1,1]){
    for(let j=-2;j<=2;j++){
     const u=w*j*.163
     box(x+u,H-dir*h*.49,z+a*D*.504,w*.109,h*.29,D*.012,j%2?lamp:red,j%2?4:0)
     box(x+a*w*.503,H-dir*h*.49,z+u,w*.009,h*.29,D*.096,j%2?lamp:red,j%2?4:0)
    }
    box(x,H-dir*h*.32,z+a*D*.504,w*.96,.13,D*.036,border)
    box(x,H-dir*h*.66,z+a*D*.504,w*.96,.13,D*.036,border)
    if(j===0)lantern(x+a*w*.54,H-dir*.83,z+D*.51,.53)
   }
   roof(x,H,z,w*1.56,D*1.54,h*.69*dir,false,false)
   y+=dir*h*1.25
  }
  post(x,y,z,s*1.28*dir,s*.063,.02,iron)
  for(let j=0;j<4;j++)post(x,y+(j*.17+.25)*s*dir,z,s*dir*.074,s*(.186-.033*j),s*.049,gold)
 }
 // Each court is approached through its own rite. Keep the bridge width
 // completely clear below the eaves, including the offset of the shoulder cam.
 function threshold(x,y,z,width,f,group){
  const p=(u,v,d=0)=>f?vec(x+d,y+v,z+u):vec(x+u,y+v,z+d)
  const w=width*.5+.74,scale=group?1:.82
  const beam=(h,r,c)=>stem(p(-w-.7,h),p(w+.7,h),r,r,c,8)
  const hang=(u,h,k)=>{
   const a=p(u,h)
   lantern(a.x,a.y,a.z,k)
  }
  const seal=(h,s)=>{
   for(let j=0;j<32;j++){
    const a=tau*j/32,b=tau*(j+1)/32
    const v=(t,r,d=0)=>p(sin(t)*r,h+cos(t)*r,d)
    stem(v(a,s),v(b,s),.14,.14,gold,5,0,false)
    face(v(a,s-.13),v(b,s-.13),v(b,s-.218),v(a,s-.218),lamp,4)
    if(j%2===0)stem(v(a,s+.03),v(a,s+.21+(j%4===0?.34:0)),.083,.016,border,4)
   }
  }
  switch(i){
   case 0: case 15:
    portico(x,y,z,width,f,group)
    return
   case 1:
    for(let a of [-1,1]){
     for(let j=0;j<2;j++){
      const X=a*(w+j*.72)
      stem(p(X,0),p(X,8.5),.29,.16,wood)
      stem(p(X,2,-.45),p(X,6.7,.65),.15,.15,wood)
     }
     const A=p(a*(w+1.4),-.35)
     motif(A.x,A.y,A.z,f,1,true)
    }
    beam(7.2,.31,wood);beam(6.8,.12,gold)
    for(let a of [-1,1])stem(p(a*1.37,6.8),p(a*1.37,4.65),.079,.076,iron)
    box(x,y+5.16,z,f?1.09:4.06,.98,f?4.06:1.09,wood,2)
    for(let a of [-1,1]){
     const A=p(a*1.37,5.16)
     box(A.x,A.y,A.z,f?1.17:.18,1.05,f?.18:1.17,gold)
    }
    break
   case 2:case 14:
    for(let a of [-1,1]){
     stem(p(a*w,0),p(a*w,6.41),.164,.096,wood)
     const A=p(a*(w+1.51),-.04)
     motif(A.x,A.y,A.z,f,1,true)
    }
    rope(p(-w,6),p(w,6),1.13,true)
    for(let j=-3;j<=3;j++){
     const v=j/3,h=6.-cos(v*pi*.5)
     hang(v*w,h-.34,j===0?1.13:.7)
    }
    break
   case 3:case 16:
    for(let a of [-1,1]){
     const X=w+.9
     for(let j=0;j<(group?3:1);j++){
      let A=p(a*(X+j*.18),-.42,j*.86)
      boneArc(A.x,A.y,A.z,(7.1-j*.69)*scale,f?a*pi*.5:a>0?0:pi,true)
     }
    }
    break
   case 4:
    for(let a of [-1,1]){
     const A=p(a*(w+1.51),-.58)
     hand(A.x,A.y,A.z,7.6*scale)
    }
    beam(5.24,.24,0xa57453);beam(5.66,.19,gold)
    for(let j=-2;j<=2;j++)hang(j*.75,4.86,.73)
    break
   case 5:
    for(let a of [-1,1])for(let j=0;j<7;j++){
     const X=a*(w+j*.63)
     stem(p(X,-.19),p(X-.86*a,8.31-j*.63),.303,.018,iron,5)
    }
    for(let j=0;j<3;j++)rope(p(-w,6.71+.35*j),p(w,6.96-.4*j),.92+j*.52)
    break
   case 6:
    for(let a of [-1,1]){
     const Q=p(a*(w+1.6),-1.3)
     blossom(Q.x,Q.y,Q.z,3.3)
     let A=p(a*(w+.1),-.2)
     for(let j=1;j<=13;j++){
      const h=j/13,t=h*pi*.5,C=p(a*(w*cos(t)+sin(h*13)*.33),7.*sin(t),.52*sin(h*8))
      stem(A,C,.263-.11*h,.242-.1*h,0x861c47,7);A=C
      if(j%2)stem(A,A.clone().add(vec(.04,.43,.33)),.18,.014,0xf99ca1)
     }
    }
    break
   case 7:
    for(let a of [-1,1]){
     const A=p(a*(w+1.41),-.16)
     shroud(A.x,A.y,A.z,6.1*scale,f,true)
    }
    rope(p(-w-1.51,5.71),p(w+1.51,5.71),.53,true)
    break
   case 8:
    for(let a of [-1,1]){
     stem(p(a*w,0),p(a*(w+.54),7.4),.24,.089,wood)
     const Q=p(a*(w+.66),6.78)
     banner(Q.x,Q.y,Q.z,1.4,6.67,f)
    }
    rope(p(-w-.5,7),p(w+.5,6),1.23,true)
    break
   case 9:
    seal(1.4,w+.24)
    for(let a of [-1,1])stem(p(a*w,0),p(a*w,2.4),.44,.29,iron,8)
    break
   case 10:
    for(let a of [-1,1])for(let j=0;j<7;j++){
     const P=p(a*(w+j*.51),-.36,j%3-.88)
     bamboo(P.x,P.y,P.z,6.3+r()*4.73,a*r()*1.48)
    }
    rope(p(-w,7.2),p(w,6.5),1.1,true)
    break
   case 11:
    for(let a of [-1,1]){
     const A=p(a*w,0)
     pillar(A.x,A.y,A.z,7.1,.28)
     for(let j=0;j<3;j++){
      const Q=p(a*(w+j*.72),6.61,.3*j-.19)
      banner(Q.x,Q.y,Q.z,1.5,6.44-j*.23,f)
     }
    }
    beam(6.83,.29,gold)
    for(let j=-4;j<=4;j++){
     let A=p(j*w/5,6.77)
     banner(A.x,A.y,A.z,w*.22,1.73-.43*abs(j)/4,f)
    }
    break
   case 12:
    for(let a of [-1,1]){
     const A=p(a*(w+.63),0)
     motif(A.x,A.y,A.z,f,a,true)
     stem(p(a*(w+1.21),0),p(a*(w-.48),5.71),.56,.22,bone,5)
    }
    break
   case 13:
    for(let a of [-1,1]){
     const Q=p(a*w,0);pillar(Q.x,Q.y,Q.z,6.7,.36,border)
     hang(a*w*.81,4.3,.89)
    }
    beam(6.61,.31,iron);beam(5.13,.21,stone);beam(5.36,.06,lamp)
    break
   case 17:
    for(let a of [-1,1]){
     const Q=p(a*w,0);pillar(Q.x,Q.y,Q.z,6.3,.42,iron)
     stem(p(a*w,6.21),p(a*w,7.6),.47,.026,iron,6)
    }
    beam(4.95,.3,iron);beam(5.24,.11,gold)
    seal(6.34,1.73)
    break
  }
 }
 function sacred(x,y,z,R){
  // Gilded concentric inscription around arenas, scraped away in places.
  const p=(a,w)=>vec(x+cos(a)*w,y+.014,z+sin(a)*w)
  for(let j=0;j<80;j++){
   const a=tau*j/80,t=tau*(j+1)/80
   if(r()>.07)face(p(a,R),p(t,R),p(t,R-.063),p(a,R-.063),gold)
   if(r()>.18)face(p(a,R-.64),p(t,R-.64),p(t,R-.72),p(a,R-.72),0x885440)
   if(j%5===0)face(p(a,R-.13),p(a+.032,R-.35),p(a,R-.63),p(a-.032,R-.35),gold)
   else if(r()>.22)face(p(a,R-.21),p(a+.011,R-.21),p(a+.022,R-.53),p(a+.009,R-.53),0x80562d)
  }
 }
 function shroud(x,y,z,h,flip,white=false){
  const p=(a,b,v=0)=>flip?vec(x+v,y+b*h,z+a*h):vec(x+a*h,y+b*h,z+v)
  const col=white?0xdacdb1:0x665043
  stem(p(0,.19),p(.021,.71),.21*h,.149*h,col,7)
  stem(p(.021,.72),p(-.018,.88,.056),.117*h,.088*h,col,7)
  stem(p(.02,.72),p(.011,.95),.085*h,.022*h,wood)
  for(let a of [-1,1]){
   stem(p(a*.36,.52),p(.0,.65),.103*h,.079*h,col,5)
   stem(p(a*.39,.5),p(a*.38,.26),.086*h,.13*h,col,5)
  }
  stem(p(0,.31),p(0,.34),.218*h,.221*h,silk,7)
  stem(p(0,.19),p(0,.031,.04),.213*h,.256*h,col,7)
 }
 function mirror(x,y,z,S,flip){
  const p=(a,s,off=0)=>flip?vec(x+off,y+S*(1.14+sin(a)*s),z+S*cos(a)*s):vec(x+S*cos(a)*s,y+S*(1.14+sin(a)*s),z+off)
  for(let j=0;j<24;j++){
   const a=j*tau/24,b=(j+1)*tau/24
   face(p(a,0),p(a,1),p(b,1),p(b,0),0x5cacc9,0,.8+r()*.29)
   stem(p(a,1),p(b,1),.063*S,.061*S,gold,5,0,false)
   if(j%3===0)stem(p(a,1),p(a,1.37),.107*S,.014*S,gold,5)
   face(p(a,.85),p(b,.85),p(b,.89),p(a,.89),lamp,4)
  }
  post(x,y,z,S*.32,S*.72,S*.28,iron)
 }
 function boneArc(x,y,z,S,ang,long=false){
  const p=(u,v)=>vec(x+cos(ang)*S*u,y+S*v,z+sin(ang)*S*u)
  const P=[p(0,0),p(.17,.38),p(.20,.68),p(.14,.84),p(-.02,.97),p(long?-.47:-.18,1)]
  for(let j=0;j<5;j++)stem(P[j],P[j+1],S*(.092-.015*j),S*(.077-.015*j),bone,6)
 }
 function blossom(x,y,z,S){
  const stem0=vec(x,y,z)
  for(let j=0;j<10;j++){
   const a=j*pi*.2,h=S*(.87+r()*.45)
   const p=(w,t)=>vec(x+cos(a+w)*t*S,y+h*(t*t),z+sin(a+w)*t*S)
   face(stem0,p(.41,.65),p(0,1),p(-.41,.65),j%2?silk:0x872348)
   stem(p(.03,.6),p(0,.96),.058*S,.014*S,0xff6588,4)
  }
  post(x,y,z,S*.78,.18*S,.27*S,lamp,9,4)
 }
 function bamboo(x,y,z,h,lean){
  const p=t=>vec(x+lean*t,y+h*t,z+.05*t)
  stem(p(0),p(1),.113,.056,0x475333)
  for(let k=0;k<5;k++){
   const t=.26+k*.16,P=p(t)
   stem(P,p(t+.011),.124,.121,0x8f925b,5)
   let Q=P.clone().add(vec(r()*2-1,r()*.83+.25,r()*2-1))
   stem(P,Q,.047,.019,0x797849,4)
   for(let j=0;j<7;j++){
    const a=r()*tau,d=r()*.77+.4
    face(Q,Q.clone().add(vec(cos(a+.2)*.5,.25,sin(a+.2)*.5)),Q.clone().add(vec(cos(a)*d,-.13,sin(a)*d)),Q.clone().add(vec(cos(a-.2)*.46,.21,sin(a-.2)*.48)),0x4c663a)
   }
  }
 }
 function hand(x,y,z,S){
  const clay=0x966144
  post(x,y,z,S*.44,S*.24,S*.32,clay,9)
  for(let k=-2;k<=2;k++){
   const t=k*.119,h=1.-abs(k)*.075
   const A=vec(x+t*S,y+S*.41,z),D=vec(x+t*S*1.27,y+S*h*.82,z+S*.064)
   stem(A,D,S*.086,S*.061,clay,8)
   stem(D,vec(D.x,y+S*h,z+S*.14),S*.062,S*.046,clay,8)
   stem(A.clone().lerp(D,.45),A.clone().lerp(D,.53),S*.081,S*.082,gold,8)
  }
  post(x,y,z,S*.17,S*.31,S*.36,gold,9)
 }
 function censer(x,y,z,S){
  post(x,y,z,S*.19,S*.71,S*.48,border,8)
  post(x,y+.15*S,z,S*.54,S*.43,S*.58,0x806144,8)
  post(x,y+.64*S,z,S*.08,S*.64,S*.67,gold,8)
  post(x,y+.72*S,z,S*.03,S*.55,S*.55,lamp,8,4)
  for(let k=0;k<7;k++){
   const a=k*tau/7,W=S*(.33+r()*.49)
   const A=vec(x+cos(a)*.28*S,y+.72*S,z+.28*sin(a)*S)
   const C=A.clone().add(vec(cos(a)*.15*S,W,sin(a)*.15*S))
   stem(A,C,.026*S,.022*S,wood,4);stem(C,C.clone().add(vec(0,.079*S,0)),.025*S,.014*S,lamp,4,4)
  }
  lamps.push([x,y+.82*S,z])
 }
 function motif(x,y,z,f,dir,high=true){
  const a=f?0:pi*.5,s=high?1:.58
  const p=(u,v,d)=>f?vec(x+d,y+v,z+u):vec(x+u,y+v,z+d)
  const slab=(h,w,l,d,col)=>box(x,y+h,z,f?d:w,l,f?w:d,col)
  switch(i){
   case 0:
   case 8:
    if(!high||r()<.26){censer(x,y,z,1.15);break}
    post(x,y,z,7,.088,.071,wood)
    stem(p(-.96,6.4,0),p(.96,6.4,0),.065,.065,gold)
    banner(x,y+6.38,z,1.62,5.84,f);post(x,y+6.91,z,.54,.141,.016,gold)
    break
   case 1:
    slab(2.31*s,1.49,4.3*s,1.25,wood);slab(1.98*s,1.61,.15,1.39,gold);slab(3.74*s,1.61,.15,1.39,gold)
    for(let b of [-1,1])stem(p(.22*b,4.21*s,0),p(1.1*b,7*s,0),.047,.047,iron)
    break
   case 2:
    for(let j of [-1,1])stem(p(j*1.36,0,0),p(j*1.36,3*s,0),.089,.083,wood)
    slab(.5,3,.94,1.21,wood);slab(3*s,3.7,.17,2.13,0x476e66)
    for(let j of [-1,0,1]){
     let P=p(j*.96,2.58*s,-dir*.62);lantern(P.x,P.y,P.z,.61)
    }
    break
   case 3:case 16:boneArc(x,y,z,4.9*s,a+pi*(dir>0?1:0));break
   case 4:hand(x,y,z,5.5*s);break
   case 5:
    for(let j=-2;j<=2;j++)stem(p(j*.4,0,0),p(j*.47,(2.45+r()*3.3)*s,dir*.26),.14,.009,iron,5)
    rope(p(-1,2.14*s,0),p(1,1.98*s,0),.91)
    break
   case 6:blossom(x,y,z,1.68);break
   case 7:shroud(x,y,z,3.2*s,f,true);break
   case 9:mirror(x,y,z,2.84*s,f);break
   case 10:
    for(let j=0;j<3;j++)bamboo(x+r()-.5,y,z+r()-.5,s*(5.4+2.6*r()),1.25*r()-.6)
    break
   case 11:
    for(let j of [-1,1]){
     const P=p(j*.65,5.5*s,0)
     banner(P.x,P.y,P.z,1.34,5.4*s,f)
    }
    slab(5.56*s,3.2,.21,.21,gold);post(x,y,z,5.55*s,.108,.089,wood)
    break
   case 12:
    for(let j=0;j<5;j++)stem(p(r()*1.6-.8,0,0),p(r()*1.6-.8,(1.32+3*r())*s,dir*r()),.37,.19,0xddd5c7)
    break
   case 13:
    post(x,y,z,1.63,.32,.19,stone);post(x,y+1.56,z,.26,.64,.39,stone)
    lantern(x,y+2.14,z,.81);post(x,y+2.42,z,.59,.69,.071,border);break
   case 14:
    slab(.56,3.1,1.11,1.2,wood);slab(1.11,3.33,.09,1.34,silk)
    for(let j=-1;j<=1;j++){
     const P=p(j*.9,1.14,0);post(P.x,P.y,P.z,.2,.16,.42,gold)
     post(P.x,P.y+.19,P.z,.18,.33,.17,0x8e1c19);post(P.x,P.y+.34,P.z,.18,.17,.148,bone)
    }
    break
   case 15:case 17:
    post(x,y,z,4.8*s,.53,.36,iron,5);post(x,y+4.79*s,z,.81,.36,.01,gold,5)
    for(let j of [1,3])post(x,y+j*s,z,.12,.54,.54,lamp,5,4)
    break
  }
 }
 const tiles=M.tiles
 function clear(x,z,size=0,exclude=null,below=Infinity){
  return !tiles.some(o=>o!==exclude&&o.y<below&&abs(o.x-x)<o.w*.5+size&&abs(o.z-z)<o.d*.5+size)
 }
 // Bespoke landmarks of the first court. Keep overhead detail above the
 // camera and the solid parts on the same footprints as navigation.
 const paving={bell:0x775648,crypt:0x4c5457,cloister:0x88503a,reed:0x596c65,snow:0x94929a}
 function foundryBell(x,y,z,s){
  const bronze=0x665034
  for(const [h,l,r1,r2,c] of [[0,.23,1.34,1.33,gold],[.23,.56,1.31,1.08,bronze],[.79,1.42,1.08,.94,bronze],[2.21,.41,.94,.62,bronze],[2.62,.22,.62,.18,gold]])
   post(x,y+h*s,z,l*s,r1*s,r2*s,c,16)
  for(const h of [.32,.68,1.91,2.14])post(x,y+h*s,z,.073*s,(1.1+max(0,.71-h)*.6-h*.05)*s,(1.1+max(0,.71-h)*.6-h*.05)*s,gold,16)
  for(let j=0;j<12;j++){
   const a=j*pi/6
   stem(vec(x+sin(a)*s,y+1.65*s,z+cos(a)*s),vec(x+sin(a)*1.13*s,y+1.65*s,z+cos(a)*1.13*s),.102*s,.068*s,gold,5)
  }
  post(x,y-.32*s,z,.5*s,.19*s,.13*s,iron)
 }
 function masonry(b){
  const {x,y,z,w,d,h,style}=b
  if(style==='bell'){pillar(x,y,z,h,.88,red);return}
  const shelves=style==='books',white=style==='snow'
  box(x,y+h*.47,z,w,h*.94,d,shelves?wood:style==='reed'?0x3c5050:rock,shelves?2:1)
  for(const Y of [.15,h-.23])box(x,y+Y,z,w+.18,.3,d+.18,white?0xc3c8c8:border,1)
  if(shelves){
   for(let k=0;k<5;k++){
    box(x,y+.52+k*.62,z,w+.22,.08,d+.26,red)
    for(let j=0;j<9;j++)box(x-w*.41+j*w*.102,y+.77+k*.62,z,.37,.4,d+.13,[gold,bone,0x803620,0x956e42][(j+k*3)%4],2)
   }
  }else if(style==='crypt'){
   for(const dir of [-1,1])for(let k=-1;k<=1;k++){
    const X=x+(d>w?dir*w*.51:k*w*.28),Z=z+(d>w?k*d*.28:dir*d*.51)
    shroud(X,y+.24,Z,2.35,d>w,true)
   }
  }else{
   for(let j=-1;j<=1;j++)box(x+w*.36*j,y+h*.55,z,.163,h*.64,d+.13,white?bone:gold)
   if(white)box(x,y+h-.04,z,w+.31,.18,d+.31,0xe5dde2)
  }
 }
 function templeCourt(o){
  const {x,y,z,w,d,theme:f}=o,hw=w*.5,hd=d*.5,near=o.ceiling<10
  const random=rand(98319+o.id)
  for(const b of o.blocks||[])masonry(b)
  if(f==='bell'){
   // A suspended bronze bell on the skyline and a procession of prayer cords.
   if(o.id===1){
    box(x,y+5.9,z-4.7,14,.47,.64,red)
    box(x,y+6.12,z-4.7,15,.16,.83,gold)
    roof(x,y+6.21,z-4.7,16,7,3.85,false,true)
    foundryBell(x,y+3.42,z-4.7,.86)
    for(let s of [-1,1])banner(x+s*3.49,y+5.68,z-4.7,1.48,4.89)
   }
   if(o.kind==='start'){
    for(const side of [-1,1]){
     const X=x+side*(hw+.48)
     for(let k=0;k<4;k++){
      const zz=z-hd+1+k*1.7
      pillar(X,y-.72,zz,5.92+k*.49,.42)
      banner(X,y+4.7+k*.47,zz,1.46,4.2+k*.44,true)
     }
     rope(vec(X,y+5,z-hd),vec(x+side*3.2,y+5.9,z-hd),.96,true)
    }
   }
   if(o.id!==1&&o.kind!=='start')for(const s of [-1,1]){
    const X=x+(hw+.6)*s
    for(let k=0;k<3;k++)foundryBell(X,y+.6,z-hd+1+k*1.35,.45)
   }
  }else if(f==='crypt'){
   // Low vaulted ossuary. Exterior vaults cannot spill onto the deck above.
   const H=near?5.32:6.4
   const enclosed=o.y<0||near
   if(enclosed){
    box(x,y+H+.25,z,w+.68,.45,d+.68,0x2b2828,1)
    for(let j=-1;j<=1;j++){
     const zz=z+d*.345*j
     box(x,y+H-.03,zz,w+.31,.37,.42,0x40312b,2)
     for(const side of [-1,1]){
      const X=x+side*(hw-.29)
      if(!j&&o.open.some(a=>a.side===(side>0?'e':'w')))continue
      pillar(X,y,zz,H,.31,0x3d4146)
      stem(vec(X,y+H-2.19,zz),vec(X-side*2.27,y+H,zz),.24,.19,border)
      post(X-side*1.39,y+H-1.29,zz,.66,.203,.13,0x7ec7be,6,4)
      post(X-side*1.39,y+H-.65,zz,.7,.028,.03,iron)
     }
    }
   }
   for(let side of [-1,1]){
    const X=x+(hw+.35)*side
    if(o.open.some(a=>a.side===(side>0?'e':'w')))continue
    box(X+side*.51,y+H*.45,z,.7,.9*H,d,0x434546,1)
    for(let k=0;k<5;k++){
     const zz=z+d*(k-2)*.184
     shroud(X,y+.03,zz,3.6*min(1,H/5),true,true)
     post(X-side*.76,y+.14,zz,.33,.055,.052,0x8ad5bc,5,4)
    }
   }
  }else if(f==='cloister'){
   // Charred library with gold sutra tablets and incandescent gaps in the wall.
   for(const side of [-1,1]){
    const Z=z+(hd+.72)*side
    if(o.open.some(a=>a.side===(side>0?'s':'n')))continue
    for(let k=0;k<12;k++){
     const X=x+w*(k-5.5)/12,h=2.3+random()*3.7
     box(X,y+h*.5,Z,w/13,h,.82,iron,2)
     box(X,y+h*.59,Z-side*.426,w/24,h*.42,.032,k%3?red:gold)
     if(k%3!==1)post(X+.29,y,Z-side*.47,h*.39,.085,.002,0xff5414,4,4)
    }
    rope(vec(x-hw,y+5,Z),vec(x+hw,y+4.8,Z),1.69,true)
   }
   if(o.id===5||o.id===7){
    for(const s of [-1,1])for(const a of [-1,1]){
     const X=x+(hw+.12)*s,Z=z+(hd-.49)*a
     pillar(X,y,Z,8.4,.62,red);banner(X,y+7.9,Z,2.61,7.32)
    }
    roof(x,y+8.36,z,w+3.4,d+3.3,4.32,false,true)
    roof(x,y+11.46,z,w*.72,d*.61,3.26,false,true)
   }
  }else if(f==='reed'){
   // Piers skirt a drowned bamboo grove. Distinct jade lighting and black water.
   for(let s of [-1,1]){
    const X=x+(hw+1.6)*s
    if(o.open.some(a=>a.side===(s>0?'e':'w')))continue
    box(X+s*1.5,y-1.3,z,6,.19,d,0x224547,1)
    for(let j=0;j<(quality?13:7);j++){
     const Z=z+(random()-.5)*d
     bamboo(X+s*random()*2.1,y-1.32,Z,4.3+random()*(near?3:9),random()-.46)
     if(j%4===0)post(X,y+.1,Z,.37,.13,.05,0x5be3c3,5,4)
    }
   }
   if([19,21,27].includes(o.id))for(const s of [-1,1]){
    const X=x+s*(hw+.25)
    rope(vec(X,y+4.2,z-hd),vec(X,y+4.8,z+hd),1.55,true)
   }
  }else if(f==='snow'){
   // Broken steles and white funeral cloth on an exposed, blue-grey ridge.
   for(const s of [-1,1]){
    const Z=z+s*(hd+.64)
    if(o.open.some(a=>a.side===(s>0?'s':'n')))continue
    for(let k=-3;k<=3;k++){
     const X=x+w*.129*k,H=2.2+random()*5
     stem(vec(X,y-1.18,Z),vec(X+.6*s,y+H,Z),.64,.38,0x676774,5,1)
     post(X+.6*s,y+H-.12,Z,.24,.52,.39,0xe4dfe2,5,1)
     if(k%2===0)banner(X,y+H-.29,Z-s*.58,1.11,H-.86,false,0xe4dcd1)
    }
   }
   if(o.id===15){
    mirror(x,y+1,z-hd-3,7.38,false)
    for(const s of [-1,1])hand(x+s*10,y,z-hd-1.4,10)
   }
  }
 }
 function templeBridge(o){
  const {x,y,z,w,d,dx,dz,theme:f}=o,along=o.axis==='x',L=along?w:d,W=along?d:w
  const P=(u,v,h)=>vec(x+(along?u:v),y+h+u*(along?dx:dz),z+(along?v:u))
  if(f==='crypt'||f==='cloister'){
   const low=f==='crypt'
   for(const k of [-1,1]){
    const u=k*L*.26,h=low?4.5:5.85
    const a=P(u,-W/2,h),b=P(u,W/2,h)
    for(const t of [-1,1]){
     const p=P(u,t*W/2,0)
     pillar(p.x,p.y,p.z,h,.19,low?border:red)
     if(!low)banner(p.x,p.y+h-.14,p.z,1.72,h-.69,!along)
    }
    stem(a,b,.175,.175,low?iron:wood,6)
    if(low)rope(a,b,.53,false)
    else rope(a,b,.68,true)
   }
  }else if(f==='reed'||f==='snow'){
   for(let side of [-1,1]){
    const v=side*(W*.5+.04)
    rope(P(-L*.5,v,1.55),P(L*.5,v,1.55),.55,f==='reed')
    if(f==='snow')for(const k of [-1,1]){
     const p=P(k*L*.28,v,0)
     post(p.x,p.y,p.z,4.4,.1,.065,iron)
     banner(p.x,p.y+4.2,p.z,1.1,3.1,!along,0xe5e2dc)
    }
   }
  }
 }
 function bridge(o){
  const {x,y,z,w,d,dx=0,dz=0}=o,along=o.axis==='x',L=along?w:d,W=along?d:w,slope=along?dx:dz
  const P=(u,v,h=0)=>vec(x+(along?u:v),y+h+slope*u,z+(along?v:u))
  const plank=(u,v,h,l,b,e,co,m=0)=>{
   const A=P(u,v,h);box(A.x,A.y,A.z,along?l:b,e,along?b:l,co,m)
  }
  const boarded=i===0?o.theme==='reed'||o.theme==='cloister':timber||r()<.37,col=paving[o.theme]??(boarded?0x7d5a49:stone)
  box(x,y-.28,z,w,.54,d,boarded?wood:rock,boarded?2:1,dx,dz)
  if(abs(slope)>.01){
   const n=max(2,Math.ceil(abs(L*slope)/.238)),l=L/n
   for(let k=0;k<n;k++)plank((k+.5)*l-L/2,0,-.123,l+.018,W,.27,col,boarded?2:1)
  }else plank(0,0,-.071,L,W,.142,col,boarded?2:1)
  const n=max(2,Math.round(L/3.2))
  for(let s of [-1,1]){
   const edge=(W*.5-.072)*s
   const rail=(h,b,e,col)=>{
    const A=P(0,edge,h)
    box(A.x,A.y,A.z,along?L:b,e,along?b:L,col,0,dx,dz)
   }
   rail(.094,.29,.26,border);rail(.91,.148,.149,boarded?wood:border)
   if(!boarded)rail(.42,.084,.087,0x7f7263)
   for(let k=0;k<=n;k++){
    const q=k/n*L-L*.5,A=P(q,edge),tall=k===0||k===n
    if(tall){
     post(A.x,A.y-.29,A.z,1.56,.244,.184,boarded?wood:stone)
     post(A.x,A.y+1.13,A.z,.144,.256,.193,gold)
     lantern(A.x,A.y+1.58,A.z,.55)
    }else{
     box(A.x,A.y+.382,A.z,.18,1.29,.18,border)
     if(boarded)rope(P(q,edge,.784),P(q+L/n,edge,.784),.386)
    }
   }
  }
 }
 function court(o){
  const {x,y,z,w,d}=o,starts=o.kind==='start'||o===tiles[0],arena=o.kind==='boss'||o.kind==='side'
  const ceiling=o.ceiling??Infinity
  const high=ceiling>7.39,low=ceiling<5.5
  const board=i===0?o.theme==='reed'||o.theme==='cloister':timber&&(starts||r()<.7),col=paving[o.theme]??(board?0x876656:stone)
  box(x,y-.48,z,w,.96,d,col,board?2:1)
  // A band of fractured setts, ash slips or scraps of painted paper. Use a
  // separate random stream, so changing quality cannot move a landmark.
  const pebbles=rand(183801+562*i+o.id*1003)
  for(let n=0;n<(quality?101:32);n++){
   const a=pebbles()*tau,radius=.19+.79*sqrt(pebbles())
   const X=x+cos(a)*radius*w*.5,Z=z+sin(a)*radius*d*.5
   const paper=i===7||i===11,ash=pebbles(),L=.024+pebbles()**4*(paper?.28:.137),k=pebbles()*tau
   const shade=paper?ash<.5?bone:gold:ash<.29?silk:ash<.38?gold:rock
   const q=(u,v,Y=0)=>vec(X+L*(u*cos(k)-v*sin(k)),y+.013+Y,Z+L*(u*sin(k)+v*cos(k)))
   face(q(-1,-.41),q(1,-.36),q(.83,.38,.027),q(-.91,.38,.003),shade)
  }
  box(x,y-.841,z,w+.57,.31,d+.57,border,1)
  box(x,y-1.15,z,w-.6,.53,d-.6,rock)
  if(arena)sacred(x,y,z,min(w,d)*.379)
  if(starts&&[0,4,9,11,13,15,17].includes(i))sacred(x,y,z,min(w,d)*.274)
  const lowY=(M.minY??-23)-15
  for(let a of [-1,1])for(let b of [-1,1]){
   let X=x+(w*.5-1.9)*a,Z=z+(d*.5-1.9)*b
   if(clear(X,Z,1.69,o,y)){
    post(X,lowY,Z,y-lowY-1,1.89,1.31,rock,7,1)
    post(X,y-3,Z,1.68,1.36,2.56,border,7,1)
   }
  }
  let gate=false
  for(let side of ['n','e','w','s']){
   const f=side==='e'||side==='w',dir=side==='n'||side==='w'?-1:1
   const L=f?d:w,D=f?w:d
   const P=(u,v,h)=>vec(x+(f?(D*.5+v)*dir:u),y+h,z+(f?u:(D*.5+v)*dir))
   const beam=(u,v,h,l,e,a,co,m=0)=>{
    const A=P(u,v,h)
    box(A.x,A.y,A.z,f?a:l,e,f?l:a,co,m)
   }
   const open=o.open.find(v=>v.side===side),gap=open?.width||0
   const gateway=gap&&!gate&&ceiling>8.85&&(starts||arena||o.id%5===1)
   if(gateway){
    const A=P(0,.002,0)
    threshold(A.x,y,A.z,gap,f,starts||arena)
    gate=true
   }
   const points=gap?[[-L/2,-gap/2],[gap/2,L/2]]:[[-L/2,L/2]]
   for(let [a,b] of points){
    const length=b-a,n=Math.ceil(length/3.91),mid=(a+b)*.5
    if(length<.45)continue
    beam(mid,-.141,.213,length,.42,.47,border,1)
    beam(mid,-.13,.52,length,.167,.565,stone)
    if(!gap&&r()<.54)beam(mid,-.147,.77,length,.13,.147,wood)
    for(let k=0;k<n;k++){
     const u=a+k*length/n,h=k===0?.99:.71+r()*.21
     beam(u,-.125,h*.5,.489,h,.489,stone,1)
     beam(u,-.125,h,.533,.135,.533,border)
     if(k===0&&r()<.5)beam(u,-.125,h+.122,.344,.193,.344,gold)
    }
    if(gap){
     if(length>2.9&&!gateway){
      let P0=P(mid,-.04,0)
      if(r()<.44||starts)censer(P0.x,y+.49,P0.z,.78)
      else {
       post(P0.x,y+.428,P0.z,1.87,.094,.071,wood)
       lantern(P0.x,y+2.36,P0.z,.68)
      }
     }
    }else if(!low){
     const A=P(0,.76,-.65),H=P(0,.76,0)
     if((i!==0||o.theme==='bell')&&clear(A.x,A.z,.54,o)){
      box(A.x,A.y,A.z,f?1.63:5.4,1.29,f?5.4:1.63,rock,1)
      motif(H.x,y,H.z,f,dir,high)
     }
     if(starts||arena||i!==0&&r()<.27){
      const Q=P(-L*.38,.32,0),W=P(L*.38,.32,0),h=min(ceiling-.6,starts?7.13:4.33+r()*3.1)
      for(let pt of [Q,W]){
       post(pt.x,y,pt.z,h,.146,.107,wood)
       post(pt.x,y+h-.2,pt.z,.66,.196,.008,gold)
       if(starts||arena||r()<.46)banner(pt.x,y+h-.33,pt.z,1.3,h-1,f)
      }
      Q.y+=h-.25;W.y+=h-.25;rope(Q,W,1.75,true)
     }
    }
    if(length>2){
     // Low broken fragments and chips at the edges, clear of the fighting floor.
     for(let j=0;j<length*.97;j++){
      const A=P(a+r()*length,-.52-r()**2*1.45,.006),w=.034+r()**3*.31
      stem(A,A.clone().add(vec(.034,w*.61,0)),w,w*.62,r()>.31?border:rock,4)
     }
    }
   }
  }
 }
 for(const o of tiles){
  at(o.x,o.z)
  if(o.kind==='bridge'){bridge(o);if(i===0)templeBridge(o)}
  else{court(o);if(i===0)templeCourt(o)}
 }
 const occupied=[],depth=(M.minY??-24)-16
 function landmark(x,y,z,s,major=false){
  if(!clear(x,z,s*.84)||occupied.some(o=>hypot(o.x-x,o.z-z)<(o.s+s)*.74))return
  occupied.push({x,z,s});at(x,z)
  post(x,depth,z,y-depth,s*.82,s*.56,rock,8,1)
  post(x,y-2,z,2,s*.58,s*.72,border,8,1)
  if(i===15){pagoda(x,y+42,z,s,6,true);return}
  if(i===16||i===3){
   for(let k=-2;k<=2;k++)boneArc(x,y,z+k*1.1,s*(2.3-.134*abs(k)),x>0?0:pi,true)
  }else if(i===4)hand(x,y,z,s*2.51)
  else if(i===6)blossom(x,y,z,s*1.26)
  else if(i===9)mirror(x,y,z,s,false)
  else if(i===7)shroud(x,y,z,s*2.8,false,true)
  else if(i===5||i===12||i===17){
   for(let k=0;k<6;k++){
    const a=tau*k/6
    const A=vec(x+cos(a)*s*.36,y,z+sin(a)*s*.36)
    stem(A,A.clone().add(vec(2*cos(a),s*(1.6+r()*1.61),2*sin(a))),s*.184,.025,i===12?0xddd5cd:iron,6)
   }
  }else if(i===10)for(let k=0;k<5;k++)bamboo(x+r()*5-2.5,y,z+r()*5-2.5,s*(1.13+r()),r()*2-1)
  else if(i===1||i===8){
   stem(vec(x,y,z),vec(x+1,y+s*2.4,z),s*.59,s*.37,stone,7,1)
   if(i===1)for(let k=0;k<6;k++){
    const t=y+(.49+k*.34)*s
    box(x,t,z+s*.55,s*.6,.95,1.2,wood,2)
    for(let j of [-1,1])box(x+j*s*.22,t,z+s*.55,.19,1.04,1.31,gold)
   }
  }else pagoda(x,y,z,s,major?6:3+floor(r()*2))
 }
 const start=tiles[0]
 landmark(start.x+16,start.y+1.45,start.z-16,6.14,true)
 landmark(start.x-18,start.y-19,start.z-10,4.6)
 const closed=tiles.filter(o=>o.kind!=='bridge')
 for(let o of closed){
  if(occupied.length>(i===0?8:16))break
  const dx=r()<.5?-1:1,dz=r()<.5?-1:1
  landmark(o.x+dx*16,o.y-7-r()*8,o.z+dz*16,5.1+r()*4)
 }
 for(let b of cells.values()){
  const mesh=b.finish(base)
  world.add(mesh);meshes.push(mesh)
 }
 cells.clear();B=box=post=stem=face=null
 const skybox=firmament(i,palette,atlas[0],timer),dust=motes(i,null,lamp,quality,timer),glow=motes(i,lamps,lamp,quality,timer)
 const sun=new T.DirectionalLight(key,2.63),hemi=new T.HemisphereLight(sky,0xb78078,1.26),fill=new T.DirectionalLight(0xc3d4ed,.84)
 sun.castShadow=quality>0
 const shadow=sun.shadow,sz=quality>1?2048:1024,reach=quality>1?25:18
 shadow.mapSize.set(sz,sz);shadow.bias=-.00031;shadow.normalBias=.028
 Object.assign(shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach,near:.72,far:112})
 shadow.camera.updateProjectionMatrix()
 scene.fog=new T.FogExp2(rgb(fog).multiplyScalar(.62),.026)
 fill.position.set(1.48,.55,.77)
 world.add(skybox,dust,glow,sun,sun.target,hemi,fill);scene.add(world)
 const lightZones=i===0?[
  [fog,zenith,key,sky,lamp,.026],
  [0x3f5359,0x101322,0x8caeaf,0x90b6c9,0x449d94,.043],
  [0x834335,0x25121a,0xffac76,0xd7a792,0xff471d,.029],
  [0x426769,0x102129,0x9adec9,0x97dacc,0x4cd1ae,.033],
  [0x8d909d,0x27354a,0xe7eafa,0xbccff3,0xffc071,.021]
 ].map(([fog,night,sun,hem,ember,density])=>({fog:rgb(fog).multiplyScalar(.62),dusk:rgb(fog),night:rgb(night),key:rgb(sun),hem:rgb(hem),ember:rgb(ember),density})):null
 let refresh=-2,current=0,lastLight=-1

 function update(t,player,camera){
  timer.value=t
  const x=player.x,y=player.y,z=player.z
  if(lightZones){
   const u=skybox.material.uniforms,smooth=lastLight<0?1:1-Math.exp(-Math.abs(t-lastLight)*1.48)
   lastLight=t
   // Preserve the current mood on stairs. A landing blends into the new sky.
   for(const o of closed)if(abs(o.y-y)<.2&&abs(o.x-x)<=o.w/2&&abs(o.z-z)<=o.d/2){current=o.district;break}
   const palette=lightZones[current]
   scene.fog.color.lerp(palette.fog,smooth)
   scene.fog.density+=(palette.density-scene.fog.density)*smooth
   sun.color.lerp(palette.key,smooth);hemi.color.lerp(palette.hem,smooth)
   for(const k of ['dusk','night','key','ember'])u[k].value.lerp(palette[k],smooth)
  }
  if(abs(t-refresh)>.09){
   refresh=t
   for(let p of lamps)p.d=(p[0]-x)**2+(p[1]-y)**2+(p[2]-z)**2
   lamps.sort((a,b)=>a.d-b.d)
   for(let j=0;j<6;j++){
    const p=lamps[j]
    if(p)candles[j].set(...p,clamp(1-p.d/400))
   }
  }
  sun.target.position.set(x,y,z);sun.position.set(x-22,y+28,z-29)
  for(let m of meshes){
   const margin=m.geometry.boundingBox.distanceToPoint(camera.position)
   m.visible=margin<(quality===2?96:quality===1?81:68)
   m.castShadow=quality>0&&margin<reach+12
  }
 }
 function dispose(){
  scene.remove(world);scene.fog=null;shadow.dispose();base.dispose()
  for(let m of meshes)m.geometry.dispose()
  skybox.material.uniforms.veil.value.dispose()
  for(let m of [skybox,dust,glow]){m.geometry.dispose();m.material.dispose()}
 }
 return {update,dispose}
}
