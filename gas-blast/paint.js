'use strict';
const JetArt=(()=>{
  const ink='#111214',ink2='#080a0e', white='#f7f6ee', shade='#c4c8c7',cyan='#68c5e4',amber='#ffdb39',red='#f34233';
  const {clamp,H}=Course,pi=Math.PI,ta=pi*2;
  let c;
  const paths=new Map();
  function path(d,fill=null,w=0,color=ink){
    let p=paths.get(d);if(!p){p=new Path2D(d);if(d.length>30&&paths.size<350)paths.set(d,p)}
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(w){c.strokeStyle=color;c.lineWidth=w;c.stroke(p)}
  }
  function line(seg,w,col=ink){
    c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(seg[0],seg[1]);
    for(let i=2;i<seg.length;i+=2)c.lineTo(seg[i],seg[i+1]);c.stroke();
  }
  function oval(x,y,w,h,fill=null,l=0,s=ink,angle=0){
    c.beginPath();c.ellipse(x,y,w,h,angle,0,ta);
    if(fill){c.fillStyle=fill;c.fill()}
    if(l){c.lineWidth=l;c.strokeStyle=s;c.stroke()}
  }
  function begin(x,y,scale=1,r=0){
    c.save();c.translate(x,y);c.scale(scale,scale);if(r)c.rotate(r);
  }
  function end(){c.restore()}
  function grad(x1,y1,x2,y2,stops){
    const g=c.createLinearGradient(x1,y1,x2,y2);
    for(const [n,b] of stops)g.addColorStop(n,b);return g;
  }
  function shadow(x,y,xr,yr,alpha=.3){
    begin(x,y);c.scale(xr,yr);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'rgba(14,17,24,'+alpha+')');g.addColorStop(.67,'rgba(18,20,21,'+(alpha*.38)+')');g.addColorStop(1,'rgba(20,24,32,0)');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);end();
  }
  function init(ctx){c=ctx;c.lineJoin='round';c.lineCap='round'}
  function background(canvas,w,h,horizon,scale,chapter,dpr){
    const ctx=canvas.getContext('2d',{alpha:false});
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    init(ctx);c.setTransform(dpr,0,0,dpr,0,0);
    let seed=4698+chapter;
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    const colors=[['#cee7f7','#9fb8cb','#75899c'],['#d1ffee','#95c2c4','#6195a7'],['#e1e5dc','#acbabb','#75848e'],['#d5d6fc','#9fabc9','#6a739e'],['#ffecd7','#d5b39c','#97857b']][chapter];
    begin(w*.5,horizon*.93);c.scale(w*.77,horizon*1.35);
    const wall=c.createRadialGradient(0,.04,0,0,.04,1);
    wall.addColorStop(0,colors[0]);wall.addColorStop(.51,colors[1]);wall.addColorStop(1,colors[2]);c.fillStyle=wall;c.fillRect(-1,-1,2,2);end();
    const top=horizon;
    const floor=grad(0,top,0,h,[[0,'#aaa9a7'],[.06,'#dbdad7'],[.39,'#c0c0bd'],[1,'#999a9b']]);
    c.fillStyle=floor;c.fillRect(0,top,w,h-top);
    begin(w/2,top);c.scale(w*.67,h-top);
    const light=c.createRadialGradient(0,.04,.05,0,.04,.94);
    light.addColorStop(0,'rgba(255,255,250,.36)');light.addColorStop(.95,'rgba(51,50,58,.19)');
    c.fillStyle=light;c.fillRect(-1,0,2,1.03);end();
    const step=Math.min(w*.096,scale*105),fh=h-top;
    c.save();c.beginPath();c.rect(0,top,w,fh);c.clip();
    let row=[top],gap=Math.min(10*scale,.042*fh);
    while(row.at(-1)<h&&row.length<=22){row.push(row.at(-1)+gap);gap*=1.46}
    const tx=(i,y)=>w*.5+(i-.37)*step*(1+1.93*(y-top)/fh);
    for(let i=-Math.ceil(w*.6/step);i<=Math.ceil(w*.6/step);i++){
      for(let j=1;j<row.length;j++){
        const a=row[j-1],b=row[j];
        c.fillStyle=rand()>.45?'rgba(255,250,246,'+(rand()*.089)+')':'rgba(30,27,26,'+(rand()*.056)+')';
        c.beginPath();c.moveTo(tx(i,a),a);c.lineTo(tx(i+1,a),a);c.lineTo(tx(i+1,b),b);c.lineTo(tx(i,b),b);c.closePath();c.fill();
      }
      const dx=(tx(i,h)-tx(i,top))/fh;
      const thick=Math.max(1.45,4.3*scale)*Math.pow(1+dx*dx,.16);
      line([tx(i,top)+thick*.75,top,tx(i,h)+thick*.75,h],thick*.68,'#ffffff59');
      line([tx(i,top),top,tx(i,h),h],thick,'#69686798');
    }
    for(const y of row){
      const tw=Math.max(1.6,scale*(3.2+2*(y-top)/fh));
      line([0,y+tw*.86,w,y+tw*.86],tw*.67,'#ffffff76');
      line([0,y,w,y],tw,'#6f6c6bb0');
    }
    c.restore();
    c.fillStyle=grad(0,top-12*scale,0,top+11*scale,[[0,'#57544d00'],[.55,'#5455563d'],[1,'#68645700']]);
    c.fillRect(0,top-12*scale,w,23*scale);line([0,top,w,top],Math.max(3,5*scale),'#68646497');
    // Multiscale mottled plaster and pencil grain, computed only when the viewport changes.
    for(const [size,op] of [[17,.06],[53,.064],[168,.043],[440,.039],[Math.min(1280,w*dpr),.066]]){
      const pat=document.createElement('canvas');pat.width=Math.round(size);pat.height=Math.max(2,Math.round(size*h/w));
      const g=pat.getContext('2d'),bits=g.createImageData(pat.width,pat.height);
      for(let i=0;i<bits.data.length;i+=4){
        const v=rand()*255;bits.data[i]=bits.data[i+1]=bits.data[i+2]=v;bits.data[i+3]=255;
      }
      g.putImageData(bits,0,0);c.globalAlpha=op;c.globalCompositeOperation='overlay';c.drawImage(pat,0,0,w,h);
    }
    c.globalCompositeOperation='source-over';c.globalAlpha=1;
    for(let i=0;i<w*h/2500;i++){
      const x=rand()*w,y=rand()*h,r=rand()*scale;
      oval(x,y,.8*r,2.2*r,rand()>.48?'#191d2710':'#fdf8ee17',0,ink,rand()*3);
    }
    begin(w*.5,h*.5);c.scale(w*.68,h*.8);const vign=c.createRadialGradient(0,0,.5,0,0,1);
    vign.addColorStop(0,'#13151f00');vign.addColorStop(1,'#14152047');c.fillStyle=vign;c.fillRect(-1,-1,2,2);end();
  }
  function drop(x,y,r,col,rot=0){
    begin(x,y,r/10,rot);path('M 0 -15 Q 3 -9 8 -1 C 15 13 -7 19 -9 6 Q -11 -1 0 -15Z',col,2.1);path('M-5 1 Q-7 5 -3 7',null,2.1,'#fffce2');end();
  }
  function toilet(b,t,win){
    const {x,y,r,shut}=b;
    const k=(r+11)/80;
    const ground=Math.max(48,y+132*k),floor=ground-y;
    shadow(x+20,ground,123*k,13*k,.46);
    if(ground>58){line([x-59,ground+5,x+100,ground+5],2.5,'#63646745')}
    if(floor-132*k>3){
      begin(x,ground);const top=-floor+132*k;
      const width=52*k;
      c.beginPath();c.moveTo(-width,top-7);c.lineTo(-width-4,0);c.lineTo(width+4,0);c.lineTo(width,top-7);c.closePath();
      c.fillStyle=grad(-width,0,width,0,[[0,'#899398'],[.4,'#d3d9d7'],[1,'#6d757c']]);c.fill();c.lineWidth=5;c.strokeStyle=ink;c.stroke();
      for(let i=-18;i>top+3;i-=19)line([-width,i,width,i-1],3,'#474c53');
      end();
    }
    begin(x,y,k,win?Math.sin(t*22)*.026:0);
    path('M64 -1 C83 29 100 5 101 -16 L121 -10 Q117 23 100 32 Q86 44 52 39',shade,7.5);
    path('M65 -112 Q65 -131 79 -130 L125 -130 Q138 -132 140 -118 L139 -23 Q138 -7 128 -6 Q107 1 74 -4 L62 -13Z',white,7.8);
    path('M126 -124 Q137 -124 136 -103 L134 -24 Q136 -5 101 -8 L74 -9 L75 -25 L120 -24 Q129 -37 126 -124Z',shade);
    path('M68 -111 L138 -112',null,4);
    path('M109 -99 Q121 -100 120 -95 L119 -86 Q119 -80 106 -83 Q101 -92 109 -99Z','#a4a8aa',4.8);
    path('M-69 12 Q-74 51 -40 65 Q-13 74 -18 87 Q-18 101 -43 114 Q-54 125 -41 128 Q-13 134 31 131 Q43 132 43 121 L43 94 Q42 73 53 60 Q70 45 69 14Z',white,8.6);
    path('M-63 18 L63 14 Q69 32 52 53 Q37 70 36 96 L38 122 Q37 131 -34 125 Q12 122 21 113 Q26 107 26 87 Q24 70 37 54 Q49 44 47 28 Q-10 34 -62 27Z',shade);
    path('M-23 70 Q-3 81 14 71 M-31 114 Q-17 117 -12 114',null,3,'#899399');
    path('M-65 4 Q-76 38 -53 55 M-40 128 Q-8 134 22 132',null,4.2);
    path('M-79 4 Q-82 -4 -72 -7 Q-50 -13 4 -11 Q54 -13 69 -8 Q84 -7 80 8 C79 21 66 18 43 18 L-67 18 Q-81 18 -79 4Z',white,7.3);
    oval(-2,-1,64,6.6,win?'#45c7fa':'#82c2d6',2.8,ink);
    path('M-48 -2 Q-30 -4 6 -3',null,2.8,'#e6fbff');
    begin(72,-8,1,-shut*pi*.5);
    path('M-5 0 Q-17 -23 -16 -82 C-15 -109 -17 -136 -6 -139 Q7 -146 13 -132 Q19 -99 13 -52 Q11 -13 6 -2Z',white,7.7);
    path('M5 -132 Q15 -66 2 -6',null,4.1,'#b1b8bd');
    end();
    oval(70,-3,8,7,'#aab0b4',4.4);end();
  }
  function roll(x,y,t,s=1){
    begin(x,y+3*Math.sin(t*4+x),s,.08*Math.sin(t*3+x));
    const shimmer=.9+.12*Math.sin(t*4);
    begin(0,0,shimmer);
    const glow=c.createRadialGradient(0,0,16,0,0,48);glow.addColorStop(0,'#fff390c4');glow.addColorStop(1,'#ffe66500');oval(0,0,48,48,glow);
    for(let i=0;i<3;i++){begin(0,0,1,i*2.11+t*.9);path('M-2 -37L0 -43L2 -37L7 -35L2 -33L0 -26L-2 -33L-7 -35Z','#fff8af',1.25,'#b4771b');end()}
    end();
    path('M-20 -5Q-20 19 -33 25L-5 31Q11 21 12 6Z',white,3.5);
    line([-21,16,-13,18,-5,20],1.9,'#b3babc');
    path('M-21 -4C-21 -31 4 -27 15 -20L21 10Q18 25 -8 19Q-22 16 -21 -4Z',white,4);
    path('M-19 3Q-12 14 16 10L13 17Q-14 23 -19 3Z',shade);
    oval(10,-1,14,20,white,3.8,ink,-.08);
    oval(11,-1,5.5,9.4,'#ab7742',3.2,ink,-.08);
    path('M-13 -15Q-17 -5 -14 6',null,2,'#ced0c9');end();
  }
  function bubble(x,y,r,t){
    begin(x,y,r/34);
    oval(0,0,34,34,'#84e5ff50',2.8,'#284453');oval(0,0,31,31,null,2.8,'#e4fbff');
    path('M-25 -9Q-21 -22 -8 -25M-2 -26L1 -26',null,5,'#fff');
    path('M6 26Q21 21 25 11',null,4,'#eeccfa');end();
  }
  function prize(it,t,aspect=1){
    begin(it.x,it.y);c.scale(aspect,1/aspect);c.translate(-it.x,-it.y);
    drawPrize(it,t);end();
  }
  function drawPrize(it,t){
    const x=it.x,y=it.y;
    if(it.type==='*'){roll(x,y,t);return}
    begin(x,y+Math.sin(t*4)*4);
    if(it.type==='+'){
      bubble(0,0,33,t);
      path('M-15 -9L0 -15L15 -10Q17 8 0 18Q-16 11 -15 -9Z','#71d2fa',3);
      path('M0 -10L1 12Q10 6 10 -6Z','#e0fbff');
    }else{
      oval(0,0,35,35,'#ffea806e',2.5,'#f6b937');
      path('M-6 -18C19 -15 5 8 28 12Q9 26 -13 12Q-34 -5 -6 -18Z','#ff4e31',4);
      path('M-16 -8 Q-11 8 3 9',null,4.2,'#ffae65');
      path('M-19 -28Q-11 -33 -5 -18L3 -16L-4 -10L-11 -14L-19 -10L-11 -20Z','#93c846',3.5);
    }end();
  }
  function duck(x,y,t){
    begin(x,y,1,Math.sin(t*3)*.16);
    path('M-4 -6Q2 -1 14 -3Q42 -3 46 -18Q56 4 40 24C23 47 -30 44 -42 19Q-47 5 -34 -5C-60 -43 -8 -67 4 -35Q10 -18 -4 -6Z','#ffcd2d',5.8);
    path('M-38 19Q-2 38 39 12Q30 33 10 34C-17 38 -33 27 -38 19Z','#ea9123');
    path('M-42 -27L-62 -24Q-55 -5 -36 -13Z','#ec6728',4.5);
    oval(-30,-28,4.8,7,ink);path('M-36 -37L-23 -31',null,4);
    path('M-10 8Q5 -4 24 4Q20 26 -2 21',null,4.4);path('M-19 -40Q-9 -39 -6 -32',null,4.4,'#fff6be');end();
  }
  function fan(x,y,t){
    begin(x,y);oval(0,0,55,55,'#434e57',6);
    oval(0,0,48,48,'#d4e0df',3);
    begin(0,0,1,t*5.2);
    for(let i=0;i<4;i++){
      c.rotate(pi/2);
      path('M-3 -7 C-11 -21 9 -56 26 -33C43 -8 22 -22 8 -4Z',i%2?'#e0462d':'#fb6842',3.3);
      path('M-1 -24Q6 -39 15 -36',null,2.7,'#ffd18e');
    }
    end();oval(0,0,12,12,'#f7c652',4.2);oval(0,0,4,4,ink);end();
  }
  function plunger(x,y,s,kind,limit,t){
    const spring=kind==='t'||kind==='d';
    begin(x,y);c.scale(1,s);
    const len=Math.abs(y-limit);
    line([0,22,-1,len-16],30,ink);line([0,22,-1,len-16],20,'#b78154');line([-5,32,-6,len-16],5.8,'#efc58d');
    if(spring){
      for(let i=50;i<len-18;i+=18)line([-15,i,15,i-8],6.9,ink);
      for(let i=50;i<len-18;i+=18)line([-15,i,15,i-8],3.1,'#bcc0c0');
    }
    begin(0,len);
    if(s<0){
      path('M-42 -9L-39 10L40 9L42 -9Z','#93a2a8',4.6);
      oval(-31,0,3,3,ink);oval(31,0,3,3,ink);
    }
    path('M-31 -1 L-26 -16 L-13 -23 L15 -23 L28 -16 L32 -1Z','#74808b',4.6);
    path('M-20 -14H19',null,3,'#e2e2de');
    end();
    path('M-43 9L-30 23Q-26 41 -14 44L-12 52H13L14 43Q27 38 31 24L43 9Z','#e84836',5.4);
    path('M-34 13L-20 18Q-9 36 13 32L9 41H-8Q-23 39 -34 13Z','#ab2b26');
    path('M-46 3Q-46 -4 -36 -4L39 -4Q50 -1 46 9Q44 14 40 14L-39 14Q-49 13 -46 3Z','#f76046',5.1);
    path('M-34 2 L10 3 M18 3L27 3 M20 21Q17 27 14 28',null,4,'#ffb5a5');
    end();
  }
  function bucket(x,y){
    const len=H-y;
    begin(x,y);
    if(len>93){
      line([-35,72,-35,len,34,len,34,72],6);
      c.fillStyle='#697980';c.fillRect(-32,78,63,len-80);
      for(let f=94;f<len-5;f+=17)line([-32,f,30,f],4,'#46545b');
    }
    path('M-52 14L-39 90Q-8 102 38 91L52 16Z','#df5550',6);
    path('M-45 24L-34 88Q-25 90 -13 89L-14 22Z','#f38a70');
    path('M-43 65Q-12 68 41 63M-48 37L44 37',null,4);
    path('M-52 16Q-67 -6 -35 2Q-23 -18 -7 0C1 -18 23 -17 26 -3Q51 -10 51 15Z','#ebfcff',4.4);
    path('M-55 10Q-1 14 55 10L54 24L-55 24Z','#9bc8da',5.6);
    path('M-40 27C-51 82 56 75 41 27',null,4.2);oval(-41,27,4.3,4.3,ink);oval(41,27,4.3,4.3,ink);end();
  }
  function shower(x,y,t){
    begin(x,y);
    line([0,-y-10,0,-28],26);line([0,-y-10,0,-28],16,'#a6b6bc');line([-4,-y-8,-4,-35],4,white);
    path('M-51 -18Q-9 -89 50 -18Z','#91a4ae',5.7);path('M-36 -24Q-22 -40 -11 -39',null,4.7,'#f6f4e9');
    path('M-53 -19Q-65 -3 -47 0L49 -1Q60 -9 52 -20Z','#d4dad7',5.6);
    for(let i=-3;i<=3;i++){
      oval(i*14,-9,3,2.3,ink);
      const v=(t*2.3+i*.21+10)%1;
      c.globalAlpha=(1-v)*.76;
      line([i*14,6+v*38,i*15,13+v*39],3.2,'#4789ab');c.globalAlpha=1;
    }
    end();
  }
  function pipe(x,y,s,kind){
    begin(x,y);c.scale(1,s);
    const len=s<0?y:H-y;
    c.fillStyle=grad(-34,0,34,0,[[0,'#78878c'],[.27,'#cfdbd9'],[.51,'#a8b3b4'],[1,'#65727d']]);c.fillRect(-34,5,68,len-4);
    line([-34,7,-34,len,34,len,34,7],5.6);
    line([-23,22,-23,len-3],4.3,white);
    for(let d=55;d<len-2;d+=29)line([-32,d,34,d+2],3.8,'#242b32');
    path('M-43 0L43 0L42 30L-43 29Z',kind==='q'?'#f66b4a':'#ffc537',5.8);
    for(let n=-34;n<=24;n+=18)line([n-4,24,n+5,6],8);
    end();
  }
  function vent(x,w,dir,t){
    begin(x,dir===1?0:H);c.scale(1,dir);
    c.fillStyle=grad(0,0,0,H,[[0,'#4fbcde55'],[1,'#4fbcde0d']]);c.fillRect(-w,0,w*2,H);
    for(let i=-2;i<=2;i++){
      for(let k=0;k<4;k++){
        let y=(t*174+221+i*41+k*114)%H;
        c.globalAlpha=.67*Math.sin(y/H*pi);
        line([i*32-9,y-8,i*32,y,i*32+9,y-8],5,'#e3f9ff');
        line([i*32,y-11,i*32,y-31],2.6,'#e3f9ff');
      }
    }
    c.globalAlpha=1;
    path('M-90 -4L-80 11L80 11L90 -4Z','#556a74',4);
    for(let i=-72;i<=72;i+=12)line([i-2,5,i+1,-2],4.5,'#c6d7db');
    end();
  }
  function obstacle(g,t,aspect=1){
    const {x,cy,top,bot,type}=g;
    if(g.r){shadow(x,H,58,7,.22);begin(x,cy);c.scale(aspect,1/aspect);if(type==='k')duck(0,0,t);else fan(0,0,t);end();return}
    if(g.wind){vent(x,g.w,Math.sign(g.wind),t);return}
    if(bot<H)shadow(x,H,85,12,.36);
    if(type==='b'){bucket(x,bot);return}
    if(type==='s'){shower(x,top,t);return}
    if(type==='l'||type==='d'){plunger(x,top,-1,type,-5,t);return}
    if(type==='p'||type==='t'){plunger(x,bot,1,type,H,t);return}
    if(top>0)pipe(x,top,-1,type);
    if(bot<H)pipe(x,bot,1,type);
  }
  function stripe(x,y,width){
    begin(x,y);line([0,0,width,0],6);line([0,2,width,2],2.7,white);
    end();
  }
  function roomDetails(l,cam,width,t){
    // Wall fixtures move slower than the foreground.
    c.save();c.globalAlpha=.22;
    for(let n=-1;n<width/575+2;n++){
      const x=n*575+347-(cam*.34%575);
      let i=n+Math.trunc(cam*.34/575);
      begin(x,0);
      if(l.ch===0){
        if(i%2===0){
          begin(0,172,.97,-.064);
          path('M-48 -48L48 -47L45 48L-46 48Z','#f2f4e9',4);
          c.font='bold 41px Ink, sans-serif';c.fillStyle=ink;c.textAlign='center';c.fillText('WC',-3,-3);
          path('M-26 20L26 20 M14 10L27 20L14 30',null,6);end();
        }else{
          begin(0,190);path('M-68 -65H68V65H-68Z','#d8e1df',5);
          for(let j=-48;j<=48;j+=16)line([-48,j,48,j],5);end();
        }
      }else if(l.ch===1){
        begin(0,230);stripe(-90,-120,180);
        path('M-60 -125L24 -125L25 55L-65 56Z','#f5f1e4',5);
        line([-62,30,25,30],5);line([-62,41,25,41],3);
        end();
        for(let j=0;j<7;j++)bubble(98+Math.sin(j*9+t*.85)*41,(j*65+H-t*33%H)%H,10+j%4*6,t);
      }else if(l.ch===2){
        for(let j=0;j<2;j++){
          begin(j*65-42,230);line([0,-230,0,214],44);line([0,-230,0,214],34,'#c2d2d6');
          for(let k=-180;k<210;k+=90)line([-23,k,23,k],9);
          end();
        }
        begin(0,214);oval(0,0,52,52,null,10,'#b63836');
        for(let k=0;k<3;k++){c.rotate(2.09);line([0,0,0,46],7,'#8d3534')}
        oval(0,0,13,13,ink);end();
      }else if(l.ch===3){
        begin(0,200);oval(0,0,103,103,shade,6);oval(0,0,86,86,'#29355c',5);
        for(let j=0;j<10;j++){c.rotate(pi/5);oval(0,94,3,3,ink);oval(13+(j%3)*14,36*Math.sin(j*4),2,2,white)}
        oval(12,8,28,28,'#c6dcff');oval(12,9,47,9,null,4,'#ffeb96',-.26);
        end();
      }else{
        begin(0,166);path('M-80 56L-1 -74L78 56Z','#ffcb5a',7);path('M-4 -29L1 12',null,13);oval(0,34,7,7,ink);end();
        stripe(-164,337,328);
        for(let j=-150;j<164;j+=22)line([j,330,j+8,309],8);
      }
      end();
    }
    c.restore();
  }
  function finish(x,t){
    begin(x,H);shadow(0,0,108,12,.36);
    path('M-79 0L-77 -360Q-78 -382 -59 -383L68 -383Q83 -383 83 -364L82 0Z','#f5f0d6',6);
    path('M-64 -1L-63 -361L67 -362L66 0Z','#60747c',4);
    path('M-59 -4V-355H59L60 -5Z','#d3f6bb',4);
    path('M-58 -356L-8 -328L-9 -26L-58 -2Z','#9db0ad',4);
    oval(-21,-166,4,4,ink,3);path('M-67 -406L69 -406L67 -345L-66 -345Z','#76ca6f',5);
    c.font='bold 49px Ink, sans-serif';c.textAlign='center';c.fillStyle=ink;c.fillText('WC',-4,-358);
    for(let j=0;j<18;j++)for(let k=0;k<2;k++){
      c.fillStyle=(j+k)%2?white:ink;c.fillRect(-100+k*19,-342+j*19,19,19);
    }
    for(let j=0;j<3;j++){begin(19,-242+j*64,1);c.globalAlpha=.5+.47*Math.sin(t*5-j*1.3);path('M-9 -12L8 0L-9 12',null,8,'#559955');end()}
    end();
  }
  function starter(t){
      begin(0,0);c.scale(-1,1);
      toilet({x:0,y:347,r:57,shut:0},t,false);
      end();
  }
  function ghostPath(){
    c.save();c.setLineDash([2,18]);c.strokeStyle='#fff9e3e8';c.lineWidth=6;
    c.beginPath();c.moveTo(52,267);c.bezierCurveTo(113,162,229,140,322,197);c.stroke();c.restore();
  }
  return {init,begin,end,background,roomDetails,starter,prize,obstacle,finish,ghostPath,bubble,shadow,oval,roll};
})();
