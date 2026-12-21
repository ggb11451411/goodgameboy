import * as T from './three.js'

const {sin,cos,PI}=Math,TAU=PI*2, half=PI/2
const iron=0x302b31,coal=0x191a21,brass=0xb77937,gold=0xf3c774,ivory=0xffeed2,
      rust=0x865039,red=0xb9321e,wood=0x633722,stone=0x514852
const ease=t=>t*t*(3-2*t)

// Build all the geometry sharing a pivot and a finish into one indexed mesh.
// The CPU renderer reads the same per-vertex colour and normal data as WebGL.
function make(parent,design,unlit=false,opacity=1){
 const p=[],n=[],c=[],indices=[]
 const color=new T.Color(),rot=new T.Matrix4(),vec=new T.Vector3()
 function place(geo,col,x,y,z,a=0,b=0,d=0){
   const v=geo.attributes.position,h=geo.attributes.normal,offset=p.length/3
   color.setHex(col)
   if(a?.isQuaternion)rot.makeRotationFromQuaternion(a)
   else rot.makeRotationFromEuler(new T.Euler(a,b,d,'YXZ'))
   for(let i=0;i<v.count;i++){
     vec.fromBufferAttribute(v,i).applyMatrix4(rot)
     p.push(x+vec.x,y+vec.y,z+vec.z)
     vec.fromBufferAttribute(h,i).applyMatrix4(rot)
     n.push(vec.x,vec.y,vec.z);c.push(color.r,color.g,color.b)
   }
   if(geo.index)for(const i of geo.index.array)indices.push(offset+i)
   else for(let i=0;i<v.count;i++)indices.push(offset+i)
   geo.dispose()
 }
 const box=(col,x,y,z,w,h,d,...r)=>place(new T.BoxGeometry(w,h,d),col,x,y,z,...r)
 const post=(col,x,y,z,r,h,R=r,s=10,...ang)=>place(new T.CylinderGeometry(R,r,h,s),col,x,y,z,...ang)
 const ring=(col,x,y,z,r,wire,a=0,b=0)=>place(new T.TorusGeometry(r,wire,5,24),col,x,y,z,a,b)
 const gem=(col,x,y,z,r,h)=>place(new T.OctahedronGeometry(r).scale(1,h/r,1),col,x,y,z)
 const rod=(col,x,y,z,X,Y,Z,r,R=r,k=6)=>{
   const d=new T.Vector3(X-x,Y-y,Z-z),len=d.length()
   if(len<.0001)return
   const a=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())
   post(col,(x+X)/2,(y+Y)/2,(z+Z)/2,r,len,R,k,a)
 }
 design({box,post,ring,gem,rod,place})
 const geo=new T.BufferGeometry()
 for(const [key,array] of [['position',p],['normal',n],['color',c]])geo.setAttribute(key,new T.Float32BufferAttribute(array,3))
 geo.setIndex(indices);geo.computeBoundingSphere()
 const opts={vertexColors:true,side:T.DoubleSide,transparent:opacity<1,opacity,depthWrite:opacity===1}
 const material=unlit?new T.MeshBasicMaterial(opts):new T.MeshStandardMaterial({...opts,metalness:.28,roughness:.53})
 const m=new T.Mesh(geo,material)
 m.castShadow=m.receiveShadow=!unlit
 parent.add(m)
 return m
}

function plinth(root,metal=false){
 make(root,({post,box})=>{
   for(const [y,r,h,R,col] of [[.065,.69,.13,.64,coal],[.165,.64,.07,.63,brass],[.26,.61,.12,.47,metal?rust:stone],[.49,.4,.35,.36,metal?iron:stone],[.69,.475,.07,.48,brass],[.79,.46,.14,.585,iron],[.88,.585,.045,.58,gold]])
     post(col,0,y,0,r,h,R,12)
   for(let i=0;i<12;i++){
     const a=i*TAU/12
     box(i%3?brass:gold,.388*sin(a),.5,.388*cos(a),i%3?.028:.082,.34,.05,-.105,a)
   }
 })
}

