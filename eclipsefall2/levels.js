// Each court has a continuous walkable graph. Addresses are east, north, tier.
// Each plan traces the path past two wardens, the red and white seals, an
// optional hunt, two offshoots and the links that fold the journey back on itself.
// Link A>B is latched on A. Link A-B is open. A+B needs the optional boss.
// r / w are optional shortcuts controlled by a seal. The trailing numbers give
// red and white gates (0 makes the seal optional), warden, tier rise, and the
// local trap cadence, active interval and fraction of life taken by a hit.
export const CROW=8, GUARD=9, BELL=10
const plans=[
 ['401 411 311 321 331 432 422 522 532 542 642 653 553 543 443 453',
  '331 231 220 210',
  '642 741 731 721',
  '422 322 312 302',
  '522 621 611 601',
  '553 563 463',
  '422>411 443>432 210>311 721>621 302+401',
  5,13,7,8,5.6,1.9,0.11 ],
 ['301 311 412 512 523 423 322 332 342 352 452 552 542 441 431 331 231',
  '512 613 623',
  '552 652 641 631 531',
  '523 533 634 734',
  '311 211 221',
  '342 243 253',
  '322>311 441>342 623-523 531+431 423r412 231>221',
  0,13,5,9.5,4.3,1.9,0.12 ],
 ['412 422 522 621 631 531 431 441 341 331 230 220 320 420 520 530',
  '621 721 711 611',
  '230 130 140 240 340 440 540',
  '331 321 221 211',
  '422 322 312',
  '520 510 610',
  '431>422 610>621 211+312 240-230 540>531',
  6,12,8,7.7,5,2.8,0.11 ],
 ['302 312 322 222 212 111 121 131 231 331 431 420 520 530 540 440 341 352 362',
  '222 232 242 252 351 450',
  '431 441 541 551',
  '231 241 250 150',
  '111 101 201',
  '530 630 641',
  '121>222 530>431 201>212 450+551 641+541',
  6,13,6,8.4,6.4,3.4,0.13 ],
 ['200 210 220 320 420 411 311 321 331 432 532 522 622 632 643 543 554',
  '320 330 340 240',
  '532 542 642',
  '331 231 131 141',
  '210 110 120',
  '622 612 512',
  '311>210 632>532 120-220 231+220 522-512',
  5,13,9,9.2,5.1,2,0.15 ],
 ['443 453 553 563 463 363 352 342 332 432 532 522 421 321 311 411',
  '563 663 653 642',
  '522 621 611',
  '432 442 542 552',
  '443 433 333',
  '321 221 211',
  '352>453 321>332 653>553 211+311 542-532',
  6,14,8,8.8,2.7,1.1,0.19 ],
 ['301 311 321 421 411 511 522 532 432 442 452 352 342 242 232 332',
  '421 431 530',
  '452 552 562',
  '522 622 632 733',
  '411 401 501',
  '242 141 131 231 331',
  '522>421 342>442 501-511 331>321 432+332 401r301',
  0,12,5,7.8,4.1,1.9,0.14 ],
 ['301 311 411 421 321 221 211 200 300 310 320 330 430 530 520 510 500',
  '321 331 341',
  '430 440 541 551',
  '211 111 121 131',
  '310 410 420',
  '520 621 612 512',
  '211>311 430-420 121+221 512>411 420-320 541>530',
  5,14,6,8.1,3.5,1.4,0.17 ],
 ['400 410 510 611 621 521 421 322 332 432 533 543 443 343 353 454 554 564',
  '611 711 721 731',
  '533 633 643',
  '322 222 232 242',
  '410 310 320 330',
  '353 253 243 233',
  '421>410 343>332 721-621 643+543 443w432',
  5,0,8,9.7,6.6,2,0.2 ],
 ['302 312 322 422 432 332 231 221 211 311 411 511 521 421 321 330',
  '432 532 542',
  '511 610 620 630',
  '211 110 120 130',
  '322 222 212',
  '421 410 400',
  '332>322 321>221 212-312 620+521 321>311',
  5,12,6,8.4,4.6,2.3,0.15 ],
 ['200 210 311 321 221 121 131 231 331 431 442 342 242 252 352 452 553',
  '321 421 521 511',
  '442 542 532 522',
  '131 141 151 251',
  '210 220 320',
  '242 142 132',
  '231>220 242>231 342-331 532+431 352+342',
  6,14,9,8.1,6.9,4.1,0.13 ],
 ['412 422 522 532 432 332 322 312 211 221 231 331 431 421 521 511 501',
  '532 632 621 611',
  '231 241 340',
  '211 111 101 201',
  '332 342 442',
  '521 620 630',
  '322>422 511>412 621>522 442-432 340>331 211+201',
  5,12,5,9.3,2.8,1.2,0.17 ],
 ['404 414 314 324 334 233 223 323 423 433 443 342 332 322 421 431',
  '324 224 124 134',
  '443 542 532 522',
  '342 242 232 222',
  '414 514 524',
  '421 411 311',
  '423>414 322-311 421>522 332+232 532>433 433+332',
  6,13,7,9.8,5.3,2.9,0.15 ],
 ['211 221 231 331 321 311 411 421 521 531 631 620 610 510 410 420 430 440',
  '331 341 441',
  '631 641 741 731',
  '411 401 502 602',
  '231 131 121',
  '510 500 400',
  '311>211 510>521 121-221 731+631 400-410 321r221',
  0,13,4,8.2,7.2,4.5,0.14 ],
 ['300 310 410 510 520 420 320 330 431 531 541 441 341 241 231 221 121',
  '520 620 630',
  '541 641 652 552',
  '320 220 210 110',
  '330 340 350',
  '431 421 411',
  '320>310 441>431 641>630 231>330 310+210 552-541',
  6,12,8,8.6,3.1,1.8,0.16 ],
 ['304 314 324 424 414 513 523 423 323 333 343 443 433 332 322 422 521 511',
  '424 524 534',
  '443 543 533 632',
  '333 233 223 213',
  '314 214 224',
  '332 232 222',
  '414>314 433>423 324-224 222+322 533>523',
  6,13,10,9.9,2.9,1.3,0.18 ],
 ['301 311 211 221 321 421 411 511 521 531 431 442 342 332 322 312 212 202',
  '221 121 131 231',
  '531 631 621 611',
  '411 401 502 603',
  '211 201 101',
  '442 542 552',
  '411>311 332>431 301-201 611>511 231>221 521w421',
  5,0,7,8.7,3.9,1.4,0.2 ],
 ['400 410 420 320 310 211 221 231 331 431 531 521 512 412 422 432 443 343 353',
  '320 330 340 440',
  '531 631 621 612',
  '431 441 451 552',
  '211 111 121',
  '422 322 332',
  '310>410 422+521 221>121 322>221 332+432 612>512',
  6,13,9,9.1,4,2.1,0.18 ]
]
const names=[
 [["血幡古寺","Temple of Blood Banners"],["戒刀僧·破相","Kaito, the Defaced"],["百臂住持","Abbot of a Hundred Arms"],["剥皮鼓手","The Flayer Drummer"]],
 [["悬棺栈","Hanging Coffins"],["哭丧童子","The Little Mourner"],["钉棺将军","General of Coffin Nails"],["缚绳尸母","The Hemp Mother"]],
 [["盲眼市","The Blind Bazaar"],["奸商·千眼","The Many-Eyed Dealer"],["盗面神","The Face Thief"],["提灯巡夜人","The Lamplighter"]],
 [["白骨渠","The Bone Canal"],["沉骨鳄","Ossuary Crocodile"],["食髓渔翁","The Marrow Fisher"],["撑篙水鬼","Wraith of the Pole"]],
 [["泥胎庵","The Clay Nunnery"],["无首罗汉","Headless Arhat"],["慈母泥佛","Mother of Clay"],["瓮中弃婴","The Forsaken Child"]],
 [["千针狱","The Needle Pits"],["刺青罪人","The Tattooed Convict"],["千针判官","Judge of Needles"],["狱犬·食铁","Iron-Eater"]],
 [["肉莲池","Flesh Lotus Marsh"],["溃瓣新娘","Blighted Bride"],["双生藕王","Twin Root Sovereign"],["吞月蟾","Moon-Swallowing Toad"]],
 [["纸人坊","Paper Effigy Ward"],["丧轿抬夫","The Pallbearer"],["折纸仙","The Paper Immortal"],["剪魂婆","Soul Shearer"]],
 [["风葬台","Sky Burial Heights"],["苍鹫僧","Vulture Monk"],["西风刀尊","Blade of the West Wind"],["堆石牧人","Cairn Shepherd"]],
 [["孽镜廊","Gallery of Sins"],["执镜卫","Keeper of the Glass"],["倒影·无我","Reflection of None"],["碎光舞姬","Prism Dancer"]],
 [["毒雨林","The Poison Grove"],["百足隐士","Centipede Hermit"],["雨师·青鳞","Greenscale Rainmaker"],["伞下客","Stranger in the Rain"]],
 [["无声戏楼","Theatre of Silence"],["武生·赤翎","Red Plume"],["牵丝傀王","Master of Strings"],["哑琴师","The Mute Lutenist"]],
 [["盐尸井","Salt Cadaver Well"],["泣盐女","The Salt Weeper"],["白化巨蛭","The Pale Leech"],["汲尸人","Corpse Dredger"]],
 [["忘川渡","Ford of Oblivion"],["夜行无常","The Night Reaper"],["渡魂蛟","Dragon of Passage"],["忘名婆","She Who Forgets"]],
 [["饿鬼宴","Hungry Ghost Feast"],["碎骨屠","Bone Butcher"],["饕餮相","The Devouring Maw"],["酿血师","Blood Vintner"]],
 [["倒悬塔","Inverted Pagodas"],["执星道士","The Stargazer"],["逆时天王","King of Lost Hours"],["落月剑客","The Lunar Duelist"]],
 [["巨神脊","Spine of the Titan"],["血脉使","Herald of Veins"],["脊髓之虫","The Marrow Worm"],["断翼神将","The Broken Seraph"]],
 [["无日坛","The Sunless Altar"],["末祭司","The Last Priest"],["蚀日神·烬","Cinder, Eater of Suns"],["日轮遗民","Heir to the Halo"]]
]
const {abs,sin,cos,max,min,floor,hypot,atan2,PI}=Math
function at(tile,x,z){return tile.y+tile.dx*(x-tile.x)+tile.dz*(z-tile.z)}
function loc(t,x=0,z=0){return {x:t.x+x,y:at(t,t.x+x,t.z+z),z:t.z+z,tile:t.id}}
const hash=(x,z)=>x+z*1024
function index(M,t){
 const reach=t.kind==='bridge'?4:0
 for(let u=floor((t.x-t.w/2-reach)/12);u<=floor((t.x+t.w/2+reach)/12);u++){
  for(let v=floor((t.z-t.d/2-reach)/12);v<=floor((t.z+t.d/2+reach)/12);v++)(M.grid[hash(u,v)]??=[]).push(t)
 }
}
function column(M,x,z){return M.grid[hash(floor(x/12),floor(z/12))]||empty}
const empty=[], labels=[['捷径门闩','Shortcut latch'],['须先击败第一位守关者','Defeat the first warden'],['须先击败第二位守关者','Defeat the second warden'],['须先击败此地的隐匿者','Defeat the hidden warden'],['赤印','Red seal'],['白印','White seal']]
export function level(i){
 const plan=plans[i], nameset=names[i], script=inscriptions[i]
 const M={guide:guidance[i],name:nameset[0],intro:script[0],tiles:[],props:[],mobs:[],bosses:[],grid:{},minY:Infinity,maxY:-Infinity}
 const {tiles,props,mobs,bosses}=M, nodes={}, paths=plan.slice(0,6).map(s=>s.split(' ')), main=paths[0]
 const origin=main[0], warden=plan[9],head=[main[warden],main.at(-1),paths[3].at(-1)]
 let seed=42301+71437*i
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216
 const add=(type,t,x,z,opts={})=>props.push({...loc(t,x,z),yaw:atan2(-x,-z),type,...opts})-1
 function tile(x,y,z,w,d,kind,dx=0,dz=0){
  const o={id:tiles.length,x,y,z,w,d,kind,dx,dz,open:[],next:[],ceiling:Infinity,door:-1}
  tiles.push(o);index(M,o);M.minY=min(y,M.minY);M.maxY=max(y,M.maxY)
  return o
 }
 // Offset the columns a little so that close parallel walks drift apart.
 function coord(a,b,phase){
  return (a-b)*32+1.7*(sin((a-b)*1.92+phase)-sin(phase))
 }
 for(const path of paths)for(const key of path){
  if(nodes[key])continue
  let n=head.indexOf(key),kind=key===origin?'start':n<0?'room':n===2?'side':'boss'
  let w=12+floor(rng()*9),d=12+floor(rng()*9)
  if(kind==='start'){w=17;d=19}
  else if(kind==='room'){
   if([1,3,5,8,12,15].includes(i)){
    if((+key[0]+ +key[1]+i)%2){w=11;d=20}else{w=20;d=11}
   }
   if(i===2||i===7||i===11){d=12+2*(key[1]%4);w=11+3*(key[0]%4)}
  }
  if(i===0){
   const sizes={'401':[22,21],'411':[23,19],'321':[21,23],'331':[15,24],'432':[21,21],'422':[24,21],'532':[12,24],'731':[23,18],'553':[17,16],'443':[20,16]}
   if(sizes[key])[w,d]=sizes[key]
  }
  if(n>=0){w=n===2?23:26;d=w}
  const t=nodes[key]=tile(coord(+key[0],+origin[0],i),Math.round(plan[10]*10*(key[2]-origin[2]))/10,-coord(+key[1],+origin[1],i*.73),w,d,kind)
  if(n>=0)bosses[n]={...loc(t),name:nameset[n+1],yaw:0}
 }
 M.start={...loc(tiles[0],0,3),yaw:PI}
 const seals=[5,7,9,12,15,17].includes(i)?[4,3]:[3,4]
 function join(a,b,need){
  const A=nodes[a],B=nodes[b],sx=Math.sign(B.x-A.x),sz=Math.sign(B.z-A.z)
  const ax=A.x+sx*A.w*.5,az=A.z+sz*A.d*.5,bx=B.x-sx*B.w*.5,bz=B.z-sz*B.d*.5
  const run=hypot(bx-ax,bz-az),rise=B.y-A.y
  let span=min(8,max(4.6,5+floor(rng()*4)-(need===-1?.4:0)))
  if(i===0&&need==null){
   if(['401','432','522','443'].includes(a))span=9.6
   if(['501','131','110','841','832','563','343'].includes(a))span=3.75
  }
  const t=tile((ax+bx)*.5,(A.y+B.y)*.5,(az+bz)*.5,sx?run:span,sz?run:span,'bridge',sx*rise/run,sz*rise/run)
  t.axis=sx?'x':'z'; t.next=[A.id,B.id];t.span=span
  const s=sx?(sx>0?'e':'w'):(sz>0?'s':'n'),u=({n:'s',s:'n',e:'w',w:'e'})[s]
  A.open.push({side:s,width:span});B.open.push({side:u,width:span})
  t.open=[{side:u,width:span},{side:s,width:span}]
  A.next.push(t.id);B.next.push(t.id)
  const yaw=atan2(-sx,-sz),n=head.indexOf(b)
  if(n>=0&&B.next.length===1)bosses[n].yaw=yaw
  if(need!=null)t.door=add('door',t,0,0,{yaw,width:span,need,text:labels[need+1]})
 }
 for(const [k,path] of paths.entries())for(let j=1;j<path.length;j++){
  const need=k?null:j===warden+1?0:j===plan[7]?seals[0]:j===plan[8]?seals[1]:null
  join(path[j-1],path[j],need)
 }
 for(const link of plan[6].split(' '))join(link.slice(0,3),link.slice(4),({'>':-1,'+':2,r:seals[0],w:seals[1]})[link[3]])
 for(const t of tiles)for(const u of tiles){
  if(t===u||abs(t.x-u.x)>=(t.w+u.w)*.5-.01||abs(t.z-u.z)>=(t.d+u.d)*.5-.01||t.y>=u.y)continue
  const x0=max(t.x-t.w/2,u.x-u.w/2),x1=min(t.x+t.w/2,u.x+u.w/2)
  const z0=max(t.z-t.d/2,u.z-u.d/2),z1=min(t.z+t.d/2,u.z+u.d/2)
  const x=t.dx>u.dx?x1:x0,z=t.dz>u.dz?z1:z0
  t.ceiling=min(t.ceiling,at(u,x,z)-at(t,x,z))
 }
 for(let k=1;k<=2;k++){
  let t=nodes[paths[k].at(-1)]
  add('lever',t,0,0,{num:seals[k-1],text:labels[seals[k-1]+1]})
 }
 add('lore',tiles[0],2.5,-2,{text:M.guide})
 const final=nodes[head[1]],front=bosses[1].yaw
 add('exit',final,-sin(front)*8,-cos(front)*8,{text:i<17?names[i+1][0]:['归还太阳','Return the sun']})
 // Cache guardians occupy the unlit branches. The main fork and the far
 // end of each seal path have different encounter budgets and approach angles.
 for(const [k,path] of paths.entries()){
  for(let j=1;j<path.length;j++){
   const key=path[j], t=nodes[key]
   if(t.kind!=='room')continue
   const prev=nodes[path[j-1]],dir=atan2(prev.x-t.x,prev.z-t.z)
   const last=j===path.length-1
   const pack=(k===0&&(j===3||j===6||j===10||j===13||j===14))||(last&&k>0&&k<3&&i>1)||(k===3&&j===1)||(i>8&&k===4&&last)
   const gap=pack?2.7:0
   if(!(k===0&&j===1&&i===0)){
    const variant=(i*3+j*5+k*7+(j>>1))%8
    mobs.push({...loc(t,cos(dir)*gap-sin(dir)*1.8,-sin(dir)*gap-cos(dir)*1.8),variant:i===0&&j<=2&&k===0?0:variant,yaw:dir})
    if(pack)mobs.push({...loc(t,-cos(dir)*gap+sin(dir)*.6,sin(dir)*gap+cos(dir)*.6),variant:(variant+3+i%3)%8,yaw:dir})
   }
   if(k>=4&&last||!k&&j===warden-1||k===3&&j===path.length-2)add('chest',t,t.w/2-2,2.8,{text:['封蜡宝匣','Wax-sealed coffer']})
   if(!k&&(j===1||j===warden+2)||k===3&&j===1)add('lore',t,2.9,-t.d/2+2,{text:script[k?3:j===warden+2?2:1]})
   if(!k&&j>1&&j!==7||k&&j===1)add('break',t,-t.w/2+1.7,t.d/2-2,{text:['血陶罐','Blood urn']})
   if(!k&&[3+i%3,5+i%4,11+i%2,13+i%3].includes(j)||k>=3&&j%2===1||k>0&&k<3&&i>1&&j===1){
    const heavy=[3,6,10,13].includes(i),r=(heavy?2.32:1.45)+rng()*.8,x=-sin(dir)*2.6,z=-cos(dir)*2.6
    add('hazard',t,x,z,{radius:r,period:plan[11],on:plan[12],damage:plan[13],text:['祭血','Sacrificial blood']})
   }
  }
 }
 // Narrow crossings make the active interval matter. Only place discs on
 // level spans without a door; an entire party can wait safely on either bank.
 const traps=[[],[8],[16,21],[8,20,24],[2],[3,4,6,9,19],[6,18],[8,14],[5,13,19],[8,16],[4,12,20],[6,12],[3,9,11],[7,9,20,21],[6,17],[3,6,8,13],[11,13,22],[6,10,14,20]]
 for(const t of tiles)if(t.kind==='bridge'&&!t.dx&&!t.dz&&t.door<0&&traps[i].includes(t.next[0])){
  const radius=min(3.1,t.span*.5+.12)
  add('hazard',t,0,0,{radius,period:plan[11],on:plan[12],damage:plan[13],text:['伏印','Trap seal']})
 }
 // Keep the original room and prop IDs: returning pilgrims have stored doors,
 // coffer rewards and inscriptions. Append paths only after those are built.
 M.duo=[];M.fires=[];M.blocks=[]
 if(i===0){
  // The cistern runs one storey under the red shrine. The south loft doubles
  // back to the entrance, but the eastern latch opens only on the return.
  const annex=[
   ['501',21,13],['511',13,24],
   ['131',20,13],['120',12,21],['110',22,12],
   ['841',18,14],['832',12,24],['821',20,17],
   ['343',21,13],['353',14,21]
  ]
  for(const [key,w,d] of annex)nodes[key]=tile(coord(+key[0],4,0),(key[2]-1)*8,-coord(+key[1],0,0),w,d,'room')
  for(const route of ['401 501 511 411','231 131 120 110 210','741 841 832 821 721','443 343 353 453']){
   const steps=route.split(' ')
   for(let n=1;n<steps.length;n++)join(steps[n-1],steps[n])
  }
  join('611','511',-1)
  join('120','220',-1)
  join('832','731',-1)
  // A tall salt bell, bamboo, flooded crypt, urn kilns and high snow court
  // each have their own silhouettes. Neighbouring bridges inherit the district.
  const districts=[
   ['bell','沉钟山门','Sunken Bell',['401','411','501','511']],
   ['crypt','无面僧窟','Faceless Crypt',['311','321','331','231','220','210','131','120','110']],
   ['cloister','焚经阁','Burning Sutras',['432','422','522','322','312','302']],
   ['reed','雨竹渡','Reed Crossing',['532','542','642','741','731','721','621','611','601','841','832','821']],
   ['snow','白烬天阶','White Ash Stair',['653','553','543','443','453','563','463','343','353']]
  ]
  M.districts=districts.map(([type,zh,en,keys],k)=>{
   for(const key of keys){nodes[key].district=k;nodes[key].theme=type}
   return {name:[zh,en],theme:type,anchor:nodes[keys[0]].id}
  })
  for(const t of tiles)if(t.kind==='bridge'){
   const d=tiles[t.next[1]]
   t.district=d.district;t.theme=d.theme
  }
  // Main-route landmarks and safe camps are reachable without taking a detour.
  M.fires=[{...loc(nodes['432'],5,-5.5),yaw:PI/2},{...loc(nodes['553'],-3.6,2.2),yaw:-PI/2}]
  M.mobs=mobs.filter(o=>![5,12].includes(o.tile))
  for(const [tile,variant] of [[3,GUARD],[6,GUARD],[8,CROW],[10,BELL],[13,GUARD],[14,CROW],[16,CROW],[20,BELL],[22,CROW],[26,GUARD],[28,CROW]]){
   M.mobs.find(m=>m.tile===tile).variant=variant
  }
  // Openings, especially the first one, teach a single new pattern at a time.
  const guard=(key,v,x,z,yaw=0,extra=false)=>(extra?M.duo:M.mobs).push({...loc(nodes[key],x,z),variant:v,yaw})
  guard('501',CROW,3,1,-PI/2)
  guard('511',GUARD,0,-2)
  guard('131',GUARD,-2,0,PI/2);guard('120',BELL,-1,0,PI)
  guard('110',5,1,.7,PI);guard('841',CROW,-2,2,-PI/2)
  guard('832',6,0,-4,PI);guard('821',GUARD,1,1,-PI/2)
  guard('343',BELL,-2,0,PI/2);guard('353',4,0,-2)
  for(const [key,v,x,z,yaw] of [['311',CROW,3,-3,PI/2],['210',CROW,2,-4,PI],['422',CROW,1.7,-4,PI],
    ['110',GUARD,3,2,PI],['721',CROW,-3,-3,PI],['832',CROW,2,5,PI],['443',GUARD,3,-2,PI/2],['353',CROW,3,-4,0]])guard(key,v,x,z,yaw,true)
  for(const key of ['511','110','832','353'])add('chest',nodes[key],-3.7,-3.6,{text:['封蜡宝匣','Wax-sealed coffer']})
  add('lore',nodes['501'],-5,3.1,{text:['乌鸦只认手里的光。它落地收翼时，刀才够得着。','Crows follow the light in your hand. Steel reaches them when they fold their wings.']})
  add('lore',nodes['231'],3.2,-4.1,{text:['听见钟声就向里走。钟舌之下，万籁俱寂。','When the bell tolls, step inside. Silence lives beneath its tongue.']})
  // Off-centre walls divide the wider courts into lanes. The same rectangles
  // are used for rendering, camera obstruction, sight lines and path finding.
  function wall(key,x,z,w,d,h,style){
   const t=nodes[key],b={...loc(t,x,z),w,d,h,style}
   ;(t.blocks??=[]).push(b);M.blocks.push(b)
  }
  wall('411',-5,-4.7,2.1,2.1,5.8,'bell')
  wall('411',5,-4.7,2.1,2.1,5.8,'bell')
  wall('321',-4.7,-3,1.9,6.8,4.8,'crypt')
  wall('321',4.7,3,1.9,6.8,4.8,'crypt')
  wall('110',-3,2,6,1.2,3.1,'crypt')
  wall('422',-5.8,4.8,4.4,1.8,3.8,'books')
  wall('422',5.6,-5.1,4.5,1.8,3.8,'books')
  wall('731',4.9,-3,1.65,4.1,3.1,'reed')
  wall('731',-4.9,3,1.65,4.1,3.1,'reed')
  wall('343',3,3.1,6,1.5,3.8,'snow')
  wall('343',-4,-3.1,6,1.5,3.8,'snow')
 }else{
  // Later courts keep their routes. Mix in actual flyers, guards and chanters,
  // with a separate co-op pack that pressures ranged backliners.
  const candidates=mobs.filter(o=>o.tile>1)
  for(const [j,variant] of [[2,CROW],[7,GUARD],[13,BELL],[19,CROW],[23,GUARD]]){
   if(candidates[j])candidates[j].variant=variant
  }
  for(const j of [3,12,21]){
   const o=candidates[j];if(!o)continue
   const t=tiles[o.tile]
   M.duo.push({...loc(t,o.x<t.x?3:-3,o.z<t.z?3:-3),variant:j===12?GUARD:CROW,yaw:o.yaw})
  }
 }
 for(const t of tiles)if(t.blocks){
  t.corners=t.blocks.flatMap(b=>[-1,1].flatMap(x=>[-1,1].map(z=>
   loc(t,b.x-t.x+x*(b.w/2+.67),b.z-t.z+z*(b.d/2+.67)))))
 }
 return M
}
export function obstructed(M,x,y,z,margin=.23){
 if(!M.blocks.length)return false
 for(const t of column(M,x,z)){
  if(!t.blocks||y<t.y-.3)continue
  for(const b of t.blocks)if(y<b.y+b.h+.15&&abs(b.x-x)<b.w*.5+margin&&abs(b.z-z)<b.d*.5+margin)return true
 }
 return false
}
function underneath(M,x,y,z){
 let best,top=-Infinity
 for(const t of column(M,x,z)){
  if(abs(x-t.x)>t.w*.5+.0001||abs(z-t.z)>t.d*.5+.0001)continue
  const h=at(t,x,z)
  if(h>y+.64||h<=top)continue
  best=t;top=h
 }
 return best
}
export function ground(M,x,y,z){
 const t=underneath(M,x,y,z)
 return t?at(t,x,z):-Infinity
}
function closed(t,opened){return t.door>=0&&!opened?.[t.door]}
function blocked(M,x,y,z,opened){
 if(obstructed(M,x,y,z))return true
 for(const t of column(M,x,z)){
  if(!closed(t,opened)||abs(y-t.y)>4.1)continue
  let across=t.axis==='x'
  if(abs(across?x-t.x:z-t.z)<.62&&abs(across?z-t.z:x-t.x)<t.span*.5+3.6)return true
 }
 return false
}
function walk(M,p,x,z,opened,air){
 const ref=p.y+(air?p.jump||0:0)
 const h=ground(M,x,ref,z)
 if(!air&&abs(ref-h)>.87||blocked(M,x,ref,z,opened))return false
 p.x=x;p.z=z
 if(!air)p.y=h
 return true
}
export function move(M,p,dx,dz,opened,air=false){
 const n=max(1,Math.ceil(hypot(dx,dz)/.29))
 dx/=n;dz/=n
 for(let i=0;i<n;i++){
  if(walk(M,p,p.x+dx,p.z+dz,opened,air))continue
  if(dx)walk(M,p,p.x+dx,p.z,opened,air)
  if(dz)walk(M,p,p.x,p.z+dz,opened,air)
 }
}
// Test actual deck continuity rather than merely comparing layer numbers.
// This prevents attacks through stacked rooms and diagonal corner cutting.
export function clear(M,p,q,opened){
 let a=underneath(M,p.x,p.y,p.z),b=underneath(M,q.x,q.y,q.z)
 if(!a||!b)return false
 if(a===b&&!a.blocks&&!closed(a,opened))return true
 let n=max(1,Math.ceil(hypot(q.x-p.x,q.z-p.z)/.39)),y=at(a,p.x,p.z)
 for(let j=1;j<=n;j++){
  const x=p.x+(q.x-p.x)*j/n,z=p.z+(q.z-p.z)*j/n,h=ground(M,x,y,z)
  if(abs(h-y)>.75||blocked(M,x,h,z,opened))return false
  y=h
 }
 return abs(y-at(b,q.x,q.z))<.1
}
function cell(M,p,opened){
 let t=underneath(M,p.x,p.y,p.z)
 if(t&&closed(t,opened)){
  const a=M.tiles[t.next[0]],b=M.tiles[t.next[1]]
  return (a.x-b.x)*(p.x-t.x)+(a.z-b.z)*(p.z-t.z)>=0?a:b
 }
 return t
}
// Reverse breadth-first search is cached per target and current gate state.
function pathsTo(M,b,opened){
 let key=''
 for(let i=0;i<M.props.length;i++)if(M.props[i].type==='door')key+=opened?.[i]?'1':'0'
 if(M.linkState!==key){M.linkState=key;M.paths=[]}
 if(M.paths[b.id])return M.paths[b.id]
 let route=new Int16Array(M.tiles.length).fill(-1),stack=[b]
 route[b.id]=b.id
 for(let i=0;i<stack.length;i++){
  let t=stack[i]
  for(let k of t.next)if(route[k]<0&&!closed(M.tiles[k],opened)){
   route[k]=t.id;stack.push(M.tiles[k])
  }
 }
 return M.paths[b.id]=route
}
export function toward(M,p,q,opened){
 const a=cell(M,p,opened),b=cell(M,q,opened)
 if(!a||!b)return null
 if(clear(M,p,q,opened))return q
 if(a.corners){
  const target=a===b?q:M.tiles[pathsTo(M,b,opened)[a.id]]
  if(!target)return null
  if(clear(M,p,target,opened))return target
  let via,best=Infinity
  for(const corner of a.corners){
   if(!clear(M,p,corner,opened))continue
   let after=hypot(target.x-corner.x,target.z-corner.z)
   if(!clear(M,corner,target,opened)){
    after=Infinity
    for(const next of a.corners)if(next!==corner&&clear(M,corner,next,opened)&&clear(M,next,target,opened))
     after=min(after,hypot(corner.x-next.x,corner.z-next.z)+hypot(target.x-next.x,target.z-next.z))
   }
   const cost=hypot(p.x-corner.x,p.z-corner.z)+after
   if(cost<best){best=cost;via=corner}
  }
  if(via)return via
 }
 if(a===b)return a
 const route=pathsTo(M,b,opened)
 if(route[a.id]<0)return null
 const step=M.tiles[route[a.id]]
 if(clear(M,p,step,opened))return step
 // Walk to the lip of the bridge before entering it from an oblique angle.
 if(a.kind!=='bridge'){
  let sx=Math.sign(step.x-a.x),sz=Math.sign(step.z-a.z)
  return loc(a,sx*(a.w/2-.6),sz*(a.d/2-.6))
 }
 return a
}
export const titles=names.map(n=>n[0])
export const wardens=names.flatMap(n=>n.slice(1))
const inscriptions=[
 [
 ['人间灭灯那夜，古寺把最后一线日光缝进了你的眼皮。','When the last lamp died, the monks sewed a ray of sun into your eyelid.'],
 ['红幡下是正殿。先去西廊取赤印，返程记得从背后开门。','The red seal lies in the west gallery. Unbolt the return path from behind.'],
 ['送亲的人席地而坐。他们新换的面孔，还在渗血。','The wedding guests sat on the floor, fresh faces still bleeding.'],
 ['鼓腔里塞着一封家书。字字落在你的皮上。','A letter is tucked inside the drum. Every word is etched on your skin.']
 ],
 [
 ['棺盖里传来敲门声。抬棺人正设法逃出来。','Someone knocks inside a coffin. The pallbearer is trying to get out.'],
 ['把棺悬到日光照不到的地方。此令如今作废。','Hang the dead beyond the reach of sunlight. This order is now obsolete.'],
 ['每少一口棺，村中便少一户姓氏。','For each coffin lost, a family name vanished from the village.'],
 ['母亲从不剪断麻绳。她知道谁会回头。','Mother never cuts her rope. She knows who will look back.']
 ],
 [
 ['市上有人出一双眼睛，求换日出前的一刻钟。','A pair of eyes for fifteen minutes before dawn. Any takers?'],
 ['买眼勿论斤，照旧按梦计价。','Eyes are sold by the dream, not by weight.'],
 ['这张脸是第三次典当了。前两个主人还在里面。','This face was pawned three times. The first two owners are still inside.'],
 ['街灯烧的是眼油。守夜人替你多点了一盏。','The lamps burn tears. The watchman lit one more for you.']
 ],
 [
 ['白骨结垢，水位一寸寸升到死者嘴边。','Bones clog the sluices. The water is up to the mouths of the dead.'],
 ['每旬开闸，只许顺流捞骨，不许辨认。','Once a week the sluices open. Gather bones downstream. Ask no names.'],
 ['渔翁把鱼钩藏在乳牙里，孩子们便自己上钩。','The fisher baited his hooks with milk teeth. The children came willingly.'],
 ['渡水不收铜钱。请留下一根肋骨。','No money for passage. Leave a rib.']
 ],
 [
 ['她们捏出一千尊泥像，只为找回一张脸。','A thousand figures in wet clay. They were looking for one face.'],
 ['泥干之前，请对它说出你的乳名。','Before the clay dries, whisper the name your mother gave you.'],
 ['正殿手印有十一个指头。没人敢数第二遍。','Eleven fingers in the palm print. No one counted twice.'],
 ['小瓮上的字迹被人反复擦去。底下还是一个家字。','A word was scrubbed off the jar. Beneath it is the same word. Home.']
 ],
 [
 ['刽子手把刀交了出去。判词一针针钉回他的脊背。','The headsman surrendered his blade. His sentence was sewn into his spine.'],
 ['头一针写罪名，末一针写来世。','The first needle names the crime. The last names the next life.'],
 ['白纸是最重的判词。上面有你亲手按下的血印。','A blank verdict weighs the most. Your bloody fingerprint is on it.'],
 ['狱犬嚼碎了枷锁，又吞下囚徒一同离开。','The hound chewed through the shackles and swallowed the prisoner too.']
 ],
 [
 ['池上莲花随脉搏开合。新娘已沉在水底七年。','Each lotus opens with a heartbeat. The bride sank seven years ago.'],
 ['采莲人不敢拔根。他们试过，整座村子都在喊痛。','The pickers once pulled up a root. The whole village screamed.'],
 ['双生子的手仍牵在一起。池下只有一颗心。','The twins are still holding hands. Below the pool beats a single heart.'],
 ['井底的月亮早给它吞了。如今它盯着你的眼。','It ate the moon in the well. Now it watches your eyes.']
 ],
 [
 ['纸铺天亮前要赶出十八副活人的壳。','The paper shop must finish eighteen hollow bodies by morning.'],
 ['画骨不要画眼。昨夜那一批自己走了。','Draw bones, leave the eyes blank. Last night’s batch walked away.'],
 ['纸壳里有另一双鞋印，比你的脚小半寸。','The paper shell bears footprints half an inch smaller than yours.'],
 ['剪子落下，远处传来你名字断成两半的声音。','The scissors close. In the distance your name breaks in two.']
 ],
 [
 ['山上无土。死者跟着最后一群秃鹫走了。','There is no soil up here. The dead left with the last vultures.'],
 ['别动石堆。风从缝里念出每个人的名字。','Leave the cairns. The wind calls each name through a crack.'],
 ['西风斩下雪线，露出一整条埋在山里的长街。','The blade cut the snowline open. An entire street lay buried inside.'],
 ['最小的石堆在替一座城守灵。','The smallest cairn watches over a city.']
 ],
 [
 ['镜里的人比你早到了三天。他已在里面练熟了你的刀。','Your reflection arrived three days early. It has been practising your cuts.'],
 ['莫向镜中人问路。他只记得你来时的路。','Never ask a reflection for directions. It only knows where you have been.'],
 ['照遍千人，镜背只刻着同一条罪名。活着。','A thousand faces. One charge on the back of the glass. Still alive.'],
 ['舞者用碎片藏下一瞬日光，藏在了她的喉咙里。','The dancer hid a splinter of daylight inside her throat.']
 ],
 [
 ['这里的雨往上落。竹叶背面生满了人的指甲。','Rain falls upwards here. Fingernails line the undersides of the leaves.'],
 ['雨水止渴，三日后长鳞。','The rain slakes thirst. Scales follow in three days.'],
 ['祖母还记得天是蓝的。她的脊背已经生出鳍来。','Grandmother remembers blue skies. Fins are growing along her spine.'],
 ['伞下曾挤了两个人。现在只剩一个影子。','Two once shared the umbrella. One shadow remains.']
 ],
 [
 ['戏台早已拆了。台下的人还在等最后一声喝彩。','The stage came down years ago. The audience awaits one last cheer.'],
 ['台下禁语。台上死的每一个人，都能听见你。','Silence in the stalls. Everyone who dies on stage can hear you.'],
 ['戏单末尾那一行有你的名字。行当是尸首。','Your name is last on the bill. You play the corpse.'],
 ['琴弦绷紧的时候，观众一齐站了起来。','As the strings tightened, the audience rose as one.']
 ],
 [
 ['井中人夜夜哭泣。泪水结盐，封住了井口。','The woman in the well weeps every night. Her salt sealed the opening.'],
 ['一斤盐换半斗米。井下人从未尝过一口。','A pound of salt buys a bag of rice. Those below never tasted a grain.'],
 ['井底悬着一面小鼓，敲一下就有一具尸首浮上来。','Each tap of the drum brings another body to the surface.'],
 ['辘轳上拴着半条舌头。提桶人说它能尝出年份。','A severed tongue on the crank can taste the age of a corpse.']
 ],
 [
 ['喝过河水，连自己为何拔刀都会忘掉。','Drink here and forget why you drew your blade.'],
 ['河边的名字一律倒着写，免得被顺流念走。','Write all names backwards or the river will read them away.'],
 ['蛟每年换一次皮。鳞下的人脸每年少一张。','The dragon sheds its skin each year. Each year one less face beneath.'],
 ['老婆婆给自己留下最后一碗。她忘记了喝。','The old woman kept one last bowl. She forgot to drink.']
 ],
 [
 ['十八副碗筷，十七位客人。主菜还在路上。','Eighteen places, seventeen guests. The main course is on its way.'],
 ['请客人摘下头盔。主人要亲眼看看成色。','Guests must remove their helmets. The host wishes to inspect the meat.'],
 ['这一桌的人早就没有胃了。饥饿还在。','None at the table have stomachs left. The hunger remains.'],
 ['酒坛封泥上是你的生辰。','Your birthday marks the seal of the wine jar.']
 ],
 [
 ['塔顶朝下，影子却一直伸到人间。','The towers point down. Their shadows reach the living.'],
 ['星官算出天亮的时辰，拿去给死人做了忌日。','The astrologer sold the hour of sunrise to the dead.'],
 ['钟摆每退一寸，就有一人重新走上刑场。','Each backward swing sends another soul back to the scaffold.'],
 ['月落之前，他曾向自己的影子认输。','Before moonset he conceded the duel to his own shadow.']
 ],
 [
 ['你踩在神的背上。大地正随他的呼吸起伏。','You walk on the back of a god. The earth rises with his breath.'],
 ['朝圣者掏空了神的骨头。里面的虫比神更古老。','Pilgrims hollowed out the bones. The worms inside predate the god.'],
 ['每次心跳，都有新的祭司从伤口里爬出来。','With each beat a new priest crawls from the wound.'],
 ['将军折断双翼，把它们留作凡人的路。','The general broke his wings to make a road for mortals.']
 ],
 [
 ['所谓太阳，是十八层地狱共同守着的一只眼睛。','The sun was an eye guarded by all eighteen courts.'],
 ['祭司代天闭眼。世上第一次有了影子之外的黑暗。','The priest closed the eye of heaven. Darkness stepped out of the shadows.'],
 ['缝线的末端就在此处。拔刀的人也得记得如何拆线。','The thread ends here. A blade can cut stitches as well as flesh.'],
 ['最后看见日出的人，把那一刻交给了你。','The last witness of sunrise left that moment in your keeping.']
 ]
]
const guidance=[
 ['向西找赤印，再从高廊折返开闩。白印在第二重院的东侧。','Find red in the west. Unbolt the upper walk, then look east for white.'],
 ['赤印只开抄近的棺道。白印在最东边，沿断崖折回。','Red opens a coffin shortcut. Turn back along the eastern cliff for white.'],
 ['东市有赤印。白印在北街尽头，回程的闩在白印旁。','Red lies in the east market. White waits beside the latch at the end of North Street.'],
 ['西渠的赤印绕过半座城。杀了水鬼，可借东渠避开白门。','Follow the west canal for red. Slay the wraith to bypass the white gate via the eastern sluice.'],
 ['赤印在矮墙外。泥佛脚下的白印可以从下层仰见。','Red lies beyond the low wall. Look up from below for white at the feet of the idol.'],
 ['先攀东侧刑架取白印，再往南下到赤印。针床缩回才可走。','Climb the eastern rack for white, then descend south for red. Wait for the spikes to retract.'],
 ['赤印只管回路。杀蟾后穿过池心，可不走白印长堤。','Red opens the way back. Kill the toad and cross the pool instead of taking the white levee.'],
 ['白印在北面的纸铺。过丧轿后，正街和下巷都能到赤印。','White is north of the paper shop. Beyond the bier, both the high and low alleys reach red.'],
 ['东侧石堆藏赤印。白印只通山脊便道，急着赶路可以绕行。','Seek red at the eastern cairns. White only opens the direct ridge crossing.'],
 ['此廊的颜色与来路相反，先白后赤。镜背藏着回到守卫处的门闩。','The gallery reverses the order. White, then red. Behind the mirror a latch leads back to the guard.'],
 ['竹林东南寻赤印。除去伞下客，便能绕过白门。','Seek red in the southeast grove. Kill the stranger under the umbrella to skirt the white gate.'],
 ['从东侧后台取赤印，白印在戏楼背面。最后的门闩通往开场处。','Take red behind the eastern stage, then white behind the theatre. The last latch returns to the opening act.'],
 ['沿西壁取白印。汲尸人身后的井道可绕过赤门外的埋伏。','Take white from the west wall. The dredger’s shaft bypasses the ambush outside the red gate.'],
 ['无常离得很近，赤印只开渡口近道。此去向东寻白印。','The reaper is near. Red opens a short crossing. Seek white far to the east.'],
 ['宴前取东边赤印，宴后到北席寻白印。别让屠夫堵住回廊。','East for red before the feast, north for white after. Keep the butcher out of the gallery.'],
 ['从高塔绕向白印，执星者在下方。再沿倒悬塔尖找赤印。','Circle the high tower for white. Descend to the stargazer, then seek red near the inverted spire.'],
 ['巨神左肩藏赤印，右肩藏白印。右边那条路只为返回。','Red is buried in the left shoulder. White opens a return path in the right.'],
 ['向北取白印。斩日轮遗民，或经东侧赤印登坛。','Seek white to the north. Slay the heir or ascend by the eastern red seal.']
]
