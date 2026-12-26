// All world distances are measured along the road. Positive z is ahead of the driver.
export const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
export function rng(seed){return ()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)}
export const ROUTES=[
 ['落日公路','Sunset Highway','盐湖弯道','Salt Lake Bend','沙暴封锁','Dust Blockade','无人哨所','Empty Outpost','暮色隘口','Dusk Pass','感染矿区','The Quarry','断电之夜','Blackout','锈铁壁垒','Rust Bastion','狼群荒原','Wolf Country','焚风峡道','Firewind','灰烬余晖','Afterglow','最后出口','Last Exit'],
 ['悬空栈桥','Skybridge','雪松谷','Cedar Valley','巨像防线','Colossus','缆车塔','Cable Towers','雾冻河','Rime River','碎冰浮桥','Icebreaker','沉降带','Subsidence','极夜要塞','Polar Fort','雷暴峰','Thunderhead','深空裂口','Skyfall','钢雨走廊','Steel Rain','北境终站','Terminus']
]
export const WPN=[['突击步枪','Assault'],['六管机枪','Minigun'],['爆裂霰弹','Scatter'],['穿甲磁轨','Railgun'],['高爆火箭','Rockets']]
export const ALLY=[['武装直升机','Gunship'],['火箭车','Missile truck'],['重装机甲','Mech']]
export const UPG=[[['增援小队','Reinforcements'],['强化弹头','Heavy rounds'],['寒冰箭雨','Frost volley']],[['反应装甲','Reactive armor'],['高爆弹头','High explosive'],['轨道轰炸','Artillery']]]
export const costs=[40,95,175,275,420,650]
export const names=[['碎地者','Quake'],['寄生母巢','Hive'],['断颅锯王','Ripper'],['镇桥巨像','Colossus'],['冰原母体','Brood'],['铁甲暴君','Warden']]
const script=[
 ['gwfscbHgwsat','wcgtwHmsbcaf','sgwcbmaHtwsg','Hscgwtmfabtg','gfbtcHmgwsat','wcambgfHtwms','sbatHmfwcgta','mfscwHbtagtc','wfHtamwctfbs','gfHwtabcsmfw','csgbwftHmtac','bfawmsHgtcwb'],
 ['LXCBJRTKAG','RBJXCWLRGK','JGCXRKLWTB','XBKJTLRSWC','LRXCJAGKWB','KGCWXJRBLT','GCJXAWRKTC','JXGCWLKBSR','WCSXJRGTKB','CSKJXWBLTR','TGCKJRSXWB','SKJXTCBWRG']
]
export function makeCourse(g){
 const tank=g.tank,lvl=g.level%12,r=g.rand, diff=g.diff, signs=()=>r()<.5?1:-1
 const obj=(type,x,z,more={})=>{const o={type,x,z:z-g.dist,hp:1,alive:true,id:++g.uid,...more};if(o.hp)o.max=o.hp;g.items.push(o);return o}
 function gates(z,vals,bounds=[-50,0,50]){
  for(let i=0;i<vals.length;i++){
   let v=vals[i],x=(bounds[i]+bounds[i+1])/2,w=bounds[i+1]-bounds[i]
   const kind=typeof v==='string'?v[0]:'+', n=typeof v==='number'?v:Number(v.slice(1))
   obj('gate',x,z,{w,n,kind,group:z,lock:kind==='!'?n:0,cap:kind==='!'?n:0,hit:0})
  }
 }
 function weapon(z,side,id,hp){
  obj('box',side*30,z,{r:10,w:18,gun:id,sled:z===75,hp:Math.ceil(hp*(1+.044*diff))})
 }
 function block(x,z,w=21){obj('block',x,z,{w,r:w*.5})}
 function drum(x,z){obj('drum',x,z,{w:10,r:5,hp:20+diff*2})}
 function mob(x,z,t=0,dense=false){
  let value=[12,19,11,48,23,10][t], sp=[3,2,10,2,3,7][t]
  const hp=tank?(t===3?31:9+t%3*2)*(1+.12*diff):value*(1+.14*diff)*(1+seg*.18)
  return obj('mob',x,z,{t,hp,orig:x,r:(tank?2.3:3.3)*(t===3?1.4:1),v:sp*(dense?.57:1)+r()*1.1,phase:r()*6.28,hit:0,frost:0,elite:t===3})
 }
 function pack(x,z,cols,rows,dx=8,t=0){
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
   let pos=x+(j-(cols-1)/2)*dx+(r()-.5)*dx*.63
   mob(clamp(pos,-45,45),z+i*(tank?3.84:8.4)+r()*(tank?2.5:4.2),t===9?(r()<.05?3:r()<.21?2:r()<.45?1:0):t,true)
  }
 }
 function stream(z,n,x=-1,cols=7,heavy=false){
  pack(x,z,cols,n,2.89,heavy?9:0)
 }
 function wall(z,side,k,hp){obj('wall',34*side,z,{w:28,r:14,unit:k,sled:z===61,hp:Math.round(hp*(1+.063*diff)),hit:0})}
 function chain(z,n,side=-1,bonus=false){
  for(let j=0;j<n;j++){
   obj('gate',side*43,z+j*10,{w:13,n:bonus?2:1,kind:'+',rail:true,group:z+j*10})
   obj('gate',side*28,z+j*10,{w:15,n:bonus?3:2,kind:'+',hot:true,rail:true,group:z+j*10})
  }
 }
 let z,seg=0
 if(!tank){
  gates(32,lvl===0?[-4,9]:lvl%2?[7,-4]:[-3,8],lvl%2?[-50,9,50]:[-50,-10,50])
  mob(0,52);mob(-7,77,1);mob(10,81,0)
  weapon(75,-1,1+(lvl%4),100);weapon(75,1,2+(lvl+1)%3,205)
  pack(0,106,5,3,7);pack(0,159,4,4,9,1);gates(145,[5,-7,9],[-50,-12,15,50]);z=202
 }else{
  chain(13,12);stream(49,24,1,10);wall(61,1,lvl%3,142);z=167
 }
 let order=script[+tank][lvl]
 if(g.level>=12)order=Array.from(order,()=>order[Math.floor(r()*order.length)]).join('')
 for(let event of order){
  let side=signs(),id=(seg+lvl)%4+1,unit=(seg+lvl)%3,bonus=8+Math.floor(r()*7)
  let mirror=(a)=>side===1?a:a.slice().reverse()
  switch(event){
   case 'g':gates(z,mirror([bonus,-8]),side>0?[-50,-12,50]:[-50,12,50]);pack(-side*8,z+31,4,3,8,9);break
   case 'w':weapon(z+22,side,id,230+seg*14);weapon(z+22,-side,id%4+1,175+seg*9);pack(0,z+18,3,4,7);break
   case 's':gates(z,mirror([6,-12,'x2']),[-50,-13,13,50]);pack(side*14,z+38,6,3,8,9);break
   case 'm':gates(z,mirror([-8,5,bonus]),[-50,-15,19,50]);block(-22*side,z+41,31);pack(18*side,z+33,5,4,8,9);break
   case 'f':pack(side*10,z-8,7,5,7,9);drum(side*9,z-20);drum(-23*side,z+17);gates(z+59,mirror([7,-8]));break
   case 'a':gates(z,mirror([4,'!'+(130+22*seg)]));block(-side*23,z+37,27);pack(14*side,z+36,5,4,7,2);break
   case 'b':block(side*12,z-3,37);block(-side*14,z+45,38);pack(0,z+14,7,3,8,5);break
   case 't':gates(z,mirror(['x2','/2']),side>0?[-50,-6,50]:[-50,6,50]);pack(0,z+29,9,4,9,9);drum(side*24,z+19);break
   case 'c':pack(0,z-17,9,3,9,3);drum(side*15,z-26);pack(0,z+25,7,3,8,0);gates(z+66,mirror([bonus,-10]));break
   case 'H':weapon(z+18,side,4,285);pack(-side*13,z-10,6,7,7,9);drum(-side*14,z-19);break
   case 'L':chain(z,9,-1);stream(z+12,16,6,9,true);wall(z+68,1,unit,410+seg*25);break
   case 'R':chain(z,10,1);stream(z+24,20,-2,8);wall(z+57,-1,unit,450+seg*29);break
   case 'X':stream(z-10,19,0,12,true);drum(12,z-18);drum(-9,z+17);block(35*side,z+48,25);break
   case 'C':chain(z,5,side,true);chain(z+64,5,-side,true);stream(z+9,18,0,6);break
   case 'B':block(-22,z,45);block(24,z+65,45);stream(z+24,13,0,9);break
   case 'J':wall(z+36,-1,unit,360+seg*25);wall(z+36,1,(unit+1)%3,425+seg*25);stream(z,21,0,9,true);break
   case 'K':chain(z,11,side);stream(z-7,21,side*-13,13,true);drum(-side*14,z-14);break
   case 'T':wall(z+52,side,unit,470+seg*24);chain(z+40,7,-side);stream(z-10,23,0,7,true);break
   case 'A':case 'G':
    for(let j=0;j<3;j++)gates(z+j*38,mirror(j===1?[7,-5,4]:[-4,4,8]),[-50,-16,16,50])
    stream(z+37,9,10*side,6,true);break
   case 'W':stream(z-10,25,0,13,true);drum(-12,z-17);drum(13,z+8);drum(0,z+44);break
   case 'S':chain(z,11,-side,true);stream(z+10,21,side*3,10,true);block(33*side,z+78,29);break
  }
  if(!tank){
   for(let i=0;i<3+seg%4;i++)for(let n of [-1,1]){
    const a=mob(n*(41-i*1.1),z+66+i*4.2,seg%2===0?2:5);a.ambush=true
   }
   if(seg%3===1)pack(0,z-16,6,2,7,9)
  }else if(!['X','W','K','T'].includes(event)){
   stream(z+95,7,-side*6,7)
  }
  z+=tank?133:102
  seg++
 }
 if(!tank)gates(z,[10,-10,10],[-50,-16,16,50])
 else chain(z,5,1,true)
 g.finish=z+(tank?116:89)
 g.items.sort((a,b)=>a.z-b.z)
 g.active=[];g.cursor=0
 g.admit()
}

