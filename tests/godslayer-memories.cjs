// node tests/godslayer-memories.cjs
// Drive all thirteen from the actual rehearsal buttons with controls alone.
// Keep both phase changes and the victory in the real simulation.
'use strict';
const {app}=require('./godslayer-journey.cjs'),assert=require('node:assert/strict');
const flush=()=>new Promise(resolve=>setImmediate(resolve));
function controls(path){
 const k=trial?.rule;
 let q=wardAim()||boss,wait=false,restrain=false;
 if(!q||cleared)return;
 if(k==='thread'){
  let p=trial.pts.find(p=>!p.done);
  if(!p)return;
  const free=path===1||path===2&&!trial.saved;
  q=free?p.knot:p.unit;restrain=free
 }
 if(k==='echo'&&path===1){q=P;restrain=true}
 if(k==='scale'){q=trial.pts[+!path];restrain=true}
 if(k==='dash'||k==='star')restrain=true;
 if(k==='dash'&&path===1&&trial.first&&!trial.ready)wait=true;
 if(k==='hold'||k==='bait'||k==='claw')restrain=true;
 if(k==='star'&&path===0&&trial.first&&!trial.late){wait=true;restrain=true}
 if((k==='gun'||k==='egg')&&path===0&&trial.age<8.3){q=P;restrain=true}
 if(!path&&['hold','bait','orb','sun','claw','guard'].includes(k)){q=boss;restrain=false}
 if(!path&&(k==='sun'&&!trial.late||k==='orb'&&trial.first&&!trial.late||k==='guard'&&!trial.late)){restrain=true;q={x:540,y:495}}
 if(!path&&['orb','guard','sun'].includes(k)&&(trial.late||k==='orb'&&!trial.first)){q=wardAim()||boss}
 let d=dist(P,q),a=dir(P,q);
 let move=!wait&&d>(q.hp?41:18);
 stick.x=move?cos(a):0;stick.y=move?sin(a):0;
 held[4]=!restrain;
 const h=warnings.find(w=>w.t<=.096&&inside(w,P)&&!w.cancel)||shots.find(s=>s.bad&&dist(s,P)<35)||foes.find(e=>e.charge>0&&dist(P,e)<90);
 // A refusal to lift the city takes much longer. Cross the live wake
 // and step out of the whale's rear sweep instead of tanking its tail.
 const action=boss.move;
 if(k==='hold'&&!path&&action&&P.dashCD<=0){
  const threat=action.marks.find(m=>!m.preview&&m.age>-.12&&Duels.insideMark(m,P));
  if(threat){
   const b=action.key==='deluge'?action.side>0?0:pi:dir(P,boss);
   stick.x=cos(b);stick.y=sin(b);press[5]=.15;return
  }
 }
 const dash=k==='dash'||k==='star'||k==='thread'&&restrain;
 if(k==='echo'&&path===1){
  if(warnings.some(w=>w.reflection&&w.t<.12&&inside(w,P)))press[9]=.15
 }else if(!wait&&dash&&P.dashCD<=0&&d<148){
  stick.x=cos(a);stick.y=sin(a);press[5]=.12
 }else if(k!=='echo'&&h?.amber&&P.parryCD<=0&&P.guardTime<=0)press[9]=.1;
 else if(!wait&&!restrain&&k!=='thread'&&P.dashCD<=0&&P.guardTime<=0&&(h||d>188&&d<412)){
  stick.x=cos(a);stick.y=sin(a);press[5]=.15
 }
 if(!restrain&&P.guardTime<=0){
  if(P.u>=100&&d<174)press[7]=.14;
  if(P.art<=0&&d<200)press[6]=.14
 }
}
async function arrive(a,id){
 const {ev}=a;
 ev('Cinema.show('+id+');buttons[2]()');
 assert.equal(ev('mode'),'duelGate');ev('buttons.at(-1)()');
 assert.equal(ev('mode'),'film');ev('Cinema.skip()');await flush();
 assert.equal(ev('mode'),'battle');assert.equal(ev('R.bid'),id)
}
async function duel(a,id,path){
 const {ev}=a;await arrive(a,id);
 ev('pause();battle()');
 const report=ev(`(()=>{
 const play=${controls.toString()};let trialTime=0;
 for(let i=0;i<60*155&&mode==='battle';i++){
  if(trial)trialTime=trial.age;
  play(${path});clock+=1/60;tick(1/60);
  if(i%45===0&&mode==='battle')draw()
 }
 return [mode,R.bid,boss?.outcome,Math.round(elapsed),Math.round(trialTime*10)/10,R.parries,Math.ceil(R.hp),R.max,trial?.rule]
 })()`);
 console.log(report.join(' '),'expected',path);
 if(report[0]==='film'){
  assert.equal(ev('boss.phase'),true);ev('Cinema.skip()');assert.equal(ev('mode'),'duelEnd');
  assert(ev('panel.innerHTML.includes(L(vignettes[R.bid].trace[boss.outcome]))'))
 }
 ev('Cinema.leave()');return report
}
async function main(){
 let errors=[];await playback();await trails();
 for(let id=0;id<13;id++){
  let a=app({seed:2016+id});await a.start();
  let {ev}=a;
  ev('db.weapon=4;db.ash=195;db.won=[2];newRun();R.depth=14;commitRun();home()');
  const snapshot=JSON.stringify(a.store),state=ev('JSON.stringify(db)');
  for(let path of id===1?[1,2,0]:[1,0]){
   const r=await duel(a,id,path);
   assert.equal(ev('mode'),'projection');assert.equal(ev('JSON.stringify(db)'),state);
   assert.equal(JSON.stringify(a.store),snapshot);assert(!ev('rehearsal'));
   if(r[0]!=='film'||r[2]!==path)errors.push({id,path,r});
   if(id===9)assert.equal(r[7],145+(id*4+3)*2-10*path)
  }
 }
 assert.deepEqual(errors,[]);
 console.log('All duels and alternative approaches passed. No writes to the active save.')
}
module.exports={controls,arrive};
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1})

