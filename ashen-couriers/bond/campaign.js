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
 ['结誓','Sworn','DJ'],['缺口','The Breach','jD'],['日月石','Two Seals','JS'],['搭桥人','Bridge Watch','HDj'],['横断锁眼','Thread the Eye','CJH'],['沉钟','Buried Bell','sCB'],
 ['第一炉','First Fire','AD'],['壁龛','Niche','Jah'],['断索','Loose Ends','ACs'],['压铸','Cast Iron','hAJ'],['凿穿余烬','Through Ash','SaCH'],['摇篮之火','Crucible','HAjB'],
 ['霜阶','Rime Steps','FJ'],['岔枝','Forked Bough','sFh'],['云上井','Skywell','fCA'],['换岗','Change of Guard','HFas'],['掠影','Black Feathers','SfJc'],['夜栖','Roost','AfSB'],
 ['两岸','Two Banks','XcJ'],['交错','Crossroads','sxH'],['背向日光','Backlit','CAXf'],['摇摆圣像','Swaying Idol','Msx'],['界碑','Boundary','XhFm'],['镜里的人','Reflections','fXMB'],
 ['驳船','Barge','LSc'],['暗流','Undertow','lJxL'],['回潮','Spring Tide','HMlA'],['水门','Floodgate','PcfL'],['高悬船锚','Weigh Anchor','LpXm'],['铁船墓场','Ship Grave','PlxMB'],
 ['落雷','Thunderhead','TSJ'],['风口','Crosswind','hlTP'],['避雷针','Light Rod','tFXC'],['雷池','Storm Basin','MtpL'],['密雨','Downpour','TAXtm'],['塔顶风暴','Storm Eye','ltPhB'],
 ['齿轮','Gears','VhL'],['研磨','Grinding Stone','vAPx'],['磨刀雨','Blade Rain','XtVC'],['交替刃','Counterturn','RfvH'],['逆风轮','Headwinds','VpmrT'],['锈铁王冠','Rust Crown','rXLVB'],
 ['追月','Moonchase','KMlX'],['暮祷','Vespers','kVRP'],['失重','Weightless','LFKvt'],['暗面','Dark Side','prkMT'],['窄门','Narrow Gate','WKlRv'],['举月','Moonrise','kwMTB'],
 ['盲钟','Blind Bell','OWkV'],['双重禁制','Double Bind','KOxtP'],['烛光','Candlelight','oMlRW'],['护城河','Royal Moat','PkOwv'],['深夜行军','Night March','WTrXK'],['不灭之灯','Watchfire','vOKwB'],
 ['断剑','Broken Steel','RAwKt'],['悬王廊','High Court','pfXro'],['追魂','The Pursuit','MWoVk'],['陨落双星','Falling Stars','KvrPW'],['最后的誓言','Last Promise','oXtmKR'],['归于一烬','One Ember','WkORMB']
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
   const width=6.6,stage={key,base,flip,pads:[],spins:[],index:i}
   const stone=(x,y,z,w,d,kind,extra)=>floor(start+x,h+y,z*flip,w,d,kind,{part:i,...extra})
   const pad=(who,x,y,z)=>stage.pads.push({who,x:start+x,y:h+y,z:z*flip})
   const blade=(x,z,r,v)=>stage.spins.push({x:start+x,y:h,z:z*flip,r,speed:v*flip})
   const bridge=(x,y,z,w,d)=>stone(x,y,z,w,d,'wood',{gate:true})
   let end=15,rise=0
   switch(key){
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
 for(const idx of [0,Math.max(1,trials.length-1)]){
   const seg=trials[idx],p=blocks[seg.exit]
   shards.push({x:p.x-.93,y:p.y+1,z:seg.flip*(idx?2.71:-2.71)})
 }
 return {n,ch,blocks,trials,shards,theme:spec[4],limit:spec[5],grace:ch<2?2.35:ch<7?1.98:1.68}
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
