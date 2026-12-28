// Each row gives the road time, encounter sequence, and weapons on the right.
// Repeated weapon drops give a chance to level a gun before switching.
const routes = [
 [108,'FPRTSFPWR',    '123314422'],
 [112,'PSFRSLPSTW',   '2211344233'],
 [117,'FTPSBTWRTA',   '3441223314'],
 [120,'RLSWPSLFTA',   '1143322144'],
 [123,'PSABPWLSATR',  '22314411332'],
 [126,'TPRTFBLTASW',  '34422133441'],
 [129,'ALWSPRLWABT',  '43311221443'],
 [132,'TBLSPTAWBTLR', '331244113422'],
 [135,'SWLARPWASLBT', '211344221334'],
 [138,'BFTLAPBSWATR', '144223341134'],
 [141,'LAPWSLTBWABS', '422113344332'],
 [145,'WTSALBPWTASBW','3344112233441']
]
const lane=100/3
const min=Math.min,round=Math.round

export function makeCourse(g){
 const rng=g.rand, endless=g.level>=routes.length
 const [duration,order,weapons]=routes[g.level%routes.length]
 const speed=g.speed, cap=g.cap||165, difficulty=min(g.diff,26)
 const seconds=endless?145:duration, count=endless?13:order.length
 const stride=(seconds-14.5)/count
 const add=(type,x,z,props)=>{
  const a={type,x,z,id:++g.uid,alive:true,hp:1,hit:0,...props}
  a.max=a.hp
  g.items.push(a)
 }
 const gate=(z,n)=>add('gate',-lane,z,{w:28,kind:'+',n,group:z,rail:true})
 const crate=(z,gun,hp,sled=false)=>add('box',lane,z,{w:26,r:13.5,gun,hp,sled})
 function enemy(x,z,t,v,hp){
  add('mob',x,z,{t,v,hp,orig:x,r:t===3?3.9:2.65,elite:t===3,phase:rng()*Math.PI*2,frost:0})
 }

 // A safe opening. All three gates arrive before the point of the wedge.
 gate(25,2);gate(43,3);gate(61,3)
 crate(112,1,65,true)
 for(let row=0;row<10;row++){
  const n=min(6,1+row)
  for(let j=0;j<n;j++){
   const x=(j-(n-1)/2)*4.45+(rng()-.5)*.92
   enemy(x,103+row*6.4+rng()*1.2,0,1.55+rng()*.32,4+Math.floor(difficulty*.25))
  }
 }
 // Plan rows by contact time. Mobs only start moving on entering the screen.
 // Compensate for this so a fast pack cannot run into the preceding gate.
 function group(time,side,cols,rows,type,base,offset=0,step=.31,shape='line'){
  const v=[2.8,2.1,6.8,1.7,3.5,5.4][type]
  const hp=round(base*[1,1.48,.8,5.3,1.78,.96][type])
  const pitch=min(type===3?8:5.3,(23-2*Math.abs(offset))/Math.max(1,cols-1))
  for(let row=0;row<rows;row++){
   const n=shape==='vee'?min(cols,row+1):cols
   const spread=shape==='bend'?(1-Math.cos(row*.64))*-offset:0
   for(let j=0;j<n;j++){
    const dx=(j-(n-1)/2)*pitch
    const x=side*lane+offset+spread+dx+(rng()-.5)*.9
    const arrival=time+row*step+(shape==='arc'?Math.abs(dx)*.028:0)+rng()*.065
    const pace=v+rng()*.36
    const z=arrival*speed+cap*pace/(speed+pace)
    enemy(x,z,type,pace,hp)
   }
  }
 }

 // The next centre wave leaves time to practise switching back from the gun.
 group(10.1,0,5,6,g.level%2,5+Math.floor(difficulty*.28),0,.34,'arc')
 for(let i=0;i<count;i++){
  const wave=endless?'FPSTBLWA'[Math.floor(rng()*8)]:order[i]
  const start=10.5+i*stride
  const t=f=>start+stride*f, progress=(i+1)/count
  const scale=1+min(11,difficulty)*.065
  const hp=(5+progress*5)*(1+difficulty*.082)
  const extra=Math.floor(progress*2+difficulty*.16)
  const gun=endless?1+Math.floor(rng()*4):Number(weapons[i])
  const flank=(i+g.level)%2?1:-1
  // Supply lanes always keep their roles. Vary the spacing and the time
  // available after the last recruit to shoot the crate before it passes.
  const bonus=round(4+progress*2+min(11,difficulty)*.25)+(wave==='R'?3:wave==='B'?1:0)
  const n=wave==='R'||wave==='F'||wave==='P'?3:2
  const first=wave==='W'?.30:wave==='L'?.35:wave==='B'?.18:.10
  for(let j=0;j<n;j++){
   const gain=Math.floor(bonus*(j+1)/n)-Math.floor(bonus*j/n)
   gate(t(first+j*(n===3?.116:.145))*speed,gain)
  }
  const crateAt=wave==='R'?.94:wave==='T'?.78:wave==='B'?.75:.87
  const durability=round((155+progress*590)*scale*(wave==='R'?.74:1))
  crate(t(crateAt)*speed,gun,durability)

  switch(wave){
   case 'F': // Wedge followed by a broad second rank.
    group(t(.34),0,6,8+extra,0,hp,0,.32,'vee')
    group(t(.79),0,5,4+extra,1,hp,0,.29,'arc')
    break
   case 'P': // Two streams with a gap for a fast central column.
    group(t(.27),0,2,9+extra,1,hp,-8,.33)
    group(t(.34),0,2,9+extra,0,hp,8,.33)
    group(t(.69),0,3,7+extra,2,hp,0,.32,'vee')
    break
   case 'S': // Crossing rhythm, each pack runs straight along its lane.
    group(t(.18),1,4,4+extra,5,hp,0,.27)
    group(t(.39),0,4,8+extra,2,hp,-4*flank,.29,'bend')
    group(t(.63),-1,4,5+min(2,extra),5,hp,0,.29)
    group(t(.86),0,4,4,0,hp)
    break
   case 'T': // Heavy front line, open space, then escorts.
    group(t(.29),0,3,2,3,hp*1.4,0,.56)
    group(t(.52),0,6,8+extra,1,hp,0,.32,'arc')
    group(t(.78),-1,3,3,0,hp)
    break
   case 'L': // Staggered outer packs, with a clear corridor between them.
    group(t(.055),-1,4,3,0,hp)
    group(t(.23),1,5,5+extra,4,hp,0,.29,'arc')
    group(t(.53),0,4,10+extra,0,hp,4*flank,.32,'bend')
    group(t(.82),-1,4,4,1,hp)
    break
   case 'W': // A short three-lane interception, then a dense centre.
    for(const side of [-1,0,1])group(t(.05),side,5,3,0,hp)
    group(t(.45),0,6,10+extra,1,hp,0,.31,'vee')
    group(t(.83),0,3,3,3,hp,0,.49)
    break
   case 'A': // Alternating heavy and fast ranks.
    group(t(.17),1,3,3,3,hp,0,.48)
    group(t(.28),0,5,6+extra,5,hp,0,.29,'arc')
    group(t(.59),-1,5,6,2,hp,0,.31,'vee')
    group(t(.74),0,3,4,3,hp,0,.46)
    break
   case 'B': // Elite column behind its vanguard.
    group(t(.25),0,6,6+extra,0,hp,0,.32,'arc')
    group(t(.63),0,3,4,3,hp*1.6,0,.56)
    group(t(.72),-1,4,4+min(2,extra),4,hp,0,.28)
    break
   case 'R': // Recovery stretch with extra recruits and a lighter crate.
    group(t(.46),0,5,8+extra,0,hp*.85,0,.38,'vee')
    break
  }
 }
 g.finish=round(seconds*speed)
 g.items.sort((a,b)=>a.z-b.z)
 g.active=[];g.cursor=0;g.admit()
}