function treasure(root,o){
 plinth(root)
 const jade=o.kind==='antidote',light=jade?0x91ffbf:0xffdc7c
 const item=make(root,({post,ring,gem,box})=>{
   if(jade){
     post(0x288864,0,-.095,0,.085,.4,.25,6)
     post(0x68f9ab,0,.197,0,.25,.19,.085,6)
     ring(0xb5ffd0,0,.103,0,.25,.015,half)
     for(let i=0;i<6;i++)gem(light,.12*sin(i*TAU/6),.12,.12*cos(i*TAU/6),.066,.29)
   }else{
     ring(light,0,.24,0,.166,.038)
     ring(0xb66f31,0,.24,0,.104,.019)
     for(let s of [-1,1])ring(gold,.17*s,.19,0,.065,.018)
     box(gold,0,-.17,0,.065,.555,.068)
     for(const y of [.047,-.024,-.4])post(ivory,0,y,0,.063,.04,.063,8)
     for(const y of [-.22,-.35])box(light,.1,y,0,.205,.055,.06)
     box(light,.181,-.291,0,.047,.15,.06)
     gem(ivory,0,.24,0,.045,.071)
   }
 },true)
 const sparks=make(root,({gem,ring,post})=>{
   ring(light,0,.911,0,.41,.012,half)
   for(let i=0;i<11;i++)gem(light,.38*sin(i*2.4),1+(i*7%11)*.113,.38*cos(i*2.4),.011,.034)
   post(light,0,1.5,0,.012,1.2,0,6)
 },true)
 const halo=make(root,({post})=>post(light,0,1.56,0,.32,1.3,.045,12),true,.12)
 return t=>{
   item.visible=sparks.visible=halo.visible=!o.done
   item.position.y=1.62+.083*sin(2.1*t)
   item.rotation.set(.09*sin(t),.74*t,jade?-.17:.5)
   sparks.rotation.y=-.8*t
   halo.material.opacity=.075+.025*sin(3*t)
 }
}

function floodgate(root,o){
 make(root,({box,post,rod,ring})=>{
   box(iron,0,.089,0,1.14,.18,.8)
   for(const s of [-1,1]){
     box(red,.48*s,.84,-.125,.145,1.44,.17)
     for(const y of [.21,.44,1.21,1.53])box(brass,.48*s,y,-.125,.164,.061,.195)
     post(gold,.48*s,1.67,-.125,.11,.18,0,6)
   }
   box(red,0,1.44,-.13,1.285,.146,.23)
   box(iron,0,1.545,-.13,1.365,.076,.323)
   box(gold,0,1.483,.008,1.29,.026,.04)
   box(wood,0,.454,.285,.41,.56,.314)
   for(let y of [.29,.603])box(brass,0,y,.285,.438,.076,.36)
   rod(brass,0,.84,-.335,0,.84,.313,.093)
   ring(gold,0,.84,.313,.103,.028)
   // Bamboo pipe suspended above the bucket wheel.
   rod(brass,-.48,1.31,-.33,-.28,1.31,-.33,.093)
   rod(wood,-.28,1.31,-.33,-.28,1.31,.19,.088)
   rod(gold,-.28,1.31,.19,-.28,1.231,.19,.093)
 })
 const wheel=make(root,({ring,box,rod})=>{
   for(let z of [-.103,.103])ring(brass,0,0,z,.392,.034)
   for(let i=0;i<12;i++){
     const a=i*TAU/12,x=.393*cos(a),y=.393*sin(a)
     box(i%2?red:wood,x,y,0,.11,.064,.265,0,0,a+.38)
     if(i%2===0)rod(brass,0,0,0,x,y,0,.028)
   }
 })
 wheel.position.set(0,.841,.06)
 const arm=make(root,({rod,box})=>{
   rod(iron,0,0,0,0,.57,0,.049)
   rod(brass,0,.353,0,0,.461,0,.069)
   box(0xe04422,0,.605,0,.102,.244,.112)
   box(gold,0,.733,0,.117,.051,.125)
 })
 arm.position.set(0,.84,.364)
 const water=make(root,({rod,gem})=>{
   for(let i=0;i<4;i++)rod(i%2?0x43ded5:0xa4ffff,-.298+.018*i,1.25,.184,-.36+.029*i,.187,.201,.015,.009)
   for(let i=0;i<9;i++)gem(0xaeffff,-.29+.1*sin(i*4),.19+.09*(i%3),.176+.1*cos(i*4),.013,.036)
 },true,.75)
 return (t,f)=>{
   arm.rotation.z=.52-f*1.27
   if(o.done)wheel.rotation.z=t*2.4
   water.visible=!!o.done
   water.scale.y=.96+.045*sin(t*26)
 }
}

