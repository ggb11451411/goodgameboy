/* SKYRAIL • the fishing village, stacked hillsides and lighthouse bay.
 * Each 32 m block is baked once, including its distant skyline. */
(function(){
'use strict';
window.createScenery=function(scene,lite=false){
  const T=THREE, tau=2*Math.PI, sin=Math.sin, cos=Math.cos;
  let seed=71827;
  function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0; return seed/4294967296}
  const between=(a,b)=>a+rand()*(b-a), pick=arr=>arr[Math.floor(rand()*arr.length)];
  const land=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const paint=()=>new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const glass=paint(), water=paint(), foam=paint(), shine=paint(), lamps=paint(),birdMat=paint();
  const colors=new Map();
  function rgb(c){let a=colors.get(c);if(!a){let v=new T.Color(c);a=[v.r,v.g,v.b];colors.set(c,a)}return a}
  // Flat facets. Quads share indices and have independent vertex tints.
  class Batch {
    constructor(){this.v=[];this.n=[];this.c=[];this.idx=[]}
    face(c,a,b,d,e,upper){
      let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=d[0]-a[0],v=d[1]-a[1],w=d[2]-a[2];
      let nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u,inv=127/(Math.hypot(nx,ny,nz)||1);
      nx=Math.round(nx*inv);ny=Math.round(ny*inv);nz=Math.round(nz*inv);
      const i=this.v.length/3,k=rgb(c),k2=upper?rgb(upper):k;
      this.v.push(...a,...b,...d);this.n.push(nx,ny,nz,nx,ny,nz,nx,ny,nz);
      this.c.push(...k,...k,...k2);this.idx.push(i,i+1,i+2);
      if(e){this.v.push(...e);this.n.push(nx,ny,nz);this.c.push(...k2);this.idx.push(i,i+2,i+3)}
    }
    box(x,y,z,w,h,d,c,below=false){
      const l=x-w/2,r=x+w/2,b=y-h/2,a=y+h/2,f=z+d/2,k=z-d/2;
      this.face(c,[l,b,f],[r,b,f],[r,a,f],[l,a,f]);
      if(x<=1)this.face(c,[r,b,f],[r,b,k],[r,a,k],[r,a,f]);
      if(x>=-1)this.face(c,[l,b,k],[l,b,f],[l,a,f],[l,a,k]);
      this.face(c,[l,a,f],[r,a,f],[r,a,k],[l,a,k]);
      if(below)this.face(c,[l,b,k],[r,b,k],[r,b,f],[l,b,f]);
    }
    east(x,y,z,w,h,c,t){this.face(c,[x,y-h/2,z+w/2],[x,y-h/2,z-w/2],[x,y+h/2,z-w/2],[x,y+h/2,z+w/2],t)}
    south(x,y,z,w,h,c,t){this.face(c,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],t)}
    cone(x,y,z,r,s,h,c,n=8){
      const top=[x,y+h,z];
      for(let j=0;j<n;j++){
        const q=j*tau/n,p=(j+1)*tau/n;
        let a=[x+r*cos(q),y,z+r*sin(q)], b=[x+s*cos(q),y+h,z+s*sin(q)],d=[x+s*cos(p),y+h,z+s*sin(p)],e=[x+r*cos(p),y,z+r*sin(p)];
        if(s){this.face(c,a,b,d,e); this.face(c,b,top,d)}else this.face(c,a,top,e);
      }
    }
    finish(group,m=land){
      if(!this.v.length)return;
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(this.v,3));
      geo.setAttribute('normal',new T.Int8BufferAttribute(this.n,3,true));
      geo.setAttribute('color',new T.Float32BufferAttribute(this.c,3));
      geo.setIndex(this.idx);
      const mesh=new T.Mesh(geo,m);
      mesh.frustumCulled=false;
      group.add(mesh);
      return mesh;
    }
  }
  const navy=0x233e61, white=0xfff9e6, red=0xf44132, gray=0x8297a7;
  const tile=[0x1c69a0,0x247caa,0x274e81,0x188195,0x4871a5,0x336397,0xb35440];
  const walls=[0xfffcf0,0xffebc5,0xfff9e9,0xffdbaf,0xccf0eb,0xecf8fb];
  const leaf=[0x4da539,0x8ccd31,0x70bd34,0x2f9b48,0xa5d440,0x6dbb42];
  const trunks=[0x6c4941,0x754939],chunks=[],rotors=[],boats=[];
  let B,W,H,M,F,S,group;
  function tuft(x,y,z,w,h,d,c,shade=0x287a50,n=6){
    const ring=[],top=[x+between(-.24,.24)*w,y+h,z+between(-.25,.25)*d],bottom=[x,y-h,z];
    for(let k=0;k<n;k++){let t=tau*(k+.6)/n,l=between(.84,1.12);ring.push([x+cos(t)*w*l,y+between(-.25,.28)*h,z+sin(t)*d*l])}
    const near=!lite && x>-22&&x<30&&w<3.8;
    const upper=near?ring.map(([u,v,q],k)=>[x+(u-x)*.72,y+h*(.65+.08*sin(k*7+x)),z+(q-z)*.72]):null;
    if(near)for(let k=0;k<n;k++)ring[k][1]-=h*.23;
    for(let k=0;k<n;k++){
      const m=(k+1)%n,a=ring[k],b=ring[m];
      if(near){
        B.face(c,upper[k],top,upper[m]);
        B.face(c,a,upper[k],upper[m],b);
      }else B.face(c,a,top,b);
      B.face(shade,b,bottom,a);
    }
  }
  function tree(x,y,z,h,tier=0){
    const r=h*.32;
    B.box(x,y+h*.32,z,h*.085,h*.64,h*.085,pick(trunks));
    tuft(x,y+h*.72,z,r,r*1.2,r,pick(leaf),0x238151);
    if(tier&&!lite&&x>-16&&x<0){
      const saved=seed;
      const s=x<-10?1:-1;
      tuft(x+r*.16,y+h*.62,z+r*.73*s,r*.7,r*.84,r*.74,pick(leaf),0x1a7a42,5);
      tuft(x+r*.42,y+h*.76,z-r*.57*s,r*.72,r*.79,r*.68,pick(leaf),0x27814c,5);
      tuft(x-r*.32,y+h*.881,z+r*.12,r*.75,r*.79,r*.74,pick(leaf),0x599e36,5);
      seed=saved;
    }
    if(!tier){
      tuft(x+r*.64,y+h*.57,z-r*.45,r*.76,r*.98,r*.79,pick(leaf),0x1d8548);
      tuft(x-r*.24,y+h*.59,z+r*.72,r*.68,r*.84,r*.86,pick(leaf),0x197c54);
      tuft(x+r*.22,y+h*.88,z+r*.24,r*.68,r*.64,r*.68,pick(leaf),0x52a832);
    }
  }
  function pine(x,y,z,h){
    B.box(x,y+h*.26,z,.22,h*.52,.22,0x674841);
    for(let f=0;f<3;f++)B.cone(x,y+h*(.19+.17*f),z,h*(.206-.038*f),0,h*(.38+.046*f),[0x09604f,0x137658,0x2c9661][f],6);
  }
  function roof(x,y,z,w,d,p,c,detail){
    const l=x-w/2,r=x+w/2,f=z+d/2,k=z-d/2;
    B.box(x,y-.09,z,w,.18,d,navy,true);
    B.face(white,[l,y,f],[r,y,f],[x,y+p,f]);
    B.face(c,[l,y,f],[x,y+p,f],[x,y+p,k],[l,y,k]);
    B.face(c,[x,y+p,f],[r,y,f],[r,y,k],[x,y+p,k]);
    if(!detail)return;
    B.box(x,y+p,z,.19,.14,d+.14,c);
    B.box(r,y-.075,z,.08,.09,d,0x89b3c8,true);
    for(let s of [-1,1]){
      const u=x+s*w/2;
      B.face(c,[x,y+p+.05,f+.03],[u,y+.06,f+.03],[u,y-.16,f+.03],[x,y+p-.17,f+.03]);
      B.face(navy,[x,y+p-.12,f+.04],[u,y-.12,f+.04],[u,y-.17,f+.04],[x,y+p-.18,f+.04]);
    }
    for(let q=f-.4;q>k;q-=.58)B.face(0x4c8ab1,[x,y+p+.016,q],[r,y+.016,q],[r,y+.016,q-.038],[x,y+p+.016,q-.038]);
  }
  function pane(x,y,z,w,h,east,detail){
    function rect(batch,off,dx,dy,a,b,c,t){
      if(east)batch.east(x+off,y+dy,z+dx,a,b,c,t);
      else batch.south(x+dx,y+dy,z+off,a,b,c,t);
    }
    rect(B,.01,0,0,w+.17,h+.17,0x35475e);
    rect(W,.023,0,0,w,h,0xc1e0f1,0xfffaf0);
    if(!detail){
      if(x>-22&&!lite){
        rect(B,.039,0,0,.066,h,0x27425c);
        rect(B,.039,0,-h/2-.16,w+.38,.14,0xbbcdde);
      }
      return;
    }
    rect(B,.04,0,0,.063,h,0x27425c);
    rect(B,.041,0,h*.3,w,.054,0x345674);
    rect(B,.046,0,-h/2-.1,w+.29,.1,0xd0e2e9);
    rect(W,.047,-w*.31,-.08,w*.24,h*.53,0xfaf8dc);
    rect(B,.03,0,h*.5+.13,w+.22,.073,0x96a8b7);
  }
  function house(x,y,z,w,d,floors,tier,shop=0){
    const h=floors*2.63, front=z+d/2,side=x+w/2,c=pick(walls),roofc=pick(tile);
    B.box(x,y+(h-.35)/2,z,w,h+.35,d,c);
    if((tier===2&&rand()<.52)||(floors>=4&&rand()<.8)){
      B.box(x,y+h,z,w+.37,.3,d+.32,white,true);
      B.box(x-.54,y+h+.59,z-.6,w*.43,1.18,d*.31,c);
      B.box(x-.54,y+h+1.17,z-.6,w*.46,.13,d*.34,gray);
    }else roof(x,y+h,z,w+.79,d+.86,between(.87,1.65),roofc,!tier);
    for(let j=0;j<floors;j++){
      let level=y+j*2.63+1.4;
      if(!tier){
        B.east(side+.015,level+.91,z,d,.55,0xcbc5b7,c);
        B.south(x,level+.91,front+.015,w,.55,0xadbac4,c);
      }
      for(let s of [-1,1]){
        pane(x+w*.224*s,level,front+.025,w*.275,1.31,false,!tier);
        if(!shop||j>0)pane(side+.02,level,z+d*.221*s,d*.293,1.34,true,!tier);
      }
      if(tier===2)continue;
      if(j&&((shop&&j===1)||rand()<.44)){
        B.box(side+.36,level-.83,z,.94,.18,d-.38,0x97a6b0,true);
        B.box(side+.76,level-.05,z,.075,.09,d-.43,navy);
        B.box(side+.76,level-.47,z,.1,.46,d-.43,0xb8d1dd);
        for(let t=-d/2+.26;t<d/2-.16;t+=.65)B.box(side+.75,level-.41,z+t,.052,.74,.052,navy);
        if(!tier)for(let t=0;t<3;t++)B.east(side+.846,level-.17,z-1.47+t, .8,.79,[0xf7af37,0xfffaf2,0x448bbe][t]);
      }
    }
    if(!tier){
      B.box(side-.09,y+h*.5,front+.12,.103,h,.13,0x87a0af);
      if(shop)storefront(side,y,z,d,shop);
      else {
        B.box(side+.19,y+.63,front-.9,.47,.75,1.05,0xcbdde3);
        for(let k=0;k<4;k++)B.east(side+.445,y+.41+k*.135,front-.91,.83,.06,gray);
      }
      if(rand()>.44){
        B.box(x-.17,y+h+1.71,z, .068,2.7,.068,navy);
        B.box(x-.17,y+h+2.83,z,1.56,.047,.05,navy);
        for(let k=0;k<4;k++)B.box(x-.71+k*.36,y+h+2.84,z,.038,.041,.79,navy);
      }
    }
  }
  function storefront(x,y,z,d,kind){
    const c=[0,0xe8392c,0x008daa,0xfa921d][kind],f=z+d/2;
    B.east(x+.06,y+1.14,z,d-.42,2.29,0x233852);
    for(let j=0;j<4;j++){
      W.east(x+.07,y+1.22,z+(j-1.5)*(d-.5)/4,(d-.88)/4,1.85,0x698294,0xe3f3f4);
      B.east(x+.08,y+.94,z+(j-1.5)*(d-.5)/4,(d-.88)/4,.088,white);
    }
    const dd=(d-.12)/11;
    for(let k=0;k<11;k++){
      const q=f-.06-k*dd,cc=k%2?white:c;
      B.face(cc,[x+.045,y+2.7,q],[x+1.28,y+2.3,q],[x+1.28,y+2.3,q-dd],[x+.045,y+2.7,q-dd]);
      B.east(x+1.28,y+2.16,q-dd/2,dd,.29,cc);
    }
    // A pair of lanterns and a hanging shop sign.
    for(const s of [-1,1]){
      const q=z+s*(d*.5-.52);
      B.cone(x+1.096,y+1.51,q,.21,.21,.56,kind===1?red:0xffda61,7);
      B.box(x+1.096,y+1.81,q,.25,.75,.25,navy);
      B.cone(x+1.096,y+1.47,q,.174,.174,.075,navy,7);
    }
    B.box(x+.71,y+3.52,f-.47,1.35,.11,.1,navy,true);
    B.box(x+.85,y+2.87,f-.47,.94,1.22,.19,white,true);
    B.south(x+.85,y+2.87,f-.36,.818,1.082,c);
    for(let j=0;j<3;j++){
      const u=x+.85,v=y+2.58+.235*j;
      B.face(white,[u-.31,v+.07,f-.35],[u-.015,v+.18,f-.35],[u+.31,v+.07,f-.35],[u,v-.037,f-.35]);
    }
    const q=z-d*.5+.78;
    B.box(x+.72,y+.95,q,.86,1.9,1.17,kind===1?red:0x1f65bb);
    H.east(x+1.16,y+1.34,q,1.04,.86,white);
    for(let i=0;i<2;i++)for(let j=0;j<5;j++)B.east(x+1.18,y+1.17+i*.35,q-.39+j*.19,.117,.246,[0x16afed,red,0x1a83b7,0xf4bb22,0x40ad65][(j+i)%5]);
    B.east(x+1.17,y+.29,q,.77,.24,navy);
    B.east(x+1.17,y+.67,q-.26,.36,.17,0x84cdd6);
  }
  function shrine(z,y){
    for(let j=0;j<12;j++){
      const h=.23*(j+1);
      B.box(-8.03-j*.48,y+h*.5-.1,z,.485,h+.2,4.62,0x899cac);
      B.box(-7.79-j*.48,y+h-.015,z,.067,.052,4.63,0xc1d3d7);
    }
    const x=-7.51;
    for(let s of [-1,1]){
      const q=z+s*1.88;
      B.cone(x,y,q,.225,.176,4.88,red,8);
      B.cone(x,y,q,.269,.268,.69,navy);
      B.cone(x,y+.68,q,.275,.26,.092,0xf8b545);
      pine(x-2.6,y+.38,z+s*3.36,between(5.4,7.5));
      B.box(x,y+4.81,z+s*1.9,.55,.27,.54,0xad3324);
    }
    B.box(x,y+3.83,z,.27,.25,5.44,red,true);
    B.box(x,y+4.81,z,.45,.34,6.3,red,true);
    B.box(x,y+5.05,z,.71,.21,6.78,navy,true);
    for(let s of [-1,1])B.face(navy,[x+.36,y+4.95,z+s*2.25],[x+.36,y+5.19,z+s*2.25],[x+.36,y+5.43,z+s*3.54],[x+.36,y+5.1,z+s*3.54]);
    B.box(x+.13,y+4.26,z,.09,.84,.65,0xf6c254);
    B.east(x+.19,y+4.26,z,.54,.73,0x24344c);
    temple(-15,y+2.76,z,1);
  }
  function temple(x,y,z,floors){
    B.box(x,y-1.04,z,6.26,2.08,6.26,0x596982);
    let w=7;
    for(let f=0;f<floors;f++){
      B.box(x,y+.88,z,w*.635,1.88,w*.635,red);
      B.box(x,y+1.12,z,w*.65,.72,w*.65,navy);
      for(let k=-2;k<=2;k++){
        H.east(x+w*.329,y+1.11,z+k*w*.119,.34,.46,white);
        H.south(x+k*w*.119,y+1.11,z+w*.329,.34,.46,white);
      }
      B.box(x,y+1.79,z,w*.97,.22,w*.97,0xbe3b25,true);
      B.box(x,y+1.92,z,w,.19,w,navy,true);
      const apex=[x,y+4.18,z];
      for(let k=0;k<4;k++){
        let q=(k+.5)*tau/4,p=(k+1.5)*tau/4;
        B.face(0x266581,[x+.716*w*cos(q),y+2,z+.716*w*sin(q)],apex,[x+.716*w*cos(p),y+2,z+.716*w*sin(p)]);
      }
      y+=2.37;w*=.887;
    }
    B.cone(x,y+1.05,z,.186,.032,2.55,0xf6ab30,5);
  }
  function clockTower(x,y,z){
    B.box(x,y+5,z,4,10,4,0xffdfa4);
    B.box(x,y+7.16,z,4.36,.32,4.36,white,true);
    B.box(x,y+10,z,4.7,.38,4.7,navy,true);
    for(let j=0;j<3;j++){
      B.east(x+2.03,y+4.06,z+(j-1)*1.1,.64,4.45,0x347692);
      B.south(x+(j-1)*1.1,y+4.06,z+2.03,.64,4.45,0x347692);
    }
    H.east(x+2.04,y+8.56,z,2.2,2.2,white);
    H.south(x,y+8.56,z+2.04,2.2,2.2,white);
    for(let j=0;j<12;j++){
      const q=tau*j/12;
      B.east(x+2.064,y+8.56+cos(q)*.88,z+sin(q)*.88,.1,.13,navy);
      B.south(x+sin(q)*.88,y+8.56+cos(q)*.88,z+2.064,.1,.13,navy);
    }
    B.east(x+2.083,y+8.92,z,.11,.76,navy);
    B.east(x+2.082,y+8.56,z-.24,.61,.12,navy);
    B.south(x,y+8.92,z+2.083,.11,.76,navy);
    B.south(x-.24,y+8.56,z+2.082,.61,.12,navy);
    for(let k=0;k<4;k++){
      const q=(k+.5)*tau/4,p=(k+1.5)*tau/4;
      B.face(red,[x+3.31*cos(q),y+10.16,z+3.31*sin(q)],[x,y+14.35,z],[x+3.31*cos(p),y+10.16,z+3.31*sin(p)]);
    }
    B.box(x,y+14.51,z,.1,1.9,.1,navy);
  }
  function pole(z){
    const x=-6.15,y=6.38;
    B.box(x,2.95,z,.166,7.52,.166,0x5e6a7a);
    B.box(x,y-.19,z,1.57,.14,.13,0x374458,true);
    B.box(x-.29,y-1.27,z,.44,.78,.44,0x718095,true);
    B.box(x,y-1.94,z,.225,.112,.225,navy,true);
    B.box(x,.59,z,.206,.86,.206,0xeb991a);
    for(let v=0;v<3;v++){
      const u=x+(v-1)*.64;
      B.box(u,y,z,.116,.28,.128,0xcadde3);
      for(let k=0;k<5;k++){
        const a=y+.09-.44*sin(k*Math.PI/5),b=y+.09-.44*sin((k+1)*Math.PI/5);
        B.face(0x243654,[u,a,z-k*3.2],[u,b,z-(k+1)*3.2],[u,b+.033,z-(k+1)*3.2],[u,a+.033,z-k*3.2]);
      }
    }
  }
  function town(i){
    const base=-.62;
    B.box(-9.01,-3.64,-16,7.42,5.85,32,0x6b8096);
    B.box(-9.1,-.79,-16,7.92,.34,32,0xd3cbb4);
    B.box(-5.23,-.51,-16,.17,.3,32,white);
    B.box(-20,-2.57,-16,15.2,9.1,32,0x7b9877);
    B.box(-32,1.24,-16,14.6,12.48,32,0x669273);
    B.box(-48,2.97,-16,18,15.16,32,0x548a73);
    tuft(-55,9,-16,17,between(8,19),32,0x40856e,0x397c6b,8);
    tuft(-81,7,-10,31,between(14,30),39,0x498378,0x448380,9);
    for(let j=0;j<4;j++){
      const z=-4-j*8;
      const isGate=(i===0&&j===2)||(i===5&&j===1);
      const isPark=(i===0&&j===0)||((i===3||i===6)&&j>0)||(i>0&&(i+j*2)%7===0);
      if(isGate)shrine(z,base);
      else if(isPark){
        for(let k=0;k<(lite?1:3);k++){
          const x=-9.86+between(-1.8,1.44),q=z+between(-3,3);
          if(k===0&&i%2)pine(x,base,q,between(4.56,8.6));else tree(x,base,q,between(3.7,6.7),lite?1:0);
        }
      }else{
        const f=i===0&&j===1?2:pick([1,2,2,2,3]),shop=i===0&&j===1?1:pick([0,0,1,2,3]);
        house(-10.31+between(-.49,.02),base,z,5.49,between(5.42,6.31),f,lite?2:0,shop);
      }
      if(!lite){
        tree(-7.3,base,z+3.58,between(2.39,4.86),1);
        for(let k=0;k<6;k++){
          const q=z+3.36-k*1.4;
          tuft(-5.83,base+.26,q,.54,between(.44,1.16),between(.64,1.01),pick(leaf));
          if(k%2)tuft(-5.58,base+.75,q,.3,.34,.48,pick([0xff7775,0xf4ca42,0xefa4bd]),0x68b444,5);
        }
        if(j%2===0)pole(z+.68);
      }
      const h=2.1+between(.23,2.61);
      B.box(-17.46,(h+1.46)/2,z,9.06,h-1.46,8,0x96a785);
      if((i===1||i===7)&&j===1)clockTower(-17,h,z);
      else if(i!==3&&!lite)house(-17.42,h,z,6.48,6.95,pick([1,2,2,3,3,4]),1);
      else tree(-16,h,z,between(4.2,8.8),1);
      if(!lite)for(let k=0;k<3;k++)tree(-14-rand()*2.1,h,z+between(-4,4),between(3.2,6.77),1);
    }
    for(let j=0;j<3;j++){
      let z=-5.36-j*10.67;
      if((i===0||i===4)&&j===2)temple(-27.6,8.55,z,3);
      else if(!lite&&i%3!==0)house(-29.96,7.46,z,8.81,9.27,pick([2,3,4]),2);
      if(!lite)for(let k=0;k<3;k++){
        tree(-24.72,7.22,z-3.7+3.5*k,between(4.88,8.4),1);
        tree(-40.44,10,z-3.7+3.5*k,between(6,11),1);
      }
    }
  }
  // Offshore stacks have a dark basalt skirt, then sand, grass and a ring of breakers.
  const seaY=-5.96;
  function island(x,z,r,h){
    const sides=lite?6:10;
    const ring=[];
    for(let k=0;k<sides;k++){
      const t=k*tau/sides,b=between(.86,1.16);
      const pt=(s,dy)=>[x+r*cos(t)*s*b,seaY+h*dy,z+r*sin(t)*s*b*.91];
      ring.push([pt(1.26,.011),pt(1.06,.019),pt(.94,.12),pt(.85,between(.57,.86)),pt(.64,1)]);
    }
    for(let i=0;i<sides;i++){
      const a=ring[i],b=ring[(i+1)%sides];
      F.face(0xb8f6ef,a[0],a[1],b[1],b[0]);
      B.face(0xf6dfa8,a[1],a[2],b[2],b[1]);
      B.face(pick([0x697690,0x506987,0x718595]),a[2],a[3],b[3],b[2]);
      B.face(0x589e52,a[3],a[4],b[4],b[3]);
      B.face(0x96ca49,a[4],[x,seaY+h,z],b[4]);
    }
    return seaY+h;
  }
  function lighthouse(x,y,z){
    B.cone(x,y,z,1.49,1.39,.7,navy,10);
    B.cone(x,y+.7,z,1.39,.85,7.08,white,10);
    B.cone(x,y+2.32,z,1.288,1.17,1.58,red,10);
    B.cone(x,y+5.4,z,1.072,.959,1.46,red,10);
    for(let k=0;k<3;k++){
      B.south(x,y+1.5+k*2.38,z+1.35-k*.164,.32,.68,navy);
      B.east(x-1.35+k*.164,y+1.5+k*2.38,z,.32,.68,navy);
    }
    B.cone(x,y+7.58,z,1.08,1.52,.43,navy,10);
    B.cone(x,y+8.01,z,1.55,1.55,.19,red,10);
    B.cone(x,y+8.2,z,.76,.76,.31,navy);
    H.cone(x,y+8.51,z,.75,.75,1.05,0xffef87);
    B.cone(x,y+9.56,z,1.04,1.04,.16,navy);
    B.cone(x,y+9.72,z,1.16,.18,.87,red,10);
    B.cone(x,y+10.59,z,.09,.04,.86,navy,5);
    if(!lite)for(let k=0;k<10;k++){
      const t=tau*k/10,q=tau*(k+1)/10;
      const a=x+1.42*cos(t),b=z+1.42*sin(t),c=x+1.42*cos(q),d=z+1.42*sin(q);
      B.box(a,y+8.53,b,.071,.74,.071,navy);
      B.face(navy,[a,y+8.91,b],[c,y+8.91,d],[c,y+8.81,d],[a,y+8.81,b]);
      B.box(x+.76*cos(t),y+9.04,z+.76*sin(t),.077,1.08,.077,navy);
    }
    B.box(x+2.2,y+.85,z,2.61,1.74,2.81,white);
    roof(x+2.2,y+1.69,z,2.98,3.07,.86,red,false);
    B.south(x+2.24,y+.91,z+1.419,.54,1.12,navy);
    for(let k=0;k<3;k++)tuft(x-2.2,y+.37,z-1.34+k*1.31,.86,.92,1.06,pick(leaf));
  }
  function turbine(x,y,z,h){
    const r=h*.383;
    B.cone(x,y,z,h*.039,h*.016,h,white,7);
    B.cone(x,y+.78,z,h*.04,h*.038,.6,red,7);
    B.box(x,y+h,z,.74,.72,1.72,white,true);
    const t=new Batch();
    for(let k=0;k<3;k++){
      const a=tau*k/3;
      const p=(u,v)=>[r*(u*cos(a)-v*sin(a)),r*(u*sin(a)+v*cos(a)),0];
      t.face(0xdff8ff,p(.01,-.026),p(.259,-.09),p(.851,-.039),p(.851,.015));
      t.face(white,p(.01,-.026),p(.851,.015),p(.224,.042),p(.017,.023));
      t.face(0xff7456,p(.851,-.039),p(1,-.015),p(1,.011),p(.851,.015));
    }
    t.box(0,0,.021,.51,.51,.37,white);
    let blade=t.finish(group);
    blade.position.set(x,y+h,z+.97);
    blade.rotation.y=-.61;
    rotors.push({blade,speed:between(.44,.78),offset:rand()*tau});
  }
  function boat(x,z,r){
    const a=new Batch();
    a.face(0x1d4c83,[-1.1,0,.61],[1.14,0,.61],[1.56,.41,.61],[-1.43,.41,.61]);
    a.box(0,.36,0,2.64,.23,1.14,white);
    a.box(.19,.63,0,.95,.44,.79,0xfff7e9);
    a.box(0,1.95,0,.075,3.4,.075,navy);
    a.face(0xfffff6,[-.071,3.53,.06],[-1.54,.87,.06],[-.071,.87,.06]);
    a.face(0xe3fafb,[.08,3.16,.031],[.08,.83,.031],[1.36,.83,.031]);
    a.face(0xf85a37,[.08,2.45,.046],[.08,2.04,.046],[.696,2.04,.046],[.477,2.45,.046]);
    a.face(0xffbb39,[0,3.81,0],[0,3.49,0],[.82,3.71,0]);
    const b=a.finish(group);
    b.position.set(x,seaY,z);
    b.scale.setScalar(r);b.rotation.y=.48;
    boats.push({b,x,off:rand()*tau});
  }
  function sea(i){
    let X=lite?[4.64,13,29,60,128]:[4.64,8,13,19,26,35,47,63,84,106,134];
    let C=lite?[0x65f2e5,0x16d8e3,0x059aca,0x1074b6,0x58adcf]:
      [0x7cf9eb,0x41e9e0,0x1edfe1,0x06ccdc,0x05b6d8,0x009dc9,0x098ac4,0x167ebe,0x328dc3,0x5eaccb,0x74c2e2];
    for(let j=0;j<X.length-1;j++){
      const a=X[j],b=X[j+1],step=lite?8:4;
      for(let k=0;k<32;k+=step){
        M.face(C[j],[a,seaY,-k-step],[a,seaY,-k],[b,seaY,-k],[b,seaY,-k-step],C[j+1]);
      }
    }
    for(let k=0;k<(lite?36:164);k++){
      const x=between(5.6,65),z=-rand()*32,y=seaY+between(.02,.065),d=between(.09,.34),w=between(.37,2.37),c=k%3?0xc2fdf6:0xffffff;
      (k%4?F:S).face(c,[x-w,y,z],[x-.08*w,y,z+d],[x+w,y,z+.21*d],[x+.24*w,y,z-d*.42]);
    }
    if(i===1||i===6){
      const x=i===1?11.51:18.4,z=-10;
      lighthouse(x,island(x,z,5.18,3.21),z);
    }
    if(i===1||i===3||i===5){
      const x=i===3?13.12:27.2,z=-21;
      turbine(x,island(x,z,3.53,2.53),z,between(12.7,16.55));
      if(!lite)turbine(x+12,island(x+12,-11,3.73,2.72),-11,between(11.95,16.76));
    }
    if(i===0||i===2||i===4||i===7)boat(i===0?12.91:between(10.6,19.4),i===0?-22:-13,between(1.56,2.16));
    if(!lite)boat(between(32,53),-between(5,25),between(1.59,2.61));
    const x=between(49,77),h=island(x,-15,13.3,between(5.67,11.36));
    tuft(x,h-.38,-15,8.1,between(2.7,7.9),7.2,0x70ad61);
    if(!lite)for(let k=0;k<6;k++)tree(x-5+rand()*7,h,-10-k*2,between(2.9,6),1);
    if(i===2||i===5||i===7){
      const x=between(10.18,14.85),y=island(x,-26.7,4.54,between(3.61,6.46));
      tree(x+.94,y,-26.71,4.14);
      pine(x-.74,y,-25.61,5.49);
      tuft(x-1.31,y+.44,-28.61,1.15,.99,1.33,0x7acc3a);
    }
  }
  // A second color ramp reflects the warm sky across the near water at dusk.
  const blendWater=[];
  function bakeWater(mesh){
    const p=mesh.geometry.attributes.position, c=mesh.geometry.attributes.color, day=c.array.slice(),dusk=c.array.slice();
    for (let k=0;k<p.count;k++){
      const x=p.getX(k),q=Math.exp(-.066*(x-4.64)),t=Math.exp(-.0045*(x-29)*(x-29));
      dusk[k*3]=.136+q*.91+t*.064;
      dusk[k*3+1]=.132+q*.319;
      dusk[k*3+2]=.421-q*.16+t*.036;
    }
    blendWater.push({c,day,dusk});
  }
  let phase=0;
  function reflectDusk(target,rate){
    if(phase===target||rate<=0)return;
    phase+=(target-phase)*rate;
    if(Math.abs(phase-target)<.003)phase=target;
    for(const item of blendWater){
      const {c,day,dusk}=item;
      for(let i=0;i<c.array.length;i++)c.array[i]=day[i]+phase*(dusk[i]-day[i]);
      c.needsUpdate=true;
    }
  }
  const chunkCount=8,loop=chunkCount*32;
  for(let i=0;i<chunkCount;i++){
    group=new T.Group();group.name='Shore '+i;
    B=new Batch();W=new Batch();H=new Batch();M=new Batch();F=new Batch();S=new Batch();
    town(i);sea(i);
    B.finish(group);W.finish(group,glass);H.finish(group,lamps);
    bakeWater(M.finish(group,water));F.finish(group,foam);const sparkles=S.finish(group,shine);
    scene.add(group);chunks.push({group,sparkles,offset:8-32*i});
  }
  B=W=H=M=F=S=null;
  const flock=new Batch(),gulls=[];
  for(let i=0;i<8;i++){
    const r=between(.59,1.17);
    gulls.push({r,x:between(6.2,17.1),y:between(6.3,10.74),z:between(-49,-18),off:rand()*tau});
    for(let k=0;k<2;k++){
      flock.face(0xffffff,[0,0,0],[1,1,0],[1,0,0],[0,0,1]);
      flock.face(0xe8f6ff,[0,0,0],[1,1,0],[1,0,0]);
    }
  }
  const birds=flock.finish(scene,birdMat);
  const coords=birds.geometry.getAttribute('position');
  coords.setUsage(T.DynamicDrawUsage);
  function animateGulls(time){
    let j=0;
    for(const g of gulls){
      const w=g.r,t=time+g.off,x=g.x+5.46*sin(.33*t),y=g.y+1.21*sin(.73*t),z=g.z+7.38*cos(.29*t),f=.36*sin(4.41*t);
      for(const a of [-w,w]){
        const dx=x+a*.53,h=y+w*(.25+f*.47);
        coords.setXYZ(j++,x,y,z+.19);
        coords.setXYZ(j++,dx,h,z);
        coords.setXYZ(j++,dx,h-.13*w,z-.21);
        coords.setXYZ(j++,x,y-w*.14,z-.06);
        coords.setXYZ(j++,dx,h,z);
        coords.setXYZ(j++,x+a,y+f*w,z+.11);
        coords.setXYZ(j++,dx,h-.13*w,z-.21);
      }
    }
    coords.needsUpdate=true;
  }
  const palettes=[
    [0x4b8cb2,0xffffff,0xdafaff,0xffffff,0xfff8e4,0xffffff],
    [0xffbb75,0xffffff,0xffc9a9,0xfff3d0,0xffb852,0xffece3],
    [0xffcb72,0x334779,0x647cbd,0xa2ecff,0xffb85f,0x688ab6]
  ].map(row=>row.map(n=>new T.Color(n)));
  const mats=[glass,water,foam,shine,lamps,birdMat];
  let lastTime=-1;
  function update(dist,time,zone){
    for(const c of chunks){
      let z=(dist+c.offset)%loop;
      if(z>42)z-=loop;
      c.group.position.z=z;
      c.group.visible=z>=-145&&z<42;
      if(c.sparkles)c.sparkles.position.x=.76*sin(time*1.1+c.offset);
    }
    for(const r of rotors)r.blade.rotation.z=r.offset-time*r.speed;
    for(const s of boats){
      s.b.position.y=seaY+.09*sin(time*2.29+s.off);
      s.b.position.x=s.x+1.24*sin(.39*time+s.off);
      s.b.rotation.z=.055*sin(1.56*time+s.off);
    }
    animateGulls(time);
    const palette=palettes[zone]||palettes[0];
    const rate=lastTime<0||time<lastTime?1:1-Math.exp((lastTime-time)*2.48);
    lastTime=time;
    reflectDusk(zone===1?1:0,rate);
    for(let i=0;i<mats.length;i++)mats[i].color.lerp(palette[i],rate);
    const blink=1+.29*sin(time*3.5);
    shine.color.copy(palette[3]).multiplyScalar(blink);
  }
  update(0,0,0);
  return {update};
};
})();
