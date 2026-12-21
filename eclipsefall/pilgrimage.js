// Only physical obstructions alter walkability. An optional task can make a path
// safer or weaken a later boss, without sealing every exit in the realm.
const en=globalThis.document?.documentElement?.lang?.startsWith('en')
export const tr=(zh,english)=>en?english:zh
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,a.y-b.y)
export function layout(M){
 const F=M.fixtures=[],Z=M.zone
 function place(id,kind,x,z,layer,stage,options={}){
   const o={id,kind,x,z,y:layer*6,layer,stage,dx:0,dz:-1,w:0,turn:0,done:false,delay:0,...options}
   F.push(o);return o
 }
 if(Z===2){
   place('flood','sluice',32,15,0,0,{dx:-1,dz:0})
   M.span=place('raft','bridge',41,-10,0,0,{dx:1,dz:0,w:8,len:6})
   place('shutter','door',2.5,-41,1,1,{w:5,ambush:true})
 }else if(Z===3){
   place('jade','antidote',-49,8,2,0)
   place('fog1','mist',-39,-41,1,0,{r:8})
   place('fog2','mist',29,-19,0,1,{r:8.6})
   place('bone','key',-3,-56,1,1)
   place('vault','door',30,-42,1,1,{dz:1,w:8})
 }else if(Z===4){
   place('bolt','door',-40,-15,0,0,{w:6,reverse:true})
   place('draft','lever',1,-21,0,0,{dz:1})
   place('valve','lever',24,-14,0,1)
 }else if(Z===5){
   place('shadow','dial',2,-22,0,0)
   place('dusk','sun',-16,-112,1,1)
   place('dawn','sun',54,-89,1,1)
 }
 M.shutters=F.filter(o=>o.kind==='door')
 for(const o of F)if(o.ambush){
   M.spawns.push({kind:14,stage:o.stage,x:2,z:-44,layer:o.layer,y:o.y,id:301,face:Math.PI,ambush:o.id})
 }
}
export function pilgrimage(g,fx){
 const {M,S,p}=g,F=M.fixtures,Z=S.zone
 const book=S.pilgrimage??={},flags=book[Z]??={}
 const save=()=>fx('save'),say=t=>fx('say',t)
 const owned=id=>flags[id]===true
 const oldOpen=S.anchor?.x===M.gates[S.stage]?.camp.x&&S.anchor?.z===M.gates[S.stage]?.camp.z
 if(oldOpen||S.stage>0){
   // A player who already earned a fog-gate checkpoint keeps it.
   if(Z===2)flags.flood=true
   if(Z===4)flags.draft=true
   if(Z===5)flags.shadow=true
   if(Z===3&&(S.stage===2||S.stage===1&&oldOpen))flags.vault=flags.bone=true
 }
 const bearing=[tr('北','N'),tr('东','E'),tr('南','S'),tr('西','W')]
 const locked=[null,null,'flood',null,'draft','shadow'][Z]
 g.sealed=i=>!!(locked&&i===0&&!owned(locked))
 g.inscription=()=>[null,null,tr('水干舟沉，红灯下有闸。','A dry bed. A sluice among lanterns.'),null,tr('炉压未泄。沿铁渠寻红轮。','Pressure high. Find the red wheel by the channel.'),tr('日出东方，晷影指向何方？','The sun rises in the east. Where does the shadow fall?')][Z]
 g.rumour=()=>{
   if(g.sealed(S.stage))return g.inscription()
   if(Z===3&&S.stage===0&&!owned('jade'))return tr('矿工从西边的岔洞带回青石，才敢下井。','Miners took green stone from the western spur before descending.')
   if(Z===3&&S.stage===1&&!owned('bone'))return tr('守墓人将钥匙带进石棺长厅南面的侧室。','The keeper took his key to the alcove south of the sarcophagi.')
   if(Z===4&&S.stage===1&&!owned('valve'))return tr('下层还有一道泄压阀。','A relief valve remains downstairs.')
   if(Z===5&&S.stage===1)return tr('星桥两座金像，替王座守着日核。','Two idols on the star bridge guard the throne’s suns.')
   return ''
 }
 function sync(){
   for(const o of F){
     o.done=owned(o.kind==='bridge'?'flood':o.kind==='mist'?'jade':o.id)
     if(o.kind==='dial')o.turn=o.done?3:flags.angle||0
   }
   for(const v of M.vents)v.off=!!(v.y===0&&v.x<10?owned('draft'):owned('valve'))
   g.idols=Number(owned('dawn'))+Number(owned('dusk'))
 }
 sync()
 for(const e of g.enemies)if(e.ambush&&!owned(e.ambush)){e.sleeping=true;e.gone=true;e.hp=0}
 function prompt(o){
   switch(o.kind){
     case 'door':return o.reverse?tr('推门','Push door'):o.ambush?tr('开启祠门','Open shrine'):tr('开启墓门','Open crypt')
     case 'sluice':return tr('扳动水闸','Raise sluice')
     case 'antidote':return tr('拾取解毒石','Take curestone')
     case 'key':return tr('拾取骨钥匙','Take bone key')
     case 'lever':return tr('转动泄压轮','Bleed pressure')
     case 'dial':return tr('转动晷针','Turn dial')+' · '+bearing[o.turn]
   }
 }
 function near(o){
   const d=distance(o,p)
   if(o.kind==='door'){
     const a=(p.x-o.x)*o.dx+(p.z-o.z)*o.dz
     if(Math.abs(a)>2.35||Math.abs(p.y-o.y)>.4||Math.abs((p.x-o.x)*o.dz-(p.z-o.z)*o.dx)>o.w/2)return false
     return g.clearPath(p,{...o,x:o.x+Math.sign(a)*o.dx*.42,z:o.z+Math.sign(a)*o.dz*.42})
   }
   return d<=2.8&&g.clearPath(p,o)
 }
 g.offer=()=>{
   for(const o of F)if(!o.done&&o.stage<=S.stage&&prompt(o)&&near(o)){
     g.interact={type:'mechanism',obj:o,label:prompt(o)};break
   }
 }
 g.useFixture=o=>{
   if(!o||o.done||!near(o)||g.boss)return
   const {id,kind}=o
   if(id==='bolt'&&p.z>o.z){say(tr('门闩在另一侧，无法从此处开启。','Barred from the other side.'));fx('guard',p);return}
   if(id==='vault'&&!owned('bone')){say(tr('锁孔里有骨屑。钥匙不在这里。','Bone dust in the lock. The key lies elsewhere.'));fx('guard',p);return}
   if(id==='shadow'){
     flags.angle=(o.turn+1)%4
     fx('lever',o)
     if(flags.angle!==3){
       sync();save();say(bearing[o.turn]+'  ·  '+g.inscription());g.offer();return
     }
   }
   flags[id]=true
   if(id==='flood')M.span.delay=1.2
   if(kind==='door')o.delay=.55
   sync();save();fx(id==='shadow'?'align':kind,o)
   const texts={
     flood:tr('引水入川，渡台浮起。','Water fills the channel. The ferry rises.'),
     jade:tr('解毒石入手 · 墓瘴消散','Curestone taken · The miasma clears'),
     bone:tr('骨钥匙入手 · 刻着下行的石阶','Bone key · Engraved with a descending stair'),
     vault:tr('骨锁已开','The bone lock gives way'),
     bolt:tr('已从内侧拔下门闩','The iron bolt slides free'),
     draft:tr('炉压消退，熔炉门已开。','Pressure released. The furnace opens.'),
     valve:tr('锻锤高台停止喷火','The jets above fall silent'),
     shadow:tr('晷影归位，外环封印已解。','The shadow aligns. The outer ring opens.')
   }
   if(o.ambush){fx('trap',o);o.spring=true}
   else if(texts[id])say(texts[id])
   g.interact=null
 }
 g.shatterIdols=touches=>{
   for(const o of F)if(o.kind==='sun'&&!o.done&&S.stage===1&&touches(o,.4)){
     flags[o.id]=true;sync();save();fx('burst',o);fx('align',o);p.hit=true
     say(tr('金像碎裂 · 王座失去一枚日核','Idol broken · The throne loses a sun'))
   }
 }
 g.stepFixtures=(dt,poison)=>{
   let exposed=false
   for(const o of F){
     if(o.delay>0)o.delay=Math.max(0,o.delay-dt)
     if(o.spring&&o.delay<=0){
       o.spring=false
       const e=g.enemies.find(e=>e.ambush===o.id)
       if(e&&S.stage===o.stage){
         const side=p.z>o.z?-1:1
         Object.assign(e,{hp:e.maxhp,x:o.x,z:o.z+side*1.85,gone:false,sleeping:false,time:0,action:'idle',alert:true,wait:0,yaw:side<0?Math.PI:0,idx:0})
         e.follow='rush';e.poise=2
       }
     }
     if(o.kind==='mist'&&!o.done&&Math.abs(o.y-p.y)<1.5&&distance(o,p)<o.r)exposed=true
   }
   if(exposed&&!g.boss){
     if(!g.miasma){say(tr('墓瘴侵蚀 · 青石可解','Miasma · Seek the green stone'));fx('warning',p)}
     g.miasma=(g.miasma||0)+dt
     if(g.miasma>=2){g.miasma=.55;poison()}
   }else g.miasma=0
 }
}
