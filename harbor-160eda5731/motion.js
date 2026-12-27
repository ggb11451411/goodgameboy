const el=id=>document.getElementById(id), artUrl=a=>'art/'+a+'.webp'
let still='cover', film=null, frame=0, previewed={}, lastT=0, wind=0
const lowMotion=matchMedia('(prefers-reduced-motion:reduce)').matches
function primeArt(a){
 if(!previewed[a]){let i=new Image;i.src=artUrl(a);previewed[a]=i}
 return previewed[a]
}
function paint(a){
 if(!a || still===a)return
 still=a
 const place=el('art'), img=new Image()
 img.alt='';img.onload=()=>{
  if(still!==a)return
  place.dataset.art=a;el('scene').style.setProperty('--back','url('+artUrl(a)+')')
  place.appendChild(img);requestAnimationFrame(()=>requestAnimationFrame(()=>img.classList.add('show')))
  setTimeout(()=>{if(img.parentNode===place)while(img.previousElementSibling)img.previousElementSibling.remove()},720)
 }
 img.src=artUrl(a)
}
let cw,ch,scl
function fit(){
 cw=innerWidth;ch=el('app').clientHeight;scl=Math.min(devicePixelRatio||1,1.55)
 for(const c of [el('fx'),el('filmCanvas')])if(c){c.width=Math.ceil(cw*scl);c.height=Math.ceil(ch*scl);c.getContext('2d').setTransform(scl,0,0,scl,0,0)}
}
addEventListener('resize',fit);fit()
const seed=n=>Math.abs(Math.sin(n*14.281+71.7)*103933.8)%1
function radial(ctx,x,y,r,a,b){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);ctx.fillStyle=g
 ctx.fillRect(x-r,y-r,2*r,2*r)
}
function dot(ctx,x,y,r,color){
 ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
}
function drawSky(ctx,t,style,extra){
 ctx.save()
 const count=extra?88:43, snow=style==='snow'
 if(style==='rain'){
  ctx.lineWidth=.9;ctx.strokeStyle='#b6ddff53';ctx.beginPath()
  for(let i=0;i<135;i++){
   let l=7+seed(i)*18,y=(seed(i*2)*ch+Math.pow(l/20,.4)*t*550)%(ch+80)-35,x=seed(i+92)*(cw+170)-y*.19
   ctx.moveTo(x,y);ctx.lineTo(x-l*.19,y+l)
  }
  ctx.stroke()
 }else{
  ctx.globalCompositeOperation='lighter'
  for(let i=0;i<count;i++){
   let x=(seed(i)*cw+t*(1+seed(i+3))*7)%(cw+51)-21+12*Math.sin(t*.55+i), y=(seed(i+11)*ch+t*(snow?1:-1)*(3+seed(i+58)*15)+(ch+50)*10000)%(ch+50)-25
   let size=.45+(seed(i+12)**4)*2.2
   ctx.globalAlpha=(extra ? .74 : .52)*(.65+.35*Math.sin(2*i+t*2))
   if(style==='gold'){
    ctx.save();ctx.translate(x,ch-y);ctx.rotate(.9*t+3*i);ctx.fillStyle=i%3?'#ffc46b':'#ffedf0'
    ctx.fillRect(0,0,2+3*Math.sin(t*3+i),5+size);ctx.restore()
   }else{
    if(size>1.3)radial(ctx,x,y,size*5,snow?'#b0d0ff44':'#ffac7844','#faba8500')
    dot(ctx,x,y,size,snow?'#dff5ff':(i%3?'#ffe2b4':'#ffc3b8'))
   }
  }
 }
 ctx.restore()
}
const PI=Math.PI
function burst(c,t,ix){
 let u=(t+ix*1.41)%4.45, x=cw*(.21+.59*seed(8+ix)), y=ch*(.20+.2*seed(ix+1)), R=Math.min(cw,ch)*(.26+seed(ix+67)*.12)
 c.save();c.globalCompositeOperation='lighter'
 if(u<.74){let yy=ch-(ch-y)*u/.74;radial(c,x,yy,10,'#ffeaca','#ffcd8100');c.restore();return}
 u-=.74;if(u>2.7){c.restore();return}
 c.globalAlpha=Math.pow(1-u/2.8,1.6)
 radial(c,x,y,R*.86,'#ffc27532','#ffcc0000')
 const color=ix%2?'#ffbc9e':'#ffe7ad'
 for(let i=0;i<94;i++){
  let a=i*2.4+.1*ix,q=R*(.63+.55*seed(i+17))*Math.sqrt(1-(i/94)**2)
  function point(v){return[x+q*Math.cos(a)*(1-Math.exp(-2.8*v)),y+q*Math.sin(a)*(1-Math.exp(-2.8*v))+R*.17*v*v]}
  const [x2,y2]=point(u),p=point(Math.max(0,u-.125))
  c.strokeStyle=color;c.lineWidth=1.2;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(x2,y2);c.stroke()
  if(i%3===0)dot(c,x2,y2,1.6,'#fff4d5')
 }
 c.restore()
}
function tick(t){
 requestAnimationFrame(tick);if(document.hidden||t-lastT<31)return;lastT=t
 const c=el('fx').getContext('2d');c.clearRect(0,0,cw,ch)
 if(film){renderFilm(t);return}
 if(lowMotion||!settings.motion)return
 const time=t/1000
 if(still==='fireworks')for(let k=0;k<3;k++)burst(c,time,k)
 drawSky(c,time,still==='rain'?'rain':still==='director'?'gold':['walk','campus','scarf','arch'].includes(still)?'snow':'light',false)
}
const cap=(x,a=0,b=1)=>Math.max(a,Math.min(x,b))
function line(c,X,Y,stroke,width=1){c.beginPath();X.forEach((x,i)=>i?c.lineTo(x,Y[i]):c.moveTo(x,Y[i]));c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
// Folded hull, sail and inner facets rendered with changing orientation.
function boat(c,x,y,w,t){
 c.save();c.translate(x,y);c.rotate(.054*Math.sin(t*2.4)+.024*Math.cos(t*4.3))
 const yaw=.28+.25*Math.sin(t*.85), pitch=.14+.1*Math.sin(t*1.33)
 const vertices=[[-1,-.31,0],[1,-.31,0],[-.52,.23,-.23],[.5,.23,-.23],[0,-.87,0],[0,.05,-.35],[0,.02,.29],[-.52,.23,.25],[.52,.23,.25]]
 const projected=vertices.map(([a,b,z])=>{
  const X=a*Math.cos(yaw)-z*Math.sin(yaw),Z=a*Math.sin(yaw)+z*Math.cos(yaw)
  const Y=b*Math.cos(pitch)+Z*Math.sin(pitch),d=w/(2-.25*Z)
  return [X*d,Y*d]
 })
 const face=(ids,color)=>{c.beginPath();for(const i of ids)c.lineTo(...projected[i]);c.closePath();c.fillStyle=color;c.fill();c.strokeStyle='#f9f8ffac';c.lineWidth=.7;c.stroke()}
 radial(c,0,0,w*.76,'#ffcc9270','#ffeaff00')
 face([0,2,3,1,5],'#949cc6');face([0,4,6],'#ffebcc');face([1,4,6],'#fdfaf3');face([0,7,8,6],'#ced7ff');face([1,8,6],'#fff5dc');face([7,6,8],'#efd2be')
 c.restore()
}
function sea(c,t){
 const opacity=c.globalAlpha;let H=ch*.59, x=cw*(.14+.72*cap(t/6.7)), w=Math.min(cw*.205,ch*.24,180)
 c.save();c.fillStyle='#101c38';c.fillRect(0,0,cw,ch)
 let sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#06132e');sky.addColorStop(.64,'#364b89');sky.addColorStop(1,'#ffab90');c.fillStyle=sky;c.fillRect(0,0,cw,H)
 radial(c,cw*.69,ch*.265,ch*.27,'#ffddaf4f','#ffe9bf00');dot(c,cw*.69,ch*.265,ch*.069,'#ffead0')
 for(let i=0;i<113;i++){c.globalAlpha=opacity*(.3+.25*Math.sin(i+t*1.5));dot(c,seed(i)*cw,seed(i+11)*H,.6+seed(i+4),'#fff')}
 c.globalAlpha=opacity
 for(let k=0;k<3;k++){
  c.fillStyle=['#5e597a','#374373','#23345b'][k];c.beginPath();c.moveTo(0,H)
  for(let j=0;j<=cw+7;j+=7)c.lineTo(j,H-(50-k*10)*(1+.54*Math.sin(j/93+k*16)+.17*Math.sin(j/31+k+1)+seed(j)*.14))
  c.lineTo(cw,H);c.closePath();c.fill()
 }
 for(let i=0;i<112;i++)dot(c,seed(i)*cw,H-3-10*seed(40+i),.4+seed(i+45),'#ffce91')
 const wave=(xx,yy)=>Math.sin(t*2.4+xx*.027+yy*.066)*3+Math.cos(t*1.23+xx*.039+yy*.045)*1.45
 const yh=H+ch*.035
 for(let l=0;l<32;l++){
  let y=H+Math.pow(l/29,1.7)*ch*.43
  if(l===8){let yc=yh+wave(x,yh)-.075*w;boat(c,x,yc,w,t);c.save();c.globalAlpha=.18*opacity;c.translate(0,2*(yc+.1*w));c.scale(1,-1);boat(c,x,yc,w,t);c.restore()}
  const xs=[],ys=[]
  for(let j=0;j<=cw+10;j+=10){xs.push(j);ys.push(y+wave(j,y))}
  line(c,xs,ys,'rgba(132,178,226,'+(.13+.12*Math.sin(l*13+t))+')')
  for(let j=0;j<4;j++){
   let xx=cw*.69+(seed(l*5+j)-.5)*(.07*cw+l*6)+4*Math.cos(t*2+l*4),yy=y+wave(xx,y)
   line(c,[xx,xx+4+seed(j+l)*18],[yy,yy],'rgba(255,202,166,'+(.27+.21*Math.sin(t*3+j+l))+')',1.3)
  }
 }
 c.restore()
}
function beginFilm(index,done,final=false){
 if(film)stopFilm(false)
 const quiet=lowMotion||!settings.motion
 const chapt=final?{...ends[index],art:['hall',ends[index].art],cap:ends[index].line,mood:'gold'}:chapters[index]
 const t=quiet?1550:final?6900:5600
 const box=el('cinema');el('top').inert=true;el('content').inert=true
 const insert=final?[chapt.art[0],chapt.art[1]]:chapt.art
 for(let a of insert){primeArt(a);unlock(a)}
 box.innerHTML='<div class="shots"><img class="lit" alt="" src="'+artUrl(insert[0])+'"><img alt="" src="'+artUrl(insert[1])+'"></div><canvas id="filmCanvas"></canvas><div class="filmcap"><div class="ink">'+(final?'Our ending':'Chapter '+['One','Two','Three','Four','Five'][index])+'</div><h2>'+chapt.name+'</h2><p>'+chapt.cap+'</p></div><button class="skip" data-act="skip">跳过</button><div class="filmbar"></div>'
 box.hidden=false;fit()
 if(['lab','pair','hall','home'].includes(insert[1]))box.querySelector('.shots').classList.add('duo')
 const second=box.querySelectorAll('img')[1]
 film={index,final,quiet,box,t,start:performance.now(),done,second,chapt}
 if(!quiet)box.querySelector('.filmbar').animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:t,fill:'both'})
}
function stopFilm(finish=true){
 const f=film;if(!f)return;film=null;el('cinema').hidden=true;el('cinema').innerHTML=''
 el('top').inert=false;el('content').inert=false;if(finish)f.done()
}
function renderFilm(t){
 let f=film;if(!f)return
 let r=(t-f.start)/f.t
 if(r>=1)return stopFilm(true)
 let c=el('filmCanvas').getContext('2d')
 c.clearRect(0,0,cw,ch);c.save()
 if(r>.37)f.second.classList.add('lit')
 if(!f.quiet){
  if(f.final||f.index===0||f.index===4){
   c.globalAlpha=f.final?cap(1-(r-.46)*4):cap(1-Math.abs(r-.4)*4.1)*.97
   if(c.globalAlpha>.002)sea(c,r*6.7);c.globalAlpha=1
  }
  if(f.final&&f.index>1)for(let k=0;k<3;k++)burst(c,r*6.9,k)
  drawSky(c,t/1000,f.chapt.mood,true)
  const flash=cap(1-Math.abs(r-.46)*14)*.39
  if(flash)radial(c,cw*.5,ch*.34,Math.max(cw,ch)*.8,'rgba(255,211,159,'+flash+')','#ffa87200')
 }
 let g=c.createLinearGradient(0,ch*.25,0,ch*.965);g.addColorStop(0,'#05091c00');g.addColorStop(.82,'#040917cc');g.addColorStop(1,'#050917f9')
 c.fillStyle=g;c.fillRect(0,0,cw,ch);c.restore()
}