function pontoon(root,o){
 const w=o.w,d=o.len,halfW=w*.5,count=Math.ceil(d/.39)
 const raft=make(root,({box,rod})=>{
   for(let j=0;j<count;j++){
     const z=d*((j+.5)/count-.5)
     box([0x84503b,0xa36846,0x764636,0x995b43][j%4],0,-.076,z,w,.152,d/count-.008)
     for(let s of [-1,1])box(iron,s*(halfW-.22),.005,z,.067,.016,.057)
   }
   for(let s of [-1,1]){
     const x=s*(halfW-.069),m=Math.ceil(d/1.9)
     rod(wood,x*.77,-.28,-d/2,x*.77,-.28,d/2,.19,.19,9)
     for(let i=0;i<=m;i++){
       const z=(d-.19)*(i/m-.5)
       box(red,x,.367,z,.134,1.15,.15)
       box(brass,x,.91,z,.179,.137,.186)
       box(gold,x,1.005,z,.106,.056,.132)
     }
     for(let y of [.37,.79])box(y>.6?red:wood,x,y,0,.094,.093,d)
     box(brass,x,.846,0,.12,.024,d)
   }
 })
 // Stop posts are outside the collision width and stay at the high-water line.
 make(root,({box,post})=>{
   for(let a of [-1,1])for(let b of [-1,1]){
     const x=(halfW+.226)*a,z=(d*.5-.255)*b
     post(wood,x,-1.65,z,.159,5.92,.16,8)
     for(let i=0;i<7;i++)box(i===0?gold:brass,x,-i*.46,z,.32,.086,.32)
     post(red,x,1.24,z,.216,.25,.21,8)
     post(gold,x,1.48,z,.227,.232,0,8)
   }
 })
 const tide=make(root,({box})=>{
   box(0x246670,0,-1.41,0,w+1.99,2.82,d-.02)
   for(let i=0;i<63;i++){
     const a=sin(i*1.54)*.5
     box(i%4?0x4fa6a6:0xd4f6db,a*(w+1.22),.024,(i*29%63/63-.492)*d,.21+.16*cos(i*3),.011,.045,0,.27)
   }
 },true,.84)
 return (t,f)=>{
   raft.position.y=-3*(1-f)
   tide.position.y=-1.59+1.32*f+sin(t*2.13)*.046
 }
}

function portcullis(root,o){
 const w=o.w
 make(root,({box,post,rod,gem})=>{
   for(let s of [-1,1]){
     const x=s*(w*.5+.168)
     box(iron,x,2.18,0,.392,4.36,.52)
     box(brass,x,2.14,.27,.102,4.26,.066)
     box(brass,x,2.14,-.27,.102,4.26,.066)
     for(let y of [.22,.5,3.59,4.18])box(brass,x,y,0,.48,.161,.607)
     post(gold,x,4.558,0,.256,.475,0,6)
   }
   box(iron,0,4.02,0,w+.71,.546,.61)
   for(let y of [3.754,4.26])box(brass,0,y,0,w+.82,.074,.69)
   for(let i=-2;i<=2;i++)gem(i===0?gold:rust,i*w*.158,4.013,0,.17,.24)
 })
 const gate=make(root,({box,post,rod,ring})=>{
   const count=Math.max(6,Math.ceil(w/.319))
   for(let i=0;i<count;i++){
     const x=w*((i+.5)/count-.5)
     box(i%3?wood:rust,x,1.925,0,w/count-.013,3.7,.166)
     if(i%2===0){
       box(iron,x,1.94,0,.084,3.88,.25)
       for(let y of [.335,1.43,2.43,3.55])rod(gold,x,y,-.171,x,y,.171,.041)
     }
   }
   for(let y of [.335,1.43,2.43,3.55])box(iron,0,y,0,w,.128,.286)
   for(let s of [-1,1]){
     box(brass,0,1.94,.164*s,.646,.646,.113,0,0,PI/4)
     ring(gold,0,1.94,.243*s,.229,.032)
     rod(coal,0,1.97,.225*s,0,1.97,.26*s,.088,.088,10)
     box(coal,0,1.878,.245*s,.069,.173,.032)
   }
 })
 return (t,f)=>{
   // The segmented face retracts behind the bronze lintel.
   gate.position.y=3.81*f
   gate.scale.y=1-.95*f
   gate.visible=f<1
 }
}

