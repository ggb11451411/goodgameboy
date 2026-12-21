/* Skyrail rolling stock. The same baked meshes and texture atlas serve every recycled car. */
(() => {
  'use strict';
  const T=THREE, stock=new Map(), colors=new Map(), metal='#8ba6b4', edge='#d0e6ef',
    ink='#15283c', navy='#293e56', asphalt='#45596c', rubber='#121f31', milk='#fff3d5',
    paints=[
      ['#e72c23','#ff5936','#9b1a21','#72192a'],
      ['#009caa','#1fdccc','#006576','#064758'],
      ['#ffac16','#ffd247','#c15b18','#743328']
    ];
  let atlas,materials;
  function texture() {
    const el=document.createElement('canvas');
    el.width=el.height=1024;
    const g=el.getContext('2d');
    function box(x,y,w,h,c,r=0) {
      g.fillStyle=c;
      if(!r) return g.fillRect(x,y,w,h);
      g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);
      g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();g.fill();
    }
    function text(value,x,y,size,c,align='center') {
      g.textAlign=align;g.textBaseline='middle';
      g.font='900 '+size+'px "Arial Black", Arial, "Noto Sans CJK JP", "PingFang SC", sans-serif';
      g.fillStyle=c;g.fillText(value,x,y);
    }
    function grad(y,h,stops) {
      const a=g.createLinearGradient(0,y,0,y+h);
      stops.forEach(([f,c])=>a.addColorStop(f,c));return a;
    }
    function reflection(x,y,w,h) {
      box(x,y,w,h,grad(y,h,[[0,'#102239'],[.12,'#193b5a'],[.67,'#416f91'],[.68,'#204564'],[1,'#16334b']]));
      g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);
      for(let i=0;i<6;i++){
        const a=(i*.22+.016)*w;
        box(a,h*(.63+Math.sin(i)*.105),w*.20,h*.5,'#142b43a3');
        box(a+2,h*.74,2,h*.25,'#87b7c781');
      }
      box(0,h*.09,w,h*.018,'#f9ebc977');
      g.transform(1,0,-.69,1,0,0);
      box(.24*w,-1,w*.35,h+2,'#a8efff30');
      box(.64*w,-1,w*.057,h+2,'#c0f4ff44');
      box(1.03*w,-1,w*.12,h+2,'#ade6ff24');
      g.restore();
    }
    for(let k=0;k<3;k++){
      const [base,hi,shade,dark]=paints[k];
      g.save();g.translate(0,k*280);
      box(0,0,1024,280,grad(0,280,[[0,shade],[.06,hi],[.15,base],[.73,base],[.92,shade],[1,dark]]));
      box(0,9,1024,5,milk);box(0,151,1024,38,milk);box(0,192,1024,3,milk);
      box(0,258,1024,4,hi);box(0,265,1024,5,dark);
      function windowPanel(x,y,w,h) {
        box(x,y,w,h,'#fff1c6aa',8);box(x,y-2,w,h,ink,8);
        reflection(x+5,y+3,w-10,h-10);
      }
      windowPanel(12,37,119,108);
      windowPanel(892,37,119,108);
      for(let i=0;i<2;i++){
        let x=339+174*i;
        windowPanel(x,37,171,108);
        box(x+3,75,165,5,ink);box(x+3,75,165,1,metal);
      }
      for (const x of [154,695]) {
        box(x-4,14,182,257,dark,5);box(x,18,174,245,base,3);
        box(x,151,174,38,milk);box(x,192,174,3,milk);
        box(x+84,18,6,244,ink);box(x+79,18,3,244,'#ffdc70');box(x+92,18,3,244,'#ffdc70');
        for(const u of [x+8,x+99]){
          windowPanel(u,49,67,104);
          box(u+4,158,58,13,'#e68639');box(u+7,162,51,4,milk);
          box(u+3,200,61,48,shade,5);box(u+6,203,55,42,base,2);
        }
        box(x-5,257,184,8,edge); box(x-2,254,178,4,'#ffe156');
        box(x+12,25,19,10,'#edfcff',2);box(x+40,25,19,10,'#edfcff',2);
      }
      box(394,14,137,23,ink,3);text('07   海 風 号',462,26,16,'#ffe985');
      text('07',954,223,36,milk);text('SR',76,225,33,milk);
      text('SKYRAIL',507,223,25,milk);
      for(let j=0;j<3;j++){
        const n=46-j*10;
        box(424-n,212+8*j,n,5,milk);box(590,212+8*j,n,5,milk);
      }
      for (const u of [16,360,653,992]) {
        box(u,246,16,6,'#27334c');box(u+2,248,12,2,metal);
      }
      g.restore();
    }
    reflection(0,846,348,178);
    box(359,846,458,136,ink);
    box(365,851,446,126,'#081623',8);
    box(374,860,100,108,'#ff6523',5);
    text('07',424,917,72,'#fff8db');
    text('海 風 号',644,901,74,'#ffdf6d');
    text('U M I K A Z E',644,955,24,'#e3ffff');
    box(359,992,160,32,'#111e2e'); text('S R   2 0 7',439,1008,22,'#fff7df');
    const halo=g.createRadialGradient(925,933,0,925,933,86);
    halo.addColorStop(0,'#fffffa');halo.addColorStop(.2,'#fffade');halo.addColorStop(.37,'#ffe19087');
    halo.addColorStop(.6,'#ffc74a38');halo.addColorStop(1,'#ff8b0000');
    box(839,847,172,172,halo);
    atlas=new T.CanvasTexture(el);atlas.colorSpace=T.SRGBColorSpace;
    atlas.anisotropy=4;
    const v={vertexColors:true}, uv={map:atlas,vertexColors:true};
    materials=[
      new T.MeshLambertMaterial(v),new T.MeshBasicMaterial(v),
      new T.MeshLambertMaterial(uv),new T.MeshBasicMaterial(uv),
      new T.MeshBasicMaterial({...uv,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
    ];
  }
  function color(c) {
    if(!colors.has(c))colors.set(c,new T.Color(c));
    return colors.get(c);
  }

  // Batches have one normal per face. Flat facets keep bevels legible at running speed.
  function build(kind,variant) {
    if(!atlas)texture();
    const batches=materials.map(()=>({p:[],c:[],idx:[],uv:[]}));
    function poly(v,c,m=0,uv) {
      const b=batches[m],n=b.p.length/3,C=color(c);
      for(let i=0;i<v.length;i++) {
        b.p.push(...v[i]); b.c.push(C.r,C.g,C.b);
        if(uv)b.uv.push(uv[i][0]/1024,1-uv[i][1]/1024);
        if(i>=2)b.idx.push(n,n+i-1,n+i);
      }
    }
    function decal(a,b,c,d,uv,m=2) {
      const [x,y,w,h]=uv;
      poly([a,b,c,d],'#ffffff',m,[[x,y+h],[x+w,y+h],[x+w,y],[x,y]]);
    }
    function print(x,y,z,w,h,uv,m=3){
      decal([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],uv,m);
    }
    function rect(x,y,w,h,r=0) {
      const l=x-w/2,b=y-h/2,t=y+h/2,u=x+w/2;
      return r?[[l+r,b],[u-r,b],[u,b+r],[u,t-r],[u-r,t],[l+r,t],[l,t-r],[l,b+r]]:
        [[l,b],[u,b],[u,t],[l,t]];
    }
    function xy(pts,z,c,m=0){poly(pts.map(([x,y])=>[x,y,z]),c,m)}
    function face(x,y,z,w,h,c,r=0,m=0){xy(rect(x,y,w,h,r),z,c,m)}
    function shell(front,back,c,m=0) {
      for(let i=0;i<front.length;i++){
        const j=(i+1)%front.length;
        poly([front[i],back[i],back[j],front[j]],Array.isArray(c)?c[i]:c,m);
      }
    }
    function extrude(pts,z,d,c,m=0) {
      const a=pts.map(([x,y])=>[x,y,z]), b=pts.map(([x,y])=>[x,y,z-d]);
      poly(a,c,m);shell(a,b,c,m);poly(b.reverse(),c,m);
    }
    function box(x,y,z,w,h,d,c,r=0,m=0){extrude(rect(x,y,w,h,r),z,d,c,m)}
    function disk(x,y,z,r,c,m=0,n=12) {
      const pts=[];
      for(let i=0;i<n;i++)pts.push([x+Math.cos(i*2*Math.PI/n)*r,y+Math.sin(i*2*Math.PI/n)*r,z]);
      poly(pts,c,m);
    }
    function stripe(x,y,z,X,Y,w,c,m=0) {
      const l=w*.5/Math.hypot(X-x,Y-y),u=(Y-y)*l,v=(x-X)*l;
      xy([[x+u,y+v],[X+u,Y+v],[X-u,Y-v],[x-u,y-v]],z,c,m);
    }
    function chevron(x,y,z,w,h,t,c,m=1){
      const a=y-h*.5,b=y+h*.5,k=t*.5*Math.hypot(1,2*h/w);
      const dx=t*.5*h/Math.hypot(w*.5,h),dy=t*.25*w/Math.hypot(w*.5,h);
      xy([[x-w*.5+dx,a-dy],[x,b-k],[x,b+k],[x-w*.5-dx,a+dy]],z,c,m);
      xy([[x,b-k],[x+w*.5-dx,a-dy],[x+w*.5+dx,a+dy],[x,b+k]],z,c,m);
    }
    function train() {
      const [base,hi,shade,dark]=paints[variant];
      const section=(z,w,h)=>[
        [-w+.08,.49,z],[w-.08,.49,z],[w,.57,z],[w,2.73,z],[w-.035,2.84,z],
        [w-.125,2.94,z],[w-.255,h,z],[-w+.255,h,z],[-w+.125,2.94,z],[-w+.035,2.84,z],[-w,2.73,z],[-w,.57,z]
      ];
      const front=section(-.18,1.1,2.975), nose=section(-.29,1.2,3.015), b=section(-.42,1.215,3.055),
        tail=section(-15.79,1.215,3.055), cap=section(-16,1.12,2.975);
      poly(front,base);
      shell(front,nose,[shade,shade,base,hi,hi,hi,hi,hi,hi,base,base,shade]);
      shell(nose,b,[shade,shade,base,base,base,metal,edge,metal,base,base,base,shade]);
      shell(tail,cap,[shade,shade,base,base,base,metal,edge,metal,base,base,base,shade]);
      poly([...cap].reverse(),shade);
      // Split long stretches at each door to follow the same curvature as the rails.
      for(let i=0;i<8;i++){
        const z=-.42-15.37*i/8,Z=-.42-15.37*(i+1)/8;
        const profile=section(z,1.215,3.055), profile2=section(Z,1.215,3.055);
        for(let j=0;j<profile.length;j++){
          if(j===2||j===10) continue;
          const q=(j+1)%profile.length;
          poly([profile[j],profile2[j],profile2[q],profile[q]],
            [asphalt,shade,base,base,base,metal,edge,metal,base,base,base,shade][j]);
        }
        for(const side of [-1,1]){
          const x=side*1.215,L=side<0?Z:z,R=side<0?z:Z;
          const idx=side>0?i%4:3-(i%4);
          decal([x,.57,L],[x,.57,R],[x,2.73,R],[x,2.73,L],[2+255*idx,variant*280+2,255,276]);
        }
      }
      // Rubber gangway skirt, headlights, underfloor equipment and bogies.
      box(0,.43,-.27,2.29,.22,15.6,ink,.035);
      box(0,.275,-.32,2.15,.29,.50,asphalt,.08);
      box(0,.25,-.26,.95,.28,.30,rubber,.04);
      box(0,.3,-.04,.54,.17,.34,navy,.03);
      box(0,.28,-.01,.32,.14,.11,metal,.02);
      face(0,.28,0,.19,.085,ink,.01);
      for(const s of [-1,1]){
        box(s*.835,.21,-.30,.53,.22,.24,metal,.04);
        face(s*.835,.21,-.285,.4,.061,navy);
        for(const z of [-1.26,-12.28]){
          box(s*.89,.258,z,.46,.42,2.65,navy,.035);
          for(const f of [.19,1.86])box(s*.94,.18,z-f,.36,.36,.57,rubber,.03);
          box(s*1.094,.253,z-.41,.068,.15,1.8,asphalt);
        }
        box(s*.95,.30,-5.06,.28,.31,5.4,asphalt);
        for(const z of [-.4,-4.24,-8.08,-11.91]){
          box(s*1.212,2.72,z,.036,.07,3.84,edge);
          box(s*1.205,.552,z,.045,.069,3.84,metal);
        }
        for(let i=0;i<2;i++){
          for(const z of [-1.52,-5.58]){
            box(s*1.214,.545,z-7.685*i,.031,.09,1.45,edge);
            box(s*1.215,2.637,z-7.685*i,.029,.05,1.45,shade);
          }
        }
      }
      // Streamlined ivory waist. Center door and rubber/silver window seals.
      face(0,1.408,-.176,2.2,.29,milk);
      face(0,1.205,-.176,2.2,.036,milk);
      for(const s of [-1,1]){
        const corners=[[1.1*s,-.176],[1.206*s,-.286],[1.221*s,-.424]];
        if(s<0)corners.reverse();
        for(const [y,h] of [[1.408,.29],[1.205,.036]]){
          for(let i=0;i<2;i++){
            const a=corners[i],b=corners[i+1];
            poly([[a[0],y-h/2,a[1]],[b[0],y-h/2,b[1]],[b[0],y+h/2,b[1]],[a[0],y+h/2,a[1]]],milk);
          }
        }
      }
      box(0,2.14,-.152,2.145,1.245,.05,dark,.12);
      box(0,2.17,-.139,2.128,1.22,.037,ink,.135);
      box(0,1.525,-.151,.624,1.988,.05,dark,.03);
      box(0,1.5,-.129,.556,1.88,.054,base,.022);
      face(0,1.408,-.123,.55,.29,milk);
      face(0,1.205,-.123,.55,.036,milk);
      // Winged service crest mounted below the guard cab.
      for(let i=0;i<3;i++)face(0,1.456-.048*i,-.113,.467-.065*i,.029,base);
      disk(0,1.408,-.105,.114,base);disk(0,1.408,-.097,.081,milk);
      disk(0,1.408,-.089,.045,base);
      box(0,.87,-.119,.448,.384,.015,shade,.046);
      face(0,.89,-.111,.417,.33,base,.045);
      box(.215,1.251,-.08,.045,.166,.06,edge,.009);
      for(const s of [-1,0,1]){
        const x=s*.672, w=s?.66:.459;
        box(x,2.021,-.115,w+.061,.925,.052,metal,.068);
        box(x,2.021,-.109,w+.038,.903,.038,rubber,.063);
        face(x,2.021,-.105,w,.855,'#213a57',.052);
        print(x,2.03,-.101,w-.044,.804,[4,850,337,169],2);
        if(s){
          stripe(x-.185,1.65,-.085,x+.15,2.045,.039,ink);
          stripe(x+.076,1.84,-.079,x+.213,2.237,.032,rubber);
          disk(x-.19,1.657,-.073,.039,metal);
          face(x,2.384,-.089,w-.044,.07,'#0e2641');
          face(x,2.39,-.085,w-.044,.016,'#768ca8');
          box(s*.75,1.49,-.093,.518,.039,.043,metal,.01);
          box(s*.978,1.391,-.111,.028,.2,.041,edge);
        }
      }
      box(0,2.647,-.111,1.068,.341,.088,rubber,.052);
      print(0,2.647,-.104,1.014,.295,[366,853,444,122]);
      for(const s of [-1,1]){
        const x=s*.789;
        face(x,2.624,-.118,.309,.121,navy,.022);
        for(let k=-1;k<=1;k++) face(x+k*.084,2.624,-.109,.062,.061,k<1?'#ff9e48':'#ffdfa1',.009,1);
        box(x,.937,-.127,.548,.40,.057,dark,.073);
        box(x,.952,-.107,.522,.36,.074,ink,.068);
        disk(x,.961,-.096,.161,metal);disk(x,.961,-.091,.142,rubber);
        disk(x,.961,-.083,.126,'#ffcd6c',1);disk(x,.961,-.078,.105,'#fffce2',1);
        disk(x,.961,-.073,.075,'#ffffff',1);
        print(x,.961,-.061,.74,.74,[841,849,168,168],4);
        face(x, .697,-.163,.435,.063,shade,.009);
        face(x, .694,-.157,.31,.023,hi);
        disk(x-s*.206,.945,-.088,.04,'#ff6f42',1,8);
      }
      print(0,.891,-.097,.398,.091,[360,993,158,30]);
      box(0,.56,-.083,2.255,.095,.307,metal,.019);
      box(0,.48,-.051,2.14,.11,.28,navy,.025);
      box(0,2.795,-.092,1.956,.051,.201,hi,.02);
      // Flat traversal surface with restrained roof rails and inset radiator fins.
      for(let i=0;i<4;i++){
        const z=-.45-i*3.81;
        for(const s of [-1,1]){
          box(s*.88,3.066,z,.073,.047,3.807,'#f2f5ec');
          box(s*.76,3.063,z,.052,.02,3.807,metal);
        }
        box(0,3.065,z,.999,.027,3.78,'#bacfd9');
        box(0,3.084,z-.59,.89,.03,2.25,metal);
        for(let k=0;k<7;k++){
          const a=z-.786-.265*k;
          poly([[-.392,3.1,a],[.392,3.1,a],[.392,3.1,a-.097],[-.392,3.1,a-.097]],asphalt);
        }
      }
    }
    const caution='#ffad22', orange='#ff591b', cerulean='#007bd1', cyan='#16cfe9';
    function foot(s,x,w,d){
      box(s*x,.071,-.009,w,.142,d-.009,ink,.025);
      box(s*x,.131,-.065,w-.042,.099,d-.13,asphalt,.023);
      face(s*x,.087,0,w-.104,.038,caution,0,1);
    }
    function jump() {
      for(const s of [-1,1]) {
        foot(s,1.03,.415,.75);
        box(s*1.03,.51,-.259,.205,.884,.237,navy,.019);
        box(s*1.03,.298,-.227,.252,.159,.308,orange,.015);
      }
      box(0,.686,-.18,2.5,.653,.26,ink,.069);
      box(0,.718,-.156,2.467,.614,.264,orange,.052);
      face(0,.72,-.146,2.38,.527,orange,.044,1);
      for(let i=-3;i<=3;i++){
        const u=i*.307;
        xy([[u-.172,.452],[u-.015,.452],[u+.172,.99],[u+.015,.99]],-.141,milk,1);
      }
      for(const s of [-1,1]){
        disk(s*1.13,.89,-.128,.04,rubber,0,8);disk(s*1.13,.89,-.121,.023,edge,0,8);
        face(s*1.106,.587,-.13,.17,.059,'#ffe961',.012,1);
      }
      box(0,.691,-.093,.978,.718,.124,ink,.081);
      face(0,.692,-.082,.887,.642,orange,.064,1);
      chevron(0,.681,-.078,.626,.284,.168,'#ffffff');
    }
    function duck() {
      for(const s of [-1,1]) {
        foot(s,1.13,.294,.7);
        box(s*1.13,1.42,-.195,.171,2.75,.288,navy,.025);
        box(s*1.13,.614,-.182,.188,.736,.253,cerulean,.015);
        for(let i=0;i<3;i++)face(s*1.13,.385+.219*i,-.173,.156,.091,milk,0,1);
      }
      box(0,2.055,-.118,2.56,1.87,.48,ink,.119);
      box(0,2.106,-.094,2.505,1.786,.534,cerulean,.113);
      face(0,2.097,-.084,2.414,1.69,cyan,.109,1);
      face(0,2.097,-.077,2.307,1.581,'#045cba',.103,1);
      for(let i=0;i<8;i++)face(0,1.48+.17*i,-.072,2.21,.063,'#0966c9',0,1);
      chevron(0,2.328,-.062,1.22,-.391,.192,'#55f6ff');
      chevron(0,1.907,-.051,1.22,-.407,.217,'#ffffff');
      for(const s of [-1,1]){
        for(let i=0;i<3;i++) face(s*.95,1.82+i*.256,-.062,.072,.142,cyan,0,1);
        disk(s*1.02,1.432,-.057,.051,navy,0,8);disk(s*1.02,2.75,-.057,.051,navy,0,8);
        box(s*1.175,2.071,-.191,.184,1.416,.485,cerulean,.03);
      }
      box(0,1.206,-.023,2.394,.172,.531,ink,.021);
      for(let i=-3;i<=3;i++)face(i*.328,1.211,-.015,.239,.079,'#ceffff',0,1);
      box(0,2.954,-.163,2.299,.092,.528,metal,.018);
    }
    function block() {
      // A sealed freight container, with bright contrasting corner castings and cross-braces.
      box(0,1.429,-.14,2.26,2.749,2.106,'#6b3747');
      box(0,1.429,-.126,2.088,2.386,2.077,'#a24930');
      for(let i=-3;i<=3;i++)box(i*.287,1.429,-.097,.148,2.381,.061,'#cf6234',.015);
      for(const s of [-1,1]){
        box(s*1.098,1.425,-.016,.224,2.85,2.334,navy,.027);
        face(s*1.098,1.426,-.01,.119,2.669,asphalt,.029);
        for(const y of [.125,2.725]){
          if(s===1)box(0,y,-.041,2.35,.211,2.268,navy,.025);
          box(s*1.038,y,-.008,.318,.25,.373,caution,.025);
          disk(s*1.038,y,0,.053,ink,0,8);
        }
        for(const z of [-.44,-.96,-1.48,-2])box(s*1.16,1.43,z,.094,2.34,.149,metal);
        for(const y of [.413,2.438]) face(s*1.098,y,-.005,.151,.146,'#ffd479',.018,1);
      }
      for(const s of [-1,1]) stripe(-.862,1.425-.986*s,-.083,.862,1.425+.986*s,.285,ink);
      for(const s of [-1,1]) stripe(-.862,1.425-.986*s,-.077,.862,1.425+.986*s,.187,'#ffe59e',1);
      box(0,1.425,-.016,.38,.373,.084,orange,.078);
      disk(0,1.425,-.004,.084,navy,0,8);
    }
    function ramp() {
      const top=(x,d,h=0)=>[x,d*(3.094/7)+h,-d];
      const band=(x,w,a,b,h,c,m=0)=>poly([top(x-w/2,a,h),top(x+w/2,a,h),top(x+w/2,b,h),top(x-w/2,b,h)],c,m);
      for(let i=0;i<7;i++){
        band(0,2.46,i,i+1,0,navy);
        band(0,1.858,i+.058,i+.967,.003,asphalt);
        band(0,1.82,i+.976,i+.994,.003,metal);
        for(const s of [-1,1]) {
          band(s*1.117,.208,i+.007,i+.981,.005,caution,1);
          band(s*.955,.065,i,i+1,.006,edge,1);
          for(let k=0;k<2;k++) {
            const d=i+.094+k*.488;
            poly([top(s*1.117-.104,d,.011),top(s*1.117+.104,d+.108,.011),
                  top(s*1.117+.104,d+.355,.011),top(s*1.117-.104,d+.247,.011)],ink);
          }
          const x=1.23*s;
          const tri=[[x,0,-i],[x,0,-i-1],top(x,i+1),top(x,i)];
          if(i===0)tri.pop();
          poly(s>0?tri:tri.reverse(),i%2?navy:asphalt);
        }
      }
      for(let i=0;i<4;i++) {
        const d=.45+1.63*i;
        poly([top(-.782,d,.013),top(0,d+.44,.013),top(0,d+.93,.013),top(-.782,d+.49,.013)],'#53fff7',1);
        poly([top(0,d+.44,.013),top(.782,d,.013),top(.782,d+.49,.013),top(0,d+.93,.013)],'#53fff7',1);
      }
      poly([[1.23,0,-7],[-1.23,0,-7],top(-1.23,7),top(1.23,7)],ink);
    }
    ({train,ramp,duck,block,jump})[kind]();
    const group=new T.Group();
    group.name='skyrail-'+kind;
    batches.forEach((b,i)=>{
      if(!b.idx.length)return;
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
      if(b.uv.length)geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
      geo.setIndex(b.idx);
      geo.computeVertexNormals();geo.computeBoundingSphere();
      const mesh=new T.Mesh(geo,materials[i]);
      mesh.name=kind+'-'+['paint','light','panels','led','halo'][i];
      group.add(mesh);
    });
    return group;
  }
  window.createStock=(kind,variant=0)=>{
    const k=kind==='train'?((variant|0)%3+3)%3:0, id=kind+k;
    if(!stock.has(id))stock.set(id,build(kind,k));
    return stock.get(id).clone();
  };
})();
