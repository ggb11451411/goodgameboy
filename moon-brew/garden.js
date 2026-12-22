import {at,box,rect,tile,oval,shadow,sign,line,gradient,glow,wood,bottle,herb,leaf,herbColors,barrel,crate,star,spark,rng,sheet,put,ink,gold,mint,ivory,r,fl,sin,cos,TAU,min,max,abs} from '../pocket-town/px.js'
const purple='#684184',dusk='#3d295c',black='#17142e',lav='#c29cef',leafy='#25877a',violet='#ae65e1'
const palettes=[['#201443','#53327d','#92549d','#463863','#464878','#348197'],['#143456','#27637e','#749fa7','#244761','#206378','#37baad'],['#331a50','#8c426f','#df7888','#503361','#693d6c','#9e518b'],['#242359','#445ca1','#8a9bcb','#303863','#475ba7','#82bde2'],['#282242','#81436c','#ffab79','#562649','#753c50','#d27643'],['#17143b','#462e90','#996fd7','#2f275b','#623f99','#b976ef']]
function cloud(x,y,c,n){for(let j=0;j<7;j++)oval(x+j*8,y-6*abs(sin(x*j)),8+n,n+j%4,c)}
function tree(x,y,q,sz,lights){
 at(x,y,()=>{
 shadow(0,0,34,8);rect(-7,-40,15,42,black);box(-6,-40,10,39,'#472640');box(-4,-23,2,17,'#753e58')
 for(let i=0;i<4;i++){
 let k=28-i*4,h=-24-i*16
 for(let j=0;j<k;j++){
 let w=fl(j*.82)+r(1.5*sin(j*.56))
 box(-w-1,h-k+j,w*2+3,5,black);box(-w,h-k+j,w*2+1,2,q[3]);box(-w+1,h-k+j,w*1.3,2,q[4])
 if(j%8<5)box(-w+1,h-k+j,w*.33+2,2,q[5])
 if(j>5&&j%5===0)box(w-2,h-k+j,3,3,q[4])
 }
 if(lights)for(let j=0;j<3;j++){let a=fl(cos(x+i*j)*13);box(a,h-5,2,2,gold);glow(a,h-5,9,'#ffcc5a90')}
 }
 },sz,sz)
}
function cap(x,y,col,s=1){
 at(x,y,()=>{
 shadow(0,0,7,2);rect(-3,-9,7,10,black);box(-2,-8,5,7,'#c794bb');box(-2,-6,2,5,ivory)
 rect(-8,-16,17,10,black,4);rect(-7,-15,15,8,col,3);rect(-5,-14,7,2,ivory,1);box(3,-12,2,2,ivory);box(-4,-10,2,2,'#fff7b5');box(-5,-7,12,1,'#5c2b6d')
 glow(0,-10,17,col+'59')
 },s,s)
}
function lantern(x,y){
 tile(x-6,y-13,13,17,'#f48131','#a1494c','#ffc448',black)
 box(x-3,y-10,7,9,'#fff59b');box(x,y-12,1,12,'#e99542');box(x-3,y-16,7,4,black);box(x-7,y-13,15,2,'#974350')
 glow(x,y-7,26,'#ff9a428f')
}
function pole(x,y){
 shadow(x,y,9);box(x-3,y-50,7,50,black);box(x-2,y-48,3,46,'#924953');box(x-6,y-50,22,5,black);box(x-5,y-49,20,2,'#c17961');box(x+10,y-47,2,10,black);lantern(x+10,y-29)
}
function books(x,y,c,seed){
 const rand=rng(seed)
 tile(x-29,y-56,59,58,'#331937','#513254','#e8a365')
 for(let j=0;j<3;j++){
 let h=y-5-j*17
 for(let i=-23;i<24;i+=6){
 let hi=6+fl(rand()*9);box(x+i,h-hi,5,hi,herbColors[fl(rand()*6)]);box(x+i,h-hi+2,4,1,'#773456');box(x+i+1,h-3,3,1,'#7f4188')
 }
 wood(x-27,h,55,5,2)
 }
 for(let i of [-16,5,19])at(x+i,y-23,()=>bottle(0,0,i<0?mint:c),.75,.75)
}
function shop(x,y,q){
 at(x,y,()=>{
 shadow(0,0,92,13)
 rect(-88,-84,176,84,black,3);wood(-84,-82,168,80,2)
 for(let i of [-1,1]){books(i*53,-6,q[5],32+i);tile(i*87-4,-78,9,77,'#8b4d6a','#502649','#ce8959')}
 tile(-24,-64,48,61,black,dusk,'#d99a6b',black,11)
 tile(-21,-62,42,59,'#422358','#2b1840','#b47265',black,10)
 for(let i of [-1,1])tile(i*9-8,-54,16,27,'#f5b260','#a5555d','#ffefb8',black,6)
 box(-16,-43,32,2,black);box(-15,-50,2,20,'#fff5af');box(9,-21,4,5,gold);box(-18,-18,36,1,'#7d4566')
 tile(39,-137,19,65,'#513458','#391d48','#c16f5a')
 for(let i=-135;i< -86;i+=6){box(41,i,15,2,'#8b4b65');box(42,i+2,4,3,'#cd7051')}
 tile(36,-139,25,7,'#a65860',black,'#ffc566')
 for(let i=0;i<7;i++){
 let w=49+i*8,z=-118+i*7
 for(let h=0;h<8;h++){box(-w-h,z+h,2*w+2*h,3,black);box(-w-h+2,z+h,w*2+2*h-4,1,h<3?q[5]:q[4])}
 for(let j=-w+4;j<w;j+=12)box(j,z+1,2,6,'#2c1837ad')
 box(-w,z+7,w*2,2,'#2a173f')
 }
 box(-105,-68,210,4,black);box(-101,-68,201,2,'#e8a267')
 for(let j of [-87,86]){box(j,-68,2,15,ink);lantern(j,-44)}
 for(let j of [-1,1])line(0,-132,j*51,-70,black,5)
 for(let j=0;j<59;j++){let w=r(.78*j);box(-w,-128+j,w*2+1,1,'#251937');box(-w+1,-128+j,max(1,w*2-1),1,j%5?q[3]:'#582e64')}
 oval(0,-94,18,19,black);oval(0,-94,16,17,'#ba6c54');oval(0,-94,14,15,'#342552');oval(0,-94,11,12,gold);oval(4,-98,10,11,'#342552');spark(7,-99,ivory,3);glow(0,-94,29,'#e1ad533e')
 tile(-35,-76,70,15,'#602b54','#3a2547','#df8768');sign('MOONBREW',0,-72,'#ffd279')
 for(let j of [-1,1]){barrel(j*98,1,1);cap(76*j,1,j<0?'#e77387':'#5eeac9',1.4)}
 glow(-4,-40,37,'#f4a4365d')
 })
}
export function garden(area){
 let q=palettes[area],rd=rng(5713+area)
 return sheet(1600,1050,()=>at(800,520,()=>{
 box(-800,-520,1600,1050,gradient(-350,240,q[0],q[1],q[2]))
 for(let i=0;i<425;i++){
 let x=rd()*1400-700,y=rd()*280-397;box(x,y,1,1,ivory);if(i%12===0)spark(x,y,lav,2)
 }
 glow(-75,-205,70,'#f2d78870');oval(-75,-205,27,28,'#ffde99');oval(-72,-209,26,26,'#fff4bc');oval(-85,-214,6,4,'#ffdf8c');oval(-81,-196,8,6,'#ffdb9b')
 for(let j=0;j<17;j++)cloud(-710+rd()*1350,-142-rd()*68,q[4]+'94',6)
 for(let j=0;j<37;j++){let x=-720+j*42;for(let i=0;i<60;i++)box(x-i,-164+sin(j)*22+i,i*2+1,2,q[3])}
 box(-800,-117,1600,650,q[3])
 for(let j=-735;j<706;j+=16)tree(j,-97+rd()*21,q,rd()*.68+.57,j%5===0)
 for(let i=0;i<1200;i++){let x=rd()*1220-610,y=rd()*472-120;oval(x,y,rd()*18+2,rd()*8+2,rd()>.5?q[4]+'88':q[0]+'3f')}
 for(let j=0;j<2800;j++){
 let x=rd()*1194-597,y=rd()*449-125;box(x,y,2,2,q[5]);box(x+3,y-1,1,2,q[5]+'b8')
 if(j%7===0)box(x+2,y-2,2,2,j%3?'#f7bce2':'#fff59d')
 }
 for(let j=-25;j<26;j++)for(let i=-2;i<=2;i++){
 let d=i*11,A=[{x:j*15,y:16+d},{x:d,y:j*12}]
 for(let a of A){if(a.y< -78)continue;let x=a.x+rd()*3,y=a.y+rd()*3;rect(x-7,y-5,15,11,q[1],3);rect(x-6,y-5,13,9,j%2?'#74587f':'#82638d',3);box(x-3,y-4,6,1,'#a182ac')}
 }
 for(let i of [-1,1]){
 wood(-382,i<0?-86:126,765,7,2)
 for(let j=-374;j<=374;j+=22){let y=i<0?-86:126;tile(j-3,y-8,7,22,'#844967','#492443','#d0937d');box(j-2,y-7,4,2,lav)}
 for(let j=0;j<10;j++){tree((403+rd()*28)*i,-62+j*32,q,1.55,j%2);cap(i*(367+rd()*20),-47+j*28,herbColors[j%5],1.1)}
 for(let j=0;j<14;j++){let x=i*(89+rd()*252);cap(x,119-rd()*12,herbColors[j%4],rd()+.48)}
 for(let j of [114,244,352])pole(i*j,124)
 for(let j of [139,274,358])pole(i*j,-78)
 for(let j=0;j<40;j++){
  let x=i*(60+rd()*295),y=-73+rd()*161
  leaf(x,y,j%2?1:-1,q[5],q[3])
 }
 }
 shop(0,-76,q)
 for(let x=-600;x<=600;x+=24){
  let bank=abs(x)<110?85:0
  tree(x,235+sin(x)*12+bank,q,1+rd()*.56,x%5===0)
  tree(x+10,267+rd()*16+bank,q,1.35,x%5===0)
  tree(x,363+sin(x)*33,q,1.8,x%6===0)
 }
 for(let j of [-1,1]){pole(j*62,174);crate(j*52,170);cap(j*77,172,herbColors[area],1.2)}
 for(let x of [-98,-50,135])cap(x,118,mint)
 }))
}
export function bed(a,t,ready,pct,i){
 at(a.x,a.y-7,()=>{
 shadow(0,0,30,8);tile(-28,-21,56,25,'#7f4053','#4a2746','#d78d65',black);rect(-25,-19,50,16,'#49223c',2)
 for(let j=-18;j<=18;j+=12){
 let color=herbColors[i]
 if(ready)at(j-1,-16+cos(t*2+j),()=>herb(0,0,i),.8,.86)
 else at(j-1,-16,()=>herb(0,0,i),.22+pct*.5,.2+pct*.51)
 if(ready)box(j-2,-28,2,2,color)
 }
 for(let j=-18;j<=18;j+=12){
 oval(j,-10,5,3,'#9e5258')
 if(ready){at(j,-10+sin(t*2+j),()=>herb(0,0,i),j%4?.88:1,1)}
 else{at(j,-10,()=>herb(0,0,i),.3+pct*.55,.24+pct*.59)}
 }
 for(let j of [-24,21]){box(j,-3,4,5,'#d28d78');box(j+1,-2,1,2,ink)}
 if(ready){glow(0,-22,27,herbColors[i]+'38');spark(sin(t*2)*22,-22+cos(t*4)*6,herbColors[i],2)}
 })
}
export function pot(a,t,col,lit){
 at(a.x,a.y-4,()=>{
 shadow(0,0,30,8)
 for(let j of [-1,1]){line(j*12,-15,j*18,1,black,4);line(j*15,-20,j*23,-28,'#b77858',3)}
 for(let j=-4;j<=4;j++){let h=9+r(sin(t*7+j)*4);box(j*4-1,-h,5,h,'#ff5636');box(j*4,-h/2,3,h/2+1,gold)}
 oval(0,-20,22,18,black);oval(0,-21,20,15,'#382750');oval(-5,-22,14,13,'#55416d');box(-15,-23,3,8,lav);star(0,-17)
 oval(0,-32,24,9,black);oval(0,-33,22,7,'#ae7398');oval(0,-33,19,5,col)
 for(let i=0;i<7;i++){let j=(t*(lit?27:13)+i*8)%33;oval(sin(j*.18+i)*12,-33-j,1+j%2,2+j%2,col)}
 glow(0,-35,lit?60:37,col+'66')
 })
}
export function stand(o,t,amt){
 at(o.x,o.y+27,()=>{
 shadow(0,0,43,8);wood(-38,-22,76,26,2);tile(-40,-28,80,15,'#e7a775','#93555e','#ffecaa',black)
 box(-29,-14,59,15,'#71387b');box(-26,-12,53,1,gold);sign('POTIONS',0,-10,'#ffdf83')
 for(let i of [-28,27])lantern(i,-26)
 bottle(-12,-25,mint);bottle(12,-25,'#f46c93',1)
 })
}
export function cat(a,t){
 at(a.x,a.y,()=>{
 shadow(0,0,10);line(-6,-5,-12,-8+sin(t*3)*3,black,3);rect(-6,-14,13,14,black);box(-4,-9,9,6,'#504473')
 for(let i of [-1,1]){for(let j=0;j<5;j++)box(i*5-j,-21+j,j*2+1,1,black);box(i*5-1,-19,3,3,'#ce6182')}
 rect(-8,-16,17,12,black,3);box(-4,-4,9,2,'#d54f74')
 for(let i of [-1,1]){box(i*4-1,-12,3,4,gold);box(i*4,-11,1,2,ink);box(i*5-1,-2,3,2,ivory)}
 box(-1,-9,3,1,'#ffa395')
 },a.dir,1)
}

export function cartSprite(a,t,full){
 at(a.x,a.y,()=>{
  shadow(0,6,42,7)
  for(let dir of [-1,1]){
   let x=dir*25
   oval(x,5,9,9,black);oval(x,5,7,7,'#c67d5b');oval(x,5,5,5,'#432845');oval(x,5,2,2,gold)
   box(x-1,-30,3,30,black);box(x,-30,1,30,gold)
  }
  wood(-31,-10,63,14,1)
  for(let j=-2;j<3;j++)at(j*10,-11,()=>herb(0,0,(j+4)%6),.84,.74)
  for(let j=-3;j<=3;j++)tile(j*10-5,-33,11,12,j%2?'#e6526c':ivory,'#ae5361','#ffdf94')
  tile(-17,-10,35,12,'#412548',black,'#fcb362')
  sign('BLOOM',0,-8,gold)
  if(full){glow(0,-19,42,'#ffd66266');star(0,-40+sin(t*4)*2)}
 })
}
