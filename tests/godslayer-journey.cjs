// node tests/godslayer-journey.cjs
// Drive the shipped game logic. No mutations to game saves, no real timers.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const dir=path.join(__dirname,'../godslayer');
function app({w=393,h=768,real=false,mobile=true,save=null,seed=7392,raf=()=>{}}={}){
 const gfx=real?require('@napi-rs/canvas'):null;
 const ctx=new Proxy({},{get:(t,k)=>t[k]||(()=>ctx)});
 let nodes={},store=save?{'ggb.godslayer.1':JSON.stringify(save)}:{};
 const element=(id,canvas=false)=>{
  const e=canvas&&gfx?gfx.createCanvas(300,150):{getContext:()=>ctx,toDataURL:()=>''};
  return Object.assign(e,{style:{},hidden:false,classList:{toggle(){}},children:[{},{},{}],scrollTop:0,innerHTML:''})
 };
 const dom={getElementById:id=>nodes[id]??=element(id,id==='scene'||id==='lantern'),body:element(),documentElement:{},createElement:id=>element(id,id==='canvas'),addEventListener(){}};
 
 class Picture {
  constructor(){const im=gfx?new gfx.Image():{};
   Object.defineProperty(im,'src',{set(file){
    if(real){const data=fs.readFileSync(path.join(dir,file));Object.getOwnPropertyDescriptor(gfx.Image.prototype,'src').set.call(im,data)}
    else{im.naturalWidth=im.naturalHeight=1254;queueMicrotask(()=>im.onload?.())}
   }});
   return im
  }
 }
 const c={console,innerWidth:w,innerHeight:h,document:dom,devicePixelRatio:1,Image:Picture,Path2D:gfx?.Path2D||class{rect(){}moveTo(){}lineTo(){}},URLSearchParams,navigator:{language:'zh',maxTouchPoints:mobile?5:0},localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},location:{search:''},matchMedia:()=>({matches:mobile}),addEventListener(){},requestAnimationFrame:raf,performance:{now:()=>0}};
 c.window=c;vm.createContext(c);
 const ev=s=>vm.runInContext(s,c);
 c.seed=seed;ev('Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)');
 let sources=[...fs.readFileSync(path.join(dir,'index.html'),'utf8').matchAll(/src="([\w-]+\.js)/g)].map(m=>m[1]);
 for(const f of sources)vm.runInContext(fs.readFileSync(path.join(dir,f),'utf8'),c,{filename:f});
 return {ev,nodes,store,async start(){await ev('ready');assert(ev('loaded'));ev('db.sound=false;newRun()')}}
}
module.exports={app};
if(require.main===module) main().catch(e=>{console.error(e);process.exitCode=1});
async function main(){
 const defer=()=>new Promise(r=>setImmediate(r));
 const a=app(),{ev}=a;await a.start();
 for(let z=0;z<6;z++){
  const layouts=ev('R.itinerary.slice('+8*z+','+8*(z+1)+').flat().filter(x=>!x.rest&&x.bid<0).map(x=>x.formMap)');
  assert.equal(new Set(layouts).size,layouts.length);assert(!layouts.includes(undefined));
 }
 // All chasms can be circumnavigated. No disconnected platform or softlock.
 ev(`for(let form=0;form<ruins.length;form++)for(let rot=0;rot<4;rot++){
   R.formMap=form;R.plan=rot;R.task=0;R.bid=-1;setup();
   let seen=new Set([land.anchors[0]]);for(let b of seen)for(let adj of b.exits)seen.add(adj);
   if(seen.size!==land.tiles.length||land.rows.some(s=>s.length!==land.w)||land.anchors.length!==3)throw Error('Unreachable floor at '+form)
 }`);
 console.log('48 map orientations connected');
 ev(`R.plan=0;R.task=0;R.formMap=0;setup();mode='battle';held[4]=true;press[5]=.2;atlasPause()`);
 assert.equal(ev("mode"),'chartView');assert.equal(ev("held[4]"),undefined);
 ev("tick(1);battle()");assert.equal(ev("elapsed"),0);
 ev(`foes=[];P.inv=0;let foe=spawn(0,{x:P.x+28,y:P.y});cast(foe,'cut');press[9]=.1;guardStep(.01);resolveWarnings(.57)`);
 assert.equal(ev('R.parries'),1);assert(ev('P.reply>0&&R.hp===R.max&&foe.broken>0'));
 ev('attack()');assert(ev('foe.hp<=0'));
 ev(`setup();P.inv=0;press[9]=.1;guardStep(.01);let source=foes[0];hurt(12,{bad:true,amber:true,owner:source});`);
 assert(ev("shots.some(s=>s.track&&s.direct&&!s.bad)"));
 ev("P.inv=0;hurt(11,{x:0,y:0})");assert(ev("R.hp<R.max"));
 ev(`setup();foes=[];let guard=spawn(4,{x:P.x+31,y:P.y});let front=brokenPower(guard,100,{direct:true});guard.face+=pi;let rear=brokenPower(guard,100,{direct:true})`);
 assert(ev('rear>front*4'));
 console.log('pause, shield angles, deflection, riposte, reflected shot and red damage OK');
 // Room-specific wins must happen while guards are still alive.
 for(const task of [1,2,5,6,7]){
  ev('R.task='+task+';R.waves=1;setup();mode="battle"');
  assert(!ev('missionDone()'));
  if(task<=2)ev('for(let f of foes)if(f.tag||f.node)f.hp=0;reap()');
  else ev(`while(missionTarget()){
    let q=missionTarget();P.x=q.x;P.y=q.y;
    for(let x of foes)if(dist(q,x)<175){x.x=q.x+260;x.y=q.y}
    if(R.task===5)P.dash=.17;missionTick(R.task===6?2.6:.01)
  }`);
  assert(ev('foes.length>0&&missionDone()'));ev('tick(.016)');assert(ev('cleared'))
 }
 console.log('quarry, crystals, lamps, capture and bells clear independently of the mob count');
 // All weapon forms and techniques run full updates against moving targets.
 ev(`for(let w=0;w<8;w++)for(let f=0;f<3;f++)for(let style=0;style<2;style++){
  Object.assign(R,{depth:9,hp:3000,w,f,style,bid:-1,task:0,risk:true,waves:4});setup();mode='battle';
  held[4]=true;press[6]=.2;stick.x=.75;
  for(let i=0;i<400;i++){
   if(i%64===0)press[5]=.2;
   if(i%93===0)press[9]=.2;
   if(i%248===0)press[6]=.2;
   tick(1/60);if(i%71===0)draw();
   for(let e of [P,...foes,...shots])if(!Number.isFinite(e.x+e.y))throw Error('bad position '+w+' '+style);
   if(P.dash<=0&&P.vault<=0&&!floorAt(P.x,P.y))throw Error('fell outside '+w)
  }
 }`);
 console.log('48 combinations of weapons, forms and techniques simulated');
 ev(`for(let bid=0;bid<13;bid++){
  Object.assign(R,{depth:bid===12?29:3+4*bid,hp:10000,bid,task:0,risk:false,waves:1});setup();
  for(let k of new Set((bosses[bid][2]+' '+bosses[bid][3]).split(' ')))cast(boss,k);
  boss.hp=boss.max*.49;mode='battle';for(let i=0;i<270;i++){tick(1/60);if(i%45===0)draw()}
  if(!boss.phase)throw Error('phase '+bid)
 }`);
 console.log('all 13 keepers cast both movesets and shift phase');
 for(const lang of ['zh','en']){
  const go=app({mobile:lang==='zh'});await go.start();const run=go.ev;
  run(`en=${lang==='en'};db.weapon=4;db.won=[2];intro();newRun();`);
  let battles=0,rest=0,stories=0,stages=0;
  while(run('mode')!=='ending'&&stages++<350){
   const m=run('mode');
   assert(!run("panel.innerHTML.includes('undefined')"),m);
   if(m==='gate'){
    run(`{
     let d=R.stage==='chart'?0:R.depth+1,opts=stageRoutes(d);
     let q=opts.find(x=>x.bid===12)||opts.find(x=>x.rest)||opts.find(x=>x.risk)||opts[0];
     if(d===29&&q.bid!==12)throw Error('secret unreachable');
     followRoad(q,d)
    }`);
   }else if(m==='battle'){
    battles++;
    // Progression check only. Combat is exercised separately above.
    run("tick(.016);draw();finishRoom()")
   }else if(m==='school'||m==='gift'||m==='person'){
    if(m==='person')stories++;
    run('buttons[0]()')
   }else if(m==='camp'){
    rest++;run('buttons[2]()')
   }else if(['letter','reply','shop','boss','reflection'].includes(m))run("buttons.at(-1)()");
   else throw Error('unexpected '+m);
   if(run('mode')==='film')run('Cinema.skip()');
   await defer();
   assert(run('!!db.run'));
   let old=run('mode');
   if(old==='reflection'){run('resume()');assert.equal(run('mode'),'gate');run('followRoad(stageRoutes(29).find(q=>q.bid===12),29)')}
   else run('resume()');await defer();
   assert.equal(run('mode'),old,'resume '+m)
  }
  assert.equal(run('mode'),'ending');assert(run('remember()&&R.secret'));assert.equal(rest,6);assert.equal(stories,12);assert.equal(battles,42);
  assert.equal(run("R.leaves.filter(Boolean).length"),48);assert.equal(run("Object.keys(R.fates).length"),13);assert.equal(run("Object.keys(db.fates).length"),13);
  run('buttons[3]()');assert.equal(run('mode'),'won');assert(run('db.won.includes(2)&&db.won.includes(3)&&!db.run'));run('journal();archive();logbook(home,true)');
  console.log(lang,stages,'checkpoints incl. 42 battles, 6 camps, 12 promises, secret and fourth ending')
 }
 // Existing save created by the pre-map game, including the old 9-key layout.
 const prior=app({save:{won:[2],medals:['4-0'],ash:195,best:48,bindings:['KeyW','KeyS','KeyA','KeyD','KeyJ','Space','KeyF','KeyL','Escape']}});
 await prior.start();prior.ev(`R.stage='gate';R.depth=16;R.routes=[{plan:1,task:0,bid:-1,risk:false,god:2,reward:2,waves:2}];for(const k of ['itinerary','seed','letters','choices','path'])delete R[k];commitRun();home();resume()`);
 assert(prior.ev('db.bindings[6]==="KeyF"&&new Set(db.bindings).size===10&&db.ash===195&&db.medals[0]==="4-0"&&db.won[0]===2&&R.depth===16&&R.itinerary[17][0].god===2'));
 prior.ev('followRoad(stageRoutes(17)[0],17)');await defer();assert.equal(prior.ev('mode'),'battle');
 prior.ev(`R.stage='battle';R.depth=1;R.task=1;R.plan=1;R.waves=3;R.reward=1;R.god=6;R.risk=false;
 for(let k of ['formMap','exclusive','itinerary','seed','path'])delete R[k];commitRun();resume()`);
 await defer();prior.ev('atlasPause()');
 assert(prior.ev("panel.innerHTML.includes('当前位置')&&panel.innerHTML.includes('只杀金印猎物')&&land.name===ruins[R.itinerary[1][0].formMap][0]"));
 const restored=prior.ev('JSON.stringify(R.itinerary)');
 prior.ev("resume()");await defer();assert.equal(prior.ev("JSON.stringify(R.itinerary)"),restored);
 console.log('legacy save upgrade, battle marker and custom bindings OK')
}
