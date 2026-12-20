import {V,TAU,shell,facet,gem,beam,STEEL,IRON,BRASS,LEATHER,RED,BLACK,CLOTH,GILT,OXIDE,BLOOD,EDGE,BONE,SILK,DAMASK,SLATE,SKIN as JADE,joint} from './forge.js'
const {sin,cos,PI,abs,max}=Math
const line=(o,m,a,b,w=.008,v=w,n=6)=>beam(o,m,V(...a),V(...b),w,v,n)
const ring=(b,m,y,w,d,h,z=0,x=0,n=16)=>shell(b,m,[[y-h*.5,w,d,z,x],[y+h*.5,w,d,z,x]],n)
const pin=(b,x,y,z,r=.01,m=GILT)=>gem(b,m,x,y,z,r,r,r*.7,6)
const folded=(p,a,i)=>{p.z+=.014*sin(a*13+i*.32);p.x+=.011*sin(a*11+i*.4);p.y+=.01*sin(a*4+i*.17)}
const sides=[-1,1]
// Bevelled blade profile, in the plane of the cutting edge.
function blade(b,rows,core,ridge,edge=EDGE){
 for(let i=1;i<rows.length;i++){
   let [y,x,w,d]=rows[i-1],[Y,X,W,D]=rows[i]
   for(let s of sides)for(let f of sides){
     const section=(u,q)=>V(x+w*u*s,y,f*d*q)
     const point=(u,q)=>V(X+W*u*s,Y,f*D*q)
     for(let [l,r,h,t,m] of [[0,.26,1,.82,ridge],[.26,.78,.82,.54,core],[.78,1,.54,.01,edge]]){
       facet(b,m,[section(l,h),section(r,t),point(r,t),point(l,h)],s*f<0)
     }
   }
 }
}
function plate(b,m,x,y,z,w,h,d,chamfer=.2){
 const rows=[[y-h,w*.82,d*.82,z,x],[y-h*(1-chamfer),w,d,z,x],[y+h*(1-chamfer),w,d,z,x],[y+h,w*.82,d*.82,z,x]]
 shell(b,m,rows,8,(p,a,i)=>{p.x=x+(p.x-x)*1.034;p.z=z+(p.z-z)*1.034},PI/8,TAU+PI/8)
}
export function armsOf(h,id){
 const axe=id===2,sabre=id===3,lance=id===4
 const wood=axe?LEATHER:lance?SILK:BLACK,trim=id===5?BRASS:GILT
 const low=axe?-.435:sabre?-.19:lance?-.62:-.34
 const high=axe?1.083:sabre?.209:lance?1.146:1.013
 ring(h,wood,(low+high)/2,.027,.027,high-low)
 for(let j=0;j<16;j++)ring(h,j%2?LEATHER:OXIDE,-.157+.021*j,.031,.031,.019,0,0,9)
 for(let y of [low+.027,-.177,.182,high-.018])ring(h,trim,y,.036,.036,.027)
 gem(h,trim,0,low,0,.041,.051,.041)
 const b=h.edge=joint(h)
 if(axe){
   for(let y of [.61,.69,.788,.821])ring(b,IRON,y,.033,.033,.04)
   for(let s of sides)line(b,STEEL,[0,.57,.029*s],[0,.961,.032*s],.009,.026)
   ring(b,IRON,.974,.069,.064,.23)
   ring(b,EDGE,1.096,.046,.041,.035)
   // A broad swept beard and a small steel poll, with a ground silver edge.
   const arc=[[-.005,1.049,-.02,.91],[.123,1.086,.108,.917],[.221,1.132,.167,.851],[.288,1.18,.156,.736],[.317,1.213,.147,.654]]
   for(let f of sides){
     const a=(i,u)=>{const [x,y,X,Y]=arc[i];return V(x+(X-x)*u,y+(Y-y)*u,[.056,.039,.029,.024,.017][i]*f)}
     for(let i=1;i<arc.length;i++)facet(b,i===4?SLATE:i===3?STEEL:IRON,[a(i-1,1),a(i,1),a(i,0),a(i-1,0)],f<0)
     for(let i=1;i<=12;i++){
       const edge=t=>V(.336+.068*sin(PI*t)-.188*t*t,1.226-.6*t,0)
       facet(b,EDGE,[a(4,i/12),edge(i/12),edge((i-1)/12),a(4,(i-1)/12)],f<0)
     }
     for(let i=0;i<3;i++){
       const x=.083+i*.051,z=f*(.052-i*.008)
       line(b,GILT,[x-.024,1.022,z],[x,.982,z],.005)
       line(b,GILT,[x,.982,z],[x+.024,1.022,z],.005)
     }
   }
   plate(b,STEEL,-.085,.97,0,.078,.066,.047)
   plate(b,EDGE,-.16,.97,0,.016,.072,.054)
   h.tip=V(.352,1.18,0)
 }else if(sabre){
   blade(b,[[.195,0,.045,.014],[.38,-.012,.046,.017],[.51,-.033,.042,.017],[.614,-.031,.051,.018],[.72,.016,.066,.02],[.81,.091,.079,.018],[.912,.15,.082,.019],[1.024,.2,.058,.014],[1.172,.247,.001,.001]],BRASS,GILT)
   for(let s of sides){
     line(b,GILT,[0,.18,0],[s*.122,.191,0],.034,.014)
     line(b,GILT,[s*.12,.191,0],[s*.152,.225,0],.014,.006)
     pin(b,0,.212,s*.03,.027,JADE)
     for(let j=0;j<5;j++)pin(b,-.004*j,.269+.047*j,s*.018,.007,JADE)
   }
   let old=[0,-.186,0]
   for(let i=1;i<=9;i++){
     let p=[.144*sin(PI*i/12),-.186+.372*i/9,.008]
     line(b,GILT,old,p,.012);old=p
   }
   gem(h,JADE,0,-.207,0,.027,.038,.028)
   h.tip=V(.247,1.172,0)
 }else if(lance){
   for(let y of [.43,.472,.82,.92,1.037,1.123])ring(b,GILT,y,.032,.032,.017)
   blade(b,[[1.015,0,.02,.02],[1.128,0,.093,.034],[1.317,0,.067,.028],[1.606,0,.001,.001]],BONE,GILT)
   blade(b,[[low-.16,0,.002,.002],[low,0,.039,.022]],STEEL,BRASS)
   for(let s of sides){
     for(let i=0;i<3;i++){
       const v=1.04-i*.04
       blade(b,[[v-.043,.033*s,.017,.019],[v+.026,.09*s,.038,.025],[v+.088,(.141-i*.015)*s,.026,.011],[v+.17-i*.021,(.169-i*.026)*s,.001,.001]],i===0?GILT:EDGE,BONE,GILT)
     }
     pin(b,0,1.139,s*.039,.024,SILK)
   }
   h.tip=V(0,1.606,0)
 }else{
   for(let i=0;i<9;i++)ring(b,i%2?BRASS:IRON,.33+i*.052,.036,.035,.041,0,0,8)
   plate(b,IRON,0,.942,0,.28,.157,.138)
   plate(b,BLACK,0,.942,0,.102,.187,.146)
   for(let s of sides){
     plate(b,OXIDE,s*.178,.942,0,.047,.161,.142)
     plate(b,STEEL,s*.259,.942,0,.037,.18,.159)
     plate(b,IRON,s*.303,.942,0,.018,.155,.14)
     plate(b,BRASS,s*.12,.942,0,.013,.166,.146)
     gem(b,BRASS,0,.942,.149*s,.086,.098,.019,6)
     gem(b,DAMASK,0,.942,.165*s,.047,.071,.016,4)
     for(let j of sides)for(let i of sides)pin(b,.177*i,.942+j*.09,.136*s,.014)
   }
   plate(b,GILT,0,1.14,0,.053,.027,.053)
   h.tip=V(.322,1.073,0)
 }
}
function fur(b,y,w,d,h,n,seed=0){
 shell(b,IRON,[[y-h*.49,w*.81,d*.82],[y,w*.91,d*.91],[y+h*.39,w*.84,d*.84],[y+h*.76,w*.61,d*.59],[y+h*.84,.031,.027]],n,folded)
 for(let i=0;i<n;i++){
   let a=i*TAU/n,m=[STEEL,STEEL,IRON,SLATE,IRON][i%5],l=h*(.68+.41*sin(i*23.9+seed))
   let x=w*sin(a),z=d*cos(a),X=x*(1.02+.13*sin(i*9)),Z=z*(1.02+.066*sin(i*32))
   line(b,m,[x*.75,y+(.34+.27*sin(25*i))*h,z*.75],[X,y-l,Z],h*.437,.001,5)
   for(let j=0;j<3;j++){
     let c=sin(i*11+j*6.17),q=a+.107*c
     line(b,[SLATE,STEEL,i%4?IRON:BONE][j],[x*.899,y+h*(.45+.18*c),z*.899],
       [w*1.13*sin(q),y-(.37+.61*abs(c))*l,d*1.13*cos(q)],h*.163,.001,4)
   }
 }
}
function helm(b,id){
 // All masks have a recessed dark eye slit.
 shell(b,BLACK,[[-.018,.085,.094],[.082,.128,.148,.008],[.17,.13,.147],[.236,.099,.117]],20)
 if(id===2){
   shell(b,STEEL,[[.163,.157,.176],[.221,.151,.169],[.304,.101,.114],[.344,.011,.009]],20)
   ring(b,IRON,.172,.161,.18,.035)
   ring(b,BRASS,.193,.161,.18,.013)
   for(let j=0;j<12;j++){
     let a=j*PI/6
     pin(b,.161*sin(a),.17,.18*cos(a),.007)
     if(j%3===0)line(b,BRASS,[.158*sin(a),.2,.177*cos(a)],[0,.35,0],.017,.009)
   }
   for(let s of sides){
     line(b,IRON,[s*.123,.163,.095],[s*.101,.01,.104],.053,.026,8)
     line(b,GILT,[s*.109,.135,.143],[s*.02,.105,.16],.009)
     for(let i=0;i<6;i++)line(b,i%2?LEATHER:OXIDE,[s*.016*i,.079,.158-i*.006],[s*.011*i,-.184+.022*i,.185-i*.007],.026,.006,6)
     for(let i=0;i<4;i++)gem(b,LEATHER,.059*s,.049-i*.041,.182,.023,.035,.025)
     ring(b,BRASS,-.067,.024,.026,.032,.182,.059*s,9)
   }
   line(b,IRON,[0,.198,.165],[0,.053,.194],.029,.017)
   line(b,GILT,[0,.193,.19],[0,.066,.211],.007,.005)
 }else if(id===3){
   for(let i=0;i<6;i++){
     const w=.185-.002*(i-1)**2,y=.178+i*.033
     shell(b,i%2?JADE:CLOTH,[[y-.029,w,w*1.02],[y+.007,w+.008,w*1.05],[y+.046,w-.018,w*.96]],22,(p,a)=>{p.y+=sin(a+i*.64)*.028})
   }
   for(let i=0;i<4;i++){
     let y=.089-.038*i
     shell(b,i===3?JADE:SLATE,[[y-.033,.142,.176],[y+.012,.136,.162]],22,(p,a)=>{p.y+=.019*sin(2*a+i);p.z+=.019*cos(a)**5})
   }
   for(let s of sides){
     line(b,GILT,[0,.144,.204],[.171*s,.21,.08],.015,.009)
     line(b,BRASS,[s*.144,.164,.087],[s*.122,.041,.143],.022,.012)
     for(let i=0;i<3;i++)gem(b,GILT,s*.14,.076-.036*i,.123,.014,.025,.012)
   }
   gem(b,GILT,0,.219,.199,.055,.055,.013,14);pin(b,0,.219,.214,.029,JADE)
   shell(b,JADE,[[-.27,.197,.211,-.055],[.124,.182,.167],[.253,.167,.148]],21,folded,1.38,TAU-1.38,false)
 }else if(id===4){
   shell(b,BONE,[[.161,.147,.174],[.215,.142,.162],[.294,.084,.126,-.018],[.358,.008,.029,-.045]],16)
   shell(b,BONE,[[-.036,.102,.124],[.026,.129,.151],[.103,.141,.159]],16,(p,a)=>{p.z+=.058*max(cos(a),0)**9;p.y+=.022*abs(sin(a))})
   for(let s of sides){
     line(b,GILT,[0,.142,.205],[s*.144,.199,.077],.017,.009)
     line(b,BRASS,[0,.1,.214],[s*.137,.132,.082],.009)
     for(let j=0;j<4;j++){
       let x=s*(.13+j*.009)
       line(b,j%2?GILT:BONE,[s*.125,.116,.055-j*.012],[x+s*.084,.403-.054*j,-.098-.042*j],.042,.002,6)
       line(b,IRON,[s*(.034+j*.017),.071,.186-j*.01],[s*(.035+j*.017),.033,.171-j*.009],.004)
     }
     pin(b,.157*s,.147,.032,.027,SILK)
   }
   line(b,GILT,[0,.101,.217],[0,.356,-.036],.016,.009)
   for(let i=0;i<8;i++){
     line(b,SILK,[0,.319,-.052],[(i-4)*.009,.44-.01*i,-.171],.024,.028)
     line(b,SILK,[(i-4)*.009,.44-.01*i,-.171],[(i-4)*.014,.26-.019*i,-.368+i*.007],.028,.003)
   }
 }else{
   shell(b,IRON,[[-.04,.137,.156],[.061,.158,.179],[.123,.151,.173]],10)
   shell(b,IRON,[[.168,.162,.184],[.28,.131,.153],[.317,.092,.11]],10)
   ring(b,BRASS,.293,.133,.151,.022,0,0,10)
   for(let s of sides){
     line(b,BRASS,[0,.143,.2],[s*.131,.228,.143],.016)
     line(b,DAMASK,[s*.019,.139,.163],[s*.105,.16,.103],.008,.004)
     for(let i=0;i<4;i++){
       const x=.016+.025*i
       line(b,BLACK,[x*s,.087,.181-i*.012],[x*s,-.018,.156-i*.012],.011)
     }
     plate(b,BRASS,.144*s,.168,0,.034,.075,.073)
     line(b,IRON,[.154*s,.136,.03],[.214*s,.358,-.064],.064,.011)
   }
   for(let i=0;i<9;i++)line(b,i%2?BLOOD:DAMASK,[0,.284,.083-.024*i],[0,.421-i*.009,.124-i*.047],.033,.024)
   line(b,BRASS,[0,.156,.207],[0,.307,.119],.02,.013)
 }
}

