/* Shorelines, seabed, collision and chart all use the same set of rock faces. */
(()=>{
'use strict';
const W=36000,H=7800,TAU=2*Math.PI,clamp=(a,l,h)=>Math.max(l,Math.min(h,a));
const biome=(x,y)=>y<2200?(x<12000?0:x<24000?1:2):y<4900?(x<12000?3:x<24000?4:5):x<18000?6:7;
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const sites=[
 [3625,365,'潮汐花园','Tide Gardens'],[8250,1090,'双拱海门','Twin Arches'],
 [15500,1200,'夜帆号残骸','The Nightjar'],[19300,915,'海藻长廊','Kelp Arcade'],
 [26000,1390,'冰棱之牙','Icefang'],[30250,1485,'白鲸冰川','Whale Glacier'],
 [3575,3330,'断柱回廊','Shattered Court'],[7750,3000,'潮王座厅','Throne of Tides'],
 [13975,2490,'萤灯水母湾','Lantern Bay'],[17250,3825,'倒悬秘穴','Hanging Vault'],
 [27250,3195,'赤石熔炉','Cinder Forge'],[33175,4215,'蒸汽天井','Steam Well'],
 [5575,6615,'鲸落峡谷','Whalefall'],[15100,5820,'无声钟楼','Silent Belfry'],
 [22050,5310,'裂隙之门','Rift Gate'],[28000,6180,'地心之眼','Caldera Eye'],
 [33800,6750,'熄火祭坛','Ash Altar']
].map(([x,y,zh,en])=>({x,y,zh,en}));
const beaches=[[200,1650],[2700,4800],[7150,9160],[14250,16100],[17650,19900],[21700,23000]];
const sandbars=[[315,845],[1040,1510],[2690,3120],[4220,4760],[7440,7970],[8260,8990],
 [14540,15200],[15440,15980],[17710,18370],[19000,19860],[21900,22620]];
const islands=[],F=480,NX=Math.ceil(W/F),NY=Math.ceil(H/F);
const bins=Array.from({length:NX*NY},()=>[]);
// Cross sections are left to right, encoded as x, upper face, lower face.
function ridge(points,bed=false){
 const seed=77+islands.length*317,rand=rng(seed);
 const x0=points[0][0],x1=points[points.length-1][0];
 const kind=bed?6:biome((x0+x1)/2,points[points.length>>1][1]+10);
 const a=[];
 for(let i=1;i<points.length;i++){
  const p=points[i-1],q=points[i],w=q[0]-p[0],n=Math.ceil(w/(kind===2?74:66));
  for(let j=0;j<n;j++){
   const t=j/n,x=p[0]+t*w;
   const y=p[1]+(q[1]-p[1])*t+(j?(rand()-.5)*(kind===2?51:31):0);
   const b=bed?H+900:p[2]+(q[2]-p[2])*t+(j?(rand()-.5)*(kind===2?76:36):0);
   a.push([x,y,b]);
  }
 }
 const last=points[points.length-1];
 a.push([last[0],last[1],bed?H+900:last[2]]);
 const y0=Math.min(...a.map(p=>p[1])),y1=Math.max(...a.map(p=>p[2]));
 const outline=a.map(([x,y])=>[x,y]).concat(a.slice().reverse().map(([x,,b])=>[x,b]));
 const edges=[];
 for(let i=0;i<outline.length;i++){
  const [x,y]=outline[i],[u,v]=outline[(i+1)%outline.length],dx=u-x,dy=v-y,len=dx*dx+dy*dy;
  if(len>0)edges.push({x,y,dx,dy,len,inv:1/len,nx:dy/Math.sqrt(len),ny:-dx/Math.sqrt(len),minX:Math.min(x,u),maxX:Math.max(x,u),minY:Math.min(y,v),maxY:Math.max(y,v)});
 }
 // Most moving bodies only need the few edges near their x position.
 // Preserve the full nearest-edge search for penetrations and large radii.
 const base=Math.floor(x0/192),columns=[];
 for(let j=base;j<=Math.floor(x1/192);j++)
  columns.push(edges.filter(e=>e.maxX>=j*192-160&&e.minX<=(j+1)*192+160));
 const island={a,x0,x1,y0,y1,outline,edges,kind,seed,bed,columns,base};
 islands.push(island);
 for(let j=Math.max(0,Math.floor(y0/F)-1);j<=Math.min(NY-1,Math.floor(y1/F)+1);j++)
 for(let i=Math.max(0,Math.floor(x0/F)-1);i<=Math.min(NX-1,Math.floor(x1/F)+1);i++)bins[i+NX*j].push(island);
 return island;
}
// Volcanic spines break the bottom into broad trenches with open ridges above.
// Sample the ledges in world coordinates, without scaling their decoration.
const bed=ridge([
 [-1750,6765],[0,6870],[1090,7040],[1310,6180],[1510,6020],[1710,5360],[2230,5280],[2510,5580],[2870,6300],[3020,6950],
 [3925,7170],[5525,7215],[6500,7290],[7050,7090],[7710,6610],[8200,6300],[8510,6100],[8800,6570],[9250,7160],
 [9700,7510],[10000,7640],[10600,7670],[11100,7635],[11400,7380],[12050,7440],[13525,7125],[14100,7030],[15600,7090],
 [16100,7400],[16800,7660],[17800,7560],[18500,7590],[19030,7490],[19575,7155],[20240,6840],[20720,6600],[21050,6885],
 [22100,7305],[23450,7275],[24000,7130],[24450,6680],[24760,6110],[25020,5970],[25380,5800],[25600,6040],[25800,6900],[26375,7175],
 [27125,7255],[28250,7460],[29750,7155],[30825,6735],[31880,7080],[32320,6360],[32440,5930],[32700,5590],[32990,5930],[33400,7215],
 [34475,7170],[34700,6440],[35000,6090],[35350,5920],[36000,5710],[37750,6190]
],true);
// The shore between the coves breaks into deep open blue channels. These
// cross sections are independent of the size of foreground fauna and art.
ridge([[-550,452,1760],[80,390,1630],[460,309,1500],[820,322,1320],[1240,281,1340],[1530,316,1150],[1730,459,910],[1900,720,755]]);
ridge([[2320,721,810],[2460,485,917],[2720,308,910],[3150,397,1024],[3410,489,987],[3660,524,891],[3980,434,830],[4260,354,910],[4600,386,970],[4810,438,818],[5130,570,651]]);
// Split underpass beneath Tide Gardens and the reef at the channel mouth.
ridge([[2850,1470,1500],[3000,1420,1630],[3350,1350,1780],[3930,1440,1720],[4240,1290,1750],[4560,1330,1610],[4690,1410,1430]]);
ridge([[5210,670,720],[5440,439,840],[5700,508,953],[6000,709,890],[6060,780,810]]);
ridge([[6920,648,670],[7010,527,1050],[7120,470,1080],[7390,362,804],[7690,346,749],[7990,312,681],[8440,310,704],[8830,348,831],[9060,386,769],[9330,565,639]]);
ridge([[7110,1670,1700],[7390,1487,1920],[7710,1435,1890],[8040,1385,1760],[8340,1455,1880],[8660,1370,1770],[9020,1570,1800],[9340,1620,1660]]);
// Broken shelf and a southern approach to the wreck.
ridge([[10140,905,973],[10620,731,1200],[10960,797,1260],[11530,671,1140],[12010,870,1000],[12190,919,942]]);
ridge([[13620,680,740],[14110,429,810],[14370,376,821],[14850,302,765],[15200,348,712],[15730,319,673],[16110,378,638],[16350,507,536]]);
ridge([[13800,1920,1940],[14100,1750,1990],[14770,1710,2140],[15480,1625,2120],[15880,1680,2130],[16520,1560,1980],[17050,1820,1870]]);
ridge([[17110,564,612],[17540,377,676],[18130,352,737],[18610,393,721],[19020,307,683],[19440,293,614],[19900,361,722],[20240,583,625]]);
ridge([[18230,1570,1610],[18420,1280,2040],[18580,1200,2280],[18870,1390,1580],[19420,1322,1810],[19930,1660,2100],[20330,1710,1880],[20510,1780,1820]]);
ridge([[21130,810,846],[21410,510,994],[21700,439,1010],[22170,371,1005],[22690,416,952],[23080,368,839],[23350,546,787],[23440,683,727]]);
ridge([[21800,1960,2010],[22230,1710,2340],[22800,1780,2210],[23420,1710,2080],[23840,1430,2120],[24440,1610,1910],[25040,1690,1730]]);
// Ice shelves. Long leads in the floes leave a straight route past the glacier.
ridge([[24030,665,712],[24500,452,890],[25040,501,879],[25690,353,1060],[26310,500,757],[27100,589,651]]);
ridge([[27980,414,449],[28620,300,643],[29130,337,798],[29960,244,458],[30300,296,621],[30910,297,668],[31680,447,501]]);
ridge([[26270,2200,2300],[26430,1850,2690],[26900,1750,2900],[27470,2050,2810],[27720,2330,2410]]);
ridge([[28740,2700,2770],[29050,2050,2890],[29310,2260,3130],[29830,2580,2900],[30300,2355,2720],[31110,2400,2860],[31340,2010,2870],[31750,2630,2710]]);
ridge([[32510,1490,1560],[32760,1310,1720],[33150,1250,1750],[34010,1370,1610],[34840,1100,1720],[35220,1020,1610],[36780,930,1440]]);
ridge([[33230,481,526],[33600,308,586],[33820,302,621],[34170,446,490]]);
// Masonry, grottoes and thermal ridges.
ridge([[-1250,2550,3195],[850,2535,3165],[1400,2355,3060],[2050,2265,2865],[2475,2310,2565],[2825,2370,2400]]);
ridge([[3981,2325,2385],[4293,2250,2715],[4605,2265,2940],[5015,2070,2790],[5327,2190,2460],[5444,2295,2370]]);
ridge([[9834,2580,2655],[10146,2115,3060],[10556,2010,3570],[10829,2325,3480],[11180,2925,3225],[11316,3000,3060]]);
ridge([[-1200,3900,4755],[975,3840,4680],[1500,3690,4515],[2150,3840,4380],[2625,3780,4125],[2875,3975,4050]]);
ridge([[4077,3960,4005],[4335,3720,4410],[5017,3630,4680],[5393,3765,4890],[5886,4110,4650],[6544,4140,4560],[7038,4095,4665],[7743,4035,4545],[8401,3975,4485],[8824,4245,4305]]);
ridge([[10062,4410,4470],[10354,4290,4695],[10939,4365,4920],[11310,4200,4710],[11563,4305,4335]]);
ridge([[12534,3280,3390],[12846,2835,3735],[13217,2625,4450],[13490,2940,4240],[13802,3315,3720],[14016,3585,3600]]);
ridge([[15202,2850,2910],[15475,2760,2970],[15963,2753,3090],[16314,2670,3000],[16879,2595,2895],[17250,2595,2970],[17523,2760,2805]]);
ridge([[20710,4120,4200],[20900,3850,4570],[21120,3780,4910],[21400,4070,4710],[21803,4215,4665],[22232,4395,4470]]);
ridge([[14379,5070,5100],[15014,4650,5430],[15554,4560,5385],[16306,4800,5205],[16941,4740,5430],[17505,4830,5565],[18116,4935,5205],[18421,5085,5130]]);
ridge([[23729,3495,3525],[23943,3045,3960],[24489,2715,3990],[24821,2820,3630],[25172,3195,3270]]);
ridge([[26481,4005,4080],[26927,3720,4305],[27491,3720,4470],[27844,3600,4140],[28361,3510,4095],[29019,3615,4440],[29630,3825,3990],[29794,3900,3960]]);
ridge([[31144,3705,3750],[31573,3390,3990],[32041,3375,4050],[32314,3135,3855],[32782,3120,3705],[33231,3480,3525]]);
ridge([[33150,2430,2460],[33625,2235,2775],[34300,2355,2670],[35050,2265,2865],[37250,2460,2730]]);
ridge([[34075,4725,4785],[34525,4410,5145],[35225,4260,5295],[37250,4845,5145]]);
// Lower labyrinth.
ridge([[4587,5745,5790],[4899,5505,5985],[5543,5535,5835],[5991,5400,5970],[6498,5535,5880],[7044,5280,5850],[7863,5475,5580]]);
// The central cleft is a short dive straight into black water.
ridge([[9606,6015,6060],[9977,5580,6285],[10425,5520,6075],[10854,5700,6225],[11200,5900,5930]]);
ridge([[11820,5640,5685],[12005,5385,6375],[12648,5220,6240],[13019,5865,5910]]);
ridge([[14403,6285,6300],[14637,6090,6420],[15281,6105,6540],[15749,6030,6495],[16022,6165,6270]]);
ridge([[21330,5880,5910],[21583,5685,6105],[22188,5850,6405],[22617,5715,6240],[23319,5550,6300],[23845,5790,5865]]);
ridge([[24227,4830,4875],[24597,4575,4980],[25124,4680,5250],[25826,4560,5385],[26489,4935,5280],[26898,5010,5070]]);
ridge([[29201,5190,5220],[29650,5070,5310],[30098,4950,5520],[30566,4770,5430],[31249,4695,5235],[31873,4890,5055],[32224,4965,4995]]);
function heightAt(q,x,n=1){
 const p=q.a;
 let a=0,b=p.length-1;
 while(b>a+1){const i=(a+b)>>1;if(p[i][0]>x)b=i;else a=i}
 return p[a][n]+(p[b][n]-p[a][n])*(x-p[a][0])/(p[b][0]-p[a][0]);
}
const floor=x=>heightAt(bed,clamp(x,0,W));
function near(x,y,r){return r>=F?islands:bins[clamp(Math.floor(x/F),0,NX-1)+NX*clamp(Math.floor(y/F),0,NY-1)]}
function closeEdges(q,x,r){
 return r>160?q.edges:q.columns[clamp(Math.floor(x/192)-q.base,0,q.columns.length-1)]
}
function solid(x,y,r=0){
 if(x<r||x>W-r||y>=H-r)return true;
 if(y+r<0)return false;
 for(const q of near(x,y,r)){
  if(y+r<q.y0||x+r<q.x0||x-r>q.x1||y-r>q.y1)continue;
  if(x>=q.x0&&x<=q.x1&&heightAt(q,x)<=y&&(q.bed||heightAt(q,x,2)>=y))return true;
  if(!r)continue;
  for(const e of closeEdges(q,x,r)){
   const u=x-e.x,v=y-e.y;
   if(x>e.maxX+r||x<e.minX-r||y>e.maxY+r||y<e.minY-r)continue;
   const t=clamp((u*e.dx+v*e.dy)*e.inv,0,1),a=u-t*e.dx,b=v-t*e.dy;
   if(a*a+b*b<r*r)return true;
  }
 }
 return false;
}
function resolve(o,r=0){
 let x=o.x,y=o.y;
 for(let step=0;step<8;step++){
  const ax=x,ay=y;
  x=clamp(x,r,W-r);
  if(y>=H)y=floor(x)-r-.2;
  for(const q of near(x,y,r)){
   if(y+r<q.y0||x+r<q.x0||x-r>q.x1||y-r>q.y1)continue;
   const inside=x>=q.x0&&x<=q.x1&&heightAt(q,x)<=y&&(q.bed||heightAt(q,x,2)>=y);
   let dist=inside?Infinity:r*r,ex,ey,nx,ny,hit=false;
   for(const e of (inside?q.edges:closeEdges(q,x,r))){
    const u=x-e.x,v=y-e.y;
    if(!inside&&(x>e.maxX+r||x<e.minX-r||y>e.maxY+r||y<e.minY-r))continue;
    const t=clamp((u*e.dx+v*e.dy)*e.inv,0,1),a=u-t*e.dx,b=v-t*e.dy,d=a*a+b*b;
    if(d>=dist)continue;
    hit=true;dist=d;ex=a;ey=b;nx=e.nx;ny=e.ny;
   }
   if(hit){
    if(dist>1e-9){const k=(inside?-1:1)/Math.sqrt(dist);nx=ex*k;ny=ey*k}
    x+=nx*(r+.17)-ex;y+=ny*(r+.17)-ey;
   }
  }
  if(x===ax&&y===ay)break;
 }
 if(o.x===x&&o.y===y)return false;
 o.x=x;o.y=y;return true;
}
function shape(c,path){
 c.beginPath();c.moveTo(path[0][0],path[0][1]);
 for(let j=1;j<path.length;j++)c.lineTo(path[j][0],path[j][1]);c.closePath();
}
function mini(c){
 c.save();c.lineJoin='round';c.lineWidth=19;
 for(const q of islands){
  shape(c,q.outline);c.fillStyle='#081729';c.fill();
  c.strokeStyle=['#339588','#417d67','#8ccfe0','#99866b','#9465af','#ce7459','#315775','#994f57'][q.kind];c.stroke()
 }
 c.restore();
}

// Sparse static painted tiles. Each detail has its own seed, so tiles agree
// at the seam and revisiting an evicted reef never changes its silhouette.
const palette=[
 ['#05172c','#083145','#0f5462','#1e8181','#58baa3','#b5e9b4'],
 ['#041b29','#0c3542','#125453','#1e7460','#5a9c61','#b1ce75'],
 ['#0a213d','#18476d','#2d719d','#58abca','#98dfea','#e2ffff'],
 ['#091b31','#193542','#2d5155','#537674','#7b9e87','#ddd3a3'],
 ['#0b142e','#241f49','#3c3370','#6d579a','#a789d5','#ffd7fc'],
 ['#160f20','#301b2b','#57303a','#a14a40','#e97044','#ffd678'],
 ['#050c21','#0a1c37','#122e50','#214b70','#3889a6','#9de7e3'],
 ['#100a17','#2c1425','#4e1f31','#882b39','#e74b45','#ffbe75']
];
let c;
function poly(color,...pts){
 c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
 c.closePath();c.fillStyle=color;c.fill()
}
function line(color,w,...pts){
 c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
 c.strokeStyle=color;c.lineWidth=w;c.stroke()
}
function dot(x,y,r,color,ry=r,rot=0){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,ry,rot,0,TAU);c.fill()
}
function grad(x,y,x1,y1,...cols){
 const g=c.createLinearGradient(x,y,x1,y1);
 cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g
}
function glow(x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
// Build a seamless, embossed limestone material once. Every octave is periodic
// so inset ledges and cut faces can use the same texture at different scales.
function sheet(w,h){
 const a=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas');
 a.width=w;a.height=h;return a
}
let chalk;
function limestone(){
 const size=256,n=size*size,tex=sheet(size,size),g=tex.getContext('2d');
 if(typeof g.createImageData!=='function')return null;
 const pic=g.createImageData(size,size);
 if(!pic||!pic.data)return null;
 const out=pic.data,height=new Float32Array(n),r=rng(239341);
 const knots=new Float32Array(n);
 for(let i=0;i<n;i++)knots[i]=r()-.5;
 for(let grid=4,amp=1;grid<=128;grid*=2,amp*=.565){
  const pitch=size/grid,mask=grid-1;
  for(let y=0;y<size;y++){
   const j=Math.floor(y/pitch),k=((j+1)&mask)*size,b0=j*size;
   let t=y/pitch-j;t*=t*(3-2*t);
   for(let x=0;x<size;x++){
    const i=Math.floor(x/pitch),u=(i+1)&mask;
    let s=x/pitch-i;s*=s*(3-2*s);
    const a=knots[b0+i]*(1-s)+knots[b0+u]*s,b=knots[k+i]*(1-s)+knots[k+u]*s;
    const h=a*(1-t)+b*t;
    height[y*size+x]+=amp*(.54*h-.93*Math.abs(h))
   }
  }
 }
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=y*size+x,dx=height[i]-height[y*size+((x-1)&255)],dy=height[i]-height[(i-size)&65535];
  const slope=.58*dx+dy;
  const h=height[i],brightness=clamp(13*slope+1.39*h+.33+(r()-.5)*.15,-1,1);
  const light=brightness>0;
  out[i*4]=light?164:1;out[i*4+1]=light?218:8;out[i*4+2]=light?199:20;
  out[i*4+3]=light?Math.min(112,143*brightness*brightness):Math.min(208,-215*brightness)
 }
 g.putImageData(pic,0,0);return tex
}
function stone(x,y,t,scale,alpha){
 if(chalk===undefined)chalk=limestone();
 if(!chalk)return;
 const period=256*scale;
 c.save();c.globalAlpha=alpha;
 for(let a=Math.floor((x-4)/period)*period;a<x+t+4;a+=period)
 for(let b=Math.floor((y-4)/period)*period;b<y+t+4;b+=period)c.drawImage(chalk,a,b,period,period);
 c.restore()
}
// A bounded set of individual colony and rock stamps keeps the moving
// viewport cheap even when several tile edges cross a large fern at once.
const stamps=new Map();
function print(key,x,y,w,h,px,py,paint){
 let a=stamps.get(key);
 if(!a){
  a=sheet(px,py);const main=c;c=a.getContext('2d');c.lineJoin=c.lineCap='round';
  paint(px,py);c=main;
  if(stamps.size>=80){
   const first=stamps.keys().next().value,old=stamps.get(first);
   stamps.delete(first);old.width=old.height=1
  }
  stamps.set(key,a)
 }else{stamps.delete(key);stamps.set(key,a)}
 c.drawImage(a,x,y,w,h)
}
function ovalLight(x,y,w,h,col){
 c.save();c.translate(x,y);c.scale(1,h/w);glow(0,0,w,col);c.restore()
}
function stoneProfile(x,y,w,h,r){
 const n=13;
 c.beginPath();
 for(let i=0;i<=n;i++){
  const phi=i*TAU/n,u=Math.cos(phi),v=Math.sin(phi),scale=.83+r()*.22;
  const a=x+w*scale*Math.sign(u)*Math.pow(Math.abs(u),.79),b=y+h*scale*Math.sign(v)*Math.pow(Math.abs(v),.71);
  if(!i)c.moveTo(a,b);else c.lineTo(a,b)
 }
 c.closePath();
}
function stoneStamp(k,j){
 const p=palette[k],r=rng(291545+917*k+342*j);
 ovalLight(83,96,79,23,'#010a1bd7');
 stoneProfile(80,62,68,46,r);
 c.save();c.clip();
 c.fillStyle=grad(77,14,90,99,p[4],p[2],p[1],p[0],'#02091a');
 c.fillRect(0,0,160,120);
 for(let i=0;i<16;i++){
  const x=8+r()*145,y=19+r()*76,w=7+r()*46,h=8+r()*22;
  stoneProfile(x,y,w,h,r);
  c.fillStyle=grad(x,y-h,x+w*.22,y+h,p[y<44?4:2]+'8e',p[1]+'00',p[0]+'a7');c.fill()
 }
 c.save();c.translate(-40*j,-21*k);stone(j*40,k*21,169,1.02,.96);c.restore();
 ovalLight(52,18,90,41,p[5]+'76');
 for(let i=0;i<36;i++){
  const x=11+r()*136,y=26+r()*44,s=.4+1.8*r();
  dot(x,y+1,s,p[4]+'8d',s*.67);dot(x,y,s,p[0]+'ae',s*.67)
 }
 c.restore()
}
function boulder(x,y,w,h,p,r,m=0){
 const k=palette.indexOf(p),j=Math.floor(r()*4);
 print('r'+k+j,x-w*.69,y-h*.77,w*1.40,h*1.57,160,120,()=>stoneStamp(k,j))
}
// Broken pockets of light sand between the coral heads. Paint inside the
// ledge clip with the same height profile as the collision contour.
function sand(q,X,Y,T){
 for(const [a,b] of sandbars){
  if(a<q.x0||b>q.x1||a>X+T+10||b<X-10)continue;
  const start=Math.max(a,Math.floor((X-30)/10)*10),end=Math.min(b,X+T+34);
  for(let x=start;x<=end;x+=10){
   const y=heightAt(q,x);
   const h=Math.min(1,(x-a)/91,(b-x)/91)*(46+8*Math.sin(x/31)+4*Math.sin(x/13));
   if(h<1||y<Y-86||y>Y+T+20)continue;
   const g=grad(x,y,x,y+h,'#f1e8ab','#cdb570','#947b55','#18444600');
   dot(x,y,16,g,h);
  }
  for(let x=start;x<=end;x+=10){
   const y=heightAt(q,x),r=rng(Math.imul(x*x+71,3911));
   if(x-a<42||b-x<42||y<Y-86||y>Y+T+20)continue;
   for(let i=0;i<16;i++){
    const u=x+r()*10,v=y+r()*32;
    dot(u,v,.45+r()*1.76,r()<.51?'#41462763':'#fff4b89a',.32+r()*.55)
   }
   if(r()<.047){
    const v=y+r()*15+6;
    dot(x,v+2,6,'#614c3f7a',2);
    const f=r()*TAU,size=.8+r()*.68;
    for(let i=0;i<5;i++){
     const z=f+i*TAU/5;
     line('#b94126',2.9*size,x,v,x+Math.sin(z)*6*size,v+Math.cos(z)*5*size);
     line('#ffab5e',1.72*size,x,v-1,x+Math.sin(z)*6*size,v-1+Math.cos(z)*5*size)
    }
   }else if(r()<.22){
    const v=y+17+r()*16;
    for(let i=0;i<3;i++){
     const u=x-7+r()*14,w=1.8+r()*4.5,s=v+r()*5;
     dot(u,s+1,w+1,'#3c382d77',w*.6);
     dot(u,s,w,grad(u,s-w*.67,u,s+w*.72,'#fce4b3','#937b61','#474542'),w*.67)
    }
   }
  }
 }
}
function rockBody(q,X,Y,T){
 const x0=Math.max(q.x0,X-230),x1=Math.min(q.x1,X+T+230);
 let first=0,last=q.a.length-1;
 if(q.bed){
  let a=0,b=last;
  while(b-a>1){const i=(a+b)>>1;if(q.a[i][0]>x0)b=i;else a=i}
  first=a;last=b;
  while(last<q.a.length-1&&q.a[last][0]<x1)last++;
  if(q.a.slice(first,last+1).every(pt=>pt[1]>Y+T+4))return
 }
 const p=palette[q.kind],ice=q.kind===2;
 const floorColor=(n,alpha='')=>grad(17500,0,18500,0,palette[6][n]+alpha,palette[7][n]+alpha);
 c.save();
 if(q.bed)shape(c,[...q.a.slice(first,last+1),[q.a[last][0],H+900],[q.a[first][0],H+900]]);
 else shape(c,q.outline);
 c.clip();
 c.fillStyle=q.bed?floorColor(0):grad(0,q.y0,0,q.y1,p[3],p[1],p[0],'#020a1b');
 c.fillRect(X-5,Y-5,T+10,T+10);
 // Basalt slabs sit in on the cross section with a soft bed of shadow
 // beneath them. Stratification stays fixed when a tile is regenerated.
 for(let i=first;i<last;i++){
  const [x,y,b]=q.a[i],[u,v,d]=q.a[i+1];
  if(x<x0||x>x1||Math.min(y,v)>Y+T+260||Math.max(d,b)<Y-100)continue;
  const k=q.bed?biome(x,y):q.kind,p=palette[k],hot=k===7||k===5;
  const r=rng(q.seed*3879+i*967),z=ice?(r()-.5)*64:r()*86-69,w=u-x;
  const mid=y*.45+b*.55;
  if(ice){
   poly(grad(x,y,x+z*.4,b,p[4],p[2],p[3]),x,y,u,v,u+z*.3,mid,x+z*.8,b);
   poly(r()>.5?'#e1ffff73':'#62d4ea61',x,y,u,v,x+z*.8,b,x+z*.8-w*.12,b-36);
   poly('#072f5464',x+z*.8,b,u,v,u+z*.23,mid,u+z*.62,d);
   line('#d7ffff66',1.7,x+z*.8,b,u,v,u+6,v+65)
  }else{
   const h=120+127*r();
   if(y+h>=Y)ovalLight(x,y,146,h,p[3]+'ae');
   for(let a=21;a<Math.min(760,b-y+80);a+=73+r()*68){
    const f=x+z*a/640,dw=59+r()*62,hh=48+r()*77;
    const seed=Math.floor(1e7*r());
    if(y+a+hh*1.1<Y-5||y+a-hh*1.1>Y+T+5)continue;
    stoneProfile(f,y+a,dw,hh,rng(seed));
    c.fillStyle=grad(f,y+a-hh,f+dw*.36,y+a+hh*.8,p[a<130?3:2]+'ac',p[a<160?2:1]+'a9',p[0]+'f5','#020916d3');c.fill()
   }
  }
  if(hot&&r()<.44){
   const h=80+r()*120;
   const pts=[x,y+4,x+z*.3,y+24,x+z*.53-8,y+.47*h,x+z*.7+19,y+.64*h,x+z,y+h];
   line('#ff372327',14,...pts);line('#ff3d2766',5,...pts);line('#ff8646bc',1.8,...pts)
  }
 }
 function edge(under,col,width){
  c.beginPath();
  for(let i=first;i<=last;i++){const [x,y,b]=q.a[i];if(i>first)c.lineTo(x,under?b:y);else c.moveTo(x,under?b:y)}
  c.strokeStyle=col;c.lineWidth=width;c.stroke()
 }
 if(!ice){
  edge(false,q.bed?floorColor(3,'44'):p[3]+'44',82);
  stone(X,Y,T,2.25,.76);stone(X,Y,T,1,.77);
  if(!q.bed){
   edge(true,'#00091865',107);edge(true,'#01082072',34)
  }
  for(let i=Math.max(1,first);i<=last;i++){
   const [x,y,b]=q.a[i];
   if(x<x0||x>x1||y>Y+T+150||y<Y-350)continue;
   const r=rng(493*i+q.seed),k=q.bed?biome(x,y):q.kind,pa=palette[k];
   for(let j=0;j<2;j++){
    const u=x+(r()-.5)*78,v=y+13+r()*166,w=69+r()*100,h=w*(.35+r()*.50);
    const angle=(r()-.5)*.79,seed=Math.floor(1e6*r());
    if(v>b+38||v+160<Y||v-160>Y+T||u+160<X||u-160>X+T)continue;
    c.globalAlpha=j===0?.73:.48;
    c.save();c.translate(u,v);c.rotate(angle);boulder(0,0,w,h,pa,rng(seed));c.restore()
   }
   c.globalAlpha=1
  }
 }else stone(X,Y,T,1.5,.31);
 edge(false,q.bed?floorColor(4,'5d'):p[4]+'5d',29);
 edge(false,q.bed?floorColor(5,'a5'):p[5]+'a5',4);
 if(!q.bed)edge(true,(ice?p[5]:p[3])+'52',4);
 if(q.y0<475&&q.kind<2&&Y<600)sand(q,X,Y,T);
 c.restore()
}
const groups=[
 ['#340d39','#9a2454','#de415d','#ff836d','#ffce97'],
 ['#471537','#7e2158','#dc4395','#ff88b0','#ffe3db'],
 ['#481629','#8d3322','#df6426','#ffa62e','#ffe29e'],
 ['#140f38','#632d91','#965af9','#db81ff','#fdc1fc'],
 ['#041832','#085169','#31a69d','#56e0aa','#e7ffca'],
 ['#092a30','#0d6150','#368540','#89b53d','#e4e572']
]
function corals(k,r){
 return k===4?groups[r()<.66?3:4]:k===6?groups[4]:k===7||k===5?groups[2]:groups[Math.floor(3*r())]
}
// Slightly curved antler spurs rather than a uniform, flat branching fork.
function tree(r,p){
 const phase=r()*2-1,dense=r()>.8;
 function branch(x,y,a,l,w,n){
  const u=x+Math.sin(a)*l,v=y-Math.cos(a)*l;
  const f=a+r()*.8-.4;
  const qx=x+Math.sin(f)*l*.59,qy=y-Math.cos(f)*l*.59;
  function curve(xoff,col,wid){
   c.beginPath();c.moveTo(x+xoff,y);c.quadraticCurveTo(qx+xoff,qy,u+xoff,v);
   c.strokeStyle=col;c.lineWidth=wid;c.stroke()
  }
  curve(.34,p[0]+'c1',w+1.2);curve(0,p[n>2?1:n===2?2:3],w);curve(-w*.2,p[4]+'a7',Math.max(.64,w*.33));
  if(n===0){
   const s=.76+r()*1.44;
   dot(u,v,s,p[3],s*1.34,a);dot(u-.28*s,v-.45*s,s*.64,p[4]);return
  }
  const q=r()<.5?-1:1;
  branch(qx,qy,a+q*(.55+r()*.69),l*(.4+r()*.36),w*.63,n-1);
  branch(u,v,a*.63+.4*(r()-.5),l*(.57+r()*.29),w*.73,n-1)
 }
 for(let i=-3;i<=3;i++)branch(i*3,2,.095*phase+i*.34,30+r()*20,6+r()*6,dense?4:3)
}
function tube(r,p){
 for(let j=-3;j<=3;j++){
  const i=[-3,2,0,3,-2,1,-1][j+3];
  const a=i*11,w=7+6*r(),x=a*1.74,h=(49+58*r())*(i===0?1.23:1),y=-h;
  c.save();c.translate(a,0);c.rotate(Math.atan((x-a)/h));
  c.beginPath();c.moveTo(-w*1.28,6);c.bezierCurveTo(-w,-22,-w*.68,-h*.6,-w,y);c.lineTo(w,y);c.bezierCurveTo(w*.78,-h*.7,w*1.23,-h*.32,w*1.3,6);c.closePath();
  c.fillStyle=grad(-w,0,w,0,p[2],p[3],p[2],p[1],p[0]);c.fill();c.save();c.clip();
  c.fillStyle=grad(0,y,0,0,'#ffbd6a3e','#52192024','#130e27c9');c.fillRect(-25,-130,50,160);
  for(let n=0;n<26;n++){
   const u=(r()-.5)*2*w,v=y*r(),s=.3+r()*1.5;
   dot(u,v+.96,s,p[4]+'a6',s*.83);dot(u,v,s,p[0]+'97',s*.83)
  }
  c.restore();
  dot(0,y,w*1.11,p[3],w*.43);
  dot(0,y-1.25,w,p[4],w*.38);dot(.42,y-1.65,w*.81,grad(0,y-6,0,y+1,p[0],p[1]),w*.29);
  c.restore()
 }
}
function fern(r,p){
 const lean=(r()-.5)*42,phase=r()*TAU;
 let x=0,y=0;
 for(let j=1;j<=18;j++){
  const f=j/18,u=lean*f+8*Math.sin(phase+f*8),v=-145*f;
  line(p[2],2.8-f*1.7,x,y,u,v);
  const l=(13+r()*17)*Math.sin(.15+f*2.67),a=(j%2?-1:1)*l;
  c.beginPath();c.moveTo(u,v);c.bezierCurveTo(u+a*.27,v-l*.71,u+a*.87,v-l*.36,u+a*1.1,v-l*1.46);
  c.bezierCurveTo(u+a*1.12,v-l*.57,u+a*.62,v,u,v);
  c.fillStyle=grad(u,v,u+a,v-l,p[0],p[2],p[3]);c.fill();
  c.strokeStyle=p[4]+'85';c.lineWidth=.83;c.beginPath();c.moveTo(u,v);c.quadraticCurveTo(u+a*.86,v-l*.46,u+a*1.07,v-l*1.4);c.stroke();
  x=u;y=v
 }
}
function grass(r,p){
 for(let n=0;n<30;n++){
  const x0=r()*48-24,h=(42+r()*99)*(1-n*.014),x=x0*2.8+h*(r()-.5)*.48,w=3+r()*8;
  c.beginPath();c.moveTo(x0-w,1);c.bezierCurveTo(x0+w,-h*.45,x-w-11,-h*.6,x,-h);
  c.bezierCurveTo(x-w+11,-h*.62,x0+w*2,-h*.34,x0+w,1);
  c.fillStyle=grad(x0,0,x,-h,p[0],p[r()>.5?1:2],p[r()>.47?2:3]);c.fill()
 }
}
function plant(r,h,k,type){
 const j=type===0?Math.floor(r()*3):Math.floor(r()*2),m=k===4?4:k===6?6:k===1?1:0;
 const id='p'+m+type+j,w=h*1.58;
 if(r()<.5)c.scale(-1,1);
 print(id,-w*.5,-w*.87,w,w,192,192,()=>{
  const rr=rng(3241+type*37+356*j+m*577);
  c.translate(96,167);
  if(type===0)tree(rr,m===4?(j===2?groups[4]:groups[3]):m===6?groups[4]:groups[j]);
  else if(type===1)tube(rr,m===4?groups[3]:groups[j?2:0]);
  else if(type===2)fern(rr,groups[m===4?3:m===1?5:4]);
  else grass(rr,groups[m===4?3:m===1||j===1?5:4])
 })
}
function fan(r,size,k){plant(r,size,k,0)}
function sponge(r,size,k){plant(r,size,k,1)}
function kelp(r,size,k){plant(r,size,k,2)}
function blades(r,size,k){plant(r,size,k,3)}
function crystals(r,h,k){
 const p=palette[k],hot=k===5||k===7;
 for(let n=-2;n<=2;n++){
  const s=(.32+.64*r())*h,x=h*.096*n,w=s*.24+2,y=0,dx=(n*.155+r()*.45-.2)*s;
  poly(grad(x,0,x,-s,p[0],p[3],p[5]),x-w*.65,y,x+dx-w*.55,-s*.81,x+dx,-s,x+dx+w*.64,-s*.77,x+w*.6,y);
  poly(hot?'#731d2bce':'#0a2f655c',x+dx,-s,x+dx+w*.64,-s*.77,x+w*.6,y,x,y);
  line(p[5]+'c9',1.8,x+dx-w*.55,-s*.81,x+dx,-s,x+dx+w*.64,-s*.77);
  if(hot||k===4)glow(x+dx,-s,w*1.7,p[4]+'67')
 }
}
function chimney(r,h,k){
 const p=palette[k];
 for(let j=-2;j<=2;j++){
  const n=h*(.32+r()*.6),x=j*h*.18,w=h*(.076+r()*.059);
  poly(grad(x-w,-n,x+w,-n,p[1],p[2],p[0]),x-w*1.6,3,x-w,-n*.48,x-w*.77,-n,x+w*.94,-n,x+w,-n*.43,x+w*1.6,0);
  for(let a=0;a<5;a++)line(p[0]+'99',w*.21,x-w,-n*a/5,x+w,-n*(a+.12)/5);
  dot(x,-n,w,p[3],w*.53);dot(x,-n,w*.83,p[5],w*.3);glow(x,-n,w*3.4,p[4]+'ad')
 }
}

// Landmarks are deliberately porous silhouettes behind the playable water.
function wreck(r){
 c.save();c.rotate(.071);
 const rust='#80544a',edge='#a67c57',wood='#164043',deep='#0d2834';
 // The stern is torn apart and the middle mast is broken above the yard.
 for(const [x,h,w,tilt] of [[-213,301,202,-.36],[0,442,311,-.083],[224,246,186,.28]]){
  c.save();c.translate(x,-45);c.rotate(tilt);
  line(deep,15,0,0,0,-h);line(rust,6,-4,0,-4,-h);
  for(let i=0;i<3;i++){
   const y=-h*(.84-i*.155),z=w*(.42+i*.052);
   line(wood,8,-z,y,z,y-7);line(edge,1.6,-z,y-3,z,y-10);
   line('#264e4a',1.75,-z,y,0,-h,z,y-7);
   if(i===1&&x>0)continue;
   c.beginPath();c.moveTo(-z*.87,y);
   c.lineTo(z*.92,y-7);c.quadraticCurveTo(z*.57,y+h*.09,z*.75,y+h*.15);
   for(let n=0;n<=15;n++){
    const a=1-n/15;
    c.lineTo((a-.5)*1.57*z,y+(r()*.072+.096)*h);
    if(r()<.37)c.lineTo((a-.52)*1.59*z,y+r()*.091*h)
   }
   c.quadraticCurveTo(-z*.69,y+h*.06,-z*.87,y);c.closePath();
   c.fillStyle=grad(0,y,0,y+.18*h,'#3f6463c9','#6a877a95','#446f65a1');c.fill()
  }
  for(let j=0;j<5;j++)line('#133a40',1.2,(j-2)*25,0,0,-h*.87);
  c.restore()
 }
 line('#18434a',2.2,-411,-124,-326,-374,-45,-486,290,-280,464,-151);
 poly(wood,-431,-156,-264,-134,-228,-79,169,-86,307,-152,433,-160,358,2,181,70,-250,70,-350,10);
 poly(grad(0,-100,0,39,'#385351',deep),-438,-116,-206,-52,147,-48,434,-123,341,37,162,55,-273,65,-392,-4);
 for(let y=-103;y<29;y+=11)line('#0e282f96',2.4,-380,y,-150,y+52,105,y+53,389,y);
 for(let i=-5;i<=5;i++){
  const x=i*63,y=-18-Math.abs(i)**2*1.66;
  dot(x,y,13,rust);dot(x,y,10,deep);dot(x-2,y-3,5.7,'#72d9ad72');
  if(i===2||i===-3)glow(x,y,24,'#82ffc230');
  line('#121e25',4,x-28,y-29,x-24,y+47)
 }
 line(edge,6,-434,-130,-240,-75,153,-78,437,-145);
 line('#254a4c',10,384,-132,508,-190);
 for(let i=0;i<20;i++)line(wood,4,-434+i*44,-132+Math.sin(i/19*Math.PI)*65,-433+i*44,-164+Math.sin(i/19*Math.PI)*65-r()*25);
 for(let i=0;i<50;i++){
  let x=(r()-.5)*740,y=-65-(x*x)/3000;dot(x,y,4+r()*6,'#629458af',2+r()*4)
 }
 c.restore();
}
function pillar(x,h,w,r){
 const a='#152e37',b='#365251',d='#648177',g='#9aa783';
 const color=grad(x-w*.5,0,x+w*.5,0,d,b,b,a);
 c.fillStyle=color;c.fillRect(x-w*.5,-h,w,h);
 for(let j=-3;j<4;j++){
  line(j<1?b:a,Math.max(1,w*.048),x+w*j/8,-h,x+w*j/8,0)
 }
 for(const [u,y,t] of [[1.49,-h,.22],[1.24,-h+w*.22,.2],[1.16,-h+w*.44,.15],[1.18,-w*.45,.2],[1.5,-w*.25,.42]]){
  c.fillStyle=color;c.fillRect(x-u*w*.5,y,u*w,w*t);
  line(d,w*.055,x-u*w*.5,y,x+u*w*.5,y)
 }
 line(a,2,x-w*.5,-h*.65,x-w*.18,-h*.67,x-w*.23,-h*.59,x+w*.25,-h*.46,x+w*.45,-h*.35);
 line(g,1.6,x-w*.42,-h+w*.52,x-w*.42,-h*.68);
 for(let i=0;i<6;i++)dot(x+(r()-.5)*w,-h,r()*w*.12,'#6a926f')
}
function ruins(r,k){
 c.globalAlpha=.91;
 pillar(-310,118,54,r);pillar(277,162,56,r);
 for(let j=0;j<2;j++){
  const a=j?1:-1;pillar(a*145,197,65,r);
  for(let i=0;i<7;i++){
   const t=i*Math.PI/14,u=(i+1)*Math.PI/14-.012;
   const px=(v,d)=>a*Math.cos(v)*d,py=(v,d)=>-198-Math.sin(v)*d;
   poly(i%2?'#476564':'#365659',px(t,109),py(t,109),px(t,182),py(t,182),px(u,182),py(u,182),px(u,109),py(u,109));
   line('#90a086',3,px(t,181),py(t,181),px(u,181),py(u,181));
   line('#1b3941',6,px(t,109),py(t,109),px(u,109),py(u,109));
   dot(px(t+.095,143),py(t+.095,143),5,'#153742',6);
   dot(px(t+.095,144),py(t+.095,144),2.5,'#7ac8ad',3)
  }
 }
 poly('#315251',-22,-388,22,-388,14,-293,-14,-293);
 const col=k===6?'#83e2ef':k===7?'#ff895e':'#f3d189';
 line(col,2,-14,-344,0,-369,14,-344,0,-319,-14,-344);dot(0,-344,5,col);
 glow(0,-344,59,col+'99');
 for(let i=0;i<7;i++){
  c.fillStyle=i%2?'#203d41':'#294e4d';c.fillRect(-210-i*20,-38+i*12,420+i*40,20);
  line('#6c8981',2,-210-i*20,-38+i*12,210+i*20,-38+i*12)
 }
}
function skull(r){
 c.save();c.rotate(-.05);
 const bone='#90b6b8',shadow='#365d69';
 for(let i=0;i<36;i++){
  const x=-270+i*21,y=-24+Math.cos(i*.16)*24,s=20-i*.3;
  dot(x,y,s,shadow,18-i*.26);dot(x,y-3,s*.89,bone,10-i*.19);
  line(shadow,s*.4,x-3,y-9,x+6,y-s*(1.6+1.5*Math.sin(i/12)));
  if(i>14)continue;
  const h=121+Math.sin(i*.33)*47;
  c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-125,y-h,x+54,y-1.42*h,x+85,y-6);
  c.strokeStyle=shadow;c.lineWidth=13;c.stroke();
  c.strokeStyle=bone;c.lineWidth=7;c.stroke()
 }
 poly(grad(-396,-98,-355,5,bone,shadow),-516,-24,-363,-89,-304,-115,-254,-78,-254,-49,-298,-9,-436,-13);
 dot(-311,-68,22,shadow,16);dot(-311,-70,15,'#0c223a',11);line(bone,6,-516,-15,-307,-8,-268,-32);
 c.restore()
}
function bell(r){
 const dark='#183346',mid='#41707e',gold='#829e8c';
 for(let d of [-1,1]){
  poly(dark,d*110,0,d*95,-256,d*125,-256,d*154,0);
  line(mid,6,d*114,0,d*106,-260)
 }
 line(dark,24,-164,-250,164,-250);line(gold,3,-161,-259,161,-259);
 line(mid,11,0,-250,0,-193);
 c.beginPath();c.moveTo(-78,-70);c.bezierCurveTo(-43,-118,-76,-174,0,-201);
 c.bezierCurveTo(76,-174,43,-118,78,-70);c.closePath();
 c.fillStyle=grad(-72,0,75,0,mid,gold,mid,dark);c.fill();
 dot(0,-70,82,dark,24);dot(0,-67,72,'#081c2b',16);dot(0,-61,13,mid);
 for(let i=0;i<3;i++)line(dark,2,-58,-103+6*i,0,-91+6*i,58,-103+6*i)
}
function shrine(r){
 for(const a of [-1,1]){
  c.save();c.scale(a,1);
  poly('#2b1726',75,30,148,-135,151,-289,225,-182,194,-42,230,30);
  poly('#86483e',75,30,148,-135,151,-289,166,-191,149,-57);
  line('#fa7958',3,83,12,149,-132,151,-289);c.restore()
 }
 for(let j=0;j<=3;j++){
  c.beginPath();c.arc(0,-152,42+13*j,0,TAU);c.lineWidth=4;c.strokeStyle='#c9523c';c.stroke()
 }
 dot(0,-152,19,'#ff8550',37);glow(0,-152,100,'#ff6736ad');
}
function courtyard(r){
 c.save();c.globalAlpha=.77;
 for(const [x,h,w] of [[-313,126,76],[-183,260,65],[208,312,64],[337,206,66]]){
  c.save();c.translate(x,0);c.rotate((r()-.5)*.43);
  pillar(0,h,w,r);c.restore()
 }
 c.restore();
 // Cracked lintel, still suspended over the collapsed steps.
 for(const d of [-1,1]){
  c.save();c.scale(d,1);pillar(146,347,74,r);
  poly('#18373e',200,-336,203,-388,0,-453,0,-353);
  poly('#33514e',200,-344,176,-390,21,-430,21,-358);
  line('#668e7e',6,220,-390,0,-457);
  line('#738e79',5,218,-351,0,-358);
  line('#bfbd8b',2,183,-376,63,-405,63,-378,183,-376);
  poly('#102d34',117,-398,134,-361,122,-366,110,-399);
  c.restore()
 }
 poly('#14363a',-32,-453,0,-481,32,-453,17,-339,0,-320,-17,-339);
 line('#8da785',5,0,-458,-23,-397,0,-336,23,-397,0,-458);
 dot(0,-397,6,'#a4fbd7',19);glow(0,-397,48,'#98ffbc81');
 for(let j=0;j<5;j++){
  c.fillStyle='#214047';c.fillRect(-220-j*32,-44+j*12,440+j*64,34);
  line('#6b8a78',3,-220-j*32,-44+j*12,220+j*32,-44+j*12)
 }
}
function lanterns(r){
 for(let i=-6;i<=6;i++){
  const x=i*46+(r()-.5)*36,y=-320;
  const u=x+r()*48-19,v=-25-100*r()-i*i*3,s=8+17*r();
  const color=i%3===0?'#76f3d3':'#ee9efb';
  c.beginPath();c.moveTo(x,y);
  c.bezierCurveTo(x-17,y+168,u+29,v-90,u,v);
  c.strokeStyle='#6554aa';c.lineWidth=r()*3+1;c.stroke();
  line('#a979c9',1.7,u-6,v-s*.25,u-9,v+s,u+1,v+s*1.54,u-5,v+s*2.45);
  glow(u,v,s*3.6,color+'73');
  dot(u,v,s*.71,'#523980',s);
  for(let j=-1;j<=1;j++)dot(u+j*s*.33,v,s*.32,color+'91',s*.88,.19*j);
  dot(u,v,s*.22,'#fbffff',s*.64);dot(u,v+s*2.42,2,color)
 }
}
function stack(r){
 for(let j=-1;j<=1;j++){
  const x=j*103,y=j?(-201+51*r()):-303;
  poly(grad(x-49,y,x+49,y,'#342135','#703737','#402234','#170e1c'),x-94,45,x-60,-95,x-47,y,x+37,y,x+58,-53,x+105,37);
  for(let n=0;n<12;n++){
   const a=n/12,b=y*(1-a),w=47+a*a*40;
   line('#281322cc',6,x-w,b,x-18,b+11,x+24,b+5,x+w,b);
   if(n%3===0)line('#ff672e88',2,x-w,b,x-18,b+11,x+16,b+4)
  }
  dot(x-5,y,47,'#cc6341',19);dot(x-5,y,39,'#ffbd68',11);glow(x-5,y,87,'#ff6836ba');
  for(let n=0;n<13;n++){
   const u=x+Math.sin(n*.52)*13+r()*16-8,v=y-n*14;
   glow(u,v,29+n*2.9,n<4?'#ff623c45':'#a8a2a927')
  }
 }
}

