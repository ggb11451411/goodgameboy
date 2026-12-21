import {cutPath,strikes,smooth} from './combat.js?v=steel6'
import * as T from './three.js'

const {sin,cos,PI,max,min}=Math, tau=2*PI
const colors=[0xffbd62,0xff773d,0x85f5fa,0xe9bf5b,0xb8daff,0xff4420,0x77faba,0xe196ff,0xff595a,0xf9dfc6,0xff8124,0x85beff,0xffd086,0xe2ab6c,0xf56728,0xacbccf,0xa873ef]
const cloths=[0x9e1722,0x501717,0x1a5966,0x465933,0x25406d,0x571511,0x245147,0x482155,0x671b28,0x686765,0x623617,0x214468,0x2d1327,0x392f26,0x502c1c,0x293942,0x38204e]
const forms=[0,3,4,2,1,3,2,4,0,1,3,4,1,0,3,2,4]

// All rigid plates share one skinned draw. Bind the joints in model space.
export function knight(kind=0,weapon=0){
  const root=new T.Group(), hero=!kind,boss=kind>0&&kind<13, ornate=boss||hero
  const gold=hero?0xe7b768:[3,6,9,12].includes(kind)?0xffcd78:boss?0xc99d60:0x988468
  const iron=[2,4,9].includes(kind)?0x8295a4:kind===12?0x393442:0x455261
  const silver=hero?0xaab7c4:boss?0x828e99:0x697588,dark=0x171820, hide=0x352721
  const red=cloths[kind], fire=new T.Color(colors[kind]).multiplyScalar(4)
  const type=hero?weapon:forms[kind], great=type===1,spear=type===2,axe=type===3,mage=type===4
  const joints=[],verts=[],norms=[],indices=[],tints=[],skin=[],weights=[]
  function joint(p,x,y,z){
    const b=new T.Bone()
    b.position.set(x,y,z); b.slot=joints.push(b)-1
    p.add(b); b.updateWorldMatrix(true,false)
    return b
  }
  const hip=joint(root,0,.96,0),torso=joint(hip,0,.08,0), head=joint(torso,0,.535,0)
  const M=new T.Matrix4(), N=new T.Matrix3(), q=new T.Quaternion(), v=new T.Vector3()
  function add(b,g,c,x,y,z,rx=0,ry=0,rz=0){
    const col=c.isColor?c:new T.Color(c)
    const i0=verts.length/3, {position:p,normal:n}=g.attributes
    q.setFromEuler(new T.Euler(rx,ry,rz))
    M.makeRotationFromQuaternion(q).setPosition(x,y,z).premultiply(b.matrixWorld)
    N.getNormalMatrix(M)
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(M)
      verts.push(v.x,v.y,v.z)
      v.fromBufferAttribute(n,i).applyNormalMatrix(N)
      norms.push(v.x,v.y,v.z); tints.push(col.r,col.g,col.b)
      skin.push(b.slot,0,0,0);weights.push(1,0,0,0)
    }
    if(g.index)for(const i of g.index.array)indices.push(i0+i)
    else for(let i=0;i<p.count;i++)indices.push(i0+i)
    g.dispose()
  }
  const plate=(b,c,x,y,z,u,d,h,stretch=1,rx=0,rz=0,n=ornate?10:6)=>add(b,new T.CylinderGeometry(u,d,h,n).scale(1,1,stretch),c,x,y,z,rx,0,rz)
  const oval=(b,c,x,y,z,w,h,d)=>add(b,new T.SphereGeometry(1,ornate?10:6,ornate?6:4).scale(w,h,d),c,x,y,z)
  const box=(b,c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>add(b,new T.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz)
  const ring=(b,c,x,y,z,r,w)=>add(b,new T.TorusGeometry(r,w,4,ornate?28:14),c,x,y,z)
  const edge=new T.Color(0xffe3a6).multiplyScalar(1.45), steel=hero?0x61768f:iron
  // Each shaped course has its own bevel, with a dipped keel front and rear.
  function shell(b,x,rows,groove=0,dip=0,n=ornate?20:10){
    const ring=([y,w,d,z=0])=>Array.from({length:n+1},(_,i)=>{
      const a=tau*i/n, k=1-(i%2)*groove
      return [x+w*sin(a)*k,y-dip*Math.pow(Math.abs(cos(a)),6),z+d*cos(a)*k]
    })
    let last=ring(rows[0])
    for(const row of rows.slice(1)){
      const p=[],next=ring(row)
      for(let i=0;i<n;i++)p.push(...last[i],...last[i+1],...next[i],...next[i],...last[i+1],...next[i+1])
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(p,3))
      g.computeVertexNormals()
      add(b,g,row[4],0,0,0)
      last=next
    }
  }
  plate(torso,dark,0,.235,0,.216,.174,.49,.74)
  for(let i=0;i<4;i++){
    const y=.03+i*.065,r=.189+i*.012
    shell(torso,0,[[y-.024,r,.144],[y-.01,r+.002,.147,0,i?steel:gold],[y+.084,r-.023,.127,0,iron]],.045,.032)
  }
  shell(torso,0,[[.235,.218,.17],[.25,.225,.182,0,gold],[.371,.288,.207,-.012,steel],[.442,.268,.163,0,iron],[.503,.146,.116,0,silver]],.05,.063,ornate?32:12)
  plate(torso,red,0,.477,0,.168,.273,.108,.82)
  plate(torso,gold,0,.525,0,.178,.18,.013,.82)
  for(let i=0;i<3;i++)plate(hip,i===2?hide:red,0,-.19+i*.1,0,.225,.274-.021*i,.117,.756)
  box(hip,gold,0,.01,-.199,.105,.084,.024)
  box(torso,gold,0,.309,-.21,.021,.232,.03,-.2)
  ring(torso,gold,0,.353,-.215,.056,.009)
  oval(torso,fire,0,.353,-.22,.023,.034,.012)
  // Bevor, pointed sallet, visor pivots, cut grille and raised comb.
  oval(head,dark,0,.129,0,.137,.153,.151)
  shell(head,0,[[-.015,.108,.119],[.002,.117,.128,0,gold],[.073,.145,.19,-.022,iron],[.116,.154,.18,-.024,steel],[.126,.155,.183,-.025,silver]],0,.022,ornate?12:8)
  shell(head,0,[[.135,.157,.19],[.149,.16,.193,0,gold],[.185,.15,.165,.01,steel],[.256,.127,.134,.012,iron],[.303,.083,.087,.023,steel],[.324,0,0,.03,silver]],.025,.01)
  box(head,gold,0,.107,-.211,.013,.123,.015)
  for(const s of [-1,1]){
    box(head,fire,s*.064,.123,-.161,.112,.012,.015,0,-s*.37,s*.09)
    for(let i=1;i<5;i++)box(head,dark,s*i*.025,.068,-.214+i*.012,.01,.052,.019,.11,0,-s*.09)
    plate(head,gold,s*.151,.142,0,.041,.041,.029,1,0,PI/2)
    box(torso,gold,s*.119,.346,-.174,.017,.274,.028,.27,0,-s*.89)
    if(ornate){
      plate(head,dark,s*.17,.142,0,.024,.024,.011,1,0,PI/2)
      for(let i=0;i<5;i++)box(torso,i?gold:edge,s*(.058+i*.037),.297+i*.026,-.208+i*.014,.009,.1,.014,.22,0,-s*.66)
      for(let i=0;i<4;i++)box(hip,gold,s*(i*.043+.074),.012,-.177+i*.016,.017,.048,.022)
    }
  }
  if(hero||kind===4||kind===9){
    shell(head,0,[[.177,.014,.187],[.288,.02,.119,0,gold],[.354,.013,.056,.038,edge]],0,0,8)
    for(let i=0;i<9;i++)plate(head,red,0,.32-i*i*.0034,-.031+i*.042,.011,.031,.134+i*.013,1.95,.6+i*.154,0,6)
  }
  if(ornate){
    const crown=kind===12||kind===6, antler=kind===10||kind===3,wing=kind===7||hero
    for(const s of [-1,1]){
      if(antler){
        plate(head,gold,s*.251,.34,0,.022,.051,.468,1,.22,-s*.55)
        for(let i=0;i<4;i++)plate(head,gold,s*(.224+i*.06),.341+i*.089,.016+i*.02,0,.026,.259,1,.06,s*(.36-i*.37))
      }else if(wing){
        for(let i=0;i<4;i++)plate(head,i%2?gold:silver,s*(.169+i*.017),.251-i*.018,.052+i*.044,0,.04,hero?.207:.451,1.45,.45+i*.21,-s*.31)
      }else if(!crown){
        const r=kind===8||kind===5?.09:.06
        plate(head,gold,s*.264,.239,0,r*.71,r,.3,1,0,-s*1.1)
        plate(head,gold,s*.417,.435,-.05,0,r*.76,.324,1,-.34,-s*.185)
      }
    }
    if(crown){
      for(let i=0;i<11;i++){
        let a=tau*i/11
        plate(head,gold,.162*sin(a),.282+.028*cos(i*3),.162*cos(a),0,.05,.391+.07*cos(i*3),1,.145*cos(a),-.145*sin(a),5)
      }
    }
    if(mage||kind===12){
      ring(torso,fire,0,.716,.322,.444,.012)
      ring(torso,gold,0,.716,.322,.486,.019)
      for(let i=0;i<13;i++){
        let a=(i-6)*.29
        plate(torso,gold,.547*sin(a),.716+.547*cos(a),.322,0,.038,i%2?.128:.289,1,0,-a,5)
      }
    }
  }

  const bladeBase=new T.Vector3(0,spear?1.53:great?.21:axe?.74:mage?1.14:.165,0)
  const bladeTip=new T.Vector3(0,spear?2.36:great?1.85:axe?1.29:mage?1.59:1.46,0)
  const limbs=[]
  for(const s of [-1,1]){
    const thigh=joint(hip,.131*s,-.042,0), shin=joint(thigh,0,-.414,0)
    const arm=joint(torso,s*.31,.384,0),fore=joint(arm,0,-.306,0),hand=joint(fore,0,-.291,0)
    limbs.push({s,thigh,shin,arm,fore,hand})
    plate(thigh,hide,0,-.195,0,.111,.081,.399)
    for(let i=0;i<(ornate?3:2);i++){
      let y=-.128-i*(ornate?.072:.119),r=.119+.005*i
      shell(thigh,s*.026,[[y,r,.151],[y+.012,r,.152,0,i===2?gold:silver],[y+.114,.112,.127,0,iron]],.044,.03)
    }
    shell(shin,0,[[-.418,.071,.077],[-.36,.081,.088,0,iron],[-.339,.071,.072,0,gold],[-.169,.099,.114,.009,steel],[-.085,.104,.098,0,iron],[-.063,.108,.111,0,gold]],.07,.015)
    oval(shin,dark,0,0,0,.093,.102,.091)
    plate(shin,silver,0,-.023,-.096,.029,.116,.122,1,-PI/2,.13*s,6)
    oval(shin,dark,0,-.405,-.041,.098,.086,.17)
    for(let i=0;i<(ornate?4:2);i++)plate(shin,i===0?gold:iron,0,-.399+i*.014,-.181+i*.039,.06,.097,.078,.82,.39)
    plate(arm,dark,0,-.162,0,.087,.08,.314)
    const size=boss&&!mage?.192:.151
    for(let i=0;i<3;i++){
      const y=-.038-i*.058,r=size-i*.016
      shell(arm,s*.021,[[y,r,1.12*r],[y+.012,r+.005,1.12*r+.005,0,i?gold:edge],[y+.027,r,1.12*r,0,i?iron:gold],[y+.095,r-.033,r-.011,0,i?steel:iron]],.055,.036)
      if(ornate)for(const f of [-1,1])oval(arm,gold,s*(.021+r*.66),y+.031,f*r*.79,.011,.012,.011)
    }
    shell(arm,s*.021,[[.044,size-.038,size],[.114,size*.59,size*.67,0,steel],[.14,.053,.058,0,gold],[.144,0,0,0,iron]],.08,.036)
    if(boss&&!mage)for(let i=0;i<(kind%3)+2;i++)
      plate(arm,i%2?iron:gold,.105*s,.123,i*.082-.086,0,.067,.215+.045*(kind%4),1,.042,-s*(.39+i*.16),6)
    oval(fore,iron,0,0,0,.086,.09,.091)
    shell(fore,0,[[-.288,.074,.076],[-.268,.074,.08,0,gold],[-.229,.061,.066,0,iron],[-.086,.094,.101,0,steel],[-.044,.102,.103,0,iron],[-.027,.1,.1,0,gold]],.06,.019)
    oval(hand,hide,0,0,0,.066,.084,.078)
    for(let i=0;i<4;i++){
      box(hand,steel,.007,.055-i*.031,-.058,.105,.027,.049,0,.19*s)
      if(ornate)box(hand,i===0?gold:silver,-.05*s,.055-i*.031,-.032,.029,.028,.074,0,-.53*s)
    }
    box(hand,iron,.006,.049,.06,.117,.042,.046,0,.18*s,.29*s)
    if(s<0){
      if(!mage){
        const r=kind===13?.278:.181
        for(const [c,d,k] of [[gold,.077,1],[iron,.097,.89],[gold,.12,.34],[steel,.14,.26]])
          plate(fore,c,-d,-.148,0,r*k*.88,r*k,.042,1.24,0,PI/2,12)
        if(ornate)for(let i=0;i<12;i++){
          const a=i*PI/6
          plate(fore,gold,-.125,-.148+r*.713*cos(a),r*.884*sin(a),.012,.014,.014,1,0,PI/2,5)
        }
      }
      continue
    }
    const reach=bladeBase.y,end=bladeTip.y,h=end-reach,butt=spear?-.58:great?-.331:-.22
    plate(hand,hide,0,(reach+butt)/2,0,.026,.029,reach-butt)
    for(let i=0;i<(ornate?10:4);i++)plate(hand,i%3?iron:gold,0,butt+.061+i*.035,0,.031,.032,.014,1,.23,0,6)
    plate(hand,gold,0,butt,0,.035,.056,.082,1,0,0,8)
    plate(hand,steel,0,butt-.077,0,.056,0,.075,1,0,0,8)
    if(mage){
      ring(hand,gold,0,1.34,0,.164,.021)
      ring(hand,fire,0,1.34,0,.121,.009)
      plate(hand,fire,0,1.4,0,0,.069,.173)
      plate(hand,fire,0,1.264,0,.069,0,.104)
      for(const f of [-1,1])plate(hand,silver,f*.163,1.36,0,0,.041,.46)
    }else if(axe){
      plate(hand,gold,0,.929,0,.062,.053,.437)
      for(const f of [-1,1]){
        // Crescent vanes taper into bright outer edges
        for(let i=-3;i<=3;i++){
          const x=f*(.266+.011*i*i)
          box(hand,iron,x*.5,.939+i*.055,0,Math.abs(x),.074,.069,0,0,.128*f*i)
          box(hand,silver,x,.939+i*.076,0,.055,.109,.046,0,0,-f*i*.23)
          box(hand,gold,x*.776,.939+i*.066,0,.024,.093,.075,0,0,-f*i*.195)
        }
      }
      plate(hand,silver,0,1.181,0,0,.055,.218)
    }else{
      const w=great?.115:spear?.092:.066,D=great?.037:.023
      if(spear)for(let i=0;i<5;i++)plate(hand,i%2?iron:gold,0,reach-.05-i*.22,0,.041,.034,.088)
      shell(hand,0,[[reach,w,D],[reach+h*.122,w*(spear?1.35:.96),D,0,silver],[end-h*.19,w*.63,D*.84,0,silver],[end,0,0,0,edge]],0,0,4)
      for(const f of [-1,1]){
        const L=great?.31:spear?.133:.23
        plate(hand,gold,f*.46*L,reach+.028,0,.025,.044,L,1.15,0,-f*1.32,6)
        plate(hand,edge,f*.94*L,reach+.091,0,0,.036,.155,1.24,0,-f*.57,6)
        plate(hand,steel,0,reach+.061,f*D,.009,.037,.166,.31,0,0,6)
        box(hand,iron,0,reach+.444*h,D*.87*f,w*.39,h*.77,.009,.003*f)
        box(hand,edge,0,reach+.418*h,D*f,w*.082,h*.717,.008,-.003*f)
        oval(hand,fire,0,reach,f*.046,.031,.042,.016)
        if(ornate)for(let i=0;i<5;i++)for(const k of [-1,1])
          box(hand,i===0?fire:gold,k*w*.207,reach+h*(.18+i*.046),f*D*.767,.007,.047,.009,0,0,-k*.65)
      }
      plate(hand,gold,0,reach,0,.051,.03,.121)
    }
  }
  const geo=new T.BufferGeometry()
  for(const [k,arr,n] of [['position',verts,3],['normal',norms,3],['color',tints,3],['skinIndex',skin,4],['skinWeight',weights,4]])
    geo.setAttribute(k,k==='skinIndex'?new T.Uint16BufferAttribute(arr,n):new T.Float32BufferAttribute(arr,n))
  geo.setIndex(indices)
  const body=new T.SkinnedMesh(geo,new T.MeshStandardMaterial({vertexColors:true,metalness:.37,roughness:.48}))
  root.add(body);body.bind(new T.Skeleton(joints))
  body.castShadow=true;body.receiveShadow=true
  body.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),3.5)
  let cape
  if(ornate){
    const cloth=new T.PlaneGeometry(1,1,32,24), rgb=[]
    for(let j=0;j<=24;j++)for(let i=0;i<=32;i++){
      const u=i-16, r=Math.hypot(u,(j-8)*1.45)
      const motif=Math.abs(r-6)<.62||(!u&&j>1&&j<21)||(j===9&&Math.abs(u)<4)||(Math.abs(u)+j===15&&j>9)||(r>6&&r<10&&Math.abs(sin(6*Math.atan2(u,(j-8)*1.45)))<.31)||(j>17&&Math.abs(u)===22-j)
      const c=new T.Color(motif||Math.abs(u)===15?gold:red).multiplyScalar(.62+.37*cos(u*.83)+.2*j/24)
      rgb.push(c.r,c.g,c.b)
    }
    cloth.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    cape=new T.Mesh(cloth,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.92}))
    cape.castShadow=true;torso.add(cape);cape.frustumCulled=false
  }
  // The strip's leading edge is the current weapon. Each row behind it is
  // an earlier world-space sample, even when the wielder moves or turns.
  const rows=12, bands=[0,.23,.81,.957,1], cols=bands.length, idx=[]
  const rg=new T.BufferGeometry()
  const attr=()=>new T.BufferAttribute(new Float32Array(rows*cols*3),3).setUsage(T.DynamicDrawUsage)
  const points=attr(),rgb=attr()
  rg.setAttribute('position',points);rg.setAttribute('color',rgb);rg.setAttribute('normal',attr())
  for(let j=1;j<rows;j++)for(let i=0;i<cols-1;i++){
    const b=j*cols+i;idx.push(b-cols,b,b+1,b-cols,b+1,b+1-cols)
  }
  rg.setIndex(idx)
  const trail=new T.Mesh(rg,new T.MeshBasicMaterial({color:hero?0xffdfa0:colors[kind],vertexColors:true,side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
  root.add(trail);trail.frustumCulled=false
  const samples=[],inv=new T.Matrix4(),start=new T.Vector3(),end=new T.Vector3(),tmp=new T.Vector3()
  function trace(tag,f,thrust){
    const last=samples[0]
    if(!tag||f<.305||f>.69||last&&(last.tag!==tag||f<last.f||f-last.f>.26))samples.length=0
    if(tag&&f>=.305&&f<=.69&&(!samples.length||f>last.f+.001)){
      const mw=limbs[1].hand.matrixWorld
      samples.unshift({tag,f,b:bladeBase.clone().applyMatrix4(mw),t:bladeTip.clone().applyMatrix4(mw)})
    }
    while(samples.length>rows||samples.length&&f-samples.at(-1).f>.21)samples.pop()
    trail.visible=samples.length>=2
    if(!trail.visible)return
    inv.copy(root.matrixWorld).invert()
    trail.material.opacity=(thrust?.34:.58)*(1-smooth(.61,.7,f))
    for(let j=0;j<rows;j++){
      const sample=samples[min(samples.length-1,j)],fade=max(0,1-(f-sample.f)/.21)
      start.copy(sample.b).applyMatrix4(inv);end.copy(sample.t).applyMatrix4(inv)
      for(let i=0;i<cols;i++){
        const index=j*cols+i,hue=fade*fade*[.01,.22,.32,1.5,.33][i]
        tmp.lerpVectors(start,end,bands[i])
        points.setXYZ(index,tmp.x,tmp.y,tmp.z);rgb.setXYZ(index,hue,hue*(.53+.47*fade),hue*fade)
      }
    }
    points.needsUpdate=rgb.needsUpdate=true
  }
  const axis=new T.Vector3(0,-1,0), elbow=new T.Vector3(),unit=new T.Vector3(),bend=new T.Vector3(),shoulder=new T.Vector3()
  const upper=new T.Quaternion(),lower=new T.Quaternion(),basis=new T.Quaternion(),torsoQ=new T.Quaternion()
  const grip=new T.Vector3(),support=new T.Vector3(),rotation=new T.Quaternion(),euler=new T.Euler()
  // Two-link inverse kinematics, lengths taken from the bound arm bones.
  function reachFor({arm,fore,hand,s},goal,orient){
    shoulder.copy(arm.position).applyQuaternion(torsoQ).add(torso.position)
    unit.subVectors(goal,shoulder)
    const d=max(.06,min(.596,unit.length())),l=(d*d+.306**2-.291**2)/(2*d)
    unit.normalize();bend.set(s*.64,-1,.68)
    bend.addScaledVector(unit,-bend.dot(unit)).normalize()
    elbow.copy(unit).multiplyScalar(l).addScaledVector(bend,Math.sqrt(max(0,.306**2-l*l)))
    upper.setFromUnitVectors(axis,tmp.copy(elbow).normalize())
    lower.setFromUnitVectors(axis,tmp.copy(unit).multiplyScalar(d).sub(elbow).normalize())
    arm.quaternion.copy(torsoQ).invert().multiply(upper)
    fore.quaternion.copy(upper).invert().multiply(lower)
    if(orient)hand.quaternion.copy(lower).invert().multiply(orient)
    else hand.rotation.set(.15,0,0)
    goal.copy(shoulder).addScaledVector(unit,d)
  }
  let gait=0,lastTime=0,weight=0
  function pose(t,a='idle',p=0,m=0,k=0,strafe=0,move=''){
    const f=min(1,max(0,p)),dt=min(.08,max(0,t-lastTime)),pulse=sin(PI*f)
    const swinging=strikes.has(a)||a==='heavy'||a==='execute'||a==='backstab'
    const roll=a==='dodge', dash=a==='sprint',rise=a==='rollAttack',charge=a==='runAttack',back=a==='backstab'
    const block=a==='guard'||a==='parry',cast=a==='cast'?pulse:0,par=a==='parry'?sin(PI*smooth(0,.8,f)):0
    const fall=a==='dead'?smooth(.03,.69,f):0,hurt=a==='hit'?pulse:0,pinned=a==='pinned'?smooth(0,.22,f):0
    const path=cutPath(a,move==='stab'?2:type,k,f),{turn,thrust,down}=path
    const force=swinging?smooth(0,.28,f)*(1-smooth(.69,1,f)):0
    const push=force*(thrust?smooth(.29,.5,f)*(1-smooth(.61,.86,f)):sin(PI*path.t))
    const cut=force*(thrust?.65-push*1.25:turn)
    const leap=charge?sin(PI*smooth(.04,.61,f)):0
    const spin=roll?smooth(.015,.865,f):0,tuck=sin(PI*spin),low=rise?(1-smooth(.16,.62,f)):0
    lastTime=t;gait+=dt*(dash?16.4:11.3)*(.5+.5*m)
    weight+=(m-weight)*(1-Math.exp(-dt*(m>0?14:23)))
    const walk=weight*(1-force)*(1-tuck),step=sin(gait)*walk,breath=sin(t*2.94)
    const forward=cos(strafe),side=sin(strafe),lean=dash?.38:.21
    hip.position.set(.039*step-.07*cut,.937-.041*walk+.056*Math.abs(step)-.56*fall-.31*tuck-.084*hurt-.12*force-.125*low-.18*pinned+leap*(great?.235:.107),-.068*push-.12*leap)
    hip.rotation.set(-tau*spin+1.32*fall,-.34*cut+.117*step*forward,-.05*step)
    torso.rotation.set(-.078-lean*walk*forward+.022*breath+.41*hurt-.76*tuck-.22*push-.2*low-.25*pinned-.31*leap,-.17*step*forward-.61*cut+.32*block-.16*par,-.12*hurt+.091*cut+.4*fall-.15*walk*side,'YXZ')
    torsoQ.copy(torso.quaternion)
    head.rotation.set(.11+.18*walk*forward-.24*hurt-.45*tuck+.14*push,-.7*torso.rotation.y,0)
    for(const {s,thigh,shin,arm,fore,hand} of limbs){
      const right=s>0, lift=max(0,cos(gait)*s)*walk
      const stride=(dash?.98:.75)*step*s
      thigh.rotation.set(.19+stride*forward+.47*lift+tuck*1.46+fall*.65+force*(.38-s*(.27+push*.31))+.26*low+.46*pinned+leap*(.34+s*.49),
        -.14*side*walk,s*(.13+.26*force)+stride*side)
      shin.rotation.x=-.37-lift*(dash?1.2:.9)-1.68*tuck-.34*force-.44*low-.55*fall-.67*pinned-.62*leap
      arm.rotation.set(-.24-step*s*.68+.64*tuck+.45*hurt+cast*1.77+(block?1.19:0)+(a==='heal'?pulse*.56:0)+force*(right?.7:.42),
        right?0:-.32*block,s*(.19+.33*force+.52*cast+fall+.21*tuck),'YXZ')
      fore.rotation.x=.54+walk*.55+.61*tuck+(a==='heal'&&!right?1.61*pulse:0)+block*.6+.43*par
      hand.rotation.set(0,0,0)
    }
    // Angles and contact timing come from the same sweep used by combat.
    const readyAz=mage?.21:great?.68:spear?.23:.78
    const readyEl=mage?1.32:great?.58:spear?.17:.23
    const az=(readyAz+step*.09+walk*(dash?.57:.18)-block*1.47)*(1-force)+(thrust?hip.rotation.y-.035:path.yaw-.109)*force
    const el=(readyEl+.032*breath+block*.92+cast*1.14+hurt*.51)*(1-force)+(rise&&spear?path.pitch*.68:path.pitch)*force
    const tilt=down?PI*.5*force:rise?-.68*force:0
    rotation.setFromEuler(euler.set(el-PI/2,-az,0,'YXZ')).multiply(basis.setFromAxisAngle(axis,tilt))
    if(roll||fall)rotation.slerp(basis.setFromEuler(euler.set(-PI/2,-1.32,.25,'YXZ')),max(tuck,fall))
    grip.set(.49+.054*step-.35*block,.01+.06*walk+.24*block+.43*par+.74*cast,-.315+.24*step-.19*block)
    if(swinging){
      // Hip-local targets: coil beside the ribs, extend through the cut, recover.
      const x=thrust?.39-.32*push:.125+.52*sin(path.yaw)
      const y=thrust?(charge?.2:k===1?.23:.104):down?.26+.45*Math.max(-.54,path.pitch):.15+path.pitch*.38
      const z=thrust?-.06-.8*push:-.22-.55*cos(path.yaw*.92)
      grip.lerp(tmp.set(x,y,z),force)
    }
    grip.lerp(tmp.set(.31,.12,-.52),tuck)
    reachFor(limbs[1],grip,rotation)
    if((great||spear||back)&&!block&&!roll&&a!=='heal'&&!fall){
      support.set(0,spear?-.36:-.18,0).applyQuaternion(rotation).add(grip)
      reachFor(limbs[0],support)
    }
    if(cape){
      const P=cape.geometry.attributes.position
      for(let j=0;j<=24;j++)for(let i=0;i<=32;i++){
        let u=(i-16)/16,v=j/24
        v-=Math.pow(v,7)*(.088+.058*sin(i*7)+.035*sin(i*31))
        const billow=sin(t*(dash?8:4)-v*6+u)*.061
        P.setXYZ(j*33+i,u*(.234+v*.276)+v*(billow+.31*cut-.28*walk*side),.483-v*(1.218+.103*boss-(dash?.52:.27)*walk-.74*tuck-.48*fall)-.066*u*u,.172-.111*u*u+.063*sin(i*.821)+v*(.344+walk*(dash?.81:.57)+billow+.23*force)-.395*fall*v)
      }
      P.needsUpdate=true;cape.geometry.computeVertexNormals()
    }
    if(swinging)limbs[1].hand.updateWorldMatrix(true,false)
    trace(swinging?a+k:null,f,thrust)
  }
  pose(0)
  return {root,pose,trail,bladeBase,bladeTip,hand:limbs[1].hand}
}