async function playback(){
 const frames=[];const a=app({raf:f=>frames.push(f)});await a.start();const {ev,nodes}=a;
 let ms=1;
 function step(n){for(let i=0;i<n;i++){let callbacks=frames.splice(0);ms+=200;callbacks.forEach(x=>x(ms))}}
 ev('Cinema.show(1);buttons[3]()');await flush();
 step(26);assert.equal(nodes.intertitle.textContent,ev('L(vignettes[1].before[1])'));
 ev('Cinema.suspend()');step(96);assert.equal(ev('mode'),'film');
 ev('buttons[2]();buttons[1]()');step(3);
 assert.equal(nodes.intertitle.textContent,ev('L(vignettes[1].before[0])'));
 step(90);assert.equal(ev('mode'),'projection');
 ev('buttons[4]();buttons[2]()');await flush();step(25);
 assert.equal(nodes.intertitle.textContent,ev('L(vignettes[1].end[1])'));
 ev('keydown({code:"Escape",preventDefault(){}})');step(90);assert.equal(ev('mode'),'reveal');
 ev('Cinema.show(1);buttons[2]();buttons.at(-1)();Cinema.skip()');await flush();
 ev('pause();buttons[0]()');assert(!ev('rehearsal'));assert.equal(ev('mode'),'projection');
 ev('Cinema.show(1);buttons[3]()');await flush();step(1);ms+=5000;step(1);
 assert.equal(nodes.intertitle.textContent,ev('L(vignettes[1].before[1])'));
 ms+=11000;step(1);assert.equal(ev('mode'),'projection');
 console.log('Playback, pause, replay, skip, return and rehearsal exit passed')
}
async function trails(){
 const a=app();await a.start();const {ev}=a;
 for(let id=0;id<13;id++)for(let v=0;v<(id===1?3:2);v++){
  const d=id===12?29:3+4*id;
  // Simulate re-opening a checkpoint while the ending is still playing.
  ev(`newRun();Object.assign(R,{depth:${d},bid:${id},task:0,waves:1});R.path[R.depth]=0;setup();
   boss.outcome=${v};finishRoom()`);
  assert.equal(ev('mode'),'film');
  const ash=ev('db.ash');
  ev('Cinema.skip();resume()');await flush();
  assert.equal(ev('db.ash'),ash);
  assert.equal(ev('R.fates['+id+']'),v);
  assert.equal(ev('R.leaves[R.depth]'),ev('vignettes['+id+'].end['+v+']'));
  if(id===11){assert(ev('panel.innerHTML.includes(L(vignettes[11].trace['+v+']))'));continue}
  ev(`Object.assign(R,{depth:${d+1},bid:-1,formMap:3,plan:0,task:0,shield:0});setup();mode='battle'`);
  assert.equal(ev('mission.sign.id'),id);assert(ev('mission.sign.past'));
  ev('P.x=mission.sign.x;P.y=mission.sign.y;tick(.016);draw()');
  assert.equal(ev('mission.local'),ev('L(vignettes['+id+'].trace['+v+'])'));
  if(id===1)assert.equal(ev('P.shield'),[0,12,6][v]);
  const ward=ev('P.shield');ev('tick(.016)');assert.equal(ev('P.shield'),ward)
 }
 console.log('All 27 outcomes survive save, enter the trail, and reach the next room or ending')
}