// The cape hangs from the shoulder girdle but follows the hips when crouching.
export function dress(id,r){
 let {hip,body,head,shoulders,arms,legs}=r
 const north=id===2,sand=id===3,royal=id===4,iron=id===5
 const cloth=[,,SLATE,JADE,SILK,BLOOD][id],metal=[,,STEEL,GILT,BONE,IRON][id]
 helm(head,id)
 for(let b of [hip,body,head])b.wrap=null
 const cloak=r.cloak=joint(body,0,.53,-.129)
 const W=north?.362:sand?.237:royal?.414:.284,L=north?.86:sand?.943:royal?1.221:1.045
 const drape=(p,a,j,i)=>{
   p.z+=.031*sin(a*12+.13*j);p.y+=.033*cos(a*9)+.018*sin(a*4)
   if(j===0)p.y+=.023*sin(i*314)
 }
 const rows=[[-L,W,.14,-.208],[-L+.038,W,.141,-.208],[-L*.57,W*.96,.139,-.151],[-.302,W*.713,.128,-.093],[.019,.211,.084,.005]]
 shell(cloak,cloth,rows,29,drape,PI-1.53,PI+1.53,false)
 if(!north)shell(cloak,GILT,rows.slice(0,2).map(([y,w,d,z])=>[y+.051,w,d+.004,z]),29,drape,PI-1.53,PI+1.53,false)
 if(royal||iron){
   for(let s of sides){
     line(cloak,GILT,[0,-.709,-.348],[s*.109,-.539,-.316],.011)
     line(cloak,GILT,[s*.109,-.539,-.316],[0,-.34,-.261],.011)
     if(royal)for(let i=0;i<3;i++)line(cloak,BONE,[0,-.596-i*.051,-.338],[s*(.238-.047*i),-.398-.101*i,-.299],.017,.004)
   }
 }
 // Split surcoat leaves the forward knee clear.
 const fall=(p,a,j)=>{p.z+=.016*sin(a*13);p.y+=.048*abs(sin(a))-.014*cos(a*7)}
 const skirt=[[-.524,.321,.367],[-.294,.293,.322],[-.14,.254,.266],[.044,.234,.198]]
 for(let s of sides){
   const from=s>0?.025:-.745
   shell(hip,cloth,skirt,9,fall,from,from+.72,false)
   if(!north)shell(hip,GILT,[[-.494,.326,.369],[-.476,.328,.368]],9,fall,from,from+.72,false)
 }
 ring(hip,north?LEATHER:cloth,.048,.229,.19,.085)
 for(let y of [.009,.084])ring(hip,north?IRON:GILT,y,.23,.193,.009)
 plate(hip,BRASS,0,.048,.19,.059,.058,.02)
 pin(hip,0,.05,.21,.031,cloth)
 if(north){
   fur(body,.516,.305,.238,.133,32)
   for(let s of sides){
     line(body,LEATHER,[.168*s,.48,.178],[-.151*s,.136,.149],.032)
     pin(body,s*.138,.439,.215,.036,BRASS)
     pin(body,s*.138,.439,.24,.016,EDGE)
   }
   for(let j=0;j<4;j++)gem(body,LEATHER,0,.318-j*.047,.206,.026,.036,.024)
 }else if(sand){
   for(let j=0;j<6;j++){
     let y=.323+j*.045
     shell(body,[BRASS,GILT,JADE,GILT,JADE,GILT][j],[[y,.263-j*.011,.211-j*.004],[y+.053,.266-j*.011,.211-j*.004]],28,(p,a)=>p.y+=.164*(1-abs(cos(a))))
   }
   for(let j=0;j<3;j++)shell(body,j===0?CLOTH:JADE,[[.478+.05*j,.196,.206],[.575+.05*j,.19,.189]],20,folded)
   for(let j=0;j<14;j++){let t=j*TAU/14;line(body,GILT,[.051*sin(t),.377+.051*cos(t),.224],[.083*sin(t),.377+.083*cos(t),.222],.01,.004)}
   gem(body,GILT,0,.377,.218,.061,.061,.02,14);pin(body,0,.377,.239,.035,JADE)
 }else{
   shell(body,metal,[[.166,.227,.176],[.355,.247,.222],[.46,.269,.211],[.542,.224,.18],[.597,.138,.14]],20,(p,a)=>p.z+=.016*cos(10*a))
   for(let i=0;i<3;i++){
     let y=.043+i*.063,w=.215+.009*i
     ring(body,metal,y,w,.179+.008*i,.059)
     ring(body,i===2?GILT:BRASS,y+.026,w+.003,.183+.008*i,.01)
   }
   for(let s of sides){
     for(let j=0;j<3;j++)line(body,iron?OXIDE:GILT,[.009*s,.258+j*.048,.239],[s*(.17+j*.014),.374+j*.057,.171],.018,.008)
     line(body,iron?BRASS:GILT,[s*.044,.394,.239],[s*.186,.543,.131],.014)
   }
   gem(body,BRASS,0,.398,.239,.052,.118,.016,4);pin(body,0,.405,.255,.033,cloth)
   ring(body,cloth,.576,.195,.179,.046)
   if(iron)shell(body,DAMASK,[[.121,.218,.208],[.556,.276,.233]],12,folded,.39,.818,false)
 }
 for(let i=0;i<2;i++){
   let s=2*i-1,b=shoulders[i]
   b.wrap=null
   if(north)fur(b,.065,.191,.196,.153,26,i)
   else if(sand){
     gem(b,JADE,0,0,0,.135,.114,.156,15)
     for(let j=0;j<3;j++)ring(b,j===1?BRASS:GILT,-.096+j*.061,.146-j*.004,.173-j*.004,.043,0,s*.018)
     pin(b,s*.091,.018,.147,.026)
   }else{
     const w=royal?.163:.192
     for(let j=0;j<3;j++){
       let y=-.178+j*.091,v=w+j*.012-.035
       let flare=(p,a)=>{p.x+=.027*s;p.y+=(royal?.046:.067)*sin(a)*s}
       shell(b,metal,[[y,v,.185],[y+.063,v+.008,.197],[y+.121,v-.038,.172],[y+.144,.067,.092]],16,flare)
       shell(b,j===2?GILT:BRASS,[[y,v+.004,.19],[y+.021,v+.006,.195]],16,flare)
     }
     if(iron)for(let j=0;j<3;j++)line(b,STEEL,[.108*s,.101,.092-j*.09],[.212*s,.231-j*.018,.102-j*.105],.037,.003)
     else for(let j=0;j<3;j++)line(b,BONE,[.084*s,.047,.118-j*.044],[s*(.211+j*.01),.232-j*.036,.044-.062*j],.033,.003)
   }
   for(let [u,l] of [arms[i],legs[i]]){
     const leg=l===legs[i][1],w=leg?.095:.082
     if(!north){
       ring(u,cloth,.154,w*1.32,w*1.37,.089)
       ring(u,GILT,.118,w*1.34,w*1.4,.014)
       for(let j=0;j<3;j++){
         let y=.108+j*(leg?.093:.059),v=w*(1.134-j*.097)
         ring(l,metal,y,v,v,(leg?.101:.061),0,0,12)
         ring(l,j===0?GILT:BRASS,y-.026,v+.004,v+.004,.012)
       }
     }else{
       for(let y of [.088,.14,.19])ring(l,y===.14?LEATHER:BRASS,y,w*1.066,w*1.088,.023)
       if(leg)fur(l,.252,.099,.106,.051,11)
     }
   }
 }
}
