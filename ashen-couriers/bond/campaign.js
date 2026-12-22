// The six deliveries in each row form one chapter.
export const lang=(zh,en)=>globalThis.document?.documentElement?.lang==='en'?en:zh
export const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
export const chapters=[
 ['破晓庭','Dawn Court','听钟人','Bell Keeper',0,11.8],
 ['熔铸井','Foundry','熔金巨像','Gilt Colossus',1,11.4],
 ['寒鸦塔','Rook Spire','白鸦王','The Pale Rook',4,11],
 ['双生廊','Twin Walks','镜面骑士','Glass Knight',2,10.7],
 ['逆潮港','Tide Harbour','搁浅者','The Stranded',0,10.3],
 ['风暴墙','Stormwall','雷火祭司','Storm Priest',3,10.1],
 ['血色磨坊','Red Mill','绞轮匠','Wheelwright',1,9.9],
 ['月蚀修院','Eclipse Abbey','噬月者','Moon Eater',4,9.6],
 ['无眠王都','Wakeful City','执灯王','Lantern King',2,9.35],
 ['余烬王座','Cinder Throne','断誓之王','Oathbreaker',5,9.1]
]
// Each letter identifies a traversal. Lower case paths mirror the
// approach and exchange the order of pressure plates and fork elevations.
export const book=[
 ['钟庭 · 初誓','Oath at the Belfry','DC'],
 ['悬河渡船','The Hanging Ferry','N'],
 ['崩裂长堤','The Breaking Causeway','I'],
 ['鸣钟接火','Chimes and Embers','GE'],
 ['逆风井','Up the Flue','US'],
 ['沉钟','Buried Bell','HqB'],
 ['第一炉','First Fire','AQ'],
 ['铸火接力','Forge Relay','eU'],
 ['双人鸣钟','Twin Toll','GsA'],
 ['压铸','Cast Iron','IqH'],
 ['凿穿余烬','Through Ash','CaN'],
 ['摇篮之火','Crucible','EuB'],
 ['乘风而起','Ride the Wind','UF'],
 ['岔枝','Forked Bough','iT'],
 ['渡空舟','Cross the Void','nC'],
 ['换岗','Change of Guard','GfJ'],
 ['掠影','Black Feathers','qES'],
 ['夜栖','Roost','YUB'],
 ['两岸','Two Banks','XE'],
 ['交错','Crossroads','gX'],
 ['护送魂火','Carry the Soul','YAh'],
 ['摇摆圣像','Swaying Idol','MqF'],
 ['界碑','Boundary','NI'],
 ['镜里的人','Reflections','KxB'],
 ['沉船渡口','Wreck Crossing','nL'],
 ['暗流','Undertow','Iy'],
 ['回潮','Spring Tide','pNe'],
 ['水门','Floodgate','CuLP'],
 ['高悬船锚','Weigh Anchor','YiQ'],
 ['铁船墓场','Ship Grave','GnB'],
 ['落雷','Thunderhead','TQ'],
 ['风口','Crosswind','uIt'],
 ['避雷针','Light Rod','eFXC'],
 ['雷池','Storm Basin','PNg'],
 ['密雨','Downpour','YtA'],
 ['塔顶风暴','Storm Eye','iOMB'],
 ['齿轮','Gears','RV'],
 ['悬摆','The Pendulum','Qap'],
 ['磨刀雨','Blade Rain','XiC'],
 ['交替刃','Counterturn','EfvH'],
 ['逆风轮','Headwinds','NpRT'],
 ['锈铁王冠','Rust Crown','gLQB'],
 ['追月','Moonchase','KmN'],
 ['暮祷','Vespers','kVq'],
 ['失重','Weightless','UgKvt'],
 ['暗面','Dark Side','YrkM'],
 ['窄门','Narrow Gate','WlEi'],
 ['举月','Moonrise','kUTB'],
 ['盲钟','Blind Bell','Owk'],
 ['双重禁制','Double Bind','QoxP'],
 ['烛光','Candlelight','eYlR'],
 ['护城河','Royal Moat','PiOv'],
 ['深夜行军','Night March','WTrNg'],
 ['不灭之灯','Watchfire','vEqB'],
 ['断剑','Broken Steel','RauKt'],
 ['悬王廊','High Court','pFXyO'],
 ['追魂','The Pursuit','IhGvK'],
 ['陨落双星','Falling Stars','KnrPW'],
 ['最后的誓言','Last Promise','eXtmUR'],
 ['归于一烬','One Ember','WqOYGB'],
]
export const rival=n=>(n-1)%6===5
export const chapter=n=>Math.floor((n-1)/6)
export const title=n=>lang(...book[n-1].slice(0,2))
export const region=n=>lang(...chapters[chapter(n)].slice(0,2))
export const enemy=n=>lang(...chapters[chapter(n)].slice(2,4))
export const floorAt=(l,t)=>{
 if(!l.freq)return l
 const f=Math.sin(l.freq*t+(l.phase||0))
 return {...l,x:l.x+(l.dx||0)*f,y:l.y+(l.dy||0)*f,z:l.z+(l.dz||0)*f}
}
export function route(n){
 const ch=chapter(n),spec=chapters[ch],plan=book[n-1][2]
 const blocks=[],trials=[],shards=[]
 function floor(x,y,z,w,d,kind='grass',extra={}){
   blocks.push({x,y,z,w,d,kind,...extra})
   return blocks.length-1
 }
 let base=floor(0,0,0,7.6,7)
 for(let i=0;i<plan.length;i++){
   const id=plan[i],key=id.toUpperCase(),flip=id===key?1:-1
   const {x:start,y:h}=blocks[base]
   const width=6.6,stage={key,start,y:h,base,flip,pads:[],spins:[],index:i}
   const stone=(x,y,z,w,d,kind,extra)=>floor(start+x,h+y,z*flip,w,d,kind,{part:i,...extra})
   const pad=(who,x,y,z)=>stage.pads.push({who,x:start+x,y:h+y,z:z*flip})
   const blade=(x,z,r,v)=>stage.spins.push({x:start+x,y:h,z:z*flip,r,speed:v*flip})
   const bridge=(x,y,z,w,d)=>stone(x,y,z,w,d,'wood',{gate:true})
   let end=15,rise=0
   switch(key){
    case 'N':{
     end=26+ch*.8
     stage.legs=3+Number(ch>=2)+Number(ch>=6)
     stage.moor=start+6.38;stage.travel=end-12.76
     stage.deck=stone(6.38,0,0,6.64,5.96,'wood',{barge:true})
     break
    }
    case 'I':{
     const count=4+Math.floor(ch/3)
     end=6.35+4.88*(count-1)+6.35;stage.run=end
     const routes=[[0,1.24,-.55,-1.28,0,1.3,.4],[1,-.86,-1,1.15,.5,-1.44,0],[-1,0,1.27,0,-1.26,0,1.37]]
     for(let j=0;j<count;j++){
       const x=6.35+4.88*j
       stone(x,j%2?.32:0,routes[n%3][j],4.08,4.85-ch*.095,'wood',{breakAt:x+4.63})
     }
     break
    }
    case 'G':{
     stage.bells=[]
     const count=2+(ch>=5?1:0)
     for(let j=0;j<count;j++)stage.bells.push(stone(7.3+6.45*j,.12*j,(j%2?-1:1)*(ch>=2?1.32:.48),6.13,6.21,'clock'))
     end=14.48+6.45*(count-1)
     break
    }
    case 'E':{
     const count=4+(ch>=4?1:0)
     end=19;stone(9.5,0,0,12.8,9.8,'clock')
     stage.beacons=Array.from({length:count},(_,j)=>({
       x:start+4.64+j*9.47/(count-1),y:h,z:flip*(j%2?-1:1)*(1.78+((n+j*2)%4)*.48),who:(j+n+Number(flip<0))%2
     }))
     break
    }
    case 'U':
     end=18.45;rise=2.68
     stone(6.81,0,-.64,4.56,4.95,'clock',{vent:true})
     stone(12.32,rise,1.06,4.37,4.32,'wood')
     break
    case 'Q':
     end=18.6
     stage.x=start+9.3;stage.speed=1.12+ch*.052;stage.offset=flip*n*.72
     stone(9.3,0,0,12.34,4.52,'wood',{pendulum:true})
     break
    case 'Y':
     end=22;stage.length=15.8;stage.waves=ch>6?3:2
     stone(11,0,0,15.82,9.3,'clock',{procession:true})
     break
    case 'D':
     pad(0,1.35,0,1.85);pad(1,1.35,0,-1.85)
     bridge(7.6,0,0,8.9,3.62)
     break
    case 'J':
     end=17.5
     stone(6.4,.35,1.45,3.55,4.1)
     stone(11.45,.68,-1.25,3.6,4.28)
     break
    case 'A': // Only the long dash clears the first span from its marked lip.
     end=16.6
     stone(10.25,.18,1,4.2,4.2,'sun',{owner:0})
     pad(0,9.42,.18,.98)
     bridge(8.56,0,-1.75,10.96,2.16)
     break
    case 'F':
     end=14.45;rise=1.36
     stone(7.1,2.38,-1.22,4.02,4.12,'moon',{owner:1})
     pad(1,6.77,2.38,-1.23)
     bridge(5.43,.7,2.02,3.68,2.39);bridge(9.11,1.36,2.02,3.67,2.39)
     break
    case 'H':
     end=11.74
     pad(flip>0?0:1,2.13,0,0);pad(flip>0?1:0,9.6,0,0)
     bridge(5.87,0,0,5.62,2.5)
     break
    case 'S': case 'X': case 'K':
     end=key==='X'?22:17.55
     for(let side of [1,-1]){
       const who=side>0?0:1,elev=who?(key==='K'?.52:1.93):.17
       const lane=(x,y,z)=>stone(x,y,z,3.92,3.45,who?'moon':'sun',{owner:who})
       lane(6.5,elev,side*2.5)
       const z=(key==='X'?-1:1)*side*(key==='S'?2.7:2.49)
       lane(end-6.39,elev,z)
       pad(who,end-6.39,elev,z)
     }
     if(key==='X')stone(11,1,0,3.35,5,'clock')
     if(key==='K'&&flip<0)stage.pads.reverse()
     break
    case 'C': case 'M': case 'O':
     end=16
     stone(8,0,0,7.25,8.2,'clock')
     stage.eye={x:start+8,y:h+1,z:0}
     if(key==='O')blade(8,0,2.55,1.45)
     break
    case 'L':
     end=19
     stone(6.72,.15,0,3.7,3.73,'wood',{dz:2.22,freq:1.21+ch*.048})
     stone(12.3,.3,.35,3.73,3.3,'wood',{dz:-1.87,freq:1.37+ch*.043})
     break
    case 'P':
     end=18.2
     stone(6.62,.15,0,3.87,4.2,'wood',{dx:.97,freq:1.35,phase:flip})
     stone(11.98,.71,0,3.91,3.4,'wood',{dy:.66,freq:1.56,phase:flip*1.45})
     break
    case 'V': case 'R':
     end=key==='V'?15.4:21.94
     stone(7.7,0,0,6.48,6.5,'clock')
     blade(7.7,0,3.19,1.18+ch*.066)
     if(key==='R'){
       stone(14.28,0,-.68,5.98,6,'clock')
       blade(14.28,-.68,2.98,-1.48-ch*.071)
     }
     break
    case 'T':
     end=22
     for(let q=0;q<3;q++)stone(6.24+4.76*q,q%2?.45:0,q%2?-1.1:1.15,3.74,4.1,'clock',{storm:(q*1.21+n*.38)%4.5})
     break
    case 'W':
     end=20.5
     stone(6.4,0,1.42,3.82,3.46,'clock')
     stone(10.3,.77,0,3.02,3.26,'wood',{dz:1.1,freq:1.7})
     stone(14.2,0,-1.42,3.82,3.46,'clock')
     break
    case 'B':
     end=23
     stage.eye={x:start+10.65,y:h+1,z:0}
     stone(10.65,0,0,12.2,10.76,'clock')
     stage.hits=ch===9?5:ch>4?4:3
     bridge(18.2,0,0,3.5,5.3)
     break
    default:throw Error('Unknown path '+id)
   }
   const final=i===plan.length-1
   stage.exit=floor(start+end,h+rise,0,width,6.65,final?'post':'grass',{save:true})
   stage.edge=start+end-width/2
   trials.push(stage)
   base=stage.exit
 }
 // Each seal is a purposeful detour near a stable landing. The third is earned
 // for completing a stage without a shared death.
 for(const [side,idx] of [[-1,0],[1,trials.length-1]]){
   const seg=trials[idx],p=blocks[seg.exit]
   shards.push({x:p.x-.93,y:p.y+1,z:seg.flip*(side*2.71)})
 }
 const skyline=n===2?4:n===3?6:n===4?7:n===5?2:ch
 return {n,ch,skyline,blocks,trials,shards,theme:[0,1,4,3,2,3,5,4,2,5][skyline],limit:spec[5],grace:ch<2?2.35:ch<7?1.98:1.68}
}

