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
 function objects(run,menu,time){
  const present=new Set();
  for(let o of run.objects){
   const d=(o.pos??o.d)-run.d;
   if(d>(o.len?116:76)||d+o.len< -6)continue;
   if(menu&&o.kind==='coin'&&o.lane===0)continue;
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
 let camH=0,camX=0,sl=0,lean=0,prevX=0,previousRun=null,prevZone=-1,stamp='',scale=1;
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
 function project(x,y,z){
  const pt=new T.Vector3(x,y,z).project(camera);
  return [(pt.x*.5+.5)*innerWidth,(.5-pt.y*.5)*innerHeight]
 }
 function draw(run,dt,time,menu,crash,opts,impact=0){
  const first=previousRun!==run;
  previousRun=run;
  const portrait=size(menu,opts.hd),ar=camera.aspect,zone=menu?0:run.zone,d=menu?0:run.d;
  const colorsNow=colors[zone],alpha=first?1:1-Math.exp(-dt*1.97);
  if(zone!==prevZone){sky.dataset.zone=zone;layer.dataset.zone=zone;prevZone=zone}
  scene.fog.color.lerp(colorsNow[0],alpha);hemi.color.lerp(colorsNow[1],alpha);hemi.groundColor.lerp(colorsNow[2],alpha);sun.color.lerp(colorsNow[3],alpha);
  hemi.intensity=mix(hemi.intensity,colorsNow[4],alpha);sun.intensity=mix(sun.intensity,colorsNow[5],alpha);
  const x=menu?0:run.x,y=menu?0:run.y,speed=run.speed;
  const ready=clamp(d/12),t=ready*ready*(3-2*ready),fly=clamp(run.boost*3)*clamp(y/5);
  if(first){camH=camX=sl=lean=prevX=0}
  const turn=menu?0:run.dir*Math.sin(clamp((d-run.turnD+10)/83)*Math.PI);
  const curve=menu?.0014:(.0024*Math.sin(.024*d+.5)+.0065*turn);
  bend.value.set(curve,-.00077+.00066*Math.sin(d*.013));
  const targetSl=run.slide?clamp(run.slide/.09):0;
  sl=mix(sl,targetSl,1-Math.exp(-dt*31));
  lean=mix(lean,clamp((x-prevX)/Math.max(.01,16.5*dt),-1,1),1-Math.exp(-dt*13));
  prevX=x;
  const followY=run.boost?3.7:Math.min(y*.78,run.ground*.83+Math.max(y-3.1,0)*.34+.33);
  camH=mix(camH,followY,1-Math.exp(-dt*6.3));camX=mix(camX,x*(portrait?.68:.47),1-Math.exp(-dt*9.8));
  const kick=opts.shake?impact:0,roll=opts.shake?lean*.038+turn*.06:0;
  const menuFov=portrait?62:53,playFov=portrait?68:58;
  const fov=mix(menuFov,playFov+(speed-13)*.18+fly*6,t);
  if(Math.abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix()}
  let zoom=portrait?5.18:5.05;
  const bob=opts.shake?Math.cos(time*23)*.024*t*(run.grounded?1:0):0;
  camera.position.set(camX+.093*Math.sin(time*.6)*(1-t)+kick*.093*Math.sin(time*91),mix(portrait?1.73:1.51,3.94,t)+camH+bob+crash*.2,mix(zoom,portrait?6.66:6.26,t)+crash);
  const pitch=mix(portrait?.047:.044,portrait?.243:.255,t)+camH*.011+fly*.09;
  camera.rotation.set(-pitch,-curve*2.2,-roll+kick*.012*Math.sin(time*74),'YXZ');
  sky.style.setProperty('--line',clamp(.5-Math.tan(pitch)*.5/Math.tan(fov*Math.PI/360)+.038,.22,.62)*100+'%');
  const air=run.grounded?0:clamp(Math.max(y-run.ground,Math.abs(run.vy)*.045)/2.24);
  player.group.position.set(x,y+.016,0);
  player.update(dt,{mode:menu?'menu':crash?'dead':'play',time,speed,air,vy:run.vy,slide:sl,lean,boost:run.boost>0,crash});
  aura.visible=!menu&&!!(run.shield||run.inv||run.boost);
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
