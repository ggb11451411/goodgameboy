// Votive figures. All geometry lives in bind space and is batched per skeleton.
import {gear,CROW,GUARD,BELL} from './harness.js?v=temple4'
import * as T from '/eclipsefall/three.js'
const {sin,cos,PI,sqrt,max,min,abs}=Math,TAU=2*PI, lerp=(a,b,u)=>a+(b-a)*u
const V=(...v)=>new T.Vector3(...v),down=V(0,-1,0)
const colorCache=new Map(),prototypes=new Map()
function surface(hex,k=.04,r=.79,e=0){
 let col=colorCache.get(hex)
 if(!col){col=new T.Color(hex);colorCache.set(hex,col)}
 return [col.r,col.g,col.b,k,r,e]
}
const iron=surface(0x41464c,.58,.38), dark=surface(0x202126,.43,.48), coal=surface(0x111219,.17), silver=surface(0xc8c9c9,.55,.28,.23)
const brass=surface(0xc4904e,.55,.36), bronze=surface(0x71452b,.4,.48)
const blood=surface(0x770c16,.11,.26), ivory=surface(0xe0c699,.18,.47), tooth=surface(0xffebbb,.11,.44)
const hide=surface(0x3d241f),black=surface(0x131119), red=surface(0x912125,.06,.65), glow=surface(0xff4411,.04,.38,3.3)
const jade=surface(0x7fe4d9,.11,.33,1.8),moon=surface(0xcad6c9,.56,.32,.14)
function tint(c,m){return [c[0]*m,c[1]*m,c[2]*m,...c.slice(3)]}
let grain
function weathering(){
 if(grain)return grain
 const n=256,data=new Uint8Array(n*n*4),noise=new Float32Array(n*n)
 let seed=3677
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<n*n;i++)noise[i]=random()
 for(let i=0;i<n*n;i++){
   let y=i>>8,x=i&255,g=0
   for(let j=1;j<=32;j*=2){
     const u=(x/j)|0,v=(y/j)|0,b=x/j-u,c=y/j-v
     g+=lerp(lerp(noise[v*n+u],noise[v*n+(u+1)%(n/j)],b),lerp(noise[(v+1)%(n/j)*n+u],noise[(v+1)%(n/j)*n+(u+1)%(n/j)],b),c)
   }
   data[4*i]=max(0,min(255,128+89*(g-3)))
   data[4*i+1]=noise[i]*255
   data[4*i+2]=0
   data[4*i+3]=255
 }
 for(let j=0;j<32;j++){
   let x=n*random(),y=n*random()
   for(let k=0;k<24;k++){
     let r=.4+4*random()**4,m=random()*28,u=x+sin(k)*m,v=y+cos(k)*m
     for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++)if(a*a+b*b<r*r){
       let i=((Math.floor(v+a)&255)*n+(Math.floor(u+b)&255))*4
       data[i+2]=130+124*random()
     }
   }
 }
 grain=new T.DataTexture(data,n,n,T.RGBAFormat)
 grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter
 grain.generateMipmaps=true;grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.needsUpdate=true
 return grain
}
function metal(){
 const mat=new T.MeshStandardMaterial({vertexColors:true,metalness:1,roughness:1,side:T.DoubleSide})
 mat.onBeforeCompile=shader=>{
   shader.uniforms.worn={value:weathering()}
   shader.vertexShader='attribute vec3 patina; varying vec3 vPatina; varying vec2 vGrain;\n'+shader.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\nvPatina=patina;vGrain=vec2(position.x+.72*position.z, position.y-.52*position.z);')
   shader.fragmentShader='uniform sampler2D worn; varying vec3 vPatina; varying vec2 vGrain;\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
      vec3 ash=texture2D(worn,vGrain*1.43).rgb;
      vec3 grit=texture2D(worn,vec2(vGrain.y*2.77,-vGrain.x*2.31)).rgb;
      float scar=ash.b*.95+grit.b*.45;
      float soot=clamp(.25+ash.r*.58+grit.r*.41+(ash.g-.5)*.31,.15,1.37);
      vec3 stained=mix(diffuseColor.rgb*soot,vec3(.138,.003,.002),clamp(scar,0.,.84));
      if(vPatina.z<1.)diffuseColor.rgb=stained;
    `)
    .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=vPatina.x;')
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor*=clamp(vPatina.y+ash.r*.27-.091-scar*.18,.21,1.);')
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vPatina.z*diffuseColor.rgb; float rim=1.0-clamp(dot(normal,normalize(vViewPosition)),0.,1.);totalEmissiveRadiance+=vec3(.071,.086,.102)*rim*rim*(.38+vPatina.x);')
 }
 return mat
}
function sculpt(seed){
 const xyz=[],rgb=[],info=[],ids=[],wts=[],faces=[]
 let bone=0
 function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
 function point(p,c,w=1){
  let k=w*(.875+.25*rnd())
  xyz.push(...p);rgb.push(c[0]*k,c[1]*k,c[2]*k);info.push(c[3],c[4],c[5]);ids.push(bone,0,0,0);wts.push(1,0,0,0)
 }
 function skin(m,n,fn,closed=true,cap=true){
   let b=xyz.length/3
   for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    fn(i,j)
    let a=b+j*n+i,d=b+j*n+(i+1)%n
    if(j<m-1&&(closed||i<n-1))faces.push(a,d,a+n,d,d+n,a+n)
   }
   if(closed&&cap)for(let i=1,w=b+(m-1)*n;i<n-1;i++)faces.push(b,b+i+1,b+i,w,w+i,w+i+1)
 }
 // Each profile row is [height, radius-x, radius-z, offset-x, offset-z, light].
 function loft(c,x,y,z,r,n=10,fold=0){
   skin(r.length,n,(i,j)=>{
     let [h,w,d=w,k=0,l=0,v=1]=r[j],a=i*TAU/n,f=(i%2?1:1-fold)
     point([x+k+sin(a)*w*f,y+h,z+l+cos(a)*d*f],c,v)
   })
 }
 function oval(c,x,y,z,w,h,d=w,n=8,m=5){
   let p=[]
   for(let j=0;j<m;j++){
     let a=(j/(m-1)-.5)*3.045
     p.push([h*sin(a),w*cos(a),d*cos(a),0,0,.88+sin(a)*.17])
   }
   loft(c,x,y,z,p,n)
 }
 // Extrude tubes through a parallel-transported frame.
 function tube(c,r,n=6){
   let l=r.length,u=V(1,0,0),v=V(),t=V()
   skin(l,n,(i,j)=>{
     let [x,y,z,h,d=h]=r[j],a=i*TAU/n
     if(!i){
       let p=r[max(0,j-1)],q=r[min(l-1,j+1)]
       t.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize()
       if(abs(u.dot(t))>.99)u.set(0,1,0)
       v.crossVectors(u,t).normalize()
       u.crossVectors(t,v).normalize()
     }
     let b=sin(a)*h,e=cos(a)*d
     point([x+b*u.x+e*v.x,y+b*u.y+e*v.y,z+b*u.z+e*v.z],c)
   })
 }
 function line(c,p,q,h,d=h,n=6){tube(c,[[...p,h],[...q,d]],n)}
 function band(c,x,y,z,w,h,d=w,n=10){loft(c,x,y,z,[[-h*.5,w,d,0,0,.66],[h*.5,w,d]],n)}
 function ring(c,x,y,z,r,h,n=24){
   let p=[]
   for(let i=0;i<=n;i++)p.push([x+cos(i*TAU/n)*r,y+sin(i*TAU/n)*r,z,h])
   tube(c,p,5)
 }
 function sheet(c,p,q,n=9,ripple=0){
   skin(p.length,n,(i,j)=>{
     const [x,y,z]=p[j],[X,Y,Z]=q[j],f=i/(n-1),w=sin(i*2.46+j*.45)
     point([lerp(x,X,f),lerp(y,Y,f)+(j===p.length-1?rnd()*.055:0),lerp(z,Z,f)+w*ripple],c,1+.31*w)
   },false,false)
 }
 function finish(){
   let g=new T.BufferGeometry()
   for(let [k,a,n] of [['position',xyz,3],['color',rgb,3],['patina',info,3],['skinWeight',wts,4]])g.setAttribute(k,new T.Float32BufferAttribute(a,n))
   g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4))
   g.setIndex(faces);g.computeVertexNormals();g.computeBoundingSphere()
   g.boundingSphere.radius+=1.35
   return g
 }
 return {bind:i=>bone=i,finish,loft,oval,band,tube,line,sheet,ring,rnd}
}
const shoulderX=.244,shoulderY=1.457,hipY=.947,neckY=1.585
function buildBody(role,id,style){
 const player=role==='player',boss=!player&&role!=='mob',elite=player||boss
 const {body,armor,cloth,edge,bone,eyes,fan,face,crown,trail,arms,weapon,mage}=style
 const {bind,loft,oval,line,band,tube,ring,sheet,rnd,finish}=sculpt(17+id*8+(player?4:0))
 const shade=tint(cloth,.44),trim=tint(edge,.52)
 const ribs=face===1||face===2||face===7,fur=face===3||face===4
 const both=[-1,1]
 // Cuirass and robe, kept separate at the waist for a full turn.
 bind(0)
 oval(black,0,.931,0,.208,.132,.129)
 loft(shade,0,.913,0,[[-.26,.304,.217,0,-.015],[-.13,.248,.193],[.066,.164,.148]],16,.1)
 if(!style.serpent)for(let s of both){
   let z=s<0?0:1
   let x=s*.121,i=12+z*3
   bind(i)
   loft(black,x,0,0,[[.43,.065,.086,0,.01],[.578,.097,.098],[.78,.125,.123],[.948,.089,.104]],8)
   if(mage){
     // Split riding robe. Each side follows its own thigh through the stride.
     loft(shade,x,0,0,[[.289,.177,.206,s*.043,-.04],[.615,.16,.187,s*.027,-.022],[.93,.117,.149]],16,.14)
     band(trim,x+s*.043,.307,-.04,.18,.024,.207,16)
   }else if(elite){
     for(let k=0;k<(player?4:3);k++){
       let h=.858-k*.066
       loft(k===1?trim:armor,x,h,0,[[-.05,.137,.184,s*.017,0,.81],[.018,.134,.174,s*.008,0,1.35],[.05,.114,.157]],10)
       band(k===3?edge:dark,x+s*.017,h-.044,0,.14,.012,.187,10)
       if(player)for(let t of both)line(brass,[x+s*.121,h-.039,t*.12],[x+s*.108,h+.018,t*.11],.01,.008,4)
     }
   }
   bind(i+1)
   loft(body,x,0,0,[[.107,.047,.058],[.172,.06,.075],[.325,.082,.097,0,-.009],[.463,.072,.076]],8)
   if(!ribs||elite){
     loft(armor,x,0,.033,[[.135,.049,.059],[.285,.074,.072],[.425,.094,.092],[.5,.071,.063]],8)
     if(elite){
       for(let y of [.173,.208,.39,.45])band(y===.39?edge:hide,x,y,.016,y*.105+.055,.023,y*.106+.075,8)
       line(edge,[x,.148,.092],[x,.461,.142],.004,.012,4)
     }
     oval(armor,x,.466,.079,.082,.096,.077,7,4)
   }
   bind(i+2)
   loft(black,x,0,0,[[.007,.075,.155,0,.064],[.052,.081,.164,0,.065],[.093,.073,.143,0,.043],[.16,.06,.066]],9)
   if(elite){
     band(hide,x,.036,.064,.082,.023,.164)
     for(let k=0;k<2;k++)band(k?armor:trim,x,.091+k*.027,.067-k*.035,.076,.036,.117-k*.029,8)
   }
   if(fur||ribs)for(let k=-1;k<=1;k++)line(bone,[x+k*.04,.085,.17],[x+k*.055,.02,.279],.028,.001,4)
 }
 bind(1)
 loft(body,0,0,0,[[.939,.183,.123],[1.114,.171,.115],[1.305,.219,.139],[1.423,.257,.143],[1.509,.192,.093],[1.567,.09,.076]],12)
 band(body,0,1.571,0,.084,.157,.084,8)
 if(!ribs){
   loft(armor,0,0,0,[[1.113,.166,.115],[1.307,.229,.149],[1.402,.262,.166],[1.466,.244,.139],[1.526,.16,.113]],12)
   for(let k=0;k<(elite?5:2);k++){
     const y=1.139+k*.075,w=.196+.016*k,d=.142+.009*k
     loft(k===4?trim:armor,0,y,0,[[-.048,w,d,0,0,.54],[-.025,w+.008,d+.006,0,0,1.25],[.039,w-.004,d-.004]],12)
     if(elite)band(k===4?edge:dark,0,y-.029,0,w+.009,.014,d+.007,12)
   }
 }else{
   for(let i=0;i<(elite?7:4);i++){
     let w=.167+.01*i,y=1.128+.056*i
     for(let s of both)tube(bone,[[0,y+.032,-.117,.018],[s*w*.73,y+.02,-.097,.024],[s*w,y-.022,.032,.03],[s*.12,y-.005,.132,.019],[s*.032,y+.043,.167,.004]],5)
   }
   line(bone,[0,1.307,.139],[0,1.503,.129],.02,.043)
   oval(eyes,0,1.29,.148,.027,.064,.028,7,4)
 }
 for(let s of both) {
   if(player){
     tube(hide,[[s*.178,1.49,.087,.032],[s*.1,1.36,.181,.032],[-s*.065,1.201,.166,.029],[-s*.16,1.09,.101,.023]],5)
     line(brass,[s*.16,1.455,.139],[s*.11,1.383,.186],.016,.014,5)
   }
   let x=s*shoulderX,i=s<0?6:9
   bind(i)
   loft(body,x,0,0,[[1.123,.058,.067],[1.218,.082,.081],[1.341,.091,.105],[1.445,.091,.108],[1.49,.061,.078]],8)
   if(mage){
     loft(cloth,x,0,0,[[1.105,.126,.143],[1.272,.131,.153],[1.43,.14,.146],[1.491,.079,.101]],14,.18)
     band(trim,x,1.125,0,.127,.039,.143,14)
   }else if(!ribs||elite){
     // Lamellar sleeves hang from the shoulder and follow the upper arm.
     for(let j=0;j<(elite?4:2);j++){
       let y=1.49-j*.061,f=(j===0?.91:1.12-j*.066),X=x+s*(j===0?.003:.027)
       loft(armor,X,y,0,[[-.048,.119*f,.156*f,s*.016,0,.68],[.005,.114*f,.141*f,0,0,1.4],[.062,.079*f,.111*f,-s*.02]],9)
       if(elite)band(j===3||!j?edge:trim,X+s*.016,y-.044,0,.121*f,.013,.158*f,9)
     }
     if(elite){
       oval(edge,x+s*.119,1.407,0,.018,.049,.053,6,4)
       oval(armor,x+s*.135,1.407,0,.012,.029,.032,6,4)
     }
   }
   if(boss&&(arms===1||arms===2))for(let j=0;j<4;j++)tube(j?bone:edge,[[x+s*.054,1.389+j*.031,-.01*j,.058],[x+s*.152,1.41+.044*j,-.026*j,.029],[x+s*(.226+.019*j),1.48+.073*j,-.04*j,.001]],5)
   if(fur)for(let j=0;j<(elite?14:5);j++){
     let a=j*2.399964,b=.08+rnd()*.067
     line(j%2?trim:body,[x+sin(a)*.083,1.45,cos(a)*.086],[x+s*.092+sin(a)*b,1.44-rnd()*.234,cos(a)*b*1.2],.062,.001,5)
   }
   bind(i+1)
   loft(body,x,0,0,[[.816,.046,.055],[.941,.063,.067],[1.072,.071,.083],[1.166,.062,.067]],8)
   if(elite||!ribs){
     loft(armor,x,0,0,[[.847,.056,.056],[.968,.073,.08],[1.093,.086,.092],[1.155,.069,.074]],8)
     for(let j=0;j<(elite?4:2);j++)band(j<2?trim:hide,x,.863+.078*j,0,.059+.01*j,.023,.064+.009*j,8)
     if(arms===2)for(let j=0;j<2;j++)line(bone,[x+s*.054,1.034-.069*j,0],[x+s*.184,1.171-.1*j,0],.038,.001)
   }
   bind(i+2)
   oval(ribs?body:hide,x,.786,0,.059,.097,.067,7,4)
   if(elite)for(let j=0;j<4;j++)line(j===0?trim:armor,[x+s*.055,.826-.029*j,.041],[x+s*.04,.816-.029*j,-.05],.017,.014,5)
   if(weapon===7||weapon===10)for(let j=-1;j<=1;j++)tube(bone,[[x+s*.04,.771,j*.043,.022],[x+s*.092,.52,j*.073,.016],[x,.372,j*.077,.001]],5)
 }
 bind(1)
 band(shade,0,1.043,0,.209,.171,.154,12)
 band(cloth,0,1.058,0,.217,.092,.167,14)
 band(hide,0,1.039,0,.223,.052,.174,14)
 if(elite){
   for(let j of both)band(trim,0,1.038+j*.024,0,.224,.01,.175,14)
   ring(edge,0,1.044,.176,.051,.009,13)
   oval(armor,0,1.044,.177,.044,.044,.014,7,4)
   line(edge,[0,1.002,.193],[0,1.086,.193],.007,.007,4)
   for(let j=0;j<3;j++)band(j===2?shade:cloth,0,1.526+.03*j,0,.179-j*.012,.048,.156-j*.009,12)
   for(let k=0;k<11;k++){
     let a=(k-5)*.26
     oval(k===5?edge:trim,sin(a)*.22,1.38+.119*(1-cos(a)),cos(a)*.188,.018,.021,.019,5,3)
   }
 }
 if(mage){
   // Layers of cloth gather over the mail. Twin clasps pin the stole.
   loft(shade,0,0,0,[[1.357,.396,.242],[1.441,.369,.216],[1.57,.212,.18],[1.65,.145,.159]],22,.105)
   for(let i=0;i<3;i++){
     const w=.415-i*.081,d=.256-i*.027,h=1.379+i*.089
     loft(cloth,0,h,0,[[0,w,d,0,0,.67],[.029,w-.005,d-.002],[.121,w-.113,d-.041]],22,.095)
     band(i?trim:edge,0,h+.009,0,w,.012,d,22)
   }
   for(let j of both){
     sheet(cloth,[[j*.072,1.562,.197],[j*.049,1.39,.256],[j*.016,1.073,.18]],[[j*.185,1.563,.128],[j*.153,1.39,.227],[j*.117,1.073,.159]],7,.01)
     line(edge,[j*.043,1.391,.26],[j*.02,1.073,.18],.006,.004)
     ring(edge,j*.088,1.425,.252,.043,.009,13)
     oval(eyes,j*.088,1.425,.253,.016,.028,.013,6,3)
   }
 }else if(player) {
   // Left-side scabbard and prayer cord.
   line(black,[.203,1.117,.355],[.401,.623,-.777],.043,.03,8)
   for(let a of [0,.043,.33,.946,.981])line(brass,[.203+.198*a,1.117-.494*a,.355-1.132*a],[.207+.198*a,1.107-.494*a,.332-1.132*a],.044-.012*a,.044-.012*a,8)
   for(let j of both){
     tube(cloth,[[j*.035,1.534,-.134,.036],[j*.172,1.417,-.156,.036],[j*.179,1.278,-.142,.041],[j*.095,1.175,-.172,.024],[0,1.15,-.184,.021]],7)
   }
 }
 // Front apron and layered silk, each suspended on a free bone.
 bind(5)
 sheet(cloth,[[-.112,1.036,.164],[-.113,.866,.208],[-.168,.598,.223],[-.173,.398,.195]],[[.111,1.036,.164],[.108,.866,.208],[.146,.588,.223],[.163,.47,.195]],11,.019)
 if(elite)for(let s of both)tube(trim,[[s*.095,1.039,.175,.008],[s*.11,.853,.225,.007],[s*.15,.486,.231,.005]],4)
 bind(4)
 let L=trail
 if(L){
   let y=1.507
   sheet(shade,[[-.182,y,-.104],[-.316,1.327,-.181],[-.291,1.004,-.224],[-.4,y-L,-.351]],[[.188,y,-.104],[.294,1.327,-.196],[.298,1.004,-.225],[.328,y-L+.116,-.389]],elite?22:10,.037)
   if(elite)for(let s of both){
     for(let j=0;j<5;j++){
       let x=s*(.04+j*.063),z=-.235+rnd()*.029,w=.026+rnd()*.054
       sheet(j%2?shade:cloth,[[x*.44-w,y,-.137],[x-w,1.304,z],[x-w-.025,1.002,z-.048],[x*1.32-w-.061,y-L+rnd()*.254-.113+(s>0?.124:0),z-.167]],[[x*.44+w,y,-.137],[x+w,1.304,z],[x+w-.025,1.002,z-.048],[x*1.32+w-.059,y-L+rnd()*.317-.114+(s>0?.148:0),z-.167]],4,.019)
     }
   }
   if(mage){
     // A sutra hangs from a moon clasp down the centre of the trailing robe.
     for(let j of both){
       sheet(shade,[[j*.051,1.386,-.254],[j*.057,1.092,-.327],[j*.035,.756,-.394],[j*.112,.148,-.532]],[[j*.307,1.386,-.208],[j*.29,1.092,-.301],[j*.343,.756,-.364],[j*.474,.264,-.506]],10,.025)
       tube(edge,[[j*.186,1.463,-.245,.009],[j*.113,1.313,-.32,.007],[0,1.24,-.361,.007]],5)
       tube(trim,[[j*.071,1.19,-.36,.006],[j*.083,.805,-.427,.008],[j*.106,.293,-.532,.004]],5)
     }
     ring(edge,0,1.212,-.362,.087,.012,25)
     ring(moon,0,1.212,-.362,.061,.005,21)
     oval(eyes,0,1.212,-.365,.017,.046,.017,6,4)
     for(let j=0;j<8;j++){
       let y=1.086-.089*j,z=-.39-.018*j,d=j%2?-1:1
       line(j%3?edge:eyes,[d*.038,y,z],[-d*.034,y-.039,z-.009],.008,.004,4)
       line(edge,[0,y+.018,z],[0,y-.059,z-.014],.005,.003,4)
     }
   }else if(elite){
     ring(edge,0,1.293,-.275,.111,.009,22)
     for(let j=-1;j<=1;j++)line(edge,[.051*j,1.215,-.277],[.051*j,1.379-abs(j)*.058,-.277],.008,.006,4)
     for(let j=0;j<7;j++)line(edge,[-.04,1.109-j*.044,-.284-j*.003],[.04,1.145-j*.044,-.284-j*.003],.009,.004,4)
   }
 }
 // Lower bodies that do not use the human gait. Burrowers rear on a
 // segmented tail, while the hound and the canal-beast brace on four claws.
 if(style.serpent||style.beast){
   bind(0)
   const worm=style.serpent
   if(worm){
     loft(body,0,0,-.04,[[.041,.163,.199,0,-.148],[.21,.279,.234,0,-.061],[.536,.198,.184],[.768,.254,.217],[1.071,.16,.162]],14,.087)
     for(let i=0;i<9;i++){
       let h=.128+i*.103,w=.237+.032*sin(i)
       band(i%3?armor:bone,0,h,-.115+.01*i,w,.031,w*.93,12)
       for(let j of both)tube(i%2?bone:body,[[j*w*.74,h,.021,.047],[j*w*1.61,h-.041,.118,.032],[j*w*1.81,h-.116,.198,.002]],5)
     }
   }
   let base=worm?.338:.843
   for(let k=0;k<7;k++){
     bind(22+k)
     let w=(worm?.279:.147)*(1-k*.112),h=base*(1-k/8)
     tube(k%2?body:armor,[[0,h,.031-.264*k,w,w*1.14],[0,h-.051,-.109-.264*k,w*1.05,w],[0,h-base/8,-.27-.264*k,w*.89]],9)
     line(bone,[0,h+w*.96,-.095-.264*k],[0,h+w*1.96,-.212-.264*k],w*.33,.002,6)
     if(worm)for(let j of both)tube(bone,[[0,h,-.264*k,.045],[j*w*1.64,h+.085,-.264*k,.024],[j*w*2.38,h*.4,-.264*k+.099,.002]],5)
   }
 }
 if(boss&&(face===5||face===9||face===13)){
   bind(0)
   loft(shade,0,0,0,[[-.005,.442,.347,0,-.084],[.137,.379,.297,0,-.059],[.59,.278,.207],[.99,.232,.164]],28,.117)
   for(let j=0;j<13;j++){
     let a=j*TAU/13,x=sin(a),z=cos(a),w=.43+rnd()*.048
     tube(j%3?cloth:trim,[[x*.219,.99,z*.154,.031],[x*.288,.519,z*.21,.051],[x*w,.11,z*.309-.055,.073],[x*(w+.086),.032,z*.381-.084,.005]],5)
   }
   for(let j of both){
     bind(j<0?7:10)
     let x=.244*j
     sheet(cloth,[[x-j*.072,1.109,-.012],[x-j*.087,.93,-.023],[x-j*.06,.891,-.411],[x-j*.142,.644,-.817]],[[x+j*.067,1.109,-.012],[x+j*.094,.93,-.047],[x+j*.128,.879,-.492],[x+j*.171,.886,-.741]],9,.029)
   }
 }
 if(boss&&face===8){
   bind(1)
   for(let i=0;i<18;i++){
     let a=2.399*i,h=1.151+i*.017,x=.256*sin(a),z=.179*cos(a)
     oval(blood,x,h,z,.055,.041,.063,7,4)
     oval(ivory,x*1.094,h,z*1.155,.036,.032,.042,7,4)
     oval(eyes,x*1.181,h,z*1.239,.012,.023,.014,5,3)
   }
 }
 // Funeral masks and bestial heads. +Z is the face.
 bind(2)
 let H=1.703
 if(face!==6){
   let mask=face===0?armor:face===1?bone:face===5||face===9?ivory:body
   loft(mask,0,H,0,[[-.124,.043,.065,0,.041],[-.078,.088,.099,0,.024],[-.011,.113,.115,0,.015],[.072,.112,.11],[.133,.076,.081],[.148,.031,.052]],elite?14:8)
   if(face===7||face===11){
     oval(body,0,H,.034,.216,.179,.201,11,6)
     let r=face===7?.145:.097
     ring(blood,0,H-.035,.206,r,.038,16)
     oval(black,0,H-.035,.202,r,.129,.031,11,5)
     for(let i=0;i<22;i++){
       let a=i*TAU/22
       line(tooth,[r*cos(a),H-.035+r*sin(a),.22],[r*.65*cos(a),H-.035+r*.65*sin(a),.26+rnd()*.08],.018,.001,4)
     }
     for(let s of both)oval(eyes,.127*s,H+.101,.138,.038,.026,.034)
   }else{
     let snout=face===2?.34:face===3?.27:face===4?.19:face===10?.157:.094
     if(snout>.12){
       let w=face===2?.12:.071
       for(let s of both){
         oval(black,s*.093,H+.054,.111,.051,.036,.04,7,4)
         oval(eyes,s*.101,H+.052,.133,.027,.018,.024,6,4)
         line(bone,[s*.054,H+.089,.127],[s*.183,H+.132,.02],.028,.003)
       }
       tube(face===3?bone:body,[[0,H,.08,w],[0,H-.006,.081+snout*.7,w*.86],[0,H-.038,.08+snout,face===3?.001:w*.58]],8)
       tube(body,[[0,H-.082,.04,w*.54],[0,H-.194,.07+snout,w*.31]],6)
       for(let s of both)for(let j=0;j<7;j++)line(tooth,[s*w*(.8-.055*j),H-.061,.127+j*snout*.14],[s*w*.67,H-.11-rnd()*.044,.136+j*snout*.14],.013,.001,4)
     }else{
       line(trim,[0,H+.048,.126],[0,H-.031,.176],.013,.023,5)
       oval(black,0,H-.063,.119,.061,.027,.026,7,4)
       if(elite||face===1)for(let j=-3;j<=3;j++)line(j%2?tooth:bone,[j*.014,H-.053,.148],[j*.014,H-.076+(rnd()-.5)*.013,.145],.008,.005,4)
     }
     for(let s of both){
       
       line(black,[s*.016,H+.001,.131],[s*.103,H+.046,.093],.022,.032,6)
       line(eyes,[s*.024,H+.009,.141],[s*.083,H+.032,.127],.006,.012,5)
       if(elite||face===0){
         tube(edge,[[s*.008,H+.019,.147,.011],[s*.066,H+.061,.128,.022],[s*.125,H+.081,.06,.004]],5)
         line(trim,[s*.03,H-.027,.131],[s*.119,H+.001,.072],.019,.008,5)
       }
       if(face===0||face===10){
         tube(bone,[[s*.055,H-.085,.122,.017],[s*.077,H-.055,.182,.014],[s*.092,H-.015,.192,.001]],6)
         tube(trim,[[s*.013,H-.104,.102,.022],[s*.087,H-.083,.109,.018],[s*.115,H-.021,.036,.008]],5)
       }
       if(face===3||face===4)line(body,[s*.085,H+.045,0],[s*.162,H+.223,-.09],.065,.003)
       if(face===5||face===13||face===9)ring(edge,s*.126,H-.039,.021,.031,.008,9)
     }
     if(face===8||face===9){
       for(let i=0;i<(face===8?22:5);i++){
         let a=i*2.399,h=i*.007-.021
         oval(ivory,.118*sin(a),H+h,.121*cos(a),.029,.034,.022,6,4)
         oval(eyes,.134*sin(a),H+h,.14*cos(a),.01,.017,.013,5,3)
       }
     }
   }
   if(mage){
     // Deep pointed hood with an open face and separately piped seams.
     loft(cloth,0,H,0,[[.051,.17,.173,0,-.019],[.15,.16,.18,0,-.046],[.224,.102,.153,0,-.098],[.278,.016,.042,0,-.201]],18,.067)
     loft(shade,0,H,-.097,[[-.182,.146,.108],[-.051,.152,.134],[.101,.137,.133],[.174,.112,.112]],16,.071)
     for(const s of both){
       sheet(cloth,[[s*.062,H+.178,.129],[s*.093,H+.096,.173],[s*.102,H-.024,.156],[s*.038,H-.226,.242]],[[s*.01,H+.22,-.189],[s*.008,H+.147,-.232],[s*.01,H-.024,-.233],[s*.038,H-.226,-.219]],12,.012)
       loft(cloth,s*.122,H,-.047,[[-.201,.096,.172],[-.12,.074,.189],[-.022,.068,.197],[.126,.053,.177],[.17,.017,.118]],14,.137)
       tube(edge,[[0,H+.123,.188,.01],[s*.087,H+.081,.174,.011],[s*.106,H-.023,.164,.011],[s*.086,H-.121,.198,.009],[s*.026,H-.233,.23,.005]],6)
       tube(trim,[[0,H+.278,-.233,.008],[s*.096,H+.178,-.212,.006],[s*.12,H+.032,-.25,.005],[s*.146,H-.162,-.222,.009]],4)
     }
     loft(black,0,H,.033,[[-.185,.093,.111],[-.084,.103,.141],[-.008,.101,.139]],11)
     line(edge,[0,H+.126,.19],[0,H+.047,.173],.014,.004,5)
   }else if(crown===0||player){
     // Lacquered helmet, neck lames, swept gilt horns.
     loft(armor,0,H,0,[[.039,.141,.15],[.07,.138,.151],[.127,.112,.129],[.167,.062,.071],[.176,.029,.049]],14)
     band(edge,0,H+.054,0,.143,.013,.155,14)
     for(let s of both){
       for(let i=0;i<4;i++){
         let x=s*(.093+i*.011),y=H+.028-i*.037
         loft(armor,x,y,-.051,[[-.041,.038,.122,s*.019,0,.73],[0,.035,.121],[.013,.031,.111]],7)
         band(i===3?edge:trim,x+s*.019,y-.038,-.051,.038,.009,.121,7)
       }
       tube(player?edge:bone,[[s*.063,H+.075,.123,.032],[s*.142,H+.108,.117,.024],[s*.204,H+.185,.075,.015],[s*.214,H+.263,-.026,.002]],7)
       line(trim,[s*.082,H+.137,-.093],[s*.116,H+.052,-.086],.009,.008,4)
     }
     oval(edge,0,H+.086,.151,.023,.037,.011,7,4)
     oval(eyes,0,H+.086,.162,.01,.021,.006,6,3)
   }
   if(crown===1||crown===7)for(let s of both){
     tube(bone,[[s*.064,H+.08,.032,.063],[s*.21,H+.149,0,.045],[s*.29,H+.29,-.01,.031],[s*.27,H+.352,.046,.017],[s*.217,H+.392,.105,.001]],8)
     if(crown===7)for(let j=0;j<3;j++)tube(bone,[[s*(.176+j*.041),H+.133+j*.066,.018,.029],[s*(.18+j*.096),H+.284+j*.051,-.062,.014],[s*(.154+j*.112),H+.365+j*.065,-.093,.001]],5)
   }
   if(crown===2||crown===3||crown===5){
     ring(edge,0,H+.04,-.122,.267,.016)
     for(let i=0;i<13;i++){
       let a=i*TAU/13,w=crown===5?.086:.025
       tube(crown===5?cloth:trim,[[.17*cos(a),H+.04+.17*sin(a),-.137,.019],[.28*cos(a),H+.04+.28*sin(a),-.126,w],[.394*cos(a),H+.04+.394*sin(a),-.081,.001]],5)
       if(crown===3)oval(eyes,.246*cos(a),H+.04+.246*sin(a),-.098,.018,.018,.018,6,3)
     }
   }
   if(crown===4||crown===6){
     let judge=crown===4,r=judge?.178:.385
     loft(cloth,0,H,0,[[.033,r,r],[.071,r*.93,r*.96],[.154,.121,.123],[judge?.404:.233,judge?.164:.028,judge?.128:.028]],14)
     band(edge,0,H+.039,0,r,.014,r,16)
     for(let s of both)line(trim,[s*.089,H+.115,0],[s*.347,H+.137,-.063],.015,.01)
     if(judge)line(edge,[0,H+.133,.132],[0,H+.355,.132],.017,.009)
   }
   if(crown===8)for(let s of both){
     tube(cloth,[[s*.06,H+.098,.017,.021],[s*.195,H+.475,-.249,.031],[s*.491,H+.631,-.571,.021],[s*.61,H+.432,-.677,.012],[s*.763,H+.194,-.63,.001]],7)
     for(let j=0;j<6;j++)line(edge,[s*(.063+j*.025),H+.108+j*.065,.016-.044*j],[s*(.169+j*.033),H+.157+j*.074,.054-.041*j],.025,.002)
   }
   if(crown===9)for(let s of both){
     oval(armor,s*.156,H-.013,-.056,.104,.142,.104)
     for(let z of both)line(eyes,[s*.221,H,.029*z],[s*.24,H+.021,-.057+.048*z],.012,.015)
   }
   if(crown===10)for(let j=0;j<21;j++){
     let a=j*TAU/21
     line(cloth,[sin(a)*.146,H+.071,cos(a)*.138],[sin(a)*.198,H-.228-rnd()*.161,cos(a)*.214],.009,.005,4)
   }
   if(player&&!mage||face===5||face===8||crown===10){
     bind(3)
     oval(black,0,H+.15,-.076,.079,.102,.084)
     band(edge,0,H+.179,-.068,.074,.032,.08,9)
     for(let j=-5;j<=5;j++){
       let x=j*.016,z=-.292+rnd()*.084
       tube(j%2?coal:black,[[x*.35,H+.182,-.069,.029],[x*.72,H+.172,-.165,.041],[x,H+.066,z,.029],[x-.025,H-.249-rnd()*.096,z-.075,.028],[x+.076,H-.376-rnd()*.237,z-.103,.002]],5)
     }
     if(player)for(let j of both)tube(cloth,[[.01*j,H+.172,-.106,.021],[.123*j,H+.133,-.217,.018],[.133*j,H-.129,-.348,.017],[.191*j,H-.261,-.401,.003]],5)
   }
 }else{
   band(blood,0,1.627,.004,.089,.041,.081)
   for(let j=0;j<5;j++)line(bone,[(rnd()-.5)*.11,1.628,.043],[(rnd()-.5)*.129,1.68+rnd()*.116,.044],.014,.002)
   for(let s of both)oval(eyes,s*.102,1.369,.169,.052,.019,.028,8,4)
 }
 if(fan){
   bind(21)
   let y=1.485,z=-.361
   if(fan===1||fan===2||fan===4||fan===7||fan===11||fan===12||fan===14){
     let r=fan===11?.818:fan===12?.68:.583
     ring(edge,0,y,z,r,.021,40)
     ring(trim,0,y,z,r-.051,.012,36)
     if(fan===7||fan===11)oval(fan===11?coal:silver,0,y,z-.06,r-.051,r-.051,.077,24,5)
     for(let i=0;i<36;i++){
       const a=i*TAU/36,x=cos(a),h=sin(a)
       if(fan===12&&h>0)continue
       if(fan===11&&i%3===0){
         ring(eyes,r*x,y+r*h,z,.048,.009,9)
         line(eyes,[x*(r-.03),y+h*(r-.03),z],[x*(r+.017),y+h*(r+.017),z],.012,.006,4)
       }
       let len=fan===4?.24+rnd()*.35:fan===11?.205+rnd()*.288:fan===12?.37-.3*abs(h):fan===14?.464*rnd():.038+.087*(i%2)
       line(fan===14?silver:i%3?trim:edge,[x*(r-.026),y+h*(r-.026),z],[x*(r+len),y+h*(r+len),z],fan===4?.013:fan===14?.086:.029,.001,5)
     }
   }
   if(fan===3){
     for(let h of [0,.035])loft(h?hide:trim,0,y-.215,z-h,[[-.692,.218,.143],[.32,.316,.143],[.648,.19,.136]],8)
     for(let j=-1;j<=1;j++)band(edge,0,y-.215+j*.477,z-.018,.32-abs(j)*.049,.075,.183,8)
     for(let s of both)for(let j=0;j<6;j++)line(iron,[s*.197,y-.562+j*.174,z],[s*(.427+rnd()*.078),y-.535+j*.198,z-.108],.023,.048)
   }
   if(fan===5||fan===13||fan===15){
     for(let j=0,n=fan===5?13:4;j<n;j++){
       let a=TAU*j/n+.785,x=cos(a),h=sin(a)
       if(fan===5)tube(j%2?cloth:shade,[[x*.14,y+h*.14,z,.053],[x*.551,y+h*.551,z-.064,.176],[x*.759,y+h*.759,z,.11],[x*.891,y+h*.891,z+.094,.001]],7)
       else{
         let m=fan===15
         loft(m?cloth:armor,x*.636,y+h*.636,z,[[-.228,.139,.127],[-.183,.218,.185],[.115,.23,.179],[.229,m?.205:.084,m?.19:.081]],9)
         band(edge,x*.636,y+h*.636+.204,z,m?.229:.102,.034,m?.194:.107)
         if(m)oval(bone,x*.636,y+h*.636+.223,z,.211,.016,.182)
       }
     }
   }
   if(fan===9){
     for(let s of both)line(trim,[-.827,y+.611+s*.09,z-.248*s],[.827,y+.611-s*.09,z+.248*s],.029,.021)
     for(let j=-4;j<=4;j++)line(cloth,[j*.167,y+.633,z],[j*.111,1.081-rnd()*.571,.054],.008,.004,4)
   }
   if(fan===10&&style.beast){
     for(let j=0;j<8;j++){
       let h=.92+j*.086
       line(bone,[0,h,-.103],[0,h+.175,-.241-j*.021],.079,.001,7)
     }
   }else if(fan===10){
     for(let j=0;j<13;j++){
       let h=j*.143,k=.426*sin(j*.25)
       oval(bone,k,h+.743,z-.093*j,.172,.097,.156,7,4)
       for(let s of both)tube(bone,[[k,h+.743,z-.093*j,.069],[k+s*.362,h+.746,z+.167-.093*j,.037],[k+s*.432,h+.691,z+.376-.093*j,.002]],5)
     }
   }
   for(let s of both){
     bind(s<0?19:20)
     if(fan===1||fan===8){
       for(let j=0;j<(fan===1?9:6);j++){
         let a=(j-4)*.35,x=s*cos(a),h=sin(a),r=.886+.289*(j%2)
         tube(j%2?body:bone,[[s*.134,1.369,-.144,.077],[x*r*.69,y+h*r*.81,z-.062,.054],[x*r,y+h*r,z+.198,.047]],7)
         if(fan===1){
           oval(edge,x*r,y+h*r,z+.184,.066,.071,.039,6,4)
           for(let k=-2;k<=2;k++)line(body,[x*r+k*.023,y+h*r,z+.18],[x*(r+.12)+k*.045*h,y+h*(r+.12)-k*.045*x,z+.21],.016,.007,4)
         }else line(edge,[x*r,y+h*r,z+.198],[x*r*.76,y+h*r-.08,z+.496],.047,.001)
       }
     }
     if(fan===6){
       tube(bone,[[s*.093,y,-.168,.064],[s*.731,y+.563,z,.069],[s*1.11,y+.731,z-.467,.04],[s*1.49,y+.601,z-.623,.001]],6)
       for(let j=0;j<23;j++){
         let x=.24+j*.042,h=y+.439+j*.01,k=.691+.5*rnd()-.032*j
         tube(j%3?armor:cloth,[[s*x,h,z-x*.244,.033],[s*(x+.195),h-.119,z-x*.276,.096],[s*(x+.38),h-k*.59,z-x*.333,.065],[s*(x+.564),h-k,z-x*.381,.002]],5)
       }
     }
   }
 }
 return finish()
}
// A weapon's +Z runs from the front hand to the point.
function blade(type){
 const {tube,line,oval,ring,finish}=sculpt(203+type)
 if(type===14){
   // Bronze crozier housing a sliver of moonstone. The reverse point is
   // sharpened for a thrust, while the crescent frames the casting focus.
   line(black,[0,0,-.887],[0,0,.811],.023,.031,9)
   for(let k=0;k<18;k++){
     let z=-.82+.089*k
     line(k%4?bronze:brass,[0,0,z],[0,0,z+.024],.032,.03,9)
   }
   line(moon,[0,0,-.781],[0,0,-.975],.042,.004,6)
   for(let k=0;k<4;k++){
     let a=PI*.5*k,f=sin(a),g=cos(a)
     tube(brass,[[.029*f,.029*g,.414,.008],[.047*f,.047*g,.617,.014],[.034*f,.034*g,.759,.017],[.072*f,.072*g,.831,.002]],5)
   }
   for(let j of [-1,1]){
     tube(brass,[[0,0,.706,.027],[j*.085,0,.851,.042],[j*.158,0,.94,.034],[j*.166,0,1.067,.017],[j*.079,0,1.211,.002]],8)
     tube(moon,[[j*.11,0,.85,.014],[j*.179,0,.937,.016],[j*.18,0,1.077,.008],[j*.079,0,1.211,.001]],5)
     line(moon,[j*.143,0,.938],[j*.236,0,1.131],.021,.001)
     tube(jade,[[j*.026,0,.787,.006],[j*.103,0,.9,.008],[j*.132,0,1.018,.003]],5)
   }
   let wheel=[]
   for(let k=0;k<=28;k++)wheel.push([.099*cos(k*TAU/28),0,1.013+.099*sin(k*TAU/28),.007])
   tube(moon,wheel,4)
   tube(jade,[[0,0,.896,.001],[0,0,.996,.042],[0,0,1.178,.001]],5)
   return finish()
 }
 let pole=[2,3,5,8,9,12,13].includes(type),rear=pole?-.671:type===4?-.152:-.326,front=pole?.813:.126
 let guard=type===1?.125:.082
 if(type===6){
   for(let s of [-1,1]){
     tube(bronze,[[0,0,0,.034],[0,s*.32,.139,.036],[0,s*.621,.047,.021],[0,s*.737,-.141,.014],[0,s*.879,-.108,.007]],6)
     line(ivory,[0,s*.739,-.14],[0,0,-.389],.004,.004,4)
   }
   line(iron,[0,0,-.391],[0,0,.559],.009,.009,5)
   line(silver,[0,0,.52],[0,0,.619],.029,.001,4)
   return finish()
 }
 line(pole?hide:black,[0,0,rear],[0,0,front],.027,.027,9)
 for(let j=0;j<10;j++)line(j===0||j===9?brass:j%2?red:dark,[0,0,rear+j*.047],[0,0,rear+j*.047+.026],.029,.029,8)
 line(brass,[0,0,rear-.028],[0,0,rear+.03],.037,.035,8)
 if(pole){
   line(iron,[0,0,.681],[0,0,.92],.041,.032)
   line(brass,[0,0,.761],[0,0,.79],.043,.04)
   tube(red,[[.024,0,.779,.034],[.061,.042,.574,.036],[.091,0,.487,.024],[.119,.073,.384,.002]],6)
 }else{
   line(brass,[0,0,.101],[0,0,.134],guard,guard,12)
   line(dark,[0,0,.112],[0,0,.124],guard+.005,guard+.004,12)
   if(type===11)for(let s of [-1,1])line(brass,[0,0,.119],[0,s*.196,.064],.03,.012)
 }
 if(type===3||type===12){
   ring(brass,0,0,1.13,.176,.024,16)
   for(let i=0;i<6;i++)ring(i%2?bronze:brass,sin(i*1.047)*.174,cos(i*1.047)*.174,1.128,.057,.011,10)
   oval(glow,0,0,1.128,.091,.091,.128,9,5)
   if(type===12)for(let j=0;j<8;j++)line(glow,[sin(j)*.136,cos(j)*.136,1.121],[sin(j)*.121,cos(j)*.14,1.532+sin(j)*.123],.079,.001)
 }else if(type===5||type===9){
   line(iron,[0,0,.856],[0,0,1.213],.032,.017)
   for(let s of type===5?[1]:[-1,1]){
     let w=type===5?.54:.338
     tube(iron,[[0,0,1.081,.051,.103],[0,s*w*.47,1.057,.031,.126],[0,s*w*.89,.944,.018,type===5?.076:.196],[0,s*w,.731,.001]],6)
     tube(silver,[[0,0,.979,.012],[0,s*w*.47,.935,.019],[0,s*w*.89,type===5?.871:.759,.019],[0,s*w,.717,.001]],5)
   }
 }else if(type===8){
   line(iron,[0,-.242,1.014],[0,.247,1.014],.178,.178,8)
   for(let s of [-1,1]){
     line(brass,[0,s*.182,1.014],[0,s*.217,1.014],.198,.198,8)
     line(iron,[0,s*.249,1.014],[0,s*.299,1.014],.184,.223,8)
   }
 }else{
   let L=type===1?1.448:type===2?1.615:type===4?.729:type===13?1.532:1.172
   let w=type===1?.126:type===2?.06:type===13?.051:.036
   let c=type===0||type===2||type===4?.113:0
   let heavy=type===1
   tube(heavy?iron:silver,[[0,0,front,.015,w],[0,0,front+.126,.018,w],[0,c*.27,(front+L)*.5,.016,w],[0,c*.79,L-.119,.013,w*(heavy?1.28:.81)],[0,c+(heavy?.161:0),L,.001,.001]],4)
   tube(heavy?dark:iron,[[0,w*.38,front,.018,w*.68],[0,c*.27+w*.38,(front+L)*.5,.017,w*.68],[0,c*.79+w*.38,L-.119,.013,w*.54],[0,c+(heavy?.161:0),L,.002,.002]],4)
   if(heavy)for(let i=0;i<6;i++)line(brass,[-.021,.059,.241+i*.157],[.02,.059,.241+i*.157],.019,.019,6)
   line(brass,[0,0,front],[0,0,front+.069],.028,.024,9)
 }
 return finish()
}
// Face, crown, dorsal ornament, armament, dye, mantle length, build.
// Groups of three are the two guardians and optional hunt in each court.
const fig=[
 [1,11,0,1,0,.99,.98],[13,2,1,10,1,1.26,1.23],[0,1,15,8,0,.69,1.2],
 [9,10,0,4,2,.85,.9],[0,1,3,1,3,.88,1.25],[5,10,8,5,4,1.32,.89],
 [8,6,13,3,1,.57,1.19],[9,9,1,7,2,1.18,1.05],[1,4,0,12,3,.94,.91],
 [2,1,10,7,5,0,1.41],[1,6,0,5,5,.49,1.12],[1,10,8,13,4,.91,.86],
 [6,11,2,8,1,.55,1.35],[13,9,5,10,6,1.28,1.37],[11,5,13,10,6,0,1.41],
 [0,3,0,4,0,.49,.93],[1,4,4,11,7,1.07,1.04],[4,1,10,7,3,0,1.21],
 [5,10,5,4,7,1.33,.81],[8,9,5,9,7,1.04,1.21],[11,11,12,10,5,.52,1.58],
 [0,6,3,8,3,.54,1.2],[9,5,6,4,2,1.19,.83],[5,6,4,5,2,.67,.92],
 [3,11,6,7,3,.76,1.03],[0,8,12,2,8,1.26,1.09],[13,6,13,8,6,.87,1.21],
 [0,0,7,13,8,.71,1.08],[9,9,7,0,9,1.27,.89],[5,8,14,4,8,1.15,.84],
 [8,6,8,7,5,.49,.91],[2,7,2,2,5,1.31,1.12],[5,6,5,0,4,.9,.9],
 [0,8,0,2,0,.96,1.12],[9,10,9,7,0,1.28,.84],[5,10,12,3,9,.85,.96],
 [5,2,14,5,2,1.37,.85],[7,11,10,10,2,0,1.26],[1,6,15,5,3,.44,1.14],
 [1,4,0,3,9,1.11,.9],[2,7,12,7,4,.65,1.29],[5,11,13,12,4,1.16,.95],
 [10,1,0,9,0,.4,1.27],[10,9,1,7,3,.8,1.56],[13,4,13,8,0,.87,1.28],
 [13,4,2,11,9,1.24,.95],[0,7,14,1,1,1.26,1.19],[0,6,12,0,8,.81,1],
 [6,11,1,5,7,1.15,1.16],[7,3,8,7,0,0,1.18],[0,1,6,2,1,.86,1.13],
 [1,7,4,3,6,1.35,.87],[10,7,11,1,0,1.39,1.35],[13,2,11,11,1,.82,.87]
]
// Fit plates to the character's bind pose. One skinned draw call for all four
// slots, rebuilt only when a piece changes, on the owner's and partner's rig.
function armourGeometry(ids,mage){
 const {bind,loft,oval,band,tube,line,ring,sheet,finish}=sculpt(512)
 for(const id of ids){
  const g=gear[id];if(!g)continue
  const plate=surface(g.steel,.6,.31),edging=surface(g.trim,.63,.32,.22)
  const glint=surface(g.trim,.45,.22,g.rare?1.65:.54),lining=tint(plate,.52)
  const p=g.pattern,spines=g.rare?3:1
  if(g.slot===0){
   bind(2)
   // Fluted crown, cheek plates, coif and the swept profile of the donor.
   loft(plate,0,1.70,-.026,[[.003,.201,.225],[.06,.213,.23],[.19,.17,.209],[.28,.082,.15,0,-.065],[.318,.015,.037,0,-.136]],16,.052)
   band(edging,0,1.753,-.025,.218,.021,.234,16)
   for(let s of [-1,1]){
    for(let j=0;j<3;j++){
     const y=1.75-j*.056
     loft(j%2?plate:lining,s*.163,y,-.043,[[-.069,.056,.186,s*.014,-.022],[0,.048,.18]],8)
     line(edging,[s*.18,y-.049,.106],[s*.197,y-.064,-.214],.008)
    }
    for(let k=0;k<spines;k++){
     const h=.04+p*.054+k*.047
     tube(k?plate:edging,[[s*.11,1.79,.144-k*.105,.044],[s*(.224+.027*p),1.87+h*.25,.106-k*.12,.029],[s*(.31+.032*k),1.916+h,.018-k*.16,.002]])
    }
   }
   line(glint,[0,1.728,-.267],[0,1.974,-.26],.017,.003)
   oval(glint,0,1.817,.189,.028,.055,.02)
  }else if(g.slot===1){
   bind(1)
   for(let j=0;j<5;j++){
    const h=1.09+j*.076,w=.233+j*.016,d=.186+j*.013
    loft(j%2?plate:lining,0,h,0,[[-.02,w,d],[.052,w+.004,d+.008],[.081,w-.016,d-.008]],14,.045)
    band(edging,0,h-.009,0,w+.005,.012,d+.003,14)
   }
   for(const s of [-1,1]){
    bind(s<0?6:9)
    for(let j=0;j<3;j++){
     const x=s*(.271+.028*j),y=1.484-.068*j,w=.169+.012*p-j*.009
     loft(plate,x,y,0,[[-.044,w,.202],[.024,w-.016,.174],[.078,w*.65,.126],[.104,.031,.057]],12,.047)
     band(edging,x,y-.042,0,w+.003,.016,.207,12)
     oval(glint,x+s*w*.72,y,-.124,.024,.024,.022)
    }
    bind(4)
    tube(edging,[[s*.348,1.487,-.18,.024],[s*.182,1.386,-.316,.019],[0,1.277,-.38,.009]])
    for(let j=0;j<spines;j++){
     const x=s*(.074+.068*j),len=.48+p*.113-j*.076
     sheet(j%2?lining:plate,[[x,1.38,-.334],[x*1.15,1.16,-.399],[x*1.4,1.38-len,-.48]],[[x+s*.059,1.38,-.32],[x*1.15+s*.07,1.16,-.395],[x*1.4+s*.029,1.32-len,-.489]],5,.007)
     line(edging,[x,1.17,-.414],[x*1.4,1.38-len,-.492],.009,.003)
    }
   }
   ring(edging,0,1.276,-.403,.117,.014)
   ring(glint,0,1.276,-.405,.072,.012,4)
   oval(glint,0,1.276,-.403,.031,.051,.016)
  }else for(let s of [-1,1]){
   const arm=g.slot===2,x=s*(arm?shoulderX:.121),y=arm?.844:.133,w=arm?.095:.111
   bind((arm?7:13)+(s>0?3:0))
   loft(plate,x,y,.007,[[0,w*.84,w],[.084,w,w+.012],[.225,w*1.16,w*1.14],[.303,w,w]],10,.078)
   for(let j=0;j<4;j++)band(j%2?edging:lining,x,y+.03+j*.076,.007,w*(.99+j*.073),.022,w*1.18,10)
   oval(plate,x,y+.264,.102,.104,.107,.064)
   line(glint,[x,y+.16,.13],[x,y+.35,.141],.018,.003)
   for(let k=0;k<spines;k++)line(edging,[x+s*w,y+.256-.044*k,.042],[x+s*(w+.064+.017*p-.014*k),y+.305-.04*k,-.036],.025,.001)
   if(!arm){
    bind(s<0?14:17)
    loft(plate,x,.079,.115,[[-.025,.096,.135],[.026,.091,.124],[.066,.081,.064,0,-.027]],9)
    band(edging,x,.061,.119,.097,.013,.141)
   }
  }
 }
 return finish()
}
function towerShield(){
 const {loft,line,oval,ring,finish}=sculpt(836)
 loft(bronze,0,0,0,[[-.85,.21,.074],[-.58,.48,.106],[.43,.55,.126],[.68,.48,.11],[.81,.076,.063]],12)
 loft(iron,0,0,.023,[[-.79,.187,.079],[-.56,.443,.111],[.427,.52,.124],[.65,.435,.112],[.77,.08,.065]],12)
 for(const s of [-1,1]){
  line(brass,[0,-.787,.119],[s*.43,.474,.119],.021)
  line(brass,[s*.43,.474,.119],[0,.72,.099],.021)
  for(let k=0;k<6;k++)oval(brass,s*(.367+.01*k),-.45+.175*k,.103,.031,.031,.036)
 }
 ring(brass,0,.085,.163,.248,.027)
 oval(bronze,0,.085,.152,.203,.203,.119)
 oval(glow,0,.085,.258,.044,.091,.026)
 return finish()
}
const minions=[
 [0,6,0,11,3,.76,1],[10,1,0,9,0,0,1.28],[1,11,0,13,6,.59,.94],[1,4,0,3,4,.96,.87],
 [9,10,0,4,7,.64,.84],[1,6,0,5,5,.86,.99],[0,11,0,6,9,.67,.95],[4,1,0,8,1,0,1.31],
 [4,8,6,7,8,.24,.81],[0,1,0,11,1,.62,1.23],[9,5,4,3,9,1.15,.98]
]
function costume(kind,variant,mage){
 if(mage)return {mage,face:14,crown:14,fan:0,weapon:14,trail:1.296,build:.91,scale:1,
  body:surface(0x192432),armor:surface(0x263443,.52,.39),cloth:surface(variant?0x394777:0x21505d,.06,.78),
  edge:variant?moon:surface(0xdeb879,.59,.39,.18),bone:ivory,eyes:jade}
 const ally=kind==='player',mob=kind==='mob',lesser=kind==='side',zone=lesser?variant:variant>>1
 const [face,crown,fan,weapon,palette,trail,build]=ally?[0,0,0,0,variant?8:0,.933,1]:mob?minions[variant]:fig[zone*3+(lesser?2:variant%2)]
 let [c,a,e,b]=[
 [0x941b1c,0x373b43,0xc5914a,0x863531],[0xae651f,0x66482f,0xf4c26a,0x7f5d44],
 [0xaca396,0x655c54,0xf5e1bc,0xead0c1],[0x352429,0x4d4c4b,0xa88b5f,0x705453],
 [0x2f676b,0x364952,0xd6cb91,0x456e6d],[0x58603c,0x42473d,0xdfb768,0x58714f],
 [0x854432,0x805946,0xe0ad7f,0xa07357],[0x932648,0x533037,0xf89880,0x9c5c64],
 [0x3c8198,0x545d69,0xb7dfef,0x6e6163],[0x433f63,0x353449,0xf6de9e,0x736382]
 ][palette]
 const serpent=face===7||face===2&&zone===13,beast=(face===4||face===2)&&weapon===7&&!serpent
 return {face,crown,fan,weapon,trail,build,beast,serpent,arms:face===1||face===7?2:face===10?1:0,
   scale:ally?1:mob?.94+build*.12:lesser?1.48:variant%2?1.92:1.69,
   body:ally?hide:surface(b,.13,.46),armor:surface(a,.53,.41),cloth:surface(c,.05,.75),edge:surface(e,.56,.31,.105),
   bone:palette===2?tooth:ivory,eyes:palette===4||palette===8?surface(0x73e9ff,.16,.27,3):glow}
}
const clip=x=>max(0,min(1,x))
function ease(x){x=clip(x);return x*x*(3-2*x)}
const cached=(key,build)=>{if(!prototypes.has(key))prototypes.set(key,build());return prototypes.get(key)}
export function actor(kind,variant=0,role=0){
 const isPlayer=kind==='player',mage=isPlayer&&role===1
 const root=new T.Group(),model=new T.Group(),style=costume(kind,variant,mage)
 root.add(model)
 const rig=[],s=style.scale,shape=style.build
 function joint(parent,x,y,z){
   let b=new T.Bone()
   b.position.set(x,y,z);rig.push(b);(parent<0?model:rig[parent]).add(b)
 }
 joint(-1,0,hipY,0);joint(0,0,.045,0);joint(1,0,neckY-hipY-.045,0)
 joint(2,0,.218,-.08);joint(1,0,.531,-.128);joint(0,0,.089,.164)
 for(let j=0;j<2;j++){
   joint(1,(j*2-1)*shoulderX,shoulderY-hipY-.045,0)
   joint(6+3*j,0,-.326,0)
   joint(7+3*j,0,-.307,0)
 }
 for(let j=0;j<2;j++){
   joint(0,(j*2-1)*.121,0,0)
   joint(12+3*j,0,-.481,0)
   joint(13+3*j,0,-.352,0)
 }
 joint(1,0,0,0)
 for(let j=0;j<3;j++)joint(1,0,.479,-.288)
 if(style.serpent||style.beast){
   const h=style.serpent?.338:.843
   for(let k=0;k<7;k++)joint(k?21+k:0,0,k?-h/8:h-hipY,k?-.264:0)
 }
 const mat=metal(),mesh=new T.SkinnedMesh(cached((mage?'mage':kind)+variant,()=>buildBody(kind,variant,style)),mat)
 mesh.castShadow=mesh.receiveShadow=true;mesh.boundingSphere=mesh.geometry.boundingSphere.clone()
 model.add(mesh);model.updateMatrixWorld(true)
 const skeleton=new T.Skeleton(rig)
 mesh.bind(skeleton)
 model.scale.set(s*shape,s,s*sqrt(shape))
 const [pelvis,chest,neck,hair,cape,apron]=rig
 const flying=kind==='mob'&&variant===CROW
 const shield=kind==='mob'&&variant===GUARD?new T.Mesh(cached('towerShield',towerShield),mat):null
 if(shield){chest.add(shield);shield.castShadow=true}
 if(kind==='mob'&&variant===BELL){
  const bell=new T.Mesh(cached('bell',()=>{
   const {loft,band,oval,finish}=sculpt(99)
   loft(bronze,0,0,0,[[-.287,.304],[-.213,.244],[.109,.192],[.205,.149],[.257,.068]],12)
   for(const y of [-.261,-.19,.148])band(brass,0,y,0,y>0?.184:y<-.25?.296:.244,.024)
   oval(glow,0,-.284,0,.057,.083,.052)
   return finish()
  }),mat)
  rig[11].add(bell);bell.position.y=-.31
 }
 let plates=null,loadout=''
 function refit(ids){
  const signature=ids.join(',')
  if(signature===loadout)return
  loadout=signature
  if(plates){model.remove(plates);plates.geometry.dispose();plates=null}
  if(ids.every(n=>n<0))return
  plates=new T.SkinnedMesh(armourGeometry(ids,mage),mat)
  plates.bind(skeleton,mesh.bindMatrix);plates.castShadow=plates.receiveShadow=true
  plates.boundingSphere=plates.geometry.boundingSphere.clone()
  model.add(plates)
 }
 let equipment=-1,bladeMesh,second
 function armament(w){
   if(equipment===w)return
   equipment=w
   if(w===7||w===10)return
   const geometry=cached('blade'+w,()=>blade(w))
   if(bladeMesh)bladeMesh.geometry=geometry
   else{
     bladeMesh=new T.Mesh(geometry,mat)
     bladeMesh.castShadow=true
     rig[18].add(bladeMesh)
   }
   if(w===4){
     second=new T.Mesh(geometry,mat)
     second.castShadow=true
     rig[11].add(second)
     second.position.y=-.042
     second.rotation.x=-.25
   }
 }
 const v=V(),e=V(),a=V(),b=V(),q=new T.Quaternion()
 function hand(k,tx,ty,tz){
   let i=6+3*k,side=k*2-1
   v.set(tx-side*shoulderX,ty-shoulderY,tz)
   let d=min(.663,v.length())
   v.normalize()
   // Two-bone reach, elbow pole on the outside and behind the forearm.
   let h=(.326*.326-.347*.347+d*d)/(2*max(.048,d))
   e.set(.57*side,-.71,-.63)
   e.addScaledVector(v,-e.dot(v)).normalize().multiplyScalar(sqrt(max(0,.326*.326-h*h))).addScaledVector(v,h)
   a.copy(e).normalize()
   b.copy(v).multiplyScalar(d).sub(e).normalize()
   rig[i].quaternion.setFromUnitVectors(down,a)
   q.copy(rig[i].quaternion).invert()
   rig[i+1].quaternion.setFromUnitVectors(down,b).premultiply(q)
   if(k===0)rig[18].position.copy(rig[6].position).addScaledVector(v,d)
 }
 let flask=null,wasBlue=false
 function raiseFlask(u,blue){
   if(!flask||wasBlue!==blue){
     const g=cached(blue?'manaFlask':'flask',()=>{
       const {loft,band,finish}=sculpt(3)
       loft(blue?surface(0x134da9,.16,.2,.6):blood,0,0,0,[[-.1,.044],[-.07,.067],[-.013,.069],[.034,.034],[.061,.026],[.081,.024]],8)
       band(brass,0,.062,0,.032,.021,.032,8)
       band(blue?surface(0x58cbff,.04,.38,3.3):glow,0,-.029,0,.072,.019,.072,8)
       return finish()
     })
     if(flask)flask.geometry=g
     else{flask=new T.Mesh(g,mat);rig[11].add(flask)}
     wasBlue=blue
   }
   flask.visible=true;flask.position.set(0,-.074,.041)
   flask.scale.setScalar(min(1,u*4));flask.rotation.z=.37*u
 }
 let stride=.2+variant*.15,last=0,prevX,prevZ,forward=1,strafe=0,wasPinned=false
 function update({t=0,action='idle',u=0,speed=0,weapon=0,flash=0,phase=1,x:px,z:pz,yaw:facing=0,rescue=0,drinkBlue=false,armor=null,lift:altitude=0,guard=false}={}){
   if(isPlayer&&armor)refit(armor)
   let w=isPlayer&&!mage?weapon:style.weapon
   armament(w)
   let dt=clip(t-last);last=t
   let moving=min(1,abs(speed)/2.1),run=action==='run'?1:clip((abs(speed)-3.6)/2.9)
   if(isPlayer&&moving){
     const dx=px-prevX,dz=pz-prevZ,d=Math.hypot(dx,dz)
     if(d>.001&&d<3){
       const q=1-Math.exp(-dt*24)
       forward=lerp(forward,(dz*cos(facing)+dx*sin(facing))/d,q)
       strafe=lerp(strafe,(dx*cos(facing)-dz*sin(facing))/d,q)
     }
   }else{forward=1;strafe=0}
   prevX=px;prevZ=pz
   stride+=dt*min(15.6,4.25+1.63*abs(speed)/s)*moving
   let step=sin(stride)*moving,lift=cos(stride),breath=sin(t*2.6+variant),fury=phase===2?1:0
   let dead=action==='dead'?ease(u):0,rolling=action==='roll',roll=rolling?sin(PI*u):0
   let flinch=action==='hurt'?sin(PI*u):0,drink=action==='heal'?sin(PI*u):0
   // 1.05 s execution. Plant the front foot, drive through at .44, hold,
   // then tear the blade free at .72. The victim keeps this pose into death.
   const stabbing=action==='backstab',pinned=action==='pinned'
   if(!dead&&action!=='dead')wasPinned=pinned
   const stab=stabbing?ease(u/.245)*(1-ease((u-.795)/.205)):0
   const drive=stabbing?ease((u-.391)/.112)*(1-ease((u-.653)/.117)):0
   const wrench=stabbing?ease((u-.553)/.106)*(1-ease((u-.731)/.133)):0
   const recoil=stabbing?ease((u-.701)/.108)*(1-ease((u-.809)/.191)):0
   const pin=pinned?ease(u/.268)*(1-ease((u-.792)/.208)):wasPinned?1-ease(u/.32):0
   const jolt=pin*(pinned?ease((u-.428)/.049)*(1-ease((u-.492)/.156)):1-ease(u/.198))
   const fold=pin*(pinned?ease((u-.435)/.164):ease(u/.16))
   const parrying=action==='parry'
   const flick=parrying?ease(u/.186)*(1-ease((u-.689)/.311)):0,sweep=parrying?ease((u-.101)/.583):0
   let slash=action==='attack'||action==='spin',thrust=action==='thrust',slam=action==='slam',cast=action==='cast',spin=action==='spin'
   const prayer=mage&&cast&&!rescue
   const kneel=isPlayer&&cast&&!prayer?ease(u/.225)*(1-ease((u-.79)/.21)):0
   if(isPlayer&&!prayer)cast=false
   let release=prayer?ease((u-.355)/.212):ease((u-.377)/.337)
   let attack=slash||thrust||slam||cast,wind=attack?ease(u/.295)*(1-ease((u-.731)/.269)):0
   let strike=wind*release,charge=wind-strike,lunging=wind*sin(release*PI),liftArm=(cast||slam)?charge:0
   let kick=(.44+.22*run)*step*forward,cut=slash?wind*(release*2-1):0
   let bob=abs(lift)*(.029+.032*run)*moving
   pelvis.position.set(.032*step,hipY-.018+bob-.039*moving-.316*kneel-.072*roll-.727*dead-.063*wind-.068*flinch-.082*stab-.109*fold-.044*flick,.076*drive-.085*recoil+.047*jolt)
   pelvis.rotation.set((rolling?TAU*ease(u):0)+dead*1.527,spin?TAU*ease((u-.132)/.41):.16*step+.246*cut,.057*step)
   chest.rotation.set(.079+run*.209+.017*breath+.38*flinch-.131*charge+.155*strike+.831*roll-.111*drink+.424*kneel+.153*drive-.119*recoil+.174*pin-.236*jolt+.405*fold,
     -.214*step+.473*cut-.348*(thrust?charge:0)+.421*(thrust?strike:0)+flick*(.426-.916*sweep)-.41*stab+.579*drive-.246*recoil+.113*pin,
     -.076*step-.102*wind-.197*flinch-.126*roll+.116*stab-.164*wrench+.171*jolt-.13*fold)
   neck.rotation.set(-.08-.13*run-.023*breath+.223*flinch+.516*roll-.414*drink+.218*kneel+.124*stab-.381*jolt+.186*fold,-chest.rotation.y*.8+.033*sin(t*1.38),.055*step)
   if(shield){
    const brace=guard?1:0
    shield.position.set(.64-.53*brace,.22+.04*brace,.12+.46*brace)
    shield.rotation.set(.2*(1-brace),1.17*(1-brace),-.15*(1-brace))
   }
   if(style.serpent||style.beast){
     const lunge=style.serpent?.218:.549,flex=sin(2.1*t+variant)
     pelvis.position.y=hipY-(style.serpent?.035:.191)-.033*step-.51*dead
     chest.rotation.x+=lunge+.076*flex-.378*charge+.137*lunging
     neck.rotation.x-=lunge+.036*flex
     neck.scale.setScalar(1.29+.071*breath+.073*wind)
     for(let k=0;k<7;k++){
       rig[22+k].rotation.y=.21*sin(t*2.8-k*.75)+.104*wind+.063*step
       rig[22+k].rotation.x=.044*sin(t*3.1-k*.64)+.039*wind
     }
   }else if(style.face===11){
     chest.scale.set(1.41+.073*breath,.86,1.29+.078*breath)
     neck.scale.setScalar(1.28+.046*breath)
     chest.rotation.x+=.176;neck.rotation.x-=.164
     pelvis.position.y-=.146*(1-dead)
   }else if(style.face===10){
     neck.scale.setScalar(1.195+.03*breath)
     chest.scale.set(1.17,1.013,1.12)
     chest.rotation.x+=.111;neck.rotation.x-=.1
   }else if(style.face===5||style.face===9){
     pelvis.position.y+=.029*(1+breath)
     chest.scale.set(.937,1.104,.917)
     neck.rotation.z+=.209*sin(t+variant)
   }
   hair.rotation.set(.135+.115*moving+.271*run+.068*sin(t*5)+.221*roll+.313*drive+.22*jolt,.109*breath,.122*step-.111*cut)
   cape.rotation.set(.094+.245*moving+.278*run+.034*sin(t*4.1)+.338*roll+.274*drive+.18*jolt,.139*sin(t*2.1)+.331*cut,.095*step-.163*cut)
   apron.rotation.set(-.11-.171*abs(step)-.153*run-.491*roll-.185*stab-.145*wind,.137*step,.138*step)
   for(let j=0;j<2;j++){
     let side=j*2-1,i=12+3*j
     let bend=.46+max(0,-lift*side)*moving*(.651+.58*run)+kneel*(j?1.211:1.488)+.316*wind+.843*roll+.308*stab+.488*fold+.172*flick
     if(style.beast||style.face===11)bend+=.81
     let lean=side*kick-bend*.49+side*wind*.355-1.139*roll+dead*.511+side*(.34*stab+.102*flick+.181*pin)+side*.391*kneel
     rig[i].rotation.set(lean,side*.146,side*(.122+.105*wind+.051*roll-.382*strafe*step))
     rig[i+1].rotation.x=bend
     rig[i+2].rotation.x=-(lean+bend)*.69+.118*run
     rig[19+j].rotation.set(.127*breath-.37*wind,-side*(.118*sin(t*1.94)+.18*wind),side*(.055*sin(t*2.67)+.239*wind))
   }
   if(flying){
    const up=clip(altitude/1.25)
    for(let j=0;j<2;j++){
     const side=j*2-1
     rig[19+j].rotation.set(.18*up,side*(.8*(1-up)+.18),side*(up*(.25+.58*sin(t*8.2))-.57*(1-up)))
     rig[12+3*j].rotation.x-=.66*up
     rig[13+3*j].rotation.x+=.81*up
    }
    chest.rotation.x+=.18*up
   }
   rig[21].rotation.z=[2,4,7,11,14].includes(style.fan)?t*(.134+.29*fury):.037*breath
   let pole=[2,3,5,8,9,12,13].includes(w),heavy=w===1||w===8||w===9
   let x=-.38,y=.971+.016*breath+.055*run-.061*step,z=.31-.179*step
   let pitch=pole?-.711:heavy?-.451:.327,yaw=-.981-.394*run,bank=.164
   if(pole||heavy){x=-.257;y=1.073;z=.411-.057*step;yaw=-.51}
   if(mage){
     x=-.406;y=1.133-.082*step+.012*breath;z=.316-.164*step
     pitch=-1.417+.15*moving+.724*run+.024*breath
     yaw=-.39-1.5*run
     bank=.02*breath
   }
   if(w===6){pitch=.07;yaw=-.24;z=.475;y=1.267}
   if(slash){
     x=lerp(x,-.093+.375*(release*2-1),wind);y=lerp(y,1.67-.572*release,wind);z=lerp(z,.437+.179*lunging,wind)
     yaw=lerp(yaw,-1.407+2.762*release,wind);pitch=lerp(pitch,-.454+.728*release,wind);bank+=wind*1.133
   }
   if(thrust){
     x=lerp(x,-.27+.171*release,wind);y=lerp(y,1.249+.116*release,wind);z=lerp(z,.097+.542*release,wind)
     yaw=lerp(yaw,.462-.892*release,wind);pitch=lerp(pitch,-.071,wind)
   }
   if(prayer){
     // Lift the staff, then drive its tip forward at the .55 release frame.
     x=lerp(x,-.48+.283*release,wind);y=lerp(y,1.598-.199*release,wind)
     z=lerp(z,.114+.528*release,wind)
     yaw=lerp(yaw,-.49+.48*release,wind)
     pitch=lerp(pitch,-1.81+1.605*release,wind)
     bank+=.884*charge
   }else if(slam||cast){
     x=lerp(x,cast?-.539:-.092,wind);y=lerp(y,1.174+.821*(1-release),wind)
     z=lerp(z,.233+.344*release,wind)
     yaw=lerp(yaw,cast?-.313:.042,wind);pitch=lerp(pitch,-2.08+2.68*(slam?ease((u-.325)/.324):release),wind)
   }
   if(flick){
     // The cutting edge turns outward during a short cross-body beat.
     x=lerp(x,.028-.529*sweep,flick);y=lerp(y,1.151+.361*sweep,flick);z=lerp(z,.525+.124*sin(PI*sweep),flick)
     pitch=lerp(pitch,-.846+.602*sweep,flick);yaw=lerp(yaw,1.084-1.875*sweep,flick);bank+=1.49*flick
   }
   if(pin){
     x=lerp(x,-.493-.235*jolt,pin);y=lerp(y,1.077+.341*jolt-.132*fold,pin);z=lerp(z,.208-.338*jolt,pin)
     pitch=lerp(pitch,.31-.56*jolt,pin);yaw=lerp(yaw,-1.164-.594*jolt,pin)
   }
   if(stab){
     // Resolve the grip in actor space so the lateral torso twist never
     // redirects the point away from the spine. Choke up on the polearm.
     const back=w===1?.266:w===2?.117:0
     v.set(-.341+.207*drive-.119*recoil,1.072+.106*drive+.043*wrench,-.252-back+.791*drive-.068*recoil)
     v.sub(pelvis.position).applyQuaternion(q.copy(pelvis.quaternion).invert())
     v.sub(chest.position).applyQuaternion(q.copy(chest.quaternion).invert())
     x=lerp(x,v.x,stab);y=lerp(y,v.y+hipY+.045,stab);z=lerp(z,v.z,stab)
     pitch=lerp(pitch,-.198-.202*drive+.155*wrench,stab)
     yaw=lerp(yaw,.692-.643*drive-.638*recoil,stab)
     bank+=stab*.451+wrench*.91
   }
   if(isPlayer)bladeMesh.position.z=w===2?-.321*stab:0
   if(rolling){
     x-=.118*roll;y+=.132*roll;z+=.047*roll
     if(mage){pitch=lerp(pitch,0,roll);yaw=lerp(yaw,-PI/2,roll)}
     else {pitch-=.217*roll;yaw-=1.074*roll}
   }
   if(style.beast){x=lerp(-.29,x,wind);y=lerp(.891+.099*step,y,wind);z=lerp(.277-.243*step,z,wind)}
   if(kneel){x=lerp(x,-.476,kneel);y=lerp(y,1.159,kneel);yaw=lerp(yaw,-1.865,kneel)}
   hand(0,x,y,z)
   rig[18].rotation.set(pitch,yaw,bank,'YXZ')
   let X=.311+.067*run,Y=.941+.173*run+.063*breath+.101*step,Z=.268+.327*step
   if(w===1||w===2||w===8||w===9){
      v.set(0,0,w===2&&stab?.033+.147*stab:-.188).applyQuaternion(rig[18].quaternion).add(rig[18].position)
      X=v.x;Y=v.y+hipY+.045;Z=v.z
   }else if(prayer){
     X=lerp(X,.037+.565*release,wind);Y=lerp(Y,1.468-.226*release,wind);Z=lerp(Z,.416-.274*release,wind)
   }else if(attack){X=lerp(X,cast?.594:.479,wind);Y=lerp(Y,1.269+.48*liftArm,wind);Z=lerp(Z,cast?.252:.117-.171*release,wind)}
   if(stab){
     X=lerp(X,.154,stab);Y=lerp(Y,1.427+.129*drive-.169*recoil,stab);Z=lerp(Z,.631-.391*recoil,stab)
   }
   if(pin){X=lerp(X,.458+.211*jolt,pin);Y=lerp(Y,.877+.544*jolt,pin);Z=lerp(Z,.111-.171*jolt+.241*fold,pin)}
   if(flick&&w===0){X=lerp(X,.392,flick);Y=lerp(Y,1.391,flick);Z=lerp(Z,.209-.431*sweep,flick)}
   if(drink){raiseFlask(drink,drinkBlue);X=lerp(X,.047,drink);Y=lerp(Y,1.686,drink);Z=lerp(Z,.171,drink)}
   else if(flask)flask.visible=false
   if(kneel){X=lerp(X,.114,kneel);Y=lerp(Y,.919,kneel);Z=lerp(Z,.459,kneel)}
   if(style.beast){X=lerp(.29,X,wind);Y=lerp(.891-.099*step,Y,wind);Z=lerp(.277+.243*step,Z,wind)}
   if(guard&&shield){X=.207;Y=1.26;Z=.472}
   hand(1,X,Y,Z)
   mat.emissive.setRGB(flash*.96+fury*(.083+.038*breath),flash*.17,flash*.058)
 }
 update({})
 return {root,role,update,focus:mage?out=>rig[18].localToWorld(out.set(0,0,1.013)):null,dispose(){
   plates?.geometry.dispose();skeleton.dispose();mat.dispose()
   // Guardian geometry is unique per encounter. Drop it when leaving a court.
   if(kind==='boss'||kind==='side'){
     prototypes.delete(kind+variant);mesh.geometry.dispose()
   }
 }}
}
