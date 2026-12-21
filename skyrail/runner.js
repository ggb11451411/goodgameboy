/* Skyrail • articulated courier. One merged, vertex-coloured mesh per moving joint. */
(function(){
  'use strict';
  const T = THREE, PI = Math.PI, TAU = PI*2, V = (x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const mix = (a,b,t)=>a+(b-a)*t, sat=x=>Math.max(0,Math.min(1,x)), smooth=x=>sat(x)**2*(3-2*sat(x));
  const suits = [
    {coat:0xffba16, trim:0xff791e, accent:0x29edff, scarf:0xff3825, fold:0xba1839, lining:0xff9630},
    {coat:0x00ddc4, trim:0x1588b4, accent:0xffed54, scarf:0xff577f, fold:0xb51a48, lining:0xffac74},
    {coat:0xfb3d42, trim:0xb81f42, accent:0xffee78, scarf:0x2cf4ff, fold:0x1575b8, lining:0xfeffff},
    {coat:0x9a69ff, trim:0x612fa6, accent:0x27ffce, scarf:0xff78e8, fold:0x941b8d, lining:0xffef7c}
  ];
  const ink=0x12152e, navy=0x1b2845, blue=0x344b78, metal=0x728bb4, white=0xfffcee,
        ice=0xd6f7ff, gold=0xffbf32, skin=0xffad77, cream=0xffde9e;
  window.createRunner=function createRunner(){
    let skinID=0, phase=.05, landing=0, airborne=false;
    const group = new T.Group();
    group.name='Courier';
    const mat=new T.MeshBasicMaterial({vertexColors:true});
    const palettes=suits.map(()=>new Map());
    function rgb(key, id=skinID){
      const p=palettes[id];
      if(!p.has(key)) p.set(key,new T.Color(suits[id][key]??key));
      return p.get(key);
    }
    const swatches=[];
    const node=(parent,x=0,y=0,z=0)=>{
      const n=new T.Group(); parent.add(n); n.position.set(x,y,z); return n;
    };
    // Each section describes a horizontal cross-section, bottom to top.
    function sculpt(joint,build){
      const points=[], colors=[], mutable=[];
      function put(v,paint,l=1,b=0){
        const c=rgb(paint);
        if(typeof paint==='string')mutable.push([colors.length,paint,l,b]);
        points.push(v.x,v.y,v.z);
        colors.push(c.r*l+b*.22,c.g*l+b*.47,c.b*l+b);
      }
      function hull(paint,rs,outline){
        const N=rs[0].length, last=rs.length-1;
        const normals=rs.map((r,j)=>r.map((v,i)=>{
          const side=r[(i+1)%N].clone().sub(r[(i+N-1)%N]);
          const up=rs[Math.min(j+1,last)][i].clone().sub(rs[Math.max(j-1,0)][i]);
          return side.cross(up).normalize();
        }));
        const rim=outline&&rs.map((r,j)=>r.map((v,i)=>v.clone().addScaledVector(normals[j][i],outline)));
        for(let j=0;j<last;j++){
          for(let i=0;i<N;i++){
            const k=(i+1)%N;
            const a=rs[j][i],b=rs[j][k],c=rs[j+1][i],d=rs[j+1][k];
            const n=b.clone().sub(a).cross(c.clone().sub(a)).normalize();
            const key=.53*n.x+.745*n.y+.398*n.z;
            const lum=(key<-.42?.43:key<.02?.64:key<.31?.81:key<.68?1:1.14);
            const tint=key<.02?.031:0;
            if(j){put(a,paint,lum,tint);put(b,paint,lum,tint);put(d,paint,lum,tint);}
            if(j<last-1){put(a,paint,lum,tint);put(d,paint,lum,tint);put(c,paint,lum,tint);}
            if(rim){
              if(j){put(rim[j][i],ink);put(rim[j+1][k],ink);put(rim[j][k],ink);}
              if(j<last-1){put(rim[j][i],ink);put(rim[j+1][i],ink);put(rim[j+1][k],ink);}
            }
          }
        }
      }
      function tube(col,origin,sections,N=10,outline=.006,rot=null,shape=1){
        const q=rot&&(Array.isArray(rot)?new T.Quaternion().setFromEuler(new T.Euler(...rot)):rot);
        const pow=v=>Math.sign(v)*Math.abs(v)**shape;
        const at=V(...origin);
        hull(col,sections.map(([y,w,d=w,x=0,z=0])=>Array.from({length:N},(_,i)=>{
          const a=TAU*(i+.5)/N, p=V(x+pow(Math.sin(a))*Math.max(.00001,w),y,z+pow(Math.cos(a))*Math.max(.00001,d));
          if(q)p.applyQuaternion(q); return p.add(at);
        })),outline);
      }
      function oval(c,x,y,z,w,h,d,line=.006,rot=null,n=10){
        tube(c,[x,y,z],[[-h,0],[-h*.79,w*.66,d*.66],[-h*.35,w*.95,d*.95],[h*.17,w,d],[h*.68,w*.77,d*.77],[h*.92,w*.43,d*.43],[h,0]],n,line,rot);
      }
      function block(c,x,y,z,w,h,d,line=.003,rot=null){
        const r=Math.min(h*.5,.017);
        tube(c,[x,y,z],[[-h,0],[-h,w*.82,d*.85],[r-h,w,d],[h-r,w,d],[h,w*.83,d*.85],[h,0]],8,line,rot,.24);
      }
      function link(c,a,b,r,line=.003,n=8){
        const t=V(...b).sub(V(...a)),h=t.length();
        tube(c,a,[[0,0],[0,r],[h,r],[h,0]],n,line,new T.Quaternion().setFromUnitVectors(V(0,1,0),t.normalize()));
      }
      function patch(c,pts,z){
        for(let i=1;i<pts.length-1;i++){
          const a=pts[0], b=pts[i], d=pts[i+1];
          const reverse=(b[0]-a[0])*(d[1]-a[1])-(d[0]-a[0])*(b[1]-a[1])<0;
          for(const p of [a,reverse?d:b,reverse?b:d])put(V(p[0],p[1],z),c);
        }
      }
      build({tube,oval,link,block,patch,put});
      const g=new T.BufferGeometry(),attr=new T.Float32BufferAttribute(colors,3);
      g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('color',attr);
      if(mutable.length)swatches.push({attr,mutable});
      joint.add(new T.Mesh(g,mat));
    }
    const rig=node(group), root=node(rig), torso=node(root), head=node(torso,0,.633,-.012), pack=node(torso);
    sculpt(root,({tube,block})=>{
      tube(navy,[0,0,0],[[-.112,0],[-.075,.195,.132],[-.01,.233,.158],[.101,.212,.15],[.113,0]],12,.008,null,.66);
      block(blue,0,.04,0,.229,.042,.155,.005);
      for(const k of [-1,1])block(metal,k*.153,.047,.146,.019,.037,.015,0);
    });
    sculpt(torso,({tube,oval,link,block,patch})=>{
      // Oversized bomber jacket, striped ribbed waist, collar and harness.
      tube('coat',[0,0,0],[[.043,0],[.067,.204,.139],[.107,.254,.17],[.2,.275,.183],[.316,.241,.17],
        [.461,.29,.176],[.534,.26,.157],[.59,.149,.13],[.597,0]],12,.009,null,.85);
      block(navy,0,.083,0,.241,.041,.161,.005);
      block('trim',0,.091,0,.244,.012,.163,0);
      for(const k of [-1,1]){
        block(navy,k*.201,.388,.138,.042,.17,.031,.003,[0,0,-k*.14]);
        block(blue,k*.208,.483,.123,.034,.083,.044,0,[0,0,-k*.14]);
        block(metal,k*.219,.433,.177,.03,.019,.018,.002,[0,0,-k*.14]);
        link(navy,[k*.121,.182,.135],[k*.246,.095,.024],.026,.002);
      }
      // Scarf and knot.
      oval(skin,0,.607,0,.127,.121,.104,0);
      oval('fold',0,.557,.012,.238,.069,.213,.007,[.07,0,.025]);
      oval('scarf',.001,.603,.014,.235,.072,.207,.005,[-.05,0,.105]);
      oval('scarf',-.145,.593,.183,.088,.072,.087,.005,[.06,.07,.38]);
      oval('lining',-.169,.625,.205,.045,.009,.049,0,[-.49,.13,.38],7);
    });
    sculpt(pack,({block,patch})=>{
      // Flight pack with inset contour, clasp and winged badge.
      block(navy,0,.323,.201,.202,.196,.09,.009);
      block(blue,0,.276,.279,.192,.119,.036,.004);
      block(0x425c89,0,.403,.273,.198,.104,.055,.005);
      block(navy,0,.395,.305,.184,.089,.03,0);
      block(0x374e73,0,.229,.309,.131,.052,.017,.002);
      block(metal,0,.259,.328,.115,.006,.002,0);
      block(gold,.082,.238,.333,.011,.021,.005,.002,[0,0,.22]);
      for(const k of [-1,1]){
        block(0x273455,k*.193,.256,.223,.038,.079,.06,.004);
        block('trim',k*.203,.283,.259,.029,.011,.031,0);
        block(cream,k*.147,.281,.316,.016,.044,.014,.002);
        block('trim',k*.147,.288,.333,.017,.016,.012,.002);
        patch(white,[[.046*k,.379],[.047*k,.419],[.16*k,.451],[.127*k,.411]],.337);
        patch(ice,[[.037*k,.352],[.055*k,.371],[.123*k,.393],[.087*k,.359]],.337);
      }
      patch(gold,[[0,.341],[.043,.401],[0,.455],[-.043,.401]],.338);
      patch(white,[[0,.38],[.012,.401],[0,.45],[-.012,.401]],.339);
    });
    // Bolt-on jet module. The harness stays put when the compact pack unfolds.
    const jet=node(torso), jets=[], flame=0x04caef;
    sculpt(jet,({tube,block,patch,link})=>{
      block(navy,0,.325,.234,.325,.209,.117,.008);
      block(0xff6915,0,.322,.361,.168,.19,.047,.006);
      block(ink,0,.32,.399,.143,.167,.028,.005);
      block(blue,0,.312,.425,.119,.143,.012,0);
      for(const y of [.25,.35])for(const k of [-1,1])
        patch(white,[[0,y+.013],[k*.101,y-.044],[k*.101,y+.016],[0,y+.073]],.439);
      for(const k of [-1,1]){
        const x=.333*k,z=.305,red=0xff3b21;
        // Twin tanks and swept fins.
        tube(red,[x,0,z],[[.043,0],[.083,.127],[.15,.165],[.498,.165],[.571,.144],[.635,.091],[.663,0]],12,.008);
        link(white,[x,.377,z],[x,.465,z],.17,.002,12);
        link(0xffb121,[x,.448,z],[x,.482,z],.173,0,12);
        link(0xff8323,[x,.179,z],[x,.248,z],.17,.002,12);
        block(ink,x,.331,.465,.048,.095,.013,.003);
        block(flame,x,.335,.48,.027,.066,.006,0);
        tube(0xff8812,[x,0,z],[[.083,0,0,k*.254],[.117,.052,.05,k*.211],[.205,.064,.05,k*.192],[.433,.021,.028,k*.127],[.488,0,0,k*.121]],6,.007);
        link(ink,[x,.084,z],[x,.169,z],.17,.007,12);
        link(metal,[x,.11,z],[x,.142,z],.174,0,12);
        const nozzle=[0,0,k*.21];
        tube(blue,[x,.105,z],[[-.16,0],[-.154,.16],[-.104,.151],[-.066,.122],[0,.125],[.009,0]],12,.006,nozzle);
        tube(ice,[x,.105,z],[[-.16,0],[-.157,.161],[-.133,.161],[-.132,0]],12,0,nozzle);
        tube(flame,[x,.105,z],[[-.197,0],[-.175,.139],[-.158,.139],[-.15,0]],12,0,nozzle);
      }
    });
    // Two-tone plumes with a hot core and small, separated embers. Only the
    // length pulses; each exhaust mouth stays attached to the nozzle collar.
    function plume(parent,x,y,z,r,length,colors,rot){
      const p=node(parent,x,y,z);p.rotation.set(...rot);
      const fire=node(p);
      sculpt(fire,({tube})=>{
        const spike=(c,rx,depth,f,off=0,shift=0)=>{
          const o=[off*r,0,shift*r];
          tube(c,o,[[-length*f,0],[-.36*length*f,rx*r*.83,depth*r*.76],[-.16*length*f,rx*r,depth*r],[0,.96*r*rx,depth*r*.87],[0,0]],8,0);
        };
        spike(colors[0],1,1,1);
        spike(colors[1],.73,.7,.86,0,.45);
        spike(white,.46,.46,.59,0,.72);
        for(const k of [-1,1]){
          const q=k<0?.55:.72;
          tube(colors[1],[k*r*1.18,-length*q,0],[[-.23*length,0,0,k*r*.32],[0,r*.135],[.14*length,0]],5,0);
        }
      });
      return fire;
    }
    for(const k of [-1,1])jets.push(plume(jet,.372*k,-.074,.305,.142,1.49,[0x0087ff,0x18faff],[.072,0,k*.21]));

    // All decks use the same contact plane for shoes. Each slice is a
    // longitudinal station [z, half-width, rise] with an upturned nose/tail.
    const boards=[
      {rim:0xff8112,top:0xffca14,edge:0x13dcff,hot:0x8affff,
       shape:[[-.97,.114,.132],[-.844,.24,.063],[-.54,.281,0],[.47,.281,0],[.704,.341,.036],[.88,.308,.12],[.98,.215,.138]]},
      {rim:0x126bc2,top:0x00c8bc,edge:0x47ffda,hot:0x9affff,
       shape:[[-1.14,.024,.126],[-.92,.179,.067],[-.68,.258,.016],[-.53,.287,0],[0,.314,0],[.455,.303,0],[.843,.225,.045],[1.03,.255,.106]]},
      {rim:0xad0a36,top:0x530f2a,edge:0xff690c,hot:0xffe445,
       shape:[[-1,.118,.165],[-.783,.331,.075],[-.53,.287,0],[.3,.281,0],[.462,.32,0],[.655,.378,.062],[.892,.245,.155],[.976,.171,.165]]},
      {rim:0x6a1fea,top:0xaf50ff,edge:0x15ffbd,hot:0xff9aff,
       shape:[[-1.084,.062,.149],[-.7,.314,.034],[-.55,.297,0],[.44,.291,0],[.634,.35,.046],[.875,.242,.131],[.948,.137,.149]]}
    ];
    const decks=boards.map(({rim,top,edge,hot,shape},id)=>{
      const deck=node(rig),trails=[];
      sculpt(deck,({put,block,link})=>{
        function slab(rows,bottom,cap,width,c,side,lum=1){
          function plane(a,b,c,d,col,l){for(let p of [a,b,c,a,c,d])put(p,col,l)}
          let prev;
          for(const [z,r,y,x=0] of rows){
            const w=r*width,a=V(x-w,y+cap,z),b=V(x+w,y+cap,z),A=V(x-w,y+bottom,z),B=V(x+w,y+bottom,z);
            if(!prev)plane(a,b,B,A,side,.7);
            else{
              const [l,r,L,R]=prev;
              plane(l,a,b,r,c,lum);plane(L,R,B,A,side,.54);
              plane(l,L,A,a,side,.72);plane(r,b,B,R,side,.94);
            }
            prev=[a,b,A,B]
          }
          const [l,r,L,R]=prev;plane(l,L,R,r,side,1)
        }
        slab(shape,-.117,-.066,1.03,ink,navy);
        slab(shape,-.068,-.043,1.037,edge,edge);
        slab(shape,-.045,0,1,rim,rim);
        slab(shape,-.004,.006,.832,top,rim);
        // A recessed centre stripe and two rubber grip pads under the boots.
        slab(shape,-.002,.009,id===1?.084:.18,id===1?white:navy,ink);
        for(const k of [-1,1]){
          block(navy,0,.01,k*.326,.228,.009,.137,0);
          block(blue,0,.019,k*.326,.197,.003,.101,0);
          for(let j=-1;j<=1;j++)block(ink,j*.093,.022,k*.326,.008,.002,.094,0);
          if(id===0){
            // White vector arrows on a gold kicktail.
            slab([[.528,.021,.009,.049*k],[.594,.046,.019,.145*k],[.704,.016,.038,.239*k]],.011,.018,1,white,white);
            slab([[.64,.015,.026,.046*k],[.73,.048,.049,.13*k],[.87,.008,.117,.203*k]],.011,.018,1,white,white);
          }else if(id===1){
            slab([[.45,.028,0,.277*k],[.629,.055,.031,.316*k],[1.08,.006,.161,.361*k]],-.059,0,1,edge,rim);
            slab([[.485,.014,.014,.157*k],[.652,.037,.067,.092*k],[.837,.026,.055,.125*k],[1.058,.014,.113,.222*k]],0,.009,1,white,edge);
          }else if(id===2){
            slab([[.214,.012,.042,.313*k],[.575,.09,.067,.28*k],[.984,.034,.197,.283*k],[1.096,.01,.241,.343*k]],-.061,0,1,edge,rim);
            slab([[.275,.004,.054,.298*k],[.63,.052,.099,.279*k],[.93,.003,.188,.293*k]],0,.013,1,hot,edge);
            slab([[.476,.008,.005,.09*k],[.702,.074,.095,.139*k],[.846,.063,.159,.082*k],[1,.021,.18,.13*k]],0,.015,1,edge,edge);
          }else{
            // Twin swept stabilisers tipped with ion strips.
            for(const off of [0,.194]){
              const fin=[[.268+off,.016,.034,.254*k],[.48+off,.111,.069,.332*k],[.877+off,.074,.154,.458*k],[1.027+off,.003,.213,.543*k]];
              slab(fin,-.068,-.024,1.09,navy,rim);slab(fin,-.023,0,1,edge,rim);slab(fin,0,.009,.49,white,edge);
            }
            slab([[.457,.02,.004,0],[.699,.09,.082,.085*k],[.873,.027,.146,0]],0,.007,1,hot,rim);
          }
        }
        const end=shape[shape.length-1],z=end[0]-.023,y=end[2]-.080;
        for(const k of [-1,1]){
          const x=.148*k;
          link(ink,[x,y-.049,z-.093],[x,y,z+.035],.066,.003,8);
          link(edge,[x,y,z+.031],[x,y,z+.058],.063,0,8);
          trails.push(plume(deck,x,y,z+.056,.049,.784,[edge,hot],[-PI/2,0,k*.043]));
        }
      });
      return {deck,trails};
    });
    sculpt(head,({tube,oval,link,block})=>{
      oval(skin,0,.185,-.046,.216,.223,.207,.007,null,14);
      for(const k of [-1,1]){
        oval(white,k*.088,.151,-.234,.044,.058,.02,0,[0,-k*.4,0]);
        oval(navy,k*.088,.152,-.246,.026,.049,.014,0,[0,-k*.4,0]);
        oval(white,k*.082,.173,-.257,.009,.011,.008,0);
        block(navy,k*.087,.203,-.235,.055,.012,.01,0,[0,-k*.4,k*.23]);
      }
      link(navy,[-.034,.061,-.194],[.035,.063,-.194],.006,0);
      // Silver hair. Layered swept locks over a cool shadow base.
      const frost=0xdcecff;
      oval(frost,0,.246,.018,.264,.243,.262,.007,null,16);
      function lock(c,a,b,r,slant=0,line=.0035){
        const v=V(...b).sub(V(...a)),h=v.length();
        tube(c,a,[[0,0],[.22*h,r*.82,r*.69],[.51*h,r,.84*r,slant],[.76*h,r*.59,r*.51,slant*.77],[h,0,0]],
          7,line,new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()));
      }
      for(let i=-3;i<=3;i++){
        const a=i*.41, side=Math.sin(a),back=Math.cos(a);
        lock(i%2?0xc3d6ff:0xe4f2ff,[side*.138,.285,back*.127],[side*.294-.037,.003+.019*Math.abs(i)+.019*(i%2),back*.207+.03],.093,.018,.003);
      }
      for(let i=-4;i<=4;i++){
        const a=i*.56,side=Math.sin(a),back=Math.cos(a);
        lock(i%2?ice:0xf7feff,[side*.065,.294,back*.053],[side*(i%2?.291:.33)-.028,.245+.046*Math.sin(3*a+1),back*.328+.029],.111,.012,.003);
      }
      for(const k of [-1,1]){
        lock(white,[k*.06,.377,-.118],[k*.194,.114,-.243],.099,.028);
        lock(frost,[k*.108,.352,.012],[k*.345,.367,.095],.101,-k*.028);
      }
      lock(white,[0,.321,-.169],[-.068,.156,-.298],.097,-.025);
      lock(white,[.088,.326,.002],[.257,.46,.189],.12,-.015);
      lock(0xf7ffff,[-.108,.341,-.018],[-.281,.426,.21],.116,.03);
      lock(0xf8ffff,[.017,.342,-.087],[-.146,.542,.21],.119,.034);
      lock(white,[.022,.365,-.124],[.098,.49,.304],.117,.034);
      lock(white,[-.006,.384,-.08],[-.17,.595,.092],.059,.055,.003);
      // Pilot goggles, strap and headphone shells.
      tube(navy,[0,.215,.013],[[-.035,0],[-.035,.281,.286],[.034,.281,.286],[.034,0]],20,.004,[.15,0,0]);
      tube(blue,[0,.222,.015],[[-.014,0],[-.014,.287,.292],[.014,.287,.292],[.014,0]],20,0,[.15,0,0]);
      block(navy,0,.328,-.218,.218,.094,.066,.005,[-.47,0,0]);
      for(const k of [-1,1]){
        block('accent',k*.098,.338,-.26,.084,.063,.044,.003,[-.47,-k*.22,0]);
        block(white,k*.084,.36,-.307,.041,.009,.004,0,[-.47,-k*.22,.22]);
        const axis=(a,b,r,c,line=.002)=>link(c,[k*a,.144,-.002],[k*b,.144,-.002],r,line,14);
        axis(.218,.301,.124,navy,.006);
        axis(.262,.312,.112,'accent');
        axis(.305,.322,.083,blue);
        axis(.319,.327,.061,navy);
        axis(.326,.33,.039,'accent',0);
        block(navy,k*.273,.185,.099,.032,.032,.021,.002,[.2,0,0]);
        block(gold,k*.276,.175,.12,.013,.018,.006,0,[.2,0,0]);
      }
      block(navy,0,.171,.304,.058,.037,.018,.003);
      block('accent',0,.171,.324,.039,.009,.004,0);
    });
    const limbs=[-1,1].map(k=>{
      const thigh=node(root,k*.119,-.012,0), calf=node(thigh,0,-.377),shoe=node(calf,0,-.375);
      const upper=node(torso,k*.259,.463), fore=node(upper,0,-.294);
      sculpt(upper,({tube,block})=>{
        tube('coat',[0,0,0],[[-.331,0],[-.307,.095,.104],[-.237,.119,.129],[-.17,.112,.116],[-.067,.129,.144],[.033,.121,.123],[.081,.086,.083],[.104,0]],11,.008);
        tube('trim',[0,0,0],[[-.211,0],[-.211,.121,.127],[-.123,.122,.134],[-.123,0]],11,0);
        tube(white,[0,0,0],[[-.179,0],[-.179,.126,.133],[-.14,.125,.136],[-.14,0]],11,0);
        block(navy,k*.061,-.046,.103,.04,.043,.023,.001,[0,k*.46,-k*.06]);
        block('accent',k*.067,-.046,.129,.022,.009,.003,0,[0,k*.46,k*.37]);
      });
      sculpt(fore,({tube,oval,block})=>{
        tube('coat',[0,0,0],[[-.214,0],[-.19,.081,.082],[-.146,.103,.104],[-.113,.097,.099],[-.038,.111,.112],[.054,.099,.08],[.083,0]],11,.007);
        tube(navy,[0,0,0],[[-.243,0],[-.242,.078,.077],[-.186,.092,.088],[-.168,.09,.086],[-.17,0]],10,.005);
        tube(blue,[0,0,0],[[-.21,0],[-.21,.09,.09],[-.19,.094,.091],[-.19,0]],10,0);
        oval(navy,0,-.297,0,.072,.095,.081,.006);
        block(blue,k*.051,-.295,.004,.023,.043,.05,.003);
        block(white,k*.069,-.29,.008,.011,.008,.03,0);
        oval(navy,-k*.046,-.269,-.059,.032,.049,.034,.003);
        oval(metal,k*.027,-.32,.052,.025,.032,.028,.002);
      });
      sculpt(thigh,({tube,block})=>{
        tube(ink,[0,0,0],[[-.425,0],[-.371,.079,.085],[-.179,.088,.102],[-.012,.103,.117],[.034,0]],10,.006);
        tube(navy,[0,0,0],[[-.274,0],[-.265,.116,.13],[-.228,.121,.136],[-.159,.113,.13],[-.047,.123,.141],[.028,.106,.101],[.06,0]],10,.006);
        tube(blue,[0,0,0],[[-.253,0],[-.25,.123,.139],[-.23,.124,.139],[-.23,0]],10,0);
        block(blue,k*.096,-.137,.056,.039,.071,.071,.003,[0,k*.38,0]);
        block(metal,k*.103,-.113,.064,.04,.022,.067,0,[0,k*.38,0]);
        block('trim',k*.092,-.13,.132,.017,.018,.008,0,[0,k*.38,0]);
      });
      sculpt(calf,({tube,block})=>{
        tube(navy,[0,0,0],[[-.373,0],[-.31,.063,.067],[-.203,.072,.075,0,.011],[-.125,.082,.088,0,.014],[-.047,.079,.083],[.01,.079,.081],[.064,0]],10,.006);
        tube(blue,[0,0,0],[[-.234,0],[-.234,.073,.081],[-.17,.088,.099],[-.17,0]],10,0);
        tube('coat',[0,0,0],[[-.219,0],[-.219,.08,.089],[-.19,.088,.101],[-.19,0]],10,0);
        block(metal,0,-.029,-.061,.064,.068,.039,.003);
      });
      sculpt(shoe,({tube,block})=>{
        tube(white,[0,0,0],[[-.083,0],[-.081,.106,.175,0,-.064],[-.032,.11,.185,0,-.068],[.018,.099,.174,0,-.06],[.05,.093,.107],[.101,.083,.09],[.12,0]],12,.007,null,.57);
        block(navy,0,-.095,-.06,.113,.025,.19,.006);
        block(ice,0,-.064,-.062,.113,.018,.191,.003);
        block('trim',0,-.015,.072,.104,.04,.049,.003);
        block('coat',0,.056,.009,.092,.041,.095,.003);
        block(navy,0,.059,.093,.046,.067,.021,.002);
        block('accent',0,.063,.117,.029,.013,.005,0);
        block(blue,0,-.097,.045,.098,.027,.044,.002);
        for(let i=0;i<3;i++)block('trim',0,-.116,-.178+i*.053,.088,.009,.011,0);
        block(blue,k*.097,-.001,-.043,.013,.022,.07,0,[.24,0,0]);
      });
      return {k,thigh,calf,shoe,upper,fore};
    });
    // Dynamic, two-sided rippling scarf. Bent around the pack so the wings stay visible.
    const scarfMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
    const tails=[0,1].map(i=>{
      const N=18, g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(N*36),3), color=new T.BufferAttribute(new Float32Array(N*36),3);
      g.setAttribute('position',pos); g.setAttribute('color',color); pos.setUsage(T.DynamicDrawUsage);
      const m=new T.Mesh(g,scarfMat); m.frustumCulled=false; torso.add(m);
      function paint(){
        for(let t=0;t<N;t++){
          const main=rgb(t===N-4?'lining':t===N-6?white:'scarf'),dark=rgb('fold');
          for(let j=0;j<12;j++){
            const c=j<6?dark:main, v=(.91+.16*Math.sin(t*.56+i))*(i?.87:1);
            color.setXYZ(12*t+j,c.r*v,c.g*v,c.b*v);
          }
        }
        color.needsUpdate=true;
      }
      function wind(time,spread,lean,crouch,flying,riding){
        let a,b,c,index=0;
        function write(p){pos.setXYZ(index++,p[0],p[1],p[2]);}
        for(let j=0;j<=N;j++){
          const u=j/N, s=u*(i?.74:1), wave=6*u+i*.74-time;
          const x=-.145-(.67+lean*.11+flying*.117+riding*.365)*s+Math.sin(wave)*s*.072,
            y=.602+(spread*.14-(i?.24:.04)-crouch*1.01-flying*.55-riding*.14*(1-crouch))*s+Math.sin(wave)*s*.097+flying*.243*Math.sin(PI*u),
            z=.229+(.43+.6*spread-.54*crouch-riding*(.206+.13*crouch))*s+Math.sin(s*PI)*.145;
          const w=(.079-.016*u)*(i?.67:1)*(j===N?.16:1), twist=Math.sin(wave)*.034;
          let d=[x,y-w,z+twist],e=[x-.003,y-w*.54,z+twist*.69],f=[x,y+w,z-twist];
          if(j===N){d[0]+=.021;f[0]-=.052;}
          if(j>0){
            write(a);write(d);write(b);write(d);write(e);write(b);
            write(b);write(e);write(c);write(c);write(e);write(f);
          }
          a=d;b=e;c=f;
        }
        pos.needsUpdate=true;
      }
      paint();return {paint,wind};
    });
    function setSkin(id){
      id=(id|0)&3;if(skinID===id)return;
      skinID=id;
      for(const {attr,mutable} of swatches){
        const ar=attr.array;
        for(const [i,paint,l,b] of mutable){
          const c=rgb(paint);
          ar[i]=c.r*l+b*.22;ar[i+1]=c.g*l+b*.47;ar[i+2]=c.b*l+b;
        }
        attr.needsUpdate=true;
      }
      tails.forEach(s=>s.paint());
    }
    // Cyclic Hermite splines. Contact, compression, toe-off, recovery, knee drive.
    const thighCurve=[.49,.32,.06,-.31,-.58,-.63,-.49,-.18,.23,.67,1.02,1.07,.92,.75];
    const kneeCurve=[-.59,-.96,-.86,-.63,-1.13,-1.7,-2.02,-2.19,-2.19,-1.99,-1.77,-1.4,-.9,-.53];
    const ankleCurve=[.08,-.03,-.14,-.58,-1.13,-1.46,-1.58,-1.51,-1.2,-.92,-.68,-.41,-.09,.095];
    const hipCurve=[.856,.837,.804,.794,.792,.821,.841,.844,.864,.885,.897,.891,.875,.862];
    function cycle(keys,x){
      const n=keys.length,t=n*(x%1),j=Math.floor(t),u=t-j;
      const a=keys[(j+n-1)%n],b=keys[j],c=keys[(j+1)%n],d=keys[(j+2)%n];
      return b+u*.5*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)));
    }
    const footYaw=new T.Quaternion(),yAxis=V(0,1,0);
    function skate(id,menu,time,lean,air,slide,press,vy,fall){
      const chop=Math.sin(time*5.2),tuck=Math.max(air*.162,slide*.455,press*1.23);
      rig.position.y=.17+.009*chop+.029*Math.abs(lean)*(1-slide);
      rig.rotation.set(air*(.07+.32*Math.tanh(vy*.112))-.045*press,
        menu?.919+.13*Math.sin(time*1.62):.255-.437*lean+.014*chop,
        -lean*(.174-.113*slide)+.026*chop*(1-slide),'YXZ');
      // IK keeps each sole planted, even under deep knee compression.
      const drop=.609+.014*chop-.055*Math.abs(lean)-tuck-.092*fall,reach=.24;
      const leg=Math.hypot(reach,drop,.053),a=.377,b=.375;
      const t=Math.acos(sat((leg*leg+a*a-b*b)/(2*leg*a)))-Math.asin(.053/leg);
      const bend=-Math.acos(Math.max(-1,Math.min(1,(leg*leg-a*a-b*b)/(2*a*b))));
      root.position.set(0,.16+drop,0);
      root.rotation.set(0,PI/2,0);
      torso.rotation.set(-.246-.095*air-1.25*slide-.16*fall+.023*chop,
          (menu?-.629:-1.097)+lean*.158+.046*chop,-.083+lean*.168,'YXZ');
      head.rotation.set(.165+.646*slide,menu?.292-.244*Math.sin(time*1.62):-.595-.09*lean,.046*lean,'YXZ');
      for(let i=0;i<2;i++){
        const {k,thigh,calf,shoe,upper,fore}=limbs[i];
        thigh.rotation.set(t,0,k*Math.atan2(reach,drop),'ZXY');
        calf.rotation.x=bend;
        footYaw.setFromAxisAngle(yAxis,-k*(i?.393:.129));
        shoe.quaternion.copy(thigh.quaternion).multiply(calf.quaternion).invert().multiply(footYaw);
        upper.rotation.set((menu?k*.679-.158:-.361-k*.389)+slide*.361,.059*k,
          k*((menu?.738:1.012)+.27*air+.28*lean*k+.14*Math.sin(time*4.27+i)+.184*slide),'ZXY');
        fore.rotation.set(i?.511:.342,.1*k,-k*.113);
        decks[id].trails[i].scale.y=(menu?.375:.759+air*.198)+Math.sin(time*28+i*1.9)*.161;
      }
    }
    function fly(time,lean){
      const arc=Math.sin(time*5);
      root.position.set(.019*arc,.87+.016*arc,0);
      root.rotation.set(0,-lean*.227,-lean*.294-.029*arc,'YXZ');
      torso.rotation.set(-.643+.038*arc,-.1*lean,-.074*lean,'YXZ');
      head.rotation.set(.528,-lean*.093,.022*arc,'YXZ');
      for(let i=0;i<2;i++){
        const {k,thigh,calf,shoe,upper,fore}=limbs[i];
        thigh.rotation.set(-.52+k*(.285+.089*arc),k*.028,k*.138,'ZXY');
        calf.rotation.x=-.624+.121*k;
        shoe.rotation.set(-.124,-k*.097,-k*.1);
        upper.rotation.set(-.224-.054*k*arc,k*.065,k*(1.514-.231*k*lean-.042*arc),'ZXY');
        fore.rotation.set(.41,0,-k*.215);
        jets[i].scale.y=.888+.105*Math.sin(time*27+k)+.079*Math.cos(time*53+i);
      }
    }
    let windTime=0;
    function update(dt,s){
      const menu=s.mode==='menu', speed=s.speed||14,time=s.time||0;
      const slide=smooth(s.slide||0),air=smooth((s.air||0)*2.75),lean=s.lean||0,
        fall=smooth(s.crash||0),boost=s.boost?1:0,breath=Math.sin(time*3.2);
      if(!air&&airborne&&s.mode==='play'&&!boost)landing=1;
      airborne=air>0;landing=Math.max(0,landing-dt*6);
      if(!menu)phase=(phase+dt*Math.min(2.56,1.46+speed*.037)*(1-.84*air)*(1-fall))%1;
      else {phase=.115;landing=0;}
      const p=phase*TAU,roll=Math.cos(p),swing=Math.sin(p), press=landing*.085;
      const riding=!!s.board&&!boost,id=(s.boardSkin|0)&3;
      pack.visible=!boost;jet.visible=!!boost;
      for(let i=0;i<decks.length;i++)decks[i].deck.visible=riding&&id===i;
      rig.position.y=0;rig.rotation.set(0,0,0);
      windTime+=dt*(menu?4:(9+speed*.174)*(1-fall));
      for(const tail of tails)tail.wind(windTime,menu?.15:(1-fall),lean,slide,boost,riding&&!menu?1:0);
      if(riding){skate(id,menu,time,lean,air,slide,press,s.vy||0,fall);return}
      if(boost){fly(time,lean);return}
      root.rotation.set(0,0,0,'XYZ');torso.rotation.order=head.rotation.order='XYZ';
      root.position.y=menu?.842+.005*breath:mix(mix(mix(cycle(hipCurve,2*phase)-press,.858,air),.277,slide),.168,fall);
      root.position.x=menu?.016*Math.sin(time*1.7):.021*roll*(1-air);
      root.rotation.y=menu?-.26-.025*breath:.096*roll*(1-air)+.27*air-.35*lean+.22*slide;
      root.rotation.z=menu?-.034:-.087*lean-.034*swing*(1-air)*(1-fall)+fall*.075;
      torso.rotation.x=menu?-.126+breath*.024:mix(mix(-.235-.074*boost-.043*Math.cos(2*p)-press*2-.17*air,-1.16,slide),.61,fall);
      torso.rotation.z=menu?.061:.058*swing*(1-air)-.16*lean-.12*air;
      torso.rotation.y=menu?-.13+.039*breath:-.28*roll*(1-air)-.4*air;
      head.rotation.x=menu?.068+.027*Math.cos(time*3.2):.13+.021*Math.cos(2*p)+.28*slide-.68*fall;
      head.rotation.y=menu?-.34+.156*Math.sin(time*1.48):-.20*lean+.117*roll+.24*air;
      head.rotation.z=menu?-.028-.023*breath:.07*lean;
      for(let i=0;i<2;i++){
        const {k,thigh,calf,shoe,upper,fore}=limbs[i],q=(phase+i*.5)%1;
        const angle=(run,idle,jump,crouch,crash)=>menu?idle:mix(mix(mix(run,jump,air),crouch,slide),crash,fall);
        let t=angle(cycle(thighCurve,q)+press*2,i?.02:.492,i?1.28:-.44,i?1.81:2.39,i?2.39:1.91);
        let b=angle(cycle(kneeCurve,q)-press*4,i?-.505:-.457,i?-1.55:-1.62,i?-.75:-2.28,i?-1.46:-.54);
        const a=angle(cycle(ankleCurve,q),i?-.05:0,i?.02:-1.15,i?.32:.03,.54);
        // Resolve the ankle above the track while changing between poses.
        if(slide||fall||landing){
          const ankleY=root.position.y-.012+root.rotation.z*k*.119;
          const floor=.122*Math.cos(a)+Math.max(.124*Math.sin(a),-.24*Math.sin(a));
          const dy=ankleY-floor;
          if(.377*Math.cos(t)+.375*Math.cos(t+b)>dy){
            const dz=.377*Math.sin(t)+.375*Math.sin(t+b);
            b=-2*Math.acos(Math.min(1,Math.max(.29,Math.hypot(dy,dz)/.752)));
            t=Math.atan2(dz,dy)-.5*b;
          }
        }
        thigh.rotation.set(t,menu?-k*.082:k*.031,k*(menu?.19:.075+air*.37+slide*.29+fall*.25),'ZXY');
        calf.rotation.x=b;
        shoe.rotation.set(a-t-b,-k*.116,k*(menu?-.13:-.039));
        upper.rotation.set(angle(-.18+(i?1:-1)*(.756*roll-.49*swing)-boost*.12,i?.086+.038*breath:-.394-.056*breath,i?-1.26:1.09,i?-.26:1.69,i?-1.45:-1.398),
          -.101*k,k*angle(.19+.07*Math.cos(TAU*q),i?.39:.204,i?1.35:.89,.44,.53),'ZXY');
        fore.rotation.set(angle(1.24-.275*Math.cos(TAU*q),i?.637:.831,i?.319:1.27,i?.21:.91,.22),0,-k*angle(.24,.18,.115,.09,.19));
      }

    }
    update(0,{mode:'menu',time:0});
    return {group,update,setSkin};
  };
})();
