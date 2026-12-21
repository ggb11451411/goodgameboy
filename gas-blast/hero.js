/* The little commuter and his extremely questionable propulsion system. */
const JetHero = (()=>{
  const black='#101115', chalk='#faf9f2', gray='#c3c9c9', dim='#e1e5e1';
  const tau=Math.PI*2, {sin,cos}=Math;
  const paths=new Map();
  let g;
  function ink(d,fill=null,w=0,stroke=black){
    let shape=paths.get(d);
    if(!shape){shape=new Path2D(d);paths.set(d,shape)}
    if(fill){g.fillStyle=fill;g.fill(shape)}
    if(w){g.lineWidth=w;g.strokeStyle=stroke;g.stroke(shape)}
  }
  function fillOval(x,y,rx,ry,color=black,angle=0){
    g.beginPath();g.ellipse(x,y,rx,ry,angle,0,tau);g.fillStyle=color;g.fill()
  }
  function at(x,y,angle=0,size=1){
    g.save();g.translate(x,y);if(angle)g.rotate(angle);if(size!==1)g.scale(size,size)
  }
  function limb(ax,ay,bx,by,cx,cy,width,far,footAngle){
    g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.lineTo(cx,cy);
    g.lineWidth=width+7;g.strokeStyle=black;g.stroke();
    g.lineWidth=width;g.strokeStyle=far?gray:chalk;g.stroke();
    if(footAngle!==undefined){
      at(cx,cy,footAngle);
      ink('M-5.3 0 Q-6 6 -2 6.4 L10 6 Q15 5 13 1 Q12 -4 5 -4',far?gray:chalk,3.4);
      if(!far)ink('M-4 0Q-4 4 9 3.5L11 4L-2 5Z',gray);
      g.restore()
    }
  }
  function sweat(t){
    for(let i=0;i<3;i++){
      const s=(t*1.55+i*.32)%1, a=i*.54+1.68;
      at(-sin(a)*(25+13*s),cos(a)*(25+13*s),a,.75+.38*sin(s*3.14));
      g.globalAlpha*=Math.min(1,5*s,5-5*s);
      ink('M0 -4 C2 -2 4 1 2 3 C-2 6 -5 2 0 -4Z','#73cdf1',1.35);
      ink('M-1 0Q-2 1 -1 2',null,.85,'white');
      g.restore()
    }
  }
  function face(t,pose){
    const win=pose==='win',hit=pose==='hit',jet=pose==='thrust',fall=pose==='fall';
    ink('M-19 -8 Q-16 -17 -6 -19 C2 -22 11 -19 16 -13 Q21 -9 20 1 C19 11 13 17 6 19 Q-5 22 -13 16 C-18 12 -22 5 -21 -3 Q-21 -6 -19 -8Z',chalk,4);
    ink('M-19 -4 Q-19 11 -2 17 Q11 19 15 9 Q4 15 -8 9 Q-17 5 -17 -10Z',gray);
    if(win){
      ink('M-4 -2 Q0 -10 4 -3 M10 -3 Q13 -9 16 -3',null,2.6);
      ink('M-2 3 Q5 18 12 3 Q5 5 -2 3Z',black,1.7);
      ink('M2 8Q5 6 8 8Q5 11 2 8Z','#eb8379')
    }else if(hit){
      ink('M-6 -7L1 -1 M-5 -1L1 -8 M8 -8L14 -2 M9 -1L14 -9 M-3 10L1 7 L4 9 L8 6 L11 9',null,2.5);
      ink('M-14 -10 L-10 -8 M-15 -7 L-13 -6',null,1.3);
    }else{
      const blink=((t+.37)%3.65)<.095;
      if(fall){
        ink('M-6 -8 Q-4 -13 3 -10 M10 -11 Q14 -14 16 -9',null,2.45);
      }else{
        ink('M-6 -11 L5 -6 L6 -8 L-5 -13Z M11 -6 L17 -11 L16 -14 L10 -9Z',black,1.5);
      }
      if(blink||jet&&sin(t*3.8)>.7){
        ink('M-2 -4L3 -1 L-2 0 M15 -4 L11 -1 L15 0',null,2.1)
      }else{
        fillOval(1,-1.8,2.45,fall?3.95:3.3,black,-.08);
        fillOval(12.9,-2.3,2.12,fall?3.65:3.05)
      }
      if(jet){
        fillOval(7,7.2,4,3.4+.58*sin(t*27));
        fillOval(6.7,8.25,2.05,.96,'#e97967')
      }else if(fall){
        ink('M0 8 Q7 -1 13 7 Q11 11 6 11 Q2 11 0 8Z',black,1.5);
        ink('M3 8 Q6 6 10 8',null,1.7,'#eb8379')
      }else ink('M2 8 Q6 4.8 12 7.5',null,2.65)
    }
    if(!hit&&!win)sweat(t)
  }
  function puff(t,base,alpha){
    g.globalAlpha*=alpha;
    ink('M-10 -6Q-4 -14 2 -8C9 -12 14 -6 12 0Q17 6 8 9Q3 14 -3 9C-14 14 -17 6 -12 2Q-16 -3 -10 -6Z',base,1.92,'#364123');
    ink('M-12 3Q-11 10 -5 7Q0 5 3 8Q10 9 12 3Q11 7 7 8Q2 13 -3 8C-10 12 -15 7 -12 3Z','#87be47');
    ink('M-8 -4Q-5 -8 -2 -6 M6 -5L7 -4',null,1.8,'#ffffc7')
  }
  // Travelling, overlapping comic puffs; the world-space wake belongs to the course.
  function fumes(t,jet,still){
    if(jet){
      for(let i=0;i<3;i++){
        const q=(t*2.48+i/3)%1;
        at(-14-q*36+sin(16*t+3*i)*2,12+q*31+cos(10*t+3*i)*2,1-q*2,.71+q*.84);
        puff(t,i===1?'#d9f865':'#b9eb5d',Math.min(1,q*9,(1-q)*4));g.restore()
      }
      at(0,0,.05*sin(20*t),1+.078*sin(31*t));
      ink('M-2 -5 L-24 8 L-15 9 L-29 22 L-17 18 L-21 28 L4 3Z','#f5ed43',2.4,'#3d421d');
      ink('M-2 -2 L-14 7 L-10 7 L-18 16 L2 2Z','#fffbd7');
      g.restore()
    }else if(still){
      const s=(t*.82)%1;
      if(s<.8){
        at(-9-30*s,8+19*s-28*s*s,.37-s,.4+s*.78);
        puff(t,'#c2eb6b',Math.min(1,9*s,(.8-s)*3));g.restore()
      }
      if(s<.3)ink('M-6 0 L-16 2 M-3 5L-10 12',null,2.1)
    }
  }
  function draw(ctx,x,y,scale,time,pose='idle',vy=0){
    g=ctx;
    const t=time,jet=pose==='thrust',run=pose==='run',still=pose==='idle',fall=pose==='fall',hit=pose==='hit',win=pose==='win';
    const stride=sin(17*t), flutter=sin(t*12),sway=sin(4.9*t),brake=Math.max(-1,Math.min(1,vy/340));
    const bob=jet?.7*sin(t*37):run?1.5*cos(34*t):still?1.25*sway:win?-Math.abs(sway)*3:0;
    const hx=still?-12:run?-6:-14,hy=13+bob;
    at(x,y,hit?-.11*sin(34*t):0,scale);
    g.lineCap='round';g.lineJoin='round';
    at(hx-6,hy+3);fumes(t,jet,still);g.restore();
    // Far arm and leg are shaded to keep all four limbs legible at icon size.
    if(run){
      limb(-1,-4,2+13*stride,7,9+21*stride,5-6*stride,8,true);
      limb(hx,hy,3-11*stride,22,1-20*stride,34-7*Math.max(0,-stride),10,true,.42*stride)
    }else if(still){
      limb(0,-6,8,6,18,11+bob,8,true);
      limb(hx,hy,12,19+bob,11,35,10,true,0)
    }else{
      limb(-2,-5,16,win?-6:5,win?32:33,(win?-21:hit?-10:fall?-9:1)+flutter*4,8,true);
      limb(hx,hy,9,7+bob,26,jet?16+flutter*4:24+flutter*3,10,true,-.56+.1*flutter)
    }
    // Soft white capsule torso, drawn over the root of the back limbs.
    at(hx,hy,.025*sway);
    ink('M-10 0C-12 -10 -3 -23 4 -28C9 -34 23 -28 21 -20Q21 -16 14 -5Q10 3 8 6C4 13 -8 11 -10 0Z',chalk,4);
    ink('M-8 0 Q-8 -11 4 -22 Q-2 -8 5 6 Q-4 11 -8 0Z',gray);
    g.restore();
    if(run){
      limb(hx,hy,3+11*stride,22,1+20*stride,34-7*Math.max(0,stride),10,false,-.42*stride)
    }else if(still){
      limb(hx,hy,0,21+bob,-8,35,10,false,0)
    }else{
      const kick=sin(13*t+1.6);
      limb(hx,hy,4,16+bob+2*kick,jet?12+3*kick:4+6*kick,34+1.7*kick,10,false,-.15+.16*kick)
    }
    if(run)limb(0,-4,-8-10*stride,8,-4-22*stride,7+6*stride,8);
    else if(win)limb(-7,-4,-21,-9,-29,-24+4*sway,8);
    else if(still)limb(-8,-4+bob,-20,3+bob,-10,10+bob,8);
    else limb(-6,-5+bob,-21,-2+flutter*3,-32,(jet?-7:fall?-16:-10)+4*flutter,8);
    const headX=run?12:still?8:hit?3:8,headY=-20+bob+brake*1.8;
    at(headX,headY,hit?.24:fall?.15+.052*flutter:jet?-.22+.05*flutter:-.08+.03*sway);
    face(t,pose);g.restore();
    if(hit){at(-22,-25,.25+sin(10*t)*.12);ink('M-2 -4L-8 -15L-1 -13L5 -21L6 -10L16 -9L9 -3L14 5L4 3L-3 10L-5 1L-15 -1Z','#ffe65c',2.2);g.restore()}
    if(win)ink('M26 -34L31 -41 M35 -30L44 -34 M-23 -35L-29 -42',null,2.6);
    g.restore()
  }
  return {draw}
})();
