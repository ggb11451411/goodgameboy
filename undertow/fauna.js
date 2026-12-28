/* Undertow — original marine bestiary. Geometry in local units (1000 = nose to tail). */
(() => {
'use strict'
const {sin,cos,PI,max,min,abs}=Math,TAU=2*PI
function path(c,s,f,b,w=1){
 const p=typeof s==='string'?new Path2D(s):s
 if(f){c.fillStyle=f;c.fill(p)}
 if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(p)}
 return p
}
function line(c,s,col,w=1){return path(c,s,null,col,w)}
function dot(c,x,y,r,f,ry=r,a=0){
 c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,ry,a,0,TAU);c.fill()
}
function grad(c,x,y,X,Y,...stops){
 const g=c.createLinearGradient(x,y,X,Y)
 stops.forEach((s,i)=>Array.isArray(s)?g.addColorStop(...s):g.addColorStop(i/(stops.length-1),s))
 return g
}
function halo(c,x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');dot(c,x,y,r,g)
}
function seeded(i){return ()=>((i=(Math.imul(i,1664525)+1013904223)>>>0)/4294967296)}
function at(c,x,y,a=0,sx=1,sy=sx){c.save();c.translate(x,y);if(a)c.rotate(a);c.scale(sx,sy)}
function local(c,L){c.save();c.scale(L/1000,L/1000);c.lineCap=c.lineJoin='round'}
const cache=new Map()
let area=0
function picture(c,key,res,rect,paint){
 key+=':'+res
 let v=cache.get(key)
 const [x,y,w,h]=rect
 if(!v){
  const cv=typeof document!=='undefined'&&document.createElement?document.createElement('canvas'):null
  if(!cv||!cv.getContext){paint(c);return}
  cv.width=Math.ceil(w*res/1000);cv.height=Math.ceil(h*res/1000)
  const cc=cv.getContext('2d')
  if(!cc){paint(c);return}
  cc.scale(cv.width/w,cv.height/h);cc.translate(-x,-y);cc.lineJoin=cc.lineCap='round'
  paint(cc)
  while(area+cv.width*cv.height>6000000&&cache.size>0){
   const first=cache.keys().next().value,old=cache.get(first)
   area-=old.width*old.height;cache.delete(first)
  }
  area+=cv.width*cv.height;v=cv
 }else cache.delete(key)
 cache.set(key,v)
 c.drawImage(v,x,y,w,h)
}
const palette=[
 ['#041732','#073f85','#1184cf','#84cce3','#defbfc','#ffe387'],
 ['#11282e','#315258','#6d9394','#c4ceaf','#f3ecd0','#fff3b2'],
 ['#001029','#113e71','#097388','#90cddb','#e0f7fb','#69fdec'],
 ['#0a2934','#205769','#48919d','#bdd4cd','#fbf9df','#edbf64'],
 ['#1a2636','#37485a','#747e80','#cfb99b','#ffebce','#e3b36d'],
 ['#101722','#263b4f','#52738a','#9db5bd','#f4efea','#b6ebf2'],
 ['#233949','#42647b','#7798ad','#b3d3d8','#e5fbfb','#a8ffff'],
 ['#201b1c','#60452e','#a47343','#e2ad69','#ffe1ac','#ffb830'],
 ['#0d0714','#241831','#59425a','#ad6460','#de9779','#ff7427'],
 ['#0d0725','#271d63','#215692','#4eb7bf','#b1ffef','#48ffed']
]
const mass=[.87,.93,.96,.93,1.09,1.19,1.22,1.24,1.24,1.08]
const albino=['#523544','#996067','#cf9f9b','#f3d6cb','#fff7e8','#e74246']
const dark=['#030712','#0c1831','#26304a','#99754a','#ffeea1','#ffbe3c']
function fin(c,p,s,x,y,u,v,black,shine){
 const [a,b,d,e,f,h]=p
 const shape=path(c,s,grad(c,x,y,u,v,[0,b],[.45,d],[.83,a],[1,b]),a,2.4)
 c.save();c.clip(shape)
 const dx=u-x,dy=v-y
 for(let n=-12;n<13;n++){
  const tx=x+dy*n*.066,ty=y-dx*n*.066
  line(c,'M'+tx+' '+ty+' Q'+(tx+dx*.28)+' '+(ty+dy*.6)+' '+(u+dy*n*.017)+' '+(v-dx*n*.017),n%2?'#e3faff16':'#00091928',1.8)
 }
 if(black){
  const g=grad(c,x,y,u,v,[0,'#060c1400'],[.71,'#08111c00'],[.73,'#060f18d5'],[.96,'#040a0ef4'],[.98,'#c4f0d4'])
  c.fillStyle=g;c.fill(shape)
 }
 line(c,shape,shine||e+'7a',5);line(c,shape,a+'9f',1.6)
 c.restore()
}
function eye(c,x,y,r,col,glow=false,white=false){
 if(glow)halo(c,x,y,r*3.4,col+'a3')
 dot(c,x-1,y+1,r*1.48,'#00071587',r*1.3)
 dot(c,x,y,r*1.29,'#eaf7f982',r*1.16)
 dot(c,x,y-1,r*1.17,'#07111f')
 dot(c,x+1,y,r*.84,col)
 dot(c,x+1.5,y,r*(white?.8:.59),'#030a12',r*.78)
 dot(c,x+r*.22,y-r*.44,r*.22,'#fff')
 dot(c,x-r*.34,y+r*.39,r*.1,'#9cf1ff')
}
function tailFin(c,p,i){
 const round=i===6,swift=i===2||i===5,abyss=i===9,spiny=i===8||i===7
 const end=-161+(swift?32:0)
 const s='M24 -17 C-42 -22 -60 '+(round?-103:-114)+' '+end+' '+(round?-130:-173)+
 ' Q'+(end-9)+' '+(round?-129:-177)+' '+(end-4)+' '+(round?-116:-162)+
 ' Q'+(end+23)+' -116 '+(end+36)+' -98 L'+(end+51)+' -96 L'+(end+45)+' -87 Q-86 -45 -70 -6 Q-73 35 '+(swift?-136:-119)+' '+(swift?135:103)+
 ' C-119 '+(swift?142:112)+' -45 56 -27 28 Q-15 18 24 15 Z'
 fin(c,p,s,10,0,end,-158,i===1)
 const [a,b,d,e,f,h]=p
 const edge='M20 -12 C-39 -24 -57 '+(round?-104:-113)+' '+end+' '+(round?-130:-171)
 line(c,edge,abyss||spiny?h:e+'a9',abyss?4:2)
 path(c,'M22 -7 Q-68 -11 -119 -89 L-80 -8 Q-76 18 -110 91 Q-40 9 22 6Z',grad(c,0,-29,0,35,a+'00',b,e+'6a',a+'00'))
 line(c,'M18 12 Q-42 16 -107 93',abyss?h:e+'b7',3)
 if(abyss||spiny){
  for(let j=0;j<5;j++){
   const x=-92-j*11,y=-38-j*22
   path(c,'M'+x+' '+y+'q-18 -6 -34 -29 l24 36Z',j%2?d:h+'b9')
  }
 }
 if(i===1)path(c,'M-114 100 Q-105 85 -98 61 L-82 74 Z',a)
 path(c,'M-76 -11 Q-39 -16 7 -20 L75 -16 L81 13 L-7 17 L-78 4 Z',grad(c,-68,0,42,0,a+'00',a+'8c',b))
}
function tail(c,p,i,t,boost,key,res){
 const wave=sin(t),sway=cos(t),h=p[5]
 at(c,-326,0,(.13+.125*boost)*wave+.024*sin(t*2),.98+.055*sway-.11*abs(wave),i===0?.91:1)
 picture(c,'tail'+key,res,[-183,-190,280,365],cc=>tailFin(cc,p,i))
 if(i===9){
  for(let j=0;j<2;j++)line(c,'M-90 67 Q-122 104 -132 '+(145+j*16+10*wave),h+'b6',3-j)
 }
 c.restore()
}
function dorsal(c,p,i){
 const [a,b,d,e,f,h]=p
 const x=[-74,-44,-52,-17,-45,-36,-84,-58,-42,-50][i]
 const y=[-223,-222,-221,-265,-199,-221,-177,-227,-221,-255][i]
 const s='M105 -74 C44 -100 30 '+(y+9)+' '+x+' '+y+' Q'+(x-9)+' '+(y-2)+' '+(x-6)+' '+(y+9)+' Q-29 -110 -103 -66 L-118 -57 L-42 -50 Z'
 fin(c,p,s,8,-75,x,y,i===1)
 line(c,'M69 -99 Q37 '+(y+18)+' '+x+' '+y,i===9||i===8?h:e+'8b',3)
 if(i===5||i===4)path(c,'M-10 -154l-12 13 11 -3 -8 13 15 -10 Z',a)
 if(i>=7){
  for(let n=0;n<8;n++){
   const x=-62-29*n,y=-76+7*n,reach=60-5*n
   path(c,'M'+x+' '+y+' q-29 -'+(reach*.73)+' -'+(reach*.9)+' -'+reach+' l9 '+(reach+14)+'Z',grad(c,x,y,x-reach*.8,y-reach,a,b,i===7?e:h),a,1.4)
  }
 }
 fin(c,p,'M-181 -32 Q-200 -68 -240 -72 L-233 -38 L-252 -21 Z',-204,-37,-238,-73,i===1)
 fin(c,p,'M-101 36 Q-139 80 -187 87 Q-174 68 -181 31Z',-150,31,-182,89,i===1)
 fin(c,p,'M-218 15 Q-234 49 -269 57 Q-258 39 -260 14Z',-241,17,-267,58,i===1)
}
function hammerHead(c,p){
 const [a,b,d,e,f,h]=p
 path(c,'M314 -80 Q377 -150 485 -126 C515 -121 493 -42 452 -14 L334 36 Q300 16 314 -80',grad(c,413,-136,417,-11,e,d,b,a))
 line(c,'M354 -74 Q391 -123 482 -125',e+'78',4)
}
function headWing(c,p){
 const [a,b,d,e,f,h]=p
 path(c,'M284 -51 C357 -58 434 -70 488 -38 C494 -6 458 85 417 113 Q389 130 331 98 C312 78 340 14 284 7 Q295 -36 246 -46 Q250 -55 284 -51',grad(c,331,-52,409,116,b,d,e,d,b),a+'8c',2)
 path(c,'M485 -31 Q450 103 398 114 Q352 116 331 98 Q365 109 393 89 Q442 64 485 -31',grad(c,452,68,447,104,e,f,d))
 line(c,'M325 -45 C400 -60 450 -53 485 -36 Q454 70 411 104',f+'95',4)
 path(c,'M337 63 Q377 72 398 91 Q419 101 433 78 Q420 53 375 51Z',b+'a8')
 eye(c,407,86,11,h)
 line(c,'M427 63 q18 -16 28 -43',a+'9d',3)
}
function torso(c,p,i,skin,hi,cached){
 const [a,b,d,e,f,h]=p,bright=i>=8,r=seeded(844+19*i)
 const snout=[
 'C403 -76 475 -53 496 -23 Q500 -16 490 -11 Q478 -4 422 1',
 'Q426 -78 487 -32 Q502 -17 475 -10 L422 1',
 'Q411 -72 498 -15 L456 -10 L422 1',
 'Q420 -70 487 -31 L422 1',
 'Q472 -74 488 -37 Q503 -1 422 1',
 'C385 -85 452 -53 490 -23 Q503 -13 484 -7 L422 1',
 'Q474 -79 486 -48 Q503 -11 421 1',
 'Q427 -75 486 -29 L498 -14 L422 1',
 'Q386 -101 488 -35 L499 -13 L420 1',
 'Q428 -78 493 -36 Q509 -27 487 -14 L420 1'
 ][i]
 dorsal(c,p,i)
 if(i===3)hammerHead(c,p)
 const body='M-348 -16 C-264 -25 -160 -63 -30 -84 Q161 -120 316 -84 '+snout+
 ' C382 -2 333 18 302 34 L304 52 Q285 86 210 92 C133 109 -12 84 -93 61 Q-230 22 -348 16 Z'
 const shape=path(c,body,grad(c,51,-104,45,114,[0,a],[.13,b],[.37,d],[.54,e],[.65,f],[.82,e],[1,b]),a,2)
 c.save();c.clip(shape)
 // The caudal stock rolls into the flanks and the off-white countershading.
 path(c,'M-348 2 C-254 -2 -70 37 23 33 C114 23 174 53 243 38 Q294 22 357 2 L489 -18 L505 95 L0 142 L-344 40Z',grad(c,231,7,232,109,e,f,f,e,d))
 path(c,'M-366 -4 C-160 -17 81 -58 241 -43 Q365 -45 488 -12 Q418 -6 372 6 L348 17 L340 15 Q325 21 303 32 Q281 37 257 33 Q243 40 225 26 L214 31 L198 25 L166 31 L118 21 Q63 26 48 20 C-104 14 -197 21 -366 5Z',grad(c,120,-56,120,36,b,d,d+'dc',d+'36'))
 path(c,'M-347 -7 C-246 -31 -32 -48 211 -73 Q328 -74 489 -23 Q427 -46 227 -48 Q29 -38 -316 1Z',grad(c,25,-73,36,2,a+'80',b+'30',e+'4a'))
 c.fillStyle=grad(c,-347,0,-93,0,a+'e8',b+'70',d+'00');c.fillRect(-378,-100,323,218)
 c.fillStyle=grad(c,255,-80,452,-11,b+'00',b+'18',a+'5c');c.fillRect(240,-94,243,90)
 halo(c,157,10,82,a+'9e')
 halo(c,68,-57,106,e+'37')
 halo(c,269,71,56,f+'79')
 if(i===4||i===7||i===8){
  for(let j=0;j<22;j++){
   const x=-315+j*30+r()*7,y=-87+Math.max(0,42-x)*.23,dip=27+r()*46,curl=28*r()
   const q='M'+x+' '+y+' q'+curl+' '+dip*.75+' 7 '+dip+' q18 -13 7 -'+dip+'Z'
   path(c,q,i===8?a+'cc':a+'85')
   line(c,'M'+x+' '+y+' q'+curl+' '+dip*.75+' 7 '+dip,i===8?h+'cc':e+'38',i===8?3:2)
  }
 }
 if(i===1)path(c,'M-315 -4 L-188 -31 Q-81 -43 78 -31 Q35 -18 -315 9Z',grad(c,-265,-11,-18,-39,a+'1d',a+'98',b+'09'))
 if(i===2||i===0||skin===2){
  path(c,'M-303 -6 C-137 -21 35 -36 161 -26 Q22 -18 -303 1Z',grad(c,6,-35,8,-7,h+'06',e+'75',f+'00'))
 }
 if(i===6){
  for(let j=0;j<330;j++)dot(c,r()*800-320,r()*126-98,r()*4+1,j%2?e+'42':a+'43',r()*5,2.7)
 }
 if(i===9||i===8||i===7){
  for(let j=0;j<12;j++){
   const x=-287+65*j,y=-75+max(0,80-x)*.19,w=42+r()*34
   const s='M'+x+' '+y+' l23 -17 l'+w+' 2 l-19 43 l-27 9 -31 -12 Z'
   path(c,s,grad(c,x+11,y-12,x+16,y+38,b,d,a),a+'b0',2.2)
   line(c,'M'+x+' '+y+'l15 21 l31 12 l24 -6',i===7?e+'b1':h+'be',2.2)
   if(i!==7){
    halo(c,x+16,y+16,27,h+'79')
    line(c,'M'+(x+8)+' '+(y+8)+'l37 4 -18 4 -11 -2Z',h,2)
   }
  }
 }
 // Fine speckle, lateral pores and irregular reflected sunlight.
 const count=hi?2350:410
 for(let j=0;j<count;j++){
  const x=r()*860-352,y=r()*204-103
  const sz=.45+r()*(hi?1.5:2)
  dot(c,x,y,sz,j%3?f+'2c':a+'42',sz*.55,-.1)
 }
 for(let j=0;j<78;j++){
  const x=-312+j*8,y=-5-9*sin(j*PI/78)+.9*sin(j*1.2)
  dot(c,x,y,.8,a+'aa');dot(c,x+.45,y+1.4,.8,f+'89')
 }
 for(let j=0;j<6;j++){
  const v=-80+r()*23,x=-108+j*115
  path(c,'M'+x+' '+v+'q21 2 45 -8 t68 -2 q-19 -2 -31 2l-21 7 q-32 7 -61 1Z',f+'20')
 }
 if(bright||skin===2){
  for(let j=0;j<34;j++){
   const x=-302+19*j,y=4+14*sin(j*.25+1)*j/34
   halo(c,x,y,7,h+'82');dot(c,x,y,1.2+1.6*r(),h)
  }
 }
 line(c,'M-340 -14 C-224 -31 -92 -76 42 -88 Q227 -114 341 -75 Q420 -63 480 -29',e+'6c',4.5)
 line(c,'M-251 -34 C-56 -89 102 -112 240 -94',f+'76',2.4)
 line(c,'M-304 10 Q-190 22 -47 66',f+'87',2)
 // Five gill slits with raised front lips.
 for(let j=0;j<5;j++){
  at(c,151+16*j,-33+1.1*j,-.05,1,(58-j*2.7)/59)
  path(c,'M-4 -6 Q16 19 1 60 Q9 26 -4 -6',a)
  line(c,'M-4 -4 Q11 21 0 59',bright?h:'#351422',2.1)
  line(c,'M-8 -5 Q5 14 -4 55',f+'a1',2)
  line(c,'M9 10 Q15 33 7 44',a+'6d',2.8);c.restore()
 }
 if(i===5||i===7||i===6||i===8){
  for(let j=0;j<3;j++){
   const x=237+j*14
   line(c,'M'+x+' -68l-4 16 2 -4 -10 39',a+'a6',3.3)
   line(c,'M'+(x+2)+' -68l-4 16 2 -4 -10 39',f+'c9',2)
  }
  line(c,'M38 -46l-24 21 7 -3 -41 49',f+'9d',2.5)
 }
 c.restore()
 if(i!==3){
  at(c,i===0?367:i===6?334:348,i===0?-35:-37)
  path(c,'M-47 -9 Q-26 -26 5 -14 L32 2 Q5 -7 -14 9 L-38 12 Q-15 2 -47 -9',grad(c,-12,-22,-22,16,e+'00',a+'a3',b+'3d'))
  eye(c,0,0,i===6?6:i===5?9.2:8.8,h,bright,i===5)
  path(c,'M-47 -23 Q-13 -16 12 -6 L33 1 L8 -4 Q-31 -13 -59 -11Z',grad(c,-33,-23,-34,-5,f+'00',e+'a7',a))
  line(c,'M-18 9 Q-2 16 20 6',f+'90',1.9)
  c.restore()
  path(c,'M446 -18 q9 -6 15 -3 l-12 6Z',a)
  line(c,'M447 -14 l14 -6',f+'98',1.7)
  for(let j=0;j<20;j++)dot(c,388+r()*57,-11-r()*12,.8,a+'99')
 }
 if(i>=7){
  for(let j=0;j<4;j++)path(c,'M'+(288+j*40)+' '+(-71+j*5)+'l-23 -30 54 30Z',grad(c,0,-94,0,-52,a,d,b))
 }
 line(c,'M-341 -2 q41 -4 77 -1 l-17 4 -65 2Z',e+'76',1.9)
 if(cached){
  c.save()
  c.globalCompositeOperation='destination-out'
  c.fillStyle=grad(c,-354,0,-294,0,'#000000ff','#00000000')
  c.fillRect(-356,-42,65,84);c.restore()
 }
}
function teeth(c,x,y,n,step,sg,amp,width,metal){
 for(let j=0;j<n;j++){
  let u=x+step*j,v=y-j*(sg>0?2.06:1.65)-4*sin(PI*j/n)
  const s=amp*(.5+.48*sin(PI*j/n)+.15*(j%2))
  path(c,'M'+u+' '+v+' l'+width+' -2 l-'+width*.63+' '+(sg*s+2)+'Z',metal||'#fffde8','#3a171faa',.68)
  path(c,'M'+u+' '+v+' l'+width+' -2 l-'+width*.48+' '+(sg*s*.44+1)+'Z','#c5ae98a6')
 }
}
function jaws(c,p,i,open,key,res){
 const [a,b,d,e,f,h]=p,savage=i>=5
 const angle=.016+open*(savage?.62:.49)
 const x=298+130*cos(angle)+23*sin(angle),y=40+130*sin(angle)-23*cos(angle)
 // A hinge shared by the jaw, teeth and gum.
 path(c,'M277 42 Q320 4 420 1 L'+x+' '+y+' Q334 '+(y+47)+' 278 57Z',grad(c,319,12,361,y+9,'#190f1b','#080915','#601f32'),a,2)
 if(open>.1)path(c,'M296 29q25 13 38 5 l-9 '+(open*38)+'Q296 57 296 29','#aa4b55')
 at(c,298,40,angle)
 c.translate(-298,-40)
 picture(c,'mandible'+key,res,[225,-15,234,118],c=>{
 path(c,'M251 72 Q279 47 299 43 Q346 25 423 16 Q441 19 423 34 Q389 75 317 80 Q266 85 237 83 Z',grad(c,315,34,328,85,f,f,e,d))
 path(c,'M281 55 Q326 30 420 16 L426 22 Q322 39 296 57Z','#96363f')
 teeth(c,305,44,13,9,-1,savage?14:10,9,i===8?'#ffbc65':null)
 line(c,'M278 57 Q350 31 425 20',f,4)
 line(c,'M307 43 Q349 40 389 27',e+'ad',3)
 line(c,'M273 77 Q364 78 409 46',b+'6a',3)
 })
 c.restore()
 picture(c,'upper'+key,res,[259,-18,193,88],c=>{
 path(c,'M286 36 Q339 1 425 -4 L425 0 Q356 9 297 40Z','#9e4351')
 teeth(c,298,30,14,9.1,1,savage?20:14,9.6,i===8?'#ffcf86':null)
 line(c,'M281 43 Q340 3 429 -4',a+'a4',5.5)
 line(c,'M281 41 Q337 2 429 -6',e,2.7)
 line(c,'M277 43 Q273 20 290 10',a+'a7',3.2)
 })
}
function pectoral(c,p,i){
 const [a,b,d,e,f,h]=p
 const x=i===0?-91:i===5?-30:i===6?-15:7,y=i===6?143:i===0?215:182
 const s='M14 -3 C-16 49 '+(x-80)+' '+(y-47)+' '+(x-143)+' '+(y-27)+
 ' Q'+(x-151)+' '+(y-23)+' '+(x-150)+' '+(y-31)+
 ' C'+(x-120)+' '+(y-96)+' -80 14 -69 -3 Q-20 -24 14 -3'
 fin(c,p,s,-16,3,x-146,y-27,i===1,(i===8||i===9)?h:e+'ac')
 path(c,'M13 -2 C-17 39 '+(x-81)+' '+(y-44)+' '+(x-147)+' '+(y-28)+' Q-126 104 -72 -3 Q-12 -20 13 -2',grad(c,-99,-24,-61,32,a+'24',a+'80',d+'00'))
 line(c,'M13 1 C-23 51 '+(x-81)+' '+(y-44)+' '+(x-147)+' '+(y-28),i>=8?h:f+'a6',3)
 path(c,'M-85 14 Q-58 -35 1 -20 L22 2 Q-34 -11 -85 14Z',grad(c,-40,-26,-40,12,d+'00',d,b))
}
function shark(c,L,t,i=0,bite=0,boost=0,skin=0){
 i=palette[i]?i:0
 const p=skin===1?albino:skin===2?dark:palette[i]
 const [a,b,d,e,f,h]=p
 let phase=t*(4.1+.75*(1-i/9))+i+.31*boost*sin(t*7.8),sw=sin(phase),k=mass[i]
 const res=L>310?1390:L>138?550:306
 local(c,L)
 c.scale(1,k)
 // Opposite pectoral recedes behind the belly.
 at(c,177,53,-.09+.078*sw)
 path(c,'M-48 -23Q-45 44 -71 98 Q-75 119 -57 111 C4 76 35 40 28 -8',grad(c,4,0,-69,124,b,d,a),a,2)
 c.restore()
 tail(c,p,i,phase,boost,i+'-'+skin,res)
 picture(c,'s'+i+'-'+skin,res,[-359,-271,876,406],cc=>torso(cc,p,i,skin,L>310,cc!==c))
 jaws(c,p,i,min(1,max(0,bite)+.04+.023*sin(t*2.5)),i+'-'+skin,max(780,res))
 if(i===3)headWing(c,p)
 at(c,139,23,.025+.045*sin(t*2.3+i)+.05*sw-.18*boost)
 picture(c,'pectoral'+i+'-'+skin,res,[-269,-45,315,292],cc=>pectoral(cc,p,i))
 c.restore()
 if(i>=8){
  const x=348,y=-37
  halo(c,x,y,30,h+'85')
  dot(c,x,y,5,h,2.9,-.18)
  for(let j=0;j<5;j++)halo(c,157+j*16,-7,16,h+Math.round((.21+.15*sin(t*3+j))*255).toString(16).padStart(2,'0'))
 }
 c.restore()
}

