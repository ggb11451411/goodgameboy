import {at,box,rect,oval,shadow,sign,bun,ink,gold,mint,ivory,spark,wood,line,gradient,person,star,glow,rng,sheet,put,context,tile,r,sin,cos,fl,abs,min,max,c} from '../pocket-town/px.js'
const white='#fff4db',red='#e33838',berry='#8a2942',deep='#4d2d40',metal='#8393a0',steel='#a8c4c2'
const hues=[['#e4453c','#a1263d','#ff9463','#67bfb1'],['#149b99','#22516d','#74eacf','#e5a663'],['#ed7c2f','#9d3340','#ffc869','#58a48e'],['#a44b89','#5b345e','#ff95c7','#9397ce'],['#3876ae','#313767','#69cbe8','#8ec698'],['#c24939','#6a2945','#fda551','#54a99e']]
function palm(x,y,k=1){
 at(x,y,()=>{
 for(let i=0;i<12;i++){let b=sin(i*.24)*9;rect(b-4,-i*6,9,8,'#7d4846');box(b-2,-i*6,4,5,'#c27543');box(b-3,-i*6+1,6,1,'#f9ac53')}
 for(let i=0;i<9;i++){let d=i%2?-1:1;for(let j=0;j<31;j++){let h=sin(j*.101)*6+1,z=-65+(.03*j*j)-(i*.122+.57)*j;box(4+d*j,z,2,h+1,'#205261');box(4+d*j,z-2,2,h,'#258566');if(j%6<4)box(4+d*j,z-2,1,h*.44,'#66bd5d')}}
 for(let i of [-1,4,8])oval(i,-62+r(sin(i)*3),3,4,'#8a4829')
 },k,k)
}
function booth(x,y,ac,b,lit){
 shadow(x,y,39,10)
 for(let i of [-1,1]){
 let v=x+i*32;tile(v-10,y-34,21,40,ac,b,lit);tile(v-10,y-29,21,24,ac,b,lit)
 for(let j=0;j<3;j++)box(v-8,y-25+j*7,17,2,b);tile(v-1+i*8-5,y-35,10,40,ac,b,lit)
 }
 box(x-5,y-22,10,27,deep);box(x-2,y-21,5,25,metal);tile(x-20,y-31,40,28,white,'#ce8759','#fff');box(x-18,y-9,36,2,ac)
 for(let i of [-1,1]){oval(x+i*10,y-20,8,5,'#d68a78');oval(x+i*10,y-21,7,4,'#fff');at(x+i*10,y-21,()=>bun(0,0),.55,.55)}
 box(x-2,y-37,4,13,red);box(x-1,y-39,2,4,ivory)
}
function shrub(x,y){
 tile(x-14,y-13,28,15,'#cf6041','#803347','#ffcb6b')
 for(let j=-10;j<12;j+=5){let Y=y-15-fl(8*cos(j*.12));oval(x+j,Y,7,8,'#266050');oval(x+j-1,Y-2,6,5,j%3?'#5dad4d':'#349767');box(x+j-2,Y-6,4,2,'#b5d950')}
}
function glass(x,y){
 tile(x,y,51,34,steel,'#6996a2','#c9efdf',deep)
 box(x+3,y+3,45,25,'#386783');box(x+4,y+5,43,21,'#75c4d0');box(x+4,y+18,43,8,'#539e96')
 for(let i of [12,18,34])line(x+i,y+7,x+i-7,y+18,'#a3edf0',3)
 box(x+22,y+1,4,27,ink);box(x+23,y+2,2,25,metal)
}
export function scene(area){
 let [ac,b,lit,floor]=hues[area],rnd=rng(110+area)
 return sheet(1100,900,()=>at(550,450,()=>{
 box(-550,-450,1100,900,gradient(-360,240,'#519bd6','#92e2e6','#ffe39e'))
 for(let j=0;j<35;j++){let x=fl(rnd()*1050-525),y=fl(-380+rnd()*205);for(let i=-3;i<4;i++){oval(x+i*8,y-2,11,4+fl(rnd()*9),'#fffcdf')}}
 oval(106,-205,24,25,'#fff5af');glow(106,-205,66,'#fff399a0')
 for(let i=-550;i<550;i+=27){let h=fl(40+rnd()*68),y=-85-h;box(i,y,28,h,'#6bb1b8');box(i+18,y,9,h,'#5197aa');for(let b=5;b<h;b+=9)for(let j=3;j<22;j+=6)box(i+j,y+b,4,4,rnd()<.7?'#4391a0':'#ffe9ac')}
 box(-550,-124,1100,574,'#55b899')
 for(let i=-540;i<535;i+=60)palm(i,-111,rnd()*.8+.6)
 for(let y of [-126,256]){box(-550,y,1100,59,'#627184');box(-550,y,1100,5,'#374459');box(-550,y+53,1100,7,'#3a4861');for(let i=-540;i<550;i+=45)box(i,y+27,26,2,white)}
 for(let i=-500;i<501;i+=30){box(i,229,29,23,'#e3b592');box(i,253,29,3,'#f7e0b7');box(i,317,29,24,'#f3d6b5')}
 for(let i=-480;i<500;i+=81){shrub(i,344);palm(i+30,365,1.16)}
 rect(-283,-139,566,377,ink,10);rect(-280,-137,560,371,b,8)
 box(-275,-109,550,337,white)
 for(let y=-6;y<13;y++)for(let x=-15;x<15;x++)box(x*18,y*17,18,17,(x+y)%2?'#ffe2b5':'#fff6d6')
 for(let x=-270;x<270;x+=18)for(let j of [-1,1]){
 box(x,j<0?-47:58,18,6,x%36===0?lit:ac)
 box(x,j<0?-43:57,18,2,b)
 }
 for(let x=-270;x<270;x+=18)for(let y=0;y<5;y++){box(x,-127+y*16,18,16,'#418489');box(x+1,-126+y*16,17,15,floor);box(x+1,-126+y*16,15,1,'#ffffff45')}
 box(-270,-94,540,14,white);for(let x=-270;x<270;x+=14){box(x,-94,7,7,ac);box(x+7,-87,7,7,ac)}
 for(let x of [-245,-174,-67,15,129,192])glass(x,-114)
 for(let i=-10;i<=10;i++){let x=i*25;box(x,-63,25,18,'#48868a');box(x+1,-62,24,16,floor);box(x+2,-60,19,1,'#fff8cf');box(x+9,-58,7,1,deep)}
 tile(-264,-74,528,14,steel,'#67818e',white)
 for(let i=-255;i<248;i+=18){let x=i+rnd()*8;box(x,-79,6,11,(rnd()<.5?red:gold));box(x+1,-82,4,4,white);box(x,-73,6,3,white)}
 for(let i=-11;i<=11;i++){
 let x=i*24-12,col=i%2?white:ac;rect(x,-141,25,32,ink,3);rect(x+1,-140,23,30,i%2?'#efb479':b,3);rect(x+1,-140,23,25,col,3);box(x+1,-136,23,5,i%2?'#fff':lit);box(x+1,-120,23,2,'#ffd27980')
 }
 tile(-84,-158,168,41,b,deep,lit,ink,5);rect(-81,-155,162,33,ac,5)
 for(let i=-76;i<=76;i+=8){box(i,-153,2,2,ivory);box(i,-126,2,2,ivory)}
 sign('BURGER',-31,-145,deep,2);sign('BURGER',-31,-146,white,2)
 at(40,-134,()=>bun(0,0,1),1.55,1.55);star(68,-138)
 for(let i of [-119,119,-222,222]){
 box(i,-111,2,17,deep);rect(i-8,-101,18,9,ink,4);rect(i-7,-100,16,7,ac);box(i-5,-93,12,3,'#ffca52');glow(i,-91,20,'#ffdf6c87')
 }
 for(let i of [-1,1]){
 for(let j=-40;j<228;j+=15)tile(i*268-4,j,9,16,ac,b,lit)
 for(let j of [-243,243])shrub(j,-14)
 for(let j of [163,213])for(let x of [76,186])booth(i*x,j,ac,b,lit)
 for(let j of [136,214])shrub(246*i,j)
 palm(303*i,126,1.8);palm(287*i,252,1.4)
 }
 box(-26,106,52,119,b);box(-24,106,48,119,ac);box(-21,106,2,119,lit);box(19,106,2,119,lit)
 for(let j=123;j<222;j+=18){line(-7,j,0,j-4,lit,2);line(0,j-4,7,j,lit,2)}
 for(let j of [-1,1])for(let i=0;i<11;i++)tile((26+i*22)*j-(j<0?22:0),217,23,15,ac,b,lit)
 for(let i of [-239,-143,143,239])shrub(i,78)
 for(let j=0;j<31;j++){let x=rnd()*490-245,y=rnd()*79-29;box(x,y,2,1,'#cd85584a')}
 }))
}
export function item(i,x=0,y=0){
 if(i===0){rect(x-10,y-5,20,12,ink,4);rect(x-9,y-4,18,10,'#b73043',3);rect(x-8,y-4,16,7,'#fa7162',3);oval(x+4,y-1,3,3,'#ffe1b4');box(x-6,y-3,4,1,'#ffc697')}
 if(i===1){oval(x,y,10,6,ink);oval(x,y-1,9,4,'#8d3c2a');oval(x,y-2,8,3,'#c06036');for(let j of [-4,0,4])line(x+j-2,y-4,x+j+1,y,'#652727',2)}
 if(i===2)bun(x,y+4)
 if(i===3){tile(x-5,y-7,12,17,'#eb4343','#ac3040',ivory);box(x-5,y-3,12,5,white);box(x-7,y-8,15,3,ink);box(x-6,y-8,13,2,white);line(x+2,y-9,x+4,y-13,'#278ea3',2)}
 if(i===4){for(let j=-7;j<8;j+=3){let m=y-11+fl(abs(j%4));box(x+j-1,m,4,12,ink);box(x+j,m+1,2,12,gold)}
 tile(x-8,y-2,17,12,red,berry,'#ff9d42');box(x-3,y+1,7,4,gold)}
 if(i===5){tile(x-7,y-4,14,13,white,'#c56a52','#fff');oval(x,y-4,7,3,deep);box(x-6,y+1,12,4,'#ab5831');box(x+6,y-2,5,2,ink);box(x+9,y-1,2,6,ink);box(x+6,y+4,5,2,ink)}
 if(i===6){for(let j=0;j<10;j++)box(x-5+j/2,y+j,11-j,1,'#e98c36');oval(x,y-2,8,6,ink);oval(x,y-3,7,5,'#ff8b9e');oval(x-1,y-7,5,5,ivory);oval(x+2,y-11,2,3,red)}
}
function cabinet(x,y,w,ac,b,lit){
 shadow(x,y,w*.6,6);tile(x-w/2,y-24,w,26,ac,b,lit);tile(x-w/2-2,y-26,w+4,15,'#bbd5cb',metal,white)
 for(let j=-w*.37;j<w*.44;j+=8)box(x+j,y-8,4,5,b)
}
export function machine(o,t,locked,active,level){
 const {x,y,i}=o
 if(locked){
 at(x,y,()=>{tile(-25,-18,50,19,'#bd8b70','#845761','#ffc589');box(-22,-13,44,3,ink);for(let j=-20;j<18;j+=8)line(j,-14,j+3,-11,gold,2);sign('SOON',0,-9,ivory)})
 return
 }
 at(x,y-7,()=>{
 cabinet(0,0,54,'#7092a2','#415671',white)
 if(i===0){
 tile(-24,-50,48,37,'#84ddda','#447899',ivory)
 for(let j of [-11,11]){tile(j-10,-46,20,29,'#5095ae','#397497',steel);box(j-8,-43,15,6,'#a3e0e2');item(0,j,-29);box(j-8,-22,16,2,white)}
 box(-19,-8,27,3,ivory);box(13,-9,4,4,mint)
 }else if(i===1){
 tile(-24,-39,48,18,metal,'#4a4d67',white);for(let j=-17;j<20;j+=5)box(j,-34,3,6,deep)
 tile(-27,-26,54,16,ink,'#6a3c3b',steel);for(let j=-22;j<27;j+=5)box(j,-23,2,10,'#a75a3c')
 item(1,-11,-18);item(1,11,-18)
 for(let j=-2;j<=2;j++)oval(j*9,-6,2,3,j%2?gold:red)
 for(let j=0;j<5;j++){let n=(t*16+j*8)%21;oval(-17+j*8+sin(t*3+j)*3,-22-n,1+n*.1,2+n*.08,'#fffdea93')}
 }else if(i===2){
 tile(-24,-38,48,16,'#368860','#29655f',white)
 for(let j=0;j<6;j++)oval(-17+j*7,-31,4,4,j%2?'#8fce43':red)
 tile(-21,-27,42,15,'#efae62','#99452a','#ffe28d');bun(-7,-16);box(11,-34,6,16,red);box(12,-37,4,4,white);box(17,-31,5,12,gold)
 }else if(i===3||i===5){
 tile(-21,-48,42,34,i===3?red:'#804339',berry,ivory);tile(-18,-35,36,19,deep,ink,metal)
 for(let j=-12;j<=12;j+=8)box(j,-33,5,5,j%3?gold:red)
 item(i,2,-16);sign(i===3?'SODA':'CAFE',0,-45,ivory)
 }else if(i===4){
 tile(-21,-33,42,20,'#bd793b','#754041',ivory)
 for(let j of [-10,10]){item(4,j,-24);box(j-1,-15,3,11,ink)}
 }else{tile(-20,-42,40,26,'#ffc1c1',berry,ivory);item(6,0,-20);sign('ICE',0,-39,ink)}
 if(level>0)star(-23,-7)
 if(active)glow(0,-18,38,'#ffec8166')
 })
}
export function counter(x,y,area){
 let [a,b,l]=hues[area]
 cabinet(x,y,67,a,b,l)
 tile(x-29,y-25,22,12,ivory,'#ffbc78','#fff');tile(x+4,y-36,24,21,metal,'#445873',white);tile(x+7,y-34,18,11,'#254252','#40717e',steel);box(x+10,y-30,12,3,mint);box(x+10,y-21,12,2,ink);box(x-5,y-23,4,8,red)
}
export function car(x,y,j){at(x,y,()=>{shadow(0,0,31,6);tile(-20,-21,37,19,steel,deep,white);box(-2,-20,3,8,ink);tile(-30,-12,60,13,j%2?gold:'#ee5c4d',berry,white);for(let i of [-18,18]){oval(i,-1,6,7,ink);oval(i,-1,3,4,metal)}box(26,-10,4,4,white)},j%2?1:-1,1)}