function regulator(root,o){
 plinth(root,true)
 make(root,({post,box,rod,ring})=>{
   post(iron,0,1.16,-.135,.232,.57,.167)
   for(let y of [.95,1.28,1.405])post(brass,0,y,-.135,.252,.055,.252)
   for(let s of [-1,1]){
     const x=s*.336
     rod(rust,x,.443,-.149,x,1.26,-.149,.082)
     rod(rust,x,1.26,-.149,0,1.26,-.149,.083)
     for(let y of [.935,1.165])post(gold,x,y,-.149,.119,.054,.119)
   }
   rod(iron,0,1.412,-.28,0,1.412,.283,.121)
   post(brass,0,1.766,-.15,.053,.744)
   rod(brass,0,2.023,-.241,0,2.023,.02,.204,.204,14)
   rod(ivory,0,2.023,.024,0,2.023,.04,.173,.173,14)
   for(let i=-3;i<=3;i++)box(i>1?red:iron,.144*sin(i*.56),2.023+.144*cos(i*.56),.049,.017,.031,.018,0,0,-i*.56)
 })
 const valve=make(root,({ring,rod,post})=>{
   ring(0xd53315,0,0,0,.456,.059)
   for(let i=0;i<6;i++){
     const a=i*TAU/6
     rod(red,0,0,0,.433*cos(a),.433*sin(a),0,.063,.032)
   }
   rod(brass,0,0,-.051,0,0,.068,.127,.117)
   rod(iron,0,0,.068,0,0,.079,.074,.074)
   rod(gold,0,.456,-.041,0,.456,.212,.048,.049)
   rod(coal,0,.456,.073,0,.456,.181,.061,.061)
 })
 valve.position.set(0,1.412,.315)
 const needle=make(root,({rod})=>rod(red,0,-.031,0,0,.143,0,.019,.007),true)
 needle.position.set(0,2.023,.063)
 const steam=make(root,({rod})=>{
   for(let i=0;i<7;i++){
     const a=i*2.4
     rod(i%2?0xfffff0:0xdbc7b3,.018*cos(a),0,.018*sin(a),.239*cos(a),.6+.27*sin(i),.239*sin(a),.023,.102,5)
   }
 },true,.17)
 steam.position.set(0,2.19,-.15)
 return (t,f)=>{
   valve.rotation.z=-f*TAU*2.33
   needle.rotation.z=-1.15+2.39*f+.043*sin(t*11.28)*(1-f)
   steam.visible=f<1
   steam.rotation.y=sin(t*1.3)*.79
   steam.scale.y=.4+.105*cos(6.76*t)+2.56*sin(f*PI)
   steam.material.opacity=.084+.12*sin(f*PI)
 }
}

function miasma(root,o){
 const radius=o.r
 // Uneven, counter-rotating banks of vapour with pinpricks of light above.
 const banks=[]
 for(let j=0;j<3;j++)banks.push(make(root,({place})=>{
   for(let i=0;i<10;i++){
     const a=i*2.4+j*3.1,r=radius*.62*Math.sqrt(i/10)
     const puff=new T.SphereGeometry(1,9,5).scale(radius*.427,.213+.077*cos(i*1.77),radius*.233)
     place(puff,i%3?0x84bc54:0xc5dc63,r*sin(a),.2+j*.085+.12*sin(i*3.21),r*cos(a),0,a+.37,0)
   }
 },true,.062))
 const motes=make(root,({gem})=>{
   for(let i=0;i<54;i++){
     const d=radius*Math.sqrt(i/54)*.95
     gem(i%3?0xccf868:0x97e979,d*cos(i*2.4),.21+.96*(i*31%54)/54,d*sin(i*2.4),.023,.046)
   }
 },true,.68)
 return (t,f)=>{
   banks.forEach((m,j)=>{
     m.rotation.y=(j===1?-.24:.17)*t
     m.position.y=.055*cos(t*2+j*4)+f*.43
     m.material.opacity=(.041+.008*cos(t+j))*(1-f)
     m.visible=f<1
   })
   motes.rotation.y=-.166*t
   motes.material.opacity=(.48+.16*sin(2*t))*(1-f)
   motes.position.y=.176*sin(2*t)+f
   motes.visible=f<1
 }
}

