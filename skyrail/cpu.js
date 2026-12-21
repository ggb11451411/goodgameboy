// Portable rasterizer used on devices exposing Canvas 2D but no WebGL.
// Shares the real meshes, textures, transforms, camera and bend with the GPU path.
window.createCPU = function (canvas) {
  'use strict';
  const ctx = canvas.getContext('2d',{alpha:true});
  let W,H,image,pixels,depth;
  function setSize(w,h){
    w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h));
    if (W===w&&H===h) return;
    canvas.width=W=w; canvas.height=H=h;
    image=ctx.createImageData(w,h);
    pixels=new Uint32Array(image.data.buffer);
    depth=new Float32Array(w*h);
  }
  const gamma=new Uint8Array(4097);
  for(let i=0;i<=4096;i++){
    const v=i/4096;
    gamma[i]=Math.round((v<0.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055)*255);
  }
  function rgb(v){ return gamma[v>=1?4096:v<0?0:(v*4096+.5)|0] }
  const texCache=new WeakMap();
  function getTexture(tex,ground){
    const img=tex.image;
    if(!img?.width||!img.height)return null;
    let data=texCache.get(tex);
    if(!data||data.version!==tex.version){
      const w=img.width,h=img.height;
      let bytes;
      if(ArrayBuffer.isView(img.data))bytes=img.data;
      else {
        let c=img;
        if(!img.getContext){
          c=document.createElement('canvas');c.width=w;c.height=h;
          c.getContext('2d').drawImage(img,0,0);
        }
        bytes=c.getContext('2d').getImageData(0,0,w,h).data;
      }
      data={w,h,buf:new Uint32Array(bytes.buffer,bytes.byteOffset,w*h),version:tex.version};
      // Downsample the long, high-frequency ground textures once. Each
      // scanline then chooses a footprint, avoiding shimmer as the track moves.
      if(ground&&w*h>=262144&&w%16===0&&h%16===0){
        data.mips=[data.buf];
        for(let level=1;level<=4;level++){
          const src=data.mips[level-1],a=w>>level,b=h>>level;
          const dst=new Uint32Array(a*b);
          for(let y=0;y<b;y++)for(let x=0;x<a;x++){
            const i=y*4*a+2*x,j=i+2*a, m=0xff00ff;
            const p=src[i],q=src[i+1],r=src[j],s=src[j+1];
            const rb=(((p&m)+(q&m)+(r&m)+(s&m)+0x20002)>>>2)&m;
            const ag=((((p>>>8)&m)+((q>>>8)&m)+((r>>>8)&m)+((s>>>8)&m)+0x20002)>>>2)&m;
            dst[y*a+x]=rb|(ag<<8);
          }
          data.mips.push(dst);
        }
      }
      texCache.set(tex,data);
    }
    return data;
  }
  let cx,cy,fx,fy,near,far,view,bendX,bendY,fr,fg,fb,f0,finv;
  let spotX,spotY,spotZ,dr,dg,db,hr,hg,hb,gr,gg,gb;
  let levels,texel,tw,th,alpha,cutoff,write,doFog;
  let X,Y,Z,flags,capacity=0;
  // Inverse depth is linear in screen space. Clip spans to the viewport,
  // then interpolate depth and perspective-correct UVs only where needed.
  function spanTri(a,b,c,col,ua,va,ub,vb,uc,vc){
    let x0=X[a],x1=X[b],x2=X[c],y0=Y[a],y1=Y[b],y2=Y[c],
        z0=Z[a],z1=Z[b],z2=Z[c];
    if (y0>y1){let t=x0;x0=x1;x1=t;t=y0;y0=y1;y1=t;t=z0;z0=z1;z1=t;t=ua;ua=ub;ub=t;t=va;va=vb;vb=t}
    if (y1>y2){let t=x2;x2=x1;x1=t;t=y2;y2=y1;y1=t;t=z2;z2=z1;z1=t;t=uc;uc=ub;ub=t;t=vc;vc=vb;vb=t}
    if (y0>y1){let t=x0;x0=x1;x1=t;t=y0;y0=y1;y1=t;t=z0;z0=z1;z1=t;t=ua;ua=ub;ub=t;t=va;va=vb;vb=t}
    let top=Math.max(0,Math.ceil(y0-.5)),bot=Math.min(H,Math.ceil(y2-.5));
    if(top>=bot)return;
    const dx1=x1-x0,dx2=x2-x0,dy1=y1-y0,dy2=y2-y0;
    const det=dx1*dy2-dx2*dy1;
    if(Math.abs(det)<.0001)return;
    const id=1/det, xstep=dx2/dy2, tstep=dy1?dx1/dy1:0, bstep=y2>y1?(x2-x1)/(y2-y1):0;
    const dzx=((z1-z0)*dy2-(z2-z0)*dy1)*id,dzy=((z2-z0)*dx1-(z1-z0)*dx2)*id;
    let dux=0,duy=0,dvx=0,dvy=0;
    if(texel){
      ua*=z0;va*=z0;ub=ub*z1-ua;vb=vb*z1-va;uc=uc*z2-ua;vc=vc*z2-va;
      dux=(ub*dy2-uc*dy1)*id;duy=(uc*dx1-ub*dx2)*id;
      dvx=(vb*dy2-vc*dy1)*id;dvy=(vc*dx1-vb*dx2)*id;
    }
    const r=col&255,g=(col>>8)&255,bl=(col>>16)&255;
    const solid=!texel&&alpha===255&&write;
    for(let y=top;y<bot;y++){
      const yoff=y+.5-y0,along=x0+xstep*yoff,other=y+.5<y1?x0+tstep*yoff:x1+bstep*(y+.5-y1);
      const l=Math.max(0,Math.ceil(Math.min(along,other)-.5)),e=Math.min(W,Math.ceil(Math.max(along,other)-.5));
      if(l>=e) continue;
      const xoff=l+.5-x0, last=y*W+e;
      let inv=z0+dzx*xoff+dzy*yoff,p=y*W+l;
      if(solid){
        for(;p<last;p++,inv+=dzx){
          if(inv<depth[p])continue;
          depth[p]=inv; pixels[p]=col;
        }
        continue;
      }
      let u=ua+dux*xoff+duy*yoff,v=va+dvx*xoff+dvy*yoff;
      if(levels&&write&&alpha===255){
        const mid=(last-p)*.5, tz=1/(inv+dzx*mid);
        const footprint=Math.max(Math.abs((dux-dzx*(u+dux*mid)*tz)*tz),
            Math.abs((dvy-dzy*(v+dvx*mid)*tz)*tz)*.56);
        const lod=footprint<1.85?0:footprint<3.7?1:footprint<7.4?2:footprint<14.8?3:4;
        const mip=levels[lod],mw=tw>>lod,mh=th>>lod,scale=1/(1<<lod);
        let fog=doFog?Math.min(1,Math.max(0,(tz-f0)*finv)):0;fog=fog*fog*(3-2*fog);
        const mr=r*(1-fog)/255,mg=g*(1-fog)/255,mb=bl*(1-fog)/255;
        const br=fr*fog+.5,bg=fg*fog+.5,bb=fb*fog+.5;
        const direct=!fog&&(col&0xffffff)===0xffffff;
        for(;p<last;p++,inv+=dzx,u+=dux,v+=dvx){
          if(inv<depth[p])continue;
          const t=scale/inv,tx=Math.min(mw-1,Math.max(0,(u*t)|0)),ty=Math.min(mh-1,Math.max(0,(v*t)|0));
          const s=mip[ty*mw+tx];
          depth[p]=inv;
          pixels[p]=direct?s:0xff000000|((s&255)*mr+br)|((((s>>8)&255)*mg+bg)<<8)|((((s>>16)&255)*mb+bb)<<16);
        }
        continue;
      }
      for(;p<last;p++,inv+=dzx,u+=dux,v+=dvx){
        if(inv<depth[p])continue;
        let rr=r,gg=g,bb=bl,aa=alpha;
        if(texel){
          const tz=1/inv;
          const tx=Math.min(tw-1,Math.max(0,(u*tz)|0)),ty=Math.min(th-1,Math.max(0,(v*tz)|0));
          const s=texel[ty*tw+tx];
          aa=alpha*(s>>>24)/255;
          if(aa<=cutoff) continue;
          rr=rr*(s&255)/255;gg=gg*((s>>8)&255)/255;bb=bb*((s>>16)&255)/255;
          if(doFog&&tz>f0){
            let f=Math.min(1,(tz-f0)*finv); f=f*f*(3-2*f);
            rr+=(fr-rr)*f;gg+=(fg-gg)*f;bb+=(fb-bb)*f;
          }
        }
        if(write)depth[p]=inv;
        if(aa>=254.5){pixels[p]=0xff000000|rr|(gg<<8)|(bb<<16);continue}
        if(aa<=0)continue;
        const dst=pixels[p],ba=(dst>>>24)*(1-aa/255),oa=aa+ba;
        pixels[p]=((oa+.5)<<24)|((rr*aa+(dst&255)*ba)/oa)|
          (((gg*aa+((dst>>8)&255)*ba)/oa)<<8)|(((bb*aa+((dst>>16)&255)*ba)/oa)<<16);
      }
    }
  }
  // Clip straddling faces in view space, creating at most two triangles.
  const ids=new Int32Array(4),us=new Float64Array(4),vs=new Float64Array(4);
  function nearClip(a,b,c,col,ua,va,ub,vb,uc,vc){
    let n=0,j=c,u=uc,v=vc;
    for(let k=0;k<3;k++){
      let i=k===0?a:k===1?b:c,ui=k===0?ua:k===1?ub:uc,vi=k===0?va:k===1?vb:vc;
      const outI=(flags[i]&16)!==0,outJ=(flags[j]&16)!==0;
      if(outI!==outJ){
        const ij=outJ?j:i, ik=outJ?i:j, iz=Z[ij],kz=1/Z[ik];
        const p=(near-iz)/(kz-iz), idx=capacity+n;
        X[idx]=cx+(X[ij]*(1-p)+(X[ik]-cx)*kz*p)/near;
        Y[idx]=cy+(Y[ij]*(1-p)+(Y[ik]-cy)*kz*p)/near;
        Z[idx]=1/near;
        ids[n]=idx;us[n]=outJ?u+(ui-u)*p:ui+(u-ui)*p;vs[n]=outJ?v+(vi-v)*p:vi+(v-vi)*p;n++;
      }
      if(!outI){ids[n]=i;us[n]=ui;vs[n]=vi;n++}
      j=i;u=ui;v=vi;
    }
    for(let i=2;i<n;i++)spanTri(ids[0],ids[i-1],ids[i],col,us[0],vs[0],us[i-1],vs[i-1],us[i],vs[i]);
  }
  const normal = new THREE.Matrix3();
  function draw(mesh,mat,start,end){
    const geom=mesh.geometry,attr=geom.attributes,pos=attr.position;
    if(!pos||mat.visible===false||mat.opacity===0)return;
    const coords=pos.array,num=pos.count,idx=geom.index?.array;
    const m=mesh.matrixWorld.elements,e=view;
    if(capacity<num){
      capacity=Math.max(num+64,1024);
      X=new Float64Array(capacity+4);Y=new Float64Array(capacity+4);
      Z=new Float64Array(capacity+4);flags=new Uint8Array(capacity);
    }
    let mask=63;
    for(let k=0,i=0;i<num;i++,k+=3){
      const x=coords[k],y=coords[k+1],z=coords[k+2];
      const wz=m[2]*x+m[6]*y+m[10]*z+m[14],d=Math.min(0,wz+4);
      const wx=m[0]*x+m[4]*y+m[8]*z+m[12]+d*d*bendX,
            wy=m[1]*x+m[5]*y+m[9]*z+m[13]+d*d*bendY;
      const vz=-(e[2]*wx+e[6]*wy+e[10]*wz+e[14]),
            vx=fx*(e[0]*wx+e[4]*wy+e[8]*wz+e[12]),vy=fy*(e[1]*wx+e[5]*wy+e[9]*wz+e[13]);
      if(vz<near){X[i]=vx;Y[i]=vy;Z[i]=vz;flags[i]=16;mask&=16;continue}
      const inv=1/vz,xx=cx+vx*inv,yy=cy+vy*inv;
      X[i]=xx;Y[i]=yy;Z[i]=inv;
      let flag=(xx<0?1:xx>=W?2:0)|(yy<0?4:yy>=H?8:0)|(vz>far?32:0);
      flags[i]=flag; mask&=flag;
    }
    if(mask)return;
    const color=mat.color,ar=color?.r??1,ag=color?.g??1,ab=color?.b??1;
    const cols=mat.vertexColors&&attr.color?attr.color.array:null;
    const size=cols?attr.color.itemSize:3;
    const scl=cols&&attr.color.normalized&&cols.BYTES_PER_ELEMENT===1?1/255:1;
    const normals=mat.isMeshBasicMaterial?null:attr.normal?.array;
    const ne=normal.getNormalMatrix(mesh.matrixWorld).elements;
    const uv=attr.uv?.array;
    const tex=mat.map&&uv?getTexture(mat.map,num===4&&!mat.transparent&&!mat.alphaTest):null;
    levels=tex&&tex.mips&&!mat.transparent&&!mat.alphaTest&&num===4?tex.mips:null;
    texel=tex?tex.buf:null;tw=tex?tex.w:0;th=tex?tex.h:0;
    const yscale=tex&&mat.map.flipY?-th:th,ybias=yscale<0?th:0;
    write=mat.depthWrite!==false;alpha=Math.round(mat.opacity*255);cutoff=mat.alphaTest*255;
    doFog=mat.fog!==false&&finv>0;
    const flip=mesh.matrixWorld.determinant()<0,side=mat.side;
    start=Math.max(start,geom.drawRange.start);
    end=Math.min(end,geom.drawRange.start+geom.drawRange.count);
    for(let k=start;k<end;k+=3){
      const a=idx?idx[k]:k,b=idx?idx[k+1]:k+1,c=idx?idx[k+2]:k+2;
      if(flags[a]&flags[b]&flags[c])continue;
      const clip=(flags[a]|flags[b]|flags[c])&16;
      const area=(X[b]-X[a])*(Y[c]-Y[a])-(Y[b]-Y[a])*(X[c]-X[a]);
      const back=(area>0)!==flip;
      if(!clip&&((side!==2&&(back?side===0:side===1))||Math.abs(area)<.02))continue;
      let rr=ar,g=ag,blue=ab;
      if(cols){
        let t=a*size;rr*=cols[t]*scl;g*=cols[t+1]*scl;blue*=cols[t+2]*scl;
      }
      if(normals){
        const j=a*3,nx=normals[j],ny=normals[j+1],nz=normals[j+2];
        const px=ne[0]*nx+ne[3]*ny+ne[6]*nz,py=ne[1]*nx+ne[4]*ny+ne[7]*nz,pz=ne[2]*nx+ne[5]*ny+ne[8]*nz;
        const t=(back?-1:1)/Math.sqrt(px*px+py*py+pz*pz+.000001);
        const up=.5+.5*py*t, sun=Math.max(0,(px*spotX+py*spotY+pz*spotZ)*t);
        rr=rr*(gr+hr*up+dr*sun)+(mat.emissive?.r||0)*(mat.emissiveIntensity||0);
        g=g*(gg+hg*up+dg*sun)+(mat.emissive?.g||0)*(mat.emissiveIntensity||0);
        blue=blue*(gb+hb*up+db*sun)+(mat.emissive?.b||0)*(mat.emissiveIntensity||0);
      }
      rr=rgb(rr);g=rgb(g);blue=rgb(blue);
      if(doFog&&!tex&&!clip){
        const z=3/(Z[a]+Z[b]+Z[c]);
        if(z>f0){
          let f=Math.min(1,(z-f0)*finv);f=f*f*(3-2*f);
          rr+=(fr-rr)*f;g+=(fg-g)*f;blue+=(fb-blue)*f;
        }
      }
      const packed=0xff000000|rr|(g<<8)|(blue<<16);
      let ua=0,va=0,ub=0,vb=0,uc=0,vc=0;
      if(tex){ua=uv[a*2]*tw;ub=uv[b*2]*tw;uc=uv[c*2]*tw;
        va=uv[a*2+1]*yscale+ybias;vb=uv[b*2+1]*yscale+ybias;vc=uv[c*2+1]*yscale+ybias}
      if(clip)nearClip(a,b,c,packed,ua,va,ub,vb,uc,vc);
      else spanTri(a,b,c,packed,ua,va,ub,vb,uc,vc);
    }
  }
  const opaque=[],transparent=[],sunDir=new THREE.Vector3();
  function enqueue(mesh,mat,start,end){
    if(!mat||!mat.visible)return;
    const e=mesh.matrixWorld.elements;
    const z=-(view[2]*e[12]+view[6]*e[13]+view[10]*e[14]+view[14]);
    const list=mat.transparent||mat.opacity<1?transparent:opaque;
    list.push({mesh,mat,start,end,z});
  }
  function visit(obj){
    if(obj.isLight){
      const c=obj.color,energy=obj.intensity/Math.PI;
      if(obj.isDirectionalLight){
        sunDir.copy(obj.position).sub(obj.target.position).normalize();
        spotX=sunDir.x;spotY=sunDir.y;spotZ=sunDir.z;
        dr+=c.r*energy;dg+=c.g*energy;db+=c.b*energy;
      }else if(obj.isHemisphereLight){
        const g=obj.groundColor;
        gr+=g.r*energy;gg+=g.g*energy;gb+=g.b*energy;
        hr+=(c.r-g.r)*energy;hg+=(c.g-g.g)*energy;hb+=(c.b-g.b)*energy;
      }else if(obj.isAmbientLight){
        gr+=c.r*energy;gg+=c.g*energy;gb+=c.b*energy;
      }
    }else if(obj.isMesh){
      const m=obj.material,g=obj.geometry;
      if(Array.isArray(m)){
        for(const part of g.groups)enqueue(obj,m[part.materialIndex],part.start,part.start+part.count);
      }else enqueue(obj,m,0,g.index?.count??g.attributes.position?.count??0);
    }
  }
  function render(scene,camera,bx=0,by=0){
    if(!W)setSize(canvas.width,canvas.height);
    pixels.fill(0);depth.fill(0);
    scene.updateMatrixWorld();
    camera.updateMatrixWorld();
    view=camera.matrixWorldInverse.elements;
    const proj=camera.projectionMatrix.elements;
    cx=W*.5*(1-proj[8]);cy=H*.5*(1+proj[9]);
    fx=W*.5*proj[0];fy=-H*.5*proj[5];
    near=Math.max(camera.near,.02);far=camera.far;bendX=bx;bendY=by;
    finv=fr=fg=fb=0;
    if(scene.fog){
      const f=scene.fog;f0=f.near;finv=1/(f.far-f.near);
      fr=rgb(f.color.r);fg=rgb(f.color.g);fb=rgb(f.color.b);
    }
    opaque.length=transparent.length=0;
    dr=dg=db=gr=gg=gb=hr=hg=hb=spotX=spotY=spotZ=0;
    scene.traverseVisible(visit);
    opaque.sort((a,b)=>a.mesh.renderOrder-b.mesh.renderOrder||a.z-b.z);
    transparent.sort((a,b)=>a.mesh.renderOrder-b.mesh.renderOrder||b.z-a.z);
    for(const t of opaque)draw(t.mesh,t.mat,t.start,t.end);
    for(const t of transparent)draw(t.mesh,t.mat,t.start,t.end);
    ctx.putImageData(image,0,0);
  }
  return {setSize,render};
};
