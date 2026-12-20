import {joint,V,TAU,shell,facet,gem,beam,finish,STEEL,IRON,BRASS,LEATHER,RED,BLACK,CLOTH,GILT,OXIDE,BLOOD} from './forge.js'
import {EDGE} from './forge.js'
const {sin,cos,PI,abs}=Math
const rod=(b,m,x,y,z,X,Y,Z,r,s=r,n=5)=>beam(b,m,V(x,y,z),V(X,Y,Z),r,s,n)
function band(b,m,y,w,d,t,z=0,x=0,n=16){shell(b,m,[[y-t*.5,w,d,z,x],[y+t*.5,w,d,z,x]],n)}
const clamp=x=>Math.min(1,Math.max(0,x))
const catalog=[
 [[51,12,146,169],[249,11,344,167],[453,40,542,157],[38,205,159,362],[239,204,355,364],[476,194,513,313],[29,401,167,546],[269,390,325,551],[401,390,586,583]],
 [[47,16,153,151],[241,11,352,167],[426,9,567,171],[43,208,154,353],[238,203,356,346],[477,199,520,318],[20,398,176,563],[268,398,330,547],[396,392,584,585]]
]
function skin(b,k,index,lo,hi,flip=false,offset=0,custom=null){
 const sheet=catalog[k?0:1],scale=1024/594
 b.wrap=(a,orientation,p,ring)=>{
   let q=a+offset
   const rear=cos(q)<0
   const [x1,y1,x2,y2]=sheet[index+Number(rear&&(index===0||index===3))]
   let u=sin(q)*(rear?-.5:.5)+.5,v=clamp((p.y-lo)/(hi-lo))
   if(index===3)u=.5+(u-.5)*(.93-.24*Math.max(0,(v-.8)*5))
   if(!k&&index===0&&v>.51)u=.5+(u-.5)*(1-.79*Math.pow((v-.51)/.49,1.78))
   if(index===2&&k)u=.5+(u-.5)*(.84-.24*v)
   if(custom)[u,v]=custom(u,v,q,p,ring)
   return [(k?0:1024)+(x1+u*(x2-x1))*scale,(y1+(flip?v:1-v)*(y2-y1))*scale]
 }
}
function headKnight(b){
 skin(b,true,0,.005,.285,false,0,(u,v)=>[.5+(u-.5)*(.93+(.5-v)*.12),v])
 shell(b,STEEL,[[.007,.137,.151],[.052,.135,.15],[.161,.129,.147],[.249,.12,.14],[.267,.118,.137],[.282,.077,.087],[.29,.006,.009]],28,(p,a,j)=>{
   p.z+=.024*Math.max(0,cos(a))**4
   if(j===0)p.y-=.036*Math.max(0,cos(a))**3
 })
 b.wrap=null
 for(let s of [-1,1]){
   shell(b,BLACK,[[.149,.131,.148],[.17,.131,.148]],10,(p,a)=>{p.z+=.026*Math.max(0,cos(a))**4},s<0?-.923:.12,s<0?-.12:.923,false)
   for(let i=0;i<5;i++){
     let a=.19+i*.216
     for(let j=0;j<3;j++)gem(b,BLACK,s*.136*sin(a),.049+j*.027+.008*(i%2),.15*cos(a)+.026*cos(a)**4,.006,.006,.005,5)
   }
 }
 shell(b,BRASS,[[-.026,.014,.01,.179],[.16,.014,.009,.171],[.268,.014,.009,.16]],8)
 for(let i=0;i<6;i++)gem(b,GILT,0,.003+.049*i,.186-i*.0036,.006,.006,.005,6)
 for(let h of [.016,.256])shell(b,IRON,[[h,h>.1?.121:.139,h>.1?.142:.154],[h+.007,h>.1?.122:.139,h>.1?.143:.154]],24,(p,a)=>{p.z+=.025*Math.max(0,cos(a))**4;if(h<.1)p.y-=.034*Math.max(0,cos(a))**3})
}
function headRonin(b){
 skin(b,false,0,-.013,.278)
 shell(b,STEEL,[[-.021,.094,.116,.02],[.03,.114,.132,.02],[.093,.133,.138,.01],[.155,.141,.149],[.209,.125,.133],[.26,.076,.081],[.28,.014,.016]],20,(p,a,j)=>{
   p.z+=Math.max(0,cos(a))**9*(j===2?.032:j===1?.014:0)
 })
 skin(b,false,0,-.035,.287,false,0,(u,v,q)=>[.5+(u-.5)*(cos(q)>0?1.15:.95),v])
 shell(b,IRON,[[-.06,.208,.19,-.034],[.031,.178,.167,-.02],[.104,.153,.151,-.01],[.141,.149,.158]],22,null,1.022,TAU-1.022,false)
 for(let j=0;j<4;j++){
   let y=.08-j*.048,w=.165+j*.015
   shell(b,IRON,[[y-.022,w,w*.94,-.022],[y-.009,w,w*.94,-.022],[y+.022,w-.016,w*.94-.016,-.022]],24,null,1.054,TAU-1.054,false)
 }
 skin(b,false,0,-.017,.286)
 shell(b,STEEL,[[.141,.168,.175],[.173,.147,.161],[.209,.138,.142],[.26,.102,.094],[.282,.058,.052],[.293,.009,.01]],32,(p,a,j,i)=>{
   if(j===0){p.z+=.052*Math.max(0,cos(a))**3;p.y-=.022*Math.max(0,cos(a))}
   if(!(i%2)){p.x*=1.028;p.z*=1.028}
 })
 b.wrap=null
 band(b,BRASS,.292,.042,.04,.016)
 for(let s of [-1,1]){
   rod(b,BLACK,s*.01,.121,.155,s*.092,.13,.114,.014,.009)
   rod(b,IRON,s*.021,.062,.167,s*.105,.087,.102,.01,.006)
   rod(b,LEATHER,s*.112,.085,.109,s*.151,.15,.061,.008)
   rod(b,IRON,s*.095,.132,.151,s*.144,.239,.06,.018,.003)
 }
 gem(b,IRON,0,.08,.167,.027,.022,.02)
}
function torso(b,k){
 skin(b,k,3,.052,.59)
 shell(b,STEEL,[[.011,.181,.148],[.09,.178,.139],[.195,.188,.148],[.343,.219,.178],[.425,.241,.185],[.509,.244,.148],[.553,.191,.134],[.592,.096,.109]],28,(p,a,j,i)=>{
   const fold=k?.009*sin(a*11+.42*j)+.005*sin(a*17):.002*sin(a*12)
   p.z+=fold;p.x+=fold*.4
   if(j===6)p.y-=.02*abs(cos(a))
 })
 if(k){
   skin(b,true,8,.477,.664)
   shell(b,IRON,[[.496,.202,.179],[.536,.165,.15],[.576,.149,.145],[.655,.11,.112]],22,(p,a,j)=>{if(j<2)p.y-=.044*abs(cos(a));p.z+=.007*sin(a*12)})
   b.wrap=null
   rod(b,LEATHER,.046,.366,.178,.091,.309,.169,.024,.023)
   rod(b,BRASS,.026,.329,.194,.074,.357,.18,.006)
 }else{
   for(let j=0;j<6;j++){
     let y=.1+j*.061
     shell(b,IRON,[[y,.183+j*.011,.149+j*.008],[y+.009,.182+j*.011,.149+j*.008]],20)
   }
   b.wrap=null
   shell(b,BLOOD,[[.51,.158,.153],[.569,.141,.143],[.626,.127,.128]],18,(p,a)=>p.y+=sin(a*3)*.013)
   for(let j=0;j<3;j++)rod(b,RED,-.066,.39+.014*j,-.176,.048,.36+.011*j,-.186,.013)
 }
}
function hips(b,k,cloak=false){
 skin(b,k,6,-.48,.105)
 shell(b,k?STEEL:IRON,[[-.28,.241,.201],[-.153,.241,.181],[-.062,.219,.176],[.042,.202,.161],[.103,.197,.153]],24)
 if(!k){
   for(let j=0;j<8;j++){
     let a=j*PI/4
     skin(b,k,2,-.336,.002,false,-a,(u,v)=>[clamp((u-.5)*2.5+.5),v])
     shell(b,STEEL,[[-.35,.361,.312],[-.201,.304,.254],[-.08,.252,.21],[.005,.208,.17]],7,(p,t)=>{p.y+=.018*cos((t-a)*8)},a-.376,a+.376,false)
   }
 }else if(!cloak){
   for(let side of [0,PI])shell(b,STEEL,[[-.47,.311,.315],[-.255,.264,.276],[-.143,.223,.208],[.021,.206,.172]],16,(p,a,j,i)=>{
     p.z+=.012*sin(11*a+j*.29)+(cos(a)>0&&j<3?.033*sin(a*2+.5):0)
     if(j===0)p.y+=.04*sin(i*378.3)
   },side-.67,side+.67,false)
 }
 b.wrap=null
 band(b,k?LEATHER:RED,.037,.213,.174,.064)
 for(let j=0;j<12;j++)gem(b,BRASS,.214*sin(j*PI/6),.044,.175*cos(j*PI/6),.005,.006,.006,5)
 if(k){
   for(let s of [-1,1]){
     rod(b,BRASS,s*.043,.004,.176,s*.043,.07,.176,.006)
     rod(b,BRASS,-.043,.037+s*.033,.176,.043,.037+s*.033,.176,.006)
     gem(b,LEATHER,.201*s,.004,-.053,.066,.094,.087)
     band(b,OXIDE,.015,.068,.09,.029,-.053,.205*s,9)
   }
 }else{
   gem(b,RED,.027,.03,.174,.056,.041,.034)

 }
}
function limbs(upper,lower,hand,k,leg,s){
 const L=leg?.444:.329,l=leg?.433:.31,w=leg?.092:.075
 skin(upper,k,k?8:5,.01,L,true)
 shell(upper,k?IRON:CLOTH,[[-.013,w,w],[.144,w*1.28,w*1.34],[L*.81,w*1.083,w*.977],[L,w*.87,w*.83]],14)
 upper.wrap=null
 skin(lower,k,leg?7:5,-.024,l,true)
 shell(lower,STEEL,[[-.024,w*.912,w*.85],[.068,w*1.033,w*1.073],[.137,w,w],[l*.84,w*.689,w*.771],[l,w*.681,w*.741]],16)
 lower.wrap=null
 for(let q of [.136,l-.053])band(lower,LEATHER,q,w*(q>.15?.756:1.02),w*(q>.15?.814:1.01),.017)
 skin(lower,k,leg?7:2,-.12,.12,true)
 gem(lower,IRON,0,0,0,w*1.075,w*1.147,w*1.147,12)
 lower.wrap=null
 if(leg){
   skin(lower,k,7,-.06,.085,true)
   shell(lower,STEEL,[[-.071,.07,.051,.062],[.006,.098,.064,.064],[.085,.085,.036,.05]],12,null,-1.98,1.98,false)
   lower.wrap=null
   skin(hand,k,5,-.084,.11)
   shell(hand,k?IRON:LEATHER,[[-.082,.074,.165,.051],[-.041,.073,.166,.051],[.013,.069,.124,.024],[.087,.067,.069]],14)
   hand.wrap=null
   for(let i=0;i<4;i++)gem(hand,k?IRON:LEATHER,0,-.004-.011*i,.071+i*.033,.071,.04,.054)
   band(hand,BLACK,-.077,.077,.167,.023,.052,0,14)
 }else{
   skin(hand,k,5,-.073,.067,true)
   gem(hand,IRON,0,0,0,.064,.082,.065)
   hand.wrap=null
   for(let i=-1;i<=2;i++)gem(hand,k?IRON:LEATHER,.009*s,(i-.5)*.027,.033,.051,.017,.034,7)
   gem(hand,LEATHER,-.039*s,.021,.032,.021,.041,.03)
 }
}
function pauldron(b,k,s){
 skin(b,k,2,-.215,.114,false,-s*.86)
 if(k){
   for(let i=0;i<3;i++){
     let y=-.098-i*.055,r=.128-i*.013
     shell(b,STEEL,[[y,r,.156-i*.013,0,s*.012],[y+.051,r-.006,.151-i*.013,0,s*.011],[y+.07,r-.021,.127-i*.013]],18,(p,a)=>p.y-=.022*s*sin(a))
   }
   shell(b,STEEL,[[-.064,.153,.171],[-.044,.154,.17],[.041,.136,.158],[.101,.096,.103],[.122,.056,.057],[.13,.012,.01]],20,(p,a,j)=>{p.y+=cos(a*2)*.012;p.x+=.013*s})
   b.wrap=null
   for(let j=0;j<10;j++){
     const a=j*PI/5
     gem(b,BRASS,.154*sin(a)+.013*s,-.034+.012*cos(a*2),.172*cos(a),.005,.005,.005,5)
   }
 }else{
   gem(b,IRON,0,.007,0,.119,.087,.147)
   for(let i=0;i<6;i++){
     let y=.048-i*.052,x=s*(.071+i*.016)
     skin(b,k,2,-.228,.106,false,-s*PI/2)
     shell(b,STEEL,[[y,.056,.157,0,x],[y+.037,.051,.153,0,x-.01*s],[y+.061,.037,.134,0,x-.016*s]],14)
   }
   b.wrap=null
   for(let j of [-1,1])rod(b,RED,.128*s,.076,j*.091,.198*s,-.196,j*.091,.005)
 }
}
function sword(b,k){
 const len=k?1.205:.857
 band(b,LEATHER,0,.025,.025,.36)
 for(let i=0;i<13;i++)band(b,k?OXIDE:BLACK,-.151+i*.025,.028,.028,.014,0,0,8)
 band(b,IRON,-.187,.033,.033,.035)
 if(k){
   gem(b,IRON,0,-.225,0,.052,.064,.039)
   band(b,BRASS,-.186,.037,.036,.012)
   for(let s of [-1,1])gem(b,BRASS,0,-.227,s*.038,.025,.024,.008)
   for(let s of [-1,1]){
     rod(b,IRON,0,.177,0,s*.247,.131,0,.032,.016,8)
     gem(b,STEEL,s*.247,.131,0,.025,.033,.022)
   }
   gem(b,STEEL,0,.176,0,.062,.054,.041)
 }else{
   for(let i=0;i<11;i++){
     let h=-.15+i*.027
     for(let s of [-1,1])rod(b,RED,-.022,h,s*.021,.021,h+.023,s*.021,.0065)
   }
   band(b,BRASS,-.169,.03,.029,.012)
   band(b,BRASS,.171,.096,.096,.015)
   band(b,IRON,.179,.084,.084,.01)
   band(b,BLACK,.186,.072,.072,.009)
   for(let j=0;j<9;j++)gem(b,BRASS,.059*sin(j*TAU/9),.192,.059*cos(j*TAU/9),.008,.004,.009,5)
   band(b,BRASS,.208,.032,.026,.052)
 }
 const hilt=b,edge=joint(b)
 b=edge
 const path=t=>V(k?0:-.09*t*t,.195+t*len,0)
 for(let i=0;i<10;i++){
   let t=i/10,T=(i+1)/10,a=path(t),c=path(T),w=k?.046-t*.022:.023-t*.007,W=T===1?.001:k?.046-T*.022:.023-T*.007
   for(let s of [-1,1])for(let z of [-1,1]){
     let p=(v,x,d)=>V(v.x+s*x,v.y,d*z)
     facet(b,k?STEEL:s===1?IRON:EDGE,[p(a,0,.013),p(a,.72*w,.007),p(c,.72*W,.007),p(c,0,.013)],s*z<0)
     facet(b,EDGE,[p(a,.72*w,.007),p(a,w,0),p(c,W,0),p(c,.72*W,.007)],s*z<0)
   }
 }
 if(k)for(let z of [-1,1]){
   for(let i=0;i<3;i++){
     const p=i*.34+.21
     rod(b,IRON,0,p,z*.013,0,p+.341,z*.013,.0068-i*.0015,.0055-i*.0015,6)
   }
   gem(b,BRASS,0,.281,z*.014,.011,.029,.005,6)
 }
 hilt.tip=path(1);hilt.edge=edge
}
function scabbard(b){
 const path=t=>V(-.09*t*t,.873*t,0)
 for(let j=0;j<12;j++)beam(b,j===0||j===11?BRASS:BLACK,path(j/12),path((j+1)/12),.034-j*.00078,.034-j*.00078,10)
 for(let j=0;j<6;j++)band(b,j%2?RED:IRON,.068+.013*j,.036,.035,.012)
}
function proportions(part,x,y,z){
 const data=part.points
 for(let i=0;i<data.length;i+=9){
   data[i]*=x;data[i+1]*=y;data[i+2]*=z
   const a=data[i+3]/x,b=data[i+4]/y,c=data[i+5]/z,n=Math.hypot(a,b,c)||1
   data[i+3]=a/n;data[i+4]=b/n;data[i+5]=c/n
 }
}
import {heroes,idOf} from './roster.js'
import {dress,armsOf} from './regalia.js'
export function model(id){
 id=idOf(id)
 const k=heroes[id].k,base=id===0||id===1,plateArmor=k||id===4
 let root=joint(),hip=joint(root),body=joint(hip),head=joint(body,0,k?.636:.619,.025),blade=joint(root),saya=id===1?joint(root):null
 hips(hip,plateArmor,!base);torso(body,plateArmor)
 if(base){(k?headKnight:headRonin)(head);sword(blade,k)}
 else armsOf(blade,id)
 if(saya)scabbard(saya)
 const arms=[],legs=[],shoulders=[]
 const span=k?.223:.21,shoulderHeight=k?.536:.517
 for(let s of [-1,1]){
   let plate=joint(body,s*span,shoulderHeight,0)
   if(base||id===2)pauldron(plate,k,s);shoulders.push(plate)
   for(let leg of [true,false]){
     let limb=[joint(root),joint(root),joint(root)]
     limbs(...limb,plateArmor,leg,s);(leg?legs:arms).push(limb)
   }
 }
 const rig={id,k,root,hip,body,head,blade,arms,legs,shoulders,span,shoulderHeight,saya}
 if(!base)dress(id,rig)
 // Match the visible joint lengths to the arm and leg solvers.
 proportions(head,k?.836:.814,k?.861:.83,k?.862:.838)
 proportions(body,k?.949:.893,k?1.061:1.032,k?.92:.879)
 proportions(hip,k?.91:.871,1.035,.889)
 for(let plate of shoulders)proportions(plate,k?.866:.791,.876,.884)
 for(let [u,l,h] of arms){
   proportions(u,.965,.338/.329,.96)
   proportions(l,.956,.322/.31,.954)
   proportions(h,.924,.917,.923)
 }
 for(let [u,l,h] of legs){
   proportions(u,.94,.47/.444,.944)
   proportions(l,.907,.464/.433,.916)
   proportions(h,.91,1,.909)
 }
 finish(root)
 return rig
}