// Schooling fish share joint positions. Markings and profiles vary by species.
const scales=[
 ['#144887','#2cbcd1','#deffff','#9de8ff',.69],
 ['#dc5121','#ff9b0e','#fff19d','#fffbc7',1.94],
 ['#06234f','#2077ab','#a3e4ea','#fbc747',1.13],
 ['#934928','#ed992e','#fff9b5','#ffc667',1.87],
 ['#741b21','#ff5328','#fff4cf','#fff7db',1.29],
 null,null,null,null,
 ['#0d3446','#549797','#d9ffff','#ebfcca',.6],
 null,
 ['#17264f','#5c79b6','#e0faff','#89b4fb',.86],
 ['#170f26','#66345c','#c15673','#6dffea',1.62],
 null,null,
 ['#262454','#4570b9','#9cd6ff','#6deeff',1.08]
]
function reef(c,i){
 const [a,b,d,f,k]=scales[i]
 const r=seeded(44+i)
 const lion=i===4,butter=i===1,deep=i===12,puff=i===3
 const y=k*134
 c.save();c.scale(1,k)
 if(lion){
  for(let j=0;j<11;j++){
   at(c,-306+j*55,-42-42*sin(j*.32),-.61+j*.074)
   let u=215+68*sin(j*.32)
   path(c,'M-31 15 Q-21 -77 0 -'+u+' Q11 -118 32 11Z',grad(c,0,0,0,-u,b,d,a,d))
   line(c,'M0 0V-'+u,b,6);c.restore()
  }
 }
 if(i===2||i===11){
  for(let j=0;j<6;j++)for(let k of [-1,1]){
   at(c,-313+j*32,k*(25+j*7),0,1,-k)
   path(c,'M-29 2l11 -31 21 30',f);c.restore()
  }
 }
 if(!puff){
  const finshape=butter?'M-350 0 C-443 -178 -87 -167 92 -145 L225 -66Z':i===11?'M-166 -76 Q-127 -267 119 -382 Q65 -207 206 -66Z':deep?'M-339 -27 L-295 -104 L-254 -87 L-200 -126 L-170 -99 L-114 -171 L-66 -131 L-44 -178 L23 -89Z':'M-126 -73 Q-94 -110 -190 -199 Q-25 -177 85 -70 Z'
  path(c,finshape,grad(c,0,-195,0,-29,i===2?f:d,b,a),a,5)
  path(c,butter?'M-323 -4 Q-437 117 -286 147 Q-14 157 99 108 L-155 31Z':'M-277 21 Q-255 76 -291 142 Q-196 124 -111 53Z',grad(c,0,45,0,139,a,b,f),a,5)
 }else{
  for(let j=0;j<26;j++){
   if(j===12||j===13)continue
   at(c,83+366*cos(j*TAU/26),139*sin(j*TAU/26),j*TAU/26,1.48,1)
   path(c,'M-16 -9L49 0L-16 9Z',d,a,2);c.restore()
  }
 }
 const shape=puff?'M-338 -34 Q-271 -146 95 -153 Q403 -149 470 -21 L496 -8 L472 3 C420 199 -205 195 -326 24Z':
 deep?'M-347 -26 C-211 -88 132 -203 406 -91 L445 -54 Q336 68 165 67 L-336 27Z':
 butter?'M-343 -24 C-102 -185 192 -213 444 -17 L497 1 L437 13 C232 152 -64 171 -343 29Z':
 i===9?'M-347 -26 C-134 -133 135 -95 375 -67 L468 -5 L492 -18 L481 27 Q390 69 296 67 C171 130 -99 91 -346 24 Z':
 'M-346 -24 C-129 -71 66 -194 332 -90 Q422 -66 498 -4 C384 95 116 154 -76 90 Q-216 45 -346 24Z'
 const clip=path(c,shape,grad(c,0,-144,0,149,a,b,d,d,b),a,4)
 c.save();c.clip(clip)
 if(i===0||i===2||i===11||i===9){
  path(c,'M-363 -12 C-35 -80 312 -74 484 -9 L455 32 Q191 -4 -338 11Z',grad(c,43,-76,43,20,b,f+'78',d,b))
  for(let j=0;j<17;j++){
   let x=j*34-270
   if(i===9)path(c,'M'+x+' -117q27 30 -1 121 l34 -50 -20 -75Z',a+'d1')
   else if(i===0||i===2)dot(c,x,17+8*sin(j*.19),9,a+'a6',6)
  }
  line(c,'M-319 0Q151 -44 417 -17',i===2?f:d,6)
 }
 for(let j=0;j<180;j++){
  const x=r()*798-328,v=r()*242-131
  dot(c,x,v,2+r()*6,j%2?d+'5e':a+'40',3)
 }
 if(i===15||puff)for(let j=0;j<93;j++){
  let y=r()*187-147,x=r()*665-303
  dot(c,x,y,4+r()*9,i===15?f:a+'ad',6+r()*3)
 }
 if(butter||lion){
  for(let j=0;j<(lion?9:4);j++){
   const x=(lion?-247:-260)+j*(lion?74:194)
   at(c,x,1)
   path(c,'M-36 -201 Q-121 -13 0 148 L62 153 Q-58 -7 52 -201Z',lion?d:'#141f37',lion?a:d,6)
   c.restore()
  }
  if(butter){dot(c,-194,-59,65,d,42);dot(c,-194,-59,50,'#141f37',34)}
 }
 line(c,'M262 -69 Q192 -2 256 68',a+'a7',7)
 line(c,'M250 -67 Q176 -3 246 64',d+'7e',5)
 line(c,'M498 0 Q448 22 397 12',a,6)
 c.restore()
 if(deep){
  path(c,'M435 -67 Q351 28 275 35 L483 7Q440 122 201 123L-55 84Z','#190b25')
  path(c,'M108 88Q362 100 500 -14 Q498 112 201 131 L-82 77Z',grad(c,0,59,0,154,b,d,b),a,4)
  for(let j=0;j<9;j++){
   let x=287+j*19,y=34-j*j*1.3
   path(c,'M'+x+' '+y+'l18 -9 -11 41Z','#f6ffff')
   path(c,'M'+x+' '+(79-j*j*.61)+'l12 -4 -7 -28Z','#dceffd')
  }
  line(c,'M148 -135 C157 -248 401 -298 453 -171','#c5799f',10)
 }else{
  path(c,'M225 11 Q107 -6 -12 82 Q154 74 225 11Z',grad(c,82,0,173,81,a,b,f),a+'a9',4)
  line(c,'M214 13 L27 72',d+'8c',4)
 }
 c.restore()
 if(deep){halo(c,457,-166*k,134,'#3affe6bd');dot(c,457,-166*k,26,'#80fff4');dot(c,464,-169*k,16,'#ecfff1')}
 eye(c,deep?327:350,deep?-62*k:-.215*y,deep?48:puff?48:butter?33:30,f,deep)
 if(i===9)for(let j=0;j<4;j++)path(c,'M'+(409+j*20)+' 6l8 17 6 -15Z',d)
}
function fan(c,i){
 const [a,b,d,f,k]=scales[i]
 const round=i===3||i===1||i===4||i===12||i===15
 const w=round?149:175,h=round?124:145
 let form=round?'M20 -28 Q-26 -54 -115 -119 Q-193 0 -115 119 Q-38 65 20 29Z':
 'M23 -29 Q-76 -62 -162 -142 Q-128 -61 -83 0 Q-133 88 -162 142 Q-61 53 23 25Z'
 let shape=path(c,form,grad(c,3,0,-w,0,a,b,i===2?a:f),a+'d2',5)
 c.save();c.clip(shape)
 for(let j=-h;j<=h;j+=19)line(c,'M13 0L-'+w+' '+j,j%2?d+'70':a+'67',4)
 if(i===1||i===4)line(c,'M-84 -117Q-151 0 -84 117',i===1?'#181831':a,26)
 c.restore()
}
function fins(c,t,i){
 if(i===4){
  at(c,182,38,.13*sin(t*5))
  let p=path(c,'M12 -23 Q-145 -68 -335 -19 Q-447 117 -305 232 Q-180 227 12 -23',grad(c,2,-28,-240,197,'#9a202d','#ffefd6','#e83d21','#ffe7cb','#b6271a'),'#912b26',7)
  c.clip(p)
  for(let j=0;j<12;j++)line(c,'M0 0L-490 '+(j*45-62),'#ffdca6',5)
  c.restore()
 }else if(i===3){
  at(c,176,35,-.36+.24*sin(t*13))
  path(c,'M11 0 Q-111 -51 -152 -42 Q-182 0 -130 72 Q-65 73 11 0',grad(c,-145,21,0,0,'#fff7b2','#ff9127','#a9350c'),'#f7bd3c',6);c.restore()
 }
}

