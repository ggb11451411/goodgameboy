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
  const plate=(b,c,x,y,z,u,d,h,stretch=1,rx=0,rz=0,n=10)=>add(b,new T.CylinderGeometry(u,d,h,n).scale(1,1,stretch),c,x,y,z,rx,0,rz)
  const oval=(b,c,x,y,z,w,h,d)=>add(b,new T.SphereGeometry(1,10,6).scale(w,h,d),c,x,y,z)
  const box=(b,c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>add(b,new T.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz)
  const ring=(b,c,x,y,z,r,w)=>add(b,new T.TorusGeometry(r,w,5,28),c,x,y,z)
  // Cuirass, overlapping faulds, raised collar and visor.
  plate(torso,dark,0,.235,0,.235,.19,.49,.72)
  for(let i=0;i<4;i++){
    const y=.035+i*.076,r=.209+i*.012
    plate(torso,iron,0,y,0,r-.016,r,.12,.76)
    plate(torso,i===0?gold:silver,0,y-.055,0,r,r+.004,.013,.76)
  }
  oval(torso,iron,0,.345,-.016,.29,.195,.19)
  plate(torso,red,0,.477,0,.186,.264,.092,.82)
  plate(torso,gold,0,.523,0,.192,.194,.013,.82)
  plate(hip,hide,0,.025,0,.226,.239,.105,.824)
  box(hip,gold,0,.01,-.2,.105,.084,.024)
  plate(hip,red,0,-.128,0,.219,.272,.22,.756)
  box(torso,gold,0,.295,-.197,.021,.287,.03,-.2)
  ring(torso,gold,0,.362,-.215,.068,.011)
  oval(head,dark,0,.126,0,.149,.176,.152)
  oval(head,iron,0,.182,.008,.163,.146,.17)
  plate(head,iron,0,.056,-.031,.166,.101,.132,1.12,.04,0,8)
  plate(head,gold,0,.166,-.012,.159,.17,.032,1.1,0,0,8)
  box(head,gold,0,.107,-.203,.017,.157,.021,-.27)
  for(const s of [-1,1]){
    box(head,fire,s*.066,.137,-.16,.102,.014,.02,0,-s*.38,s*.09)
    for(let i=1;i<4;i++)box(head,dark,s*i*.03,.064,-.2+i*.014,.011,.068,.018,.39)
    oval(head,gold,s*.148,.145,0,.024,.056,.056)
    box(torso,gold,s*.121,.347,-.168,.021,.293,.028,.27,0,-s*.79)
  }
  if(hero||kind===4||kind===9){
    for(let i=0;i<6;i++)plate(head,i?red:gold,0,.328-i*i*.008,-.083+i*.061,.016,.042,.155+i*.019,1.8,.66+i*.125)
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

  const limbs=[]
  for(const s of [-1,1]){
    const thigh=joint(hip,.131*s,-.042,0), shin=joint(thigh,0,-.414,0)
    const arm=joint(torso,s*.31,.384,0),fore=joint(arm,0,-.306,0),hand=joint(fore,0,-.291,0)
    limbs.push({s,thigh,shin,arm,fore,hand})
    plate(thigh,hide,0,-.195,0,.111,.081,.399)
    plate(thigh,iron,s*.046,-.103,0,.116,.129,.246,1.17)
    plate(thigh,gold,s*.046,-.219,0,.129,.129,.019,1.17)
    plate(shin,iron,0,-.211,0,.107,.068,.369)
    plate(shin,gold,0,-.092,0,.109,.106,.02)
    oval(shin,silver,0,-.014,-.058,.094,.117,.068)
    oval(shin,dark,0,-.405,-.041,.098,.086,.17)
    oval(shin,iron,0,-.41,-.127,.097,.061,.125)
    plate(arm,dark,0,-.162,0,.087,.08,.314)
    const size=boss&&!mage?.192:.145
    oval(arm,iron,0,0,0,size,.138,size*1.124)
    for(let i=0;i<3;i++){
      let r=size-i*.013
      plate(arm,i?iron:silver,0,-.041-i*.054,0,r-.024,r+.016,.078,1.105)
      plate(arm,gold,0,-.079-i*.054,0,r+.016,r+.016,.015,1.105)
    }
    if(boss&&!mage)for(let i=0;i<(kind%3)+2;i++)
      plate(arm,i%2?iron:gold,.105*s,.123,i*.082-.086,0,.067,.215+.045*(kind%4),1,.042,-s*(.39+i*.16),6)
    oval(fore,iron,0,0,0,.086,.09,.091)
    plate(fore,iron,0,-.157,0,.098,.056,.251)
    plate(fore,gold,0,-.054,0,.097,.102,.024)
    plate(fore,gold,0,-.258,0,.069,.065,.022)
    oval(hand,hide,0,0,0,.066,.084,.078)
    if(s<0){
      if(!mage){
        const r=kind===13?.278:.181
        for(const [c,d,k] of [[gold,.077,1],[iron,.097,.89],[gold,.12,.34]])
          plate(fore,c,-d,-.148,0,r*k,r*k,.042,1.24,0,PI/2,10)
      }
      continue
    }
    // Blade local +Y through grip, swept by the wrist.
    const reach=spear?1.42:mage?1.13:axe?.89:.218
    plate(hand,hide,0,reach*.5-.104,0,.028,.032,reach+.212)
    oval(hand,gold,0,-.221,0,.054,.063,.054)
    if(mage){
      ring(hand,gold,0,1.271,0,.151,.026)
      oval(hand,fire,0,1.271,0,.075,.123,.075)
      for(const s of [-1,1])plate(hand,silver,s*.163,1.227,0,0,.053,.41)
    }else if(axe){
      box(hand,gold,0,.804,0,.115,.327,.084)
      for(const s of [-1,1]){
        box(hand,iron,s*.171,.819,0,.243,.259,.072,0,0,-.41*s)
        box(hand,silver,s*.321,.812,0,.076,.468,.044,0,0,-.17*s)
      }
      plate(hand,gold,0,1,0,0,.057,.214)
    }else{
      const h=great?1.341:spear?.531:.943,w=great?.136:.072
      for(const s of [-1,1])box(hand,gold,s*w*.965,reach,0,w*2.47,.044,.053,0,0,s*.18)
      plate(hand,silver,0,reach+h*.39,0,w*.63,w,h*.78,.404,0,0,4)
      plate(hand,silver,0,reach+h*.89,0,0,w*.63,h*.22,.404,0,0,4)
      box(hand,gold,0,reach+h*.27,0,w*.178,h*.575,w*.817)
      oval(hand,fire,0,reach,.042,.037,.048,.018)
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
      const motif=Math.abs(r-6)<.58||(!u&&j>3&&j<18)||(j===9&&Math.abs(u)<4)
      const c=new T.Color(motif||Math.abs(u)===15?gold:red).multiplyScalar(.62+.37*cos(u*.83)+.2*j/24)
      rgb.push(c.r,c.g,c.b)
    }
    cloth.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    cape=new T.Mesh(cloth,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.92}))
    torso.add(cape);cape.frustumCulled=false
  }
  const trail=new T.Mesh(new T.RingGeometry(1.43,1.59,32,1,-2.469,1.796),new T.MeshBasicMaterial({color:hero?0xffe5a6:colors[kind],side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
  root.add(trail)
  function pose(t,a='idle',p=0,m=0,k=0){
    const swing=['attack','heavy','execute'].includes(a), roll=a==='dodge', block=a==='guard'||a==='parry'
    const f=min(1,max(0,p)), pulse=sin(PI*f),side=k%2?-1:1
    const cut=swing?Math.tanh((f-.5)*8)*pulse*side:0
    const raised=swing?pulse:0,wide=a==='heavy'||a==='execute'
    const fall=a==='dead'?min(1,f*1.45):0, hurt=a==='hit'?pulse:0
    const step=sin(t*11.2)*m, tuck=roll?pulse:0
    hip.position.y=.937+.045*Math.abs(step)-.541*fall-.341*tuck-.085*hurt-.095*raised
    hip.rotation.x=roll?-tau*f:1.23*fall
    torso.rotation.set(-.085-.21*m+.03*sin(t*3)+hurt*.45-.48*tuck-.193*raised, -.18*step+.917*cut+.32*(block?1:0),-.125*hurt-.157*cut+.412*fall)
    head.rotation.set(.097+.155*m-.273*hurt,-.57*torso.rotation.y,0)
    for(const {s,thigh,shin,arm,fore,hand} of limbs){
      const right=s>0, reach=right?raised:0,up=a==='cast'?pulse:0, par=a==='parry'?pulse:0
      thigh.rotation.set(.188+step*s*.701+tuck*1.35+fall*.65+raised*(.3-s*.414),0,s*(.124+.189*raised))
      shin.rotation.x=-.373-m*max(0,-s*cos(t*11.2))*.852-1.478*tuck-.32*raised-fall*.653
      arm.rotation.set(-.227-step*s*.504+.91*reach+.27*raised+.34*tuck+.53*hurt+up*1.56+(block?(right?.714:1.14):0)+(a==='heal'&&!right?pulse*.475:0),right?cut*.73:0,s*(.196+.303*raised+.58*up+fall), 'YXZ')
      fore.rotation.x=.523+m*.338+.48*tuck+(a==='heal'&&!right?1.523*pulse:0)+(block?.626:0)+.51*par-.115*reach
      hand.rotation.set(-1.39-(great?.366:0)+(mage?.872:0)-fore.rotation.x-arm.rotation.x+(block?1.231:0)+.126*up+.991*max(0,-cut*side)+(wide?.417*raised:0),-(mage?.19:spear?.38:.87)*(1-raised)*(block?.38:1),.388*cut,"YXZ")
    }
    trail.visible=swing&&!spear&&!mage&&f>.405&&f<.681
    if(trail.visible){
      trail.position.set(0,1.057,0);trail.rotation.set(PI/2,-.211*side,cut*1.55+.676,'YXZ')
      trail.scale.setScalar(great?1.29:1)
      trail.material.opacity=.525*sin((f-.405)*PI/.276)
    }
    if(cape){
      const P=cape.geometry.attributes.position
      for(let j=0;j<=24;j++)for(let i=0;i<=32;i++){
        let u=(i-16)/16,v=j/24
        v-=Math.pow(v,7)*(.1+.078*sin(i*7)+.041*sin(i*31))
        const billow=sin(t*4-v*6+u)*.062
        P.setXYZ(j*33+i,u*(.226+v*.271)+v*(billow-.18*cut),.483-v*(1.218+.119*boss-.285*m-.733*tuck-.494*fall)-.066*u*u,.172-.111*u*u+.072*sin(i*.821)+v*(.344+m*.596+billow+.265*raised)-.395*fall*v)
      }
      P.needsUpdate=true;cape.geometry.computeVertexNormals()
    }
  }
  pose(0)
  return {root,pose}
}