const features=[
 [15500,1660,1.14,wreck],[7960,1420,.76,ruins],[8445,1460,.76,ruins],
 [7350,4120,1.32,courtyard],[4830,3695,.8,ruins],[2200,3860,.95,ruins],
 [14550,2350,1,lanterns],[16570,3220,1.06,lanterns],[27410,3760,1.14,stack],[34660,4410,.94,stack],
 [5575,7235,1.22,skull],[15050,6135,.93,bell],[22050,5880,.95,shrine],[33800,7230,1.4,shrine],[28425,7450,1.62,shrine]
];
const details=[],dynamics=[];
// Position buckets index both the static and animated reefs, so distant
// shelves in the next ocean do not add per-frame culling work.
function byX(list){
 const cols=Array.from({length:NX},()=>[]);
 for(const d of list)cols[clamp(Math.floor(d.x/F),0,NX-1)].push(d);
 return function*(x0,x1){
  const last=Math.min(NX-1,Math.floor(x1/F));
  for(let j=Math.max(0,Math.floor(x0/F));j<=last;j++)yield*cols[j]
 }
}
for(const q of islands){
 const r=rng(q.seed*173+47);
 for(let x=q.x0+8;x<q.x1;x+=28+47*r()){
  if(x<0||x>W)continue;
  const y=heightAt(q,x),b=heightAt(q,x,2);
  const k=q.bed?biome(x,y):q.kind,seed=Math.floor(3e7*r());
  const h=(k===1?156:k===4?122:99)*(.35+r()*.91);
  const a=Math.max(x-21,q.x0),u=Math.min(x+21,q.x1);
  const keel=Math.atan2(heightAt(q,u,2)-heightAt(q,a,2),u-a);
  const bare=k<2&&y<500&&sandbars.some(([a,b])=>x>a+25&&x<b-25);
  details.push({x,y,b,k,h,seed,keel,bare,reach:h*(k===1?1.43:1.53)+18});
  if(r()<.5){
   const phase=r()*TAU;
   if(!bare)dynamics.push({x,y,b,k,h,phase})
  }
 }
}
const decorAt=byX(details),motionAt=byX(dynamics);
function adorn(item,X,Y,T){
 const {x,y,b,k,h,seed}=item,p=palette[k],hot=k===5||k===7;
 const r=rng(seed),ice=k===2;
 if(!item.bare&&y>=Y-44&&y<=Y+T+item.reach){
  c.save();c.translate(x,y);c.rotate((r()-.5)*.43);
  if(ice){
   if(r()<.7)crystals(r,h,k)
  }else if(hot){
   if(r()<.22)chimney(r,h*1.22,k);
   else if(r()<.39)crystals(r,h*.73,k)
  }else if(k===1){
   if(r()<.62)kelp(r,h*1.23,k);
   else blades(r,h*.57,k)
  }else if(k===6){
   if(r()<.23)fan(r,h*.65,k);else if(r()<.4)blades(r,h*.63,k)
  }else if(k===3){
   if(r()<.23)kelp(r,h*.87,k);else if(r()<.6)blades(r,h*.85,k)
  }else if(r()<.34)fan(r,h,k);
  else if(r()<.38)sponge(r,h*.77,k);
  else if(r()<.7)blades(r,h*.76,k);
  else kelp(r,h*.9,k);
  c.restore()
 }
 // Each face uses a separate random stream so adjacent tiles are identical.
 if(b>=Y-195&&b<=Y+T+60){
  const a=rng(seed+37);
  c.save();c.translate(x,b-5);c.rotate(item.keel*.87);c.scale(1,-1);
  if(ice||k===4&&a()<.46)crystals(a,h*.84,k);
  if(!ice&&a()<.58){
   const w=53+a()*78;
   c.globalAlpha=.78;
   c.save();c.scale(1,-1);boulder(0,-3,w,23+a()*24,p,a);c.restore();
   if(a()<.67){
    const l=7+a()*38;
    for(let n=0;n<4;n++){
     const x=-20+40*a(),h=l*(.44+.82*a());
     c.beginPath();c.moveTo(x-4,0);c.quadraticCurveTo(x+1,-h*.7,x-9,-h);
     c.quadraticCurveTo(x,-h*.47,x+3,0);c.fillStyle=p[1];c.fill();
     if(k===4||k===6)dot(x-9,-h,1.62,p[4])
    }
   }
   c.globalAlpha=1
  }
  if(k===1||k===4||k===3){
   for(let j=0;j<8;j++){
    const l=a()*h*.6,s=(a()-.5)*38;
    line(p[2],1+a()*3,s,2,s+l*.08,-l*.4,s-l*.13,-l);
    if(k===4)dot(s-l*.13,-l,1.5+a()*1.7,p[5])
   }
  }
  c.restore()
 }
}
// Shelf coral grows overlapping fluted disks on a common stalk.
function plates(r,p,n){
 for(let j=n;j>0;j--){
  const x=38*(r()-.5),y=25-j*5+r()*5,w=8+16*r(),h=w*(.25+.17*r());
  c.save();c.translate(x,y);c.rotate(.67*(r()-.5));
  ovalLight(0,6,1.4*w,1.55*h,'#000c23df');
  dot(0,2,w,p[0],h);
  dot(0,0,w,p[4],h);
  dot(0,-.69,w*.96,grad(-w,0,w,-h,p[1],p[3],p[2],p[1]),h*.95);
  dot(0,-1,w*.61,p[1]+'9e',h*.6);
  for(let a=0;a<16;a++){
   const dx=Math.cos(a*.3927)*w,dy=Math.sin(a*.3927)*h;
   line(p[4]+'5d',.57,dx*.48,dy*.48-1,dx*.95,dy*.94-1)
  }
  c.restore()
 }
}
function colony(r,p){
 for(let i=0;i<75;i++){
  const a=r()*3.14,s=r()*.82+.2,b=3*r()+1.16,x=Math.cos(a)*s*34,y=9-Math.sin(a)*s*26;
  dot(x,y+1,b*1.19,p[0],b*1.92,.26);dot(x,y,b,p[2],b*1.19,.26);
  dot(x-.48,y-b*.56,b*.92,p[3],b*.76);
  dot(x-b*.28,y-b*.88,b*.45,p[4],b*.36)
 }
}
function ledgeStamp(k,j){
 const p=palette[k],r=rng(5543+9*k+181*j),hot=k===5||k===7;
 c.translate(88,64);
 ovalLight(0,21,85,37,'#001224fa');
 boulder(0,12,107,49+r()*24,p,r);
 for(let i=0;i<4;i++){
  const x=(r()-.5)*87;
  boulder(x,-4+Math.abs(x)*.23+r()*8,33+r()*21,14+r()*19,p,r)
 }
 for(let n=0;n<56;n++){
  const x=(r()-.5)*89,y=7+Math.abs(x)*.15+(r()-.45)*24,s=r()*2.9+.51;
  dot(x,y,s,p[1],s*.83);dot(x,y-s*.41,s,p[3]+'ca',s*.73);dot(x-s*.34,y-s*.83,s*.55,p[5]+'a9',s*.33)
 }
 if(k===0||k===4||k===1&&j%2===0||k===6&&j%2===1||k===3&&j===1){
  c.translate(r()*29-15,-6);
  const pp=k===6?groups[4]:k===1?groups[5]:k===4?(j===1?groups[4]:groups[3]):groups[[2,1,0,5,1,0,2,4][j]];
  if(j%2===0)plates(r,pp,9);else colony(r,pp)
 }
 if(hot){
  line(p[4],2,-13,16,-3,8,9,16,25,9);
  glow(10,12,42,p[4]+'9c')
 }
}
function edging(item){
 if(item.bare)return;
 const {x,y,k,seed}=item,r=rng(seed*3+2);
 const j=Math.floor(r()*(k===0?8:4)),w=98+r()*65,h=74+r()*52;
 c.save();c.translate(x,y+3+r()*6);c.rotate((r()-.5)*.49);
 if(r()<.5)c.scale(-1,1);
 print('e'+k+j,-w*.5,-h*.5,w,h,176,128,()=>ledgeStamp(k,j));
 c.restore()
}
const TILE=384,ROW=Math.ceil(W/TILE)+4,BLEED=3,cache=new Map();
function renderTile(X,Y){
 const T=TILE,range=T+BLEED;
 const nearby=islands.filter(q=>X<=q.x1+6&&X+range>=q.x0-6&&Y<=q.y1+6&&Y+range>=q.y0-6);
 const bits=[...decorAt(X-168,X+T+168)].filter(d=>d.x>=X-168&&d.x<=X+T+168&&((d.y>=Y-95&&d.y<=Y+range+Math.max(87,d.reach))||(d.b>=Y-195&&d.b<=Y+range+67)));
 const props=features.filter(([x,y,s,fn])=>{
  const w=s*(fn===wreck||fn===skull?550:fn===courtyard?462:fn===ruins||fn===lanterns?377:240);
  const h=s*(fn===wreck||fn===stack?547:fn===courtyard?496:fn===ruins?394:fn===bell?279:336);
  return x+w>=X&&x-w<=X+range&&y+110*s>=Y&&y-h<=Y+range
 });
 if(!nearby.length&&!bits.length&&!props.length)return null;
 const dim=TILE+BLEED*2;
 const canvas=typeof OffscreenCanvas==='function'?new OffscreenCanvas(dim,dim):document.createElement('canvas');
 if(canvas.width!==dim||canvas.height!==dim){canvas.width=dim;canvas.height=dim}
 c=canvas.getContext('2d');c.lineJoin=c.lineCap='round';c.translate(BLEED-X,BLEED-Y);c.imageSmoothingQuality="low";
 for(const [x,y,s,fn] of props){
  c.save();c.translate(x,y);c.scale(s,s);fn(rng(x),biome(x,y));c.restore()
 }
 for(const d of bits)adorn(d,X,Y,T);
 for(const q of nearby)rockBody(q,X,Y,T);
 for(const d of bits)if(d.y>Y-95&&d.y<Y+range+87&&d.x>X-96&&d.x<X+range+96)edging(d);
 c=null;return canvas
}
function tile(i,j,capacity){
 const code=i+j*ROW;
 let pic=cache.get(code);
 if(pic===undefined){
  pic=renderTile(i*TILE,j*TILE);
  while(cache.size>=capacity){
   const oldest=cache.keys().next().value,old=cache.get(oldest);
   if(old)old.width=old.height=1;
   cache.delete(oldest)
  }
 }else cache.delete(code);
 cache.set(code,pic);return pic
}
let warming=false,prevX=0,prevY=0,playing=false;
// Spread the first cold material and colony work over the idle menu frames.
// The first requested live frame supersedes this queue, including on restore.
const idle=typeof requestIdleCallback==='function'?
 fn=>requestIdleCallback(fn,{timeout:420}):
 fn=>setTimeout(()=>fn({timeRemaining:()=>9}),32);
{
 const home=Math.floor(sites[0].x/TILE);
 const intro=[0,-1,1,-2,2].flatMap(dx=>[1,0,2].map(j=>[home+dx,j]));
 function preload(deadline){
  if(playing||!intro.length)return;
  if(deadline.didTimeout||deadline.timeRemaining()>6){
   if(chalk===undefined)chalk=limestone();
   else {const [i,j]=intro.shift();tile(i,j,48)}
  }
  if(intro.length&&!playing)idle(preload)
 }
 idle(preload)
}
// Paint at most one tile per idle period just ahead of the camera.
function warm(x,y,w,h,left,top,right,bottom,capacity){
 const dx=x-prevX,dy=y-prevY;
 prevX=x;prevY=y;
 if(warming)return;
 const col=dx>0?right+1:left-1,row=dy>0?bottom+1:top-1;
 function prepare(i,j){
  if(i<0||i*TILE>W||j<0||j*TILE>H||cache.has(i+j*ROW))return false;
  warming=true;
  idle(deadline=>{
   warming=false;
   if((deadline.didTimeout||deadline.timeRemaining()>3)&&!cache.has(i+j*ROW))tile(i,j,capacity)
  });
  return true
 }
 if(Math.abs(dx)>.15&&Math.abs(dx>0?col*TILE-x-w:left*TILE-x)<195){
  for(let j=top;j<=bottom;j++)if(prepare(col,j))return
 }
 if(Math.abs(dy)>.15&&Math.abs(dy>0?row*TILE-y-h:top*TILE-y)<195){
  for(let i=left;i<=right;i++)if(prepare(i,row))return
 }
}
function draw(ctx,view,t=0){
 playing=true;
 const {x,y,w,h}=view;
 if(typeof OffscreenCanvas!=='function'&&typeof document==='undefined')return mini(ctx);
 const left=Math.max(-1,Math.floor(x/TILE)),right=Math.min(Math.floor(W/TILE),Math.floor((x+w)/TILE));
 const top=Math.max(-1,Math.floor(y/TILE)),bottom=Math.min(Math.floor((H+800)/TILE),Math.floor((y+h)/TILE));
 const capacity=Math.max(48,Math.min(100,(right-left+2)*(bottom-top+2)));
 // Shared pixel edges prevent both hairline gaps in solid rock and doubled
 // alpha in the translucent sails, steam and glow of the hanging lanterns.
 const m=ctx.getTransform?.();
 const snap=m&&m.a>=.2&&m.d>=.2&&!m.b&&!m.c;
 const fx=i=>snap?(Math.round(i*TILE*m.a+m.e)-m.e)/m.a:i*TILE;
 const fy=j=>snap?(Math.round(j*TILE*m.d+m.f)-m.f)/m.d:j*TILE;
 ctx.save();
 for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
  const pic=tile(i,j,capacity);
  if(!pic)continue;
  const u=fx(i),v=fy(j),width=fx(i+1)-u,height=fy(j+1)-v;
  ctx.drawImage(pic,BLEED+u-i*TILE,BLEED+v-j*TILE,width,height,u,v,width,height)
 }
 warm(x,y,w,h,left,top,right,bottom,capacity);
 c=ctx;
 for(const d of motionAt(x-80,x+w+80)){
  if(d.x<x-80||d.x>x+w+80||d.y>y+h+d.h*1.71+31||d.y<y-18)continue;
  const {x:u,y:v,phase:a,h:l,k}=d;
  const hot=k===5||k===7,p=palette[k];
  if(k===1||k===0||k===3||k===6){
   const z=Math.sin(t*1.12+a)*l*.087,m=l*(k===1?.89:.49);
   c.fillStyle=p[4]+'af';c.beginPath();c.moveTo(u-4,v-2);
   c.quadraticCurveTo(u+z*1.45,v-m*.52,u+z*.73+6,v-m);
   c.quadraticCurveTo(u+z*1.45+13,v-m*.6,u+3,v-2);c.fill()
  }
  for(let j=0;j<(hot?5:2);j++){
   const s=(a+j*.43+t*(hot?.34:.215))%1;
   const X=u+Math.sin(a+s*8)*11+s*21,Y=v-15-s*l*1.71;
   c.globalAlpha=.73*Math.sin(s*Math.PI);
   if(hot||k===4){
    dot(X,Y,1.25+Math.sin(a+j)*.65,p[5]);if(j===0)glow(X,Y,14,p[4]+'77')
   }else{
    const r=1.12+1.45*s;
    dot(X,Y,r,'#9cf4ff51');dot(X-r*.39,Y-r*.42,.65,'#e0ffff')
   }
  }
  c.globalAlpha=1
 }
 c=null;
 ctx.restore()
}
window.Reef={W,H,beaches,floor,solid,resolve,draw,mini,sites,biome};
})();