// An undelivered letter is opened at the end of each flight.
const mail=[
 ['守钟人','Bell keeper','城里最后一声钟响时，妹妹还在桥的另一头。她说会等我，哪怕等成一尊石像。','My sister was across the bridge when the last bell rang. She promised to wait, even if she turned to stone.'],
 ['铸链匠','Chain smith','我把两枚门钥匙熔进了锁链。两个人各执一端，就算隔着深渊，也能把门推开。','I melted the two gate keys into a chain. With a hand on each end, you can open the door across the abyss.'],
 ['守鸦人','Rook keeper','白鸦又衔回一封空信。迎着火看，纸上有一条通往镜廊的路。','A white rook brought back another blank letter. Against the firelight, it showed the way to the hall of mirrors.'],
 ['镜匠','Mirror maker','别跟着镜子里的人走。找一找，哪一双脚下还留着雪。','Do not follow the figures in the glass. Look for the pair still leaving tracks in snow.'],
 ['船长','Captain','港口的水退了。我把最后一条船吊到塔顶，给它缝了两张帆。','The harbour ran dry. I hoisted our last boat to the tower and sewed two sails onto its sides.'],
 ['观星人','Stargazer','今夜有三十七道闪电，都打在同一块石头上。我凑近听，那颗心还在跳。','Thirty-seven bolts struck the same stone tonight. I put my ear to it. A heart was still beating.'],
 ['磨坊主','Miller','我拆掉了磨坊的铜轮，给钟楼换上。还差一根绳子，粗一点，最好是铁的。','I gave the mill wheel to the belfry. All it needs now is a stout rope. Iron would do.'],
 ['修女','Abbess','我们试过一百次，一个人拉不响这口钟。明天我会去桥边找那个守夜的姑娘。','A hundred tries. No one can ring this bell alone. Tomorrow I will find the girl who keeps watch on the bridge.'],
 ['守桥人','Bridge keeper','有两名信使来了。他们手腕上的铁环，和哥哥出门那天带走的钥匙一模一样。','Two couriers have arrived. Their wrist irons bear the marks of the keys my brother carried away.'],
 ['妹妹','Sister','哥哥，钟响的时候我听见了。门开着，饭还热。回来吧。','Brother, I heard the bell. The door is open. Supper is still warm. Come home.']
]
export function letter(n){
 const [zh,en,body,bodyEn]=mail[chapter(n)]
 return '「'+lang(zh,en)+'」 '+lang(body,bodyEn)
}
