/* Shorelines, seabed, collision and chart all use the same set of rock faces. */
(()=>{
'use strict';
const W=14400,H=5200,TAU=2*Math.PI,clamp=(a,l,h)=>Math.max(l,Math.min(h,a));
const biome=(x,y)=>y<1500?(x<4800?0:x<9600?1:2):y<3300?(x<4800?3:x<9600?4:5):x<7200?6:7;
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const sites=[
 [1450,430,'潮汐花园','Tide Gardens'],[3300,900,'双拱海门','Twin Arches'],
 [6200,800,'夜帆号残骸','The Nightjar'],[7720,610,'海藻长廊','Kelp Arcade'],
 [10400,895,'冰棱之牙','Icefang'],[12100,990,'白鲸冰川','Whale Glacier'],
 [1430,2220,'断柱回廊','Shattered Court'],[3100,2000,'潮王座厅','Throne of Tides'],
 [5590,1660,'萤灯水母湾','Lantern Bay'],[6900,2550,'倒悬秘穴','Hanging Vault'],
 [10900,2130,'赤石熔炉','Cinder Forge'],[13270,2810,'蒸汽天井','Steam Well'],
 [2230,4410,'鲸落峡谷','Whalefall'],[6040,3880,'无声钟楼','Silent Belfry'],
 [8820,3540,'裂隙之门','Rift Gate'],[11200,4120,'地心之眼','Caldera Eye'],
 [13520,4500,'熄火祭坛','Ash Altar']
].map(([x,y,zh,en])=>({x,y,zh,en}));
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
  if(len>0)edges.push({x,y,dx,dy,len,inv:1/len,nx:dy/Math.sqrt(len),ny:-dx/Math.sqrt(len)});
 }
 const island={a,x0,x1,y0,y1,outline,edges,kind,seed,bed};
 islands.push(island);
 for(let j=Math.max(0,Math.floor(y0/F)-1);j<=Math.min(NY-1,Math.floor(y1/F)+1);j++)
 for(let i=Math.max(0,Math.floor(x0/F)-1);i<=Math.min(NX-1,Math.floor(x1/F)+1);i++)bins[i+NX*j].push(island);
 return island;
}
const bed=ridge([[-700,4510],[0,4580],[580,4750],[1130,4490],[1570,4780],[2210,4810],[2600,4860],[3230,4480],[3700,4540],[4290,4940],[4820,4960],[5410,4750],[5830,4730],[6350,4830],[6750,5050],[7330,4980],[7830,4770],[8140,4470],[8420,4590],[8840,4870],[9380,4850],[9780,4620],[10220,4370],[10550,4650],[10850,4790],[11300,4900],[11900,4770],[12330,4490],[12900,4720],[13360,4810],[13790,4780],[14100,4490],[14400,4410],[15100,4580]],true);
// Reef shelf, twin passes and the wreck channel.
ridge([[-600,420,1180],[70,315,1240],[270,480,1090],[320,570,955],[515,665,855],[560,730,760]]);
ridge([[915,863,906],[1030,771,970],[1260,737,1010],[1430,691,1110],[1710,726,1040],[1940,796,939],[2060,844,862]]);
ridge([[2060,400,429],[2130,297,470],[2320,250,531],[2430,348,491],[2490,420,458]]);
ridge([[2470,1180,1215],[2590,1090,1300],[2820,1095,1350],[2960,1000,1375],[3260,1060,1310],[3480,1020,1250],[3660,1110,1190],[3750,1120,1140]]);
ridge([[2900,486,521],[3030,404,584],[3180,300,620],[3390,319,654],[3600,392,627],[3870,512,559]]);
ridge([[4230,649,685],[4340,531,812],[4530,553,949],[4650,492,911],[4980,540,802],[5230,644,720],[5290,675,697]]);
ridge([[5500,1250,1273],[5640,1130,1380],[5910,1115,1480],[6190,1081,1420],[6510,1120,1430],[6760,1085,1320],[6870,1175,1230]]);
ridge([[5680,350,395],[5780,250,436],[6100,263,454],[6250,331,374]]);
ridge([[6910,282,310],[7030,196,396],[7330,215,476],[7540,156,380],[7920,215,400],[8150,282,300]]);
ridge([[7320,1070,1120],[7430,950,1400],[7550,839,1500],[7750,876,1550],[7850,1060,1360],[8180,1110,1250],[8240,1170,1190]]);
ridge([[8560,1330,1350],[8650,1160,1530],[9030,1090,1410],[9260,1150,1460],[9550,980,1410],[9880,1100,1250],[10040,1150,1180]]);
ridge([[8560,519,543],[8720,416,622],[8930,406,714],[9200,550,647],[9280,562,586]]);
// Fractured ice keels.
ridge([[9700,406,462],[9970,307,610],[10150,327,514],[10330,233,697],[10500,303,512],[10870,386,450]]);
ridge([[11190,201,234],[11380,115,334],[11690,122,432],[11890,161,286],[12200,99,355],[12460,129,443],[12800,184,249]]);
ridge([[10440,1480,1530],[10570,1220,1830],[10780,1160,1950],[10960,1330,1900],[11070,1590,1710]]);
ridge([[11490,1830,1850],[11570,1750,1900],[11810,1650,1930],[12150,1570,1890],[12420,1600,1850],[12700,1770,1790]]);
ridge([[12850,950,978],[13040,870,1110],[13220,772,1160],[13500,860,1010],[13820,748,1140],[14140,651,1120],[14900,650,1020]]);
ridge([[13260,283,307],[13370,151,390],[13520,213,365],[13640,268,292]]);
// Masonry, grottoes and thermal ridges.
ridge([[-500,1700,2130],[340,1690,2110],[560,1570,2040],[820,1510,1910],[990,1540,1710],[1130,1580,1600]]);
ridge([[1510,1550,1590],[1670,1500,1810],[1830,1510,1960],[2040,1380,1860],[2200,1460,1640],[2260,1530,1580]]);
ridge([[3850,1720,1770],[4010,1410,2040],[4220,1340,2380],[4360,1550,2320],[4540,1950,2150],[4610,2000,2040]]);
ridge([[-480,2600,3170],[390,2560,3120],[600,2460,3010],[860,2560,2920],[1050,2520,2750],[1150,2650,2700]]);
ridge([[1570,2640,2670],[1680,2480,2940],[1970,2420,3120],[2130,2510,3260],[2340,2740,3100],[2620,2760,3040],[2830,2730,3110],[3130,2690,3030],[3410,2650,2990],[3590,2830,2870]]);
ridge([[3940,2940,2980],[4090,2860,3130],[4390,2910,3280],[4580,2800,3140],[4710,2870,2890]]);
ridge([[4930,2290,2350],[5090,1890,2490],[5280,1750,2700],[5420,1960,2760],[5580,2210,2510],[5690,2390,2400]]);
ridge([[5950,1900,1940],[6090,1840,1980],[6340,1835,2060],[6520,1780,2000],[6810,1730,1930],[7000,1730,1980],[7140,1840,1870]]);
ridge([[7740,2210,2240],[7880,2010,2410],[8220,1940,2410],[8430,2010,2270],[8720,1970,2330],[8980,2160,2220]]);
ridge([[7700,3000,3020],[7960,2860,3180],[8210,2950,3350],[8470,2790,3230],[8820,2810,3110],[9040,2930,2980]]);
ridge([[5700,3380,3400],[5970,3100,3620],[6200,3040,3590],[6520,3200,3470],[6790,3160,3620],[7030,3220,3710],[7290,3290,3470],[7420,3390,3420]]);
ridge([[9410,2330,2350],[9520,2030,2640],[9800,1810,2660],[9970,1880,2420],[10150,2130,2180]]);
ridge([[10550,2670,2720],[10740,2480,2870],[10980,2480,2980],[11130,2400,2760],[11350,2340,2730],[11630,2410,2960],[11890,2550,2660],[11960,2600,2640]]);
ridge([[12340,2470,2500],[12560,2260,2660],[12800,2250,2700],[12940,2090,2570],[13180,2080,2470],[13410,2320,2350]]);
ridge([[13260,1620,1640],[13450,1490,1850],[13720,1570,1780],[14020,1510,1910],[14900,1640,1820]]);
ridge([[13630,3150,3190],[13810,2940,3430],[14090,2840,3530],[14900,3230,3430]]);
// Lower labyrinth.
ridge([[410,3840,3890],[620,3550,4180],[870,3490,4070],[1130,3620,4120],[1310,3880,3910]]);
ridge([[1650,3830,3860],[1810,3670,3990],[2140,3690,3890],[2370,3600,3980],[2630,3690,3920],[2910,3520,3900],[3330,3650,3720]]);
ridge([[3650,4010,4040],[3840,3720,4190],[4070,3680,4050],[4290,3800,4150],[4550,3780,4030],[4880,3590,4250],[5210,3480,4160],[5400,3910,3940]]);
ridge([[5670,4190,4200],[5790,4060,4280],[6120,4070,4360],[6360,4020,4330],[6500,4110,4180]]);
ridge([[6960,4220,4260],[7100,4100,4440],[7350,4180,4510],[7610,3910,4320],[7870,4100,4120]]);
ridge([[8390,3920,3940],[8520,3790,4070],[8830,3900,4270],[9050,3810,4160],[9410,3700,4200],[9680,3860,3910]]);
ridge([[9540,3220,3250],[9730,3050,3320],[10000,3120,3500],[10360,3040,3590],[10700,3290,3520],[10910,3340,3380]]);
ridge([[11510,3460,3480],[11740,3380,3540],[11970,3300,3680],[12210,3180,3620],[12560,3130,3490],[12880,3260,3370],[13060,3310,3330]]);
ridge([[12480,4100,4120],[12660,3920,4240],[12800,3900,4190],[13160,3890,4290],[13470,3810,4120],[13580,3990,4010]]);
function heightAt(q,x,n=1){
 const p=q.a;
 let a=0,b=p.length-1;
 while(b>a+1){const i=(a+b)>>1;if(p[i][0]>x)b=i;else a=i}
 return p[a][n]+(p[b][n]-p[a][n])*(x-p[a][0])/(p[b][0]-p[a][0]);
}
const floor=x=>heightAt(bed,clamp(x,0,W));
function near(x,y,r){return r>=F?islands:bins[clamp(Math.floor(x/F),0,NX-1)+NX*clamp(Math.floor(y/F),0,NY-1)]}
function solid(x,y,r=0){
 if(x<r||x>W-r||y>=H-r)return true;
 if(y+r<0)return false;
 for(const q of near(x,y,r)){
  if(y+r<q.y0||x+r<q.x0||x-r>q.x1||y-r>q.y1)continue;
  if(x>=q.x0&&x<=q.x1&&heightAt(q,x)<=y&&(q.bed||heightAt(q,x,2)>=y))return true;
  if(!r)continue;
  for(const e of q.edges){
   const u=x-e.x,v=y-e.y;
   if(u>r+Math.max(e.dx,0)||u<Math.min(e.dx,0)-r||v>r+Math.max(0,e.dy)||v<Math.min(0,e.dy)-r)continue;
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
   for(const e of q.edges){
    const u=x-e.x,v=y-e.y;
    if(!inside&&(u>r+Math.max(e.dx,0)||u<Math.min(e.dx,0)-r||v>r+Math.max(0,e.dy)||v<Math.min(0,e.dy)-r))continue;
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
function boulder(x,y,w,h,p,r,m=0){
 const a=x-w*.54,b=x+w*.57,u=x+w*(r()*.45-.25),v=y-h*(.4+.26*r());
 const l=y-h*(.02+.32*r()),z=y-h*(.06+.29*r()),d=x-w*(.23+.1*r()),e=x+w*.32;
 const k=y+.65*h;
 poly(p[m],a,l,d,v,u,v-h*.05,b,z,b-w*.08,k-h*.2,u,k,a+w*.13,k-h*.29);
 poly(p[m+1],a,l,d,v,u,v,u+w*.04,y-h*.02,d,k-h*.05,a+w*.12,y+h*.29);
 poly(p[m+2],a,l,d,v,u,v-h*.05,e,v+h*.05,b,z,u,y-h*.04,d,l+h*.09);
 poly(p[m+3],a,l,d,v,u,v-h*.05,e,v+h*.05,u,v+h*.15,d,l);
 line(p[m+3]+'bb',1.3,d,v,u,v-h*.05,e,v+h*.05);
 for(let i=0;i<4;i++)dot(x+w*(r()-.5),l+r()*(y-l),r()*2.6,p[m]+'8a',r()*1.7)
}
function rockBody(q,X,Y,T){
 const x0=Math.max(q.x0,X-300),x1=Math.min(q.x1,X+T+280);
 const p=palette[q.kind],ice=q.kind===2;
 const floorColor=(n,alpha='')=>grad(7050,0,7350,0,palette[6][n]+alpha,palette[7][n]+alpha);
 c.save();
 shape(c,q.outline);
 c.fillStyle=q.bed?floorColor(0):grad(0,q.y0,0,q.y1,p[3],p[1],p[0]);c.fill();
 c.clip();
 // Joints and fracture planes along the visible cross section.
 for(let i=0;i<q.a.length-1;i++){
  const [x,y,b]=q.a[i],[u,v,d]=q.a[i+1];
  if(x<x0||x>x1||Math.min(y,v)>Y+T+15||Math.max(d,b)<Y-20)continue;
  const k=q.bed?biome(x,y):q.kind,p=palette[k],hot=k===7||k===5;
  const r=rng(q.seed*3879+i*967),z=ice?(r()-.5)*64:r()*86-69,w=u-x;
  const mid=y*.45+b*.55;
  if(ice){
   poly(grad(x,y,x+z*.4,b,p[4],p[2],p[3]),x,y,u,v,u+z*.3,mid,x+z*.8,b);
   poly(r()>.5?'#e1ffff73':'#62d4ea61',x,y,u,v,x+z*.8,b,x+z*.8-w*.12,b-36);
   poly('#072f5464',x+z*.8,b,u,v,u+z*.23,mid,u+z*.62,d);
   line('#d7ffff66',1.7,x+z*.8,b,u,v,u+6,v+65)
  }else{
   poly(p[0]+'8a',x,y,u,v,u+z*1.7,d,x+z*1.2,b);
   poly(grad(0,y,0,y+200,p[3],p[2]+'aa',p[1]+'33'),x,y,u,v,u+z,v+90+r()*40,x+z*.4,y+r()*82+24);
   for(let a=25;a<Math.min(470,b-y+40);a+=55+r()*61){
    const f=x+z*a/210,dw=1+r()*3;
    if(y+a<Y-100||y+a>Y+T+100)continue;
    poly((a<120?p[2]:p[1])+'9c',f,y+a,f+w*.25,y+a-33,f+w+13,y+a-21,f+w*.65,y+a+13,f+w*.65-18,y+a+68,f-20,y+a+36);
    line(p[0]+'77',dw,f-8,y+a+10,f+w*.34,y+a+5,f+w-2,y+a+14)
   }
  }
  if(hot&&r()<.44){
   const h=80+r()*120;
   const pts=[x,y+4,x+z*.3,y+24,x+z*.53-8,y+.47*h,x+z*.7+19,y+.64*h,x+z,y+h];
   line('#ff372327',14,...pts);line('#ff3d2766',5,...pts);line('#ff8646bc',1.8,...pts)
  }
 }
 // Soft light on the top edge and reflected light underneath.
 c.beginPath();
 q.a.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
 c.strokeStyle=q.bed?floorColor(4,'58'):p[4]+'58';c.lineWidth=42;c.stroke();
 c.strokeStyle=q.bed?floorColor(5,'b0'):p[5]+'b0';c.lineWidth=7;c.stroke();
 c.restore();
 if(!q.bed){
  c.beginPath();q.a.forEach(([x,,b],i)=>i?c.lineTo(x,b):c.moveTo(x,b));
  c.strokeStyle=(ice?p[5]:p[3])+'76';c.lineWidth=3;c.stroke()
 }
}
function fan(r,size,k){
 const schemes=k===4?[['#4e2b56','#b765ec','#f9acff'],['#244a71','#43bbbf','#b9fff1']]:
  k===6?[['#185779','#40cbd5','#dbffff']]:
  k===7||k===5?[['#78213f','#e84623','#ffbe54']]:
  [['#9c3258','#f2675f','#ffc39c'],['#733562','#ce5197','#ffbad9'],['#8d503e','#ee8b40','#ffdfa0']];
 const p=schemes[Math.floor(r()*schemes.length)];
 function branch(x,y,a,l,w,n){
  const sx=x+Math.sin(a+.07)*l*.5,sy=y-Math.cos(a+.07)*l*.45;
  const u=x+Math.sin(a)*l,v=y-Math.cos(a)*l;
  line(p[0],w+1,x,y,sx,sy,u,v);
  line(n>2?p[0]:p[1],w,x,y,sx,sy,u,v);
  line(p[2]+'a0',Math.max(w*.18,.55),x-w*.3,y,sx-w*.3,sy,u-w*.3,v);
  if(n===0){dot(u,v,1.1+r()*.8,p[2]);return}
  const s=(.47+r()*.32)*l;
  branch(u,v,a-.15-r()*.5,s,w*.62,n-1);
  branch(u,v,a+.14+r()*.51,l*(.45+r()*.38),w*.69,n-1)
 }
 const w=size*.08;
 for(let i=0;i<4;i++)branch(0,0,(i-1.5)*.52+r()*.25-.125,size*(.28+.2*r()),w,3)
}
function sponge(r,h,k){
 const p=k===4?['#472a62','#a062cd','#eeb2ff']:k===1?['#732e36','#c76833','#ffb972']:['#914e3b','#e79738','#ffe488'];
 for(let i=-2;i<=2;i++){
  const a=i*h*.108,u=(r()*.46+.41)*h*(i?1:1.25),w=(.061+.039*r())*h;
  const x=a*1.65;
  poly(grad(x-w,-u,x+w,-u,p[0],p[1],p[2]),a-w*.8,3,x-w,-u,x+w,-u,a+w,3);
  dot(x,-u,w*1.18,p[2],w*.48,.06*i);dot(x,-u,w*.87,p[0],w*.32,.06*i);
  for(let j=0;j<6;j++){
   const b=r();dot(a+(x-a)*b+(r()-.5)*w,-u*b,r()*1.6,'#59313788')
  }
 }
}
// Undulating ribbon weed, with opposing blades on a winding stem.
function kelp(r,h,k){
 const p=k===4?['#452d65','#8058b2','#bf91df']:k===1?['#0b4546','#45845a','#adbc5f']:['#0d535a','#2d9275','#86d68d'];
 const shift=r()*2.8,s=(r()-.5)*h*.39;
 let x=0,y=0;
 for(let n=1;n<=12;n++){
  const t=n/12,u=s*t+Math.sin(t*8+shift)*h*.055,v=-h*t;
  line(p[1],h*.011+.55,x,y,u,v);
  const d=(n%2?-1:1),w=h*(.07+r()*.105)*Math.sin(t*2.75);
  c.beginPath();c.moveTo(u,v);
  c.bezierCurveTo(u+w*d*.12,v-w*.6,u+w*d*.76,v-w*.2,u+w*d,v-w*1.3);
  c.bezierCurveTo(u+w*d*.98,v-w*.19,u+w*d*.53,v-w*.03,u,v);
  c.fillStyle=n<5?p[0]:p[1];c.fill();
  line(p[2]+'ad',Math.max(.82,h*.004),u,v,u+w*d*.58,v-w*.52,u+w*d,v-w*1.3);
  x=u;y=v
 }
}
function blades(r,h,k){
 const p=k===4?['#503876','#9a72d5','#f895e4']:k===6?['#153557','#30788b','#88dadb']:k===1?['#0e4548','#33775a','#89ac50']:['#075960','#148075','#6dc178'];
 for(let n=-5;n<=5;n++){
  const x=n*h*.031,u=(.52+r()*.65)*h,z=n*u*.12+(r()-.5)*u*.22;
  c.beginPath();c.moveTo(x-u*.06,2);c.quadraticCurveTo(x+(z-x)*.2,-u*.52,z,-u);
  c.quadraticCurveTo(x+(z-x)*.72,-u*.46,x+u*.06,2);
  c.fillStyle=p[n===0?2:r()>.5?1:0];c.fill()
 }
}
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
 [6200,1106,1,wreck],[3070,1050,.61,ruins],[3304,1050,.61,ruins],
 [2860,2755,1.24,courtyard],[1910,2460,.73,ruins],[897,2590,.9,ruins],
 [5890,1646,1,lanterns],[6630,2210,1.06,lanterns],[10960,2537,1,stack],[13930,2980,.94,stack],
 [2220,4770,1.13,skull],[6030,4110,.75,bell],[8790,3900,.8,shrine],[13520,4845,1.4,shrine],[11370,4890,1.62,shrine]
];
const details=[],dynamics=[];
for(const q of islands){
 const r=rng(q.seed*173+47);
 for(let x=q.x0+8;x<q.x1;x+=28+47*r()){
  if(x<0||x>W)continue;
  const y=heightAt(q,x),b=heightAt(q,x,2);
  const k=q.bed?biome(x,y):q.kind,seed=Math.floor(3e7*r());
  const h=(k===1?156:k===4?122:99)*(.35+r()*.91);
  const a=Math.max(x-21,q.x0),u=Math.min(x+21,q.x1);
  const keel=Math.atan2(heightAt(q,u,2)-heightAt(q,a,2),u-a);
  details.push({x,y,b,k,h,seed,keel,reach:h*(k===1?1.43:1.53)+18});
  if(r()<.5)dynamics.push({x,y,b,k,h,phase:r()*TAU})
 }
}
function adorn(item,X,Y,T){
 const {x,y,b,k,h,seed}=item,p=palette[k],hot=k===5||k===7;
 const r=rng(seed),ice=k===2;
 if(y>=Y-44&&y<=Y+T+item.reach){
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
 if(b>=Y-205&&b<=Y+T+60){
  const a=rng(seed+37);
  c.save();c.translate(x,b-5);c.rotate(item.keel*.87);c.scale(1,-1);
  if(ice||k===4&&a()<.46)crystals(a,h*.84,k);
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
function edging(item){
 const {x,y,k,seed}=item,r=rng(seed*3+2),p=palette[k];
 const ice=k===2,hot=k===5||k===7;
 if(ice){
  boulder(x,y+7,48+r()*72,33,p,r,1);return
 }
 boulder(x,y+16,60+r()*48,41+r()*32,p,r,1);
 for(let j=0;j<6;j++){
  const dx=(r()-.5)*65,u=y+.28*Math.abs(dx)+r()*9-6;
  const s=7+r()*15;
  if(j<3)boulder(x+dx,u,s*1.8,s,p,r,2);
  else{
   dot(x+dx,u+5,s*.71,p[2],s*.37);dot(x+dx,u,s*.75,p[3],s*.38);dot(x+dx-1,u-2,s*.42,p[4],s*.24)
  }
 }
 for(let j=0;j<23;j++){
  const a=(r()-.5)*67,u=y+12+r()*24;
  dot(x+a,u,r()*1.9+.44,j%3===0?p[4]:p[0]+'c5',r()+.6)
 }
 if(k===0||k===4){
  const col=k===0?['#d27457','#ed9b63','#da5273','#91bb62']:['#aa76ed','#59b1dc','#fd7dd0','#7771ec'];
  if(r()<.73){
   const fill=col[Math.floor(r()*4)],u=x+(r()-.5)*39;
   for(let j=0;j<19;j++){
    const dx=(r()-.5)*33,v=y+2-r()*16+Math.abs(dx)*.53,w=r()*4+1.5;
    dot(u+dx,v,w,'#0f3145',w*1.2);
    dot(u+dx,v-w*.5,w,fill,w*.84);
    dot(u+dx,v-w*.97,w*.57,'#fff7ba93',w*.3)
   }
  }
 }
 if(hot){
  line(p[4],1.9,x-13,y+16,x-3,y+8,x+9,y+16,x+25,y+9);
  if(r()<.5)glow(x+10,y+12,44,p[4]+'85')
 }
}
const TILE=384,BLEED=3,cache=new Map();
function renderTile(X,Y){
 const T=TILE,range=T+BLEED;
 const nearby=islands.filter(q=>X<=q.x1+6&&X+range>=q.x0-6&&Y<=q.y1+6&&Y+range>=q.y0-6);
 const bits=details.filter(d=>d.x>=X-168&&d.x<=X+T+168&&((d.y>=Y-95&&d.y<=Y+range+Math.max(87,d.reach))||(d.b>=Y-155&&d.b<=Y+range+67)));
 const props=features.filter(([x,y,s,fn])=>{
  const w=s*(fn===wreck||fn===skull?550:fn===courtyard?462:fn===ruins||fn===lanterns?377:240);
  const h=s*(fn===wreck||fn===stack?547:fn===courtyard?496:fn===ruins?394:fn===bell?279:336);
  return x+w>=X&&x-w<=X+range&&y+110*s>=Y&&y-h<=Y+range
 });
 if(!nearby.length&&!bits.length&&!props.length)return null;
 const dim=TILE+BLEED*2;
 const canvas=typeof OffscreenCanvas==='function'?new OffscreenCanvas(dim,dim):document.createElement('canvas');
 if(canvas.width!==dim||canvas.height!==dim){canvas.width=dim;canvas.height=dim}
 c=canvas.getContext('2d');c.lineJoin=c.lineCap='round';c.translate(BLEED-X,BLEED-Y);
 for(const [x,y,s,fn] of props){
  c.save();c.translate(x,y);c.scale(s,s);fn(rng(x),biome(x,y));c.restore()
 }
 for(const d of bits)adorn(d,X,Y,T);
 for(const q of nearby)rockBody(q,X,Y,T);
 for(const d of bits)if(d.y>Y-92&&d.y<Y+range+87&&d.x>X-96&&d.x<X+range+96)edging(d);
 c=null;return canvas
}
function tile(i,j,capacity){
 const code=i+j*128;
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
let warming=false,prevX=0,prevY=0;
// Paint at most one tile per idle period just ahead of the camera.
function warm(x,y,w,h,left,top,right,bottom,capacity){
 const dx=x-prevX,dy=y-prevY;
 prevX=x;prevY=y;
 if(warming||typeof requestIdleCallback!=='function')return;
 const col=dx>0?right+1:left-1,row=dy>0?bottom+1:top-1;
 function prepare(i,j){
  if(i<0||i*TILE>W||j<0||j*TILE>H||cache.has(i+j*128))return false;
  warming=true;
  requestIdleCallback(deadline=>{
   warming=false;
   if(deadline.timeRemaining()>3&&!cache.has(i+j*128))tile(i,j,capacity)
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
 const {x,y,w,h}=view;
 if(typeof OffscreenCanvas!=='function'&&typeof document==='undefined')return mini(ctx);
 const left=Math.max(-1,Math.floor(x/TILE)),right=Math.min(Math.floor(W/TILE),Math.floor((x+w)/TILE));
 const top=Math.max(-1,Math.floor(y/TILE)),bottom=Math.min(Math.floor((H+800)/TILE),Math.floor((y+h)/TILE));
 const capacity=Math.max(48,(right-left+2)*(bottom-top+2));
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
 for(const d of dynamics){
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
window.Reef={W,H,floor,solid,resolve,draw,mini,sites,biome};
})();
