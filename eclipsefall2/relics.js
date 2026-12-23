// Memorial architecture, lacquerware, ritual objects and fires.
// One indexed model per moving part. All copies share a draw call.
import * as T from '/eclipsefall/three.js'
const {PI,sin,cos,min,max,abs}=Math,d=PI*2
const v=(...p)=>new T.Vector3(...p),color=n=>new T.Color(n)
const iron=0x29282a,steel=0x66636a,stone=0x696565,soot=0x171417,ink=0x100d10,oak=0x46241b,cedar=0x753323,
 brass=0xa06b37,gilt=0xe8bd76,bone=0xd6b88c,clay=0xa84928,vermilion=0xbe2119,blood=0x671119,ash=0xa19892
function sculpt(draw){
 const xyz=[],rgb=[],normal=[],light=[],index=[]
 const transform=new T.Matrix4(),angles=new T.Euler(),q=new T.Quaternion(),unit=v(1,1,1),pos=v(),n=v(),up=v(0,1,0)
 let seed=18273
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function emit(c,g,p,rotation,k){
  const col=color(c),offset=xyz.length/3
  transform.compose(p,rotation,unit)
  const a=g.attributes
  for(let i=0;i<a.position.count;i++){
   pos.fromBufferAttribute(a.position,i).applyMatrix4(transform)
   n.fromBufferAttribute(a.normal,i).transformDirection(transform)
   const tint=.8+.31*rand()
   xyz.push(pos.x,pos.y,pos.z)
   normal.push(n.x,n.y,n.z)
   rgb.push(tint*col.r,tint*col.g,tint*col.b)
   light.push(k)
  }
  for(let i=0;i<g.index.count;i++)index.push(offset+g.index.getX(i))
  g.dispose()
 }
 function box(c,x,y,z,w,h,l,rx=0,ry=0,rz=0,k=0){
  emit(c,new T.BoxGeometry(w,h,l),v(x,y,z),q.setFromEuler(angles.set(rx,ry,rz)),k)
 }
 function rod(c,a,b,r,s=r,m=8,k=0){
  const A=v(...a),B=v(...b),D=B.clone().sub(A)
  emit(c,new T.CylinderGeometry(s,r,D.length(),m),A.lerp(B,.5),q.setFromUnitVectors(up,D.normalize()),k)
 }
 function post(c,x,y,z,h,r,s=r,m=10,k=0){rod(c,[x,y,z],[x,y+h,z],r,s,m,k)}
 function ring(c,x,y,z,r,w,rx=0,ry=0,k=0,m=16){
  emit(c,new T.TorusGeometry(r,w,5,m),v(x,y,z),q.setFromEuler(angles.set(rx,ry,0)),k)
 }
 function shard(c,x,y,z,r,h,r2=0,k=0){
  post(c,x,y,z,h,r,r2,5,k)
 }
 draw({box,post,rod,ring,rand,shard})
 const g=new T.BufferGeometry()
 for(const [name,data,size] of [['position',xyz,3],['normal',normal,3],['color',rgb,3],['glow',light,1]])
  g.setAttribute(name,new T.Float32BufferAttribute(data,size))
 g.setIndex(index)
 return g
}
// Cedar lintel with lifted eaves. The inner span is scaled to the bridge.
function arch({box,post,rod,ring}){
 for(const a of [-1,1]){
  const x=a*2.91
  box(stone,x,.015,0,.76,1.18,.8)
  box(soot,x,.43,0,.8,.12,.89)
  post(cedar,x,.5,0,3.58,.256,.228,12)
  for(const h of [.65,.86,2.93,3.2,3.66]){
   post(iron,x,h,0,.14,.284,.284,12)
   post(brass,x,h,0,.026,.291,.291,12)
  }
  for(const b of [-1,1]){
   rod(oak,[x,3.33,.08*b],[x-a*.77,3.97,.08*b],.13,.12,5)
   box(cedar,x,3.98,.32*b,1,.23,1.25)
   box(brass,x,3.88,.8*b,.23,.23,.095,0,0,PI/4)
   rod(iron,[x+1.01*a,4.56,.62*b],[x+1.01*a,3.87,.62*b],.014,.017,5)
   post(brass,x+1.01*a,3.63,.62*b,.24,.16,.062)
   post(gilt,x+1.01*a,3.6,.62*b,.036,.18,.154)
  }
  box(oak,3.37*a,4.23,0,1.44,.24,1.46,0,0,.24*a)
  box(iron,3.52*a,4.45,0,1.48,.17,1.84,0,0,.27*a)
  rod(brass,[3*a,4.57,0],[4.32*a,5.06,0],.14,.05)
  rod(gilt,[3.99*a,4.51,0],[4.28*a,5.26,0],.14,.008)
 }
 box(oak,0,3.49,0,6.96,.23,.36)
 box(cedar,0,4.06,0,7.26,.36,.55)
 box(iron,0,4.32,0,5.97,.21,1.9)
 box(soot,0,4.55,0,6.85,.24,.25)
 for(const b of [-1,1]){
  box(brass,0,4.29,.95*b,6.3,.042,.044)
  for(let i=-10;i<=10;i++)rod(steel,[i*.281,4.59,.012*b],[i*.281,4.33,.94*b],.074,.073,6)
  box(iron,0,3.84,.34*b,1.11,.8,.09)
  ring(brass,0,3.85,.419*b,.31,.026)
  box(gilt,0,3.84,.42*b,.244,.244,.063,0,0,.785,.16)
  for(let j=0;j<18;j++){
   let x=j/9-1,u=x+1/9,h=x=>3.05+.48*x*x
   rod(brass,[2.74*x,h(x),.35*b],[2.74*u,h(u),.35*b],.044,.045,5)
   if(j%2)box(bone,2.74*x,h(x)-.14,.35*b,.108,.275,.032,.06*b,0,.11*x)
  }
 }
}
function barrier({box,rod,ring,rand}){
 box(soot,0,1.41,0,5.64,4.05,.215)
 for(let i=-6;i<6;i++)box(rand()<.52?cedar:oak,(i+.5)*.46,1.48,0,.452,3.84,.235)
 for(const b of [-1,1]){
  for(let i=-5;i<=5;i++){
   const x=i*.47
   for(let j=0;j<3;j++){
    const y=.48+j*1.13
    rod(brass,[x,y,.15*b],[x,y,.247*b],.073,.034,7)
   }
  }
  for(let i of [.48,1.61,2.74,3.21])box(iron,0,i,.13*b,5.59,.128,.089)
  for(let a of [-1,1]){
   box(iron,a*2.55,1.5,.16*b,.144,3.88,.08)
   box(brass,a*.085,1.5,.164*b,.067,3.88,.08)
   const x=.66*a
   rod(brass,[x,1.55,.159*b],[x,1.55,.277*b],.26,.207,9)
   ring(gilt,x,1.55,.27*b,.185,.032)
   rod(steel,[x,1.56,.27*b],[x,1.56,.4*b],.103,.062,7)
   ring(brass,x,1.314,.366*b,.226,.029,.16*b)
  }
 }
}
function talisman({ring,box,rod},c,latch){
 if(latch){
  box(oak,0,1.15,.49,3.43,.21,.17)
  for(const a of [-1,1]){
   box(brass,a*1.29,1.14,.36,.091,.5,.45)
   box(gilt,a*1.29,1.14,.599,.123,.29,.06,0,0,0,.33)
  }
  box(brass,0,1.16,.6,.41,.41,.062,0,0,PI*.25)
  ring(gilt,0,1.16,.664,.161,.026,0,0,.8)
  return
 }
 for(const b of [-1,1]){
  const z=.516*b
  for(const a of [-1,1]){
   box(brass,.04*a,1.54,z,4.11,.067,.053,0,0,.493*a)
   box(c,.04*a,1.54,z+.06*b,4.02,.023,.04,0,0,.493*a,.61)
  }
  rod(ink,[0,1.56,.36*b],[0,1.56,.62*b],.52,.5,12)
  ring(gilt,0,1.56,.638*b,.472,.028)
  ring(c,0,1.56,.655*b,.398,.024,0,0,.8,8)
  for(const a of [-.15,.15])box(c,0,1.56+a,.66*b,.377,.045,.038,0,0,0,1.7)
  box(c,0,1.56,.66*b,.055,.59,.031,0,0,0,1.7)
 }
}
function casket({box,ring,rod},lid){
 if(lid){
  box(oak,0,.049,.407,1.29,.136,.805)
  box(cedar,0,.124,.406,1.23,.132,.725)
  for(const a of [-.51,0,.51])box(brass,a,.126,.405,.086,.195,.824)
  box(gilt,0,-.068,.817,.185,.302,.054)
  ring(iron,0,-.12,.868,.064,.018)
  return
 }
 box(soot,0,.074,0,1.37,.163,.85)
 for(const a of [-1,1]){
  box(cedar,0,.344,a*.374,1.27,.431,.064)
  box(oak,.6*a,.344,0,.073,.447,.783)
  box(iron,0,.535,.4*a,1.31,.078,.043)
  for(const b of [-1,1]){
   box(brass,.51*a,.317,.406*b,.086,.47,.04)
   for(const y of [.16,.461])rod(gilt,[.51*a,y,.42*b],[.51*a,y,.465*b],.029,.022,6)
  }
  ring(brass,.664*a,.31,0,.115,.021,0,PI/2)
 }
}
function stele({post,box,rod,rand}){
 box(stone,0,.076,0,1.15,.32,.713)
 box(soot,0,.228,0,1.193,.085,.794)
 box(stone,0,1.002,0,.841,1.66,.39)
 box(iron,0,1.798,0,1.103,.153,.61)
 post(stone,0,1.86,0,.249,.436,.115,6)
 post(brass,0,2.053,0,.224,.087,.022)
 for(const b of [-1,1]){
  box(soot,0,.996,.205*b,.625,1.249,.04)
  for(let x of [-.21,-.106,0,.106,.21]){
   const lim=x?.773:1.158
   for(let j=0;j<lim;j+=.08){
    box(x?brass:gilt,x,1.55-j,.231*b,.064*rand()+.026,.021,.015,0,0,rand()-.5,.24)
    box(x?brass:gilt,x,1.56-j,.231*b,.011,.063,.015,0,0,0,.27)
   }
  }
 }
}
function censer({post,box,rod,ring,rand}){
 post(iron,0,.015,0,.135,.58,.64,16)
 post(soot,0,.126,0,.08,.594,.71,16)
 ring(brass,0,.177,0,.68,.03,PI/2)
 for(let j=0;j<11;j++){
  const a=d*j/11,x=sin(a),z=cos(a)
  rod(steel,[x*.59,.142,z*.59],[.13*x,.53+rand()*.09,.13*z],.072,.054,6)
  rod(oak,[x*.62,.185,z*.62],[.05*z,.5,-.05*x],.055,.028,5)
  box(0xff5d14,.394*x,.265,z*.408,.174,.066,.083,.21,a,.1,1+rand())
  if(j%3===0)post(bone,.51*x,.17,z*.51,.2+rand()*.182,.041,.038,6)
 }
 // Bronze ringed pilgrim's staff planted in the pyre.
 rod(oak,[-.067,.23,0],[.116,1.803,0],.048,.038)
 for(let j=0;j<6;j++)post(brass,.112-j*.012,1.75-j*.093,0,.039,.056,.056)
 ring(gilt,.142,1.999,0,.232,.035)
 ring(brass,.142,2.02,0,.133,.019)
 for(let i of [-1,1]){
  ring(brass,.14+i*.232,1.86,0,.081,.014,.16,i*.63)
  ring(gilt,.14+i*.173,1.785,0,.079,.014,.14,i*.72)
 }
 post(gilt,.145,2.224,0,.206,.073,.002)
}
function switchBase({post,box,ring}){
 box(iron,0,.044,0,1.048,.296,1.067)
 box(stone,0,.204,0,.931,.116,.914)
 post(steel,0,.252,0,.421,.515,.338,8)
 post(brass,0,.604,0,.132,.379,.46,8)
 post(soot,0,.734,0,.094,.431,.367,8)
 ring(brass,0,.79,0,.419,.026,PI/2)
}
function switchStaff({post,box,ring},c){
 post(iron,0,0,0,.93,.064,.064)
 post(brass,0,.63,0,.19,.088,.112)
 ring(gilt,0,1.035,0,.312,.026)
 ring(c,0,1.035,0,.231,.044,0,0,1.33,8)
 box(c,0,1.035,0,.17,.17,.114,0,0,PI/4,1.65)
 for(let a of [-1,1]){
  box(c,a*.234,.681,0,.06,.446,.035,.176,a*.12,.19*a,.24)
  post(gilt,a*.273,.438,0,.071,.043,.043,7)
 }
}
function jar({post,ring,box}){
 post(iron,0,0,0,.131,.238,.252)
 post(0x5f4650,0,.13,0,.45,.246,.415,11)
 post(0x655755,0,.58,0,.217,.415,.211,11)
 post(soot,0,.796,0,.113,.193,.197)
 post(blood,0,.883,0,.053,.279,.256)
 ring(brass,0,.812,0,.223,.032,PI/2)
 ring(brass,0,.861,0,.225,.024,PI/2)
 for(let a of [-1,1]){
  ring(brass,a*.385,.556,0,.097,.021,0,.39)
  box(vermilion,0,.61,.354*a,.132,.548,.021,.213*a,0,.153,.14)
  for(let j=0;j<4;j++)box(bone,0,.647-j*.049,.401*a,.043,.023,.016)
 }
}
function scald({post,ring,rod,rand}){
 post(blood,0,.018,0,.009,.989,.992,28,.26)
 ring(0xf14514,0,.042,0,.981,.015,PI/2,0,.86,30)
 ring(soot,0,.04,0,.748,.042,PI/2,0,0,22)
 for(let j=0;j<17;j++){
  const a=d*j/17,x=sin(a),z=cos(a)
  rod(iron,[x*.883,.049,z*.883],[x*.217,.049,z*.217],.025,.014,5)
  rod(0xfd5118,[x*.818,.055,z*.818],[x*.52,.055,z*.52],.011,.013,4,1.44)
  if(j%2===0)post(steel,x*.612,.05,z*.612,.137+rand()*.153,.051,0,5)
 }
 post(iron,0,.047,0,.091,.226,.181,12)
 post(0xfa4d19,0,.14,0,.014,.123,.111,9,1.17)
}
function coldIron({ring,post,rod}){
 post(soot,0,.01,0,.019,.992,.992,28)
 ring(steel,0,.039,0,.981,.016,PI/2,0,0,30)
 ring(iron,0,.039,0,.748,.042,PI/2,0,0,22)
 for(let j=0;j<17;j++){
  const a=d*j/17,x=sin(a),z=cos(a)
  rod(steel,[x*.883,.047,z*.883],[x*.217,.047,z*.217],.025,.014,5)
 }
 post(iron,0,.023,0,.041,.226,.181,12)
}
function alarm({ring}){
 ring(0xffae32,0,.09,0,.969,.02,PI/2,0,1.73,30)
 ring(0xffae32,0,.09,0,.701,.009,PI/2,0,1.17,30)
}
function brokenPot({box,post,rand}){
 post(iron,0,0,0,.11,.19,.25)
 for(let i=0;i<8;i++){
  const a=i*d/8,f=.24+rand()*.34
  box(i%3?steel:blood,sin(a)*f,.054,cos(a)*f,.135,.099,.135+rand()*.1,.17,a,.11)
 }
}
function lostCoins({ring,rod,box}){
 for(let i=0;i<3;i++){
  const r=.16+i*.071
  ring(i%2?gilt:brass,0,0,0,r,.027,i*.651,.11*i,2.2)
 }
 box(0xff3b17,0,0,0,.19,.19,.19,.37,.46,.71,3.9)
}
function metal(clock,eye){
 const material=new T.MeshPhongMaterial({vertexColors:true,specular:0x58514b,shininess:21})
 material.onBeforeCompile=sh=>{
  sh.uniforms.relicTime=clock;sh.uniforms.avatar=eye
  sh.vertexShader='attribute float glow; varying float lightLeak; varying vec3 relicPos;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   lightLeak=glow;relicPos=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
  `)
  sh.fragmentShader='varying float lightLeak; varying vec3 relicPos; uniform float relicTime; uniform vec3 avatar;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   // Hollow out only fragments between the player and the camera.
   vec3 along=avatar-cameraPosition;
   float ratio=dot(relicPos-cameraPosition,along)/max(.001,dot(along,along));
   if(ratio>0. && ratio<.96){
    vec3 delta=relicPos-cameraPosition-along*ratio;
    delta.y*=.57;
    if(dot(delta,delta)<.36 && mod(gl_FragCoord.x+gl_FragCoord.y,3.)>1.) discard;
   }
   vec3 a=fract(floor(relicPos*54.)*.1031);
   a+=dot(a,a.yzx+33.33);
   float patina=fract((a.x+a.y)*a.z);
   diffuseColor.rgb*=.79+.29*patina+.09*sin(relicPos.y*39.+sin(relicPos.x*14.+relicPos.z*23.));
   totalEmissiveRadiance+=vColor*lightLeak*(.95+.13*sin(3.3*relicTime+relicPos.y));
  `)
 }
 return material
}
function flame({rod,rand}){
 for(let j=0;j<13;j++){
  const a=d*j/13,r=.33*rand(),x=sin(a)*r,z=cos(a)*r
  rod(j%3?0xff420b:0xffb620,[x,.24,z],[x*.52+.053,.59+rand()*.66,z*.71],.083+rand()*.061,.005,5,2.63)
 }
}
function drops({box,rand}){
 for(let i=0;i<19;i++){
  const a=i*2.4,r=.12+rand()*.387
  box(0xff9b28,r*cos(a),rand()*1.46,r*sin(a),.012,.036,.017,.33,0,.25,4)
 }
}
// Billboard halos use normal depth testing. They disappear behind roofs.
function halo(shadow=false){
 const m=new T.MeshBasicMaterial({color:shadow?0x000000:0xffffff,transparent:true,depthWrite:false,blending:shadow?T.NormalBlending:T.AdditiveBlending,toneMapped:false})
 m.onBeforeCompile=sh=>{
  sh.vertexShader='varying vec2 haloUv;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhaloUv=uv-.5;')
  sh.fragmentShader='varying vec2 haloUv;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float u=max(0.,1.-length(haloUv)*2.);
   diffuseColor.a*=u*u*(.22+.63*u*u);
  `)
 }
 return m
}
const copper=0xff7f28,ivory=0xcbefff,red=0xff2511
export function relics(scene,M){
 const clock={value:0},eye={value:v()},skin=metal(clock,eye),bloom=halo(),shade=halo(true)
 const group=new T.Group(),parts={},model=new T.Object3D(),joints={},frame=new T.Matrix4()
 const sphere=new T.Sphere(),frustum=new T.Frustum(),temp=color(0)
 const worldSeed=M.props.length+4
 function batch(key,builder,howMany=worldSeed){
  const mesh=new T.InstancedMesh(builder?sculpt(builder):new T.PlaneGeometry(),builder?skin:key==='shade'?shade:bloom,howMany)
  mesh.frustumCulled=false;mesh.count=0;mesh.receiveShadow=!!builder
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  group.add(mesh);parts[key]=mesh
 }
 batch('arch',arch);batch('barrier',barrier)
 batch('latch',m=>talisman(m,gilt,true))
 batch('gold',m=>talisman(m,0xffab49));batch('red',m=>talisman(m,red));batch('white',m=>talisman(m,ivory))
 batch('lever',switchBase,2)
 batch('redHand',m=>switchStaff(m,red),1);batch('whiteHand',m=>switchStaff(m,ivory),1)
 batch('chest',m=>casket(m,false));batch('lid',m=>casket(m,true))
 batch('lore',stele);batch('break',jar);batch('broken',brokenPot);batch('hazard',scald)
 batch('cold',coldIron);batch('alarm',alarm);batch('shade',null,worldSeed*2)
 batch('fire',censer,6);batch('flame',flame,6);batch('sparks',drops,10)
 batch('lost',lostCoins,1);batch('halo',null,worldSeed*4)
 scene.add(group)
 const row=Object.values(parts),flames=[M.start,...M.bosses,...M.fires]
 let last
 function draw(key,p,x=0,y=0,z=0,w=1,h=1,l=1,rx=0,ry=0,rz=0){
  const yaw=p.yaw||0,C=cos(yaw),S=sin(yaw),mesh=parts[key]
  model.position.set(p.x+x*C+z*S,p.y+y,p.z+z*C-x*S)
  model.scale.set(w,h,l)
  model.rotation.set(rx,yaw+ry,rz,'YXZ')
  model.updateMatrix();mesh.setMatrixAt(mesh.count++,model.matrix)
 }
 function spark(c,p,h,r,x=0,z=0,stretch=1){
  const mesh=parts.halo,yaw=p.yaw||0,C=cos(yaw),S=sin(yaw)
  model.position.set(p.x+x*C+z*S,p.y+h,p.z+z*C-x*S)
  model.scale.set(r,r*stretch,1);model.quaternion.copy(cameraQ)
  model.updateMatrix()
  mesh.setColorAt(mesh.count,temp.setHex(c));mesh.setMatrixAt(mesh.count++,model.matrix)
 }
 let cameraQ
 const visible=(p,r=2.4)=>{
  sphere.center.set(p.x,p.y+r*.33,p.z);sphere.radius=r
  return sphere.center.distanceToSquared(eye.value)<4900&&frustum.intersectsSphere(sphere)
 }
 const levers=M.props.map((p,i)=>p.type==='lever'?i:-1).filter(i=>i>=0)
 function update(t,s,player,camera){
  clock.value=t;cameraQ=camera.quaternion;eye.value.set(player.x,player.y+1.13,player.z)
  frustum.setFromProjectionMatrix(frame.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  const dt=last==null?0:max(0,min(.15,t-last))
  last=t
  for(const m of row)m.count=0
  const pulse=.94+.108*sin(3.7*t),flicker=1+.124*sin(t*14.6)+.058*sin(t*34.4)
  for(let i=0;i<M.props.length;i++){
   const p=M.props[i],kind=p.type,done=!!s.props[i],end=kind==='exit'
   const a=Number(done||(end&&!!s.bosses[1]&&!!s.bosses[0])),u=joints[i]=joints[i]==null?a:min(a,joints[i]+dt*2.25)
   if(!visible(p,kind==='door'||end?7:2.75))continue
   if(['chest','lore','break','lever'].includes(kind))draw('shade',p,0,.038,0,kind==='chest'?3.77:2.81,2.17,1,-PI*.5)
   if(kind==='door'||end){
    for(const side of [-1,1])draw('shade',p,side*(end?2.14:p.width*.48),.053,0,2.71,2.71,1,-PI*.5)
    const w=end?.74:p.width/6
    draw('arch',p,0,0,0,w)
    if(u<1)draw('barrier',p,0,3.42*u,0,w,1-u)
    if(!a){
     const key=p.need===-1?'latch':p.need===4?'white':p.need===3?'red':'gold'
     draw(key,p,0,0,0,w)
     const unlocked=p.need>=3?levers.some(j=>M.props[j].num===p.need&&s.props[j]):p.need===-1||s.bosses[p.need]
     for(let b of [-1,1]){
      if(key==='latch'&&b===-1)continue
      spark(unlocked?gilt:key==='white'?ivory:key==='red'?red:copper,p,key==='latch'?1.17:1.56,(unlocked?1.45:.88)*pulse,0,.72*b)
     }
    }else if(end){
     spark(ivory,p,1.53,2.45*pulse,0,0,1.7)
     for(let j=0;j<3;j++)draw('sparks',p,0,.4+.43*sin(t*2+j),0,2.6,1.84,2.6,0,t+j*1.21)
    }
   }else if(kind==='lever'){
    draw('lever',p);draw(p.num===4?'whiteHand':'redHand',p,0,.79,0,1,1,1,-.2+1.73*u)
    if(!done)spark(p.num===4?ivory:red,p,1.81,1.73*pulse,0,-.21)
   }else if(kind==='chest'){
    draw('chest',p);draw('lid',p,0,.559,-.41,1,1,1,-1.76*u)
    if(!done)spark(gilt,p,.624,1.42*pulse,0,.41)
   }else if(kind==='break')draw(done?'broken':'break',p)
   else if(kind==='lore'){
    draw('lore',p)
    if(!done)spark(gilt,p,2.126,1.43*pulse)
   }else if(kind==='hazard'){
    const period=p.period||1,phase=t%period
    if(phase<(p.on||1)){
     draw('hazard',p,0,0,0,p.radius,1,p.radius)
     spark(red,p,.16,p.radius*1.4*flicker,0,0,.42)
    }else{
     draw('cold',p,0,0,0,p.radius,1,p.radius)
     if(period-phase<.84){
      draw('alarm',p,0,0,0,p.radius,1,p.radius)
      spark(copper,p,.134,p.radius*(1+.28*sin(t*23)),0,0,.55)
     }
    }
   }
  }
  for(let i=0;i<flames.length;i++){
   const p=flames[i]
   if(i&&i<4&&!s.bosses[i-1]||!visible(p))continue
   draw('shade',p,0,.033,0,3.5,3.5,1,-PI*.5)
   const ground=parts.halo
   ground.setColorAt(ground.count,temp.setHex(0xdb481d))
   draw('halo',p,0,.045,0,5.62*flicker,5.62*flicker,1,-PI*.5)
   draw('fire',p)
   draw('flame',p,0,0,0,.9,flicker,1,.027,t*2.4,sin(t*6)*.07)
   draw('sparks',p,0,.42+.27*sin(t*2),0,1,1,1,0,t*.9)
   spark(0xff6317,p,.54,3.12*flicker)
   spark(0xffb12a,p,.62,1.17*flicker,0,0,1.38)
   if(s.anchor===i-1)spark(gilt,p,2.03,.78*pulse)
  }
  const p=s.lost
  if(p&&visible(p)){
   const h=.77+.13*sin(t*2.57)
   draw('lost',p,0,h,0,1,1,1,0,1.8*t)
   spark(0xff5d22,p,h,2.3*pulse,0,0,1.63)
   draw('sparks',p,0,.06,0,1,1.39,1,0,t)
  }
  for(const m of row){
   m.visible=m.count>0
   if(m.visible){
    m.instanceMatrix.needsUpdate=true
    if(m.instanceColor)m.instanceColor.needsUpdate=true
   }
  }
 }
 function dispose(){
  scene.remove(group);skin.dispose();bloom.dispose();shade.dispose()
  for(const m of row){m.geometry.dispose();m.dispose()}
 }
 return {update,dispose}
}
