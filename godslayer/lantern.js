'use strict';
// The cutaways are animated on a 384 x 192 pixel stage. The frame clock
// is independent of the fight. No game random numbers are consumed here.
const Lantern=(()=>{
 const W=384,H=192,black='#090812',ink='#141021',ochre='#bc7047',amber='#ffbc60',cream='#fff0b0',ice='#98e7fc',wine='#81223a',red='#ff4944';
 const sat=n=>Math.min(1,Math.max(0,n)),smooth=n=>(n=sat(n),n*n*(3-2*n)),rnd=n=>((Math.sin(n*326.8+42)*7823)%1+1)%1;
 const index=id=>id===1?['mother',0]:id<5?['undertow',id? id-1:0]:id<9?['exile',id-5]:['meridian',id-9];
 function paint(g,id,after,time,ending,img,chapel=null){
  const t=Math.floor(time*15)/15,beat=Math.floor(t/4),u=t%4/4,ok=ending===1,mother=id===1;
  g.save();g.imageSmoothingEnabled=false;
  function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
  function line(x,y,a,b,c,w=1){
   let n=Math.max(1,Math.ceil(Math.max(Math.abs(a-x),Math.abs(b-y))));
   for(let j=0;j<=n;j++)box(x+(a-x)*j/n,y+(b-y)*j/n,w,w,c)
  }
  function oval(x,y,w,h,c){
   h=Math.ceil(h);if(!h)return;
   for(let j=-h;j<=h;j++){let n=Math.round(w*Math.sqrt(1-(j/h)**2));box(x-n,y+j,n*2+1,1,c)}
  }
  function poly(coords,c){
   g.beginPath();coords.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](Math.round(x),Math.round(y)));g.closePath();g.fillStyle=c;g.fill()
  }
  function halo(x,y,r,c,p=.6){
   let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,c+'00');
   g.save();g.globalCompositeOperation='lighter';g.globalAlpha=p;box(x-r,y-r,r*2,r*2,a);g.restore()
  }
  function spark(x,y,c=cream,size=3){
   box(x-size,y,2*size+1,1,c);box(x,y-size,1,2*size+1,c);box(x-1,y-1,3,3,c)
  }
  function flame(x,y,k=0){
   let j=Math.sin(t*11+k)*2;
   halo(x,y,39+j*2,'#fe7824',.47);oval(x,y,3,5,amber);
   poly([[x-3,y-2],[x+j,y-12-j],[x+4,y]],amber);oval(x-1,y,1,3,cream)
  }
  function cloth(x,y,s,face=false){
   g.save();g.translate(Math.round(x),Math.round(y));g.scale(s,s);
   let f=face?1:-1;
   poly([[-10,15],[-18,27],[-23,74],[21,74],[15,23],[9,15]],black);
   poly([[-13,20],[-19,29],[-21,60],[-13,39],[-6,26],[11,20],[13,15]],'#5e2235');
   oval(0,0,15,18,black);oval(-1,-5,15,15,'#332034');oval(0,-3,15,15,ink);
   oval(f*4,1,10,12,'#432332');oval(f*5,0,9,11,'#bd7050');
   poly([[-15,1],[-14,-12],[-5,-18],[8,-16],[14,-10],[13,1],[9,-5],[6,0],[2,-6],[-2,0],[-5,-3],[-9,3],[-12,14]],ink);
   let blink=(t+(face?1.2:0))%2.9<.2;
   for(let n of [-3,4]){
    let a=n+5*f;box(a,1,2,blink?1:3,black);if(!blink)box(a,1,1,1,cream)
   }
   box(5*f,7,3,1,'#592527');line(-12,-12,-3,-18,ochre);line(-3,-18,6,-17,amber);
   if(face){box(10,26,18,7,'#8c4033');oval(25,26,4,4,'#f19a55');box(27,9,2,33,black);box(22,11,11,10,amber);flame(27,13)}
   g.restore()
  }
  function backdrop(c=ochre){
   box(0,0,W,H,black);halo(194,94,200,c,.38);
   for(let n=0;n<240;n++)box(rnd(n)*W,rnd(n+100)*H,1+n%3,1,'#fff1d012')
  }
  function alcove(){
   const p=after?smooth((t-4)/2.8):1-smooth((t-8)/3.5);
   let w=chapel!=null?51+chapel*14:after?14+(ok?95:ending===2?63:45)*p:17+78*p;
   backdrop('#954325');box(76,0,232,H,'#321922');
   for(let j=0;j<6;j++){
    let x=87+j*39;box(x,0,8,181,ink);box(x+1,3,1,168,ochre);
    if(j%2===1){box(x-15,0,29,112,'#48222b');box(x-2,0,3,113,ink);box(x-18,47,34,3,ink)}
   }
   for(let j=0;j<9;j++){let y=172+j*3;box(0,y,W,2,j%2?'#5e3430':'#321727')}
   halo(190,108,122,'#f98233');box(154,87,7,71,ink);flame(157,82);
   let walk=after&&ok?smooth((t-5.1)/2.5):0,step=Math.floor(t*6)%2;
   if(chapel!=null){
    if(chapel<2)cloth(170+9*chapel,104,1.31,true);
    if(chapel===0)cloth(216,113,1.14);
    if(chapel===2){box(196,134,6,39,ochre);flame(199,130,3)}
   }else{
    cloth(176-29*walk,105+19*walk+step*(walk>0?3:0),1.18,true);
   cloth(213+18*walk,118+20*walk+(1-step)*(walk>0?3:0),1.04)
   }
   if(after){let arm=Math.sin((t-4)*2)*5;line(206,150,197-arm,137,'#612634',5);oval(197-arm,135,3,4,'#d99261')}
   for(let side of [-1,1]){
    let x=192+side*w;box(side<0?x-330:x,0,330,H,'#110e19');
    for(let i=0;i<8;i++){
     let a=x+side*(i*31+1);box(a,0,side*28,H,i%2?'#21141d':'#1a121b');box(a+side*2,0,1,H,'#4b2830');
     for(let j=0;j<9;j++)box(a+side*(5+rnd(i+j)*23),rnd(100+i+7*j)*H,1,12+13*rnd(5*j),'#0a091047')
    }
    for(let y of [27,132]){
     box(x,y,side*280,13,black);box(x,y+1,side*222,1,'#57333a');
     for(let j=0;j<7;j++){oval(x+side*(13+30*j),y+6,3,3,'#473039');box(x+side*(12+30*j),y+4,2,1,ochre)}
    }
    box(x,0,2,H,ochre);box(x-side,43,1,105,amber);halo(x,102,52,'#f86f27',.22)
   }
   if(chapel!=null)return;
   if(!after){
    let y=198-89*smooth((t-8.2)/1.46);
    // Roll of names unrolled in the executioner's hands.
    box(114,y+4,155,92,ink);box(118,y,148,96,'#855735');box(124,y+2,136,86,'#bf8950');
    for(let j=0;j<7;j++)for(let k=0;k<10;k++)box(138+k*9,y+9+j*10,2+5*rnd(k+j),2+rnd(k+j*4)*3,'#583129');
    box(116,y-2,152,6,'#e8ad64');box(112,y-3,5,9,ochre);box(267,y-3,5,9,ochre);
    let n=9+Math.min(5,Math.floor(smooth((t-9.2)/2.1)*6))*10;
    line(136,y+n+4,226,y+n+4,wine,2);
    for(let j=0;j<4;j++){let x=96+j*7;box(x,y+32-4*j,15,60,'#201826');box(x+1,y+32-4*j,14,2,'#9a7880')}
    poly([[238,y+n],[288,y+n+11],[345,215],[267,208]],ink);line(238,y+n,283,y+n+10,'#d7a887',2);
    oval(239,y+n,4,5,'#452935')
   }else{
    // A child's hand keeps the loose end stretched if we left a voice behind.
    for(let j=0;j<2;j++){
     let drop=ok||ending===2&&j===0?smooth((t-4.5-j*.6)/2.55):0,prev;
     for(let x=0;x<=188;x+=2){
      let y=118+j*14+17*Math.sin(x/62.0)+Math.sin(t*6+x*.075)*2+105*drop*(1-x/310);
      if(prev)line(prev[0],prev[1],x,y,'#d72d35',2);prev=[x,y]
     }
    }
   }
  }
  function bell(x,y,a,s=1){
   g.save();g.translate(Math.round(x),Math.round(y));g.rotate(a);g.scale(s,s);
   box(-5,-32,10,42,ochre);oval(0,2,12,12,amber);oval(0,2,8,7,black);
   poly([[-6,10],[-25,21],[-33,63],[-47,78],[47,78],[33,63],[25,21],[6,10]],ochre);
   poly([[3,11],[-12,28],[-15,57],[-26,72],[38,72],[30,56],[24,22]],'#67302b');
   line(-29,56,-22,26,cream,3);line(-22,25,-10,17,amber,2);
   box(-31,56,62,4,amber);box(-46,75,91,4,cream);oval(0,80,47,7,amber);oval(0,81,43,5,black);
   line(0,79,-a*30,90,ochre,4);oval(-a*30,91,7,7,amber);
   g.restore()
  }
  function boat(x,y,dir){
   poly([[x-42,y],[x+41,y],[x+29,y+13],[x-30,y+11]],'#763c2c');
   box(x-40,y,82,2,amber);box(x-33,y+6,65,3,'#392334');
   for(let j=-2;j<3;j++){
    let a=x+12*j;oval(a,y-9,4,5,ink);box(a-4,y-5,9,5,black);box(a-3,y-13,6,1,ochre);
    line(a,y-4,a+13*dir*Math.sin(t*4),y+19,ochre,2)
   }
  }
  function wings(x,y,sz,c,kind){
   const w=sz*(.22+.75*Math.abs(Math.sin(t*7+x*.027)));
   if(kind){line(x-w,y-3,x,y+1,c);line(x,y+1,x+w,y-4,c);return}
   for(let k of [-1,1]){oval(x+k*w,y-sz/2,w,sz*.77,c);oval(x+k*w*.7,y+sz*.37,w*.65,sz*.43,c)}
   box(x-1,y-sz*.5,2,sz*1.1,ink)
  }
  function cut(){
   const a=smooth(u),v=smooth(2*u-.65),d=u*4;
   // Each outcome has a moving consequence before the final wide shot.
   backdrop([ochre,wine,'#335b85','#1683b2',ochre,ochre,'#bd4a79','#23a790','#4961da',ochre,wine,ochre,'#5490bc'][id]);
   if(id!==1&&img){
    g.save();g.globalAlpha=after?.39:.29;cel(after?2:0,1.12+.04*a);g.restore();
    box(0,0,W,H,'#0b0a15'+'4d')
   }
   switch(id){
    case 0:
     for(let x of [72,312]){box(x-16,0,32,H,'#281925');box(x-14,0,2,H,ochre);box(x-22,136,44,10,'#4b3030');box(x-6,91,12,45,cream);flame(x,84)}
     let swing=Math.sin(d*3.1)*.57*(1-smooth(u*4-2.75));
     if(after)swing=ok?0:.25*Math.cos(t*5)*(1-u);
     bell(192,18,swing,1.39);
     if(after){
      for(let k=0;k<2;k++){
       let x=ok?70+d*89+14*k:147+19*k,y=167+(ok?5*Math.cos(t*8+3*k):0);
       box(x,y,19,6,black);box(x+4,y-8,10,10,wine);box(x+2,y,11,2,ochre);
       line(x+9,y-7,x+3,y-2,amber);line(x+3,y-7,x+9,y-2,amber);
       if(!ok)line(x+1,y-7,x-60,y+2,ochre)
      }
     }
     for(let i=0;i<2;i++){
      let r=(t+i*.8)%1.6/1.6;
      if(u<.76){g.strokeStyle='#ffbd5960';g.lineWidth=2;g.beginPath();g.ellipse(192,138,39+160*r,18+54*r,0,0,Math.PI*2);g.stroke()}
     }break;
    case 1:alcove();break;
    case 2:{
     let x=after?(ok?219+118*a:260-72*a):310-33*v,y=101+6*Math.sin(d*2)+(after?(ok?0:121*a):25*v);
     for(let i=0;i<13;i++){
      for(let j=0;j<W;j+=6){box(j,108+i*7+Math.sin(.073*j+i*3+d)*5,6,10,i%2?'#182338':'#25324b');if(rnd(j+i)>.5)box(j,108+i*7+Math.sin(.073*j+i*3+d)*5,7,1,'#6295a8')}
     }
     poly([[0,61+73*a],[91,98+69*a],[74,141+69*a],[0,170+73*a]],black);
     for(let j=0;j<3;j++)box(j*19+9,96+j*7+73*a,8,5,amber);
     let mid=152+15*Math.sin(d);
     if(after&&ok){
      line(71,105+69*a,150-102*a,104+95*a,ochre,3);line(151+107*a,104+65*a,x-40,y,amber,3);
      if(u<.18)spark(153,104,cream,5)
     }else{
     for(let j=0;j<3;j++)line(71,105+69*a+j, x-40,y+j*2,j===0?cream:ochre,2);
     for(let j=0;j<13;j++)line(mid,112+34*a,mid+4+j,115+34*a+Math.sin(j+d)*j*1.5,amber);
      }boat(x,y,1);break}
    case 3:
     for(let i=0;i<13;i++){
      let x=i*32-13,y=116+rnd(i)*42+(after?ok?-45-69*a:95*a:-58*a);
      box(x,y,36,142,'#132039');poly([[x-4,y],[x+17,y-23-12*rnd(i)],[x+38,y]],black);
      for(let k=0;k<3;k++)for(let j=0;j<2;j++)box(x+5+j*14,y+4+k*18,5,8,i/16<u?amber:'#284660')
     }
     for(let j=0;j<54;j++){
      let x=rnd(j)*W+5*Math.sin(d*2+j),y=(218+rnd(j+14)*H-d*(32+j%23))%210;
      oval(x,y,3,3,'#60aace');oval(x,y,2,2,'#1b4c63');box(x-1,y-2,1,1,cream)
     }
     box(0,134,W,80,'#12547977');box(0,134,W,2,ice);break;
    case 4:{
     let n=after?.5*(1-a):(d*1.1)%1,y=12+59*(1-Math.abs(n*2-1))**2;
     poly([[73,122],[288,122],[249,144],[222,144],[244,201],[108,201],[131,151]],'#35242d');box(76,119,213,6,ochre);
     box(39,106,227,11,'#ed6727');box(39,104,229,5,cream);box(250,88,10,43,ochre);box(257,106,150,9,ink);
     box(165,y-3,220,12,ochre);box(118,y-42,86,78,black);box(123,y-37,66,68,'#5e4342');box(120,y+29,82,4,amber);
     if(after){
      if(ok){
       poly([[154,103],[171,103],[164,111],[178,119],[152,128],[164,145],[149,191],[141,191],[154,144],[140,126],[164,117]],black);
       for(let j=0;j<7;j++){let b=130+j*9;box(b+a*(j-3)*45,108+a*80*Math.sin(j+1),5,4,ochre)}
      }else{line(39,106,239,106,cream,4);spark(42+194*a,106,cream,6)}
     }
     if(n>.48&&n<.79){let p=(n-.48)/.31;halo(161,108,69*(1-p),'#ff8517');for(let j=0;j<38;j++)line(161+200*Math.cos(j)*p,108-Math.sin(j*9)*100*p+50*p*p,164+210*Math.cos(j)*p,105-Math.sin(j*9)*104*p+50*p*p,cream)}
     break}
    case 5:{
     for(let k=0;k<2;k++){
      let x=k?275:109;
      box(x-23,0,46,H,'#34202a');box(x-13,0,26,H,black);
      for(let j=0;j<12;j++){let y=(j*19+190-56*d%19)%211-10;box(x-4,y,8,9,amber);halo(x,y,18,'#ff570b',.48)}
      for(let i=0;i<10;i++){
       let angle=d*2*(after?1-a:1)+i*Math.PI/5;
       oval(x+42*Math.cos(angle),94+42*Math.sin(angle),9,9,ochre)
      }
      oval(x,94,43,43,ochre);oval(x,94,39,39,ink);oval(x,94,28,28,'#aa4120');oval(x,94,23,23,red);
      halo(x,93,60,'#ff6900');for(let n=-2;n<3;n++)flame(x+n*6,98+7*Math.sin(n+t*4),n)
     }
     if(after)for(let j=0;j<13;j++){
      let x=23+j*28;box(x,143,26,52,ink);poly([[x,144],[x+13,131],[x+27,144]],black);
      if(j<(ok?13*u:1)){box(x+11,150,6,8,cream);halo(x+14,154,21,amber)}
     }
     for(let i=0;i<5;i++){box(0,167+i*5,384,3,black);box(192,167+i*5,180*(1-a)*Math.sin(i),1,amber)}break}
    case 6:
     for(let i=0;i<5;i++){
      let x=36+78*i+Math.sin(d*2+i)*5,y=118-i%2*54-21*v,sz=23-v*9;
      if(after&&ok&&u>i*.07){
       let p=smooth((u-i*.07)*1.5);
       line(x,0,x,y-32-85*p,'#deadcb',1);
       wings(x+20*Math.sin(d*3+i),y-102*p,10,cream);
       for(let n=0;n<7;n++)line(x-19+n*6,y+13+n*4+127*p,x+Math.sin(n)*15,y+14+132*p,'#c08488');
       continue
      }
      line(x,0,x,y,'#e07b96',2);oval(x,y,sz,40,'#9e3f64');oval(x,y,sz-2,37,'#531e42');
      oval(x,y-13,7,8,ink);oval(x,y+7,9,17,ink);
      for(let j=0;j<18;j++){let b=j*3-27;line(x-sz*.78,y+b-v*3,x+sz*.78,y+b+9*Math.sin(j*6.8+d*1.5),j%2?'#e894a7':'#923953')}
      halo(x,y,37,'#fb5b8e',.22)
     }break;
    case 7:{
     for(let k=0;k<2;k++){let x=k?337:0;box(x,89,61,140,ink);box(x,88,61,4,'#6f8e66')}
     function path(x){return 80+Math.sin(x/85)*10+Math.sin((x-36)*Math.PI/300)*(6+22*a)}
     for(let x=35;x<341;x++){let y=path(x);box(x,y,1,11,ochre);box(x,y,1,5,cream);
      if(x%41===0){let dir=x<160?-1:1;line(x,y+4,x+18*dir,y-14,cream,3);line(x+18*dir,y-14,x+16*dir,y-27,amber,2);spark(x+16*dir,y-27)}
     }
     for(let i=0;i<3;i++){
      let x=(after?207+162*u:72+169*u)+i*48,y=path(x),s=Math.sin(t*10+i)*4;
      if(after&&!ok&&i<2)y+=186*a*a;
      if(after&&ok)for(let j=0;j<7;j++)if(u>j*.1)spark(52+j*39,path(52+j*39)-5,cream,4);
      line(x,y-16,x-3+s,y-3,black,3);line(x,y-16,x+3-s,y-3,black,3);
      oval(x,y-29+Math.abs(s)*.3,5,6,black);
      poly([[x-5,y-25],[x+5,y-25],[x+8,y-11],[x-12,y-10]],i===1?wine:ink);
      line(x+6,y-20,x+12,y-23,black,3);box(x+11,y-22,5,7,amber);halo(x+14,y-19,16,amber)
     }break}
    case 8:{
     let prev;
     for(let i=0;i<8;i++){
      let x=40+i*43,y=97+Math.sin(i*3.99)*39;
      if(i===4){
       if(after&&ok){if(u>.45)continue;y-=62+91*v}
       else y-=after?(1-v)*62:v*62;
       halo(x,y,35,after&&!ok?red:ice)
      }
      if(prev&&!(v>.25&&(i===4||i===5)))line(prev[0],prev[1],x,y,'#6f81da');
      spark(x,y,i===4?amber:cream,4+i%3);prev=[x,y]
     }
     for(let k of [-1,1]){
      let x=212+k*(110-98*v);line(x,0,x,192,ochre,3);box(x-4,69,10,50,ink);box(x-1,72,3,45,amber)
     }break}
    case 9:{
     let tilt=after?(ok?-1:1)*34*(1-a):Math.sin(d*3)*24*(1-u);
     box(188,18,8,H,ochre);box(189,17,2,H,cream);
     line(85,48-tilt,299,48+tilt,ochre,6);line(85,48-tilt,299,48+tilt,amber,2);oval(192,51,11,11,amber);oval(192,51,7,7,ink);
     for(let i of [-1,1]){
      let x=192+107*i,y=52+tilt*i;
      for(let j of [-1,1])line(x,y,x+38*j,y+83,cream);
      poly([[x-42,y+83],[x+42,y+83],[x+27,y+97],[x-27,y+97]],ochre);box(x-42,y+83,84,3,amber);
      if(i===-1){
       for(let j=0;j<2;j++){let h=y+69-(after?104*v:j?83*(1-v):0);oval(x+16*j-9,h,9,11,wine);oval(x+16*j,h-3,4,5,red);box(x+16*j-17,h+7,16,5,cream)}
      }else{
       if(after&&ok)y-=124*a;line(x-22,y+79,x+16,y+47,cream,2);for(let j=0;j<28;j++)line(x-15+j,y+73-j,x-13+j+8*Math.sin(j*.11),y+63-j,cream)
      }
     }break}
    case 10:
     halo(192,93,141,'#f96714');oval(192,93,52,52,amber);oval(192,93,47,47,cream);
     oval(after?(ok?192:192+126*a):120+71*a,94,after&&ok?52:47,after&&ok?52:47,black);
     for(let k of [-1,1]){
      for(let i=0;i<11;i++){
       let x=192+k*(4+i*17+(after&&ok?230*a:0));
       oval(x,93,10,i%2?8:4,ochre);oval(x,93,7,i%2?5:2,ink)
      }
      for(let j=0;j<3;j++){let x=141+j*53,y=94+k*(161-144*(after?1-v:v)+6*j);
       poly([[x-22,y+k*84],[x+23,y+k*89],[x+6,y+k*21],[x,y]],'#da7744');line(x,y,x-9,y+k*53,cream,2)}
     }break;
    case 11:
     for(let k of [-1,1]){
      let x=192+112*k*Math.cos(a*3.14),y=98+k*45*Math.sin(a*3.14);
      if(after&&ok){for(let j=0;j<17;j++)box(x+(34+a*52)*Math.sin(j),y+(34+a*52)*Math.cos(j),3,3,amber)}
      else{halo(x,y,80,'#fd7c1e');oval(x,y,41,41,cream);oval(x,y,38,38,'#f77b27')}
      // Seated helmeted figures imprisoned inside the moving suns.
      box(x-19,y+11,38,18,ochre);box(x-12,y-3,24,19,wine);
      oval(x,y-15,14,14,black);box(x-13,y-14,27,14,ink);box(x-8,y-13,16,2,cream);box(x-2,y-11,3,8,ochre);
      for(let n of [-1,1])box(x+n*7-3,y+11+Math.sin(t*6+k)*3,6,16,ink);
      for(let n=0;n<9;n++)box(x-34+n*8,y-34-(after&&ok?192*a:0)+Math.abs(n-4)*3,2,69-Math.abs(n-4)*6,'#6d331a9e')
     }break;
    case 12:{
     box(192,0,192,H,'#8ccafa26');box(191,0,2,H,ice);
     for(let k of [-1,1]){
      let x=192+k*(103-(after&&ok?70*v:0)),y=123+6*Math.sin(d*2),p=smooth(u*2.5-(k<0?.46:.33)),a=after?-.3+2.68*v:-2.01+1.71*p;
      poly([[x-21,y],[x+21,y],[x+45,H],[x-40,H]],black);
      oval(x,y-25,23,27,'#746479');oval(x,y-24,21,27,ink);box(x-21,y-25,44,31,ink);box(x-17,y-21,36,3,ice);box(x-3,y-18,6,23,ochre);
      box(x-21,y,45,11,wine);poly([[x,y+1],[x+80*k,y+12+8*Math.sin(t*4)],[x+k*18,y+15]],wine);
      let b=x-k*28,c=y+10;
      line(b,c,b-k*Math.cos(a)*86,c+Math.sin(a)*86,ice,5);
      line(b,c,b-k*Math.cos(a)*86,c+Math.sin(a)*86,cream,1);
      line(b-13*Math.sin(a),c-13*Math.cos(a)*k,b+13*Math.sin(a),c+13*Math.cos(a)*k,ochre,4)
     }
     if(after&&!ok){for(let j=0;j<11;j++)line(192,106,192+270*a*Math.cos(j),106+225*a*Math.sin(j),ice)}else if(!after&&u>.57){spark(192,105,cream,10);halo(192,105,71,ice,.75*(1-u))}
    }
   }
  }
  function cel(frame,z=1,dx=0,dy=0){
   if(!img||!img.naturalWidth){backdrop();return}
   const [name,row]=index(id),cols=mother?2:3,rows=mother?3:4;
   let w=img.naturalWidth/cols,h=img.naturalHeight/rows,x=w*(frame%cols),y=h*(mother?Math.floor(frame/2):row);
   let sh=Math.min(h-6,(w-6)/2)/z;
   g.drawImage(img,x+w*.5-sh+dx,y+(h-sh)/2+dy,sh*2,sh,0,0,W,H)
  }
  function eyes(){
   // Four drawn exposures. Follow the gaze, then the head. Her second
   // refusal is much smaller than the first.
   let f=after?t:t-12,close=after&&f>1.47;
   let a=after?[0,-1,-1,0,1,1,0,-1,0,0,0,0]:[0,0,0,0,0,-1,-1,-1,0,1,1,1,0,-1,-1,0,1,0,0,0,0,0,0,0];
   let n=a[Math.floor(f*6)]||0;
   cel(close?5:n<0?3:n>0?4:2,1.065,n*(after?6:14),-3);
   if(close){
    let q=smooth((f-1.5)/2.2),y=85+103*q*q,x=255-q;
    line(x,87,x,y,'#ffe9cf99');oval(x,y,2,3,'#fff1cf');spark(x,y,cream,2);halo(x,y,12,cream,.45)
   }
  }
  function air(){
   for(let i=0;i<(id===2?98:45);i++){
    let x=rnd(i)*W,y=rnd(i+10)*H,s=9+i%12;
    if(id===2){
     let a=(x+W-t*115%W)%W,b=(y+t*198)%H;line(a,b,a-4,b+8,'#b3d8ff73');
    }else if(id===3){
     let a=x+Math.sin(y+t)*9,b=(y+H*5-t*s)%H;oval(a,b,i%3,1+i%3,'#98dcff73');box(a,b,1,1,cream)
    }else{
     let fall=[5,7,9,12].includes(id),b=(y+H*6+t*s*(fall?1:-1))%H;
     x+=Math.sin(t*.93+i)*10;box(x,b,1+(i%5===0),1+i%2,fall?'#fff4d996':'#ffdc8d8c');
     if(i%6===0)halo(x,b,6,fall?ice:amber,.24)
    }
   }
  }
  function wake(){
   let p=smooth((t-4)/4);
   switch(id){
    case 0:if(!ok)box(0,0,W,H,'#10081840');for(let i=0;i<3;i++){let x=57+267*p-i*19;wings(x,36+i*10+Math.sin(t+i)*4,7,black,true)}break;
    case 2:if(!ok)box(0,192-126*p,W,140,'#0d2536cd');else for(let j=0;j<18;j++)box((t*67+18*j)%W,161+11*Math.sin(t+j),7,1,'#b9e9ffb2');break;
    case 3:for(let i=0;i<12;i++){let x=(i%6)*57+46,y=i<6?112:146;if(ok&&i/14<p)halo(x,y,22,amber,.65)}break;
    case 4:for(let i=0;i<18;i++)box(108+i*4+Math.floor(t*14)%12,129+Math.sin(t*3+i)*9,1,1,cream);break;
    case 5:halo(169,148,130,'#ff810b',ok?.55*Math.sin(t*7)**2:.11);break;
    case 6:for(let j=0;j<(ok?12:2);j++)wings(123+j*12+107*p,154-j*4-p*136+Math.cos(t*5+j)*6,4+j%4,cream);break;
    case 7:for(let j=0;j<(ok?42:3);j++){let x=rnd(j)*211+20,y=rnd(j+21)*86; if(p>rnd(j+15))spark(x,y,cream,2)}break;
    case 8:for(let j=0;j<12;j++)if(j/14<p)halo(121+j*13,123+Math.sin(j)*6,16,ok?amber:red,.66);break;
    case 9:for(let j=0;j<(ok?1:9);j++){let x=69+j*29+15*Math.sin(t+j),y=181*p-16*j;line(x-8,y+6,x+7,y-4,cream,2);oval(x+2,y,6,2,'#fff1bc')}break;
    case 10:halo(257,54,130,'#fe740a',ok?.58*(1-p):.78*p);break;
    case 11:for(let j=0;j<20;j++){let x=193+(rnd(j)-.5)*292*p,y=124+52*p-80*Math.sin(Math.PI*p)*rnd(j+31);box(x,y,3,3,amber);halo(x,y,11,amber,.3)}break;
    case 12:if(!ok){for(let j=0;j<8;j++){let a=j*0.785;line(188,104,188+Math.cos(a)*p*263,104+Math.sin(a)*p*213,'#b1d5f5ad')}}else halo(244,154,44,amber,.5+.14*Math.sin(t*3))
   }
   if(!ok&&id!==9){g.globalAlpha=.48*smooth((t-3)/4);box(0,0,W,H,black);g.globalAlpha=1}
  }
  if(chapel!=null){
   alcove();
   // Embedded stone portal and two candles, painted once per exposure.
   for(let k of [-1,1]){
    let x=192+k*99;
    for(let i=0;i<8;i++){
     let y=35+19*i;
     box(x-11,y,23,19,'#120e19');box(x-10,y,21,17,'#423036');box(x-9,y+1,18,1,'#866044');box(x-6,y+3,11,14,'#271e2a')
    }
    for(let y of [38,50,133,165]){
     box(x-15,y,30,6,'#4c3032');box(x-15,y,30,2,'#bd8960')
    }
    box(x-4,114,8,19,'#dca36e');flame(x,109,k);
    line(x-11*k,52,192,31,black,16);line(x-12*k,54,192,33,ochre,3)
   }
   for(let i=0;i<3;i++){
    box(82-i*4,171+i*7,220+i*8,7,'#271823');box(82-i*4,171+i*7,220+i*8,2,'#915a46')
   }
   g.restore();return
  }
  if(after){
   if(mother){if(t<4)eyes();else alcove()}
   else if(t<4)cut();else{cel(2,1.11-.10*smooth((t-4)/4));wake()}
  }else if(beat===2)cut();
  else if(beat===3&&mother)eyes();
  else{
   let z=beat===3?1.2-.17*smooth(u):1.02+.086*smooth(u);
   cel(beat===0?0:1,z)
  }
  air();
  if(id===2&&!after&&[2,3,8].includes(Math.floor(t*10)%47))box(0,0,W,H,'#abcdff26');
  let shade=g.createRadialGradient(192,90,61,192,90,224);shade.addColorStop(0,'#08061100');shade.addColorStop(1,'#070610b0');box(0,0,W,H,shade);
  let alpha=Math.min(sat(t*3),sat(((after?8:16)-t)*2.1));
  if(beat)alpha*=.72+.28*sat(u*34);
  g.globalAlpha=1-alpha;box(0,0,W,H,black);g.restore()
 }
 const doors=[];
 function doorway(ctx,x,saved,clock){
  const step=Math.floor(clock*4)%5,n=saved*5+step;
  if(!doors[n]){
   const c=document.createElement('canvas');c.width=W;c.height=H;
   paint(c.getContext('2d'),1,false,step*.15,0,null,saved);doors[n]=c
  }
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.drawImage(doors[n],77,36,230,156,x-80,20,160,108);
  ctx.restore()
 }
 return {paint,index,W,H,doorway}
})();
