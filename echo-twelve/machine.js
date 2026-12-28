// A cached, machined steel deck. Moving parts and all feedback are drawn separately.
function createDeck(canvas){
 'use strict'
 const ctx=canvas.getContext('2d',{alpha:false}),base=document.createElement('canvas')
 let g,room,seed,unit,events=[],hover=-1,marked=-1,until=0
 const size=960, tau=Math.PI*2, C=['#61edea','#c89dff','#ffba4d'], green='#77ffb6', gold='#ffc057',red='#ff7255'
 const X=i=>80+100*(i%9),Y=i=>80+100*(i/9|0)
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 function box(x,y,w,h,r,c,stroke,line=2){
  g.beginPath();g.roundRect(x,y,w,h,r)
  if(c){g.fillStyle=c;g.fill()}
  if(stroke){g.lineWidth=line;g.strokeStyle=stroke;g.stroke()}
 }
 function line(x1,y1,x2,y2,c,w=2){
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()
 }
 function path(p,fill,stroke,w=2){
  g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length;i++)g.lineTo(...p[i])
  if(fill){g.closePath();g.fillStyle=fill;g.fill()}
  if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke()}
 }
 function circle(x,y,r,c,stroke,w=2,h=r){
  g.beginPath();g.ellipse(x,y,r,h,0,0,tau)
  if(c){g.fillStyle=c;g.fill()}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
 }
 function glow(x,y,r,c){
  const grd=g.createRadialGradient(x,y,0,x,y,r)
  grd.addColorStop(0,c);grd.addColorStop(1,c.slice(0,7)+'00')
  rect(x-r,y-r,r*2,r*2,grd)
 }
 function gradient(y,h,...colors){
  let gr=g.createLinearGradient(0,y,0,y+h)
  colors.forEach((c,n)=>gr.addColorStop(n/(colors.length-1),c));return gr
 }
 function label(s,x,y,n,c,font='Arial'){
  g.font='900 '+n+'px '+font+',sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y)
 }
 function at(x,y,fn,angle=0){g.save();g.translate(x,y);if(angle)g.rotate(angle);fn();g.restore()}
 const diamond=(x,y,r,c,s,w=2)=>path([[x,y-r],[x+r*.78,y],[x,y+r],[x-r*.78,y],[x,y-r]],c,s,w)
 function bolt(x,y){circle(x,y,3.5,'#060e13');rect(x-2,y-2,4,2,'#748185')}
 function stripes(x,y,n,color){
  for(let k=0;k<n;k++){let u=x+10*k;path([[u,y],[u+5,y],[u+10,y-8],[u+5,y-8]],color)}
 }
 const floor=(i)=>i>=0&&i<81&&room.map[i]!=='#'
 function deck(i){
  let tint=['#30434a','#33484e','#32454d','#2e4249','#2e4148'][Math.floor(rnd()*5)]
  box(-49,-49,98,98,5,gradient(-49,98,tint,'#263b43'))
  line(-46,-48,46,-48,'#9ababa42')
  line(-47,-45,-47,45,'#91aab52b')
  for(let x of [-40,40])for(let y of [-40,40])rect(x,y,3,3,'#0c1b2090')
  if(rnd()<.17){
   for(let j=-28;j<=28;j+=8){line(-23,j+2,23,j+2,'#556b71',3);line(-23,j,23,j,'#0e232aa8',4)}
  }else if(rnd()<.28){
   for(let j=0;j<3;j++)line(-31,24+j*4,-8,24+j*4,'#96b2bb4f',1)
  }
  for(let n=0;n<22;n++){
   let x=rnd()*72-40,y=rnd()*92-46
   line(x,y,x+rnd()*9,y-rnd()*7,rnd()<.5?'#05131c20':'#a2b6b911',rnd()*2)
  }
  if(!floor(i-9))rect(-50,-50,100,55,gradient(-50,55,'#01090de6','#01090d00'))
  if(!floor(i+9))rect(-50,33,100,17,gradient(33,17,'#00000000','#00000055'))
  for(let s of [-1,1])if(!floor(i+s)||!ET.nearby(i,i+s)){
   for(let j=0;j<5;j++)rect(s<0?-50:50-(20-j*4),-50,20-j*4,100,'#000a1218')
  }
 }
 function wall(i){
  let under=floor(i+9),upper=floor(i-9)
  const right=floor(i+1)&&i%9!==8,left=floor(i-1)&&i%9!==0
  rect(-50,-50,100,100,'#09141a')
  if(under){
   rect(-50,23,100,28,gradient(23,28,'#20333b','#070e15','#030a0f'))
   for(let x=-47;x<=40;x+=22){rect(x,26,8,21,'#080e11');rect(x,26,2,21,'#34444a')}
   line(-50,44,50,44,'#0e1c20',3)
   if(rnd()<.32){
    rect(-25,33,50,9,'#171612');rect(-19,36,38,3,'#ffb55e')
    glow(0,39,63,'#ffad4946')
   }
  }
  const end=under?25:49, edge=left||right||under||upper
  const col=edge?'#28383e':'#1a282f'
  box(-48,-49,96,end+48,5,gradient(-49,98,col,'#101c23'),'#081014',3)
  line(-42,-47,42,-47,'#59697085')
  if(upper){line(-48,-49,48,-49,'#789497',4);if(rnd()<.5)stripes(-30,-37,6,'#99804b')}
  if(left)line(-48,-47,-48,end-1,'#63787c',4)
  if(right)line(48,-47,48,end-1,'#63787c',4)
  if(under){line(-46,22,46,22,'#506368',4);if(rnd()<.32)stripes(-32,17,6,'#b39045')}
  const k=rnd()
  if(k<.24){
   box(-36,-37,72,end+24,5,'#081216','#283940',2)
   for(let j=-29;j<end-16;j+=8){
    rect(-31,j,62,5,'#1f3036');rect(-30,j,60,1,'#4b5f62');rect(-28,j,4,5,'#39444a')
   }
  }else if(k<.36){
   let y=(end-48)/2
   circle(0,y,31,'#050b0f','#354950',3)
   for(let n=0;n<7;n++)at(0,y,()=>path([[-4,0],[-10,-23],[2,-26],[5,-12],[0,0]],'#203339'),n*tau/7)
   circle(0,y,9,'#0d1b20','#3a494e')
   for(let j=-13;j<=13;j+=13)line(j-23,y+13,j+15,y-20,'#081316',3)
  }else{
   box(-32,-33,64,end+16,4,null,'#050f1499')
   if(k>.87){rect(-22,-22,23,6,'#72838969');rect(6,-22,9,6,'#c58429ad')}
  }
  for(let x of [-39,39])for(let y of [-39,end-8])bolt(x,y)
 }
 function pipes(){
  for(let i=0;i<81;i++)for(let d of [1,9]){
   if(floor(i)||floor(i-d)===false&&ET.nearby(i,i-d))continue
   let n=1
   while(ET.nearby(i+(n-1)*d,i+n*d)&&!floor(i+n*d))n++
   if(n<3||rnd()<.23)continue
   at(X(i),Y(i),()=>{
    let len=n*100-40
    for(let y of [-18,2]){
     box(-30,y,len,21,6,'#020b10ab')
     box(-30,y-4,len,15,5,gradient(y-4,15,'#18252b','#46575b','#212e34','#0b171c'))
     for(let j=-17;j<len-30;j+=88){
      rect(j,y-6,9,19,'#0f1a1d');rect(j+1,y-5,6,15,'#58626081')
     }
    }
   },d===9?Math.PI/2:0)
  }
 }
 function drawBase(){
  seed=room.map.split('').reduce((a,v)=>a*17+v.charCodeAt(0)>>>0,120)
  base.width=base.height=canvas.width;g=base.getContext('2d')
  g.scale(unit,unit);rect(0,0,size,size,'#061217')
  box(2,2,956,956,6,gradient(0,956,'#263941','#081013','#203138'),'#53676b',3)
  rect(23,23,914,914,'#07141a')
  for(let i=0;i<81;i++)if(floor(i))at(X(i),Y(i),()=>deck(i))
  for(let i=0;i<81;i++)if(!floor(i))at(X(i),Y(i),()=>wall(i))
  pipes()
  for(let n=0;n<4;n++)at(480,480,()=>{
   for(let j=-421;j<450;j+=122)bolt(j,-466)
   rect(-394,-467,184,3,'#667275')
   stripes(248,-462,13,'#a57f4e')
   rect(-132,-474,264,17,'#091015');rect(-94,-468,188,3,'#3a6468')
   for(let j=0;j<5;j++)rect(-57+j*26,-468,14,3,'#8de2e0')
   path([[-475,-416],[-475,-475],[-416,-475]],null,'#ffa944',6)
  },n*tau/4)
  glow(180,75,475,'#48e0f21a');glow(810,860,480,'#ffb35515')
  for(let i=0;i<21000;i++)rect(rnd()*960,rnd()*960,1+rnd(),1+rnd(),rnd()>.48?'#ffffff0c':'#00000018')
  g=ctx
 }
 function resize(){
  const px=Math.min(1600,Math.max(400,Math.round(canvas.getBoundingClientRect().width*Math.min(2.4,devicePixelRatio||1))))
  if(canvas.width!==px){canvas.width=canvas.height=px;unit=px/size;if(room)drawBase()}
 }
 function load(r){room=r;events=[];marked=hover=-1;resize();drawBase()}
 function gate(i,k,t){
  const powered=k==='F',pulse=k==='~',inv=k==='a'||k==='b',num=ET.digit(k)
  const open=room.gate(k),color=powered?gold:pulse?(open?green:red):C[num-1]
  const horiz=floor(i-9)&&floor(i+9)||!(floor(i-1)&&floor(i+1))
  at(X(i),Y(i),()=>{
   glow(0,0,77,color+(open?'32':'52'))
   for(let d of [-1,1])at(0,0,()=>{
    box(-49,-39,16,78,3,'#091216','#687378')
    rect(-45,-32,5,64,color)
    if(!open){
     box(-36,-25,37,50,3,gradient(-25,50,'#63757b','#15252b','#071117'),'#081011',3)
     for(let y of [-20,14])rect(-34,y,33,7,color)
     for(let x=-33;x<-4;x+=9)line(x,-14,x+6,-20,'#0a151b',4)
    }
   },d===1?0:Math.PI)
   if(open){for(let n=-25;n<=25;n+=10)rect(n,-1,5,3,color)}
   if(pulse){
    rect(-36,32,72,5,'#000b');rect(-36,32,72*(1-room.t%90/90),5,color)
   }
  },horiz?0:Math.PI/2)
  const x=X(i)+(open&&horiz?39:0),y=Y(i)-(open&&!horiz?39:0)
  const r=open?14:21
  circle(x,y,r,'#091216',color,3)
  label(powered?'ϟ':pulse?'Ⅱ':num,x,y+1,open?19:29,color)
  if(inv)line(x-r,y+r,x+r,y-r,'#ff7343',5)
 }

 function prop(i,k,t){
  const v=3*Math.sin(t*3),x=X(i),y=Y(i)
  if('ABabF~'.includes(k)){gate(i,k,t);return}
  at(x,y,()=>{
   if(k==='1'||k==='2'){
    const c=C[Number(k)-1],pressed=room.keys&Number(k)
    glow(0,0,93,c+(pressed?'ae':'64'))
    circle(0,4,42,'#071116','#0e242a',2)
    circle(0,0,40,'#132027',c,4)
    circle(0,0,32,pressed?c:'#152b32',c,2)
    for(let a=0;a<4;a++)at(0,0,()=>rect(-6,35,12,7,'#0a171c'),a*tau/4)
    label(k,0,2,43,pressed?'#081116':c)
   }else if(k==='S'){
    circle(0,3,36,'#0f1c23','#7898a5',2)
    circle(0,3,29,null,'#31444d',6)
    for(let a=0;a<12;a++)at(0,3,()=>rect(-2,25,4,7,a%3?'#65808d':'#ffb343'),a*tau/12)
   }else if(k==='E'){
    const col=room.done?green:'#acbbae'
    glow(0,0,100,room.done?'#45ff9c75':'#d3cd8d32')
    box(-40,-43,80,86,6,'#071c19',col,3)
    for(let n=0;n<3;n++){
     let z=n*20-14+v
     path([[-22,z],[0,z-13],[22,z]],null,col,7)
    }
    if(!room.done){box(5,9,44,35,5,'#1c211b',gold);label(room.power.size+'/'+room.sockets.length,27,28,20,gold)}
   }else if(k==='O'||k==='+'){
    const full=room.power.has(i)
    const col=full?green:gold
    glow(0,0,78,col+'5a')
    if(k==='O'){
     box(-36,-36,72,72,6,'#162228',col,3)
     diamond(0,0,28,full?col:'#0b161b',col,4)
     if(full)path([[-10,0],[-3,8],[12,-9]],null,'#15261e',4)
    }else{
     circle(0,17,34,'#101a1f',gold,3,19);circle(0,17,22,'#ffb03950',gold,1,11)
     diamond(0,-7+v,32,'#ffa328','#ffdb78',3)
     path([[-24,-7+v],[0,-38+v],[2,18+v]],'#fff5b1')
     path([[0,25+v],[-24,-7+v],[22,-7+v]],'#e5751d')
     line(-22,-7+v,22,-7+v,'#fff4c6',2)
    }
   }else if(k==='T'){
    glow(0,0,89,'#b882ff8f');circle(0,0,40,'#191132','#c196ff',3)
    for(let d of [1,-1]){
     g.beginPath();g.arc(0,0,27,t*1.5+d*1.57,t*1.5+d*1.57+2.45);g.strokeStyle='#e6ccff';g.lineWidth=7;g.stroke()
    }
    circle(0,0,12,null,'#a472ff',4);circle(0,0,5,'#f1dfff')
   }
  })
 }
 function agent(x,y,dir,walk,idx,carry,t){
  let ghost=idx!==2,c=C[idx],s=Math.sin(walk*tau),height=walk?Math.abs(s)*3:Math.sin(t*3)*1.4
  at(x,y,()=>{
   circle(0,23,34,'#01090d8a',null,0,15)
   glow(0,0,57,c+(ghost?'95':'72'))
   if(ghost)g.globalAlpha=.84
   if(dir===-1)g.scale(-1,1)
   for(let k of [-1,1]){
    let v=k*s*9
    box(k*11-8,10+v,16,21,5,'#091117',ghost?c:'#45515a')
    box(k*11-9,21+v,18,12,4,ghost?'#245e6e':'#2b3438','#070f13')
    rect(k*11-6,23+v,12,3,c)
   }
   g.translate(0,-height)
   const shell=ghost?'#153744':'#303a40',fabric=ghost?'#1f4656':'#a36421'
   box(-25,-25,50,43,10,shell,ghost?c:'#04090a',4)
   box(-18,-19,36,34,7,fabric,'#0b1418',3)
   for(let k of [-1,1]){
    let v=k*s*6
    box(k*25-8,-10-v,16,26,6,'#141e25',ghost?c:'#0a1014')
    box(k*26-9,-15-v,18,17,5,ghost?'#22757f':'#d3892b',ghost?c:'#20180e')
    rect(k*26-6,-12-v,12,4,ghost?c:'#ffe5aa')
    box(k*25-7,7-v,14,12,4,shell,'#071319')
   }
   box(-17,4,34,9,2,'#0c161c');rect(-6,4,12,6,c)
   let d=dir===1||dir===-1?6:0
   circle(d,-19,25,ghost?'#205765':gradient(-44,50,'#f3d8a0','#a06426','#232322'),ghost?c:'#0b1316',3)
   circle(d,-17,21,shell,'#09131a',2)
   if(dir===-9){
    box(-15,-28,30,17,4,fabric,c,2);rect(-9,-22,18,3,c)
   }else{
    box(d*2-21,-27,42,21,8,'#040d10',ghost?c:'#5b7075')
    glow(d*2,-17,26,c+'73')
    box(d*2-16,-21,32,8,4,c)
    rect(d*2-12,-20,24,3,'#ffffec')
   }
   if(ghost){
    g.globalAlpha=.56
    for(let j=0;j<10;j++)rect(-27-rnd()*6,-35+j*7,58,1,c)
   }else if(!walk){
    path([[-10,-60+height],[0,-49+height],[10,-60+height]],'#ffeac0')
   }
   if(carry){glow(27,-30,43,'#ffb21ac9');diamond(27,-31,16,'#ffaf1d','#fff4b2',3)}
  })
 }
 function route(points,color,thick){
  g.lineWidth=thick;g.strokeStyle=color;g.setLineDash([7,10]);g.lineCap='round'
  let prev=-1;g.beginPath()
  for(let p of points){
   if(prev===p)continue
   if(prev!==-1&&ET.nearby(p,prev))g.lineTo(X(p),Y(p))
   else g.moveTo(X(p),Y(p))
   prev=p
  }
  g.stroke();g.setLineDash([]);g.lineCap='butt'
 }
 function move(a,b,u){
  let d=b-a
  if(!ET.nearby(a,b)){
   b=room.warp(b)
   if(!ET.nearby(a,b))b=a
   d=b-a
  }
  return [X(a)+(X(b)-X(a))*u,Y(a)+(Y(b)-Y(a))*u,d]
 }
 function past(e,idx,t){
  let j=Math.min(e.end,room.t),a=e.track[j],end=Math.min(e.end,j+ET.STEP),u=0
  while(j<end&&e.track[j+1]===a)j++
  let b=e.track[j+1]??a
  if(b!==a)u=1-(j+1-room.t)/ET.STEP
  if(room.t<ET.STEP&&a===room.start&&room.p===a&&!u)return
  let [x,y,d]=move(a,b,u)
  if(a===room.p&&!room.moving&&u===0)return
  agent(x,y,d,u,idx,e.full[Math.min(room.t,e.end)],t)
 }
 function brackets(i,c,t){
  let z=43+4*Math.cos(t*5)
  for(let n=0;n<4;n++)at(X(i),Y(i),()=>path([[-z,-z+17],[-z,-z],[-z+17,-z]],null,c,5),n*tau/4)
 }
 function fx(type,i,t){
  if(type==='locked'){marked=i;until=t+.58;return}
  if(!['get','power','door','warp'].includes(type))return
  const color=type==='get'?gold:type==='warp'?C[1]:type==='door'?C[0]:green
  for(let a=0;a<14;a++)events.push({i,t,c:color,a:rnd()*tau,d:34+rnd()*65})
 }
 function draw(t,guide=-1){
  g=ctx;g.setTransform(1,0,0,1,0,0);g.drawImage(base,0,0);g.setTransform(unit,0,0,unit,0,0)
  for(let i=0;i<81;i++)if(!'#.'.includes(room.map[i]))prop(i,room.map[i],t)
  room.echoes.forEach((e,n)=>{
   route(e.track,C[n]+'80',4)
   const last=e.track[e.end]
   if(room.t<e.end)circle(X(last),Y(last),42,null,C[n]+'ac',3)
  })
  if(room.target!=null){
   const p=[room.p];if(room.moving)p.push(room.moving.to)
   for(const i of room.path)p.push(i,room.warp(i))
   route(p,'#ffdb90cd',5);brackets(room.target,gold,t)
  }else if(guide>=0)brackets(guide,'#f9f8e7',t)
  if(hover>=0&&floor(hover))box(X(hover)-46,Y(hover)-46,92,92,6,'#ffffff09','#b9f5ff5f',2)
  if(marked>=0&&t<until)brackets(marked,red,t)
  room.echoes.forEach((e,idx)=>past(e,idx,t))
  const m=room.moving,u=m?(room.t-m.start)/ET.STEP:0
  let [x,y,d]=m?move(m.from,m.to,u):[X(room.p),Y(room.p),0]
  agent(x,y,d,u,2,room.carry,t)
  events=events.filter(p=>{
   let age=(t-p.t)*2.3
   if(age>1||age<0)return false
   let d=(1-(1-age)**2)*p.d
   circle(X(p.i)+d*Math.cos(p.a),Y(p.i)+d*Math.sin(p.a)+age*age*20,4*(1-age),p.c)
   return true
  })
 }
 function hit(e){
  const r=canvas.getBoundingClientRect(),x=Math.floor(((e.clientX-r.left)*size/r.width-30)/100),y=Math.floor(((e.clientY-r.top)*size/r.height-30)/100)
  return x<0||x>8||y<0||y>8?-1:y*9+x
 }
 return {load,resize,draw,hit,fx,point:i=>hover=i}
}
