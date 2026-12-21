'use strict';
const Art=(()=>{
  const ink='#111214',ink2='#080a0e', white='#f7f6ee', shade='#c4c8c7',cyan='#68c5e4',amber='#ffdb39',red='#f34233';
  const {clamp,X}=GAME,pi=Math.PI,ta=pi*2;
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
    const colors=[['#cee7f7','#9fb8cb','#75899c'],['#cce5ef','#9bb8c3','#718893'],['#bfdfed','#8daebd','#617e90'],['#c7deed','#99aebf','#637989'],['#d0dcee','#9daec6','#737f9b']][chapter];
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
    const step=Math.min(w*.088,scale*97),fh=h-top;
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
  function character(t,a,p,jet,happy,sad,mobile){
    const breathe=2.2*Math.sin(t*3.7),jit=jet?Math.sin(t*28)*1.25:0;
    const lean=(a-39)*.005+(jet?.034:0)+Math.sin(t*2.4)*.009;
    begin(X,0);
    shadow(-29,171,91,13,.53);
    begin(-34,166,1,jet?.011:0);
    path('M-14 -150 C-20 -126 -24 -65 -20 -22 L-17 -4 Q-13 5 -2 4 C15 7 45 6 54 1 Q58 -18 43 -31 Q36 -38 27 -38 L24 -145 Q21 -173 -14 -150Z',white,8);
    path('M-14 -132 Q-16 -61 -12 -4 L-2 0 Q26 2 48 -3 Q19 -1 1 -8 L-2 -129Z',shade);
    path('M-14 -149 C-20 -126 -24 -76 -20 -22 L-17 -5 M28 -39 Q47 -39 54 -14',null,3.8);
    end();
    begin(-26,9,1,lean);
    path('M-127 -78 Q-135 -64 -125 -48 C-110 -25 -57 8 -30 16 Q-13 24 -3 10 Q5 1 1 -16 C-10 -34 -51 -43 -79 -65 L-102 -80 Q-119 -94 -127 -78Z',white,8.5);
    path('M-125 -65 C-125 -35 -45 9 -23 12 Q-10 20 -3 5 Q-63 -19 -106 -53Z',shade);
    path('M-110 -38 Q-53 5 -22 17',null,4.1);
    // Black ink, a loose circular head and a very determined little face.
    begin(-154,-79+breathe+jit,1,-.31+Math.sin(t*3.6)*.03+(happy?.18:sad?-.21:0));
    path('M-39 -18 Q-32 -36 -12 -38 C3 -44 23 -39 32 -27 Q43 -18 42 1 C41 19 28 35 11 39 Q-9 44 -25 33 C-38 24 -46 10 -43 -7 Q-43 -14 -39 -18Z',white,8.4);
    path('M-39 -9 Q-39 32 -1 36 Q20 39 32 17 Q10 33 -16 18 Q-36 7 -36 -19Z',shade);
    path('M-41 -11 Q-36 -34 -16 -38 M-38 15 Q-24 43 4 40 M39 -15 Q44 0 37 12',null,4.5);
    if(happy){
      path('M-3 -4 Q4 -17 11 -6 M22 -6 Q27 -16 32 -6',null,5);
      path('M2 8 Q14 31 26 6 Q11 11 2 8Z',ink,3);
    }else if(sad){
      path('M-2 -4 L12 -12 M0 -13 L12 -3 M22 -3 L32 -14 M21 -15 L32 -4 M3 19 Q16 7 23 17',null,5.5);
    }else{
      path('M-6 -23 Q-2 -23 12 -10 L14 -15 Q9 -19 -1 -27Z M22 -13 L33 -22 L33 -17 L22 -9Z',ink,3.3);
      if((t%3.75)<.12||jet&&p>84){path('M1 -5 L10 -1 L1 1 M29 -5 L23 -2 L31 1',null,4.5)}
      else{oval(7,-3,4.6,7.7,ink,0,ink,-.1);oval(26,-4,3.7,7.2,ink)}
      if(jet)oval(15,15,7,5.5,ink);
      else path('M8 15 Q15 10 24 15',null,5.1);
    }
    end();
    end();
    // Sleeves meet at the exact launch point, independent of the torso lean.
    begin(0,jit*.45);
    path('M-135 -40 Q-120 -39 -99 -30 Q-70 -28 -38 -29 C-22 -32 -5 -35 3 -23 Q11 -13 3 -2 L-7 6 Q-15 11 -25 3 L-40 -2 L-98 -10 Q-123 -12 -132 -18',white,7.8);
    path('M-124 -20 Q-77 -15 -39 -9 L-19 -6 Q-9 -1 3 -14 Q4 -6 -5 0 Q-12 7 -21 0 Q-56 -8 -96 -13Z',shade);
    path('M-127 -39 Q-108 -29 -68 -30 M-114 -13 Q-97 -11 -83 -9',null,3);
    end();
    if(!happy){
      for(let i=0;i<3;i++){
        const z=(t*(jet?1.55:.86)+.36*i)%1;
        c.globalAlpha=Math.min(1,Math.sin(z*pi)*1.8);
        drop((mobile?-207:-216)+(i===2?29:i===1?-11:0)-(i===1?20:12)*z,-103+(i===1?18:i===2?-8:0)-z*42+z*z*28,5.4+i*.65,'#7dceeb',i===1?1.9:2.51);
      }c.globalAlpha=1;
    }
    if(jet&&p>71){path('M-105 -108 L-87 -125 M-92 -94 L-68 -98 M-124 -115 L-119 -137',null,4)}
    end();
  }
  function toilet(l,b,t,fill,hit,win,mobile){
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
    oval(-2,-1,64,6.6,hit||win?'#45c7fa':'#82c2d6',2.8,ink);
    path('M-48 -2 Q-30 -4 6 -3',null,2.8,'#e6fbff');
    if(fill>0){
      begin(1,45);c.scale(1/k,1/k);
      path('M-29 0 Q-4 2 27 0',null,10,ink);
      line([-28,0,-28+55*fill,0],5.5,cyan);
      end();
    }
    begin(72,-8,1,-shut*pi*.5);
    path('M-5 0 Q-17 -23 -16 -82 C-15 -109 -17 -136 -6 -139 Q7 -146 13 -132 Q19 -99 13 -52 Q11 -13 6 -2Z',white,7.7);
    path('M5 -132 Q15 -66 2 -6',null,4.1,'#b1b8bd');
    end();
    oval(70,-3,8,7,'#aab0b4',4.4);end();
  }
  function pipe(b,t,ceiling){
    const y=GAME.edge(b,t),s=b.type==='pipe'?1:-1,h=s>0?83-y:y-ceiling;
    if(h<=0)return;
    if(s>0)shadow(b.x,82,52,10,.43);
    begin(b.x,y);c.scale(1,s);
    c.fillStyle=grad(-18,0,18,0,[[0,'#596870'],[.23,'#c5d1cd'],[.39,'#e3e7dc'],[.61,'#a0a9aa'],[.9,'#6f7f85']]);
    c.fillRect(-17,5,34,h);
    line([-17,8,-17,h+3,17,h+3,17,5],6);
    line([-10,8,-11,h],2.6,'#fffbdf88');
    for(let j=39;j<h-12;j+=27){line([-16,j,16,j],3,'#374550b5');line([-16,j+3,16,j+3],1.5,'#e4ebde')}
    path('M-24 2 Q-24 0 -19 0 L23 1 L24 26 L-22 25Z','#f5c146',6);
    path('M-21 22 L-7 3 L2 3 L-12 23 L-21 22Z M0 23 L14 3 L22 3 L10 23Z',ink);
    line([-20,4,18,5],3,'#ffffff63');
    end();
  }
  function airflow(l,t,wind){
    if(!l.wind&&!l.gust)return;
    const dir=wind<0?-1:1;
    c.save();c.globalAlpha=.2+.49*clamp(Math.abs(wind)/250,0,1);
    for(let i=0;i<12;i++){
      const speed=220+i%3*40,drift=l.wind*t-l.gust/l.wf*Math.cos(l.wf*t+.32);
      const x=(((i*153+speed*drift/185)%1010)+1010)%1010,y=-266+(i*93)%323;
      begin(x,y,1);c.scale(dir,.95);
      if(i%3===0)path('M-46 0 Q-26 -3 -6 0 C25 6 22 -22 7 -19 Q-2 -17 4 -12 M-26 9 Q-9 10 6 9',null,3.3,'#f3faf9');
      else path('M-19 1 Q-3 1 12 0',null,2.8,'#f3faf9');
      end();
    }
    c.restore();
  }
  function guide(l,clock,a,p,t,shooting,extra){
    const ps=[];
    const {result,d}=GAME.solve(l,clock,a,p,ps);
    const limit=extra||l.id<11?1:l.id<21?.87:l.id<31?.8:l.id<41?.73:.62;
    let near=[X,0],dist=9+((t*19)%29),len=0;
    const size=clamp(1.06/c.getTransform().a,.92,1.28);
    c.save();c.globalAlpha=shooting?.56:.95;
    for(const pt of ps){
      len+=Math.hypot(pt[0]-near[0],pt[1]-near[1]);near=pt;
      if(len>dist){
        if(dist>21&&dist<(l.x-X+52)*limit&&Math.abs(pt[0]-d.x)>13){
          const r=shooting?2.9:4.55;
          oval(pt[0],pt[1],r*size,r*size,'#fff4a5',size*1.95,'#4d4738');
        }
        dist+=29;
      }
    }
    if((l.id<11||extra)&&!shooting&&result==='in'){
      const rock=Math.sin(t*4)*2;
      begin(d.x,d.y+rock-13);
      path('M-10 -9 L0 0 L10 -9',null,7.4,ink);path('M-10 -9 L0 0 L10 -9',null,3.7,amber);end();
    }
    c.restore();
  }
  function liquid(drops,bits,t,shooting){
    // Join adjacent samples only. A break in firing must stay visible.
    for(let j=0;j<drops.length;){
      let h=j;
      while(h+1<drops.length&&drops[h+1].seq===drops[h].seq+1&&Math.hypot(drops[h].x-drops[h+1].x,drops[h].y-drops[h+1].y)<30)h++;
      if(j===h){
        oval(drops[j].x,drops[j].y,5.5,5.2,amber,1.6,'#6e5011');
      }else{
        c.beginPath();
        for(let i=j;i<=h;i++){
          let d=drops[i];const y=d.y+Math.sin(d.time*29+t*17)*1.14;
          if(i===j)c.moveTo(d.x,y);else c.lineTo(d.x,y);
        }
        if(h===drops.length-1&&shooting&&drops[h].time<.04)c.lineTo(X-3,0);
        c.lineWidth=11;c.strokeStyle='#685019';c.stroke();
        c.lineWidth=8;c.strokeStyle='#ffcf20';c.stroke();
        c.save();c.translate(0,-1.6);c.lineWidth=2.95;c.strokeStyle='#fff694';c.stroke();c.restore();
      }
      j=h+1;
    }
    for(let pt of bits){
      c.globalAlpha=Math.min(1,pt.life*6);oval(pt.x,pt.y,pt.r*.9,pt.r*1.23,pt.color,1.4,'#283341b5',pt.vx/120);
    }
    c.globalAlpha=1;
  }
  function targetTag(t,tar,fill,hit,scale,mobile){
    const {x,y,r,shut}=tar;
    const sz=clamp(1/scale,.9,mobile?1.85:1.24);
    const k=(r+11)/80;
    const dy=y-(145*k+37*sz);
    begin(x+14*k,dy+Math.sin(3*t)*2.6,sz*(hit?1.07:1),-.03);
    drop(-32,0,10.3,tar.closed?red:cyan,0);
    c.textAlign='left';c.font='bold 34px Ink, sans-serif';c.fillStyle=ink;c.textBaseline='middle';
    c.fillText(Math.floor(fill*100)+'%',-16,-1);
    if(tar.closed){path('M-43 -13 L-22 12 M-22 -11 L-42 12',null,4,ink)}
    end();
  }
  function heart(x,y,r,active){
    begin(x,y,r/25,-.07);
    path('M-1 20 Q-6 17 -17 6 Q-28 -6 -21 -15 Q-12 -25 0 -13 C8 -26 25 -20 24 -6 Q25 3 5 19 Q1 22 -1 20Z',active?red:'#c1beba',4.4);
    if(active){
      path('M-20 -4 Q-15 1 -3 3 Q13 6 21 -10 Q26 -3 12 10 L2 18 Q-13 9 -20 -4Z','#cc332b');
      path('M-16 -9 Q-14 -15 -9 -13',null,3.6,'#ffe2d6');
    }
    end();
  }
  function gauge(canvas,lives,water,fill,t,lang,flow){
    const b=canvas.getBoundingClientRect(),w=b.width,h=b.height,d=window.devicePixelRatio||1;
    if(!w||!h)return;
    const pix=Math.min(d,2.5);
    if(canvas.width!==Math.round(w*pix)||canvas.height!==Math.round(h*pix)){canvas.width=Math.round(w*pix);canvas.height=Math.round(h*pix)}
    init(canvas.getContext('2d'));c.setTransform(pix,0,0,pix,0,0);c.clearRect(0,0,w,h);
    const r=h*.405;
    for(let i=0;i<3;i++)heart(r+2+i*r*2.09,h*.49,r*.90,i<lives);
    const left=r*6.76,barW=w-left-4;
    if(barW<20)return;
    begin(left,h*.13);const bh=h*.72;
    c.beginPath();c.moveTo(2,1);c.quadraticCurveTo(barW*.42,-.8,barW-3,0);c.lineTo(barW,bh-1);c.quadraticCurveTo(barW*.28,bh+1.2,2,bh-.4);c.closePath();c.fillStyle='#23252a';c.fill();
    c.save();c.clip();
    const edge=water*barW;
    c.fillStyle=water<.21?'#f46c3d':'#ffd541';c.fillRect(0,-1,edge,bh+3);
    c.fillStyle='#ffffff69';c.fillRect(0,2,edge,bh*.16);
    c.fillStyle='#69371f38';c.fillRect(0,bh*.79,edge,bh*.25);
    if(flow){
      for(let i=0;i<7;i++){
        const u=(t*1.5+i/7)%1;
        oval(edge-5-i*7+Math.sin(i*300)*4,(1-u)*bh,2,2,'#fff5c0');
      }
    }
    for(let i=1;i<10;i++)line([barW*i/10,bh-.3,barW*i/10+1,bh*.75],1.8,'#11131863');
    c.restore();c.beginPath();c.moveTo(1,1);c.quadraticCurveTo(barW*.42,-.8,barW-2,0);c.lineTo(barW,bh-1);c.quadraticCurveTo(barW*.28,bh+1.2,1,bh-.4);c.closePath();
    c.lineWidth=Math.max(3.7,h*.10);c.strokeStyle=ink;c.stroke();
    const cx=barW/2,cy=bh*.49;
    c.textAlign='center';c.textBaseline='middle';c.font='bold '+(bh*.775)+'px Ink, sans-serif';
    const txt=Math.ceil(water*100)+'%';
    c.fillStyle='#fff5db';c.fillText(txt,cx,cy);
    c.save();c.beginPath();c.rect(.5,0,edge,bh);c.clip();c.fillStyle=ink;c.fillText(txt,cx,cy);c.restore();
    end();
  }
  return {init,background,character,toilet,guide,pipe,airflow,liquid,targetTag,gauge};
})();
