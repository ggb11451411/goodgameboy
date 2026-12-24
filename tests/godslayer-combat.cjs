// node tests/godslayer-combat.cjs
// Coverage probes use fixed positions. Full duels below use only normal
// controls from the public rehearsal picker, even on a failed run.
'use strict';
const {app}=require('./godslayer-journey.cjs');
const {controls,arrive}=require('./godslayer-memories.cjs');
const assert=require('node:assert/strict');
async function probes(){
 const a=app({seed:331});await a.start();const {ev}=a;
 ev(`
 const dt=1/60;
 function prepare(id,k,x=350,y=332,bx=682,by=302){
  newRun();Object.assign(R,{bid:id,depth:id===12?29:id*4+3,task:0,waves:1});setup();mode='battle';
  P.inv=0;P.x=x;P.y=y;boss.x=bx;boss.y=by;
  boss.history=range(14).map(i=>({x:x+144-i*10,y:y+42*sin(i*.4)}));
  if(k)cast(boss,k);
 }
 function advance(t){
  let start=elapsed;
  for(let j=0;elapsed<start+t-.00001&&j<300;j++){clock+=dt;tick(dt)}
 }
 function checkAll(){
  let names=new Set(),tested=0;
  for(let i=0;i<13;i++){
   const list=new Set((bosses[i][2]+' '+bosses[i][3]).split(' '));
   if(list.size<4)throw Error('too few moves');
   for(let k of list){
    if(names.has(k))throw Error('duplicate '+k);
    names.add(k);
    prepare(i,k);
    if(k==='reprisal'){held[4]=true;P.x=569}
    if(k==='listen')stick.x=1;
    if(k==='witness'){Duels.record('dash',.5);Duels.record('swing',0);cast(boss,k)}
    let d=boss.move,anticipated=false,hot=false;
    for(let f=0;f<400&&boss.move===d&&!d.resting;f++){
     // Keep the boss unhurt in the reprisal probe after a single cut.
     if(k==='reprisal'&&f>2)held[4]=false;
     tick(dt);
     if(shots.some(s=>s.bad))throw Error('bullet '+k);
     if(!Number.isFinite(boss.x+boss.y+P.x+P.y))throw Error(k);
     if(d.t<0&&(d.marks.some(m=>m.age<0)||warnings.some(w=>w.core)))anticipated=true;
     if(d.marks.some(m=>!m.preview&&Duels.live(m))||k==='eclipse'&&d.fired)hot=true;
     if(f%15===0)draw();
    }
    if(!anticipated||!hot)throw Error(k+' wind '+anticipated+' active '+hot);
    tested++
   }
  }
  return tested
 }
 `);
 assert.equal(ev('checkAll()'),53);
 console.log('All 53 attacks have distinct keys, windups and active hit geometry');
 const check=(name,s)=>{assert(ev('(()=>{'+s+'})()'),name);console.log('OK',name)};
 check('Eno — bell hollow beats the travelling front',`
   prepare(0,'toll',409,311,700,311);advance(1.6);if(R.hp===R.max)return false;
   prepare(0,'toll',651,311,700,311);advance(1.6);return R.hp===R.max&&boss.move.rewarded`);
 check('Mother — procession spares the actual doorway',`
   for(const x of [210,394,490,594,889]){
    prepare(1,'aisle',x);advance(1.68);
    if((R.hp===R.max)!==(x===490))return false
   }return true`);
 check('Admiral — cover on the lee of the mast',`
   prepare(2,'broadside',498,215);advance(1.95);if(R.hp<R.max||!boss.move.rewarded)return false;
   prepare(2,'broadside',212,215);advance(1.95);return R.hp<R.max`);
 check('Whale — the gap moves with the water',`
   prepare(3,'deluge');let gap=boss.move.gap;advance(2.53);if(R.hp===R.max)return false;
   prepare(3,'deluge');P.y=gap;advance(2.53);return R.hp===R.max`);
 check('Smith — bait the hammer, parry the late backswing',`
   prepare(4,'bellows',506,300,682,300);P.y=165;advance(1.51);
   press[9]=.14;advance(.25);return R.parries===1&&P.reply>0&&R.hp===R.max`);
 check('Kiln — trough flushes heat and tempers the blade',`
   prepare(5,'grate',368,312);advance(1.26);if(boss.heat<.25)return false;
   stick.y=1;advance(.32);return boss.heat===0&&boss.quenched>0&&R.hp===R.max`);
 check('Widow — stillness grants a punish, running vibrates silk',`
   prepare(6,'listen');advance(2.16);if(R.hp!==R.max||!boss.move.rewarded)return false;
   prepare(6,'listen');advance(1);stick.x=1;advance(.94);return R.hp<R.max`);
 check('Hart — baiting the trunk ends the charge',`
   prepare(7,'rut',431,307,711,307);stick.y=-1;advance(1.42);
   return boss.move.crashed&&boss.move.rewarded&&R.hp===R.max`);
 check('Astrologer — mark remembers the trail, does not chase',`
   prepare(8,'chart');advance(1.8);if(R.hp===R.max)return false;
   prepare(8,'chart');stick.y=-1;advance(1.8);return R.hp===R.max`);
 check('Scales — switch sides before the pan falls',`
   prepare(9,'tribute',469);advance(2);if(R.hp===R.max)return false;
   prepare(9,'tribute',469);stick.x=1;advance(2);return R.hp===R.max`);
 check('Eater — wait for lock, sidestep to force wall crash',`
   prepare(10,'stalk',184,289,618,289);advance(.48);stick.y=1;advance(1.24);
   return R.hp===R.max&&boss.move.crashed&&boss.move.rewarded`);
 check('Sun — stele cover fractures armor',`
   prepare(11,'noon',298,400);advance(2);if(!boss.shelter||R.hp!==R.max)return false;
   prepare(11,'noon',430,400);advance(2);return R.hp<R.max&&!boss.shelter`);
 check('Headsman — actual input memory, parry and no stale echo',`
   prepare(12,null,536,301);Duels.record('dash',1.2);Duels.record('swing',.01);
   cast(boss,'witness');if(boss.move.moves[0].a!==1.2||boss.move.moves[1].kind!=='swing')return false;
   prepare(12,'sentence',512,300,730,300);advance(.88);press[9]=.12;advance(.51);
   return R.parries===1&&!boss.move&&R.hp===R.max`);
 check('Pause freezes the release and phase transition cancels it',`
   prepare(2,'broadside');advance(.54);let d=boss.move,t=d.t;pause();
   for(let j=0;j<161;j++)tick(dt);
   if(d.t!==t)return false;
   battle();hit(boss,boss.max);advance(.46);return boss.phase&&boss.move!==d&&!d.fired`);
}
function readFight(){
 const d=boss.move;
 if(!d||d.resting||cleared)return;
 const id=boss.ref,k=d.key,t=d.t;
 function steer(q,reach=20){
  let a=dir(P,q),r=dist(P,q);
  stick.x=r>reach?cos(a):0;stick.y=r>reach?sin(a):0;
  if(r>138&&P.dashCD<=0&&P.dash<=0)press[5]=.13;
  else press[5]=0;
  if(r>95)press[6]=0;
 }
 if(trial)return;
 const near=dist(P,boss);
 // Use normal shield input when the displayed amber shape will touch.
 const gold=d.marks.find(h=>h.amber&&h.age>-.139&&h.age<0&&Duels.insideMark(h,P));
 if(gold&&P.dash<=0&&P.parryCD<=0){
  press[9]=.131;press[5]=press[6]=0;return
 }
 if(P.guardTime>0||P.reply>0){press[5]=0;return}
 if(k==='aisle'&&t<.35)steer({x:491,y:P.y});
 if(k==='hem'&&t<.84)steer(polar(d.p,d.axis,242));
 if(k==='broadside'&&t<.51){
  const z=d.safe.slice().sort((a,b)=>dist(P,a)-dist(P,b))[0];
  if(z)steer({x:clamp(P.x,z.x-z.w+31,z.x+z.w-31),y:z.y},33)
 }
 if(k==='deluge'&&t<1.49){
  let z=d.marks[0];if(z&&Math.abs(z.x-P.x)<336)steer({x:P.x,y:z.y},29)
 }
 if(k==='quench'&&t<.58)steer(limit(polar(d.o,d.a+Math.PI,87)),24);
 if(id===5&&boss.heat>.235&&!boss.quenched){
  let q=boss.props.slice().sort((a,b)=>dist(a,P)-dist(b,P))[0];steer(q,35)
 }
 if(k==='listen'&&t>-.26){
  stick.x=stick.y=press[5]=press[6]=0;
  return
 }
 if(k==='rut'&&t>-.47&&t<.43){
  const q=polar(P,d.a+(P.y>320?1:-1)*Math.PI/2,161);steer(q)
 }
 if(k==='chart'&&t>-.69&&t<.45)steer({x:P.x,y:d.p.y>312?129:486});
 if(k==='tribute'&&t<.7)steer({x:540-d.dir*112,y:P.y});
 if(k==='pinion'){
  let q=d.safe.slice().sort((a,b)=>dist(a,P)-dist(b,P))[0];
  if(q)steer(q)
 }
 if(k==='stalk'&&t>-.5&&t<.4){
  let q=[-1,1].map(s=>limit(polar(P,d.a+s*pi/2,172))).sort((a,b)=>dist(P,b)-dist(P,a))[0];
  steer(q);return
 }
 if((k==='noon'||k==='nightfall')&&t<d.span-.15){
  let q=d.safe.map(v=>({x:(v.x+v.q.x)*.5,y:(v.y+v.q.y)*.5})).sort((a,b)=>dist(a,P)-dist(b,P))[0];
  if(q)steer(q,30)
 }
 if(k==='reprisal'&&!d.angry&&t<0){
  held[4]=false;press[6]=0;press[5]=0;return
 }
 const hit=d.marks.find(m=>!m.preview&&!m.sustain&&!m.heat&&!m.amber&&m.age>-.087&&m.age<0&&Duels.insideMark(m,P));
 if(hit&&P.dashCD<=0&&near<330)press[5]=.1
}
async function fight(w,id,read){
 const a=app({seed:331+w*824+id});await a.start();
 const {ev}=a;
 ev('db.weapon='+w+';newRun();commitRun();home()');
 const before=JSON.stringify(a.store);
 await arrive(a,id);
 const out=ev(`(()=>{
  const play=${controls.toString()},react=${readFight.toString()};
  let hits=0,parries=0,attacks=0,prev=null,paid=0;
  for(let f=0;f<60*120&&mode==='battle'&&!cleared&&R.hp>0;f++){
   if(${read}){
    play(1);react()
   }else{
    let a=dir(P,boss);
    stick.x=cos(a);stick.y=sin(a);held[4]=true;
    if(P.dashCD<=0)press[5]=.13;
    if(P.art<=0)press[6]=.13;
    if(P.u>=100)press[7]=.13
   }
   const hp=R.hp+P.shield,lives=R.lives,max=R.max;
   clock+=1/60;tick(1/60);
   const loss=hp-(R.hp+P.shield)+(lives-R.lives)*Math.ceil(R.max*.5);
   if(loss>0&&max===R.max){hits++;paid+=loss}
   if(boss.move?.fired&&boss.move!==prev){attacks++;prev=boss.move}
   if(shots.some(s=>s.bad))throw Error('enemy projectile in room '+R.bid);
   if(!Number.isFinite(P.x+P.y+boss.x+boss.y+R.hp))throw Error('invalid actor');
  }
  return {win:!!cleared,time:Math.round(elapsed*10)/10,phase:boss.phase,fate:boss.outcome,hits,paid,attacks,parries:R.parries}
 })()`);
 ev('Cinema.leave()');assert.equal(JSON.stringify(a.store),before);
 return out
}
async function matrix(){
 const sum=xs=>xs.reduce((n,v)=>n+v,0);
 const rows=[];
 for(let i=0;i<13;i++){
  const runs=[[],[]];
  for(const w of [4,0,2,5,7,1,3,6])for(let r of [0,1])runs[r].push(await fight(w,i,!!r));
  const stats=runs.map(xs=>({
   won:xs.filter(t=>t.win).length,
   path1:xs.filter(t=>t.win&&t.fate===1).length,
   damage:sum(xs.map(t=>t.paid)),
   hits:sum(xs.map(t=>t.hits)),
   average:Math.round(sum(xs.map(t=>t.time))/xs.length*10)/10,
   parry:sum(xs.map(t=>t.parries))
  }));
  console.log(i,JSON.stringify(stats));
  assert(runs[1].every(x=>x.phase));
  if(!stats[1].won)throw Error('no win '+i);
  rows.push(stats)
 }
 console.log('Total chase vs. read',JSON.stringify([0,1].map(i=>({wins:sum(rows.map(r=>r[i].won)),hits:sum(rows.map(r=>r[i].hits)),damage:sum(rows.map(r=>r[i].damage))}))))
}
module.exports={fight,readFight};
if(require.main===module)probes().then(matrix).catch(e=>{console.error(e);process.exitCode=1});
