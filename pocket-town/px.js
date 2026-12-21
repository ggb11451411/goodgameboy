// Shared pixel brushes. World sprites are drawn at native resolution and scaled as one layer.
export const ink='#2a2039', ivory='#fff5da', gold='#ffcb45', mint='#6df4bc', TAU=Math.PI*2
export const {round:r,floor:fl,ceil,sin,cos,abs,min,max,PI,sqrt,hypot}=Math
export const clamp=(v,a,b)=>min(b,max(a,v)),dist=(a,b)=>hypot(a.x-b.x,a.y-b.y)
export function rng(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
export let c
export function context(g){c=g;c.imageSmoothingEnabled=false}
export function sheet(w,h,fn){let a=document.createElement('canvas'),b=c;a.width=w;a.height=h;context(a.getContext('2d'));fn();c=b;return a}
export function put(a,x,y,w=a.width,h=a.height){c.drawImage(a,r(x),r(y),r(w),r(h))}
export function at(x,y,fn,sx=1,sy=1){c.save();c.translate(r(x),r(y));if(sx!=1||sy!=1)c.scale(sx,sy);fn();c.restore()}
export function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(r(x),r(y),r(w),r(h))}
export function line(x,y,x1,y1,col,s=1){let n=max(1,abs(x-x1),abs(y-y1));for(let i=0;i<=n;i++)box(x+(x1-x)*i/n,y+(y1-y)*i/n,s,s,col)}
export function oval(x,y,w,h,col){w=r(w);h=r(h);if(h<=0)return;for(let i=-h+1;i<h;i++){let d=r(w*sqrt(1-(i/h)**2));box(x-d,y+i,d*2+1,1,col)}}
export function rect(x,y,w,h,col,a=2){
 a=min(a,fl(h/2),fl(w/2));box(x+a,y,w-2*a,h,col);for(let i=1;i<=a;i++){box(x+a-i,y+i,1,h-2*i,col);box(x+w-a+i-1,y+i,1,h-2*i,col)}
}
export function tile(x,y,w,h,fill,edge,lit,border=ink,b=2){rect(x,y,w,h,border,b);rect(x+1,y+1,w-2,h-2,edge,b-1);rect(x+1,y+1,w-2,h-4,fill,b-1);box(x+b,y+1,w-b*2,1,lit)}
export function gradient(y,h,...cols){let g=c.createLinearGradient(0,y,0,y+h);cols.forEach((color,i)=>g.addColorStop(i/(cols.length-1),color));return g}
export function glow(x,y,d,col){let g=c.createRadialGradient(x,y,0,x,y,d);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');box(x-d,y-d,d*2,d*2,g)}
export function shadow(x,y,w=13,h=4){oval(x,y,w,h,'#21143442');oval(x,y-1,w*.72,h*.67,'#22143b42')}
export function spark(x,y,col=ivory,n=2){box(x-n,y,n*2+1,1,col);box(x,y-n,1,n*2+1,col);box(x,y,1,1,'#fff')}
export function star(x,y){for(let i=0;i<2;i++){let l=i?gold:ink,k=1-i;box(x-2-k,y-4-k,5+2*k,8+2*k,l);box(x-4-k,y-2-k,9+2*k,4+2*k,l);box(x-k,y-6-k,1+2*k,2,l);box(x-3-k,y+3,2+k,2+k,l);box(x+2,y+3,2+k,2+k,l)}box(x-2,y-2,3,1,'#fff8af')}
const letters={
A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101311110e',H:'1111111f111111',I:'0e04040404040e',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191915131311',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',1:'040c040404040e',2:'0e11010204081f',3:'1e01010601011e',4:'02060a121f0202',5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204040404',8:'0e11110e11110e',9:'0e11110f01010e',0:'0e11111111110e'}
export function sign(str,x,y,col=ivory,k=1){
 let left=r(x-(str.length*6-1)*k/2)
 for(let l of str){let p=letters[l];if(p)for(let j=0;j<7;j++){let code=parseInt(p.slice(2*j,2*j+2),16);for(let i=0;i<5;i++)if(code&(16>>i))box(left+i*k,y+j*k,k,k,col)}left+=6*k}
}
export function coin(x,y){oval(x,y,6,7,'#552638');oval(x,y,5,6,'#f98b23');oval(x,y-1,5,5,'#ffe36a');oval(x,y,3,4,'#e4881d');box(x-1,y-3,2,6,'#ffe453');box(x-3,y-4,3,1,'#fffddb')}
export function wood(x,y,w,h,p=0){
 const [d,a,b,l]=[['#532939','#a25441','#ce7045','#faac5b'],['#4f3146','#a75751','#c57158','#ffb785'],['#201d3e','#553052','#7c4766','#ac6477']][p]
 box(x,y,w,h,d);for(let i=0;i<h-1;i+=5){let t=min(4,h-i-1);box(x+1,y+i+1,w-2,t,i%2?a:b);box(x+1,y+i+1,w-2,1,l);box(x+3,y+i+2,1,1,d);box(x+w-4,y+i+2,1,1,d);box(x+fl(w*.32),y+i+3,fl(w*.32),1,d+'63')}
}
export function barrel(x,y,mode=0){
 let a=mode?'#bb6b54':'#da893d',b=mode?'#7f4156':'#94502c'
 shadow(x,y,11);rect(x-9,y-17,18,18,ink,3);rect(x-8,y-16,16,16,b,2);box(x-6,y-14,9,13,a)
 for(let i=-6;i<7;i+=4)box(x+i,y-14,1,13,b)
 for(let j of [-4,-12]){box(x-9,y+j,18,2,'#453450');box(x-6,y+j,8,1,'#a299a2')}
 oval(x,y-16,8,4,ink);oval(x,y-16,7,3,'#ed9a59');oval(x,y-16,5,2,b)
}
export function crate(x,y,col=0){
 shadow(x,y,12);let a=col?'#b26466':'#c17436',b=col?'#fca573':'#ffbe65'
 tile(x-10,y-17,20,18,a,'#864437',b);box(x-8,y-14,16,11,'#73393b')
 for(let i=-7;i<8;i+=4)box(x+i,y-14,3,11,a)
 line(x-8,y-14,x+6,y-5,b,2);line(x-8,y-5,x+6,y-14,b,2);box(x-9,y-16,2,14,b);box(x+7,y-16,2,14,b)
}
export function bun(x,y,n=0){
 rect(x-9,y-1,19,6,ink);rect(x-8,y,17,4,'#e07625');box(x-7,y+1,15,2,'#ffbc50')
 for(let i=0;i<=(n?1:0);i++){let b=y-3-i*4;rect(x-10,b-1,21,5,ink,1);box(x-9,b,19,3,'#79302a');box(x-8,b,15,1,'#ba4832');box(x-8,b-1,17,1,'#fc3');line(x+2,b-1,x+4,b+1,'#ffdf42',2);line(x+4,b+1,x+7,b-1,'#ffdc45',2)}
 y-=n?4:0;box(x-10,y-6,21,2,'#396031');for(let j=-9;j<10;j+=5)rect(x+j,y-7,5,3,'#a3dd30',1);box(x-8,y-8,17,2,'#f44734')
 rect(x-9,y-14,19,7,ink,3);rect(x-8,y-13,17,6,'#ef8627',2);rect(x-7,y-13,15,4,'#ffc645',2)
 for(let i of [-5,0,4])box(x+i,y-11-(i?0:1),2,1,'#fff7b0')
}
export function fish(x,y,col='#52cadf',dark='#2b638f',big=0){
 at(x,y,()=>{for(let j=0;j<5;j++){box(-11+j,-5+j,1,11-j*2,ink);if(j>0)box(-11+j,-4+j,1,9-j*2,col)}
 box(-4,-6,6,3,ink);box(-3,-5,4,2,col);box(-1,4,5,3,ink);box(0,4,3,2,col)
 oval(1,0,9,6,ink);oval(1,0,8,5,dark);oval(1,1,8,4,col);oval(1,3,6,2,ivory);box(-3,-3,6,1,ivory)
 box(4,-2,3,3,ivory);box(5,-2,2,3,ink);box(-2,1,3,2,dark);box(-4,0,2,2,dark);box(-6,-1,1,1,ivory)
 if(big)star(-1,-9)})
}
export function bottle(x,y,col=mint,type=0){
 rect(x-4,y-13,9,7,ink,1);box(x-3,y-12,7,3,'#da8349');box(x-3,y-12,6,1,'#ffd489');box(x-2,y-8,5,5,'#b7cdee')
 if(type%2)tile(x-7,y-5,15,13,'#b7cdee','#7770a6',ivory)
 else{oval(x,y+1,8,8,ink);oval(x,y+1,7,7,'#b9cef2')}
 oval(x,y+2,6,5,col);box(x-5,y-1,11,3,col);box(x-4,y+4,9,2,'#33145055');box(x-5,y-2,3,2,ivory);box(x-5,y,1,2,ivory);box(x+2,y+2,2,1,ivory);box(x-1,y-8,1,4,'white')
}
export const herbColors=['#ff6487','#62f4c0','#7ebeff','#ffc652','#ce95ff','#fff7df']
export function leaf(x,y,s,a,b){for(let j=0;j<6;j++){let w=min(3,j+1,6-j);box(x+s*j-w,y-j,2*w,2,b);box(x+s*j-w+1,y-j,2*w-1,1,a)}}
export function herb(x,y,i){
 const col=herbColors[i%6];box(x-1,y-9,2,12,'#184552');leaf(x,y,-1,'#45c789','#19576b');leaf(x,y-1,1,'#96e46d','#217b68')
 if(i%3===1){leaf(x,y-4,-1,col,'#25829d');leaf(x,y-7,1,col,'#25829d');leaf(x,y-9,-1,col,'#25829d');return}
 if(i%3===2){for(let j of [-5,3,0]){oval(x+j,y-9-abs(j),4,5,ink);oval(x+j,y-9-abs(j),3,4,col);box(x+j-2,y-11-abs(j),2,2,ivory)}return}
 for(let j=0;j<5;j++){let a=TAU*j/5,X=x+4*sin(a),Y=y-11+4*cos(a);oval(X,Y,3,4,'#8a365e');oval(X,Y-1,3,3,col);box(X-1,Y-2,2,1,ivory)}oval(x,y-11,2,3,gold)
}
const outfits=[['#f43d41','#a02040','#ff9061'],['#2aaac0','#315c87','#6dedeb'],['#e88722','#a24237','#ffcd3d'],['#9859cd','#562f80','#d3a3ed'],['#589347','#265956','#a6e868'],['#e55e80','#8a3660','#ffb6aa']]
export function person(x,y,v,t,moving=0,dir=1,job='',carry=0){
 shadow(x,y,10);let step=sin(t*14),a=moving?r(step*2):0,b=moving?-abs(a):r(cos(t*3+v)*.45), [coat,shade,hi]=outfits[v%6],skin=['#ffcc93','#ffdbaf','#d1895f','#ffdaaa','#ffba91'][v%5],hair=['#793533','#5a3041','#85412d','#664182','#d49856','#32344a'][v%6],witch=job==='witch',chef=job==='chef'
 at(x,y,()=>{
 for(let h of [-1,1]){let d=h*a;rect(h*4-3+d,-7,6,7-abs(max(0,d)),ink,1);box(h*4-2+d,-6,4,3,shade);box(h*4-1+d,-3,3,1,'#c58162')}
 at(0,b,()=>{
 rect(-8,-19,16,14,ink,3);rect(-7,-18,14,12,shade,2);rect(-6,-17,12,9,coat,2);box(-5,-16,10,2,hi)
 if(chef){box(-4,-15,10,8,ivory);box(-3,-10,6,2,'#ffa355');box(-4,-17,2,4,ivory);box(4,-17,2,4,ivory)}
 if(witch){rect(-9,-10,18,5,ink);box(-7,-10,14,3,shade);box(-5,-8,11,1,gold);box(-1,-16,4,4,gold);box(0,-15,2,2,mint)}
 for(let h of [-1,1]){let d=h*a;rect(h*7-3-d,-16+d,6,9,ink,2);box(h*7-2-d,-15+d,4,5,coat);box(h*7-2-d,-11+d,4,3,skin)}
 rect(-10,-32,21,17,ink,4);rect(-9,-31,19,14,hair,4)
 rect(-7,-28,16,12,'#cc7357',3);rect(-6,-28,15,11,skin,3)
 box(-8,-26,4,6,hair);box(-9,-22,3,3,skin);box(-5,-28,8,3,hair);box(-4,-27,3,4,hair);box(2,-28,3,2,hair)
 for(let j of [-2,5]){let blink=(t+v+.3)%4.1<.11;box(j,-23+2*blink,2,blink?1:4,ink);if(!blink)box(j,-23,1,1,'white');box(j-1,-19,3,1,'#f78a79')}
 box(2,-19,2,1,'#9b4844')
 if(witch){for(let j=0;j<13;j++){let w=fl(j*.8);box(3-w-j*.25,-42+j,w*2+2,1,ink);if(j>1)box(4-w-j*.25,-42+j,w*2,1,shade);if(j>4)box(3-w,-42+j,4,1,coat)}
 rect(-14,-30,28,5,ink,2);box(-12,-29,25,2,coat);box(-7,-32,16,2,'#e08a48');star(6,-32)
 }else if(chef||v%3===2||job==='cap'){
 rect(-10,-36,20,10,ink,4);rect(-9,-35,18,8,coat,3);box(-6,-35,11,2,hi);box(-8,-32,2,3,hi);rect(-3,-30,17,4,ink,1);box(-2,-29,15,2,hi)
 box(1,-34,4,4,ivory);box(2,-33,2,2,gold)
 }else{rect(-8,-33,16,5,ink);rect(-7,-32,14,4,hair);box(-6,-30,6,1,'#ffc68c99');if(v%2)rect(-12,-29,5,11,ink)}
 if(carry){box(6,-8,17,2,ink);for(let j=0;j<min(carry,3);j++)at(15,-11-j*6,()=>bun(0,0),.65,.65)}
 })},dir,1)
}
export function icon(name,x=0,y=0){
 at(x,y,()=>{
 if(name==='money')coin(0,0)
 else if(name==='burger')bun(0,4)
 else if(name==='fish')fish(0,0)
 else if(name==='potion')bottle(0,3)
 else if(name==='star')star(0,0)
 else if(name==='book'){tile(-9,-10,18,21,'#c55539','#8c3243','#ffad5e');box(-7,7,14,2,ivory);box(-6,-8,2,15,'#ee7545');star(2,-1)}
 else if(name==='shop'){tile(-10,-4,20,15,'#ffde88','#dd7842',ivory);tile(-3,0,7,11,'#6d4044',ink,ivory);rect(-12,-9,24,10,ink);for(let i=0;i<5;i++){let l=i%2?ivory:'#ff5445';rect(-10+i*4,-8,4,9,l,1);box(-10+i*4,-7,4,4,i%2?'#ffe2b2':'#ffc171')}}
 else if(name==='map'){for(let i=-1;i<=1;i++){let j=i*7-4;tile(j,-9+abs(i)*2,9,18,i?ivory:'#ffdb8a','#d58a46',ivory);box(j+1,-3,7,5,i?'#6fc7b6':'#95db6d')}oval(3,-5,5,6,'#a1393a');oval(3,-6,4,5,'#ff504b');box(2,-7,3,3,ivory);line(3,-2,3,2,'#a1393a',2)}
 else if(name==='bolt'){
 for(let j=0;j<12;j++){let u=fl(j*.68);box(1-u,-11+j,9,2,ink);box(-1-u,j,9,2,ink)}
 for(let j=0;j<10;j++){let u=fl(j*.68);box(2-u,-10+j,6,1,'#fff6ae');box(-2-u*.84,j+1,6,1,'#ff8c20')}
 box(-5,0,10,2,ink);box(-2,0,6,2,'#ffaf22')
 }
 else if(name==='lock'){rect(-5,-8,11,12,ink);rect(-3,-6,7,10,'#9893ab');tile(-8,-2,17,12,'#e9ab48','#b56338','#ffe997');box(-1,2,3,4,ink)}
 else if(name==='clock'){oval(0,0,9,10,ink);oval(0,0,8,9,'#f9863b');oval(0,0,6,7,ivory);box(-1,-4,2,6,ink);box(0,0,5,2,ink)}
 else if(name==='heart'){for(let j=0;j<8;j++)box(j-8,j,17-j*2,1,'#ff4b61');oval(-4,-2,4,6,'#ff4b61');oval(4,-2,4,6,'#ff4b61');box(-6,-5,3,2,ivory)}
 })
}