function astrolabe(root,o){
 plinth(root)
 make(root,({ring,post,box,rod,gem})=>{
   post(brass,0,.966,0,.47,.155,.661,24)
   post(0x1d232f,0,1.069,0,.649,.083,.649,24)
   for(let r of [.281,.512,.645])ring(r>.6?brass:gold,0,1.114,0,r,r>.6?.044:.012,half)
   for(let i=0;i<32;i++){
     const a=i*TAU/32,l=i%8?i%2?.048:.085:.142
     box(i%8?brass:ivory,.555*sin(a),1.118,.555*cos(a),i%8?.015:.062,.02,l,0,a)
   }
   for(let j=0;j<4;j++){
     const a=j*half,x=.636*sin(a),z=-.636*cos(a)
     post(brass,x,1.159,z,.068,.104,.068,8)
     gem(j===0?0xf15a34:ivory,x,1.225,z,.074,j===0?.164:.083)
   }
   // A stationary inclined ecliptic surrounds the compass card.
   ring(gold,0,1.11,0,.725,.018,half-.42)
   ring(brass,0,1.108,0,.719,.014,half+.38)
   rod(gold,0,1.11,0,0,1.305,0,.053)
 })
 const needle=make(root,({post,rod,gem,box})=>{
   box(0x96eaff,0,0,-.083,.047,.051,.724)
   rod(0xb5f9ff,0,0,-.272,0,0,-.58,.126,0,6)
   gem(brass,0,0,.244,.066,.047)
   post(0xffc04d,0,.018,0,.094,.054,.087,8)
   gem(ivory,0,.075,0,.059,.073)
 },true)
 needle.position.y=1.286
 const dawn=make(root,({ring,gem,post})=>{
   ring(0xffdf84,0,1.11,0,.726,.023,half-.42)
   ring(0xffcf66,0,1.11,0,.732,.017,half+.38)
   for(let i=0;i<16;i++)gem(0xffe09d,.336*cos(i*2.4),1.42+(i%7)*.186,.336*sin(i*2.4),.015,.052)
 },true)
 const beam=make(root,({post})=>post(0xffca47,0,2.51,0,.128,2.32,.325,12),true,.16)
 let heading=-half*(o.turn||0)
 return (t,f,dt)=>{
   const a=-half*(o.turn||0)-heading
   heading+=Math.atan2(sin(a),cos(a))*(1-Math.exp(-17*dt))
   needle.rotation.y=heading
   if(o.done)needle.material.color.setHex(0xffce5c)
   else needle.material.color.setHex(0xffffff)
   dawn.visible=beam.visible=!!o.done
   beam.material.opacity=.136+.04*sin(t*3)
 }
}

function idol(root,o){
 plinth(root)
 make(root,({post,rod,ring})=>{
   post(iron,0,1.073,0,.13,.376,.084)
   rod(coal,0,1.83,-.089,0,1.83,.089,.445,.445,28)
   for(let s of [-1,1]){
     ring(brass,0,1.83,.084*s,.436,.046)
     rod(brass,.43*s,.89,0,.53*s,1.39,0,.09,.044)
     rod(brass,.53*s,1.39,0,.342*s,1.581,0,.052,.039)
   }
 })
 const corona=make(root,({rod,ring,gem})=>{
   ring(0xffeb91,0,0,0,.474,.033)
   ring(0xffbc43,0,0,0,.595,.012)
   for(let j=0;j<24;j++){
     const a=j*TAU/24,x=sin(a),y=cos(a),r=j%2?.597:j%6?.682:.742
     rod(j%2?0xffd96c:0xfff4ca,.493*x,.493*y,0,r*x,r*y,0,.043,0,4)
   }
   for(let s of [-1,1]){
     ring(0xffbc53,0,0,s*.112,.265,.012)
     gem(0xffcd59,0,0,.1*s,.073,.153)
   }
 },true)
 corona.position.y=1.83
 const glow=make(root,({rod})=>rod(0xffab3e,0,1.83,-.028,0,1.83,.028,.704,.704,32),true,.15)
 return (t,f)=>{
   corona.rotation.z=t*.14+f*1.7
   corona.scale.setScalar(1-.76*f)
   corona.visible=glow.visible=f<1
   glow.material.opacity=(.156+.073*sin(4*t))*(1-f)
 }
}

const build={key:treasure,antidote:treasure,sluice:floodgate,bridge:pontoon,door:portcullis,lever:regulator,mist:miasma,dial:astrolabe,sun:idol}
export function fixtures(scene,g){
 const parts=[]
 for(const o of g.M.fixtures||[]){
   if(!build[o.kind])continue
   const root=new T.Group()
   root.position.set(o.x,o.y,o.z)
   if(o.kind!=='dial')root.rotation.y=Math.atan2(o.dx||0,o.dz??1)
   scene.add(root)
   const update=build[o.kind](root,o)
   const duration=o.kind==='bridge'?1.2:o.kind==='door'?.55:o.kind==='lever'?1:o.kind==='mist'?1.53:.54
   let fraction=o.done?1:0
   parts.push((dt,t)=>{
     fraction=Math.max(0,Math.min(1,fraction+(o.done?dt:-dt)/duration))
     const d=(g.p.x-o.x)**2+(g.p.z-o.z)**2+(g.p.y-o.y)**2
     root.visible=d<(o.kind==='door'||o.kind==='bridge'?66:44)**2
     if(root.visible)update(t,ease(fraction),dt)
   })
 }
 let t=0
 return dt=>{
   t+=dt
   for(const f of parts)f(dt,t)
 }
}
