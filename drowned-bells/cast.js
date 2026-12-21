// Drowned Bells • The shore party
// World coordinates are measured up from the soles. Character time is in seconds.
(() => {
'use strict';
const paths = new Map(), rad = Math.PI/180, {sin,cos,abs,min,max,hypot} = Math;
function path(d){let p=paths.get(d);if(!p){p=new Path2D(d);paths.set(d,p)}return p}
const ink='#08111a', jet='#0d1a25', iron='#20313d', steel='#405264', luster='#81919b',
      bronze='#784631', brass='#b68147', gold='#e4b766', sun='#fff2c0', shell='#f3e7cc',
      deep='#48191b', red='#ac2620', flame='#ed4930', wine='#781b20',
      ocean='#113941', jade='#136262', pool='#38aaa0', spray='#94f5d7', ice='#defbf0',
      amber='#b95c2a', umber='#633325', fur='#f1bc70';
const materials=new WeakMap();
function swatches(c){
 if(materials.has(c))return materials.get(c);
 function sheen(x,y,u,v,...bands){
  const g=c.createLinearGradient(x,y,u,v);
  bands.forEach((v,i)=>g.addColorStop(i/(bands.length-1),v));return g;
 }
 const m={
  shoulder:sheen(-13,-16,-2,10,'#a19d8a','#607283',iron,jet),
  bone:sheen(-9,-28,13,10,ice,shell,'#cdae83'),
  chest:sheen(32,-94,1,-63,'#978672','#50606a',iron,jet),
  gild:sheen(-24,-9,8,8,'#f6c172',brass,bronze,umber),
  skin:sheen(20,-18,-5,-12,'#ffe3b1','#cc845e','#7f402a'),
  tan:sheen(25,-14,-4,-20,'#e9ab73','#bd7250','#7a3a26'),
  hair:sheen(4,-33,-13,-14,'#181215','#37261e',ink),
  fringe:sheen(8,-37,-11,-4,'#fff6da','#e8d5b4','#917568'),
  brace:sheen(11,0,-5,9,'#ac8755','#71614b',iron,jet),
  guard:sheen(11,2,-5,8,'#72868a',steel,iron,jet),
  leg:sheen(11,3,-6,8,'#7b867a','#405463',iron,jet),
  steel:sheen(12,1,-5,20,'#52616c',iron,ink),
  shade:sheen(5,-2,-6,17,iron,jet,ink),
  skirt:sheen(-15,85,12,55,jet,ocean,jade,ocean),
  scale:sheen(-7,-1,-9,20,iron,'#43545c',iron,jet),
  mask:sheen(15,-20,4,-2,sun,gold,bronze,jet),
  wrap:sheen(-11,-103,12,-118,wine,red,flame),
  blade:sheen(30,0,166,-8,luster,shell,'#8495a3',ice),
  barb:sheen(146,-21,157,19,brass,'#465463',jet,'#4a5159')
 };
 materials.set(c,m);return m;
}
const looks=[
  {tint:flame, metal:steel, edge:gold, under:wine, shine:brass, hip:142, stance:[-54,45]},
  {tint:spray, metal:jade, edge:sun, under:ocean, shine:pool, hip:153, stance:[-22,25]},
  {tint:fur, metal:bronze, edge:fur, under:umber, shine:brass, hip:134, stance:[-62,57]}
];
// Pose keys: hip, lean, neck compensation, sword/casting hand, weapon bearing, staff/free hand.
const base=[
  [0,0,6,-3,65,62,16,22,66],
  [0,0,2,-3,42,68,-83,42,64],
  [0,0,10,-3,0,77,-35,0,0]
];
const keys=[
  {
    attack:[[.135,-6,7,-6,4,69,-34,-71,37,39],[.29,-14,11,-15,9,-23,-73,-159,71,-6],[.45,-11,11,-10,6,18,-81,-120,69,12],[.62,21,13,23,-17,91,14,2,-44,67],[.73,25,21,27,-18,70,60,43,-41,61]],
    skill:[[.28,-18,25,-12,7,-50,70,145,61,17],[.42,-13,28,-6,1,-43,79,118,75,20],[.62,22,8,19,-12,92,4,-7,-58,44],[.76,11,-8,6,-12,39,-73,-114,9,71]],
    guard:[[.27,-7,19,1,-7,68,38,-68,26,60]],
    dodge:[[.34,-26,34,-20,18,57,66,2,47,21],[.51,-20,34,-17,12,51,72,8,37,39]],
    hit:[[.23,-15,16,-21,-7,32,80,38,-29,78],[.58,-17,26,-2,19,36,73,29,17,77]],
    down:[[1,-18,81,40,16,29,83,5,37,65]],
    win:[[.58,0,-4,1,-9,66,-54,-84,10,81]]
  },{
    attack:[[.36,-10,3,-11,5,42,14,-104,8,48],[.62,9,5,11,-8,91,0,-34,48,64],[.74,8,5,8,-8,89,6,-38,41,65]],
    skill:[[.174,-5,-6,-8,-13,69,1,-88,63,11],[.33,-6,-10,-10,-16,48,-67,-86,64,-45],[.49,-7,-12,-10,-11,51,-59,-77,62,-38],[.62,8,12,14,-8,85,-12,-29,44,64],[.8,10,8,12,-8,86,4,-38,44,63]],
    guard:[[.27,-3,17,-3,-2,69,2,-85,41,62]],
    dodge:[[.36,-21,25,-18,17,41,56,-62,41,49],[.54,-19,24,-15,7,39,50,-61,33,52]],
    hit:[[.24,-12,12,-18,-7,-34,77,-99,39,64],[.6,-9,13,-3,14,39,44,-81,41,65]],
    down:[[1,-9,92,34,20,47,74,2,22,70]],
    win:[[.58,0,-7,0,-16,61,-28,-97,45,12]]
  },{
    attack:[[.31,-19,13,-15,8,-48,48,-9,0,0],[.46,-20,17,-10,6,-52,47,-3,0,0],[.62,27,22,29,-20,42,35,-6,0,0],[.73,26,23,27,-17,38,41,-7,0,0]],
    skill:[[.32,-19,10,-19,8,11,21,-92,0,0],[.45,-9,7,-9,4,22,9,-84,0,0],[.62,21,19,27,-17,36,36,-6,0,0],[.74,23,24,33,-20,24,59,9,0,0]],
    guard:[[.27,-6,16,3,-4,45,67,-70,0,0]],
    dodge:[[.3,-18,31,-24,19,18,57,-28,0,0],[.54,-19,30,-20,18,20,65,-28,0,0]],
    hit:[[.25,-18,9,-21,-6,-21,76,-59,0,0],[.57,-11,24,3,16,5,74,-31,0,0]],
    down:[[1,-19,70,42,19,-8,91,-1,0,0]],
    win:[[.6,-3,-5,4,-9,47,28,-91,0,0]]
  }
];
function sample(id,pose,p){
 const k=keys[id][pose], z=base[id];if(!k)return z;
 let a=z,b=z,lo=0,hi=1;
 for(const row of k){if(p<=row[0]){hi=row[0];b=row.slice(1);break}a=row.slice(1);lo=row[0]}
 if(lo===1||lo>0&&b===z&&/^(guard|win)$/.test(pose))return a;
 const x=(p-lo)/(hi-lo), ease=x*x*(3-2*x);
 return a.map((v,i)=>v+(b[i]-v)*ease);
}
window.drawHero=function(c,id,t,pose='idle',p=0){
 const h=looks[id], mage=id===1, hunt=id===2, blade=id===0;
 if(!h)return;const m=swatches(c);
 t+=id*1.46;p=max(0,min(p||0,1));
 const busy=pose==='attack'||pose==='skill', wind=busy?sin(p*Math.PI):0, fall=pose==='down'?p:0;
 const breath=(1-fall)*(1-wind)*sin(t*(hunt?2:2.63)), gust=wind+.4*(pose==='dodge'?sin(p*Math.PI):0);
 let [X,Y,lean,neck,u,v,angle,r,s]=sample(id,pose,p);
 Y+=-h.hip+breath*(mage?3.6:1.4);
 const rot=(lean+.5*breath)*rad;angle=(angle+1.2*breath)*rad;
 function local(x,y){return [X+x*cos(rot)-y*sin(rot),Y+x*sin(rot)+y*cos(rot)]}
 function push(x=0,y=0,a=0,sx=1,sy=1){c.save();c.translate(x,y);if(a)c.rotate(a);if(sx!==1||sy!==1)c.scale(sx,sy)}
 function pop(){c.restore()}
 function paint(d,f,l,w=1.6){const q=typeof d==='string'?path(d):d;if(f){c.fillStyle=f;c.fill(q)}if(l){c.strokeStyle=l;c.lineWidth=w;c.stroke(q)}}
 function line(d,l,w){paint(d,null,l,w)}
 function disk(x,y,R,f,l,w=1){c.beginPath();c.arc(x,y,R,0,Math.PI*2);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=w;c.strokeStyle=l;c.stroke()}}
 function bloom(x,y,R,color){
  let g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,color+'d9');g.addColorStop(.32,color+'58');g.addColorStop(1,color+'00');disk(x,y,R,g);
 }
 function gem(x,y,size,fill=h.tint){
  push(x,y,0,size,size);paint('M0 -1 L.65 0 0 1 -.65 0Z',fill);paint('M0 -1 L0 .35 -.65 0Z',sun);pop();
 }
 // Loosely woven strands that follow wind and arm motion.
 function silk(x,y,dx,dy,width,amp,freq,phase,f,l,edge,droop=0){
  const len=Math.max(1,hypot(dx,dy)),nx=-dy/len, ny=dx/len;
  let body=new Path2D(),trim=new Path2D(),points=[], fold=new Path2D();
  for(let i=0;i<=12;i++){
   const z=i/12, wave=amp*z*sin(t*3.3+phase-z*freq),w=width*(1-z*.7+.12*sin(z*11+t*2))*(i===12?0:1);
   const a=x+z*dx+nx*wave,b=y+z*dy+ny*wave+droop*4*z*(1-z);
   const m=a+nx*w,n=b+ny*w;
   const u=.46*sin(z*5+phase+t*2);
   if(i){body.lineTo(m,n);trim.lineTo(m,n);fold.lineTo(a+nx*w*u,b+ny*w*u)}else{body.moveTo(m,n);trim.moveTo(m,n);fold.moveTo(a,b)}points.push([a-nx*w,b-ny*w]);
  }
  for(let i=12;i>=0;i--)body.lineTo(...points[i]);body.closePath();
  if(width>8){
   const gl=c.createLinearGradient(x,y,x+dx,y+dy);
   gl.addColorStop(0,f);gl.addColorStop(.43,f);
   gl.addColorStop(.72,edge||f);gl.addColorStop(1,f);
   paint(body,gl,l,1.5);
   for(let i=12;i>=0;i--)fold.lineTo(...points[i]);fold.closePath();
   paint(fold,'#0d131b50');
  }else paint(body,f,l,1.35);
  if(edge)line(trim,edge,1.25);
 }
 function joint(x,y,X1,Y1,a,b,sign,fn){
  const dx=X1-x,dy=Y1-y,d=max(.01,hypot(dx,dy)),span=max(abs(a-b)+.1,min(d,a+b-.001));
  const proj=(a*a-b*b+span*span)/(2*span),offset=sign*Math.sqrt(max(0,a*a-proj*proj));
  const kx=x+dx*proj/span-dy*offset/d,ky=y+dy*proj/span+dx*offset/d;
  push(x,y,Math.atan2(y-ky,x-kx)+Math.PI/2,1,hypot(kx-x,ky-y)/a);fn(0);pop();
  push(kx,ky,Math.atan2(ky-Y1,kx-X1)+Math.PI/2,1,hypot(kx-X1,ky-Y1)/b);fn(1);pop();
 }
 c.save();c.lineJoin='round';c.lineCap='round';
 // Separate thigh, greave and shoe silhouettes keep both feet planted through lunges.
 function leg(front){
  let [a,b]=local((front?1:-1)*(hunt?18:12),-1);
  let x=h.stance[front?1:0]+fall*(front?13:-24);
  let lift=mage?8-breath*3:0, y=-10-(1-fall)*lift;
  const wide=hunt?1.28:mage?.84:1;
  joint(a,b,x,y,mage?76:72,mage?73:68,-1,k=>{
   push(0,0,0,wide,k===0&&mage?1.05:k&&mage?1.06:1);
   if(!k){
    paint('M-16 -6 Q-23 18 -16 42 L-17 58 -8 77 11 77 17 60 13 53 Q23 19 15 -6Z',front?iron:jet,ink,3);
    paint('M-16 6 L-7 28 -11 39 9 58 -7 53 5 68 -12 62 -16 44Z',ink);
    line('M11 21 L14 31 8 44 M-2 42 L12 34 M-13 46 L-7 52',front?steel:iron,2);
    line('M-14 59 L1 65 15 58',front?brass:bronze,2);
    if(hunt)line('M-13 52 L4 57 15 51',bronze,4);
   }else{
    paint('M-10 -7 L9 -5 Q14 4 9 21 L6 57 10 68 -9 68 -11 53 Q-20 18 -10 -7Z',front?hunt?m.brace:m.leg:m.shade,ink,3);
    paint('M-11 -3 L-1 5 5 15 -2 22 3 44 0 63 -10 59 -14 28Z',jet);
    paint('M-13 -7 L-3 -12 10 -7 13 10 4 19 -13 9Z',front?m.steel:m.shade,front?h.shine:bronze,1.7);
    line('M-9 -6 L2 -1 11 -5 M3 0 L5 14 M10 16 L7 40',front?h.edge:brass,1.5);
    for(let j=0;j<(hunt?4:2);j++){push(0,21+j*7);line('M-13 -1 L0 4 9 1',front?brass:bronze,1.5);pop()}
    if(front)gem(3,4,3.7);
    line('M-10 51 L5 56 M-9 57 L7 61',front?brass:steel,2);
   }
   pop()
  });
  push(x,y,mage?.28:0,wide,1);
  paint('M-10 -7 L6 -8 14 0 Q22 4 28 2 L25 9 10 10 2 8 -1 10 -10 10 -12 4Z',jet,ink,2.5);
  paint('M7 -3 L15 1 26 2 23 6 13 5Z',front?h.shine:bronze);
  line('M-8 7 L0 6 11 8 24 7',front?brass:steel,1.3);
  pop()
 }
 leg(false);
 // Under-robe, tails and hanging belts
 push(X,Y,rot*.4+fall*.16,1,Math.min(1,(-Y+5)/h.hip));
 if(mage){
  silk(-8,-14,-79-44*gust,139,23,17,6,1,ocean,ink,pool,-19);
  silk(-5,-19,-109-39*gust,121,8,16,8,2,jade,ink,spray,-7);
  silk(14,-8,10+13*breath,146,12,12,6,3,ocean,ink,gold);
  silk(-2,-9,-73-57*gust,149,5,16,8,1,pool,ink,sun);
 }else{
  silk(-17,-22,-82-47*gust,101,24,13,6,3,hunt?umber:wine,ink,hunt?brass:red,-20);
  silk(-15,-26,-92-64*gust,86,14,15,6,1,hunt?bronze:deep,ink,h.shine,-19);
  silk(-22,-17,-61-61*gust,128,8,13,7,5,hunt?amber:red,ink,h.edge,-30);
  silk(-18,-21,-91-50*gust,52,5,9,6,5,hunt?fur:flame,ink,null,7);
 }
 pop();
 leg(true);
 const near=local(hunt?-24:mage?-12:-17,-88),far=local(hunt?24:mage?14:17,-90);
 const A=[near[0]+u,near[1]+v+breath*1.7],B=hunt?
   [A[0]+88*cos(angle),A[1]+88*sin(angle)]:[far[0]+r,far[1]+s+breath*1.5];
 const grip=mage?B:A;
 // Greaves, cuffs and articulated hands
 function arm(close){
  const hand=close?A:B, shoulder=close?near:far, wide=hunt?1.23:mage?.84:1;
  if(mage){
   silk(hand[0]-10,hand[1]-7,-31-62*gust,(close?91:78)*(1-.9*fall),11,12,6,close?1:3,close?jade:ocean,ink,spray);
   silk(hand[0]-6,hand[1]-9,-50-54*gust,(close?77:87)*(1-.9*fall),4,9,8,4,close?pool:jade,ink,sun);
  }
  const bend=1;
  joint(...shoulder,...hand,hunt?47:44,hunt?46:43,bend,i=>{
   push(0,0,0,wide,hunt?1.07:1);
   if(!i){
    paint('M-12 -3 Q-21 8 -13 24 L-15 32 -9 48 12 46 13 34 10 31 Q17 11 11 -3Z',close?iron:jet,ink,2.6);
    paint('M-14 18 L0 31 11 24 0 38 -9 40Z',ink);
    if(mage){
     paint('M-12 -4 Q-18 19 -11 27 L10 25 14 9 9 -5Z',close?shell:steel,ink);
     line('M-12 19 L0 23 12 16',brass,3)
    }else{
     line('M-12 21 L1 26 10 20 M-11 30 L-3 35 9 31',close?h.shine:bronze,2);
    }
   }else{
    paint('M-11 -6 L2 -11 13 -4 10 10 7 38 -8 41 -13 17Z',close?hunt?m.brace:m.guard:m.shade,ink,2.7);
    paint('M-12 -4 L-1 4 -6 15 0 26 -4 39 -9 36Z',jet);
    line('M-10 6 L4 11 12 6 M-11 13 L3 18 10 13 M-8 33 L1 37 7 34',close?h.edge:brass,1.9);
    line('M6 18 L4 29',close?gold:steel,1.5);gem(0,2,4,close?h.tint:brass);
    if(mage)paint('M-9 27 L7 27 10 44 -10 43Z',close?shell:luster,brass);
   }pop()
  })
 }
 function fist(where,a,open=false){
  push(...where,a,hunt?1.18:1,hunt?1.18:1);
  if(open){
   paint('M-7 -6 L1 -8 10 -19 12 -17 7 -9 18 -15 19 -12 12 -6 20 -8 20 -6 12 -1 17 -1 15 2 4 6 -7 5Z',m.bone,ink,2);
   line('M-7 -3 L1 -6 M-3 2 L2 1',brass);
  }else{
   paint('M-10 -3 L-7 -9 5 -10 11 -5 10 5 2 10 -8 6Z',mage?shell:iron,ink,2.3);
   line('M-6 -7 L6 -5 6 1 M1 -5 L0 0 M-5 -6 L-6 -1',mage?brass:luster,1.6);
   line('M-8 2 L0 5 5 2',h.shine,2)
  }pop()
 }
 arm(false);if(blade)fist(B,angle);
 // Silhouettes of the mantle, outer hair, loose collar and ribbons
 push(X,Y,rot);
 if(blade){
  silk(-10,-108,-129-61*gust,64,23,15,6,1,deep,ink,red,21);
  silk(-14,-111,-136-65*gust,37,13,14,7,4,red,ink,flame,18);
  silk(-16,-113,-119-94*gust,19,5,13,7,2,flame,ink,gold,15);
  silk(-13,-138,-104-54*gust,16,8,18,6,2,jet,ink,steel,12);
  silk(-12,-139,-81-49*gust,-1,3,15,7,1,ink,null,steel,7);
  silk(-14,-93,-70-59*gust,113,17,11,6,2,wine,ink,red,7);
 }else if(mage){
  silk(-3,-128,-99-53*gust,143,26,13,5,2,luster,ink,shell,-12);
  silk(-6,-131,-105-57*gust,102,19,13,6,2,shell,ink,sun,7);
  silk(-12,-122,-111-58*gust,131,4,15,7,5,ice,ink,shell,-7);
  silk(-6,-129,-72-53*gust,160,11,18,5,1,shell,ink,shell,-5);
  silk(-10,-98,-106-68*gust,58,4,10,7,2,pool,ink,spray,4);
 }else{
  silk(-8,-92,-101-26*gust,133,25,11,5,2,jet,ink,brass,2);
  silk(-14,-84,-116-43*gust,116,14,11,6,4,umber,ink,amber,10);
  silk(-21,-79,-115-27*gust,135,6,11,7,3,bronze,ink,fur,4);
 }
 // Fitted breastplates
 push(0,0,0,hunt?1.25:mage?.81:1,1);
 paint('M-11 -111 L14 -112 15 -103 33 -91 39 -72 25 -52 20 -35 29 -8 17 8 -22 8 -32 -13 -20 -48 -35 -77 -27 -98Z',jet,ink,3);
 paint('M-11 -105 L17 -103 28 -96 16 -77 -9 -87Z',mage?'#c9926f':iron,ink);
 if(mage){
  paint('M-19 -106 L10 -86 26 -104 Q44 -89 39 -73 L10 -54 -24 -76Z',shell,ink,2.8);
  paint('M-22 -90 L24 -49 20 -33 -16 -51Z',jade,ink);
  paint('M-27 -74 L36 -91 44 -72 18 -62 -21 -44Z',ocean,ink,2.4);
  line('M-23 -68 L35 -85 M-22 -49 L18 -65 41 -74',gold,2.3);
  gem(12,-73,11,pool);
 }else{
  paint('M-29 -89 L10 -94 28 -96 37 -80 33 -65 12 -58 -24 -64Z',m.chest,ink,2);
  paint('M-15 -88 L14 -90 31 -93 36 -80 14 -75Z',hunt?brass:m.chest);
  paint('M17 -87 L31 -93 35 -78 19 -71Z',hunt?brass:luster);
  line('M-19 -84 L10 -73 34 -85 M-17 -71 L12 -63 33 -72',brass,2.2);
  gem(10,-76,10,h.tint);
  for(let k=0;k<3;k++){
   push(0,-58+k*10,0,1-.055*k,1);
   paint('M-24 -8 L12 -1 32 -9 29 5 10 10 -23 4Z',k===0?m.scale:m.steel,ink,2);
   line('M-19 0 L10 6 28 0',k%2?steel:brass,1.6);
   disk(-12,-2,1.7,gold);disk(21,0,1.1,sun);
   pop()
  }
  line('M-14 -95 L26 -39',ink,10);line('M-14 -95 L26 -39',bronze,7);line('M-14 -93 L24 -39',brass,1.5);
 }
 // Waist girdle, lacquered scales, cord
 paint('M-27 -36 L15 -26 26 -32 29 -12 12 -6 -31 -19Z',blade?wine:h.under,ink,2.6);
 line('M-26 -31 L12 -22 26 -28 M-29 -22 L13 -15 28 -19',h.edge,2);
 disk(11,-18,9,bronze,gold,2);gem(11,-18,6);
 push(-18,-21,.27+gust*.27+.05*breath+fall*.23,1,mage?1-fall*.45:1);
 if(mage){
  paint('M-11 0 L27 4 Q32 68 48 111 L26 151 21 132 10 142 Q-10 92 -26 76Z',m.skirt,ink,2.6);
  paint('M-7 3 L3 7 Q-4 62 29 136 L18 124 -13 77Z',jade);
  line('M19 6 Q29 69 43 111 L28 139 M-9 5 L-21 71 -11 84',pool,3);
  line('M11 88 L35 106 27 123 19 112 25 103 28 108',gold,2);
  gem(15,61,9);
 }else{
  for(let k=3;k>=0;k--){
   push(-k*.5,k*13,0,1+k*.06,1);
   paint('M-13 0 L17 2 30 24 0 22 -19 17Z',k%2?m.scale:m.steel,ink,2.6);
   line('M-15 12 L1 18 26 21 M-11 7 L2 12',k%2?brass:steel,1.5);
   disk(14,10,1.7,h.edge);disk(-5,7,1.5,h.edge);pop();
  }
  line('M6 2 L3 40 7 51 11 41 6 22',h.shine,2);
 }
 pop();
 push(16,-11,-.14+breath*.05);
 paint('M-5 1 L10 -3 20 48 10 65 -4 53Z',mage?jade:h.under,ink,2.1);
 line('M5 0 L9 43 14 48 9 56',h.edge,1.9);gem(7,30,5);
 pop();pop();
 // Mantles and torcs
 if(hunt){
  paint('M-2 -117 L21 -123 29 -119 40 -125 38 -113 53 -108 49 -104 65 -91 53 -92 63 -80 49 -87 52 -68 38 -77 33 -71 31 -88 9 -96 -8 -91Z',amber,ink,2.5);
  paint('M-6 -96 L17 -102 26 -117 30 -106 39 -109 36 -98 50 -99 42 -87 26 -96Z',fur);
 }else if(mage){
  paint('M-18 -105 L11 -101 23 -107 21 -98 11 -94 -13 -98Z',gold,ink,1.9);
  gem(11,-94,5,pool)
 }
 // Head, with independently tracked gaze
 push(3,-107,neck*rad+.012*breath,hunt?1.09:1,hunt?1.09:1);
 if(mage){
  paint('M-17 -26 Q-27 -4 -22 5 L-34 20 Q-24 4 -30 -11 L-26 -32 Q-30 -46 -15 -44 L-7 -38Z',m.fringe,ink,1.8);
  paint('M-17 -13 Q-18 -36 0 -37 L13 -34 18 -23 17 -18 21 -12 18 -11 16 -4 11 0 2 -3 -4 2 -10 0Z','#d69875',ink,2.4);
  paint('M-1 -23 L15 -26 17 -18 20 -12 17 -11 15 -5 11 -2 4 -6Z','#ffdfb2');
  line('M6 -17 L15 -17 M7 -21 L15 -20',ink,1.6);
  disk(12,-16,1.6,jade);line('M13 -8 L17 -8',wine,1.1);
  paint('M-5 -36 L15 -38 19 -28 9 -29 16 -23 5 -27 -1 -18 -5 -12 1 -7 -8 -3 -18 14 -17 -6 -26 -1 Q-20 -5 -23 -20 Q-26 -33 -5 -36Z',shell,ink,2.1);
  paint('M-20 -19 L-15 -29 -16 -19 -4 -29 -9 -21 -14 -18 -15 -8 -20 -4Z',luster);
  paint('M-14 -23 Q0 -25 9 -35 L2 -23 Q-3 -15 1 -9 L-6 -13 -10 2 -11 -13Z',ice);
  line('M-17 -25 Q0 -33 13 -29',gold,2.2);
  paint('M-6 -46 Q-21 -36 -11 -31 Q-7 -29 0 -33 Q-10 -18 -21 -30 Q-25 -42 -6 -46Z',gold,ink,1.5);
  line('M-14 -42 Q-25 -34 -14 -29 M-5 -36 L7 -33 14 -27',sun,1.5);
  gem(-11,-35,5.5,jade);gem(12,-26,3.3,pool);
  line('M-13 -20 L-17 -5 -21 3 M-22 -26 L-27 -21 -27 -10',brass,1.4);
  gem(-21,3,3.7);gem(-27,-10,3.2,gold);
  disk(-8,-15,5,ocean,gold,1.6);
  line('M-8 -12 L-11 6',gold,1.2);gem(-11,6,5.7);
 }else if(blade){
  // A broken gilt half-mask reveals the cheek and mouth.
  paint('M-15 -27 L-4 -38 11 -35 18 -29 18 -21 24 -14 19 -13 19 -5 16 1 6 1 -7 -5 -15 -10Z',m.skin,ink,2.4);
  paint('M3 -13 L19 -18 20 -14 16 -13 8 -6 14 -12Z',bronze);
  line('M12 -7 L19 -8 M4 -16 L2 -12 -2 -11 -3 -7',deep,1.7);
  paint('M-22 -8 L-22 -21 -26 -19 -19 -34 Q-10 -49 6 -44 L13 -46 11 -42 Q22 -39 22 -31 L16 -33 17 -27 9 -33 13 -25 1 -29 -8 -16 -12 -17 -14 -10 -24 -2Z',jet,ink,2.2);
  paint('M-16 -39 Q-28 -31 -32 -41 L-36 -37 Q-34 -54 -22 -53 L-27 -56 Q-13 -56 -11 -44Z',jet,ink);
  line('M-22 -35 L-13 -46 M-18 -32 L-7 -44',brass,2.2);
  line('M-28 -48 L-23 -51 -16 -48 M-13 -37 Q-3 -44 8 -40 M-18 -29 L-7 -36 M-26 -13 L-13 -22',steel,1.6);
  paint('M-13 -25 L-22 -38 -9 -33 -11 -42 1 -31 7 -32 17 -25 21 -29 20 -21 24 -14 18 -14 13 -17 5 -15 2 -19 -5 -14 -4 -20 -11 -16Z',m.mask,ink,1.9);
  line('M-17 -35 L-7 -28 1 -28 16 -23 M-7 -36 L1 -30 M-2 -20 L4 -21 M18 -21 L22 -16',gold,1.8);
  paint('M3 -25 L17 -22 16 -19 8 -18Z',ink);
  bloom(12,-21,10,flame);line('M8 -22 L14 -21 16 -22',sun,1.7);
  gem(-9,-27,4.5,flame);
 }else{
  // Weathered harpooneer with salt-white temples.
  paint('M-19 -22 Q-19 -43 6 -41 L18 -36 23 -25 22 -20 28 -13 24 -10 21 -3 13 5 -2 4 -16 -7Z',m.tan,ink,2.5);
  paint('M6 -15 L11 -9 17 -15 20 -16 14 -10 10 -7 -1 -13Z',umber);
  paint('M-12 -8 L-10 -19 -1 -13 6 -9 Q12 -14 23 -10 L26 -5 16 -7 23 -1 21 5 18 3 12 15 10 9 5 15 -3 7 -11 6 -10 1Z',m.hair,ink,2);
  line('M13 -7 L20 -6 M16 -4 L20 -4',brass,1.7);
  line('M0 -8 L3 1 9 7 M-8 -12 L-5 -3 M12 2 L11 7 M16 1 L16 4',steel,1.3);
  paint('M6 -29 L18 -26 22 -28 21 -24 15 -22 9 -23Z',ink);
  line('M12 -21 L20 -23',ink,2.8);line('M14 -21 L19 -22',sun,1.4);
  line('M-1 -9 L9 -17 5 -15 14 -20 M13 -29 L16 -32',deep,1.55);
  paint('M-27 -15 L-33 -8 -26 -27 Q-24 -44 -6 -46 L-11 -49 4 -46 14 -48 10 -44 23 -41 17 -40 23 -34 11 -37 4 -35 -3 -26 -10 -21 -16 -23 -11 -15 -13 -6 -22 -3 -20 -11 -32 -6Z',m.hair,ink,2.4);
  paint('M-20 -37 Q-37 -38 -38 -27 L-35 -40 -43 -36 Q-36 -60 -19 -53 L-23 -57 -12 -53 -9 -45Z',jet,ink,1.9);
  line('M-30 -44 Q-22 -51 -15 -49 M-24 -40 Q-18 -47 -11 -48',brass,2.6);
  line('M-24 -21 Q-10 -25 0 -34 M-18 -28 L-9 -31 M-26 -10 L-17 -19',luster,1.6);
  line('M-19 -35 L-4 -42 8 -40 M-14 -33 L-4 -38 M-31 -48 L-24 -50',steel,1.6);
  disk(-10,-16,2.3,gold,bronze);

 }
 pop();
 if(blade){
  paint('M-18 -123 Q-9 -113 6 -111 L28 -116 24 -101 11 -94 -9 -97 -30 -111Z',m.wrap,ink,2.6);
  paint('M-20 -111 L10 -101 25 -109 20 -99 10 -94 -9 -98Z',wine);
  line('M-15 -119 Q9 -106 25 -113 M-21 -114 L-5 -107 10 -104',flame,2.7);
 }else if(hunt){
  paint('M28 -102 L16 -91 -5 -89 -16 -84 -52 -73 -69 -79 -57 -82 -82 -85 -69 -95 -82 -104 -61 -103 -70 -114 -52 -110 -56 -122 -39 -115 -43 -130 -24 -120 -19 -126 -9 -112 7 -108Z',amber,ink,2.8);
  paint('M-68 -98 L-52 -98 -59 -108 -41 -102 -44 -116 -26 -104 -25 -115 -12 -106 -16 -101 4 -102 -22 -96 -36 -89Z',fur);
  paint('M-58 -82 L-49 -87 -60 -90 -50 -95 -29 -92 -7 -97 9 -93 -23 -81Z',umber);
  line('M-70 -102 L-59 -100 M-49 -116 L-40 -111 M-36 -122 L-30 -116 M-24 -107 L-18 -104 M-9 -108 L-3 -104',sun,1.7);
 }
 pop();
 arm(true);
 // Enamelled shoulder shell
 push(...near,rot+.12*gust,hunt?1.34:mage?.68:1,hunt?1.24:mage?.76:1);
 if(mage){
  paint('M-22 23 L-26 -4 -13 -16 1 -15 14 -2 11 15 -2 9Z',m.bone,ink,2.7);
  line('M-20 13 L-10 2 10 3 M-12 -9 L-6 -12 6 -7',gold,2.6);gem(-9,-3,7,pool);
 }else{
  paint('M-26 32 L-27 7 -16 -12 4 -16 17 -5 18 17 6 12 -4 25 -14 22Z',m.steel,ink,2.8);
  paint('M-32 19 L-26 -3 -9 -16 7 -15 19 -5 16 7 3 4 -13 11Z',hunt?m.gild:m.shoulder,ink,2.5);
  paint('M-28 10 L-23 -3 -10 -12 4 -12 -4 -5 -17 -1Z',hunt?brass:luster);
  line('M-28 13 L-11 6 1 0 15 3 M-23 23 L-13 17 -4 18 4 10 14 12 M-20 -6 L-10 -13 4 -14',h.edge,1.7);
  if(hunt)paint('M-34 17 L-40 -12 -25 -2 -18 -16 -10 -6Z',shell,ink,2);
  disk(-7,1,8,ink,brass,1.9);bloom(-7,1,10,h.tint);gem(-7,1,6.4);
  line('M-17 9 L-22 13 M-2 -10 L3 -11 M10 -8 L15 -6',sun,1.1);
 }
 pop();
 // Swings are drawn in the moving coordinate system of the hilt.
 const dy=sin(angle);
 const plunge=blade?max(0,180*dy):mage?max(-148*dy,164*dy):max(-112*dy,235*dy);
 const projection=plunge>0?min(1,max(.3,-grip[1]/plunge)):1;
 push(...grip,angle,projection,1);
 const strike=busy?max(0,1-abs(p-.62)*5.4):0;
 if(strike>0&&!mage){
  push(0,0,0,1,pose==='skill'&&blade?-1:1);
  c.globalAlpha*=strike;
  if(hunt&&pose==='attack'){
   paint('M-76 -16 L211 -10 274 -1 223 6 -130 10 115 2Z','#ff944652');
   line('M-72 -11 L163 -14 252 -5 M-38 19 L170 10 M-144 6 L24 4',fur,2.4);
   line('M144 14 L262 1 218 -7',sun,4)
  }else{
   const a=hunt?1.19:1; c.scale(a,a);
   const g=c.createLinearGradient(115,5,-70,-157);
   g.addColorStop(0,hunt?'#ffcf72e8':'#ff613ee8');g.addColorStop(1,'#ff492800');
   paint('M171 4 Q180 -172 -54 -213 L-137 -198 Q114 -173 107 2Z',g);
   paint('M187 -2 Q168 -180 -109 -221 Q151 -194 171 1Z',g);
   line('M178 3 Q167 -150 -29 -201 M164 -5 Q152 -119 13 -176',sun,2.8);
   line('M190 -24 Q155 -185 -128 -220 M124 -12 Q131 -131 -85 -183',h.tint,2)
  }pop()
 }
 if(blade){
  paint('M-43 -4 L21 -5 21 5 -43 4 -48 0Z',wine,ink,2.5);
  line('M-41 -4 L-36 4 -31 -4 -26 4 -21 -4 -16 4 M-44 -4 L-44 4',gold,2.3);
  paint('M14 -6 Q109 -1 177 -21 L158 -5 Q115 8 14 6Z',m.blade,ink,2.1);
  paint('M16 -5 Q107 1 169 -17 Q127 1 17 3Z',steel);
  line('M21 5 Q109 8 157 -6 L173 -18',sun,2.1);
  line('M23 -3 L47 -2 74 -2 M22 0 L40 0',brass,1.4);
  paint('M8 -19 L17 -13 20 2 16 19 10 14 9 5Z',brass,ink,2.1);
  line('M10 -15 L14 -11 16 9',sun,1.4);
  gem(15,0,5.5);gem(-40,0,4);
 }else if(mage){
  paint('M-140 0 L-123 -4 -98 -3 -75 -4 99 -4 110 -11 117 0 107 10 86 4 -123 4Z',ocean,ink,2.3);
  line('M-126 -1 L95 -2 M-86 1 L-14 2',gold,1.6);
  line('M-116 -5 L-113 5 M-109 -5 L-106 5 M-86 -5 L-83 5 M77 -5 L80 5 M85 -5 L88 5',gold,3.2);
  paint('M-131 -7 L-152 0 -131 7 -119 0Z',gold,ink,2);
  gem(-132,0,5.5,pool);
  paint('M92 0 L110 -13 Q143 -35 164 -4 Q138 -20 126 -5 Q113 10 130 23 Q141 32 157 31 Q135 49 110 15Z',brass,ink,2);
  paint('M100 -1 Q133 -28 157 -9 Q127 -18 117 2 L100 9Z',sun);
  line('M110 8 Q122 34 149 33 M98 -8 L107 3 120 0',sun,2);
  gem(106,2,9);
  push(143,9,0,1+strike*.75,1+strike*.75);
  bloom(0,0,31+breath*4+strike*13,pool);
  disk(0,0,9+breath*1.5,pool,spray,1.7);
  gem(0,0,7.5,ice);
  for(let j=0;j<3;j++){push(0,0,t*1.7+j*2.094);gem(16,0,3.3);pop()}pop();
 }else{
  paint('M-115 0 L-95 -7 -78 -5 135 -6 163 0 138 6 -90 5Z',iron,ink,2.6);
  line('M-88 -3 L139 -4 M-104 0 L-82 1',brass,2.4);
  for(let j=-2;j<6;j++){push(j*20,0);line('M-6 -5 L-2 4 M-1 -5 L3 4',bronze,2.7);pop()}
  paint('M109 -20 L142 -10 171 -18 156 -32 195 -16 235 0 182 14 150 30 166 14 135 11 110 23 124 0Z',m.barb,ink,3.1);
  paint('M160 -28 L195 -14 233 0 190 -4 172 -10Z',shell);
  paint('M164 20 L174 11 199 7 222 2 185 12Z',gold);
  paint('M120 -13 L146 -5 184 -11 206 0 167 6 139 6 119 15 131 1Z',bronze,ink,1.7);
  line('M117 -17 L144 -9 166 -14 M123 13 L148 2 190 0 M138 -5 L137 7 M131 -5 L130 8',fur,2.2);
  gem(162,-2,8);gem(181,-2,4);
  line('M-89 -6 L-89 6 M-79 -6 L-79 6 M112 -8 L112 8 M105 -7 L105 7',gold,3);
 }
 pop();
 if(mage&&busy){
  push(...A);bloom(12,-12,27+wind*22,pool);disk(14,-13,6*wind,ice);pop()
 }
 fist(A,mage?(busy?-.1:.6):angle,mage);
 if(!blade)fist(B,angle);
 c.restore();
};
})();
// Drowned Bells · The twelve wardens
(() => {
'use strict';
const PI = Math.PI, TAU = PI*2, {cos,sin,atan2,hypot}=Math;
const clamp=x=>Math.min(1,Math.max(x,0)), ease=x=>(x=clamp(x),x*x*(3-2*x));
const paths=new Map();
const colors=[
  ['#20323a','#485652','#7d886d','#bc8341','#efd998','#842c20','#dc5031','#61ffee'],
  ['#18303b','#276463','#5ea395','#9c7236','#dfcc88','#23646c','#3aaca0','#f6e582'],
  ['#33232b','#7b3d31','#b75f37','#b89147','#f7df97','#70291f','#eb7343','#ffce58'],
  ['#182833','#446770','#8cb8a4','#b5894f','#ffdf9a','#275467','#5ba3af','#6dffde'],
  ['#343441','#7c7464','#cbc5a5','#9d753d','#fcdfa3','#312948','#88549c','#f586f7'],
  ['#242238','#423758','#775e76','#b87c53','#f0c880','#36204d','#a267ad','#ffe08a'],
  ['#192d32','#355951','#71a283','#a57943','#f4d49c','#632632','#bd3a45','#f6b05c'],
  ['#282543','#625b7e','#b5a8b9','#ae845b','#f8daa2','#402563','#a66da3','#86eafa'],
  ['#26202a','#543742','#9a5245','#ca8240','#ffdf86','#770f20','#eb3430','#ffb340'],
  ['#251e24','#543127','#b75727','#cb8c3e','#ffeaa4','#831c15','#f3441e','#ffcd32'],
  ['#332934','#806953','#c1ad87','#b67737','#ffe39a','#590d1b','#b73028','#ff703b'],
  ['#2a2029','#5b3836','#97724d','#d58b3d','#ffe191','#791422','#e8472e','#ffb23f']
];
const ink='#080e17', paper='#fff3cb', rust='#6f4025';
let c,d,m,h,g,l,r,v,f,age,t,wind,slam,impact,droop,pain,rage,bob,charge,glint,die;
function path(s,fill,stroke=ink,w=2) {
  let shape=paths.get(s);
  if(!shape){shape=new Path2D(s);if(paths.size<400)paths.set(s,shape)}
  if(fill){c.fillStyle=fill;c.fill(shape)}
  if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(shape)}
}
const line=(s,color,w=1)=>path(s,null,color,w);
function fillLine(x,y,X,Y,color,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function disk(x,y,a,b,col,edge=ink,w=1.6){c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);if(col){c.fillStyle=col;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}}
const swatches=new WeakMap();
let palette;
function grad(x,y,X,Y,...colors){
 const key=x+','+y+','+X+','+Y+colors.join('');
 let a=palette.get(key);if(a)return a;
 a=c.createLinearGradient(x,y,X,Y);
 colors.forEach((u,j)=>a.addColorStop(j/(colors.length-1),u));
 palette.set(key,a);return a
}
const metal=(a,b)=>grad(0,a,0,b,h,m,d,ink);
const gold=(a,b)=>grad(0,a,0,b,l,g,rust,d);
function at(x=0,y=0,a=0,s=1,z=s){c.save();c.translate(x,y);if(a)c.rotate(a);if(s!==1||z!==1)c.scale(s,z)}
function back(){c.restore()}
function shine(x,y,a,color=f) {
 const gr=c.createRadialGradient(x,y,0,x,y,a);gr.addColorStop(0,paper);gr.addColorStop(.1,color);gr.addColorStop(.38,color+'77');gr.addColorStop(1,color+'00');
 disk(x,y,a,a,gr,null)
}
function stud(x,y,a=4){
 disk(x,y,a,a,g,ink,1.3);disk(x-.18*a,y-.37*a,.62*a,.3*a,l,null)
}
function eye(x,y,a=1,ang=0){
 at(x,y,ang,a);path('M-22 0Q-5 -10 20 -4Q0 12 -22 0Z',ink);
 path('M-16 0L15 -3Q2 8 -16 0Z',f,null);shine(-4,0,17+13*glint);disk(-4,0,1.4,4,paper,null);back()
}
function sigil(x,y,a=1){
 at(x,y,0,a);
 path('M0 -22L6 -7L13 0L5 6L0 23L-5 6L-13 0L-6 -7Z',gold(-22,22));
 path('M0 -12L7 0L0 13L-7 0Z',d,ink,1);path('M0 -8L4 0L0 8L-4 0Z',f,null);
 if(glint>.2)shine(0,0,24*glint);back()
}
function ribbon(x,y,angle,len,width,offset,base=r,edge=v) {
 at(x,y,angle,len/160,width/24);let a=sin(t*3+offset)*12,z=sin(t*3+offset-1.2)*17;
 c.beginPath();c.moveTo(0,-11);c.bezierCurveTo(53,-18+a,88,-9-a,165,z-11);c.lineTo(133,z-3);c.lineTo(155,z+8);c.bezierCurveTo(90,6-a,45,14+a,0,11);c.closePath();c.fillStyle=base;c.fill();c.strokeStyle=ink;c.lineWidth=1.7;c.stroke();
 c.beginPath();c.moveTo(0,-7);c.bezierCurveTo(53,-13+a,87,-5-a,128,z-4);c.strokeStyle=edge;c.lineWidth=3;c.stroke();
 c.beginPath();c.moveTo(40,3+a*.2);c.bezierCurveTo(74,-1-a,98,-2-a,115,z);c.strokeStyle=ink;c.lineWidth=1.4;c.stroke();back()
}
function chime(x,y,s=1,sw=0) {
 at(x,y,sw+.12*sin(3*t+x)+.2*wind-.4*slam,s);
 fillLine(0,0,0,32,ink,3);fillLine(.7,0,.7,29,g,1.2);
 disk(0,54,3.5,5,f);
 path('M-13 52L-9 46L-7 32Q0 24 7 32L9 46L13 52Q0 55 -13 52Z',grad(-10,0,10,0,rust,l,g,d),ink,1.6);
 line('M-9 46H9M-7 35H7',ink,1.3);back()
}
function halo(x,y,a,n=12,solid=false){
 at(x,y,t*.045,a/100);c.globalAlpha*=solid?.95:.72;
 disk(0,0,100,100,null,ink,4.2);disk(0,0,100,100,null,g,2.3);
 disk(0,0,96,96,null,l,1);disk(0,0,82,82,null,g,1.3);
 disk(0,0,76,76,null,l,.55);
 for(let i=0;i<n;i++){
  c.rotate(TAU/n);
  path('M0 -111L4 -95L0 -84L-4 -95Z',solid?gold(-110,-85):l,ink,1);
  fillLine(8,-96,7,-90,g,1.6);fillLine(-8,-96,-7,-90,g,1.6);
  if(solid){path('M-6 -79L0 -92L6 -79L0 -63Z',d,g,1);disk(0,-80,2,3,f,null)}
 }back()
}
function fin(x,y,angle,s,base=h,edge=l){
 at(x,y,angle,s);
 path('M-4 8Q-16 -7 3 -29L43 -62Q25 -28 24 -10L27 3L9 -4L12 13Z',base);
 path('M0 3L6 -22L36 -54L14 -22L9 -12L16 -18L10 -4Z',edge,null);
 line('M10 8L1 -6L-5 -4M21 -22L15 -12',d,1.8);back()
}
function knuckle(x,y,s=1,ang=0){
 at(x,y,ang,s);
 path('M-19 -14L-4 -22L11 -18L23 0L17 16L0 21L-21 9Z',metal(-21,19));
 for(let j=-1;j<3;j++){
  at(j*8-4,1+Math.abs(j-.5)*1.4,.08*j);
  path('M-6 -5L-3 -12L3 -12L6 -8L5 6L0 12L-5 9Z',metal(-13,12),ink,1.4);
  line('M-4 -7L2 -9M-4 1L4 -1',g,1.3);back()
 }back()
}
function seg(x,y,X,Y,s=1,shade=false,type=0){
 const len=hypot(Y-y,X-x);
 at(x,y,atan2(Y-y,X-x),len/100,s);
 path('M-7 -17L20 -23L69 -13L99 -14L110 1L98 14L16 21L-4 14Z',shade?d:metal(-23,21));
 if(type)path('M15 -20L36 -29L108 -18L93 -9L100 9L40 19L12 10L26 3Z',shade?d:metal(-29,17));
 else path('M35 -13L51 -26L87 -24L108 -12L92 -4L101 8L71 17L33 10Z',shade?m:metal(-25,19));
 line('M37 -14L48 -18L86 -17L101 -12M35 7L68 11L86 7',shade?m:g,2.6);
 line('M43 -10L58 -13L76 -13M16 -17L25 -10',shade?g:l,1.5);
 path('M72 -22L75 11L84 14L80 -22Z',shade?m:gold(-24,22),ink,1.3);
 disk(3,0,17,17,shade?d:metal(-19,19),g,2);stud(3,0,6);back()
}
function arm(x,y,X,Y,reach,side=1,s=1,shade=false){
 const len=hypot(X-x,Y-y)||1,offset=Math.sqrt(Math.max(38,reach*reach-len*len*.25))*side;
 const k=(x+X)*.5-(Y-y)/len*offset, b=(y+Y)*.5+(X-x)/len*offset;
 seg(x,y,k,b,s,shade);seg(k,b,X,Y,s*1.04,shade,1)
}
function boot(x,y,X,Y,k,b,shade){
 seg(x,y,k,b,1.3,shade);seg(k,b,X,Y-22,1,shade,1);
 at(X,Y);
 path('M-43 -2L-43 -11L-23 -19L-11 -36L15 -32L24 -5L20 -1Z',shade?d:metal(-33,-1));
 line('M-41 -6L20 -6M-34 -13L-17 -16L-9 -28L6 -25',shade?m:g,3);
 line('M-12 -22L4 -18L18 -22M-3 -11L1 -14M5 -12L9 -15',ink,2);back()
}
function weapon(){
 path('M-187 -7L112 -7L145 0L112 7L-187 7Z',gold(-7,7),ink,3);
 for(let i=-102;i<=84;i+=24){
  at(i,0);path('M0 -6L14 -6L20 7L5 7Z',r,ink,1.2);back()
 }
 path('M96 0L119 -11L151 0L119 11Z',gold(-12,11));stud(118,0,4);
 chime(111,0,1.2,.32+wind*1.2-slam*.7);
 if(age===0) {
  path('M-112 -98L-132 -57L-136 -73Q-171 -57 -167 -18L-212 0L-168 18Q-171 57 -136 73L-132 57L-112 98L-157 93L-146 85Q-204 51 -186 13L-225 0L-186 -13Q-204 -51 -146 -85L-157 -93Z',metal(-91,70),ink,3);
  line('M-119 -92Q-180 -79 -183 -19L-210 0L-183 19Q-180 79 -119 92M-174 -38L-178 -24M-174 38L-178 24',g,4);
  line('M-126 -94Q-174 -84 -184 -42M-171 -31L-170 -12M-178 31L-164 54',l,2);
 }else if(age===1){
  path('M-131 -11L-97 -88L-128 -63L-145 -74L-176 -25L-250 0L-179 19L-129 99L-109 47L-133 64L-148 22L-112 7Z',metal(-82,70),ink,3);
  path('M-109 -74L-163 -15L-238 0L-172 5L-133 86L-166 2L-141 -5Z',l,null)
 }else{
  path('M-91 -17Q-194 -33 -258 -101Q-222 -21 -126 18L-91 16Z',metal(-65,13),ink,3);
  path('M-255 -98Q-184 -36 -97 -24L-117 -13Q-206 -35 -255 -98Z',l,null);
  path('M-117 -32L-87 -50L-94 -13L-82 4L-97 13L-89 47L-129 22L-120 8Z',gold(-48,41))
 }
 path('M-182 0L-149 -26L-136 -17L-111 -19L-98 -9L-122 0L-98 9L-111 19L-136 17L-149 26Z',gold(-25,26));
 sigil(-146,0,1.06);stud(-175,0,3.8);stud(-118,1,4)
}
function mantle(x,y,ang,s){
 at(x,y,ang,s);
 for(let j=2;j>=0;j--){
  at(j*8,j*15,.07*j,1-j*.08);
  path('M-47 -14L-36 -32L-10 -42L29 -34L52 -12L57 23L36 8L33 23L-23 16L-39 28Z',metal(-40,24),ink,2.7);
  line('M-45 -12L-29 -29L-6 -36L31 -25L48 -10M-33 15L-25 8L28 15L31 0L49 11',g,2.8);
  line('M-28 -30L-6 -37L10 -33M-23 11L-9 12M27 -24L36 -16M-31 -22L-28 -12L-30 -17M-28 -13L-27 -8M13 -10L14 -6L30 -17',l,1.6);
  back()
 }
 if(age>0)fin(14,-32,.26,.72+age*.25,g,l);
 line('M-24 -8L-34 -11L-31 -17L-21 -12L-14 -19M6 -12L21 -22L30 -16L16 -8',g,2.1);
 sigil(-7,-6,1.45);stud(-30,1);stud(21,4);back()
}
function knight(){
 let X=7+wind*18-slam*61+pain*23,b=-167+bob+droop*46+slam*18;
 let turn=-.08+.23*wind-.29*slam+.23*pain-.26*droop;
 boot(X-15,b,-102,0,-100+19*wind,-103+droop*35,true);
 at(X,b,turn);
 for(let j=0;j<5;j++) ribbon(20,-123+j*13,.44+j*.19-.44*slam,187+j*9,51,j,j===2?d:r,j===2?m:v);
 if(age===1){
   fillLine(59,8,104,-215,ink,9);fillLine(59,8,104,-215,g,4);
   for(let j=0;j<4;j++)ribbon(100-j*4,-194+j*21,.09+j*.03,104+j*9,27,j,d,j===1?l:r);
   sigil(104,-204,1)
 }
 back();
 boot(X+19,b,112,0,42-22*slam+16*wind,-81+droop*31,false);
 const pt=(x,y)=>[X+x*cos(turn)-y*sin(turn),b+x*sin(turn)+y*cos(turn)];
 const [ax,ay]=pt(-47,-105),[sx,sy]=pt(40,-116);
 const wx=-52+90*wind-148*slam+24*pain,wy=-168-66*wind+37*droop+15*slam+bob;
 const wa=-.29+1.43*wind+.16*slam-.35*droop;
 const hx=wx-41*cos(wa),hy=wy-41*sin(wa),nx=wx+64*cos(wa),ny=wy+64*sin(wa);
 arm(ax,ay,hx,hy,73,-1,.94,true);
 at(X,b,turn);
 for(let j=-1;j<=1;j++) {
  at(37*j,6,-.32*j+.16*sin(t*2+j));
  path('M-27 -19L22 -8L34 63L-3 81L-33 63Z',metal(-13,70));
  line('M-26 24L-2 31L25 19M-30 43L-3 55L28 40M-30 58L-3 74L31 57M-26 -4L-4 5L19 -3M-27 9L-4 18L20 10',g,2.5);back()
 }
 path('M-57 -134L-80 -106L-51 -55L-42 6L40 8L67 -102L52 -138Z',metal(-140,3),ink,3);
 for(let j=2;j>=0;j--){
  at(0,j*23,0,1-j*.115);
  path('M-72 -119L-41 -126L40 -130L60 -116L41 -82L-18 -44L-56 -64Z',metal(-123,-45));
  line('M-66 -108L-50 -72L-18 -53L34 -85L44 -103',g,3.6);
  line('M-49 -77L-20 -60L19 -83',l,1.7);
  line('M-38 -95L-35 -84M-30 -92L-31 -82M19 -104L0 -91L-2 -80M6 -86L32 -103',m,2.2);
  stud(-44,-80,3.1);stud(29,-90,3.1);back()
 }
 path('M-49 -18L-11 -7L44 -21L42 -4L-7 12L-46 2Z',gold(-19,13));sigil(-9,-2,1.3);chime(21,1,.84);chime(-37,-1,.68);
 at(-21,-136,wind*.22-.16*slam-.43*droop);
 if(age===2)halo(0,-32,64,10);
 for(let i=2;i>=0;i--)ribbon(5,-64+i*11,-.065+i*.12-.2*wind,148+i*18,27,i,r,v);
 path('M-46 -20L-32 -65L19 -58L35 30L-10 21Z',ink);
 path('M-53 -25L-39 -48L0 -48L-11 -4L-38 19L-42 2Z',metal(-50,11),ink,2.6);
 path('M-46 -13L-44 0L-38 9L-37 -15L-31 -18L-33 2L-19 -15L-10 -37L-48 -32Z',ink);
 eye(-33,-28,.87,-.08);
 path('M-62 -39L-50 -46Q-41 -83 -7 -80Q26 -79 38 -49L53 -31L28 -35L38 5L11 -4L1 -31L-14 -38L-32 -32Z',metal(-85,-27),ink,3);
 line('M-58 -40L-32 -36L-16 -44L3 -39L34 -42M-44 -51L-15 -54L7 -47',g,3);
 path('M-30 -37L-55 -84L-29 -67L-16 -92L-9 -57Z',gold(-91,-35));
 for(let j=0;j<=age;j++)fin(5+j*8,-52+j*8,.23+j*.29,.81+j*.16,g,l);
 sigil(-18,-55,.8);stud(8,-41,6);chime(17,-30,.97);back();
 path('M-55 -141L-18 -121L32 -144L58 -134L-12 -101L-63 -121Z',r);
 line('M-56 -132L-16 -113L35 -135',v,5);sigil(-16,-98,1.23);back();
 if(impact>.04){
  at(wx,wy,wa);c.globalAlpha*=impact;
  path('M-260 0Q-280 -160 -37 -301Q-215 -162 -178 -30Z',grad(0,0,0,-263,f,f+'50',f+'00'),null);
  line('M-248 -4Q-265 -168 -58 -286',paper,4);back()
 }
 at(wx,wy,wa,age===2?.94:1,1);weapon();back();knuckle(hx,hy,.9,wa);
 arm(sx,sy,nx,ny,81,-1,1.15);mantle(sx,sy,turn-.29*wind+.35*slam,1);
 knuckle(nx,ny,1.2,wa)
}
function horn(x,y,a,s){
 at(x,y,a,s);
 path('M-15 0Q4 -35 44 -28L37 -55L55 -33L108 -64Q85 -35 61 -24L78 -21L53 -13L33 -16L4 7Z',gold(-47,2));
 line('M-6 -3L14 -20L43 -24M58 -28L92 -50',l,3);
 line('M17 -24L20 -18M23 -31L27 -18M45 -27L51 -14',rust,2);back()
}
function tooth(x,y,s=1){
 at(x,y,0,Math.abs(s),s);path('M-6 0L4 0L0 15Z',l,ink,1.3);back()
}
function wyrm(){
 const x=-48+17*sin(t*1.7)+116*wind-207*slam+56*pain;
 const y=-292+2*bob-16*wind+144*slam+droop*152;
 if(age===2){
   at(27,-288+droop*99);disk(0,0,96,96,d,g,3);halo(0,0,113,15,true);back()
 }
 // The spine follows four tangent-continuous curves from the tail to the skull.
 const pts=[[-160+17*cos(t*2),-119+bob*3]], sway=sin(t*1.75)*14;
 function curve(n,a,b,u,w,X,Y){
  const [x0,y0]=pts[pts.length-1];
  for(let i=1;i<=n;i++){
   const q=i/n,j=1-q;
   pts.push([j*j*j*x0+3*j*j*q*a+3*j*q*q*u+q*q*q*X,j*j*j*y0+3*j*j*q*b+3*j*q*q*w+q*q*q*Y])
  }
 }
 curve(15,-262,-33,-107,-27,26,-41);
 curve(10,185,-58,198,-124,84+sway,-147);
 curve(10,-104+sway,-183,-28+sway,-251,48+wind*60,-233+droop*44);
 curve(15,158+wind*60,-203+droop*44,151+wind*60-66*slam,y-49,x,y);
 for(let j=1;j<pts.length;j++){
  const [X,Y]=pts[j],[u,b]=pts[j-1],q=j/pts.length;
  let sz=.11+.9*clamp(q*2.1)+.07*sin(q*14);
  if(j>pts.length-5)sz*=1.18;
  at(X,Y,atan2(Y-b,X-u),sz);
  if(j%2===0&&j>5&&(j<10||j>20))fin(-2,33,2.78,j>35?.6+age*.11:.58+age*.13,g,l);
  path('M-31 -33Q-3 -59 24 -29L35 1L19 34Q-1 53 -36 35L-50 26L-27 13L-51 6L-25 -14Z',metal(-41,48),ink,2.8);
  path('M-28 -35Q0 -54 25 -24L13 -8L-37 -17L-20 -23Z',gold(-40,-7),ink,2);
  path('M-33 8L-18 -6L6 -10L23 2L13 16L-1 16Z',metal(-11,19),ink,2);
  line('M-28 6L-16 -2L-7 -4M-29 32L-4 23L10 29M-26 -23L-13 -28L0 -26',g,2.5);
  if(j%3===0)disk(-15,7,5,2.5,f,null);
  back()
 }
 at(x,y,-.04-.12*slam+.12*wind-.24*droop+.04*sin(t*2));
 for(let j=4;j>=0;j--)ribbon(-37,-34+17*j,.34*j-.19,144-j*12,39,j,r,v);
 horn(-31,-41,-.1,.82);horn(-8,-47,.17,1.1);
 if(age===1){
  line('M-38 -35Q-120 -159 -171 -46',ink,7);line('M-38 -35Q-120 -159 -171 -46',g,3);
  at(-171,-47,sin(t*3)*.18);disk(0,0,12,22,f,g,3);shine(0,0,47);back()
 }
 if(age===2){fin(31,-16,.06,1.5,g,l);fin(9,-42,-.5,1.02,g,l)}
 const jaw=.24+.07*sin(t*3)+wind*.6+charge*.17+droop*.17-.08*slam;
 at(-19,6,-jaw);
 ribbon(-70,29,1.02+.1*sin(t*3),111,22,4);
 path('M-9 -19L-55 -11L-75 10L-141 7L-151 21L-126 25L-124 37L-95 28L-44 43L2 10Z',metal(3,38),ink,3);
 line('M-147 19L-88 21L-47 33L-21 18',g,3);
 for(let k=0;k<6;k++)tooth(-65-k*13,10,(-.57-.12*(k%2)));
 tooth(-133,12,-1.56);back();
 path('M25 -42L-19 -60L-71 -49L-98 -17L-162 -15L-169 5L-111 12L-62 5L-28 26L22 21L60 -4Z',metal(-58,31),ink,3);
 for(let k=0;k<6;k++)tooth(-83-k*13,9,.69+.2*(k%2));tooth(-136,9,1.65);
 path('M-174 -19L-154 -29L-118 -21L-79 -38L-95 -4L-151 7L-170 3Z',gold(-27,13));
 path('M-170 -18L-146 -19L-152 -11L-168 -10Z',ink);
 path('M-80 -43L-58 -53L-7 -47L-67 -8L-99 -11Z',ink);
 eye(-65,-30,1.25,-.29);
 path('M-109 -22L-79 -56L-31 -65L32 -47L-14 -45L-62 -39L-90 -22Z',gold(-61,-26));
 path('M-33 -14L18 -42L54 -32L12 -12L41 -8L-4 10L21 15L-24 30L-55 11Z',metal(-36,27));
 line('M-43 -5L20 -33L33 -32M-44 4L-13 1L11 -8M-136 -21L-114 -15L-91 -21L-65 -42L-30 -50',l,2.7);
 if(age===1){path('M-110 -15L-35 -53L-30 -35L-93 -5Z',r);line('M-101 -15L-32 -48',v,2)}
 sigil(-15,-11,1.17);stud(-59,6,5);
 at(-143,0,.11*sin(t*3)-slam*.39);
 line('M0 0C-98 -48 -14 143 106 129Q151 122 151 82',ink,6);
 line('M0 0C-98 -48 -14 143 106 129Q151 122 151 82',g,2.9);
 line('M-15 -4C-44 28 16 142 115 127',l,1.1);back();
 if(glint>.01){at(-113,20);c.globalAlpha*=glint;shine(0,0,86);back()}
 if(impact>.02){
  at(-156,6);c.globalAlpha*=impact;
  path('M-94 -2L142 -35L29 -5L92 -2L54 5L111 28Z',grad(-53,0,114,0,paper,f,f+'00'),null);back()
 }
 back()
}
function claw(x,y,angle,s){
 at(x,y,angle,s);
 for(let j=0;j<3;j++)fin(35+j*13,-19+23*j,.42+.36*j,.54+age*.27,g,l);
 const open=.12+wind*.42-.22*slam+.08*sin(t*3.3);
 at(-3,1,-open);
 path('M9 -1L2 47L-17 55Q-90 66 -138 1L-97 23L-102 6L-74 25L-63 11L-46 15L-48 -3Z',metal(-10,64),ink,3);
 line('M-122 15Q-79 59 -26 49L-9 29',g,4);
 back();
 at(-4,0,open*.47);
 path('M-120 -34L-124 -59L-92 -48L-94 -78L-47 -63L-60 -94L-8 -60L13 -61L45 -41L53 4L33 26L-23 11L-50 -17L-80 -7L-83 -22L-106 -13L-109 -19L-151 17Z',metal(-63,19),ink,3.1);
 path('M-143 4L-114 -35L-73 -45L-68 -33L-37 -49L-22 -33L-34 -10L-54 -34L-119 -20Z',gold(-42,-10));
 line('M-114 -36L-86 -40M-75 -54L-51 -46M-83 -56L-86 -69L-60 -61M-66 -47L-62 -40M-54 -39L-57 -44M-23 -52L-12 -56',l,2);
 path('M-29 -23L4 -55L31 -37L41 -9L27 11L-6 -2Z',metal(-53,4));
 sigil(3,-24,1.33);back();
 if(impact>0){
  c.globalAlpha*=impact;shine(-117,9,91);
  path('M-229 0L29 -23L-62 0L-14 13Z',grad(-210,0,15,0,paper,f,f+'00'),null)
 }
 back()
}
function skull(x,y,s,a) {
 at(x,y,a,s);
 path('M-11 -18L3 -24Q25 -20 23 0L19 10L9 13L1 28L-17 25L-18 11L-23 0Z',grad(-17,-22,17,16,paper,h,g,d),ink,2);
 path('M-20 -2L-9 -6L-11 6L-19 4ZM-3 -5L14 -11L10 3L-2 6ZM-7 4L-2 13L-11 13Z',ink,null);disk(4,-1,2.4,2,f,null);
 line('M-14 24L-14 18M-8 25L-7 18M-2 25L0 18',ink,2);back()
}
function crab(){
 const x=3+wind*52-slam*92+pain*30,y=-166+bob*1.7+droop*48+slam*12-31*wind;
 for(let j=0;j<6;j++) {
  const a=(j%2===0?-1:1),k=Math.floor(j/2),xx=a*(206-k*58)-8;
  const q=x*.48+a*(175-k*58)+16, z=-163+k*13+bob+droop*46+sin(t*2+j)*9;
  at(xx,0,atan2(z,q-xx),hypot(q-xx,z)/100,a*1.1);
  path('M0 0Q30 -17 71 -20L89 -32L103 -14L91 14L75 10L51 15L56 6Z',grad(0,-27,0,16,h,m,d,ink),ink,2.7);
  line('M5 -1L48 -11L78 -16L91 -24',g,3);
  line('M71 8L66 -13M78 -25L69 -11L80 -14',ink,2);
  back();
  seg(x+22*a,y+23,q,z,1.43,j<2,true);
  at(q,z,a*.17,a*1.06,1.06);
  path('M-29 -6L-6 -38L34 -47L20 -23L32 -18L13 17L-5 22Z',metal(-46,21));stud(1,-4,9);back()
 }
 arm(x-61,y-19,x-91,y-96,68,-1,1,true);
 claw(x-107,y-105,.12+wind*.33-slam*.24,.87);
 at(x,y,-.15*slam+.11*wind-.14*droop);
 if(age===0){
  at(46,-87,.2);
  fillLine(0,-147,0,19,ink,10);fillLine(0,-147,0,19,g,3);
  fillLine(-56,-94,73,-94,ink,8);fillLine(-56,-95,73,-95,g,2);
  path('M-50 -91L66 -91Q36 -52 72 -26L38 -34L24 -53L32 -31L-7 -43L-25 -28L-63 -38Q-43 -72 -50 -91Z',grad(0,-92,0,-34,h,g,rust,d));
  line('M-39 -90Q-28 -63 -50 -34M44 -91Q31 -68 43 -35',ink,2.5);
  ribbon(0,-140,.07,109,25,0);chime(-56,-93,.82);back()
 }else if(age===1){
  for(let j=-2;j<3;j++)fin(34+j*34,-103+6*j*j,-.59+.33*j,1.55,g,l);
  halo(32,-114,94,10)
 }else{
  at(30,-102);
  path('M-73 -72L-47 -39L-42 -108L-15 -52L-3 -141L26 -51L64 -118L51 -51L108 -85L75 20L-71 4Z',metal(-115,23),ink,3);
  for(let j=0;j<4;j++)for(let u=0;u<=j;u++)skull(-10+43*u-20*j,-91+j*30,.8+.16*j,.35*sin(j*5+u*7));
  back()
 }
 for(let j=0;j<5;j++)fin(77+16*j,-104+32*j,.58+.22*j,.94+age*.15,g,l);
 path('M-116 -52L-61 -124L31 -145L111 -116L158 -29L106 27L-21 61L-79 24L-107 27Z',metal(-140,59),ink,4);
 for(let j=2;j>=0;j--) {
  at(14+j*24,-29+j*16,.13*j);
  path('M-109 -31L-72 -88L22 -103L97 -73L99 -25L120 -41L82 2L-8 25Z',metal(-106,16),ink,3);
  path('M-72 -85L20 -96L-28 -78L-67 -72L-95 -43Z',h,null);
  line('M-100 -39L-6 14L53 2L87 -25M-106 -31L-56 -34L-24 -77L4 -83',g,3.4);
  line('M-69 -86L-31 -91M-32 -42L23 -75L62 -66L79 -54M14 -77L23 -88M46 -66L57 -70M64 -65L71 -60',l,1.8);back()
 }
 path('M-115 -58L-64 -63L21 -42L-16 25L-58 52L-98 26Z',ink);
 eye(-96,-36,.92,-.31);eye(-49,-38,1.53,-.37);
 path('M-131 -39L-116 -77L-80 -91L-64 -71L-17 -91L26 -70L-17 -64L-70 -36L-90 -57Z',gold(-87,-36));
 for(let j=0;j<2;j++){
  at(-78+j*31,-8,.06*sin(7*t+j*3),j?1:-1,1);
  path('M1 -7L12 -18L26 -3L15 26L-13 40L4 14Z',gold(-18,31));back()
 }
 sigil(-9,-76,1.24);stud(31,-70,6);stud(52,-63,6);
 if(age===2){skull(65,-81,.72,.25);skull(98,-65,.89,.63)}
 back();
 const cx=-104+168*wind-203*slam+57*pain,cy=-98+bob-39*wind+27*droop;
 arm(x+67,y-9,cx,cy,116,-1,1.66);
 mantle(x+81,y-8,-.36,.88);claw(cx,cy,.08+wind*.43-slam*.16,1.24);
}
function bell(x,y,angle,s){
 at(x,y,angle,s);
 if(age===1)halo(0,101,93,8);
 if(impact>0){
  at(0,147);c.globalAlpha*=impact;shine(0,0,137);
  for(let i=0;i<3;i++)disk(0,i*33,105+36*i,21+i*5,null,f,7-i*2);
  path('M-97 7L-39 205L1 137L43 214L100 0Z',grad(0,3,0,222,f,f+'00'),null);back()
 }
 disk(0,11,19,21,ink,g,7);disk(0,11,15,17,null,l,1.6);
 path('M-95 152L-85 126L-74 115L-63 48Q-56 26 0 18Q56 26 63 48L74 115L85 126L95 152Z',grad(-87,0,88,0,d,g,l,g,rust,d,ink,g),ink,3.6);
 disk(0,151,95,17,ink,g,4);
 disk(0,151,81,9,null,f,1.3+3*glint);disk(0,151,44,12,f,null);
 at(0,134,wind*.47-.33*slam+.1*sin(t*3));fillLine(0,14,0,36,d,9);disk(0,40,13,17,g);stud(-3,36,7);back();
 path('M-67 64L-60 38Q0 20 60 38L67 64Q0 44 -67 64ZM-82 117Q0 97 82 117L90 135Q0 115 -90 135Z',metal(41,126));
 line('M-70 64Q0 45 70 64M-68 57Q0 36 68 57M-82 127Q0 105 82 127M-94 146Q0 122 94 146',g,4.6);
 line('M-50 38Q-30 27 6 31M-77 123Q-37 113 -2 115M-87 145Q-43 134 -13 135',l,2);
 for(let i=-2;i<3;i++){
  at(30*i,83+1.34*i*i,.07*-i,1-.13*Math.abs(i),1);
  path('M0 -33L14 -14L18 8L0 27L-18 8L-14 -14Z',metal(-32,29),ink,1.5);
  sigil(0,-2,1.23);stud(0,-41);stud(0,34);back()
 }
 if(age===2){
  for(let j of [-1,1]){at(j*65,93,0,j,1);fin(0,-22,.13,.98,g,l);fin(9,6,.37,.8,g,l);chime(18,29,.84,.28);back()}
  eye(0,79,1.48);shine(0,77,30)
 }
 shine(0,153,28+39*glint);back()
}
function benediction(x,y,s,angle){
 at(x,y,angle,s);
 path('M-9 13L-15 -6L-11 -17L-10 -35L-6 -41L-5 -20L-2 -49L2 -53L4 -21L7 -41L11 -43L12 -16L16 -31L19 -32L18 -5L11 10Z',gold(-48,17));
 path('M-11 3Q-22 -9 -22 -18L-17 -21L-4 -10L0 1',g,ink,1.5);
 line('M-4 -14L8 -17M-2 -10L9 -8',ink,1.5);
 disk(1,-4,6,8,f,g,1.5);shine(1,-4,13);
 if(age===1){disk(0,-68,20,20,metal(-86,-51),l,3);halo(0,-68,25,8)}
 back()
}
function deity(){
 const x=24+wind*28-slam*71+pain*24,y=-208+3.7*bob+56*droop+slam*25;
 const bx=-154+146*wind-103*slam+pain*25,by=-242-82*wind+36*droop+slam*75+3*bob;
 const ang=.15+.12*sin(t*2)-.71*wind+1.41*slam-.32*droop;
 const rot=.05*sin(t*1.6)+.14*wind-.18*slam-.21*droop;
 at(x,y,rot);
 if(age===2) {
  disk(8,-25,163,163,grad(0,-190,0,147,ink,r,ink),g,3);
  halo(8,-25,171,18,true);at(8,-25,-.23*t);halo(0,0,128,12,true);back()
 }else{
  halo(4,-52,146,13,age===1);
  at(4,-52,-.14*t);halo(0,0,119,18);back()
 }
 for(let j=0;j<6;j++){
  ribbon(23,-107+j*15,.18+.14*j-.26*slam,170+8*(j%3),39,j,j%2?d:r,j%2?h:v);
  if(j<4)ribbon(-31,-104+j*15,2.76-.16*j+.21*slam,125,29,j,r,v)
 }
 for(let j=0;j<=age;j++){
  for(let side of [-1,1]){
   const u=side*(116+j*18)-3, z=-94+73*j+sin(2.7*t+j)*12+wind*(-13+j*9)+slam*(j-1)*21;
   arm(27*side,-51+27*j,u,z,88,-side,.74,j!==age);
   benediction(u,z,1.08,.34*side+.12*j+sin(t*2+j)*.21);
   if(age!==1)chime(u,z,.85)
  }
 }
 for(let j=-3;j<=3;j++){
  at(17*j,34,-.22*j+.12*sin(t*1.7+j*.9),1,.83+.15*cos(j*1.3));
  path('M-24 -53L31 -24Q6 47 65 126L30 119L11 154L-34 121L-51 129Q-15 69 -24 -53Z',grad(-30,23,41,18,ink,m,d,ink));
  line('M-23 -12Q-4 86 -43 123L-32 115L9 144L30 112L52 121',g,3);
  line('M-14 36L-11 91L9 132M12 78L24 108',m,4);
  sigil(6,100,.94);back()
 }
 path('M-47 -92L36 -91L57 -74L37 6L59 45L0 74L-60 34L-41 -22Z',metal(-76,50),ink,3);
 for(let j=0;j<4;j++){
  at(-4,12*j,.12*j);
  line('M-48 -41Q-14 1 48 -34',ink,6);
  for(let k=0;k<=10;k++)stud(-48+9.5*k,-38+15*sin(k*PI*.1),4.5);back()
 }
 path('M-57 -75L-16 -42L52 -83L52 -54L-17 -19L-52 -53Z',r,g,2.5);
 line('M-56 -64L-17 -31L51 -70',v,4);
 sigil(-15,-29,1.42);sigil(0,27,1.15);chime(-4,42,1.26);
 at(-11,-91,-.09-.27*droop+.16*wind);
 halo(0,-15,74,11,true);
 for(let side of [-1,1]){
  at(0,0,0,side,1);
  for(let j=0;j<age+1;j++){fin(24+j*6,-31+j*13,.09+j*.29,.83,g,l)}
  path('M3 -63Q54 -66 50 -12L74 28L57 18L64 46L31 7L4 16Z',metal(-56,27));
  chime(39,-17,1.1,.18);back()
 }
 path('M-43 -26L-21 -58L24 -42L32 -14L21 5L-17 29L-33 19Z',grad(-41,-28,22,13,l,h,d,ink),ink,2.7);
 path('M-43 -22L-24 -18L20 -34L-8 -5L-24 0L-42 -8Z',ink);
 eye(-12,-13,.84,-.34);
 line('M-28 -7L-32 4L-26 4M-24 12L-15 9',g,2);
 path('M-47 -29L-63 -72L-32 -58L-32 -100L-11 -74L11 -106L21 -59L48 -72L32 -35L-23 -21Z',gold(-89,-22));
 line('M-52 -54L-33 -41L-25 -63L-11 -43L10 -89L15 -46L33 -58',l,2.8);
 sigil(-16,-47,1.31);back();back();
 arm(x-37,y-60,bx,by,101,-1,.85,true);
 bell(bx,by,ang,1+age*.07);
 arm(x+37,y-48,bx+19,by+8,114,-1,1.06);
 mantle(x+42,y-46,.35*wind,.75);knuckle(bx+13,by+6,1.15,ang*.4)
}
window.drawTitan=(ctx,id,time,pose='idle',p=0,phase=1)=>{
 c=ctx;if(!swatches.has(c))swatches.set(c,new Map());palette=swatches.get(c);age=Math.floor(id/4);[d,m,h,g,l,r,v,f]=colors[id];t=time;rage=phase===2;
 if(rage){f='#ff6936';v='#ff3e17';r='#960f16'}
 let a=pose==='attack',w=pose==='windup';
 charge=a?1-ease((p-.25)/.22):w?ease(p):0;
 wind=a?1-ease((p-.055)/.33):w?ease(p):0;
 slam=a?ease((p-.09)/.3)*(1-ease((p-.48)/.52)):0;
 impact=a?ease((p-.14)/.245)*(1-ease((p-.4)/.24)):0;
 die=pose==='dead'?ease(p):0;
 pain=pose==='hit'?Math.sin(PI*Math.sqrt(clamp(p))):0;
 droop=pose==='break'?ease(p*5):die;
 glint=Math.max(charge,rage?.5+.22*sin(t*7):0);
 bob=sin(t*(rage?3.2:2.1))*(1-droop)*3.2;
 const sx=[.99,.98,.96,.98][id%4],sy=[1,.966,.98,.95][id%4];
 at(0,0,.12*die,sx,sy*(1-.47*die));
 c.lineCap=c.lineJoin='round';c.globalAlpha*=1-ease((die-.55)/.45);
 if(rage) {
  at(0,-189);c.globalAlpha*=.27+.06*sin(4*t);shine(0,0,246);back()
 }
 ;[knight,wyrm,crab,deity][id%4]();
 back()
}
})();
/* Drowned Bells – original score. All voices and percussion are synthesised locally. */
(() => {
  'use strict';
  let ctx, mix, effects, room, part, timer, muted = false, paused = false;
  let sceneName = 'title', chapter = 0, boss = false, next = 0, step = 0, tapAt = -1;
  const bank = Object.create(null);
  const hz = midi => 440 * 2 ** ((midi-69)/12);
  const rate = 24000;
  const gain = (to, n) => {
    const g = ctx.createGain(); g.gain.value = n; g.connect(to); return g;
  };
  const send = (node, to, pan) => {
    if (pan && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = pan; node.connect(p); p.connect(to);
    } else node.connect(to);
  };
  // Deterministic instrument construction keeps the arrangements identical across devices.
  let seed = 88207;
  function noise() {
    seed = (Math.imul(seed,1664525) + 1013904223) | 0;
    return seed / 2147483648;
  }
  function* makeBank() {
    const sine = new Float32Array(16384);
    for (let i=0; i<sine.length; i++) sine[i]=Math.sin(2*Math.PI*i/sine.length);
    const s = x => sine[(x*16384)&16383];
    const e = Math.exp;
    function sample(key, pitch, length, fn, sustain=false) {
      const n = Math.round(rate * length), f = hz(pitch);
      const b = ctx ? ctx.createBuffer(1,n,rate) : new AudioBuffer({length:n,sampleRate:rate,numberOfChannels:1});
      const a = b.getChannelData(0);
      for (let i=0; i<n; i++) a[i]=fn(i*f/rate,i/rate);
      if (sustain) {
        // Seamless held-note loop, after the breath / bow attack.
        const cross = 4800;
        for (let i=0; i<cross; i++) {
          let j=n-cross+i;
          a[j] += (a[rate+i]-a[j])*i/cross;
        }
      } else {
        for (let i=0; i<720; i++) a[n-1-i]*=i/720;
      }
      bank[key] = {b,pitch,sustain};
    }
    let f1=0, f2=0, f3=0;
    yield sample('air',60,2,() => noise());
    yield sample('qin',62,3.4,(x,t) => {
      const b = x + .19*(1-e(-35*t));
      return e(-1.55*t)*(.41*s(b)+.145*s(b*1.0042)+.16*s(b*2.002)
        + e(-5*t)*(.11*s(b*3.014)+.09*s(b*4.025)+.055*s(b*7.083)))
        + e(-130*t)*.135*noise();
    });
    yield sample('bronze',65,5,(x,t) => e(-.62*t)*(.285*s(x)+.20*s(x*.9961)+.19*s(x*2.011)
        +e(-1.3*t)*(.151*s(x*2.734)+.105*s(x*3.88)+.10*s(x*5.127)+.085*s(x*6.951))
        +e(-9*t)*(.10*s(x*9.026)+.06*s(x*12.96))));
    yield sample('bow',53,3,(x,t) => {
      const a=x+.054*s(4.72*t)+.025*s(2.1*t), b=x*1.004+.05*s(5.33*t),
        c=x*.995+.052*s(4.18*t);
      f1=.68*f1+.32*noise();
      return .22*(s(a)+s(b)+s(c))+.07*(s(2*b)+s(2*c))
        +.048*(s(3*a)+s(3*b)+s(4*c))+.034*s(5*b)+.023*s(7*c)+.026*f1;
    },true);
    yield sample('reed',69,3.1,(x,t) => {
      const v = (1-e(-4*t)), b=x + .63*e(-25*t)+v*(.075*s(t*5.38)+.025*s(t*6.09));
      f2=.74*f2+.26*noise();
      return (.94+.05*s(5.38*t)+.08*s(1.9*t))*(.42*s(b)+.16*s(2*b)+
        .085*s(3*b)+.063*s(4*b)+.036*s(5*b)+.022*s(7*b)+.03*f2);
    },true);
    yield sample('flute',72,3.5,(x,t) => {
      const a=x+.24*e(-26*t)+.047*s(4.96*t)+.03*s(5.6*t);
      f3=.87*f3+.13*noise();
      return (.9+.065*s(4.95*t))*(.53*s(a)+.112*s(2*a)+.039*s(3*a)
        +.017*s(5*a))+f3*(.17+.22*e(-7*t));
    },true);
    yield sample('skin',37,1.55,(x,t) => {
      const a=x+1.72*(1-e(-49*t));
      return e(-3.84*t)*(.55*s(a)+.235*s(a*1.578)*e(-3*t)+.14*s(a*2.14)*e(-7*t))
        +e(-48*t)*(.14*noise()+.18*s(x*4.32)) + .20*noise()*e(-230*t);
    });
    yield sample('rim',61,.42,(x,t) => (.45*s(x)+.23*s(x*1.599)+.18*s(x*3.46))*
      e(-32*t)+noise()*.36*e(-117*t));
  }
  // Warm one instrument per idle slice, without opening an audio device.
  let pending=makeBank();
  function warm() {
    if (ctx || typeof AudioBuffer!=='function' || muted) return;
    try {
      if (pending.next().done) return;
      if (window.requestIdleCallback) requestIdleCallback(warm);
      else setTimeout(warm,38);
    } catch (_) { pending=makeBank(); }
  }
  if (window.requestIdleCallback) requestIdleCallback(warm);
  else setTimeout(warm,128);
  function graph() {
    const lim=ctx.createDynamicsCompressor();
    lim.threshold.value=-13; lim.knee.value=7; lim.ratio.value=5;
    lim.attack.value=.003; lim.release.value=.17; lim.connect(ctx.destination);
    const dry = gain(lim,.88);
    const verb=ctx.createConvolver(), r=ctx.sampleRate;
    const ir=ctx.createBuffer(2,Math.floor(r*1.86),r);
    for (let ch=0; ch<2; ch++) {
      const a=ir.getChannelData(ch);
      let v=0;
      for (let i=0;i<a.length;i++) {
        v=.71*v+.29*noise();
        if (i>r*.024) a[i]=v*(1-i/a.length)**3;
      }
      for (const [t,h] of [[.032,.84],[.051,-.7],[.076,.48],[.121,-.38]])
        a[Math.round((t+ch*.004)*r)]+=h;
    }
    verb.buffer=ir; verb.connect(gain(dry,.82)); room=verb;
    mix=gain(dry,1); mix.connect(gain(room,.67));
    effects=gain(dry,1); effects.connect(gain(room,.37));
    while (!pending.next().done) {}
  }
  function envelope(to, at, vol, rise, hold, decay, pan) {
    const v=ctx.createGain(), a=v.gain;
    a.setValueAtTime(0,at);
    a.linearRampToValueAtTime(vol,at+rise);
    a.setValueAtTime(vol,at+rise+hold);
    a.exponentialRampToValueAtTime(.00008,at+rise+hold+decay);
    a.linearRampToValueAtTime(0,at+rise+hold+decay+.009);
    send(v,to,pan); return v;
  }
  function note(to, key, pitch, at, vol, len=2, pan=0, attack, release) {
    const {b,sustain,pitch:base}=bank[key];
    const src=ctx.createBufferSource(), speed = 2**((pitch-base)/12);
    src.buffer=b; src.playbackRate.value=speed;
    if (sustain) { src.loop=true; src.loopStart=1.2; src.loopEnd=b.duration; }
    const up=attack===undefined?(sustain? 0.105:.002):attack;
    const down=release===undefined?(sustain? 0.5:.22):release;
    src.connect(envelope(to,at,vol,up,Math.max(.001,len-up),down,pan));
    src.start(at); src.stop(at+len+down+.02);
  }
  function tone(to, at, type, f, target, vol, rise, decay, pan=0) {
    const o=ctx.createOscillator();
    o.type=type; o.frequency.setValueAtTime(f,at);
    o.frequency.exponentialRampToValueAtTime(target,at+rise+decay*.77);
    o.connect(envelope(to,at,vol,rise,0,decay,pan));
    o.start(at); o.stop(at+rise+decay+.02);
  }
  function rush(to, at, f, target, q, vol, rise, decay, pan=0) {
    const src=ctx.createBufferSource(), filter=ctx.createBiquadFilter();
    src.buffer=bank.air.b; src.loop=true;
    filter.type='bandpass'; filter.Q.value=q;
    filter.frequency.setValueAtTime(f,at);
    filter.frequency.exponentialRampToValueAtTime(target,at+rise+decay*.49);
    src.connect(filter); filter.connect(envelope(to,at,vol,rise,0,decay,pan));
    src.start(at,.65+noise()*.62); src.stop(at+rise+decay+.02);
  }

  // A shared four-note call changes orchestration, register and cadence as the tide rises.
  // Each row includes bass, five voicings, then the four notes of a melodic answer.
  const harmony=[
    [ 0,7,12,15,19,26, 7, 3, 2, 0],  // i
    [-4,3,12,15,20,22, 8, 7, 3, 0],  // VI
    [-2,5,10,14,17,24, 5, 2, 0,-2],  // VII
    [ 5,0,10,15,17,24,10, 7, 5, 3],  // iv
    [-5,2,13,16,19,25, 7, 4, 1,-5],  // V
    [ 3,10,15,19,22,29,12,10, 7, 5], // III
    [ 1,8,13,17,20,25, 8, 5, 1,-4],  // bII
    [ 0,7,12,16,19,26, 7, 4, 2, 0]   // I
  ];
  const form={
    title:  [0,0,1,2,3,1,2,0,0,5,1,3,0,1,2,0],
    rest:   [1,5,3,0,1,5,2,0],
    battle: [0,1,2,0,3,1,2,4,0,5,1,2,3,1,4,0],
    rift:   [3,0,5,2,1,3,2,4,3,1,0,4,1,2,4,0],
    deep:   [0,2,1,4,6,3,0,2,1,2,5,3,6,1,4,4],
    boss:   [0,6,0,2,1,3,6,4,0,1,5,2,3,6,4,0],
    rage:   [0,2,6,4,0,5,3,4,1,2,0,3,6,1,4,4],
    defeat: [0,6,1,0,0,3,4,0],
    victory:[5,2,1,7,1,2,3,0],
    ending: [0,1,5,2,3,1,2,7,5,2,1,3,0,1,2,7]
  };
  function beat() {
    return 60/(({title:61,rest:72,defeat:56,ending:67,victory:82})[sceneName]
      || 98+chapter*9+(boss?7:0)+(sceneName==='rage'?14:0));
  }
  function playStep(n,t) {
    const rage=sceneName==='rage', fight=sceneName==='battle'||rage;
    const bars=form[sceneName==='battle'?(boss?'boss':['battle','rift','deep'][chapter]):sceneName];
    const bar=Math.floor(n/16), pos=n%16, q=beat(), a=bar%bars.length;
    const alt=Math.floor(bar/bars.length)%2;
    const out=part, c=harmony[bars[a]], root=[38,36,35][chapter];
    const sad=sceneName==='defeat', resting=sceneName==='rest', win=sceneName==='victory';
    const play=(key,pitch,v,len,p=0,att,rel,delay=0)=>
      note(out,key,root+pitch,t+delay,v,len*q,p,att,rel);
    if (pos===0) {
      play('bow',c[0],fight? 0.19:.12,3.9,-.06,fight? 0.045:.34,.72);
      play('bow',c[2],fight? 0.096:.078,3.8,-.47,.36,.78);
      play('bow',c[3],fight? 0.075:.058,3.7,.48,.51,.76);
      if (!(bar%4)) {
        play('bronze',c[0]+12,fight? 0.145:.125,5.1,.18);
        rush(out,t,330,1120,.65,fight? 0.058:.068,q*1.49,q*5.6,-.23);
      }
      if (a===bars.length-1 || (fight && bar%4===3))
        rush(out,t+q*2.15,390,4100,1,.069,q*1.72,.51,.38);
    }
    if (!fight) {
      const pattern=alt?[0,3,6,10,14]:[0,2,5,8,11,14], i=pattern.indexOf(pos);
      if (i>=0 && (!sad || i<2)) {
        const degree=([1,2,4,3,5,4])[i];
        play('qin',c[degree]+(resting?12:0),(.122-i*.009)*(sad? 0.69:1),
          2.95,i%2? 0.46:-.41);
      }
      if ((win||sceneName==='ending') && pos===0)
        play('bronze',c[4]+12,.078,4,.22);
      if ((bar%2===0 || a>7 || win) && (!sad || !a)) {
        const j=(bar%4?[0,7,12]:[0,6,8,11]).indexOf(pos);
        if (j>=0) play(sad?'reed':alt?'reed':'flute',c[j+6]+(sad?12:24),
          sad? 0.071:.102,[1.42,.46,.69,3.25][j],-.12,.082,.52);
      }
      return;
    }
    // In combat a 3+3+2 pulse shifts to a running sixteenth rhythm for the last phase.
    const accents=chapter===1?[0,3,6,10,14]:chapter===2?[0,4,7,8,12,14]:[0,6,8,14];
    const pulse=(rage?[0,3,6,8,10,12,14]:boss?[0,3,6,8,11,14]:accents).indexOf(pos);
    if (pulse>=0) {
      play('skin',pos%8===0?0:7+(bar%2)*3,pos%8===0? 0.32:.165,1.54,pulse%2?-.22:.17);
      play('bow',c[(pos%8===0)?1:2],rage? 0.162:.128,.32,-.29,.025,.24);
    }
    if (pos===4||pos===12||((boss||rage)&&pos===15&&bar%2)) {
      play('rim',21+(bar%3),.092,.41,.49);
      rush(out,t,3100,1270,.86,.085,.004,.18,.45);
    }
    if (!(pos%2) || (rage && (pos===7 || pos===13))) {
      const index=(alt?[2,4,3,5,1,4,3,4]:[1,3,4,2,1,3,5,4])[pos>>1];
      play('qin',c[index]+(chapter===1?12:0),pos%4? 0.065:.095,.93,pos%4? 0.44:-.4);
    }
    if (bar%4!==3 || boss || rage) {
      const j=(bar%2?[0,5,10]:[0,6,8,12]).indexOf(pos);
      if (j>=0 && (bar%2===0 || bar>3 || rage)) {
        const key=chapter===0&&!boss&&!alt?'flute':'reed';
        const p=c[6+j]+24;
        play(key,p,.116,(bar%2?[1.14,1.18,1.43]:[1.44,.44,.91,.91])[j],.13,.062,.34);
        if (rage||a>7) play('bow',p-12,.075,.85,-.47,.06,.35);
      }
    }
    if (bar%4===3 && (pos===13 || pos===15))
      play('skin',12-(pos-13)*4,.21,.48,-.32);
  }
  const running=() => !muted && !paused && !document.hidden;
  function schedule() {
    if (!ctx || !running() || !part || ctx.state!=='running') return;
    const now=ctx.currentTime;
    if (next<now-.1) next=now+.012;
    while (next<now+.14) {
      playStep(step++,Math.max(now+.003,next)); next+=beat()*.25;
    }
  }
  function renew() {
    if (!ctx) return;
    const now=ctx.currentTime;
    if (part) {
      const old=part;
      old.gain.cancelScheduledValues(now);
      old.gain.setTargetAtTime(0,now,.072);
      setTimeout(()=>old.disconnect(),680);
    }
    const level=sceneName==='rage'? 0.51:sceneName==='battle'? 0.56:.85;
    part=gain(mix,0); part.gain.setTargetAtTime(level,now,.115);
    step=0; next=now+.029; schedule();
  }
  function transport() {
    if (!ctx) return;
    if (!running()) {
      clearInterval(timer); timer=null;
      if (ctx.state==='running') ctx.suspend().catch(()=>{});
      return;
    }
    if (!timer) timer=setInterval(schedule,49);
    if (ctx.state!=='running') ctx.resume().then(schedule).catch(()=>{});
    else schedule();
  }
  function unlock() {
    if (!ctx) {
      const AC=window.AudioContext||window.webkitAudioContext;
      if (!AC) return;
      try {
        ctx=new AC({latencyHint:'interactive'});
        if (running()) ctx.resume().catch(()=>{});
        graph(); renew();
        document.addEventListener('visibilitychange',transport);
      } catch (_) {
        if (ctx) ctx.close().catch(()=>{});
        ctx=null; return;
      }
    }
    transport();
  }
  function scene(name, ch=0, isBoss=false) {
    if (!Object.prototype.hasOwnProperty.call(form,name)) return;
    ch=Math.max(0,Math.min(2,ch|0));
    if (sceneName===name && chapter===ch && boss===!!isBoss) return;
    sceneName=name; chapter=ch; boss=!!isBoss; renew();
  }

  function fx(name) {
    if (!ctx || !running()) return;
    const t=ctx.currentTime+.003, root=[62,60,59][chapter];
    if (name==='tap') { if (t-tapAt<.046) return; tapAt=t; }
    // Leave a little space around transients without attenuating layered effects.
    if (['parry','crit','ult','break','phase','death','clash','win'].includes(name)) {
      mix.gain.cancelScheduledValues(t);
      mix.gain.setTargetAtTime(.51,t,.014);
      mix.gain.setTargetAtTime(1,t+.15,.16);
    }
    const blade=(a,f,b,v,r,d,p=0) => tone(effects,t+a,'sine',f,b,v,r,d,p);
    const hiss=(a,f,b,q,v,r,d,p=0)=>rush(effects,t+a,f,b,q,v,r,d,p);
    const strike=(a,key,m,v,d,p=0)=>note(effects,key,m,t+a,v,d,p);
    const knock=(a,v,f=175)=>{
      blade(a,f,44,v,.002,.28);
      hiss(a,740,250,.52,v*.91,.002,.115);
      hiss(a,6100,1200,.93,v*.46,.001,.074);
    };
    const ring=(a,f,v,d)=>{
      for (const [ratio,level,length,pan] of
        [[1,.75,1,-.21],[1.025,.34,.66,.15],[1.57,.59,.41,.22],[2.217,.37,.37,-.15],[3.23,.25,.25,.31]]) {
        blade(a,ratio*f*1.017,ratio*f,v*level,.0017,length*d,pan);
      }
    };
    const glow=(chord,gap,v,start=0,key='bronze')=>{
      chord.forEach((m,i)=>strike(start+gap*i,key,root+m,v*(1-i*.075),2.33,i%2? 0.32:-.28));
    };
    switch (name) {
      case 'tap':
        strike(0,'rim',79,.14,.12,-.11);
        strike(.008,'qin',root+19,.102,.22,.15); break;
      case 'start':
        hiss(0,280,2500,.73,.145,.18,.43,-.38);
        strike(0,'bronze',root-24,.22,3.4);
        glow([0,7,12],.081,.15,.12,'qin'); break;
      case 'slash':
        hiss(0,460,6100,1.11,.37,.073,.17,-.38);
        hiss(.064,5600,650,1.61,.29,.043,.19,.46);
        blade(.047,1280,274,.072,.042,.135);
        ring(.098,1650,.044,.28); break;
      case 'spell':
        hiss(0,290,5800,1.56,.177,.245,.46,.32);
        glow([0,7,14,15,19],.055,.116,.01);
        blade(0,220,980,.072,.17,.38,-.29); break;
      case 'spear':
        hiss(0,250,2500,.91,.39,.076,.22,-.34);
        blade(.019,301,57,.27,.055,.19);
        strike(.055,'rim',49,.29,.23,.24);
        ring(.08,682,.081,.49); break;
      case 'hit':
        knock(0,.51,189+noise()*16);
        strike(0,'skin',41+noise(),.28,.49);
        hiss(.009,3600,470,1.4,.27,.004,.143,.2); break;
      case 'crit':
        knock(0,.64,204); strike(0,'skin',34,.41,.67);
        ring(.007,969,.126,.57);
        hiss(.013,7600,480,.73,.38,.009,.38,.31);
        blade(.029,104,32,.32,.008,.52,-.15); break;
      case 'wind':
        hiss(0,270,2140,1.51,.19,.33,.26,.23);
        blade(0,67,141,.163,.3,.32);
        strike(.009,'bronze',root-7,.103,1.18); break;
      case 'clash':
        knock(0,.41); ring(.002,673,.146,.76);
        hiss(0,4600,1690,.64,.24,.003,.29,-.26);
        strike(.006,'rim',48,.27,.2); break;
      case 'dodge':
        hiss(0,2050,274,.76,.52,.028,.3,.59);
        hiss(.062,620,3400,1.46,.41,.056,.18,-.59);
        blade(.018,439,122,.071,.022,.17,-.35); break;
      case 'hurt':
        knock(0,.51,146);
        hiss(.027,1140,210,.61,.36,.017,.31,-.17);
        strike(.025,'skin',32,.47,.72);
        blade(0,249,69,.135,.034,.31); break;
      case 'heal':
        hiss(0,650,3700,1.2,.096,.23,.74);
        glow([0,7,12,14,19],.089,.122);
        strike(.01,'flute',root+7,.086,.71); break;
      case 'break':
        knock(0,.58,217); ring(0,1040,.145,.75);
        hiss(0,5600,530,.66,.34,.012,.49);
        for (let i=0;i<8;i++) {
          const k=.036+i*i*.007+noise()*.009, p=952+(1+noise())*1610;
          blade(k,p,p*.83,.105-i*.009,.002,.29-i*.014,noise()*.69);
          hiss(k,p*1.6,p*.5,1.38,.185-i*.012,.002,.108,noise()*.57);
        }
        strike(.15,'skin',31,.36,1.06); break;
      case 'ult':
        hiss(0,160,6500,.84,.29,.427,.4);
        blade(0,59,263,.176,.392,.33);
        glow([0,3,7,12,15,19],.063,.13,0,'qin');
        knock(.457,.62,211);
        strike(.45,'skin',31,.59,1.49);
        ring(.468,829,.142,1.48);
        glow([-12,0,7,14],.048,.183,.457);
        hiss(.45,4620,340,.91,.37,.052,1.02); break;
      case 'parry':
        knock(0,.58,231);
        ring(0,1196,.199,1.1);
        hiss(0,7900,1220,.68,.34,.002,.213,-.2);
        strike(.009,'skin',34,.39,.8);
        blade(.032,173,47,.29,.006,.42);
        hiss(.021,720,6200,1.81,.17,.072,.31,.47);
        glow([7,19],.067,.163,.041);
        break;
      case 'win':
        strike(0,'skin',38,.31,1.26);
        glow([-12,0,7,12,16],.083,.186);
        strike(.281,'flute',root+7,.13,.79); break;
      case 'death':
        knock(0,.39,146); strike(.029,'skin',29,.45,1.57);
        blade(0,137,32,.319,.08,1.2);
        hiss(.062,1540,123,.73,.29,.18,1.24);
        glow([-12,-17],.31,.17); break;
      case 'loot':
        glow([7,12,19],.076,.131); strike(0,'qin',root,.135,.64); break;
      case 'phase':
        strike(0,'bronze',root-24,.29,3.82);
        strike(0,'skin',31,.49,1.63);
        hiss(0,280,3630,.87,.23,.48,.72,.2);
        blade(0,55,162,.194,.46,.82);
        strike(.413,'bow',root-11,.147,.73,-.36);
        knock(.536,.48); ring(.541,624,.107,1.19); break;
    }
  }
  window.Score={
    unlock, scene, fx,
    mute(value) { muted=!!value; transport(); },
    pause(value) { paused=!!value; transport(); }
  };
})();
window.Tale = {
  heroes: [
    ["陆沉", "Lu Chen"],
    ["明珠", "Mingzhu"],
    ["石鲸", "Shi Jing"]
  ],
  places: [
    ["暮锈港", "Rust Harbor"],
    ["沉莲国", "Sunken Lotus"],
    ["黑日海", "Black Sun Sea"]
  ],
  before: [
    ["暮锈港的晚钟漏了一拍。海水漫进屋里，三个人还在给第四只碗夹菜。", "The harbor bell skips a beat. As seawater floods the room, three friends keep filling a fourth bowl."],
    ["明珠把空碗扣在水面。碗底传来敲击声，三短，一长。", "Mingzhu floats the bowl upside down. A knock comes from below. Three short, one long."],
    ["沉船螯背着石鲸的旧船。船舷上，歪歪扭扭地刻着两行字。", "The crab carries Shi Jing’s old whaling boat on its back. A child has carved two lines into the rail."],
    ["引渡婆拦在海眼前。「十六年了。你们就这么急着回来？」", "The Ferrymother bars the way down. “Sixteen years ashore. In such a hurry to come back?”"],
    ["白骨旗官正在点名。他念到陆沉时，陆沉脚下的骸骨举起了手。", "The Banneret calls the roll. At Lu Chen’s name, the skeleton at his feet raises a hand."],
    ["盲灯龙有两盏灯。一盏映着今夜的渔火，一盏亮着十六年前的月光。", "One lantern holds tonight’s fishing lights. The other holds moonlight from sixteen years ago."],
    ["棘冠侯守着成筐的旧钟槌。最小的那支，柄上缠着一条花头绳。", "The Marquis guards baskets of worn bell mallets. A little girl’s hair ribbon circles the smallest grip."],
    ["镜海司祭展开钟契。镜中，有人捉着小姑娘的手，替她按下了指印。", "The Prelate unrolls the pact. In the mirror, someone guides a little girl’s thumb down onto the paper."],
    ["断潮将军横刀拦路。「她一松手，我家那盏灯也得灭。」", "The general bars their path with his blade. “If she lets go, the light in my house goes out too.”"],
    ["衔日螭咬住钟绳。远在暮锈港，第四只碗从桌上漂了起来。", "The Sun Eater bites down on the bell rope. Far away in Rust Harbor, the fourth bowl floats off the table."],
    ["千骸座下压着全港人的尸骨。石鲸认出了自己，两只手还高高地举着。", "The throne rests on the bones of an entire town. Shi Jing finds his own, both hands still raised high."],
    ["溺钟天尊举起满是厚茧的手。石鲸在矛杆上轻轻敲了三短一长。", "The god raises its calloused hands. On the shaft of his harpoon, Shi Jing taps three short, one long."]
  ],
  after: [
    ["陆沉揭下戍卫身后的告示。墨迹还没干。「擅寻敲钟人者，斩。」", "Lu Chen tears down a notice behind the guard. The ink is fresh. “Seek the bell ringer and die.”"],
    ["石鲸脸色发白。「这是我教闺女的求救声……我有个闺女？」", "Shi Jing goes pale. “That’s the distress signal I taught my daughter… I have a daughter?”"],
    ["「我叫石禾，今年九岁。要是爹忘了，就让他看这里。」", "“My name is Shi He. I’m nine years old. If Papa forgets, show him this.”"],
    ["渡簿上写着，暮锈港，十六年前沉没。生还一人，石禾。", "The ferry ledger reads, “Rust Harbor. Lost at sea sixteen years ago. Sole survivor, Shi He.”"],
    ["明珠在旗上认出了自己的笔迹。「钟响，死者归岸。钟停，死者归海。」", "Mingzhu knows her own handwriting. “While the bell rings, the dead walk ashore. When it stops, the sea takes them.”"],
    ["月光下，石禾拖着比她还高的钟槌。「我来敲。让爹他们回家。」", "In the moonlight, Shi He drags a mallet taller than she is. “I’ll ring it. Let Papa and the others go home.”"],
    ["石鲸握住最新的那支。木头上磨出的指痕，已经跟他的手一样大了。", "Shi Jing picks up the newest mallet. The fingers that wore grooves into this wood are as big as his own."],
    ["「是我。」明珠读出最后一行。「岸上的人，会忘了敲钟人。」", "“That was me.” Mingzhu reads the last line aloud. “Those on shore will forget the bell ringer.”"],
    ["陆沉替他合上眼。黑日下，万家灯火都系在一条钟绳上。", "Lu Chen closes the general’s eyes. Under the black sun, a thousand household lamps hang from one bell rope."],
    ["绳子那头，传来一个成年女子的声音。「爹，鱼凉了吗？」", "At the far end of the rope, a grown woman catches her breath. “Papa, has the fish gone cold?”"],
    ["他终于记起来了。沉下去前的最后一刻，他把女儿托出了水面。", "At last he remembers. In the instant before he went under, he lifted his daughter clear of the waves."],
    ["金面碎了。石鲸接住二十五岁的女儿。「爹，我能歇会儿吗？」", "The gold mask shatters. Shi Jing catches his daughter, now twenty-five. “Papa, can I rest a while?”"]
  ],
  choice: ["石鲸握住钟槌。替她敲，女儿会忘了他。碎了钟，就只有她能上岸。", "Shi Jing takes the mallet. If he rings, she’ll forget him. If he breaks the bell, she’ll go ashore alone."],
  endings: [
    {
      label: ["替她敲钟", "Take her place"],
      title: ["第四只碗", "The Fourth Bowl"],
      text: ["水退了。明珠把鱼重新热过，陆沉添了双筷子。石禾想不起空位上该坐谁，还是把鱼肚上最嫩的一块夹进了那只碗。深海里，石鲸听见筷子碰着碗沿，三短，一长。", "The water recedes. Mingzhu reheats the fish. Lu Chen sets out fresh chopsticks. Shi He can’t recall who belongs in the empty chair. She saves the tenderest piece of fish belly for them anyway. Far below, Shi Jing hears chopsticks tap the rim. Three short, one long."]
    },
    {
      label: ["击碎溺钟", "Break the bell"],
      title: ["退潮以后", "After the Tide"],
      text: ["灯火一盏盏熄灭。石禾又一次被父亲托出了水面。这一回，她记得每一个人。往后十六年，她把全港人的名字刻满了海崖。最后一行刻得歪歪扭扭，「我爹叫石鲸。」", "One by one the lamps go out. Once more her father lifts Shi He above the waves. This time she remembers everyone. For sixteen years she carves their names into the cliffs. In a child’s uneven hand, the last line reads, “My papa’s name was Shi Jing.”"]
    }
  ]
};
