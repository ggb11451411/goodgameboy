(function(){
'use strict'
const T=THREE,{makeRail,token,gate,shadow}=railModels;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b)),mix=(a,b,t)=>a+(b-a)*t;
const colors=[ [0xc6eafa,0xf4ffff,0xd0bacc,0xfff4dc,2,2.17],
               [0xffcbb1,0xffd6cc,0xa784bd,0xffbb7c,1.76,2.64],
               [0x444e8a,0x93aeff,0xb5a1f1,0xa0c3ff,1.36,1.49] ]
    .map(r=>r.map((c,i)=>i<4?new T.Color(c):c));
window.makeWorld=function(canvas,sky,layer){
 const config={antialias:true,alpha:true,powerPreference:'high-performance'};
 let gpu,renderer;
 try{
  const gl=canvas.getContext('webgl2',config)||canvas.getContext('webgl',config);
  if(gl){renderer=new T.WebGLRenderer({...config,canvas,context:gl});gpu=true}
 }catch(e){}
 if(!gpu)renderer=createCPU(canvas);
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(55,1,.09,156);
 const bend={value:new T.Vector2(0,0)};
 if(gpu){
  T.ShaderChunk.project_vertex='vec4 mvPosition=modelMatrix * vec4(transformed,1.0);\nfloat railZ=max(0.,-mvPosition.z-4.);mvPosition.xy+=uRailBend*railZ*railZ;\nmvPosition=viewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;';
  T.Material.prototype.onBeforeCompile=function(shader){
   shader.uniforms.uRailBend=bend;shader.vertexShader='uniform vec2 uRailBend;\n'+shader.vertexShader;
  };
 }
 scene.fog=new T.Fog(0xc6eafa,40,123);
 const hemi=new T.HemisphereLight(0xf4ffff,0xd0bacc,2),sun=new T.DirectionalLight(0xfff4dc,2.17);
 sun.position.set(8,12,8);scene.add(hemi,sun);
 const scenery=createScenery(scene),districts=railModels.districts(scene),track=makeRail(scene),player=createRunner(),shade=shadow();
 scene.add(player.group,shade);
 const pool=new Map(),active=new Map(),bases=new Map();
 const aura=new T.Mesh(new T.SphereGeometry(1.18,16,14),new T.MeshBasicMaterial({color:0x38cfff,transparent:true,opacity:.115,depthWrite:false}));
 const ring=new T.Mesh(new T.TorusGeometry(1.13,.019,5,34),new T.MeshBasicMaterial({color:0x59faff,transparent:true,opacity:.88,depthWrite:false}));
 aura.add(ring);scene.add(aura);
 function make(o){
  let key=o.kind+(o.variant||0),m=pool.get(key)?.pop();
  if(!m){
   if(!bases.has(key)){
    let base;
    if(o.kind==='gate')base=gate();
    else if(!o.len)base=token(o.kind);
    else{
     base=createStock(o.kind,o.variant);
     const s=shadow();s.scale.set(4.48,o.len+2,1);s.position.set(-.25,.021,-o.len*.5);base.add(s)
    }
    bases.set(key,base)
   }
   m=bases.get(key).clone();m.userData.id=key
  }
  scene.add(m);active.set(o,m);return m
 }
 function recycle(o,m){scene.remove(m);active.delete(o);const key=m.userData.id;if(!pool.has(key))pool.set(key,[]);pool.get(key).push(m)}
 const present=new Set();
 function objects(run,menu,time){
  present.clear();
  for(let o of run.objects){
   const d=(o.pos??o.d)-run.d;
   // Only shorten decorative coin visibility under load. Trains, gates and
   // power-ups retain their original warning distance at every speed.
   if(d>(o.len?116:o.kind==='coin'&&scale<.8?62:76)||d+o.len< -6)continue;
   if(d<-.76&&(o.kind==='gate'||o.kind==='duck'))continue;
   if(menu&&(o.kind==='boost'||o.kind==='coin'&&o.lane===0))continue;
   if(run.boost&&o.kind==='coin'&&!o.air&&d>0&&d<run.speed*run.boost)continue;
   present.add(o);
   const m=active.get(o)||make(o);
   m.position.set(o.x,o.y,-d);
   if(!o.len){
    if(o.kind==='coin'){
     if(o.lane===1&&o.d<23)m.position.z+=5.2*Math.max(0,1-run.d/10);
     m.rotation.y=.79*Math.sin(time*2.8-o.d*.21);m.position.y+=Math.sin(time*3.6-o.d*.41)*.074;
     m.rotation.z=Math.sin(o.d*1.1+time*3)*.09;
    }else{
     m.rotation.y=Math.sin(time*3)*.4;m.rotation.z=Math.cos(time*3)*.12;m.position.y+=.12*Math.sin(time*5);
    }
   }else if(o.kind==='train'&&o.d===5)m.position.z+=(camera.aspect<.8?-.18:3.24)*clamp(1-run.d/6);
  }
  for(const [o,m] of active)if(!present.has(o))recycle(o,m)
 }
 let camH=0,camX=0,sl=0,lean=0,prevX=0,lens=0,previousRun=null,prevZone=-1,stamp='',scale=1;
 function size(menu,hd){
  const w=innerWidth,h=innerHeight,portrait=w/h<.86;
  const cap=gpu?(hd?2800000:920000):(menu?1550000:hd?780000:470000);
  const res=Math.min(Math.sqrt(cap/(w*h)),devicePixelRatio||1,gpu?2:1.4)*scale;
  const key=[w,h,Math.round(res*100)].join(',');
  if(key!==stamp){
   renderer.setSize(Math.round(w*res),Math.round(h*res),false);
   stamp=key;camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  return portrait
 }
 const pt=new T.Vector3();
 function project(x,y,z){
  pt.set(x,y,z).project(camera);
  return [(pt.x*.5+.5)*innerWidth,(.5-pt.y*.5)*innerHeight]
 }
 function draw(run,dt,time,menu,crash,opts,impact=0,tryBoard=-1){
  const first=previousRun!==run;
  previousRun=run;
  const portrait=size(menu,opts.hd),ar=camera.aspect,zone=menu?0:run.zone,d=menu?0:run.d;
  const colorsNow=colors[zone],alpha=first?1:1-Math.exp(-dt*1.97);
  if(zone!==prevZone){sky.dataset.zone=zone;layer.dataset.zone=zone;prevZone=zone}
  scene.fog.color.lerp(colorsNow[0],alpha);hemi.color.lerp(colorsNow[1],alpha);hemi.groundColor.lerp(colorsNow[2],alpha);sun.color.lerp(colorsNow[3],alpha);
  hemi.intensity=mix(hemi.intensity,colorsNow[4],alpha);sun.intensity=mix(sun.intensity,colorsNow[5],alpha);
  const x=menu?0:run.x,y=menu?0:run.y,speed=run.speed;
  const showBoard=menu&&tryBoard>=0;
  const ready=clamp(d/13),t=ready*ready*(3-2*ready);
  if(first){camH=camX=sl=lean=prevX=lens=0}
  const turn=menu?0:run.dir*Math.sin(clamp((d-run.turnD+10)/102)*Math.PI);
  const curve=menu?.0014:(.00185*Math.sin(.019*d+.5)+.0047*turn);
  bend.value.set(curve,-.00071+.00042*Math.sin(d*.011));
  const targetSl=run.slide?clamp(run.slide/.09):0;
  sl=mix(sl,targetSl,1-Math.exp(-dt*33));
  lean=mix(lean,clamp((x-prevX)/Math.max(.01,20*dt),-1,1),1-Math.exp(-dt*14));
  prevX=x;
  // The runner can lean; the horizon stays level. Track the surface and
  // actual flight altitude, leaving a regular ground jump out of the camera.
  const fly=clamp((y-3.10)/2.45)*(run.boost?1:0);
  const followY=run.boost?y*.77:Math.max(Math.min(2.10,run.ground*.68),clamp((y-2.24)/.86)*2.10);
  const narrow=clamp((.69-ar)/.27);
  camH=mix(camH,followY,1-Math.exp(-dt*(run.boost?9.5:6.6)));
  camX=mix(camX,x*(.27+.35*narrow),1-Math.exp(-dt*(8+5*narrow)));
  const kick=opts.shake?impact:0;
  const menuFov=portrait?62:53,playFov=portrait?68:58;
  lens=mix(lens,(Math.min(speed,38)-13)*.117+fly*2.2,1-Math.exp(-dt*3.2));
  const fov=showBoard?(portrait?52:47):mix(menuFov,playFov+lens,t);
  if(Math.abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix()}
  const zoom=portrait?5.18:5.05;
  const pitch=showBoard?.354:mix(portrait?.047:.044,portrait?.238:.255,t)+camH*.012;
  if(showBoard){
   const spare=clamp((.55-ar)*7.4,0,2.4);
   camera.position.set(.13,2.56+.35*spare,portrait?4.51+spare:4.37)
  }
  else camera.position.set(camX+kick*.039*Math.sin(time*61),mix(portrait?1.73:1.51,3.95+.19*narrow,t)+camH+crash*.12,mix(zoom,6.30+1.14*narrow,t)+crash*.57);
  camera.rotation.set(-pitch,-curve*.86,kick*.004*Math.sin(time*51),'YXZ');
  sky.style.setProperty('--line',clamp(.5-Math.tan(pitch)*.5/Math.tan(fov*Math.PI/360)+.038,.22,.62)*100+'%');
  const air=run.grounded?0:clamp(Math.max(y-run.ground,Math.abs(run.vy)*.045)/2.24);
  player.group.position.set(x,y+.016,0);
  player.update(dt,{mode:menu?'menu':crash?'dead':'play',time,speed,air,vy:run.vy,slide:sl,lean,boost:run.boost>0,board:showBoard||(!menu&&!run.boost&&run.board>0),boardSkin:showBoard?tryBoard:opts.boardSkin,crash});
  aura.visible=!menu&&!run.boost&&!!(run.shield||run.inv);
  if(aura.visible){
   aura.position.set(x,y+1-sl*.47,0);aura.scale.setScalar(1+.037*Math.sin(time*5));ring.rotation.x=.13*Math.cos(time*3.2);ring.rotation.y=.29*Math.sin(time*5);
   ring.material.color.setHex(run.shield?0x6ffaff:0xffdd41);
   ring.material.opacity=run.shield?.79:.56+.4*Math.cos(time*17)
  }
  shade.position.set(x-.08,run.ground+.03,.12);shade.scale.set(1.63+.5*air,1.16+.57*sl,1);shade.material.opacity=1-air*.54;
  scenery.update(d,time,zone);districts(d,run.turnD,zone);track(d);objects(run,menu,time);
  if(gpu)renderer.render(scene,camera);else renderer.render(scene,camera,curve,bend.value.y)
 }
 return {draw,project,gpu,skin:i=>player.setSkin(i),resolution:v=>{scale=v}}
}
})();
