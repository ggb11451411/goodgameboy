'use strict';
const canvas=$('scene'),g=canvas.getContext('2d'),frame=window.GGBFrameBudget?.()||{sample:()=>false,scale:1,reset(){}};
const artFiles=['court','choir',...range(6).map(i=>'r'+i)];
let loaded=false,images=[],sprites=[],scale=1,ox=0,oy=0,ratio=1,portrait=false;
const crop=[
[1,0,252,292],[298,8,287,276],[608,17,335,266],[946,15,308,268],
[0,295,280,304],[303,324,311,247],[619,284,308,300],[937,285,307,313],
[0,602,295,263],[298,577,317,293],[600,583,322,281],[927,600,327,258],
[0,866,310,380],[314,868,277,374],[591,867,309,375],[901,864,353,390]];
async function loadArt(){
 images=await Promise.all(artFiles.map(file=>new Promise((ok,no)=>{let im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src=file+'.webp'})));
 for(let i=0;i<32;i++){
  let [x,y,w,h]=crop[i]||[Math.floor(i%4*313.5),Math.floor(((i-16)>>2)*313.5),313,313];
  let el=document.createElement('canvas');el.width=w;el.height=h;
  let ctx=el.getContext('2d');ctx.drawImage(images[i>>4],x,y,w,h,0,0,w,h);
  ctx.globalCompositeOperation='destination-out';
  if(i===11)ctx.fillRect(0,54,22,22);
  if(i===10)ctx.fillRect(0,0,40,96);
  if(i===6)ctx.fillRect(83,290,94,13);
  sprites[i]=el
 }
 loaded=true
}
// Keeper art is optional on an interrupted connection. The existing atlas
// remains usable if this sheet fails to arrive.
const keeperArt=new Image();
const keeperCrops=[
 [5,0,221,293],[310,0,272,292],[624,10,342,282],[946,60,308,231],
 [0,304,292,316],[304,305,320,318],[626,308,333,306],[976,309,268,312],
 [0,623,293,287],[310,625,281,289],[644,623,290,282],[951,625,285,290],
 [0,915,302,330],[304,946,320,265],[632,909,276,335],[937,921,317,324]
];
function keeperFrame(id,pose=0){return 32+(id===1?pose:id===0?4:3+id)}
keeperArt.onload=()=>{
 keeperCrops.forEach(([x,y,w,h],j)=>{
  let c=document.createElement('canvas');c.width=w;c.height=h;
  c.getContext('2d').drawImage(keeperArt,x,y,w,h,0,0,w,h);sprites[32+j]=c
 })
};
keeperArt.src='keepers.webp';
const ready=loadArt().catch(()=>{loaded=false});
function resize(){
 portrait=innerHeight>innerWidth*1.12;
 ratio=db.quality===2?1:Math.min(devicePixelRatio||1,db.quality===1?3:2.5)*(db.quality===0?frame.scale:1);
 canvas.width=Math.round(innerWidth*ratio);canvas.height=Math.round(innerHeight*ratio);
 scale=portrait?Math.min(innerWidth/692,innerHeight*.57/608):Math.min(innerWidth/1080,innerHeight/608);
 ox=(innerWidth-1080*scale)/2;oy=(innerHeight*(portrait?.72:1)-608*scale)/2
}
resize();addEventListener('resize',resize);
function oval(x,y,r,c,w=0,h=r){g.beginPath();g.ellipse(x,y,r,h,0,0,tau);if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}}
function beam(x,y,u,v,c,w){g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
function gem(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.moveTo(x,y-h);g.lineTo(x+w,y);g.lineTo(x,y+h);g.lineTo(x-w,y);g.fill()}
function glow(x,y,r,c){let m=g.createRadialGradient(x,y,0,x,y,r);m.addColorStop(0,c+'91');m.addColorStop(1,c+'00');oval(x,y,r,m)}
function ink(s,x,y,size,c,weight='bold',align='center'){
 g.font=weight+' '+size+'px Georgia,"Songti SC","Noto Serif CJK SC","Noto Serif CJK JP",serif';g.textAlign=align;g.fillStyle=c;g.strokeStyle='#100c0cbd';g.lineWidth=3;g.lineJoin='round';g.strokeText(s,x,y);g.fillText(s,x,y)
}
function sprite(idx,x,y,h,look,angle=0){
 const el=sprites[idx];if(!el)return;
 let w=el.width/el.height*h;
 g.save();g.translate(x,y);g.rotate(angle);g.scale(look,1);g.drawImage(el,-w*.5,-h,w,h);g.restore()
}
function weapon(){
 let w=R.w,c=hero[7],swing=P.swing>0,f=P.look;
 g.save();g.translate(P.x+13*f,P.y-30);
 g.rotate(swing?P.a+((.53-P.swing/.21)*P.turn*1.78||0):f>0?-.94:pi+.94);
 let len=[59,99,36,63,37,30,24,85][w];
 beam(-14,0,len,0,'#39251b',6);beam(-15,0,len,0,'#e6b264',2);
 if(w===2){g.strokeStyle=c;g.lineWidth=3;g.beginPath();g.arc(-11,0,36,-1.12,1.12);g.stroke();beam(5,-32,5,32,'#ead3a7',1)}
 else if(w===3||w===7){g.fillStyle=c;g.beginPath();g.moveTo(len-16,-24);g.quadraticCurveTo(len+37,0,len-8,w===7?63:25);g.lineTo(len-5,3);g.fill()}
 else if(w===5){glow(25,0,33,c);gem(25,0,11,8,c)}
 else if(w===6)gem(15,0,17,11,c);
 else{beam(6,-11,6,11,'#ffcc68',3);g.fillStyle=c;g.beginPath();g.moveTo(7,-4);g.lineTo(len,0);g.lineTo(7,4);g.closePath();g.fill();beam(9,-2,len,0,'#fff',1.6)}
 g.restore()
}
function unit(e){
 let player=e===P,idx=player?P.swing>0?2:P.walk||P.dash>0?1:0:e.sprite,h=player?P.swing>0?70:79:e.boss?140:e.heavy?94:e.node?42:67;
 if([5,8,11,25].includes(idx))h*=.77;
 if(e.boss&&sprites[keeperFrame(e.ref)]){
  const pose=e.ref===1?(e.hp<=0||e.broken>0?3:e.attack>0?2:e.walk?1:0):0;
  idx=keeperFrame(e.ref,pose);h=pose===3?103:e.ref===3?149:e.ref===10?124:143
 }
 let lift=e.walk?Math.abs(sin(e.step))*4:sin(clock*3+e.x)*1.8;
 g.save();g.translate(e.x,e.y);
 oval(0,1,h*.39,'#0009',0,h*.12);
 if(e.emblem)emblem(e);
 else if(e.node){glow(0,-21,47,'#f34e2f');gem(0,-26,18,29,'#9b242b');gem(0,-26,13,27,'#ff7454');gem(-3,-27,6,22,'#ffe893')}
 else{
  if(e.boss||e.heavy||e.tag){
   oval(0,0,h*.41,e.tag?'#ffcd53':'#e46533',1.7,h*.16);glow(0,-h*.48,h*.72,e.phase?'#ff462a':'#d39644')
  }
  if(player){
   oval(0,0,31,'#f7d59f',1.5,11);
   if(P.shield>0||P.dash>0||P.fury>0){let c=P.fury>0?'#ffae46':'#8aeaff';glow(0,-32,78,c);oval(0,-35,44,c,1.6)}
   gem(0,-94+sin(clock*4)*3,5,8,'#fff4bc')
  }
  if(e.dive>0)g.globalAlpha=.38;
  if(e.blink>0||player&&P.inv>0&&flash>0)g.globalAlpha=.61;
  if(e.chill>0)glow(0,-30,56,'#67ceff');
  if(!player&&e.attack>0)glow(0,-h*.62,h*.6,'#ff4d25');
  sprite(idx,player?e.look*(idx===2?-15:idx===1?-7:-3):0,-lift,h,e.look,e.walk?.051*sin(e.step):e.attack>0?-.11*e.look:0);
  g.globalAlpha=1;
  if(e.burn>0||e.poison>0||e.mark>0){let c=e.burn>0?'#ff7732':e.mark>0?'#ffdb5c':'#a7ed58';glow(0,-10,33,c);for(let i=0;i<4;i++)gem(15*sin(clock*6+i*2),-7-(clock*56+i*14)%49,2,5,c)}
  if(e.stun>.15)ink('✦',0,-h-12,20,'#ffd069')
 }
 if(!player&&!e.boss){
  let w=e.heavy?73:47,y=-h-11;
  if(e.heavy||e.tag)ink((e.tag?'◆ ':'')+L(e.name),0,y-6,14,'#ffcf76');
  g.fillStyle='#0b0809';g.fillRect(-w/2-1,y-1,w+2,6);g.fillStyle=e.tag?'#ffd164':e.heavy?'#ed9854':'#f0654d';g.fillRect(-w/2,y,w*clamp(e.hp/e.max,0,1),4);
  if(e.attack>0)gem(0,y+11,4,7,'#ffac67')
 }
 if(!player)guardVisual(e,h);
 if(player&&(P.bank||P.guardTime>0||P.reply>0)){
  const c=P.reply>0?'#81ffef':'#ffdc7f';
  glow(0,-39,60,c);oval(0,-39,46+4*sin(clock*12),c,2.7);
  if(P.reply>0)gem(0,-94,7,12,c)
 }
 g.restore();if(player)weapon()
}
function cover(q){
 let {x,y,hp}=q;if(hp<=0)return;
 oval(x,y+1,35,'#000a',0,15);
 if(hp===1){glow(x,y-23,46,'#ff9838');gem(x,y-21,15,29,'#9a552b');gem(x-2,y-21,7,21,'#ffc464');return}
 for(let i=0;i<5;i++){let r=[32,26,22,24,28][i],t=y-[3,10,30,49,55][i];g.fillStyle='#141415';g.fillRect(x-r,t,r*2,9);oval(x,t+7,r,'#151418',0,r*.39);oval(x,t,r,'#535058',0,r*.39);oval(x,t,r,'#aa906e',1,r*.39);if(i===1){let m=g.createLinearGradient(x-21,0,x+21,0);for(let j=0;j<8;j++)m.addColorStop(j/7,j%2?'#39373b':'#181921');g.fillStyle=m;g.fillRect(x-21,y-52,42,41)}}
 oval(x,y-55,19,'#222126',0,7);gem(x,y-61,3,7,colors[Z])
}
function telegraph(o){
 const t=1-o.t/o.d;
 g.save();g.translate(o.x,o.y);
 g.fillStyle=o.core?'#5f102b5c':'#fa352233';g.strokeStyle=t>.74?'#ffb56c':'#ff684b';g.lineWidth=2;
 if(o.amber){g.strokeStyle=t>.62?'#fff2ad':'#edb74c';g.fillStyle='#ffc4413a';g.lineWidth=3}
 if(o.line){
  g.rotate(o.a);g.fillRect(0,-o.r,o.len,o.r*2);g.strokeRect(0,-o.r,o.len,o.r*2);
  g.fillStyle=o.amber?'#ffe2744a':'#ff67484f';g.fillRect(0,-o.r*t,o.len,o.r*2*t);
  for(let x=22;x<o.len;x+=46){beam(x-7,-5,x,0,'#ffb68eae',1.6);beam(x-7,5,x,0,'#ffb68eae',1.6)}
 }else{
  g.beginPath();g.arc(0,0,o.r,0,tau);if(o.inner){g.moveTo(o.inner,0);g.arc(0,0,o.inner,0,tau,true)}g.fill();g.stroke();
  oval(0,0,(o.inner||0)+(o.r-(o.inner||0))*t,'#ffb98e',1.5);
  if(!o.inner)gem(0,0,4,7,'#ffab76')
 }
 g.restore()
}
function drawEffect(b){
 let k=1-b.t/b.d,c=b.c,r=b.r||0;
 g.save();g.translate(b.x,b.y);g.globalAlpha=Math.min(1,2.2*(1-k));
 switch(b.kind){
 case 'dust':{g.rotate(b.a);let x=b.speed*b.d*(1-(1-k)**2);beam(x,0,x+12*(1-k),0,c,2.4);break}
 case 'echo':g.globalAlpha=.28*(1-k);sprite(1,0,0,78,b.look);break;
 case 'ray':{let x=b.b.x-b.x,y=b.b.y-b.y;g.beginPath();g.moveTo(0,-28);for(let i=1;i<7;i++)g.lineTo(x*i/7+b.jit[i],-28+y*i/7+b.jit[i-1]);g.lineTo(x,y-28);g.lineWidth=8;g.strokeStyle=c+'66';g.stroke();g.strokeStyle=c;g.lineWidth=3;g.stroke();g.strokeStyle='#fff';g.lineWidth=1;g.stroke();break}
 case 'ring':oval(0,0,r*(1-(1-k)**3),c,2.8*(1-k)+.4);break;
 case 'text':ink(b.s,0,-(b.big?23:0)-43*Math.sqrt(k),b.big?28+7*(1-k)**7:18,c);break;
 case 'thrust':g.rotate(b.a);beam(10,0,r,0,c,6);gem(r,0,33,9,'#fff');break;
 case 'line':g.rotate(b.a);g.fillStyle=c+'77';g.fillRect(0,-r,b.len,r*2);beam(0,0,b.len,0,c,6);break;
 case 'rain':beam(-22*(1-k),-133*(1-k),5-22*(1-k),28-133*(1-k),c,3);break;
 case 'sun':glow(0,0,r,c);gem(0,0,r*(1-k)*.26,420,c+'ba');oval(0,0,r*k,'#ffedbe',3);break;
 case 'arc':{
  g.translate(0,-20);g.rotate(b.a);
  let radius=r*(.7+.3*(1-(1-k)**3)),w=b.w;
  for(let j=0;j<4;j++){
   g.beginPath();g.arc(0,0,radius-j*6,-w,w);g.strokeStyle=j===0?'#fff9dc':c+['ff','ee','82','38'][j];g.lineWidth=j?7:2.6;g.stroke()
  }
  g.beginPath();g.moveTo(0,0);g.arc(0,0,radius,-w,w);g.fillStyle=c+'26';g.fill();break}
 }
 g.restore()
}
function draw(){
 g.setTransform(ratio,0,0,ratio,0,0);
 let W=innerWidth,H=innerHeight;
 const [top,vh]=viewPort();
 g.fillStyle='#09090a';g.fillRect(0,0,W,H);
 g.save();
 g.beginPath();g.rect(0,top,W,vh);g.clip();
 const s=db.shake?rumble:0;
 g.translate(ox+(Math.random()-.5)*s,oy+(Math.random()-.5)*s);g.scale(scale,scale);
 drawGround(W,H);
 g.fillStyle='#05030721';g.fillRect(0,0,land?land.width:1080,land?land.height:608);
 for(let i=0;i<36;i++)gem((i*137+clock*7)%(land?.width||1080),(land?.height||605)-((i*77+clock*(10+i%18))%(land?.height||596)),1,2,colors[Z]+'70');
 for(let o of fields){oval(o.x,o.y,o.r,o.c+'30');oval(o.x,o.y,o.r,o.c,1.4);oval(o.x,o.y,o.r*(.8+.13*sin(elapsed*6)),o.c+'9b',1)}
 if(altar){
  let {x,y}=altar,c=colors[Z],r=32+Math.sin(clock*3)*2;
  glow(x,y,52,c);oval(x,y,r,c,1.7,r*.57);oval(x,y,r-4,c,1,r*.57-4);
  gem(x,y-12,8,16,c);gem(x,y-12,4,10,'#fff1c5');
  if(dist(P,altar)<142)ink(L('闪避触发|Dash')+' · '+L(shrines[Z]).split(' · ')[1],x,y+39,17,c)
 }
 Fragments.draw();cargoDraw();drawWard();for(let o of warnings)if(!o.cancel)telegraph(o);
 for(let b of fx)if(b.kind==='echo')drawEffect(b);
 if(cleared&&boss?.ref===1){
  g.save();g.globalAlpha=clamp((1.2-endTime)*2.4,0,1);unit(boss);g.restore()
 }
 for(let e of [...rocks,...foes,P].sort((a,b)=>a.y-b.y))if(e.r===23&&!e.node)cover(e);else unit(e);
 for(let b of shots){
  g.save();g.translate(b.x,b.y-10);g.rotate(b.a);let c=b.amber?'#ffcb4a':b.c;
  if(b.amber){glow(0,0,22,c);oval(0,0,15,'#ffe485',2)}
  if(b.disc||b.wave){g.beginPath();g.arc(0,0,b.r,b.disc?0:-1.72,b.disc?tau:1.72);g.strokeStyle=c;g.lineWidth=7;g.stroke()}
  else if(b.arrow){beam(-34,0,6,0,c,3);gem(0,0,15,5,c)}
  else{beam(-19,0,0,0,c+'99',5);oval(0,0,b.r+2,'#220a08');oval(0,0,b.r,c);oval(0,0,b.r*.57,'#fff1ca')}
  g.restore()
 }
 for(let b of fx)if(b.kind!=='echo')drawEffect(b);
 g.restore();
 if(land){
  if(portrait){const shade=g.createLinearGradient(0,top+vh-76,0,top+vh);shade.addColorStop(0,'#08080b00');shade.addColorStop(1,'#08080bef');g.fillStyle=shade;g.fillRect(0,top+vh-76,W,77)}
  radar(W,H,top,vh)
 }
 guideEdges(W,H,top,vh);
 if(flash>0&&db.shake){g.fillStyle='rgba(197,29,12,'+flash*.7+')';g.fillRect(0,0,W,H)}
 const mid=W*.5,unitSize=Math.max(.68,Math.min(1.35,scale)),base=oy+scale*608;
 if(boss&&boss.hp>0){
  let w=Math.min(W*(portrait?.68:.38),510*unitSize),y=base-32*unitSize;
  ink(L(boss.name)+(boss.phase?'   II':''),mid,y-8,18*unitSize,'#ffe0ac');
  g.fillStyle='#271012';g.fillRect(mid-w/2,y,w,7);g.fillStyle='#d4392b';g.fillRect(mid-w/2,y,w*boss.hp/boss.max,7);g.strokeStyle='#b59663';g.lineWidth=1;g.strokeRect(mid-w/2,y,w,7);gem(mid,y+3,3,6,'#ffc983');
  g.fillStyle='#182436';g.fillRect(mid-w/2,y+10,w,4);g.fillStyle='#97dcff';g.fillRect(mid-w/2,y+10,w*boss.poise/boss.resolveMax,4)
 }
 if(chain>=3){let x=portrait?32:W*.104,y=top+vh*(portrait?.2:.35);ink(chain+' ×',x,y,27*unitSize,'#ffdaa1');ink('×'+(1+.007*Math.min(chain,40)).toFixed(2),x,y+19*unitSize,15*unitSize,'#faf1ce')}
 if(tipTime>0){let y=land?top+(portrait?30:Math.max(77,vh*.18)):oy+scale*(boss?.ref===1?156:124);g.globalAlpha=Math.min(1,tipTime*3);ink(tip,mid,y,22*unitSize,'#ffe8b9');g.globalAlpha=1}
 hud()
}
let audio,master,noise,lastNotes={},beat=0,beatAt=0;
function audioStart(){
 if(!db.sound)return;
 try{
  if(!audio){
   audio=new (window.AudioContext||window.webkitAudioContext)();master=audio.createGain();master.gain.value=.46;master.connect(audio.destination);noise=audio.createBuffer(1,audio.sampleRate*.5,audio.sampleRate);
   let data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  }
  if(audio.state==='suspended')audio.resume().catch(()=>{})
 }catch{}
}
function note(freq,end,vol,d,type='sine',delay=0){
 if(!audio||!db.sound)return;
 let at=audio.currentTime+delay,gain=audio.createGain(),o;
 if(type==='noise'){o=audio.createBufferSource();o.buffer=noise;let f=audio.createBiquadFilter();f.type='lowpass';f.frequency.value=freq;f.frequency.exponentialRampToValueAtTime(end,at+d);o.connect(f).connect(gain)}
 else{o=audio.createOscillator();o.type=type;o.frequency.setValueAtTime(freq,at);o.frequency.exponentialRampToValueAtTime(end,at+d);o.connect(gain)}
 gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(vol,at+Math.min(.03,d*.09));gain.gain.exponentialRampToValueAtTime(.0001,at+d);
 gain.connect(master);o.start(at);o.stop(at+d+.01)
}
function tone(t){
 if(!audio||!db.sound||lastNotes[t]>audio.currentTime)return;lastNotes[t]=audio.currentTime+.05;
 const metal=(f,v)=>{note(f,f*.92,v,.42);note(f*2.73,f*2.61,v*.35,.24)};
 switch(t){
 case 'strike':case 'crit':note(174,35,.47,.18,'triangle');note(3500,191,.32,.13,'noise');metal(t==='crit'?919:448,.086);break;
 case 'dash':case 'cut':case 'shot':note(450,4200,t==='dash'?.14:.19,.17,'noise');note(272,64,.12,.12,'triangle');break;
 case 'perfect':metal(1180,.16);metal(688,.19);break;
 case 'win':note(294,294,.18,.95);note(440,440,.16,.92,'sine',.12);metal(587,.09);break;
 case 'hurt':case 'wrath':case 'art':case 'death':note(113,25,.65,.68,'triangle');note(1950,64,.46,.45,'noise');if(t!=='hurt')metal(t==='death'?111:278,.12);break;
 default:metal(640,.08)
 }
}
function score(){
 if(!audio||!db.sound||audio.currentTime<beatAt||mode!=='battle'||document.hidden)return;
 let root=[73.42,65.41,55,82.4,61.74,49][Z]*[1,1,.84,.75][(beat>>3)%4],f=root*[1,2,1.5,2.38,1,2,1.5,1.33][beat%8];
 beatAt=audio.currentTime+(boss?.28:.36);
 if(beat%2===0)note(100,36,.26,.3);
 if(beat%4===0)note(root,root*.994,.13,2.4,'triangle');
 if(beat%3===0)note(f*3,f*3,.048,1.21);
 if(boss)note(900,69,.049,.17,'noise');beat++
}
