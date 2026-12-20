import {V,Matrix4} from './forge.js'
const {sin,cos,PI,max,min,sqrt,abs}=Math
const clamp=x=>min(1,max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
const mix=(a,b,t)=>a+(b-a)*t
const blend=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t))
function point(o,p){return p.applyQuaternion(o.quaternion).add(o.position)}
function align(obj,a,b,axis){
 const y=b.clone().sub(a).normalize()
 if(abs(y.dot(axis))>.993*axis.length())axis=V(1,0,0)
 const x=y.clone().cross(axis).normalize(),z=x.clone().cross(y)
 obj.position.copy(a)
 obj.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(x,y,z))
}
// Keep both elbows and knees on their own natural bend planes.
function twoLink(parts,base,end,hint,A,B){
 const [upper,lower,hand]=parts,axis=end.clone().sub(base),dist=max(.0001,axis.length())
 axis.divideScalar(dist)
 const along=dist>A+B?dist*A/(A+B):min(A,(dist*dist+A*A-B*B)/(2*dist))
 const elbow=base.clone().addScaledVector(axis,along).addScaledVector(hint.addScaledVector(axis,-hint.dot(axis)).normalize(),sqrt(max(.0001,A*A-along*along)))
 const z=V(0,0,1)
 align(upper,base,elbow,z);align(lower,elbow,end,z)
 hand.position.copy(end)
 upper.scale.y=base.distanceTo(elbow)/A;lower.scale.y=elbow.distanceTo(end)/B
}
function guard(d,k,id){
 const s=1-d
 if(id===2)return s?[s*.371,1.187,.371,s*.68,.631,.334]:[.21,1.301,.406,.49,.663,.567]
 if(id===3)return s?[s*.336,1.19,.43,s*.772,.456,.411]:[-.23,1.18,.511,-.54,.451,.682]
 if(id===4)return [s*.237-.095,1.173+s*.027,.417,s*.435+.072,s?.061:.238,.945]
 if(id===5)return s?[s*.379,1.081,.353,s*.751,.572,.197]:[-.26,1.307,.367,-.54,.811,.256]
 if(d===1)return k?[-.127,1.295,.503,-.21,.584,.837]:[.081,1.121,.552,-.19,.313,.958]
 return k?[s*.318,1.194,.419,s*.568,.766,.367]:[s*.351,1.092,.347,s*.83,.235,.496]
}
function strike(a,k,side,base,id){
 const fin=a.kind==='execute',cancel=a.kind==='feint',top=side===0&&!(fin&&!k)
 const q=cancel?a.progress:a.t/a.wind
 const lift=smooth(q/(k?.567:.49)),impact=smooth((q-.581)/.485)
 const reset=cancel?smooth(a.t/a.duration):smooth((a.t-a.wind-.103)/max(.11,a.duration-a.wind-.103))
 let aim,hit,after
 if(k){
   aim=top?[.071,1.894,.313,.09,.538,-.825]:[side*.479,1.543,.206,side*.75,.31,-.607]
   hit=top?[.035,1.317,.736,0,-.036,1]:[side*.019,1.357,.755,-side*.056,-.078,1]
   after=top?[.004,1.028,.576,0,-.57,.791]:[-side*.47,1.104,.317,-side*.919,-.186,.341]
 }else{
   aim=top?[-.029,1.717,.408,.11,.959,-.307]:[side*.43,1.266,.24,side*.961,.24,-.146]
   hit=[.021,1.228,.771,-.039,.016,1]
   after=top?[.113,.975,.492,.195,-.482,.912]:[-side*.439,1.281,.372,-side*.821,.152,.381]
 }
 if(fin&&k){
   aim=[-.079,1.965,.209,-.148,.58,-.802]
   hit=[.025,1.338,.64,0,-.49,.88]
   after=[.098,.939,.49,.208,-.625,.77]
 }else if(fin){
   aim=[-.452,1.583,.155,-.714,.141,-.68]
   hit=[.004,1.125,.625,0,-.354,.942]
   after=[.473,.891,.179,.916,-.317,.099]
 }
 if(id===4){
   // The spear draws back into a thrust on the chosen line.
   aim=[side*.249-.087,top?1.494:1.136,.219,side*.388,top?.278:.061,.836]
   hit=[-.035,fin?1.139:1.287,.745,side*.063,fin?-.263:.042,1]
   after=[-.079,1.113,.398,.29,-.119,.975]
 }else if(id===3&&!top&&!fin){
   aim=[.474*side,1.032,.181,.994,-.185,.14]
   after=[-.381*side,1.522,.303,-.693*side,.57,.423]
 }else if(id===2&&!top&&!fin){
   aim=[side*.41,1.694,.189,side*.801,.441,-.337]
   after=[-side*.397,.933,.304,-side*.783,-.382,.461]
 }else if(id===5&&!fin){
   aim[1]+=.087;after[1]-=.082
 }
 if(a.blocked)after=top?[.03,1.473,.48,.022,.791,.58]:[side*.277,1.37,.386,side*.756,.416,.502]
 let stance=blend(base,aim,lift)
 const cut=fin?.68:k?.588:.536
 if(q>cut){
   const wind=q<=1,from=wind?aim:hit,to=wind?hit:after
   const p=wind?clamp((q-cut)/(1-cut)):clamp((a.t-a.wind)/(k?.174:.119))
   const swing=wind?p*p*(1.62-.62*p):1-(1-p)**2
   stance=blend(from,to,swing)
   const axis=top?4:3
   let angle=mix(Math.atan2(from[axis],from[5]),Math.atan2(to[axis],to[5]),swing)
   stance[axis]=sin(angle);stance[5]=cos(angle)
 }
 return {stance,reset,lift,impact}
}
export function animate(r,f,time,dt,menu=false){
 const {k,id,root,hip,body,head,blade,arms,legs,shoulders,saya,span,shoulderHeight}=r
 const a=f.action,name=a?.kind,age=a?.t||0,t=a?clamp(age/a.duration):0
 const fin=name==='execute',bow=name==='bow'
 const flip=d=>f.ai?2-d:d;let side=1-flip(a?.dir??f.dir)
 if(fin&&!k)side=-1
 let breath=sin(time*2.42+(k?0:2)),pace=f.pace||0,run=f.stride||0,lunge=0,kneel=0,fall=0,bend=0,attention=0,offHand=0
 let y=(k?.975:.95)+.008*breath-.029*run*abs(sin(pace)),lean=k?.084:.14,turn=k?-.298:-.455,tilt=0
 let gx=0
 const gd=guard(flip(f.dir),k,id)
 if(!r.guard||menu||r.fighter!==f)r.guard=gd
 let pose=blend(r.guard,gd,1-Math.exp(-dt*24));r.guard=pose.slice()
 if(menu){
   y=.993;lean=.026;turn=k?-.206:-.354
   pose=k?[-.085,1.001,.42,-.709,.548,.418]:[.051,1.12,.424,.764,.616,-.138]
   if(id===2)pose=[-.052,1.044,.394,.711,.519,-.207]
   if(id===3)pose=[.025,1.037,.404,.735,.644,-.047]
   if(id===4)pose=[-.156,1.061,.437,-.671,.337,.541]
   if(id===5)pose=[-.072,1.045,.414,-.86,.394,.036]
   pose[3]+=.024*sin(time*1.3)
 }else if(name==='attack'||fin||name==='feint'){
   const {stance,reset,lift,impact}=strike(a,k,side,guard(flip(a.dir),k,id),id)
   pose=blend(stance,pose,reset)
   const active=1-reset
   turn+=side*(lift*.926-impact*1.839)*active*(k?.89:1.043)
   lean+=(-lift*.115+impact*(k?.38:.34))*active
   y+=active*(lift*.014-impact*(k?.112:.147))
   lunge=impact*active*(k?.173:.218)
   gx=-side*active*(lift*.033-impact*.099)
 }else if(name==='rush'){
   const h=sin(PI*Math.min(1,age/(a.wind+.32)))
   turn-=.53*h;lean+=.61*h;tilt+=.094*h;y-=.19*h;lunge=.21*h
   pose=blend(pose,[-.254,1.142,.445,-.78,.164,.31],h)
 }else if(name==='broken'){
   const h=sin(PI*(.24+.76*t))
   lean-=.46*h;turn+=.48*h;y-=.202*h;tilt-=.21*h
   pose=blend(pose,[-.384,.859,.334,-.819,-.52,.182],h)
 }else if(name==='dodge'){
   let h=sin(PI*t)
   tilt=-.238*a.dx*h;lean+=.131*h;y-=.155*h;gx=-.109*a.dx*h;lunge=.082*a.dz*h
   pose=blend(pose,[-.217,.953,.445,-.896,.192,.38],h)
 }else if(name==='block'||name==='parry'){
   const h=sin(PI*(.24+.76*t))
   pose=blend(pose,side===0?[.154,1.719,.445,-.963,.079,.18]:[side*.318,1.281,.56,-side*.419,.928,.093],h)
   lean-=.124*h;turn-=side*.303*h
 }else if(name==='hurt'||name==='recoil'){
   const h=sin(PI*(.212+.788*t))
   lean-=.344*h;turn-=.362*side*h;y-=.077*h;tilt=-side*.114*h
   pose=blend(pose,[-.292,1.108,.22,-.89,.428,.199],h)
 }else if(name==='down'||name==='fallen'){
   kneel=name==='down'?smooth(age/.514):1
   fall=name==='fallen'?smooth(age/.562):0
   lean=mix(mix(lean,.54,kneel),-1.563,fall);turn*=1-kneel
   y=mix(y,.498,kneel)-fall*.301
   pose=blend(pose,[-.32,.26-fall*.164,.471-fall*.884,-.85,-.119+fall*.098,.474],kneel)
 }else if(name==='mercy'){
   const ease=smooth(age/.44)
   turn=mix(turn,0,ease);lean=mix(lean,.017,ease)
   pose=blend(pose,[-.104,1.031,.414,-.801,-.3,.479],ease)
 }else if(bow){
   // Longsword salute followed by gauntlet over heart. The swordsman first
   // returns his blade to the hip, then bows from the waist with a straight back.
   const start=k?.793:1.067
   attention=smooth(age/.59)
   bend=smooth((age-start)/.569)*(1-smooth((age-start-.991)/.568))
   y=mix(y,1.007,attention)-bend*.038;turn=mix(turn,0,attention)
   lean=mix(lean,.016,attention)+bend*(k?.366:.729)
   lunge=-bend*(k?.055:.142)
   if(!saya){
     offHand=smooth((age-.24)/.45)
     pose=blend([.03,1.319,.419,.113,.977,.18],[.401,1.027-.108*bend,.358+.14*bend,.528,-.533,.662],smooth((age-.195)/.624))
     if(id===4)pose=[.346,1.053-.127*bend,.315+.195*bend,.17,.984,.107]
     if(id===2)pose=[.275,1.133-.089*bend,.353+.199*bend,.701,.628,.275]
     if(id===3)pose=[.327,1.082-.116*bend,.36+.149*bend,.871,-.335,.352]
     if(id===5)pose=[.35,1.073-.102*bend,.317+.178*bend,.787,-.444,.394]
   }else{
     pose=[-.342,1.253,.46,.854,-.17,-.461]
     offHand=smooth((age-.911)/.296)
   }
 }
 if(r.fighter!==f){r.previous=null;r.fighter=f;r.transition=null;r.old=null}
 if(r.action!==a){r.action=a;r.transition=r.previous;r.clock=0}
 r.clock+=dt
 const enter=name==='parry'||name==='block'?.054:name==='down'?.175:name==='hurt'?.076:name==='attack'?.081:bow?.234:.121
 let next=[...pose,y,lean,turn,tilt,lunge,gx]
 if(r.transition&&r.clock<enter)next=blend(r.transition,next,smooth(r.clock/enter))
 r.previous=next
 pose=next.slice(0,6);[y,lean,turn,tilt,lunge,gx]=next.slice(6)
 pose[1]+=.011*breath-.021*run*abs(sin(pace))
 root.position.set(f.x,0,f.z);root.rotation.y=f.angle
 hip.position.set(gx,y,lunge*.7);hip.rotation.set(-fall*.827,turn*.33,0)
 body.rotation.set(lean+fall*.827,turn*.67,tilt,'YXZ')
 head.rotation.set(bow?.029+(k?.311:.071)*bend:mix(-lean*.68+.029,kneel*.201,kneel),-turn*.847+(menu?.081:0),-tilt*.3,'YXZ')
 const grip=V(...pose.slice(0,3)),axis=V(...pose.slice(3)).normalize()
 const jointPoint=(x,y,z)=>point(hip,point(body,V(x,y,z)))
 const shoulderAt=s=>jointPoint(s*span,shoulderHeight,0)
 let sheathMouth,draw=0,slide=0
 blade.edge.visible=true
 if(saya){
   draw=bow?smooth((age-.05)/.364):0;slide=bow?smooth((age-.418)/.516):0
   sheathMouth=point(hip,V(.243,.076,.179))
   const axisS=V(.146,-.327,-.938).applyQuaternion(hip.quaternion)
   if(bow){
     const pull=draw*(1-slide)
     axisS.lerp(V(.883,-.202,-.43),pull).normalize()
     sheathMouth.x+=pull*.105
     sheathMouth.z-=pull*.087
     grip.lerp(sheathMouth.clone().addScaledVector(axisS,-mix(1.029,.192,slide)),draw)
     axis.lerp(axisS,draw).normalize()
     blade.edge.visible=slide<.998
   }
   align(saya,sheathMouth,sheathMouth.clone().add(axisS),V(0,1,0))
 }
 if(!kneel&&!(bow&&saya)){
   for(let pass=0;pass<2;pass++)for(let s of [-1,1]){
     if(!saya&&s===-1&&offHand>.5)continue
     const delta=grip.clone().addScaledVector(axis,-s*.09).sub(shoulderAt(s))
     const length=delta.length()
     if(length>.72)grip.addScaledVector(delta,.72/length-1)
   }
 }
 align(blade,grip,grip.clone().add(axis),draw>.92?V(0,1,0):V(.11,.23,1))
 blade.rotateY(((k?.245:.115)+turn*.36)*(1-draw))
 for(let i=0;i<2;i++){
   let s=i*2-1,walk=sin(pace)*s*run,step=max(0,cos(pace)*s)*run
   const spread=mix(k?.197:.222,k?.144:.102,attention)
   let foot=V(s*spread-(f.lateral||0)*walk*.175,.087+step*.088,(-s*(menu?.141:.208)+walk*.219*(f.forward??1))*(1-attention))
   if(!bow)foot.z+=i?-lunge*.083:lunge*1.072
   if(name==='dodge'){
     let v=sin(PI*t)
     foot.x+=s*abs(a.dx)*v*.135;foot.z-=s*abs(a.dz)*v*.165
   }
   foot.lerp(V(s*.161,.088,i?-.557:.231),kneel)
   if(fall)foot.lerp(V(s*.223,.104,i?.651:.884),fall)
   let legBase=point(hip,V(s*.112,-.017,0))
   twoLink(legs[i],legBase,foot,V(s*.275,kneel*(i?-1:1)+fall,1),.47,.464)
   legs[i][2].rotation.set((i?kneel*.98:0)*(1-fall)-fall*1.04,s*(.184-attention*.111)+turn*.1,0)
   const shoulder=shoulderAt(s)
   let palm=grip.clone().addScaledVector(axis,-s*.09)
   if(kneel&&i)palm.lerp(V(.267,.114,.458-fall*.846),kneel)
   if(bow&&!saya&&!i)palm.lerp(jointPoint(.065,.39,id>1?.259:.209),offHand)
   if(bow&&saya){
     if(i)palm.lerp(sheathMouth,draw)
     palm.lerp(V(s*.213,.87-bend*.174,.09+bend*.133),offHand)
   }
   const dif=palm.clone().sub(shoulder)
   if(dif.length()>.655)shoulder.addScaledVector(dif.normalize(),min(.073,shoulder.distanceTo(palm)-.655))
   if((kneel||offHand>.99)&&palm.distanceTo(shoulder)>.676)palm.sub(shoulder).setLength(.676).add(shoulder)
   twoLink(arms[i],shoulder,palm,V(s*.699,-1,-.286),.338,.322)
   arms[i][2].quaternion.copy(blade.quaternion)
   if(bow&&(saya||!i))arms[i][2].quaternion.slerp(arms[i][1].quaternion,offHand)
   shoulders[i].rotation.z=s*(.024+clamp((palm.y-1.22)*1.4)*.418)
   shoulders[i].rotation.x=-clamp(palm.z)*.306
 }
 if(r.cloak){
   r.cloak.rotation.set(.077+run*.139+.038*sin(time*2.3+pace*.27)+kneel*.349-lean*.851-fall*.65,-turn*.21,.043*sin(time*1.82)-tilt*.41)
   r.cloak.position.z=-.129
   r.cloak.scale.y=1-kneel*.367
 }
 root.updateMatrixWorld(true)
}
