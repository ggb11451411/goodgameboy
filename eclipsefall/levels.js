import {layout} from './pilgrimage.js?v=hearth10'
// World units are metres. Grid coordinates denote a tile's northwest corner.
// Each plan has its own footprint, stair wells, landmarks and encounter order.
export const H=6
const loc=(x,z,layer=0)=>({x,z,layer,y:layer*H})
const key=(x,z,h)=>x+256*z+65536*h
const N=[0,-1],E=[1,0],S=[0,1],W=[-1,0]
const floors=[
 [['地牢与庭院','Yard & gaol'],['城墙与主堡','Ramparts']],
 [['底层货舱','Hold'],['中层炮甲板','Gun deck'],['露天甲板','Weather deck']],
 [['枫川洲','River isles'],['山上神域','Sacred ridge']],
 [['地底墓湖','Sunken graves'],['石棺回廊','Ossuary'],['矿井上缘','Mine rim']],
 [['铸铁渠','Cast channels'],['锻锤高台','Hammer floor']],
 [['星轨外环','Outer orbit'],['断裂星桥','Star bridge'],['天穹内殿','Sanctum']]
]
export function mapFor(zone){
 const tiles=new Map(),stairs=[],labels=[],gates=[],shrines=[],spawns=[],marks=[],treasures=[],urns=[],vents=[]
 const M={zone,stairs,labels,gates,shrines,spawns,marks,treasures,urns,vents,floors:floors[zone]}
 let layer=0,stage=0
 const deck=h=>layer=h
 const pt=(x,z)=>loc(x,z,layer)
 function fill(x1,z1,x2,z2,on=true,filter=null){
   for(let x=x1;x<x2;x++)for(let z=z1;z<z2;z++){
     if(filter&&!filter(x+.5,z+.5))continue
     const id=key(x,z,layer)
     if(on)tiles.set(id,{x,z,layer})
     else tiles.delete(id)
   }
 }
 function hole(a,b,c,d){fill(a,b,c,d,false)}
 function oval(x,z,r,s=r,on=true){fill(x-r,z-s,x+r,z+s,on,(u,v)=>((u-x)/r)**2+((v-z)/s)**2<=1)}
 function road(w,...path){
   for(let i=1;i<path.length;i++){
     const [x,z]=path[i-1],[u,v]=path[i],a=u-x,b=v-z
     const r=Math.ceil(w*.5)
     fill(Math.min(x,u)-r,Math.min(z,v)-r,Math.max(x,u)+r,Math.max(z,v)+r,true,(X,Z)=>{
       const f=Math.min(1,Math.max(0,((X-x)*a+(Z-z)*b)/(a*a+b*b)))
       return (x+a*f-X)**2+(z+b*f-Z)**2<=w*w*.25
     })
   }
 }
 function arc(x,z,r,a,b,w){
   const path=[]
   for(let i=0;i<=40;i++){
     const t=(a+(b-a)*i/40)*Math.PI/180
     path.push([Math.round(x+r*Math.cos(t)),Math.round(z+r*Math.sin(t))])
   }
   road(w,...path.filter(([x,z],i)=>!i||x!==path[i-1][0]||z!==path[i-1][1]))
 }
 function stair(x,z,dir,len=14,w=4){stairs.push({...pt(x,z),dx:dir[0],dz:dir[1],len,w})}
 function label(x,z,zh,en){labels.push({...pt(x,z),zh,en})}
 function start(x,z,face=N){M.start={...pt(x,z),yaw:Math.atan2(face[0],-face[1])}}
 function exit(x,z){M.exit=pt(x,z)}
 function rest(x,z){shrines.push({...pt(x,z),stage})}
 function m(kind,x,z,face=S,seal=false){
   const ids=[[1,5],[2,3,8,9],[2,3,9,10],[2,3,9,10],[2,3,10,11],[2,3,10,11]]
   const seq=spawns.filter(o=>o.key&&o.stage===stage).length
   const id=seal?ids[zone][stage*(zone?2:1)+seq]:100+spawns.length
   spawns.push({...pt(x,z),stage,id,kind,face:Math.atan2(face[0],-face[1]),key:seal})
 }
 function seal(k,x,z,face){m(k,x,z,face,zone<2)}
 function pack(...pack){for(const a of pack)m(...a)}
 function relic(x,z){treasures.push({...pt(x,z),id:zone*2+treasures.length})}
 function lore(x,z){marks.push({...pt(x,z),id:zone*2+marks.length})}
 function trial(x,z,dir=N){
   const fire={...pt(x+2,z),stage,respawn:{...pt(x+1,z+1.95),yaw:0}}
   M.bell={...pt(x,z),stage,active:false,lit:false,fire}
   m([14,15,13,16,14,15][zone],x+dir[0]*3,z+dir[1]*3);spawns.at(-1).warden=true
 }
 function oven(x,z,r,offset){vents.push({...pt(x,z),r,offset})}
 function pots(...list){for(const [x,z,rich] of list)urns.push({...pt(x,z),rich:!!rich,id:zone*100+urns.length,broken:false})}
 // Only the visible threshold and the far exit grille seal a fight. No global
 // X/Z progression cuts across other rooms, even directly above the arena.
 function arena(cx,cz,enter,leave){
   const [dx,dz]=enter,[u,v]=leave
   hole(cx-13,cz-13,cx+13,cz+13)
   // Fit each arena to its structure. The gate throats remain six metres wide.
   fill(cx-12,cz-12,cx+12,cz+12,true,(x,z)=>{
     const a=Math.abs(x-cx),b=Math.abs(z-cz),r=Math.hypot(a,b)
     if(zone===0)return stage?a<8||b<7:a+b<18
     if(zone===1)return stage||a<9||b<6
     if(zone===2)return stage?(a/12)**2+(b/9.5)**2<1:a+b<17
     if(zone===3){
       const t=Math.atan2(z-cz,x-cx)
       return r<11.64+.9*Math.sin(5*t+stage*3)+.62*Math.cos(3*t)
     }
     if(zone===4)return stage?a<7||(b>2&&b<9):b<8||a<5
     return stage?r<12.14:Math.max(a,b)<10||a+b<=16
   })
   const entrance=pt(cx-dx*12,cz-dz*12),out={...pt(cx+u*12,cz+v*12),dx:u,dz:v,w:6}
   for(const [q,a,b] of [[entrance,-dx,-dz],[out,u,v]]){
     fill(q.x-3,q.z-3,q.x+3,q.z+3)
   }
   // The brazier sits at the centre. Revive beside the sword, facing the way out.
   const respawn={...pt(cx-u-1.8*v,cz-v+1.8*u),yaw:Math.atan2(u,-v)}
   const fire={...pt(cx,cz),stage:stage+1,respawn}
   gates.push({...entrance,stage,dx,dz,w:6,cx,cz,out,fire,respawn})
   m(zone*2+stage+1,cx+dx*3,cz+dz*3,[-dx,-dz]);stage++
 }
 if(zone===0){
   // The prison keep. The west stair doubles back over the first courtyard.
   start(0,24);rest(-2.91,22.9);shrines[0].hearth=true
   fill(-5,18,5,30);fill(-2,7,2,19);fill(-7,-7,7,7);fill(-3,-10,3,-6)
   fill(-14,-31,14,-8);oval(0,-19,3,3,false)
   fill(10,-19,19,-14);fill(16,-25,31,-10)
   fill(-18,-16,-11,-10);fill(-36,-17,-16,-5);fill(-36,-25,-27,-14)
   hole(-31,-15,-26,-12);hole(-35,-11,-32,-9)
   fill(-31,-26,-19,-20);stair(-23,-11,N,14,6)
   label(0,-14,'枯井庭院','Dry well');label(-29,-8,'囚塔','Gaol')
   pack([13,.8,1.2,N],[13,-3,-12],[15,4,-22],[14,-8,-25,E],[13,16,-16,W],[15,-19,-10,E],[13,-30,-17],[14,-32,-22])
   trial(24,-17,N);relic(27,-23);lore(-34,-7);seal(15,-18,-13,E)
   pots([2.27,21.36,1],[2.94,21.12],[-1.11,14.4],[-3.25,2.3],[-4,2.45,1],[10,-12],[-11,-28,1],[-31,-20],[21,-21])
   deck(1);fill(-30,-32,-17,-25);fill(-22,-30,10,-24);fill(-1,-35,12,-24);fill(1,-48,11,-31)
   hole(1,-37,4,-33);label(-11,-27,'破晓城垛','Battlements')
   pack([13,-16,-27,W],[15,-5,-28,W],[14,8,-32]);pots([-27,-30,1],[-4,-25])
   fill(14,-63,33,-57);fill(24,-66,34,-55)
   arena(6,-58,N,E)
   m(13,29,-60,W);lore(32,-64)
   deck(0);stair(29,-41,N,14,6)
   fill(24,-41,34,-30);fill(28,-38,55,-30);fill(50,-59,57,-32)
   fill(24,-59,34,-39);fill(31,-59,53,-52);fill(53,-50,60,-42)
   fill(39,-55,44,-35);hole(39,-50,44,-40)
   fill(60,-32,74,-22);fill(50,-31,63,-26)
   seal(16,44,-56,W)
   pack([15,31,-35,N],[13,35,-55],[14,50,-34,W],[15,52,-51,S],[13,56,-28,W],[16,65,-27,W],[14,71,-25,W])
   relic(72,-30);label(41,-54,'蔷薇回廊','Cloister');pots([26,-33],[37,-36],[55,-54,1],[70,-30])
   fill(80,-50,93,-42);arena(70,-46,E,E);exit(89,-46)
 }else if(zone===1){
   // A single ship's tapered outline, three distinct bulkhead plans.
   for(let i=0;i<3;i++){
     deck(i)
     for(let z=-76;z<24;z++){
       const r=z< -58?Math.max(3,14+Math.floor((z+58)/1.55)):z>=18?14-Math.floor((z-17)/2):14
       fill(-r,z,r,z+1)
     }
   }
   function bulk(z,...ports){hole(-14,z,14,z+1);for(let x of ports)fill(x-2,z,x+2,z+1)}
   function cargo(a,b){hole(-14,a,-10,b);hole(10,a,14,b)}
   deck(0);start(-5,19);rest(-9,17)
   bulk(12,-6);bulk(2,6);bulk(-9,-8,8);bulk(-25,-7);bulk(-44,6);bulk(-58,0)
   cargo(-18,-11);cargo(-42,-35)
   hole(-4,-21,5,-13);hole(-5,-34,2,-28);hole(-11,-55,-4,-49)
   stair(-7,-30,N,14,4)
   label(5,7,'压舱室','Bilge');label(5,-31,'龙骨','Keel');label(0,-62,'破舱','Breach')
   pack([13,-6,7,N],[15,6,-3],[13,-6,-18],[16,8,-19],[14,-1,-26],[13,6,-46],[15,1,-55],[16,0,-65])
   seal(14,6,-36);relic(0,-69);lore(9,14);trial(1,-52,N)
   pots([-8,9],[7,10,1],[-4,-7],[7,-16],[-2,-23,1],[4,-33],[7,-54],[3,-59,1])
   deck(1)
   cargo(-53,-46);cargo(-1,6);bulk(-49,6);bulk(9,-7,7)
   // The sealed cannon room occupies the full beam of the hull.
   hole(-14,-30,14,-29);hole(-14,-5,14,-4)
   fill(-3,-30,3,-29);fill(-3,-5,3,-4)
   hole(-14,-29,-12,-5);hole(12,-29,14,-5)
   seal(15,8,-52);pack([16,8,-34,W],[13,-4,-45],[14,0,-61],[13,1,-69])
   label(5,-45,'艏炮列','Bow guns');lore(1,-69);pots([8,-54,1],[4,-39])
   arena(0,-17,S,S)
   stair(6,18,N,14,4);seal(13,-6,17,N)
   pack([14,6,2,N],[15,-6,8,N]);pots([3,16,1],[-4,5])
   deck(2)
   hole(-12,-22,-4,-16);hole(1,-14,8,-7);hole(6,-27,11,-22)
   bulk(-30,0);bulk(-56,0);hole(-14,-55,-12,-30);hole(12,-55,14,-30)
   pack([13,-8,11],[16,8,-5],[15,-7,-11],[14,1,-19],[13,-8,-25])
   seal(14,-6,-23);relic(-9,19);pots([-8,15],[5,-6,1],[-9,-13],[0,-25])
   label(-6,11,'舵轮台','Helm');label(-5,-23,'折帆','Torn sails')
   arena(0,-43,N,N);exit(0,-70)
   for(let i=0;i<3;i++){deck(i);for(let z of [8,-38])hole(-2,z-2,2,z+2)}
 }else if(zone===2){
   // Water divides a chain of low islands. A broad ford and a pair of
   // stepping bridges lead to the same sanctuary by different banks.
   start(0,16);rest(-4,14)
   oval(0,13,9,8);road(7,[0,15],[0,-3]);oval(0,-4,12,11)
   oval(28,-10,11,10);oval(30,14,9,7);oval(39,2,5)
   road(5,[6,14],[21,14],[28,11],[32,5],[28,-9])
   road(5,[7,-7],[15,-10],[23,-9]);road(4,[33,11],[39,2],[32,-6])
   road(7,[32,-10],[50,-10]);oval(14,-24,7,6);road(4,[13,-9],[14,-24])
   oval(-14,-20,8);road(5,[-6,-11],[-14,-20])
   hole(38,-14,44,-6)
   trial(-14,-20);relic(16,-26);lore(33,16)
   pack([13,2,2],[15,-5,-7],[16,11,-9,W],[13,19,14,W],[14,30,7],[15,29,-3],[13,39,3],[14,15,-24],[16,36,-11,W])
   seal(13,3,-10);seal(15,28,15,W)
   pots([6,14],[0,-11,1],[10,-23],[24,12],[34,-7,1])
   label(-3,-4,'红叶渡','Red ford');label(30,9,'灯市','Lantern pier')
   road(6,[61,-16],[61,-42]);oval(60,-43,13,11)
   arena(61,-10,E,N)
   road(6,[48,-43],[52,-43]);stair(46,-43,W,14,6)
   oval(76,-58,8);road(5,[66,-49],[76,-58])
   seal(14,75,-58);pack([15,61,-33],[16,54,-49],[14,64,-45])
   label(62,-43,'洗剑池','Mirror pool');lore(80,-61);pots([65,-36],[73,-59,1])
   deck(1);oval(24,-44,11,9)
   road(6,[26,-47],[20,-55],[11,-55],[4,-52],[-10,-52])
   road(5,[22,-40],[14,-32],[3,-33],[1,-52]);oval(11,-33,8,6)
   oval(18,-70,9,7);road(5,[19,-54],[18,-70])
   pack([13,22,-50,E],[15,10,-55,E],[16,3,-40],[14,10,-33],[15,18,-64])
   seal(16,17,-71);relic(7,-30);label(16,-50,'鸟居参道','Torii path')
   fill(-43,-56,-29,-48);arena(-19,-52,W,W);exit(-40,-52)
 }else if(zone===3){
   // Vertical corkscrew into a sinkhole. The destination is below the entrance.
   deck(2);start(0,15);rest(3,12)
   oval(0,12,10,9);arc(0,-30,40,88,153,8)
   oval(-23,3,10,8);oval(-38,-12,9,9)
   road(5,[-17,6],[-21,21],[-34,21],[-37,9],[-38,-11])
   oval(-29,19,8,7);oval(-46,7,7,8);road(4,[-38,9],[-46,7])
   label(-21,7,'坠星矿井','Mine shaft');label(-38,-10,'悬棺','Hanging tomb')
   pack([15,-11,9,E],[14,-23,8],[13,-29,19],[16,-37,3],[14,-34,-10,E],[15,-42,-11])
   seal(16,-46,7,E);lore(-26,22);pots([-4,15],[-24,6,1],[-40,10])
   deck(1);stair(-39,-32,S,14,6)
   oval(-39,-40,10,9);road(7,[-39,-40],[-34,-51],[-24,-51],[-24,-58])
   oval(-55,-51,8);road(4,[-45,-44],[-54,-50])
   trial(-54,-51);relic(-58,-55);seal(15,-40,-44)
   pack([13,-32,-42],[16,-35,-50,E]);pots([-45,-40],[-53,-47,1])
   road(6,[-14,-69],[13,-69],[30,-53])
   arena(-24,-69,N,E)
   oval(10,-68,10,8);oval(30,-52,10)
   road(4,[0,-69],[0,-53],[12,-45],[29,-51]);oval(0,-53,8,7)
   road(7,[30,-51],[30,-40]);label(6,-64,'石棺长厅','Sarcophagi')
   pack([13,-4,-70,W],[15,10,-71],[16,21,-61,W],[14,27,-53],[13,12,-45,W])
   seal(14,2,-54);lore(-4,-51)
   deck(0);stair(30,-26,N,14,6)
   oval(30,-19,10,9);road(6,[30,-17],[26,-6],[11,-6])
   arc(0,-30,18,-96,49,5);road(4,[28,-20],[15,-20]);oval(0,-48,8)
   relic(0,-50);seal(16,13,-41,S);pack([15,29,-17],[14,21,-5],[13,18,-27],[13,1,-44],[16,33,-14])
   label(26,-13,'沉墓湖','Tomb lake');pots([33,-19,1],[15,-39],[-2,-47])
   fill(-4,4,4,23);arena(0,-6,W,S);exit(0,17)
 }else if(zone===4){
   // Foundry. Pressure jets cycle along segmented foundry decks.
   start(-40,10);rest(-44,9);fill(-48,-14,-32,16)
   road(6,[-40,-8],[-40,-38],[-8,-38])
   fill(-49,-48,-31,-30);fill(-31,-43,-14,-33)
   fill(-34,3,-17,11);fill(-27,-23,-19,11);fill(-39,-26,-16,-19)
   road(5,[-23,-21],[-23,-38]);fill(-12,-25,6,-15)
   fill(-13,-24,-6,-18);fill(-20,-23,-9,-18)
   fill(-6,-16,4,4);fill(-19,0,5,10)
   fill(-6,7,8,22)
   label(-40,-34,'风箱房','Bellows');label(-22,-7,'泄压渠','Steam line')
   seal(14,-43,-42);seal(16,0,-19)
   pack([13,-40,0],[15,-23,5,W],[14,-21,-14],[16,-41,-23],[15,-34,-37,W],[13,-24,-41],[13,0,1],[15,-4,-16],[16,4,15])
   for(const [x,z,d] of [[-40,-18,0],[-23,-3,2],[-23,-9,3],[-29,-38,1],[-1,-8,2.4]])oven(x,z,2.35,d)
   trial(0,15);relic(5,18);lore(-45,-32);pots([-35,11],[-18,5,1],[-43,-42],[1,20])
   road(6,[7,-38],[39,-38]);fill(19,-48,35,-27)
   arena(0,-38,E,E)
   fill(20,-34,31,-12);fill(23,-21,41,-12)
   fill(33,-28,40,-15);fill(31,-47,43,-36)
   stair(38,-34,E,14,6);fill(35,-38,38,-30)
   seal(13,25,-15,N);lore(22,-45)
   pack([14,23,-37,W],[16,31,-42],[15,35,-18,W],[13,25,-26,N]);pots([23,-39],[31,-45,1],[26,-19])
   oven(25,-22,2.3,1.5);oven(37,-38,2.25,.1)
   deck(1);fill(52,-43,64,-26);fill(52,-30,61,-2)
   fill(29,-10,57,-3);fill(22,-13,34,1);fill(21,-34,28,-8)
   fill(15,-41,34,-30);fill(60,-25,78,-18);fill(67,-33,81,-16)
   hole(68,-25,73,-20)
   seal(15,73,-29,W);relic(17,-38)
   pack([13,58,-34,W],[15,53,-24],[13,37,-7,E],[16,26,-14],[15,21,-38],[14,64,-22,W],[16,76,-17,N])
   label(24,-34,'废铸台','Slag loft');label(56,-22,'锻锤阵','Stamp mill')
   oven(56,-17,2.38,.7);oven(56,-12,2.38,2.4);oven(44,-6,2.4,0)
   fill(52,18,60,32);arena(56,8,S,S);exit(56,28)
 }else{
   // An orbital causeway folds around an empty centre. The throne is two
   // floors up, on the far side of the broken meridian.
   start(0,10);rest(4,8);oval(0,6,11,10)
   arc(0,-56,56,86,166,7);oval(-35,-13,10);oval(-52,-35,8)
   road(5,[0,7],[0,-19],[-22,-25],[-41,-25],[-47,-27])
   oval(0,-19,10);oval(-21,-24,8)
   road(6,[-56,-36],[-56,-45]);road(5,[-35,-12],[-35,-26])
   road(5,[0,-19],[19,-19],[32,-6]);oval(32,-6,9)
   label(-31,-12,'日晷','Sundial');label(0,-17,'断星台','Fallen star')
   pack([14,-10,-1,E],[16,-24,-6],[15,-33,-12],[13,-1,-9],[16,-18,-25,E],[15,12,-18,W],[14,-37,-26],[16,-52,-32,E],[13,28,-11,W])
   seal(15,0,-22);seal(14,-38,-11,E);trial(32,-6);relic(37,-10);lore(-26,-25)
   pots([4,12],[7,-18,1],[-20,-24],[-51,-32])
   fill(-60,-88,-52,-66);oval(-54,-85,10)
   arena(-56,-56,N,N)
   stair(-47,-87,E,14,6);pack([15,-54,-82],[16,-49,-89]);pots([-58,-82,1])
   deck(1);oval(-27,-89,10);road(6,[-28,-88],[-15,-107],[8,-111],[31,-102],[50,-87])
   oval(-15,-107,10);oval(12,-109,9);oval(49,-87,11)
   road(5,[-24,-89],[-10,-88],[3,-97],[21,-91],[29,-104]);oval(2,-96,7)
   road(7,[48,-86],[56,-74],[56,-53]);oval(55,-57,9)
   label(0,-94,'月食祭坛','Lunar altar');label(48,-77,'大星桥','Star bridge')
   seal(16,-15,-111);seal(15,50,-89,W)
   pack([13,-25,-91,W],[14,-12,-90,W],[16,8,-110,W],[15,20,-91,W],[13,30,-102],[16,57,-72,N],[14,50,-56,N])
   relic(13,-115);lore(2,-97);pots([-15,-103,1],[29,-100],[56,-77])
   stair(49,-56,W,14,6)
   deck(2);oval(29,-56,9);fill(12,-60,30,-52)
   pack([15,30,-59,E],[13,25,-53,E])
   fill(-5,-84,5,-67);arena(0,-56,W,N);exit(0,-80)
 }
 // Carve out the exact shaft on both connected floors. Leave only the correct
 // end open on each level, including where there's a third deck above it.
 const ports=new Set()
 for(const s of stairs){
   for(const top of [0,1]){
     deck(s.layer+top)
     for(let j=0;j<s.len;j++)for(let i=-s.w/2;i<s.w/2;i++){
       const x=s.x+s.dx*(j+.5)-s.dz*(i+.5),z=s.z+s.dz*(j+.5)+s.dx*(i+.5)
       tiles.delete(key(Math.floor(x),Math.floor(z),layer))
     }
     for(let i=-s.w/2;i<s.w/2;i++){
       const x=s.x+s.dx*s.len*top-s.dz*(i+.5),z=s.z+s.dz*s.len*top+s.dx*(i+.5)
       const X=Math.floor(x+s.dx*(top?.5:-.5)),Z=Math.floor(z+s.dz*(top?.5:-.5))
       tiles.set(key(X,Z,layer),{x:X,z:Z,layer})
       ports.add(key(x*2,z*2,layer))
     }
   }
 }
 layout(M)
 const edges=[]
 M.cells=Array.from(tiles.values());M.edges=edges
 for(const {x,z,layer:h} of M.cells){
   for(const [u,v,a,b] of [[0,0,1,0],[1,0,0,1],[1,1,-1,0],[0,1,0,-1]]){
     if(tiles.has(key(x+b,z-a,h))||ports.has(key(2*(x+u)+a,2*(z+v)+b,h)))continue
     if(M.span&&h===0&&!a&&(x+u===38||x+u===44)&&z+v+b*.5>=-14&&z+v+b*.5< -6)continue
     edges.push({x:x+u,z:z+v,dx:a,dz:b,layer:h})
   }
 }
 M.tile=(x,z,h)=>tiles.has(key(Math.floor(x),Math.floor(z),h))||
   !!(h===0&&M.span?.done&&!M.span.delay&&x>=38&&x<44&&z>=-14&&z< -6)
 return M
}