function shell(c){
 const g=grad(c,0,-164,0,109,'#b4d85a','#5c8737','#205445','#edf782')
 path(c,'M-293 41 C-246 -211 170 -238 289 -19 L304 53 C137 142 -133 134 -293 41Z',g,'#224538',7)
 const clip=path(c,'M-305 44 C-223 -254 153 -222 292 34 Q33 122 -305 44Z',grad(c,0,-162,0,85,'#bee066','#788e37','#163520'),'#e2ed76',7)
 c.save();c.clip(clip)
 for(let n=-1;n<=1;n++)for(let j=-2;j<=2;j++){
  at(c,142*j+64*(n%2),106*n-44,-.06)
  path(c,'M-60 -28 L-9 -60 L56 -37 L66 27 L2 62 L-63 30Z',grad(c,0,-58,0,58,'#4d5c23','#878d2d','#283f27'),'#ccd658',6)
  line(c,'M-44 -11L-7 -43L41 -29','#d7dd624a',9)
  dot(c,4,-12,25,'#f7de5a24',14)
  c.restore()
 }
 c.restore()
 path(c,'M-311 46 Q-19 95 310 24 L304 57 Q-27 144 -311 46Z',grad(c,0,37,0,103,'#778634','#fbf194','#978f35'))
 path(c,'M193 14 C270 33 319 -82 416 -71 Q498 -63 498 5 L478 1 Q466 49 376 48 L238 82Z',grad(c,377,-70,396,67,'#d8f369','#70bd49','#3a874f','#ffee97'),'#2b4e33',6)
 for(let j=0;j<11;j++)dot(c,302+j*9,6+21*sin(j),7+j%4,'#204c38',6)
 eye(c,432,-30,20,'#eff694')
 line(c,'M492 4 Q451 22 425 10','#14352c',6)
}
function flipper(c,i){
 picture(c,'flipper'+i,266,[-221,-28,297,259],c=>{
 const seal=i===10
 const form=seal?'M25 -1 Q-91 49 -200 113 Q-100 127 14 34Z':'M50 -16 Q-75 4 -193 208 Q-148 205 -17 118 Q60 71 50 -16'
 path(c,form,seal?grad(c,0,-24,-163,130,'#677a87','#273b4e','#8397a7'):grad(c,-54,0,-96,173,'#245832','#6db64e','#38837c','#dfeb88'),seal?'#273244':'#255949',4)
 if(!seal)for(let j=1;j<=15;j++)dot(c,33-11*j+14*sin(j*2),-6+13*j,10,'#123730',8)
 })
}
function seal(c){
 path(c,'M-357 -33 C-136 -113 -52 -134 182 -91 Q263 -96 325 -136 Q403 -172 446 -103 Q513 -76 479 -48 C430 -14 368 1 321 44 C140 211 -157 97 -345 25Z',
 grad(c,0,-137,0,126,'#d3e0e7','#70808f','#4a5864','#acbac5','#f4f5e9','#7e98ac'),'#2f4352',4)
 let r=seeded(77)
 for(let i=0;i<190;i++){
  let u=r(),x=u*544-277,y=(r()*1.3-.81)*(66+55*u)
  dot(c,x,y,3+7*r(),i%2?'#273e51a5':'#cee6f54d',3+4*r())
 }
 dot(c,437,-53,51,'#d2dce3',25,-.36)
 dot(c,482,-77,19,'#0c1b27',11,.16)
 eye(c,394,-97,15,'#be8258')
 for(let j=0;j<5;j++)line(c,'M439 -57 q-33 '+j+' -72 '+(j*10-14),'#f8ffffbc',2.7)
}
function ray(c,t){
 const sw=sin(t*4.3)
 line(c,'M114 28 C-161 19 -273 '+(-55+82*sw)+' -504 '+(51+75*sw),'#111937',12)
 line(c,'M-58 22 Q-192 '+(7+36*sw)+' -242 '+(-2+47*sw),'#92e8ed',4)
 at(c,139,0,-.1,1,.68+.31*sw)
 path(c,'M-168 24 C-148 -104 -141 -258 -363 -459 C-158 -435 124 -215 237 -11Z',grad(c,0,-386,0,-41,'#40668e','#2f4e84','#142541'),'#9ebfe3',4)
 c.restore()
 path(c,'M-117 22 Q18 -94 335 -92 Q422 -78 480 -108 Q490 -65 409 -27 L434 14 Q475 47 499 36 Q461 99 372 62 Q69 118 -117 22Z',grad(c,0,-96,0,117,'#86c7d7','#2a497b','#21365f','#e4f7e5'),'#0a2038',5)
 path(c,'M52 3 Q172 -102 388 -69 Q211 -44 189 4Z','#ace2f3a5')
 at(c,108,19,.08,1,.71+.28*sw)
 let clip=path(c,'M-174 -3 C-161 121 -211 338 -387 421 Q-139 468 241 22 Q30 -52 -174 -3Z',grad(c,-93,392,-15,-9,'#cde9e2','#366587','#102043','#274473'),'#132443',4)
 c.clip(clip)
 for(let j=0;j<38;j++)dot(c,123-j*8+101*sin(j*4),j*8,6+j%6,'#def4f9aa',5)
 c.restore()
 eye(c,361,-40,15,'#a6f6ec')
}
function bell(c){
 halo(c,194,0,389,'#ce7affe5')
 const p=path(c,'M47 -314 C624 -352 609 312 33 310 Q-109 178 41 0 Q-113 -172 47 -314Z',grad(c,12,0,465,0,'#ec8dffaa','#7c40c9be','#ec9ff3c9','#fef3ffe5'),'#ffd0fe',10)
 c.save();c.clip(p)
 for(let i=-3;i<=3;i++){
  const y=i*93
  line(c,'M460 0Q321 '+(1.2*y)+' 20 '+y,'#f6b7ff85',10)
 }
 for(let i=0;i<18;i++)dot(c,278+114*cos(i*.64),206*sin(i*.71),6+i%6,'#fff7feab')
 c.restore()
 for(let j=0;j<10;j++)dot(c,33+23*sin(j*2.7),-270+60*j,36,'#d778ffcc',44)
 line(c,'M239 -263 Q397 -236 442 -92','#fff5ffbe',16)
}
function mantle(c){
 path(c,'M93 -41 Q20 -168 145 -178 Q360 -159 488 -12 Q435 132 174 179 Q37 209 102 48Z',grad(c,0,-150,0,174,'#f4a26f','#cd1726','#771d31','#feaa72'),'#862a26',6)
 path(c,'M-179 -91 Q-62 -135 -27 -94 Q234 -143 497 -10 Q264 148 -39 88 Q-119 125 -192 77 Q-88 -10 -179 -91Z',grad(c,0,-128,0,102,'#84212c','#ff8260','#e43626','#9b1424','#fdc888'),'#811225',5)
 path(c,'M-46 -116 Q-126 -51 -47 89 Q-84 -25 -46 -116','#ffc597')
 for(let j=0;j<35;j++)dot(c,-6+11*j,-22+44*cos(j*2.73),6,'#ffc781')
 eye(c,-102,-7,39,'#ffd490')
}
function tendrils(c,t,squid){
 const count=squid?8:12
 for(let j=0;j<count;j++){
  const f=j/(count-1),y=(f-.5)*(squid?153:486),u=squid?-140:41,x=-352-140*abs(sin(j*1.9)),w=.1+j+t*(squid?5.2:2.3)
  const d='M'+u+' '+y+' C'+(u-212)+' '+(y*1.36+sin(w)*122)+' '+(x+123)+' '+(y*.86-91*sin(w))+' '+x+' '+(y+68*sin(w-.6))
  line(c,d,squid?'#d12429':j%3?'#fcbcffbc':'#ac68eda4',squid?20:j%3?8:29)
  if(squid||j%3===0)line(c,d,squid?'#ffaf85':'#fbedffc1',6)
 }
}
function wyrm(c,t){
 // Each scale is anchored to both neighbouring ribs, including the taper of the tail.
 const n=35,v=[]
 for(let j=0;j<=n;j++){
  const u=j/n,x=266-754*u,y=sin(8.5*u-t*3.2)*u*154
  const a=-(8.5*u*cos(8.5*u-t*3.2)+sin(8.5*u-t*3.2))*154/754
  const w=87*(1-u**1.7)+2,h=w/Math.sqrt(1+a*a)
  v.push({x,y,w,h,a,pt:(q,z=0)=>[x-a*q*h-z,y+q*h-a*z]})
 }
 const tip=v[n],g=grad(c,-30,-144,-33,87,'#64e8ff','#abfffa','#4671d6','#0f2751')
 at(c,tip.x,tip.y,Math.atan(tip.a))
 path(c,'M36 -6 Q-40 1 -78 -79 L-70 -13 L-44 8 L-59 57 Q-8 4 28 12Z',grad(c,-39,-59,3,7,'#b8fafb','#4385c6','#041c46'),'#66d1ed',2)
 c.restore()
 const poly=(pts,col,stroke,width=1)=>{
  c.beginPath();for(let p of pts)c.lineTo(p[0],p[1]);c.closePath()
  if(col){c.fillStyle=col;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
 }
 const edge=v.map(r=>r.pt(-1)),low=v.map(r=>r.pt(1)).reverse()
 poly(edge.concat(low),'#0b2147','#011332',5)
 for(let j=n-1;j>=0;j--){
  const r=v[j],q=v[j+1],w=r.w
  const [x,y]=r.pt(-1)
  if(j%2===0){
   const apex=r.pt(-1.62,w*.91)
   poly([r.pt(-.7),r.pt(-1.19,w*.36),apex,r.pt(-.94,w*.59),q.pt(-.6)],g,'#80e1ff',1.5)
   poly([apex,r.pt(-.91,w*.54),r.pt(-.9,w*.34)],'#2174ba')
  }
  const body=grad(c,...r.pt(-1),...r.pt(1),'#a1fdff','#528edb','#20469d','#061744','#66c9f0','#defcfd')
  poly([r.pt(-1),q.pt(-1),q.pt(-.58,w*.11),q.pt(-.24,w*.12),q.pt(.26,w*.34),q.pt(.57,w*.08),q.pt(1),r.pt(1),r.pt(-.25,-8)],body,'#3887d2',1.4)
  poly([r.pt(-.8),q.pt(-.23,w*.14),q.pt(.25,w*.34),r.pt(-.22)],'#b2f5ff4d')
  poly([r.pt(.49),q.pt(.22,w*.3),q.pt(.41,w*.15)],'#84eaffad')
  dot(c,r.x,r.y,w*.045,'#cfffff')
 }
 c.beginPath();for(let p of edge)c.lineTo(...p);c.strokeStyle='#91edf8';c.lineWidth=2;c.stroke()
}
function ribbon(c,t,royal){
 const n=24
 const points=[]
 for(let j=0;j<=n;j++){
  let f=j/n
  let x=385-f*881,y=sin(f*8.5-t*4)*f*89
  let r=(1-f*f)*(royal?46:64)+2
  points.push([x,y,r])
 }
 const [a,b,d,e]=royal?['#5a2441','#607fab','#fafced','#ff4135']:['#233e2a','#5b8139','#e6cc60','#fff772']
 if(royal){
  for(let j=0;j<n;j++){
   const [x,y,w]=points[j]
   path(c,'M'+x+' '+(y-w*.59)+'l-'+62+' -'+(w*.98+24)+'l15 '+(w+40)+'Z',e,'#ff683d',2)
  }
 }
 const pts=points.map(([x,y,w])=>[x,y-w]).concat(points.slice().reverse().map(([x,y,w])=>[x,y+w]))
 const p=new Path2D();for(let [x,y] of pts)p.lineTo(x,y);p.closePath()
 path(c,p,b,a,4)
 const l=new Path2D();for(let [x,y] of points)l.lineTo(x,y)
 line(c,l,d+'96',royal?13:11)
 for(let j=0;j<n;j++){
  const [x,y,w]=points[j]
   dot(c,x,y-w*.5,w*.16,royal?a:'#173e2c')
   dot(c,x-17,y+w*.46,w*.17,royal?d:'#d4df58')
 }
 if(royal){
  for(let j=0;j<4;j++)line(c,'M425 -29Q370 '+(-207+j*35)+' 184 '+(-86+j*13+23*sin(t+j)),e,9-j)
  line(c,'M395 15Q381 154 289 153',e,5)
 }
 path(c,'M333 -50 Q400 -81 465 -31 L498 -6 L420 6 L490 21 Q462 66 331 57Z',grad(c,0,-70,0,63,a,b,d),a,3)
 eye(c,430,-28,13,e)
 for(let j=0;j<5;j++)path(c,'M'+(433+j*11)+' 3l6 15 4 -15Z','#ffedce')
}
function fish(c,L,t,i=0){
 local(c,L)
 if(i===5)ray(c,t)
 else if(i===6||i===10){
  const sealion=i===10,k=sin(t*4)
  if(sealion){
   at(c,-314,0,.24*k)
   path(c,'M21 -27 Q-30 -36 -111 -102 Q-176 -116 -160 -56 Q-142 -15 -111 -7 Q-221 84 -166 94 Q-99 111 14 13Z',grad(c,0,-98,0,94,'#7594a9','#21314c','#526c81'))
   c.restore()
   picture(c,'seal',267,[-399,-188,918,358],seal)
  }else{
   for(let n of [1,-1]){
    at(c,-235,28,-.17+.27*k,n===1?.88:.74,n*.48)
    flipper(c,i);c.restore()
   }
   at(c,203,4,-.13+.24*k,.88,-.88);flipper(c,i);c.restore()
   picture(c,'shell',210,[-329,-205,852,376],shell)
  }
  at(c,176,31,-.12+.48*k,1,1)
  flipper(c,i);c.restore()
 }else if(i===7||i===8){
  tendrils(c,t,i===8)
  at(c,0,0,0,1+.05*sin(t*4),1-.07*sin(t*4))
  if(i===7)picture(c,'jelly',196,[-157,-366,698,728],bell)
  else picture(c,'squid',197,[-205,-201,730,419],mantle)
  c.restore()
 }else if(i===13||i===14)ribbon(c,t,i===14)
 else{
  if(!scales[i])i=0
  if(i===11){
   c.translate(-134,0);c.scale(.74,.79)
   path(c,'M411 -36L861 -38L414 15Z','#b6e4f8','#265373',4)
  }
  const phase=sin(t*(8.7-i*.18)+i)
  at(c,-315,0,.25*phase,.97-.13*abs(phase),i===0?.78:1)
  picture(c,'fan'+i,165,[-195,-155,235,310],cc=>fan(cc,i))
  c.restore()
  picture(c,'fish'+i,i===12||i===15?264:184,[-446,-449,988,852],cc=>reef(cc,i))
  fins(c,t,i)
 }
 c.restore()
}

// Bosses. Caches hold their armour, limbs and crests. Joints are animated independently.
const armor=['#250d23','#670e30','#ca2722','#f36329','#ffb439','#fee7a7','#16ebff']
function carapace(c){
 const [a,b,d,e,f,h,k]=armor
 path(c,'M-364 -33 Q-297 -172 -95 -173 Q106 -159 178 -31 L178 75 Q-57 223 -348 73 Z',grad(c,0,-155,0,133,a,b,d,a),a,7)
 for(let j=0;j<7;j++){
  let w=211-20*j
  at(c,-90,44+j*15,0,w/290,1)
  path(c,'M-300 -34 Q-1 -5 305 -40 Q303 0 4 7 Q-283 0 -300 -34',grad(c,15,-13,15,21,d,h,e,b),a,4)
  c.restore()
 }
 for(let j=0;j<13;j++){
  let u=j/12*2.6-2.84
  at(c,-67+262*cos(u),-133+59*sin(u),u+PI*.5)
  path(c,'M-40 25 L-11 -51 L8 -60 L34 0Z',grad(c,0,-62,0,22,h,e,b,a),a,4)
  c.restore()
 }
 const core=path(c,'M-382 -57 C-392 -139 -197 -242 23 -194 L127 -178 L193 -117 L221 -36 L192 27 L55 76 L-191 71 L-330 37 Z',grad(c,0,-199,0,64,h,e,b,d,b,a),a,6)
 c.save();c.clip(core)
 for(let j=0;j<3;j++)for(let n=0;n<6;n++){
  at(c,-380+n*119+(j%2)*58,-200+j*94,-.05)
  path(c,'M-51 -21 L0 -59 L55 -32 L48 29 L-15 58 L-53 34Z',grad(c,0,-58,0,60,e,b,d,b),a,4)
  path(c,'M-51 -21 L0 -59 L55 -32 L1 -45 L-51 -4Z',f)
  path(c,'M-21 17 L-7 -5 L4 9 L35 1 L4 29Z',a+'70')
  line(c,'M-37 -9L-19 -29L-23 -14L-5 -19',h+'b8',3)
  c.restore()
 }
 c.restore()
 path(c,'M-410 -48 Q-248 37 96 11 L187 -24 L193 35 Q110 93 -168 61 L-306 58 L-359 24Z',grad(c,0,-5,0,59,f,d,b),a,4)
 line(c,'M-388 -22Q-190 68 112 34',h+'aa',4)
 for(let x=-324;x<=95;x+=41){
  let y=31-.00048*(x+56)**2
  dot(c,x,y,11,a);dot(c,x,y,7,f);dot(c,x-1,y-3,5,h)
 }
 for(let j=0;j<2;j++){
  at(c,117+72*j,-94-j*8,-.12)
  path(c,'M-33 65 L-13 -19 L35 -16 L31 72Z',grad(c,-25,0,31,0,b,e,a))
  eye(c,7,0,25,k,true)
  path(c,'M-44 -44L48 -15L-11 -7L-51 -18Z',grad(c,0,-41,0,0,f,d,b),a,4)
  c.restore()
 }
 for(let n=0;n<8;n++){
  at(c,106+13*n,-2+.005*(n-4)**2)
  path(c,'M0 -14 L29 -25 L17 28 L-2 17Z',grad(c,0,-20,0,20,'#ffe88c',e,a),a,4)
  c.restore()
 }
}
function crabLeg(c){
 const [a,b,d,e,f,h]=armor
 path(c,'M16 -17 L-22 -41 L-142 -59 L-206 -20 L-235 25 L-211 60 L-125 11 L7 40Z',grad(c,0,-51,0,47,h,e,b,d),a,6)
 path(c,'M-80 -22 L-95 -80 L-140 -49 L-166 -81 L-189 -33 L-211 -22Z',grad(c,0,-79,0,-22,f,d,b))
 line(c,'M-13 -25 L-161 -34 L-201 14',f,4)
 dot(c,-196,14,33,a);dot(c,-202,12,22,e);dot(c,-200,10,17,b)
 path(c,'M-240 6 L-177 23 L-211 94 L-287 147 L-325 131 L-308 83Z',grad(c,-300,74,-241,113,h,e,d,a),a,6)
 path(c,'M-318 108 L-364 212 L-351 151 L-349 98Z',grad(c,-335,122,-296,155,b,d,a),a,4)
 path(c,'M-321 93 L-282 122 Q-344 204 -329 261 Q-384 197 -321 93Z',grad(c,-349,136,-305,169,a,e,b,a),a,5)
 line(c,'M-210 16L-299 113L-317 124',f,4)
}
function claw(c){
 const [a,b,d,e,f,h]=armor
 path(c,'M-14 47 Q-178 35 -167 173 L-101 180 Q-121 104 5 108Z',grad(c,-144,66,-67,123,d,f,d,b),a,8)
 path(c,'M-60 67Q-137 31 -92 -62 L-134 -131 L-78 -95 L-54 -155 L-25 -120 L10 -164 L39 -141 Q157 -200 257 -81 Q145 -106 81 -51 L102 -26 L60 1 L47 37Z',grad(c,7,-163,36,51,h,e,d,b,a),a,6)
 path(c,'M-86 -92 Q72 -192 253 -88 Q167 -107 143 -90 Q57 -115 -68 -31Z',grad(c,0,-144,0,-68,f,e,b))
 path(c,'M-88 -50 L-43 -97L48 -134L-31 -69L-3 -66L-64 -10Z',h+'6f')
 for(let j=0;j<4;j++)path(c,'M'+(66+j*42)+' '+(-49-j*14)+'l13 29 14 -46Z',f,b,2)
 dot(c,0,0,59,a);dot(c,0,0,49,e);dot(c,1,1,39,d);dot(c,4,-5,28,b);dot(c,7,-11,21,f)
 line(c,'M-45 -7 Q-36 -57 7 -50',h,4)
}
function ironclad(c,t,bite){
 const [a,b,d,e,f,h]=armor
 for(let n=0;n<5;n++){
  const sway=sin(n+t*5)
  at(c,-174+n*68,21,.51-n*.34+sway*.11,.78,1)
  picture(c,'leg',534,[-377,-92,408,376],crabLeg);c.restore()
 }
 for(let n=0;n<2;n++){
  if(n===1)picture(c,'core',825,[-435,-284,698,480],carapace)
  at(c,214+n*29,n?114:-127,-.21+.12*sin(t*2.1+n*3),n?.97:.85,n?-1:.92)
  picture(c,'claw',788,[-192,-193,472,392],claw)
  at(c,20,-21,.09+.13*sin(t*4)+.4*bite)
  path(c,'M-3 46Q81 110 218 -8Q173 14 129 -12 L84 -11 L66 -36 L24 -38 L18 -17Z',grad(c,6,-44,16,56,h,e,d,b),a,6)
  for(let j=0;j<4;j++)path(c,'M'+(53+j*35)+' '+(-11+j*3)+'l17 -39 16 37Z',f,b,2)
  line(c,'M44 38Q121 49 182 3',f,5)
  c.restore();c.restore()
 }
}

const kr=['#0b062c','#211453','#6322a6','#cc3ce4','#fb91ee','#efeefa','#f9e536']
function krakenHead(c){
 const [a,b,d,e,f,h,k]=kr
 path(c,'M-476 -41 C-493 -135 -456 -237 -328 -224 Q-132 -215 -74 -132 L-94 119 C-278 245 -440 224 -476 -41Z',grad(c,0,-199,0,196,d,a,b,d,a),a,6)
 for(let j=0;j<8;j++){
  at(c,-283,0,(-.45+.12*j))
  line(c,'M-204 -23 Q-142 -137 147 -48',e+'71',4)
  c.restore()
 }
 const skin=path(c,'M-486 -25 Q-170 -290 73 -114 C164 -67 171 58 96 123 L-106 124 Q-325 152 -486 -25Z',grad(c,0,-153,0,131,f,d,b,a,b,d),a,5)
 c.save();c.clip(skin)
 const r=seeded(173)
 for(let j=0;j<261;j++){
  const x=r()*658-495,y=r()*271-144,q=1+r()*6
  dot(c,x,y,q,j%5?d+'4f':f+'aa',q*.75)
 }
 for(let i=-2;i<=2;i++){
  let y=26*i
  line(c,'M-459 -23 Q-271 '+(y*2.9-29)+' -87 '+y,d,4)
  for(let j=0;j<8;j++){
   const v=j/8,w=-421+v*314,u=-23+y*sin(v*2.4)
   halo(c,w,u,23,e+'d8');dot(c,w,u,v*7+1,f)
  }
 }
 c.restore()
 at(c,10,-19,-.21)
 path(c,'M-131 50Q-71 -132 133 -87Q70 -40 76 13Q-24 90 -131 50Z',grad(c,-2,-83,-7,56,d,b,a,d))
 dot(c,0,4,65,a)
 dot(c,0,2,57,grad(c,0,-52,0,58,'#ff6414','#ffdf19','#ffffce','#fc6516'))
 dot(c,0,2,12,a,46,.22)
 dot(c,22,-17,10,h,7)
 dot(c,14,-33,3,h)
 path(c,'M-104 -94Q-71 -64 41 -33Q116 -28 122 12Q60 -7 -7 -14Q-81 -23 -104 -94',grad(c,0,-77,0,-13,f,d,b))
 line(c,'M-88 -65 Q-22 -27 95 -21',e,4)
 line(c,'M-63 16 Q-21 77 49 38',f,5)
 c.restore()
}
function arm(c){
 const [a,b,d,e,f,h]=kr
 const p=path(c,'M-42 -25 C106 -119 151 -76 239 4 C301 67 386 12 334 -26 Q303 -47 311 -7 Q284 -54 333 -50 C413 -31 371 93 282 81 Q222 85 148 21 Q82 -37 -29 48 Z',grad(c,0,-85,0,76,e,d,b,d,a),a,4)
 c.save();c.clip(p)
 line(c,'M-32 35C109 -74 212 32 249 50 Q326 94 365 19',e,36)
 line(c,'M-33 -16C88 -109 161 -46 244 10',f,5)
 let r=seeded(9)
 for(let j=0;j<70;j++)dot(c,r()*405-32,r()*109-61,1+r()*3,f+'76')
 c.restore()
 for(let j=0;j<17;j++){
  let u=j/16,y=28-62*sin(u*PI*1.74)*(.9-u*.2),x=-17+355*u
  dot(c,x,y,13-u*5,f,9-u*4)
  dot(c,x,y,7-u*3,b,5-u*3)
 }
}
function kraken(c,t,bite){
 for(let j=0;j<9;j++){
  if(j===5)picture(c,'kraken',847,[-520,-271,768,530],krakenHead)
  const u=sin(t*2.6+j),s=j%2?1:-1
  if(j===8){
   at(c,124,6,-.09-bite*.15)
   path(c,'M-9 -25Q101 -75 139 9Q66 -15 14 25Z',grad(c,30,-46,30,22,'#f7c361','#1e1136','#080715'),'#29163c',4)
   at(c,17,6,bite*.4)
   path(c,'M-26 33Q58 81 110 5Q24 26 -10 1Z','#14051b','#ce6691',4)
   c.restore();c.restore();break
  }
  const n=(j>>1),ang=s*(.12+n*.28+.13*u-.13*bite)
  at(c,87+s*3,54*s,ang,.94+.11*cos(t*1.8+j),s*.9)
  picture(c,'arm',669,[-61,-124,469,257],arm)
  c.restore()
 }
}
function dragonHead(c){
 const [a,b,d,f,h]=['#071a4b','#225bb4','#76dcff','#bef8ff','#f2fdff']
 for(let j=0;j<7;j++){
  at(c,319-22*j,-24+11*j,.03-.09*j,1-.07*j,1)
  path(c,'M-4 31 C-43 -103 -199 -112 -237 -200 L-134 -146 L-95 -184 Q-57 -95 28 6Z',grad(c,-147,-171,-52,-38,h,d,b,a),a,4)
  line(c,'M-214 -182L-126 -118L-41 -62',h+'c2',5)
  c.restore()
 }
 path(c,'M143 -61 Q277 -103 314 -94 L407 -62 L461 -72 L495 -14 Q420 3 369 40 L269 75 L167 57 Q142 -12 143 -61Z',grad(c,0,-89,0,77,h,b,a,b,d),a,4)
 path(c,'M375 -30L450 -43L492 -15L411 4L356 20L301 20L321 4Z',grad(c,0,-34,0,20,d,h,b))
 line(c,'M417 -36L447 -29L468 -42',a,4)
 for(let j=0;j<5;j++){
  at(c,134+25*j,-9,-.15)
  path(c,'M19 -43L-55 -78L-21 -18L-54 -30L18 41Z',grad(c,0,-63,0,12,f,b,a),d,2)
  c.restore()
 }
 eye(c,346,-38,13,'#6bfff8',true)
 path(c,'M377 -34L261 -113L286 -70L261 -71L336 -43Z',grad(c,276,-110,292,-37,h,d,b))
 line(c,'M338 -57L281 -94',f,3)
 for(let j=0;j<7;j++){
  let x=357+j*17,y=11-j*3.5
  path(c,'M'+x+' '+y+'l15 -3 -8 '+(j%3===0?30:16)+'Z',h)
 }
}
function frostwyrm(c,t,bite){
 wyrm(c,t)
 const ang=.13+.053*sin(t*3)+bite*.47
 path(c,'M313 7L465 -4L440 '+(28+140*ang)+'L318 55Z','#121539')
 at(c,303,20,ang)
 path(c,'M-58 31Q18 3 166 -14L148 17Q34 70 -59 53Z',grad(c,0,2,0,57,'#267cd6','#d2ffff','#77caff','#132a72'),'#051438',3)
 for(let j=0;j<7;j++)path(c,'M'+(44+j*13)+' '+(3-j*1.9)+'l9 -22 6 20Z','#eeffff')
 c.restore()
 picture(c,'dragon',919,[-71,-317,581,471],dragonHead)
 for(let i=0;i<2;i++){
  let bend=sin(t*3+i*3)*42
  line(c,'M301 45 C176 '+(176+bend)+' 212 118 44 '+(138-bend),'#aaffffbf',3.4)
 }
}

const abysm=['#07051c','#21103d','#5d175c','#c5226d','#ff5491','#ffb8cb','#ffe8d6']
function leviathanBody(c){
 const [a,b,d,e,f,h,k]=abysm
 for(let s of [-1,1]){
  for(let j=0;j<10;j++){
   const u=j/9,v=.31+.81*sin(PI*u)
   at(c,-300+u*617,s*(39+95*u),-.3*s,v,s*v)
   path(c,'M16 2 C-28 161 -198 96 -242 201 L-221 125 L-177 114 L-202 85 L-116 12Z',grad(c,-169,125,-49,1,h,e,d,b,a),a,4)
   line(c,'M10 3 Q-22 73 -153 94',e,3)
   path(c,'M-66 15L-85 52L-167 94L-128 40Z',a)
   c.restore()
  }
 }
 let body=path(c,'M-357 -25 Q-219 -59 53 -158 Q314 -215 415 -103 L493 -77 L436 -39 L265 5 L172 110 Q-61 164 -309 37Z',grad(c,0,-165,0,119,d,b,a,a,b,e),a,5)
 c.save();c.clip(body)
 for(let j=0;j<19;j++){
  const u=j/18,w=.45+u*.79
  at(c,-284+u*530,-37*u,-.26,w,w)
  const p=path(c,'M-123 -122 L38 -109 L102 21 L31 108 L-100 115 L-38 7Z',grad(c,0,-120,0,102,f,b,d,b,a,d),a,3)
  path(c,'M-90 -86L-18 -51L-59 -18L-12 -6L1 47L-75 78L-19 8L-120 0',a+'ce')
  line(c,'M-90 -86L-18 -51L-59 -18L-12 -6',e,3)
  dot(c,-23,-39,4,k)
  c.restore()
 }
 c.restore()
 path(c,'M127 49 L250 -64 L413 -87 L437 -107 L493 -77 L445 -65 L381 -38 L342 -31 L210 53Z',grad(c,0,-102,0,56,e,d,a,b),a,4)
 for(let j=0;j<3;j++){
  const x=314-j*46,y=-81+j*22
  at(c,x,y,-.12,1-j*.22)
  halo(c,0,0,61,f+'aa')
  eye(c,0,0,17,h,true)
  path(c,'M-87 -69L-38 -50L-77 -139L-28 -93L42 -5L3 -10L-40 -24Z',grad(c,-44,-113,-29,-6,f,d,b),a,3)
  line(c,'M-53 -108L-18 -57L30 -12',f,4)
  c.restore()
 }
 for(let j=0;j<17;j++){
  let x=212+j*15,y=37-j*6.84,r=(j%2?.68:1.2)*(29+sin(j*1.31)*12)
  path(c,'M'+x+' '+y+'l18 -8 -19 '+r+'Z',grad(c,x,y,x,y+r,d,h,k))
 }
 path(c,'M399 -105 L423 -168 L451 -132 L492 -138 L465 -69Z',grad(c,455,-163,422,-79,h,d,a),a,4)
}
function leviathan(c,t,bite){
 const [a,b,d,e,f,h,k]=abysm
 at(c,-311,0,.19*sin(3.7*t))
 path(c,'M1 36Q-117 85 -171 214Q-171 27 -108 0 Q-164 -27 -180 -204Q-122 -66 3 -23 Z',grad(c,0,0,-162,0,a,d,b,e,h),a,5)
 for(let s of [-1,1]){
  at(c,0,0,0,1,s)
  line(c,'M-6 22Q-109 82 -167 193',f,5)
  line(c,'M-6 -11Q-114 28 -154 117',e,6)
  c.restore()
 }
 c.restore()
 const g=.06+.12*sin(t*2.4)+bite*.48
 path(c,'M101 61 L420 -64 L436 '+(43+234*g)+' Q303 '+(102+201*g)+' 63 101Z',grad(c,86,57,430,58,d,a,'#05020e'))
 at(c,138,55,g)
 path(c,'M-98 62 Q73 -9 332 -58 L319 -24 L281 41 L220 110 L196 83 L165 108 L100 82 L80 99Z',grad(c,0,-42,0,108,d,e,b,a),a,6)
 line(c,'M-8 38Q193 40 313 -42',f,4)
 for(let j=0;j<16;j++){
  let x=56+j*17,y=11-j*4.35
  path(c,'M'+x+' '+y+'l16 -5 -15 -'+((j%2?21:44)+9*sin(j))+'Z',grad(c,x,y,x,y-37,e,h,k))
 }
 c.restore()
 picture(c,'abyss',883,[-520,-360,1040,730],leviathanBody)
 halo(c,122,67,94+.4*bite*90,f+'d8');dot(c,122,67,19+5*sin(t*6),h)
 for(let j=0;j<11;j++){
  const w=t*1.44+j*.56
  dot(c,122+cos(w)*55,68+sin(w)*35,3,k)
 }
}
function boss(c,L,t,index=0,bite=0){
 local(c,L)
 if(index===0)ironclad(c,t,bite)
 else if(index===1)kraken(c,t,bite)
 else if(index===2)frostwyrm(c,t,bite)
 else leviathan(c,t,bite)
 c.restore()
}
window.Fauna={shark,fish,boss}
})()
