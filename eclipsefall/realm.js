import {terrain} from './terrain.js?v=depth8'
import {crypt,wetStone} from './crypt.js?v=hearth10'
import {fort} from './fort.js?v=depth8'
import {wreck} from './wreck.js?v=depth8'
import {landmarks} from './landmarks.js?v=depth8'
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
export function realm(scene, zone, M){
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

 const floor=terrain(scene,M,zone,tex,norm)
 const landscape=zone===0?fort(scene,M):zone===1?wreck(scene,M):landmarks(scene,M,zone)
 const room=crypt(scene,zone,tex,norm,M,landscape.lamps)
 const motes=new T.BufferGeometry(),xyz=new Float32Array(3*920)
 for(let i=0;i<xyz.length;i++)xyz[i]=rnd()*32
 motes.setAttribute('position',new T.BufferAttribute(xyz,3))
 const dust=new T.Points(motes,new T.PointsMaterial({color:spark,size:snow?.062:leaves?.082:.044,transparent:true,opacity:.83,depthWrite:false,blending:leaves?T.NormalBlending:T.AdditiveBlending}))
 dust.frustumCulled=false;scene.add(dust)
 return (t,player,cam)=>{
  const {x,z,y}=player
  floor(t,player,cam);landscape(t,player,cam);room(t,x,z,y)
  dust.position.y=y;sky.material.uniforms.clock.value=t
  const day=zone===0&&Math.abs(x)<9&&z<32?T.MathUtils.smoothstep(-z,2.6,10.5):
     zone===1?.18+.82*T.MathUtils.smoothstep(y,8,12):zone===3?.47:zone===4?.74:1
  dust.visible=zone!==1||y>10
  const cx=Math.round(x*8)/8,cz=Math.round(z*8)/8,cy=y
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
