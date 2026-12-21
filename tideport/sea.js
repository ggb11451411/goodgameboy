import {ink,gold,mint,ivory,c,TAU,at,box,rect,tile,oval,shadow,sign,glow,star,spark,barrel,crate,wood,fish,put,sheet,rng,gradient,line,r,sin,cos,abs,min,max,fl} from '../pocket-town/px.js'
const palettes=[
 ['#55ded4','#18b5c6','#117db1','#195888','#ffe8ab','#91ce60','#449457'],
 ['#75f2ca','#1ab1b4','#178da6','#1c6393','#ffdc9c','#b1dd48','#3daf66'],
 ['#a4dfec','#4aa4d2','#317baa','#33447c','#e6efff','#84bac5','#368999'],
 ['#ffb7a2','#d5748b','#855988','#593971','#ffd078','#e98660','#a14460'],
 ['#82edd7','#298ca4','#244671','#23274a','#c8aa92','#749979','#386478'],
 ['#9aecde','#50abce','#5767c8','#3d3380','#ffcd93','#f4a565','#d95553']]
const red='#da413b',scarlet='#8c2a43',blue='#31577c',teal='#178793'
export const species=['#95e5ed','#ff754a','#ffda51','#82ffaf','#f39762','#79b5ff','#c2dbff','#f67c90','#bd8fee','#ffb052','#47ecdf','#fd7795','#93effe','#fe928e','#b892ff','#ff9f69','#5adca0','#ffe472']
export function catchIcon(idx,x=0,y=0,facing=1){
 at(x,y,()=>{
 const color=species[idx]
 if(idx%6===4){
 oval(0,0,8,7,ink);oval(0,0,7,6,color)
 for(let i of [-1,1]){for(let j=0;j<3;j++)line(i*5,j-1,i*10,5-j*3,ink,2)
 oval(i*11,-3,3,5,ink);oval(i*11,-3,2,4,color);box(i*3-1,-5,3,4,ivory);box(i*3,-4,2,2,ink)}
 }else if(idx%6===2){
 rect(-7,-7,15,13,ink,5);oval(0,-1,6,7,color);for(let j=-7;j<8;j+=4){rect(j-1,3,4,6,ink,1);box(j,3,2,4,color)}
 box(-4,-2,3,3,ink);box(2,-2,3,3,ink);box(-2,-6,4,1,ivory)
 }else{
 fish(0,0,color,idx%2?scarlet:blue)
 if(idx%3===2){line(5,0,14,-2,ink);box(-2,-8,3,5,ink);box(-1,-6,2,3,gold);box(0,-4,5,2,color)}
 if(idx%6===3){for(let j=-5;j<4;j+=4)box(j,-3,2,6,'#3a4883')}
 }
 },facing,1)
}
function pine(x,y,a,b,ice){
 shadow(x,y,13,5);rect(x-3,y-18,7,19,ink,1);box(x-2,y-16,3,15,'#a3694b')
 for(let j=0;j<3;j++){let w=14-j*2;for(let i=0;i<w;i++){
 let v=y-26-j*9+i;box(x-i-1,v,3+i*2,2,ink);box(x-i,v,i*2+1,1,b);box(x-i,v,i,1,i<w-2&&ice?ivory:a)
 }}
}
function house(x,y,col,shade,flip=1){
 at(x,y,()=>{
 shadow(0,0,35,8);tile(-25,-35,51,36,'#f6d08a','#b5674f','#fff6b2');box(-21,-32,41,29,'#ffe7b1')
 for(let i=0;i<8;i++)box(-21,-32+i*4,41,1,'#e4a875')
 tile(-9,-23,18,24,blue,'#4e3c57','#548ea8');box(-5,-19,10,10,'#7be3e3');box(4,-8,2,2,gold)
 for(let i of [-16,16]){tile(i-5,-23,11,13,'#6dc8d6',blue,'#bcffee');box(i,-22,1,8,ivory)}
 tile(10,-59,9,23,'#b05e54',scarlet,ivory)
 for(let j=0;j<18;j++){let w=20+r(j*.5);box(-w,-50+j,w*2,3,ink);box(-w+2,-50+j,w*2-4,1,j%5?col:shade)}
 box(-21,-49,43,2,'#fff6c699');tile(-18,-41,36,13,shade,ink,col);sign('FISH',0,-38)
 },flip,1)
}
function tower(x,y,ac){
 at(x,y,()=>{
 shadow(0,0,22)
 for(let j=0;j<57;j++){let w=9+fl(j/10),col=fl(j/11)%2?ac:ivory;box(-w,-56+j,w*2+1,1,ink);box(-w+1,-56+j,w*2-1,1,col);box(3,-56+j,w-3,1,'#4b326843')}
 for(let j of [-43,-21,-8])rect(-3,j,6,8,blue,2)
 tile(-15,-61,31,8,blue,ink,ivory);tile(-10,-76,21,17,gold,'#766779','#fff9b8')
 box(-6,-73,8,10,'#fffada');box(-3,-74,2,12,ink);box(4,-74,2,12,ink)
 for(let j=0;j<9;j++){box(-2-j,-85+j,5+j*2,2,ink);box(-j,-85+j,1+j*2,1,ac)}
 box(0,-92,1,8,ink);box(0,-92,8,4,ac);glow(0,-67,27,'#ffe17da6')
 })
}
function port(x,y,j,area){
 let d=j?1:-1,ac=j?'#159d91':red,shade=j?'#145574':scarlet
 at(x,y,()=>{
 for(let i=-3;i<=3;i++){
 let start=d>0?22:-85,z=i*14
 box(z-7,start+4,14,63,'#17466270')
 wood(z-7,start,15,61,0)
 }
 for(let i of [-1,1])for(let h of [25,49,73]){
 let a=i*46,b=h*d;tile(a-3,b-6,8,13,'#9e5537','#603243','#efa458');oval(a,b-6,4,3,'#d99146');box(a-2,b-7,3,2,ivory)
 }
 for(let i of [-1,1]){crate(i*33,d*51);barrel(i*24+4,d*32)}
 house(-11,d*82,ac,shade)
 tower(36,d*83,ac)
 for(let g of [-64,59])pine(g,d*89,'#6bb660','#27755b',area===2)
 })
}
export function harbor(area){
 let [light,water,med,deep,sand,grass,leaves]=palettes[area],rand=rng(area+127)
 return sheet(1900,1240,()=>at(830,472,()=>{
 box(-830,-472,1900,1240,gradient(-90,315,light,water,med,water,light))
 for(let j=0;j<90;j++){let x=rand()*1800-780,y=rand()*340-100;oval(x,y,15+rand()*51,5+rand()*19,j%3?deep+'1d':light+'38')}
 for(let j=0;j<350;j++){let x=rand()*1450-630,y=rand()*350-115,w=rand()*17;box(x,y,w,1,'#e7ffff36');box(x+3,y+3,w*.7,1,deep+'2d')}
 for(let j of [-1,1]){
 for(let i=-830;i<1070;i+=4){
 let x=i,y=(j<0?-121:244)+r(sin(x*.027)*7+sin(x*.07)*4+rand()*4)
 for(let [o,v] of [[-18,light+'96'],[-9,'#bafff090'],[-4,'#cafff1'],[-2,ivory],[0,'#b66959'],[3,'#e7a573'],[7,sand],[33,leaves],[37,grass]]){
 let t=y+j*o;box(x,j===1?t:t-550,4,550,v)}
 if(rand()<.32)box(i,y+j*16,3,2,'#ac644b')
 }
 for(let i=-770;i<990;i+=19){
 let y=(j<0?-204:322)+r(rand()*24)
 if(i%5===0)house(i,y-18,j<0?red:teal,blue)
 if(rand()>.25)pine(i,y,grass,leaves,area===2)
 if(rand()>.4)pine(i+8,y+19,grass,leaves,area===2)
 }
 for(let i=-770;i<960;i+=37){let y=(j<0?-275:383)+fl(rand()*11);for(let a=0;a<4;a++)pine(i,(y+j*a*37),grass,leaves,area===2)}
 for(let i=-730;i<900;i+=17){let y=j<0?-147:276;if(rand()<.41)oval(i,y,6,3,'#ad6f67');if(rand()<.3)box(i+4,y-1,3,2,'#ffc488')}
 }
 port(-69,-48,0,area);port(330,168,1,area)
 for(let x of [-396,563])for(let y=-82;y<=217;y+=24){oval(x,y,5,3,'#c5ffff7d');box(x-1,y-8,3,8,ink);box(x-3,y-7,7,5,red);box(x-3,y-5,7,2,ivory)}
 for(let i=0;i<75;i++){let x=-712+rand()*1650,y=rand()*300-78;if(x<-421||x>587){oval(x,y,13,6,light);oval(x,y-3,12,8,blue);oval(x-3,y-5,9,6,'#7787a4');box(x-7,y-9,9,2,'#c7d2d5')}}
 }))
}
export function waves(t,X,Y,W=610,H=535){
 let gx=fl(X/54),gy=fl(Y/25)
 for(let i=gx-2-fl(W/108);i<=gx+2+fl(W/108);i++)for(let j=gy-2-fl(H/44);j<=gy+2+fl(H/44);j++){
 let a=i*139.32+j*39.13,x=i*54+sin(a)*16+sin(t*1.2+a)*6,y=j*25+cos(a*7)*9+cos(t+a)*2
 if(y< -99||y>224||abs(x+69)<50&&y< -68||abs(x-330)<53&&y>190)continue
 let v=sin(t*2.5+a)
 box(x,y,5+v*3,1,v>.55?'#d1fff2a6':'#d4f9ff57')
 if(v>0){box(x+6,y-1,6*v,1,'#cdfff49a');box(x-1,y-1,4*v,1,'#ccfff694')}
 if(v>.98)spark(x-4,y+3,ivory,2)
 }
 for(let j=0;j<7;j++){let x=((t*19+j*191)%1160)-490,y=sin(t*.6+j)*11+(j*47%245)-79,a=r(sin(t*7+j)*3)
 line(x,y,x-6,y-3+a,'#142e5666',2);line(x,y,x+5,y-3+a,'#142e5666',2)
 line(x,y-38,x-7,y-41+a,'#2d4965',2);line(x,y-38,x+7,y-41+a,'#2d4965',2);line(x,y-39,x-6,y-42+a,ivory,2);line(x,y-39,x+6,y-42+a,ivory,2);box(x-1,y-41,4,3,ivory);box(x+3,y-41,2,1,gold)}
}
export function school(a,t,idx,active){
 const {x,y,left}=a
 oval(x,y,32,13,'#04345a3e')
 for(let j=0;j<22;j++){
 let q=j*TAU/22+t*.48;box(x+31*sin(q),y+14*cos(q),3,1,left?'#b4fff3':'#b4fff345')
 }
 for(let j=0;j<min(left,5);j++){let b=t*.98+j*1.63,xx=x+r(21*sin(b)),yy=y+cos(b*2.1)*8
 oval(xx,yy+3,8,3,'#07315b66')
 at(xx,yy,()=>catchIcon(idx,0,0,cos(b)>0?1:-1),.72,.72)
 if(j===0&&sin(t*4)>.25)spark(xx+4,yy-7,ivory,2)
 }
 if(active)glow(x,y,30,'#ffed5a50')
}
export function whirl(a,t){
 for(let j=0;j<32;j++){let ang=j*.57-t*3,d=1+j
 box(a.x+cos(ang)*d,a.y+sin(ang)*d*.58,7,2,j%3?'#26618598':'#b4fffc')
 }
 oval(a.x,a.y,7,3,'#273c70')
}
export function boat(p,stock,t,moving,speed,deck,crew,tint){
 let x=r(p.x),y=r(p.y)
 at(x,y,()=>{
 if(moving)for(let i=1;i<16;i++){
 let a=-19-i*(speed?4:2.4),k=sin(i*83+t*9);for(let d of [-1,1])box(a,d*(4+i*.35)+k*3,4+i%3,1+(i<9),i%3?'#d1fff5b0':'#abecf78a')
 }
 oval(0,2,24,6,'#14395e7f');oval(-4,3,17,3,'#15396a66')
 at(0,r(sin(t*2.9)*1.5),()=>{
 let main=['#db4740','#0f918c','#407ad0','#ff804e','#b95994','#dd4d35'][tint]
 for(let i=0;i<11;i++){
 let half=22+fl(deck*.7),a=half-fl(i/3)
 box(-a,-12+i,a*2+(10-i)*.55,2,ink)
 box(-a+1,-12+i,a*2+(10-i)*.55-3,1,i<2?ivory:i<8?main:blue)}
 box(-23,-12,49,2,ink);box(-22,-11,48,2,ivory);box(-21,-14,39,2,'#bc683a')
 for(let i of [-15,-5,5,15])box(i,-7,4,2,ivory)
 tile(-5,-28,20,16,ivory,'#b37359','#fff')
 box(-3,-25,16,7,blue);box(-2,-24,5,5,'#6cd8df');box(7,-24,5,5,'#6cd8df')
 tile(-8,-32,25,6,main,scarlet,'#ffdd89')
 box(1,-44,2,12,ink);box(-9,-43,10,6,main);box(-8,-42,7,1,gold)
 box(19,-24,2,12,ink);box(18,-26,4,4,gold)
 tile(-23,-24,8,12,blue,ink,metal);box(-23,-24,8,3,red)
 for(let j=0;j<min(stock,6);j++){let xx=-12+j%2*4,Y=-15-fl(j/2)*4;box(xx,Y-3,5,5,ink);box(xx+1,Y-2,4,3,gold)}
 if(crew){rect(14,-21,8,8,ink,2);box(15,-20,6,6,'#efb079');box(14,-22,8,4,gold);box(18,-18,1,2,ink)}
 for(let j=0;j<4;j++){let a=(j*6+t*12)%23;oval(-19-a*.52,-27-a,2+a/7,2+a/9,'#fcffefa8')}
 })
 },p.dir,1)
}
const metal='#7394a1'
