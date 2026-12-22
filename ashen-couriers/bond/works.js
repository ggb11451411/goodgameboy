// Set pieces sit in world space. Their ropes, hammers, flames and shadows
// follow the same centres and swing angles as the collision checks.
import {build,sin,cos,PI,tau,mult} from '../engine.js?perf=1'
import {circle,spark} from '../models.js'
import {stations,aboard,gong,lantern,pendulum,light} from './trials.js?v=bond3'
const dark=0x24252e,steel=0x4e535c,bronze=0xb17639,gold=0xffcd74,wax=0xf7e9c9,ice=0x90d6ff,fire=0xf35621,jade=0x82ffcd
const tint=[gold,ice,jade,fire]
const glyph=tint.map(c=>circle(1,.073,c))
const bell=build(m=>{
 m.cyl(0,.56,0,.73,1.26,bronze,16,.46)
 m.cyl(0,-.16,0,1,.35,0x956239,16,.71)
 m.cyl(0,-.32,0,1.03,.08,gold,16)
 m.cyl(0,1.22,0,.55,.13,gold)
 m.orb(0,-.57,0,.24,.32,.24,dark)
 for(let k=0;k<8;k++)m.rod([.71*cos(k*PI/4),0,.71*sin(k*PI/4)],[.48*cos(k*PI/4),1.16,.48*sin(k*PI/4)],.032,gold,4)
})
const skiff=build(m=>{
 for(const sign of [-1,1]){
   m.rod([-3.1,-.19,2.8*sign],[3.1,-.19,2.8*sign],.19,bronze,6)
   m.face([[-3.2,-.16,2.93*sign],[3.2,-.16,2.93*sign],[2.68,-1.44,1.27*sign],[-2.32,-1.44,1.27*sign]],0x4e3029)
   m.rod([sign*2.6,-1.31,0],[sign*3.58,.56,0],.24,gold,6,.12)
   for(let i=-2;i<=2;i++)m.rod([i,-.14,3*sign],[i*.93,-1.4,1.34*sign],.076,steel,5)
 }
 m.cyl(0,-1.5,0,1.2,.32,0x201c23,10,.92)
 m.band(0,.023,0,2.5,.067,bronze)
})
const sweep=build(m=>{
 m.rod([0,0,0],[0,-6.2,0],.12,steel,7)
 for(let k=0;k<8;k++){
   const a=k*PI/4
   m.rod([.6*cos(a),-6.2,.6*sin(a)],[1.23*cos(a),-6.2,1.23*sin(a)],.21,bronze,5,.018)
 }
 m.orb(0,-6.2,0,.92,.92,.92,dark)
 m.band(0,-6.16,0,.95,.17,fire,18)
})
const flame=tint.map(c=>build(m=>{
 for(let k=0;k<5;k++){
  const a=k*1.256,dx=.22*cos(a),dz=.22*sin(a)
  m.rod([dx*.55,0,dz*.55],[dx*1.28,.83+.3*sin(k*13),dz*1.28],.154,mult(c,.74),5,.013)
 }
 m.orb(0,.33,0,.23,.46,.23,c)
}))
const grate=build(m=>{
 for(let i=0;i<10;i++)m.group(0,0,0,PI*i/5,0,0,1,()=>{
   m.face([[0,0,.26],[.57,.07,1.34],[.07,.14,1.71],[-.08,.1,.36]],i%2?bronze:steel)
 })
 m.band(0,.03,0,1.92,.19,ice)
})
const wave=build(m=>{
 for(let j=0;j<11;j++){
  const z=j*.71-3.55,h=.67+1.18*(.5+.5*sin(j*8.45))
  m.rod([-.6,-3,z],[.28,h,z],.8,0xb3351b,5,.03)
  m.rod([0,-.73,z],[.34,h*.72,z],.3,gold,5,.02)
 }
})
function wheel(m,x,y,z,r,c,n=12){
 m.group(x,y,z,0,PI/2,0,r,()=>{
   m.band(0,0,0,1,.14,c,32)
   for(let i=0;i<n;i++){
     const a=tau*i/n
     m.rod([0,0,0],[cos(a),0,sin(a)],.046,c,4)
     m.box(cos(a)*1.01,0,sin(a)*1.01,.16,.13,.16,bronze)
   }
 })
}
// Masonry, cablework and silhouettes are authored separately for each district.
export function landmark(k,variant){
 return build(m=>{
  const pillar=(x,h,w,c=steel)=>{
    m.box(x,h/2-5,0,w,h+10,w,c,.1)
    for(let j=0;j<3;j++)m.box(x,h-j*.27,0,w+.4-j*.11,.17,w+.4-j*.11,j?dark:bronze)
  }
  const mast=(x,h)=>{m.rod([x,-6,0],[x,h,0],.23,dark,6,.094);m.rod([x-2.8,h-1,0],[x+2.8,h-1,0],.106,bronze,5)}
  const arch=(x,h,w)=>{
    for(const sign of [-1,1]){
     pillar(x+sign*w,h,1.2)
     m.rod([x+sign*w,h,0],[x,h+2.85,0],.46,steel,6)
     m.rod([x+sign*w,h-.63,.22],[x,h+2.12,.22],.082,bronze,6)
    }
  }
  switch(k){
   case 0:arch(0,3.8,3.21);wheel(m,0,2.43,0,1.95,bronze,8)
    for(const x of [-4.79,4.79]){pillar(x,5.43,.78);m.cyl(x,7.3,0,.73,3.91,dark,6,0)}
    break
   case 1:for(let j=-2;j<=2;j++){
     const h=2.9+1.86*cos(j*2.64+variant);pillar(j*2.2,h,1.57,dark)
     for(let f=-4;f<h-.8;f++)m.box(j*2.2,f,.81,.52,.51,.06,fire)
     m.cyl(j*2.2,h+.58,0,1,.9,0x6f4731,10,.69)
    }break
   case 2:for(let j=-5;j<=5;j++){
     let x=j*1.03,h=1.7+5*sin(j*1.43+variant)
     m.rod([x,-8,0],[x+.4,h,0],1.13,0x456581,5,.4)
     m.rod([x+.4,h-.91,0],[x-.12,h+1.21,0],.81,0xa0c3cd,5,0)
    }break
   case 3:for(let j=-1;j<=1;j++){
     const x=j*3.83
     m.rod([x,-5,0],[x+1,4,0],1.95,dark,4,.095)
     m.face([[x-1.41,0,.3],[x+1,4,.3],[x+1.69,0,.3],[x,-3,.3]],j?0x5c8187:0xd0b99d)
     m.rod([x,0,.42],[x+1,4,.42],.055,wax)
    }break
   case 4:{
    m.face([[-6.46,.1,0],[6.5,.66,0],[3.96,-2.57,0],[-4.83,-2.57,0]],0x342a2b)
    m.rod([-6.42,0,.05],[6.52,.56,.05],.113,bronze)
    for(let j=0;j<2;j++){
     const x=j?2.37:-2.24,h=j?4.28:6.13
     mast(x,h)
     m.face([[x-2.35,h-1,0],[x+2.12,h-1,0],[x+1.39,1,.47],[x+.21,1.62,.61],[x-.12,.87,.57],[x-1.98,1.21,.25]],j?0x6a3631:0xb6966c)
     for(const u of [-1,1])m.rod([x,h,0],[x+3.31*u,.28,0],.03,steel,4)
    }
    for(let j=0;j<8;j++)m.box(-4.34+1.18*j,-.58,.11,.51,.31,.13,gold)
    break
   }
   case 5:for(const x of [-4,0,4]){
     pillar(x,2,1,dark);m.rod([x,2,0],[x,7,0],.25,steel,6,.04)
     for(let i=0;i<6;i++)m.cyl(x,3+i*.54,0,.54,.23,i%2?ice:steel)
     for(const u of [-1,1])m.rod([x,6,0],[x+u*2,4.6,0],.039,ice)
    }break
   case 6:for(const x of [-3.6,3.6])pillar(x,3.72,1.31)
    wheel(m,-2.56,.46,.96,3.1,bronze);wheel(m,2.61,1.43,.97,2.04,steel,9);break
   case 7:arch(0,4.23,4.78)
    m.group(0,2.32,0,0,PI/2,0,1,()=>{
     m.band(0,0,0,2.76,.12,gold,36);m.band(0,0,0,2.42,.08,ice,32)
     m.orb(0,0,0,1.82,.52,1.82,0x343047)
     for(let j=0;j<18;j++)m.rod([2.82*cos(j*PI/9),0,2.82*sin(j*PI/9)],[3.33*cos(j*PI/9),0,3.33*sin(j*PI/9)],.05,gold)
    });break
   case 8:for(let j=-3;j<=3;j++){
     const h=3+2.76*cos(7.1*j+variant)
     pillar(j*1.82,h,1.66,dark)
     m.cyl(j*1.82,h+1.07,0,1.36,2.15,steel,5,.03)
     for(let i=-2;i<h-1;i+=1.29)for(let u of [-1,1])m.box(j*1.82+u*.31,i,.846,.12,.71,.05,i>1?fire:gold)
    }break
   case 9:for(let j=-3;j<=3;j++){
     const x=j*1.59
     m.rod([x,-7,0],[x*1.47,5.55-Math.abs(j)*.92,0],.85,0x4b292a,5,.27)
     m.rod([x*1.47,5.55-Math.abs(j)*.92,0],[x*1.55,7.55-Math.abs(j)*.94,0],.37,fire,5,.013)
    }break
  }
 })
}
export function effects(scene,g,tr){
 const {t,map,state:s,players:ps}=g,{R,air}=scene
 const halo=(p,k,r=1)=>{R.draw(glyph[k],p.x,p.y+.08,p.z,0,r);air.glow(p.x,p.y+.19,p.z,r,k===1?1:0,.36)}
 if(tr.key==='N'){
   const d=map.blocks[tr.deck]
   R.draw(skiff,d.x,d.y,d.z)
   if(!s.open)for(const a of stations(g,tr)){
     const on=aboard(ps[a.who],a)
     halo(a,on?2:a.who,1.19)
     if(!on)R.draw(flame[a.who],a.x,a.y+.12,a.z,t, .59)
   }
 }
 if(tr.key==='I'&&s.press&&!s.open){
   const x=tr.start+s.elapsed-2.6
   R.draw(wave,x,tr.y,0)
   for(let j=0;j<9;j++)air.glow(x,tr.y+.55+sin(t*4+j),j-4,1.52,0,.61)
 }
 if(tr.key==='Q'){
   R.draw(sweep,tr.x,tr.y+6.79,0,0,1,-pendulum(tr,t).a,0,0)
   const a=pendulum(tr,t);halo({x:tr.x,y:tr.y,z:a.z},3,.95)
   R.draw(glyph[3],tr.x,tr.y+.04,0,0,.62)
 }
 if(tr.key==='G')for(let i=0;i<tr.bells.length;i++){
   const b=map.blocks[tr.bells[i]],live=b===gong(g,tr)&&!s.open
   R.draw(bell,b.x,b.y+2.5,b.z-3.69,0,.84,0,(live?.35:.12)*sin(t*2.5))
   if(live||i<s.hits)halo(b,i<s.hits?2:0,2.37+.09*sin(4*t))
 }
 if(tr.key==='U'){
   const b=map.blocks[tr.base+1];R.draw(grate,b.x,b.y+.1,b.z,t*1.6)
   for(let j=0;j<9;j++){const a=j*tau/9+t,h=(j+t*2.6)%3.75;R.draw(spark[3],b.x+1.42*cos(a),b.y+h,b.z+1.42*sin(a),0,.12)}
 }
 if(tr.key==='E')for(let i=0;i<tr.beacons.length;i++){
   const b=tr.beacons[i],live=b===lantern(g,tr)&&!s.open
   halo(b,i<s.hits?2:b.who,live?1.03:.45)
   if(live)R.draw(flame[b.who],b.x,b.y+.23,b.z,t,1.22+.09*sin(t*5))
 }
 if(tr.key==='Y'&&!s.open){
    const a=light(g,tr)
    R.draw(flame[2],a.x,a.y-.34,a.z,-t,1)
    air.glow(a.x,a.y,a.z,s.press?2:.94,1,.58)
    for(let j=0;j<10;j++){
      const k=Math.min(1,s.sail+.028*j)
      R.draw(spark[3],tr.start+3+tr.length*k,tr.y+.17,tr.flip*1.69*sin(k*PI*tr.waves),0,.074)
    }
 }
}
// Chapter-specific landing geometry. A single rectangular collision outline
// remains readable even when the supports, treads and railing change.
export function landing(block,k,variant){
 if(![1,2,3,4,5,6,7,8,9].includes(k)||block.part!=null&&!block.breakAt)return
 const {w,d}=block,X=w/2,Z=d/2,lights=[]
 const mesh=build(m=>{
  const {box,rod,cyl,band}=m
  const night=k===8||k===9
  const pier=k===4,forge=k===1||k===6,shrine=k===3||k===7
  const metal=night?0x6a5541:0xad874f
  const foundation=forge?0x33282a:pier?0x473633:k===2?0x416476:0x292938
  if(!block.breakAt){
   for(const a of [-1,1])for(const b of [-1,1]){
     const x=a*(X-.45),z=b*(Z-.41)
     if(pier){
       rod([x,-6.3,z],[x,.39,z],.23,0x51332a,9)
       for(let i=0;i<4;i++)cyl(x,.12+i*.066,z,.254,.059,0xb99565)
       rod([x,-3,z],[-x,-.35,z],.15,0x503529,5)
     }else if(k===2){
       rod([x,-.12,z],[x*.93,-7,z*.96],.81,0x6c9db8,5,.013)
     }else{
       cyl(x,-4,z,.52,7.7,foundation,8,.73)
       for(let i=0;i<4;i++)cyl(x,-.56-i*.24,z,.84-i*.04,.14,i===1?metal:steel,8)
     }
   }
  }
  box(0,-.23,0,w-.075,.19,d,foundation,.16)
  if(pier){
   for(let j=0;j<17;j++){
     const z=-Z+d*(j+.5)/17
     box(0,-.073,z,w,.14,d/17-.018,mult(0x886149,.94+.18*sin(j*64)),.032)
     for(const u of [-1,1])cyl(u*(X-.34),.012,z,.044,.032,metal,5)
     for(let r=0;r<3;r++)box(1.44*cos(j+r*1.7),-.001,z+.07*(r-1),2.34+.81*sin(j+r),.009,.013,0x664534)
   }
   rod([-X+.5,.37,-Z+.41],[0,.16,-Z+.45],.041,bronze,6)
   rod([0,.16,-Z+.45],[X-.5,.37,-Z+.41],.041,bronze,6)
   for(let j=0;j<4;j++)band(-X+1.26,.054+.041*j,Z-1,.48,.15,0xbca174,18,.79)
   for(let j=0;j<3;j++)box(-X+.53,.29+j*.54,-Z+.74,.82,.52,.92,mult(bronze,.61),.06)
  }else if(forge){
   const n=Math.ceil(w*1.78)
   box(0,-.137,0,w,.025,d,0xdf5223)
   for(let j=0;j<n;j++){
     const x=-X+w*(j+.5)/n
     box(x,-.063,0,w/n-.055,.12,d,mult(0x534441,1+.19*sin(j*14)),.04)
     for(const z of [-Z+.44,Z-.44])cyl(x,.037,z,.061,.087,bronze,6)
   }
   for(let sign of [-1,1]){
     box(0,.014,sign*(Z-.12),w,.057,.19,metal)
     box(sign*(X-.12),.014,0,.19,.057,d,steel)
     if(!block.breakAt){
       cyl(sign*(X-.5),1.04,-Z+.44,.37,2.24,0x412522,8)
       for(let j=0;j<4;j++)cyl(sign*(X-.5),.3+j*.51,-Z+.44,.4,.12,j%2?fire:bronze,8)
       lights.push([sign*(X-.5),1.94,-Z+.44,1.5])
     }
   }
  }else{
   const color=k===2?0xa1c2cf:k===7?0x5a5971:k===9?0x5d372a:k===5?0x414b50:0x495361
   for(let j=0;j<8;j++)for(let a=0;a<8;a++){
     const x=(j-3.5)*w/8,z=(a-3.5)*d/8
     box(x,-.074,z,w/8-.011,.14,d/8-.011,mult(color,.86+.18*cos(j*a*32+variant)),.028)
   }
   if(shrine){
     for(let r of [1.55,2.63,2.79,2.91])band(0,.022,0,r,.042,metal,48)
     for(let j=0;j<24;j++){
       const a=j*PI/12
       rod([1.57*cos(a),.02,1.57*sin(a)],[2.59*cos(a+.13),.02,2.59*sin(a+.13)],.026,j%3?bronze:wax,4)
     }
   }
   for(let sign of [-1,1]){
     box(0,.06,sign*(Z-.13),w,.12,.21,k===2?ice:metal)
     if(k===2)for(let j=0;j<6;j++){
       const x=sign*(X-.25-j*.3),h=1.3+sin(j*1.36)
       rod([x,.04,-Z+.28],[x+.25*sign,h,-Z+.14],.37,0x9accdf,5,.016)
     }
     if(k===5||night){
       const x=sign*(X-.73)
       cyl(x,1.6,-Z+.46,.126,3.3,dark)
       for(let j=0;j<6;j++)cyl(x,1.51+j*.26,-Z+.46,.32,.092,k===5?ice:bronze)
       m.face([[x,.75,-Z],[x*.51,.42,-Z],[x*.46,2.04,-Z],[x,2.4,-Z]],night?0x752928:0x346892)
     }
   }
  }
 })
 mesh.lights=lights
 return mesh
}
// Distinct guardian silhouettes. Only the mirror and crown keep a knight's mask.
export function guardian(m,k){
 if(k===3||k===9)return false
 const {rod,face,cyl,orb,band,box,group}=m
 const eyes=(c=fire)=>{for(const u of [-1,1])rod([u*.17,.14,1.12],[u*.63,.29,1.04],.086,c,5,.046)}
 if(k===0){
   cyl(0,.05,0,1.66,2.34,0x715136,16,.94)
   cyl(0,-1.37,0,2.16,.6,bronze,16,1.64)
   cyl(0,-1.62,0,2.19,.1,gold,16)
   orb(0,-1.84,0,.39,.58,.39,bronze)
   for(let i=0;i<12;i++)group(0,0,0,tau*i/12,0,0,1,()=>{
     rod([0,-1.1,1.7],[0,1.1,1.01],.057,gold,5)
     rod([0,1.1,.89],[0,1.93+.42*(i%2),1.44],.15,bronze,6,.01)
   })
   orb(0,.18,1.31,.49,.65,.12,dark)
   orb(0,.18,1.45,.13,.44,.08,fire)
 }
 if(k===1){
   for(let j=0;j<7;j++)box(0,-1.64+.54*j,0,3.86-Math.abs(j-3)*.57,.48,2.41,steel,.17)
   for(let u of [-1,1]){
     rod([u*.93,.51,.15],[u*2.37,1.1,.04],.46,bronze,6,.25)
     rod([u*2.37,1.1,.04],[u*2.44,2.43,-.16],.26,fire,6,.018)
     for(let j=0;j<4;j++)box(u*(.21+j*.29),-.48,1.23,.11,.96, .14,fire)
   }
   eyes(gold)
 }
 if(k===2){
   orb(0,.14,0,.95,1.07,1.13,0xb3c6d0,8,6)
   rod([0,0,1],[0,-1.62,1.87],.45,0x786445,5,.04)
   for(let u of [-1,1])for(let j=0;j<8;j++){
     const r=3.73-j*.18,h=2.34-j*.52
     face([[u*.62,.39,.31],[u*(r-.8),h+.23,0],[u*r,h+.66,.12],[u*(r-1.31),h-.48,.45]],mult(0xcfe6ff,.93-.069*j))
   }
   eyes(ice)
 }
 if(k===4){
   orb(0,.54,0,1.38,1.71,1.07,0x37616b)
   for(let j=0;j<7;j++){
     let p=[0,.46,0],w=.38
     for(let i=1;i<6;i++){
       const q=[(j-3)*i*.23+.46*sin(i+j),.18-i*.56+.61*cos(i+j*.54),.8*sin(j+i*.8)]
       rod(p,q,w,0x45757c,6,w*.74);p=q;w*=.74
       orb(...q,w*.57,w*.6,w*.75,bronze,5,3)
     }
   }
   eyes(jade)
 }
 if(k===5){
   orb(0,0,0,1.04,1.04,1.04,0x274258)
   for(let j=0;j<8;j++)group(0,0,0,0,0,j*PI/4,1,()=>{
     rod([0,.84,0],[0,2.72,0],.14,ice,6,0)
     rod([0,1.52,0],[.47,1.98,0],.13,bronze,5)
     cyl(0,1.18,0,.41,.13,bronze,7)
   })
   orb(0,0,1,.39,.39,.28,ice)
 }
 if(k===6){
   wheel(m,0,0,0,2.39,0x84462f,16)
   for(let j=0;j<12;j++)group(0,0,0,0,0,j*PI/6,1,()=>{
     face([[0,1.77,.12],[.85,2.94,0],[-.54,2.19,0]],bronze)
   })
   orb(0,0,.43,1.17,1.17,.62,dark)
   eyes()
 }
 if(k===7){
   for(let j=0;j<24;j++){
     const a=j*.26
     rod([.46*cos(a),.46*sin(a),0],[2.32*cos(a),2.32*sin(a),.18],.065,j%2?bronze:ice,4,.021)
   }
   orb(0,0,.13,1.63,1.63,1.13,0x312745)
   orb(-.38,.2,.36,1.62,1.62,.78,0x837fa3)
   orb(.39,0,1.21,.16,.72,.16,wax)
 }
 if(k===8){
   for(let i=-3;i<=3;i++){
     let h=3.83-.7*Math.abs(i)
     box(i*.53,h/2-1.95,0,.54,h,1.67,steel,.08)
     cyl(i*.53,h-1.57,0,.45,.94,bronze,4,.01)
     for(let j=0;j<3;j++)box(i*.53,-1.42+j*.43,.86,.09,.28,.05,gold)
   }
   eyes()
 }
 return true
}
