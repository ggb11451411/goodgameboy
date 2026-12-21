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
  const id=o.id|0, seed=(Math.imul(id^0x53a6ab1f,0x9e3779b1)>>>0),
    P=ruePalette, near=lod===0, far=lod>=2, metal=0x2a3b4a, ivory=0xfff6db
  switch(o.type){
    case 'person': {
      const coat=P.coats[(seed>>>6)%10], skin=P.skin[(seed>>>13)%5], hair=P.hair[(seed>>>21)%5],
        jeans=(seed&1)?0x263957:0x435573, phase=clock*(6+Math.min(o.speed||0,3)*2)+(seed%509),
        gait=o.speed>0?Math.sin(phase):0, bob=.055*Math.abs(gait), lift=Math.cos(phase)
      if(far){
        box(0,1,0,.64,1.87,.46,coat)
        box(0,2.06,0,.52,.54,.52,hair)
        break
      }
      box(0,1.32+bob,0,.62,.87,.44,coat)
      box(0,2.02+bob,.045,.51,.53,.49,skin)
      box(0,2.27+bob,-.005,.55,.2,.54,hair)
      for(let side=-1;side<=1;side+=2){
        const stride=gait*.32*side, heel=o.speed>0?Math.max(0,side*lift)*.16:0
        box(.155*side,.53+heel*.5,stride*.57,.265,.9-heel,.292,jeans)
        if(near){
          box(.155*side,.09+heel,.06+stride,.275,.18,.43,ivory)
          box(.389*side,1.38+bob,-stride*.55,.178,.578,.23,coat)
          box(.389*side,1.01+bob,-stride,.168,.19,.19,skin)
          box(.113*side,2.05+bob,.297,.056,.078,.032,0x302638)
        }
      }
      if(near){
        if(seed&4)box(0,1.33+bob,-.289,.51,.62,.26,(seed&8)?0xb15431:0x203047)
        if(seed&16)box(0,2.29+bob,.14,.62,.09,.72,coat)
      }
      break
    }
    case 'car':
    case 'bus': {
      const bus=o.type==='bus', color=bus?0xe6eee9:arena===2&&id%3===0?0xffbf0a:P.autos[(seed>>>15)%12],
        glass=0x233e55, width=bus?.26:.438, body=bus?.132:.144, roof=bus?.314:.327,
        cab=bus?.965:((seed&1)?.598:.524), cz=bus?0:-.049, tyre=bus?.092:.151
      box(0,body,0,width,.162,1,color)
      if(far){box(0,roof-.048,cz,width*.924,.125,cab,glass);break}
      box(0,.245,cz,width*.936,.135,cab,glass)
      box(0,roof,cz,width*.94,.039,cab*(bus?1:.765),color)
      if(bus){
        box(0,.102,0,width+.009,.052,.998,0x1d7ac0)
        box(0,roof+.034,-.177,.164,.04,.272,0x8598aa)
      }else{
        box(0,.249,cz,width*.952,.132,.034,color)
        if((seed>>>15)%12===0)box(0,roof+.041,cz,.172,.051,.076,ivory)
        else box(0,roof+.022,cz,.273,.012,.206,0x40617b)
      }
      if(near){
        for(let side=-1;side<=1;side+=2){
          const wx=side*width*.466
          part(3,wx,tyre*.52,.323,tyre*.56,tyre*1.1,tyre*1.1,0x182132)
          part(3,wx,tyre*.52,-.318,tyre*.56,tyre*1.1,tyre*1.1,0x182132)
          lit(side*width*.349,body+.027,.506,width*.21,.039,.024,0xfff5c5)
          lit(side*width*.361,body+.033,-.504,width*.18,.041,.021,0xff2723)
        }
        box(0,body-.017,.508,width*.52,.045,.022,metal)
        if(bus)box(0,.246,-.126,width+.002,.124,.09,0x196fb0)
        else box(0,body-.026,-.508,.106,.045,.016,ivory)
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

function cpu(){
 const c=canvas,ctx=c.getContext('2d'),vp=new T.Matrix4(),m=new T.Matrix4(),tr=new T.Matrix4(),color=new T.Color(),v=new T.Vector3(),p=new Float32Array(130000)
 let w,h,img,data,zbuf
 function setSize(a,b){
 let s=Math.min(1,Math.sqrt(290000/(a*b)))
 w=c.width=Math.floor(a*s);h=c.height=Math.floor(b*s);img=ctx.createImageData(w,h);data=new Uint32Array(img.data.buffer);zbuf=new Float32Array(w*h)
 }
 function rgb(col,f=1){let i=col.getHex();return 0xff000000|((i>>16)*f)|(((i>>8&255)*f)<<8)|(((i&255)*f)<<16)}
 function render(world,cam){
 world.updateMatrixWorld();cam.updateMatrixWorld();vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 data.fill(rgb(world.background));zbuf.fill(1)
 world.traverseVisible(obj=>{
 if(!obj.geometry)return
 let veil=obj.material.userData.facade?sight.value.z:0
 let tex=obj.material.map?.pixels,uv=obj.geometry.attributes.uv?.array;let pos=obj.geometry.attributes.position,idx=obj.geometry.index,norm=obj.geometry.attributes.normal
 for(let n=0;n<(obj.isInstancedMesh?obj.count:1);n++){
 if(obj.isInstancedMesh){obj.getMatrixAt(n,m);m.premultiply(obj.matrixWorld);obj.getColorAt(n,color)}
 else{m.copy(obj.matrixWorld);color.copy(obj.material.color)}
 tr.multiplyMatrices(vp,m)
 if(obj.isInstancedMesh){v.set(0,0,0).applyMatrix4(tr);if(Math.abs(v.x)>1.7||Math.abs(v.y)>1.7||v.z>1)continue}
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
 let col=rgb(color,obj.material.isMeshBasicMaterial?1:Math.min(1,.66+.37*Math.max(0,v.y-.55*v.x+.45*v.z)))
 for(let Y=yt;Y<=yb;Y++)for(let X=xl;X<=xr;X++){
 let u=((X-ax)*vy-(Y-ay)*vx)/area,l=((Y-ay)*ux-(X-ax)*uy)/area
 if(u<0||l<0||l+u>1)continue
 let z=p[a+2]*(1-u-l)+p[b+2]*u+p[d+2]*l,k=Y*w+X
 if(z<zbuf[k]&&z>-1){
 if(veil){
 let gap=(X-w*.5)**2+1.2544*(Y-h*.5)**2
 if(gap<veil*veil){
 let border=clamp((Math.sqrt(gap)/veil-.43)/.57,0,1)
 if(((X*1117+Y*379)&1023)>=1024*border*border*(3-2*border))continue
 }
 }
 if(tex&&uv){
 let qa=(1-u-l)*(1.004-p[a+2]),qb=u*(1.004-p[b+2]),qc=l*(1.004-p[d+2]),sum=qa+qb+qc
 let A=a/3*2,B=b/3*2,C=d/3*2
 let X1=clamp((tex.w*(uv[A]*qa+uv[B]*qb+uv[C]*qc)/sum)|0,0,tex.w-1),Y1=clamp((tex.h*(1-(uv[A+1]*qa+uv[B+1]*qb+uv[C+1]*qc)/sum))|0,0,tex.h-1)
 data[k]=tex.arr[Y1*tex.w+X1]
 }else data[k]=col
 zbuf[k]=z}
 }
 }
 }
 })
 ctx.putImageData(img,0,0)
 }
 return {setSize,render}
}

'use strict';
const T=THREE
const canvas=document.getElementById('play'),glCtx=canvas.getContext('webgl2',{antialias:true,alpha:false})||canvas.getContext('webgl',{antialias:true,alpha:false}),renderer=glCtx?new T.WebGLRenderer({canvas,context:glCtx}):cpu()
const camera=new T.PerspectiveCamera(49,1,.1,4000),world=new T.Scene(),sun=new T.DirectionalLight(0xffeed2,2.06)
sun.position.set(-5,9,4);world.add(sun,new T.HemisphereLight(0xfffcff,0xb7c5f7,1.87))
world.background=new T.Color(0x91cccb)
const geo=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,10),new T.ConeGeometry(.5,1,8),new T.DodecahedronGeometry(.5),new T.CylinderGeometry(.5,.5,1,52),new T.TorusGeometry(.5,.026,6,56).rotateX(Math.PI/2),new T.IcosahedronGeometry(.5)]
const pools=[],tmp=new T.Object3D(),mat=new T.Matrix4(),root=new T.Object3D(),ink=new T.Color(),pv=new T.Vector3(),origin=new T.Vector3(),proj=new T.Vector3()
let W=390,H=844,D=1,zoom=65,anim=0,cityMesh
function sizeScene(){
 W=innerWidth;H=innerHeight;D=Math.min(1.65,devicePixelRatio,Math.sqrt(1540000/(W*H)))
 renderer.setSize(Math.round(W*D),Math.round(H*D),false);camera.aspect=W/H;camera.updateProjectionMatrix()
}
// Per-pixel sightline through architecture only. World transforms never change.
const sight={value:new T.Vector3(0,0,0)}
function facade(material){
 material.userData.facade=true
 material.onBeforeCompile=shader=>{
 shader.uniforms.uView=sight
 shader.fragmentShader='uniform vec3 uView;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',[
 '#include <clipping_planes_fragment>',
 'float gap = length((gl_FragCoord.xy-uView.xy)*vec2(1.,1.12));',
 'if(gap<uView.z){',
 'float alpha = smoothstep(0.43,1.,gap/uView.z);',
 'float screen = fract(52.982 * fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));',
 'if(screen>=alpha)discard;',
 '}'
 ].join('\n'))
 }
 return material
}
let architectural=false
function batch(i){
 if(!pools[i]){
 let material=i>=14?facade(new T.MeshLambertMaterial({flatShading:true})):i>=7?new T.MeshBasicMaterial():new T.MeshLambertMaterial({flatShading:true})
 let m=new T.InstancedMesh(geo[i%7],material,i===0||i===14?6500:i===8?1800:1050)
 m.frustumCulled=false;m.count=0;m.instanceMatrix.setUsage(T.DynamicDrawUsage);world.add(m);pools[i]=m
 }
 return pools[i]
}
function at(x,h,z,scale=1,rot=0,tilt=0){root.position.set(x,h,z);root.rotation.set(tilt,rot,0,'YXZ');root.scale.setScalar(scale);root.updateMatrix()}
function part(i,x,h,z,w,b,l,col){
 if(architectural&&i<7)i+=14
 let m=batch(i);if(m.count>=m.instanceMatrix.count)return
 tmp.position.set(x,h,z);tmp.scale.set(w,b,l);tmp.updateMatrix();mat.multiplyMatrices(root.matrix,tmp.matrix)
 m.setMatrixAt(m.count,mat);m.setColorAt(m.count++,ink.set(col))
}
const box=(...v)=>part(0,...v),disc=(...v)=>part(1,...v),lit=(...v)=>part(7,...v)
function texture(url){
 return new Promise((ok,fail)=>new T.TextureLoader().load(url,t=>{
 t.colorSpace=T.SRGBColorSpace
 if(!glCtx){
 let c=document.createElement('canvas'),ctx=c.getContext('2d'),w=c.width=Math.min(t.image.width,2048),h=c.height=t.image.height*w/t.image.width
 ctx.drawImage(t.image,0,0,w,h)
 t.pixels={arr:new Uint32Array(ctx.getImageData(0,0,w,h).data.buffer),w,h};c.width=1
 }
 ok(t)
 },undefined,fail))
}
function plate(tex){
 let g=new T.PlaneGeometry(1,1,12,12),m=new T.Mesh(g,new T.MeshBasicMaterial({map:tex}))
 m.frustumCulled=false;world.add(m);return m
}
function tile(m,half,elev){
 let geo=m.geometry,pt=geo.attributes.position,uv=geo.attributes.uv
 let x0=Math.max(player.x-zoom*2.5,-half),z0=Math.max(player.y-zoom*2.5,-half),x1=Math.min(player.x+zoom*2.5,half),z1=Math.min(player.y+zoom*2.5,half)
 m.visible=x1>x0&&z1>z0
 if(!m.visible)return
 for(let i=0;i<169;i++){
 let x=mix(x0,x1,(i%13)/12),z=mix(z0,z1,Math.floor(i/13)/12)
 pt.setXYZ(i,x,elev,z);uv.setXY(i,.5+x/(half*2),.5-z/(half*2))
 }
 pt.needsUpdate=uv.needsUpdate=true
}
// Bake static facade positions and per-face lighting once. When a house
// falls, remove its triangles from this batch and use its dynamic mesh.
let houses=[],visibleHomes=[],bank=null,countBank=0
function batchHome(m,o){
 if(!bank){
 let cap=GEO.buildings.reduce((n,b)=>n+(b.p.length+b.holes.reduce((t,h)=>t+h.length+2,0))*15,0)
 let g=new T.BufferGeometry()
 for(let key of ['position','color'])g.setAttribute(key,new T.BufferAttribute(new Float32Array(cap*3),3).setUsage(T.DynamicDrawUsage))
 bank=new T.Mesh(g,facade(new T.MeshBasicMaterial({vertexColors:true})))
 bank.frustumCulled=false;world.add(bank)
 }
 if(!m.baked){
 let pos=m.geometry.attributes.position,norm=m.geometry.attributes.normal,ro=m.children[0].material.color
 let verts=new Float32Array(pos.count*3),cols=new Float32Array(pos.count*3)
 for(let j=0;j<pos.count;j++){
 let ny=norm.getY(j)
 if(ny<-.99)continue
 let col=ny>.9?ro:m.material.color
 let v=.58+.56*Math.max(0,.83*ny-.44*norm.getX(j)+.36*norm.getZ(j))
 verts[j*3]=pos.getX(j)+o.x;verts[j*3+1]=pos.getY(j);verts[j*3+2]=pos.getZ(j)+o.y
 cols[j*3]=col.r*v;cols[j*3+1]=col.g*v;cols[j*3+2]=col.b*v
 }
 m.baked={verts,cols}
 }
 let b=m.baked,a=bank.geometry.attributes
 if(countBank+b.verts.length>a.position.array.length)return
 a.position.array.set(b.verts,countBank);a.color.array.set(b.cols,countBank);countBank+=b.verts.length
 m.visible=false
}
function houseMesh(o){
 let shape=new T.Shape(o.p.map(([x,y])=>new T.Vector2(x-o.x,o.y-y)))
 for(let ring of o.holes||[])shape.holes.push(new T.Path(ring.map(([x,y])=>new T.Vector2(x-o.x,o.y-y))))
 let col=[[0xb94a3c,0xe5ccab,0xd57755,0xe3b077,0xedd4bd,0xb75b44,0xacaebc],[0xefa375,0xdf7455,0xf5dbba,0xcfa886,0xf8e2c2,0xc96244,0xf4c392],[0x426488,0x66a3b6,0x7d95ad,0xab7c75,0x98a6c7,0x54859a,0xb3c0cf]][arenas[arena].palette??arena][o.bi%7]
 let g=new T.ExtrudeGeometry(shape,{depth:o.h,bevelEnabled:false}).rotateX(-PI/2)
 let m=new T.Mesh(g,new T.MeshLambertMaterial({color:col})),roof=new T.Mesh(new T.ShapeGeometry(shape).rotateX(-PI/2),new T.MeshLambertMaterial({color:[0x49667a,0x54637a,0x607584,0x5a706d][o.bi%4]}))
 m.material.userData.facade=roof.material.userData.facade=true;roof.position.y=o.h+.06;m.add(roof);world.add(m);houses[o.bi]=m;return m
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
 let m=houses[o.bi]||houseMesh(o)
 m.material.userData.facade=m.children[0].material.userData.facade=!tilt
 m.visible=true;visibleHomes.push(m)
 m.position.copy(root.position);m.rotation.copy(root.rotation);m.scale.copy(root.scale)
 landmark(o,m)
 if(glCtx&&m.scale.y===1&&!tilt)batchHome(m,o)
 if(tilt||pools[14]?.count>4900)return
 if(o.s>8&&o.bi%4!==0){
 let z=o.s*.128
 box(0,o.h+.6,0,z*1.5,1.14,z,arena===1?0x8a6451:0xb5c6cc)
 if(o.bi%2)box(0,o.h+1.18,0,z, .17,z*.68,0x414d61)
 if(o.bi%7===2)box(z,o.h+1.2,z*.65,.55,2.4,.56,0x465368)
 }
 let detail=zoom<(glCtx?165:120)&&Math.hypot(o.x-focusX,o.y-focusY)<zoom*.84+o.s*.65

 let a=o.p,walls=0
 for(let j=0;j<a.length;j++){
 let [x,y]=a[j],[u,v]=a[(j+1)%a.length],l=Math.hypot(u-x,v-y)
 if(l<1.2||walls++>25)continue
 at((u+x)/2,0,(y+v)/2,1,Math.atan2(y-v,u-x))
 box(0,o.h+.15,0,l+.06,.35,.31,0xf3dfbd)
 box(0,.52,0,l,1,.16,0x8a7466)
 if(!detail&&l>=2.2){for(let h=3;h<o.h-1;h+=5.4)box(0,h,0,l*.87,1.7,.13,0x405365);continue}
 if(l<2.2||pools[14]?.count>4900)continue
 let n=Math.min(14,Math.floor(l/2.45)),floors=clamp(Math.floor(o.h/3.4),1,8)
 for(let f=0;f<floors;f++)for(let i=0;i<n;i++){
 let b=(i+.5)*l/n-l/2,h=(f+.52)*o.h/floors
 box(b,h,0,1.18,1.74,.13,(i+f+o.bi)%7?0x29405a:0x558199)
 if(zoom<128)box(b,h-.86,0,1.53,.16,.35,0xffe8c8)
 }
 if(o.bi%3===0&&l>5)box(0,3,0,l*.83,.36,1.1,[0xd35041,0x1b9f89,0xf5b230][j%3])
 }
}
function model(o,fall){
 let t=fall?fall.t:0,f=1-t*t,a=fall?.a,x=fall?a.x+fall.rx*f:o.x,y=fall?a.y+fall.ry*f:o.y
 const shrink=1-t**3,tilt=fall?t*1.85:o.p?0:o.hit*.28,ratio=o.s/zoom
 if(!fall&&(ratio<(glCtx?.0027:.0043)||Math.abs(x-focusX)>zoom*2.4+o.s||Math.abs(y-focusY)>zoom*2.4+o.s))return
 let z=fall?fall.z:0
 proj.set(x,z,y).project(camera)
 let margin=o.p?Math.min(3,3*(o.s+o.h)/zoom):ratio*3+.04
 if(proj.z>1||proj.z< -1||Math.abs(proj.x)>1+margin/camera.aspect||Math.abs(proj.y)>1+margin)return
 let h=Math.max(.022,.00013*zoom),lod=ratio>(glCtx?.013:.022)?0:ratio>.009?1:2
 let turn=o.angle+(fall?fall.turn*t:0)
 if(o.p){
 at(x,z,y,shrink,turn,tilt);architectural=!tilt;building(o,t,tilt);architectural=false;return
 }
 at(x,z+h,y,o.s*shrink,turn,tilt)
 if(!fall&&lod<2)part(8,.17,.018,-.12,1.01,.018,.73,arena===1?0x92856c:0x797c7d)
 street(o,lod,anim)
}
function holeShape(x,y,s,k,shield=0,eaten=0){
 let c=skins[k][1],c2=skins[k][2]
 at(x,Math.max(.10,s*.021)+.024*eaten,y,s,anim*(1+k*.11)+k,eaten)
 part(11,0,0,0,1,.028,1,0x050418)
 part(12,0,.012,0,1.04,1.45,1.04,c);part(12,0,.015,0,.94,.6,.94,c2)
 part(12,0,.021,0,.785,.32,.785,0x392877)
 for(let i=0;i<24;i++){
 let a=TAU*i/24,u=.024+i%3*.007,l=.535+.039*Math.sin(2*a+anim*4)
 if(k===0)l=.28+i*.012
 if(k===1){l+=Math.sin(i*7+6*anim)*.062;u=.065}
 if(k===2){l+=i%2*.09;u=.052}
 if(k===3)l=.515+.079*Math.sin(a*3+anim*2)
 if(k===4){l=.52+.085*Math.cos(5*a);u=.065}
 if(k===5){if(i%2)continue;u=.082}
 if(k===6){l=.515+.068*Math.sin(4*a);u=.056}
 if(k===7){l=.54+.058*Math.sin(6*anim);u=.052}
 part(k===5?9:13,Math.cos(a)*l,.037+u*.45,Math.sin(a)*l,u,k===5?.138:u*(k===1?2:1),u,i%3?c:c2)
 }
 if(k===2||k===3||k===6||k===7)part(12,0,.019,0,1.163+.065*Math.cos(anim*4),.35,1.163+.065*Math.cos(anim*4),c2)
 if(shield>0){
 let r=1.32+.055*Math.sin(anim*9)
 part(12,0,.072,0,r,.9,r,0x96fffc)
 for(let i=0;i<10;i++){let a=i*TAU/10;lit(.64*Math.sin(a),.14,.64*Math.cos(a),.026,.126,.026,0xcaffff)}
 }
}
function initScene(tex){
 sizeScene()
 if(cityMesh){
 world.remove(cityMesh);cityMesh.geometry.dispose();cityMesh.material.map.dispose();cityMesh.material.dispose()
 }
 for(let m of houses)if(m){world.remove(m);m.traverse(child=>{child.geometry.dispose();child.material.dispose()})}
 houses=[];visibleHomes=[]
 if(bank){world.remove(bank);bank.material.dispose();bank.geometry.dispose();bank=null}
 cityMesh=plate(tex)
}
let focusX=0,focusY=0
function scene(dt){
 anim+=dt
 let lobby=mode==='lobby'||mode==='maps'||mode==='skins'||mode==='info'||mode==='records'
 let d=player.d,half=GEO.bounds[2],aspect=W/H
 let view=lobby?.65:arena===2?.39:.54
 let dist=lobby?(arena===2?188:157)+7*Math.cos(anim*.21):(37+d*3.62)*Math.max(.94,Math.min(1.42,H/W*.555))
 let bound=(half-span-Math.max(Math.abs(centerX),Math.abs(centerY))-.6)/(.67+.51*aspect)
 dist=Math.min(dist,bound)
 focusX=player.x+(lobby?Math.sin(anim*.17)*12:0)
 focusY=player.y+(lobby?Math.cos(anim*.17)*8:0)
 if(!dt||lobby)zoom=dist
 zoom=mix(zoom,dist,1-Math.exp(-dt*6.3))
 origin.set(focusX,0,focusY)
 let yaw=.485+(lobby?.12*Math.sin(anim*.12):0)
 camera.position.set(origin.x+zoom*view*Math.sin(yaw),zoom*Math.sqrt(1-view*view),origin.z+zoom*view*Math.cos(yaw))
 camera.near=zoom*.044;camera.far=zoom*5;camera.lookAt(origin);camera.updateProjectionMatrix();camera.updateMatrixWorld()
 world.background.set(0x384e69)
 countBank=0;pools.forEach(m=>m.count=0)
 visibleHomes.forEach(m=>m.visible=false);visibleHomes=[]
 tile(cityMesh,half,0)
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
 for(let a of actors)if(alive(a))holeShape(a.x,a.y,a.d,a.skin,a.shield-clock)
 for(let f of duels)holeShape(mix(f.fromX,f.toX,f.t),mix(f.fromY,f.toY,f.t),f.s*(1-f.t),f.skin,0,f.t*1.7)
 }
 pools.forEach(m=>{m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true})
 if(bank){
 bank.visible=countBank>0;bank.geometry.setDrawRange(0,countBank/3)
 for(let a of Object.values(bank.geometry.attributes)){a.clearUpdateRanges();a.addUpdateRange(0,countBank);a.needsUpdate=true}
 }
 let radius=lobby?0:Math.min(W*.35,Math.max(H*.134,H*player.d/zoom*.94))
 sight.value.set(canvas.width/2,canvas.height/2,radius*canvas.height/H)
 renderer.render(world,camera)
}

