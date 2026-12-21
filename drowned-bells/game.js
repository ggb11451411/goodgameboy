// One clock drives the actors, sound cues and input windows. All battle arithmetic is deterministic.
(() => {
'use strict'
const $=q=>document.querySelector(q), app=$('#app'), ui=$('#battle'), panel=$('#modal')
const canvas=$('#world'), ctx=canvas.getContext('2d'), sea=new Image()
sea.src='sea.webp'
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b)), pi=Math.PI, round=Math.round
const storeKey='ggb.drowned-bells.v1'
let lang=0
const tr=(zh,en)=>lang?en:zh, T=p=>p[lang], hero=i=>T(Tale.heroes[i]), pad=x=>String(x).padStart(2,'0')
const roles=[['逐浪剑士','Tideblade'],['唤潮师','Tidecaller'],['鲸猎手','Whaler']]
const enemyList=[
 ['锈港戍卫','Rustguard',460,110,27,'沉锚斩','Anchorfall','锚斧先慢后快','Watch the axe accelerate'],
 ['雾礁蛟','Mistcoil',670,130,24,'回礁噬','Reef Bite','会连续追咬同一人','Bites one ally repeatedly'],
 ['沉船螯','Wreckclaw',810,140,33,'铁钳横扫','Iron Pincer','未挂潮印时减伤 30%','Takes 30% less without a seal'],
 ['引渡婆','Ferrymother',1280,160,28,'渡魂钟','Funeral Toll','紫色钟波只能闪避','Violet waves must be dodged'],
 ['白骨旗官','Bone Banneret',1140,154,38,'点名刺','Roll Call','首击瞄准生命最低者','Hunts the weakest ally first'],
 ['盲灯龙','Lantern Wyrm',1300,165,32,'吞灯','Lamp Eater','命中吸取 1 点潮能','Hits drain 1 Tide'],
 ['棘冠侯','Thorn Marquis',1530,180,41,'棘冠重碾','Thorn Press','未破势普攻反伤 7，最低留 1 生命','Basics reflect 7 to 1 HP until broken'],
 ['镜海司祭','Mirror Prelate',2100,195,37,'千镜潮','Mirror Surge','金色镜刃只能弹反','Golden blades must be parried'],
 ['断潮将军','Tidebreaker',1760,180,48,'断潮拔刀','Sundering Edge','每轮末刀伤害翻倍','The last strike hits twice as hard'],
 ['衔日螭','Sun Eater',2060,190,40,'蚀日','Dark Feast','命中回复等量生命','Heals for damage dealt'],
 ['千骸座','Ossuary Throne',2260,210,51,'万骨齐鸣','Bone Crush','未破势时技能减伤 30%，合击除外','Skills deal 30% less until broken'],
 ['溺钟天尊','The Drowned Bell',3200,220,46,'终潮钟鸣','Last Resonance','三短一长，辨清金刃与紫波','Three short, one long. Read each color']
]
// Move tuple: name, translation, Tide cost, power, fracture, effect, effect translation.
const moves=[
 [['横斩','Cut',-2,36,10,'蓄潮','Gain Tide'],['断流','Riptide',2,76,16,'消耗 1 印 +60','1 seal +60'],['斩月','Moonfall',3,98,12,'破势时 +85','Broken +85']],
 [['水箭','Jet',-2,30,8,'蓄潮','Gain Tide'],['点潮','Tidemark',1,44,12,'挂 2 层潮印','Add 2 seals'],['回澜','Reflow',3,0,0,'全队治疗','Heal party']],
 [['投矛','Thrust',-2,40,13,'蓄潮','Gain Tide'],['贯鲸','Harpoon',2,57,38,'消耗 1 印 +26 破势','1 seal +26 break'],['镇海','Bulwark',2,43,16,'全队减伤 55%','Guard all 55%']]
]
const relics=[
 ['珊瑚刃','Coral Edge','技能伤害 +18%','Skill damage +18%'],
 ['砾金','Gilt Sand','普攻伤害 +35%','Basic attacks +35%'],
 ['绞缆钩','Grapnel','破势效率 +22%','Break power +22%'],
 ['回音贝','Echo Shell','弹反伤害 +40，额外回 1 潮能','Parry deals +40 and restores 1 Tide'],
 ['平安扣','Jade Disc','全员生命上限 +28','All allies gain 28 max HP'],
 ['灯鱼骨','Glowbone','每轮开始全员回 7 生命','Heal 7 HP per ally each round'],
 ['逐浪履','Wavewalk','闪避后回 12 生命，额外 +6 共鸣','Dodge heals 12 and adds 6 Chorus'],
 ['沉星铁','Star Iron','合击伤害 +100，开战 +30 共鸣','Chorus +100 power, start with 30 Chorus'],
 ['千层鳞','Scale Mail','全队承伤降低 10%','Take 10% less damage'],
 ['玉钟槌','Jade Mallet','精准出手额外增伤 20%','Perfect hits deal another 20%'],
 ['潮汐瓶','Tide Flask','开战及每轮额外 +1 潮能','Start and each new round +1 Tide'],
 ['碎镜','Mirror Shard','破势期间增伤再加 35%','Extra 35% vs broken foes'],
 ['鲛绡','Sea Silk','治疗量 +18，复活次数 +1','Healing +18, one more revive'],
 ['鲸牙','Whale Fang','消耗潮印时额外伤害 +45','Spend a seal for +45 damage'],
 ['长明烛','Long Wick','精准出手额外 +5 共鸣','Perfect hits grant +5 Chorus']
]
const difficulties=[['听潮','Story'],['逐浪','Standard'],['逆流','Abyss']]
const explanations=[['敌人伤害降低 35%，判定更宽松。','35% less enemy damage and wider timing windows.'],['标准伤害与判定，首战有分步教学。','Standard timing and damage. Guided first battle.'],['敌人生命 +22%，伤害 +25%，判定更短。','Foes have +22% HP and +25% power. Tighter timing.']]
function read(key,fallback){
 try{return JSON.parse(localStorage.getItem(storeKey+key))??fallback}catch{return fallback}
}
let storageOK=true
function write(key,value){try{localStorage.setItem(storeKey+key,JSON.stringify(value))}catch{storageOK=false}}
let run=read('',null), muted=read('.mute',false), collection=read('.ends',[false,false])
if(!run||run.v!==1||!enemyList[run.stage]||!Array.isArray(run.items))run=null
let b,view='menu',sheet='',difficulty=run?.diff??1,clock=0,timer=0,mode='',active=0,focus=0,freeze=0
let timing=null,queue=[],step=0,kind=0,target=0,act={},floating=[],sparks=[],shake=0,flash=0,notice='',noticeEnd=0,paused=false
let effectsOn=!matchMedia('(prefers-reduced-motion: reduce)').matches
const info=()=>enemyList[run.stage], chapter=()=>Math.floor(run.stage/4), boss=()=>run.stage%4===3
const count=id=>run.items.reduce((s,i)=>s+(i===id),0),save=()=>write('',run)
const alive=()=>[0,1,2].filter(i=>b.hp[i]>0),ready=()=>alive().filter(i=>!(b.done&1<<i))
const enemyName=()=>info()[lang], free=()=>b.meter>=100
const fx=s=>Score.fx(s), music=s=>Score.scene(s,run?chapter():0,!!run&&boss())
const maxHP=i=>[122,107,149][i]+28*count(4)+chapter()*12
const addTide=n=>b.tide=clamp(b.tide+n,0,7), addMeter=n=>b.meter=clamp(b.meter+n,0,100)
const full=i=>b.hp[i]>=maxHP(i)
function fresh(){
 const mh=round(info()[2]*(run.diff===2?1.22:1))
 return {hp:[0,1,2].map(maxHP),foe:mh,total:mh,fracture:0,exposed:0,marks:0,guard:false,tide:Math.min(7,3+count(10)),meter:count(7)*30,
   round:1,done:0,phase:1,revives:1+count(12),parries:0,dodges:0,perfects:0,stuns:0}
}
function newRun(){
 run={v:1,stage:0,diff:difficulty,items:[],point:'intro',tutorial:0,last:null,stats:{parries:0,dodges:0,perfects:0,rounds:0,deaths:0}}
 save();resume()
}
function clean(){act={};timer=0;timing=null;floating=[];sparks=[];queue=[];step=0;freeze=0;shake=flash=noticeEnd=0;hideCue()}
function resume(){
 clean();view='play';paused=false;Score.pause(false);mode='intro';active=0
 b=run.point==='turn'&&run.last?JSON.parse(JSON.stringify(run.last)):fresh()
 app.className='play';$('#menu').hidden=true;ui.hidden=false;toolbar();music(b.phase===2?'rage':'battle');resize()
 closeModal()
 if(run.point==='win'){b=run.last;mode='victory';music('rest');rewards();return}
 if(run.point==='end'){b=run.last;mode='victory';ending(run.end);return}
 if(run.point==='turn'){command();return}
 intro()
}
function begin(){
 closeModal();fx('start');command()
 if(run.stage===0&&!(run.tutorial&1))learn(1)
}
function command(){
 if(b.foe<=0){finish(true);return}
 if(!alive().length){finish(false);return}
 const list=ready()
 if(!list.length){enemyTurn();return}
 active=list.includes(active)?active:list[0]
 mode='cmd';timer=0;act={};timing=null;hideCue()
 run.point='turn';run.last=JSON.parse(JSON.stringify(b));save();hud()
}
function selectHero(i){if(mode==='cmd'&&ready().includes(i)){fx('tap');active=i;hud()}}
function power(i,k){
 if(k===3)return 184+100*count(7)
 const m=moves[i][k]
 let n=m[3]
 if(!n)return 0
 if(b.marks&&k===1&&i!==1)n+=45*count(13)+(i===0?60:0)
 if(b.exposed&&i===0&&k===2)n+=85
 if(k===0)n*=1+.35*count(1)
 else n*=1+.18*count(0)
 if(run.stage===2&&!b.marks&&!b.exposed)n*=.7
 if(run.stage===10&&k&&!b.exposed)n*=.7
 return n
}
function strike(k){
 if(mode!=='cmd'||sheet||!ready().includes(active))return
 if(k===3&&!free()){say(tr('追击、闪避、弹反可积攒共鸣','Strike, dodge or parry to build Chorus'));return}
 if(k<3&&b.tide<moves[active][k][2]){say(tr('潮能不足，普攻可回 2 点','Use a basic attack to gain 2 Tide'));return}
 if(k===2&&active===1&&alive().every(full)&&(alive().length===3||!b.revives)){say(tr('当前没有可治疗的队员','No allies need healing'));return}
 kind=k
 if(k===3){
  b.meter=0;mode='ult';timer=0;timing=null;fx('ult');act={applied:false};hud();return
 }
 b.done|=1<<active;addTide(-moves[active][k][2])
 mode='swing';timer=0
 const speed=(run.stage===0&&b.round===1)?1.45:([1.06,.97,.87][run.diff])
 timing={at:speed,span:[.19,.132,.097][run.diff]+(run.stage===0?.045:0),key:null,good:false}
 act={applied:false,voiced:false}
 hud()
}
function timingAttempt(key){
 if(sheet||!timing||timing.key!==null||act.applied||timer<.07)return
 const attack=mode==='swing'
 if(attack&&key!=='hit'||!attack&&key==='hit')return
 const w=timing.span*(key==='dodge'?2.25:1)
 timing.key=key
 timing.wrong=!attack&&((timing.rule==='wave'&&key!=='dodge')||(timing.rule==='blade'&&key!=='parry'))
 timing.good=!timing.wrong&&Math.abs(timer-timing.at)<=w
 timing.early=timer<timing.at-w
 if(!timing.good)fx('tap')
 meterFrame()
}
function crack(n){
 if(b.exposed||b.foe<=0||n<=0)return
 b.fracture+=round(n*(1+.22*count(2)))
 if(b.fracture>=info()[3]){
  b.fracture=info()[3];b.exposed=mode==='incoming'?1:2;b.stuns++;fx('break')
  say(tr('破势 · 敌人停手，伤害提升','BROKEN · Attack stopped • Damage up'),1.25)
  burst(3,'#ffda7d',50)
 }
}
function hurtFoe(d,br,perfect=false){
 if(d<=0)return
 const n=Math.max(1,round(d*(b.exposed?1.5+.35*count(11):1)))
 b.foe=Math.max(0,b.foe-n);crack(br)
 float(3,(perfect?'✦ ':'')+n,perfect?'#ffe394':'#fffae5',perfect?1.25:1)
 burst(3,perfect?'#ffdf87':'#ffe5bb',perfect?36:18)
 shake=perfect?7:3;flash=perfect?.19:.08;freeze=perfect?.065:.033
}
function restore(i,n){
 if(!b.hp[i]||full(i))return
 let h=Math.min(maxHP(i)-b.hp[i],round(n));b.hp[i]+=h;float(i,'+'+h,'#8affd5');burst(i,'#7affd3',14)
}
function impact(){
 act.applied=true
 let perfect=timing?.good, mult=perfect?1.32+.2*count(9):1
 if(kind===3){
  hurtFoe(power(active,3),32,true);shake=10;flash=.31;freeze=.11
  fx('crit');hud();return
 }
 if(perfect)b.perfects++
 addMeter(5+(perfect?8+5*count(14):0))
 const move=moves[active][kind]
 if(kind===2&&active===1){
  fx('heal')
  alive().forEach(i=>restore(i,(35+18*count(12))*mult))
  let i=b.hp.indexOf(0)
  if(i>=0&&b.revives>0){b.revives--;b.hp[i]=round(maxHP(i)*.5);b.done|=1<<i;float(i,tr('复苏','Revive'),'#adffeb')}
 }else{
  let marked=kind===1&&active!==1&&b.marks>0
  let br=move[4]+(active===2&&marked?26:0)
  let thorn=run.stage===6&&!kind&&!b.exposed
  hurtFoe(power(active,kind)*mult,br*(perfect?1.2:1),perfect)
  if(marked)b.marks--
  if(active===1&&kind===1)b.marks=Math.min(4,b.marks+2)
  if(active===2&&kind===2)b.guard=true
  if(thorn){b.hp[active]=Math.max(1,b.hp[active]-7);float(active,'−7','#ff9076')}
  fx(perfect?'crit':'hit')
 }
 hud()
}
function afterMove(){
 timing=null;act={}
 if(!b.foe){finish(true);return}
 if(boss()&&b.phase===1&&b.foe<=b.total*.5){rage('cmd');return}
 command()
}
function rage(next){
 b.phase=2;b.exposed=0;b.fracture=0;hideCue();mode='phase';timer=0;act={next};timing=null;fx('phase');music('rage');flash=.26
 burst(3,'#ff5f32',42);hud()
}
function plan(){
 const s=run.stage,r=b.round,p=b.phase===2
 // Per-hit timing in seconds. Long holds bait early dodges.
 const patterns=[
  [[1.64],[1.16,.99],[1.32]],
  [[1.15,.9],[1.2,.82,1.48]],
  [[1.4,1.12],[1.05,1.59]],
  p?[[1.09,.82,1.38],[1.5,.9,1.2]]:[[1.24,1.5],[1,1.13,1.52]],
  [[1.32,.88],[1.18,.94,1.54]],
  [[1.03,.94,1.43],[1.43,.92,1.12]],
  [[1.2,1.7],[1.36,.81,1.51]],
  p?[[.98,1.36,.92,1.17],[1.62,.88,1.1,.94]]:[[1.34,.96,1.35],[1.03,1.44,1.08]],
  [[1.11,.92,1.63],[1.44,.78,1.23]],
  [[1.13,.95,.87,1.36],[1.55,.82,1.17]],
  [[1.54,.88,1.26],[1.14,.94,1.09,1.5]],
  p?[[.91,.84,.78,1.64],[.89,.85,.91,1.51]]:[[1.13,1.02,.98,1.79]]
 ][s]
 const times=patterns[(r-1)%patterns.length]
 const living=alive()
 let first=s===4?living.reduce((a,i)=>b.hp[i]<b.hp[a]?i:a,living[0]):living[(r-1+s)%living.length]
 return times.map((t,j)=>{
  let rule='any'
  if(s===3&&j===times.length-1||s===5&&j===1||s===9&&j%2===0||s===10&&j===1)rule='wave'
  if(s===7&&j===(p?2:1)||s===8&&j===0||s===10&&j===2)rule='blade'
  if(s===11)rule=(p?[['blade','wave','blade','wave'],['wave','blade','wave','blade']][r%2]:['any','wave','any','blade'])[j]
  let victim=s===1?first:living[(living.indexOf(first)+j)%living.length]
  return {at:t*[1.14,1,.95][run.diff],rule,victim,power:round(info()[4]*(p?1.17:1)*(s===8&&j===times.length-1?2:s===11&&j===3?1.65:1)*[.65,1,1.25][run.diff])}
 })
}
function enemyTurn(){
 if(b.exposed===2){b.exposed=1;mode='stun';act={};timer=0;hud();return}
 if(b.exposed){b.exposed=0;b.fracture=0}
 queue=plan();step=0;incoming()
 if(run.stage===0&&!(run.tutorial&2))learn(2)
}
function incoming(){
 mode='incoming';timer=0;act={applied:false,voiced:false}
 let item=queue[step];target=b.hp[item.victim]?item.victim:alive()[0]
 timing={...item,key:null,good:false,span:[.178,.114,.084][run.diff]+(run.stage===0?.045:0)}
 if(timing.rule!=='any')timing.at+=.12
 hud()
}
function defend(){
 act.applied=true
 if(timing.good){
  if(timing.key==='parry'){
   b.parries++;fx('parry');addMeter(17);addTide(1+count(3))
   hurtFoe(38+chapter()*12+count(3)*40,19,true)
   float(target,tr('弹反','Parry'),'#ffe584');burst(target,'#ffcf50',42);flash=.27
  }else{
   b.dodges++;fx('dodge');addMeter(6+count(6)*6)
   float(target,tr('闪避','Dodge'),'#9eecff')
   if(count(6))restore(target,12*count(6))
  }
 }else{
  const n=Math.min(b.hp[target],Math.max(1,round(timing.power*(1-.1*count(8))*(b.guard?.45:1))))
  b.hp[target]-=n;fx('hurt');burst(target,'#ff542c',24);shake=6;flash=.12;freeze=.05
  if(run.stage===5)addTide(-1)
  if(run.stage===9){b.foe=Math.min(b.total,b.foe+n);float(3,'+'+n,'#80ffb4')}
  float(target,'−'+n,'#ff967e',1.1)
 }
 hud()
}
function afterDefense(){
 timing=null
 if(!b.foe||!alive().length){finish(!b.foe);return}
 if(boss()&&b.phase===1&&b.foe<=b.total*.5){rage('new');return}
 if(!b.exposed&&++step<queue.length){incoming();return}
 nextRound()
}
function nextRound(){
 b.round++;b.done=0;b.guard=false;active=0;addTide(1+count(10))
 if(count(5))alive().forEach(i=>restore(i,7*count(5)))
 command()
}
function finish(win){
 mode=win?'victory':'loss';act={};timer=0;timing=null;fx(win?'win':'death');music(win?'victory':'defeat');hud()
 if(win){
  for(const k of ['parries','dodges','perfects'])run.stats[k]+=b[k]
  run.stats.rounds+=b.round
  const pool=relics.map((_,i)=>i).filter(i=>count(i)<3)
  run.picks=Array.from({length:3},()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0])
  run.last=b;run.point='win'
 }else{run.point='intro';run.last=null;run.stats.deaths++}
 save()
}
function tick(dt){
 if(paused||sheet)return
 clock+=dt
 if(noticeEnd&&clock>noticeEnd)hideCue()
 if(freeze>0){freeze-=dt;return}
 timer+=dt;shake=Math.max(0,shake-dt*30);flash=Math.max(0,flash-dt*1.45)
 if(view!=='play')return
 if(mode==='swing'||mode==='incoming'){
  let rel=timer-timing.at, atk=mode==='swing'
  if(!act.voiced&&rel>=-(atk?.25:.48)){fx(atk?['slash','spell','spear'][active]:'wind');act.voiced=true}
  if(!act.applied&&rel>=(timing.key!==null&&rel>=0?0:timing.span*(atk||timing.rule==='blade'?1:2.25))){
   if(atk)impact();else defend()
   act.hitAt=timer
  }
  meterFrame()
  if(act.applied&&timer>act.hitAt+(atk?.49:.51)){if(atk)afterMove();else afterDefense()}
 }else if(mode==='ult'){
  if(timer>=.78&&!act.applied)impact()
  if(timer>1.56)afterMove()
 }else if(mode==='phase'&&timer>1.62){act.next==='new'?nextRound():command()}
 else if(mode==='stun'&&timer>1.06)nextRound()
 else if(mode==='victory'&&timer>1.18)rewards()
 else if(mode==='loss'&&timer>1.08)defeat()
}
// Canvas stage. The horizon and waterline are anchored to the command deck.
let W=0,H=0,dx=1,topY=0,bottomY=0,area=0,portrait=false,spots=[]
const c=ctx
function resize(){
 W=app.clientWidth;H=app.clientHeight
 dx=Math.min(devicePixelRatio||1,2,2100/W,1840/H)
 canvas.width=round(W*dx);canvas.height=round(H*dx)
 c.setTransform(dx,0,0,dx,0,0)
 layout()
}
function layout(){
 portrait=W/H<.94
 topY=$('#enemy').getBoundingClientRect().bottom||H*.14
 bottomY=($('#deck').offsetTop||H*.75)-Math.min(.05*H,34)
 area=Math.max(100,bottomY-topY)
 let h=portrait?Math.min(area*.49,W*.476):Math.min(area*.85,W*.315),u=Math.min(h*.67,W*(portrait?.34:.19))
 const spot=(x,y,size)=>({x:x*W,y:topY+y*area,s:size})
 if(portrait)spots=[spot(.606,.982,u/300),spot(.14,.877,u*.96/300),spot(.37,.945,u/300),spot(.684,.545,h/400)]
 else spots=[spot(.368,.95,u/300),spot(.118,.887,u*.955/300),spot(.241,.827,u/300),spot(.778,.886,h/400)]
}
function say(txt,time=1.5){noticeEnd=clock+time;notice=txt;$('#cue').textContent=notice;$('#cue').hidden=false}
function hideCue(){noticeEnd=0;$('#cue').hidden=true}
const ease=x=>(x=clamp(x),x*x*(3-2*x))
function float(i,txt,color,size=1){
 floating.push({i,txt,color,size,born:clock,offset:floating.filter(f=>f.i===i&&clock-f.born<.4).length})
}
function burst(i,color,num){
 for(let j=0;j<(effectsOn?num:num/3);j++){
  const dir=Math.random()*pi*2,speed=50+Math.random()*420
  sparks.push({i,color,vx:Math.cos(dir)*speed,vy:Math.sin(dir)*speed-100,born:clock,life:.24+Math.random()*.48})
 }
}
function oval(x,y,w,h,col,stroke=0){
 c.beginPath();c.ellipse(x,y,w,h,0,0,pi*2)
 if(stroke){c.lineWidth=stroke;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function glow(x,y,r,color,alpha){
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=clamp(alpha)
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent')
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
}
function horizon(){
 const ch=chapter(),hue=['#ffc58b','#52d5d1','#ff7249'][ch]
 const horizon=topY+area*(portrait?.38:.737)
 const artH=horizon/.79,artW=Math.max(W,artH*2.38)
 c.fillStyle=['#16202b','#06212a','#1d121d'][ch];c.fillRect(-20,-20,W+40,H+40)
 if(sea.naturalWidth)c.drawImage(sea,0,[2,419,836][ch],1254,412,(W-artW)/2-8,-6,artW+16,artH+7)
 if(sea.naturalWidth&&artH<bottomY+15){
  // Extend the water into the foreground at tall aspect ratios.
  const src=[2,419,836][ch]
  for(let yy=artH;yy<bottomY+20;yy+=4){
   const n=(yy-artH)/(bottomY+22-artH),sy=410-Math.abs(((yy-artH)*.48)%68-34)
   const stretch=1+n*.45,shift=Math.sin(clock*1.9+yy*.77)*4
   c.drawImage(sea,0,src+sy,1254,2,(W-artW*stretch)/2+shift,yy,artW*stretch,5)
  }
 }
 let g=c.createLinearGradient(0,horizon,0,bottomY+25)
 g.addColorStop(0,'#06101a00');g.addColorStop(.6,'#06121ad9');g.addColorStop(1,'#071016')
 c.fillStyle=g;c.fillRect(-10,horizon,W+20,H)
 c.save()
 for(let i=0;i<165;i++){
  const z=(i*.613)%1,y=horizon+(bottomY+16-horizon)*z,x=W*((Math.sin(i*184.38)*.48+.5)%1)+Math.sin(i+clock*1.3)*4
  c.globalAlpha=(.08+.08*Math.cos(clock*2+i))*(Math.abs(x/W-.5)<.13?2.2:1)
  oval(x,y,(3+z*19)*(W/860),.44+z*.65,hue)
 }
 c.restore()
 let g2=c.createLinearGradient(0,0,0,topY+area*.4)
 g2.addColorStop(0,'#03080ef2');g2.addColorStop(.48,'#07152063');g2.addColorStop(1,'#07152000')
 c.fillStyle=g2;c.fillRect(-10,-10,W+20,topY+area*.5)
 if(b.phase===2){c.fillStyle='#ae240c26';c.fillRect(0,0,W,H)}
}
function mote(title=false){
 let n=effectsOn?(title?62:42):8
 c.save();c.globalCompositeOperation='lighter'
 for(let i=0;i<n;i++){
  const x=((i*.36723+clock*(.012+i%5*.003))%1)*W+Math.cos(i+clock)*6
  const y=(1-((i*.19742+clock*.041)%1))*(title?H:bottomY+30)
  c.globalAlpha=(.52+Math.cos(i+clock*2)*.35)
  c.fillStyle=title||chapter()!==1?(i%3?'#ff9536':'#ffdc81'):'#a2ffd8'
  c.beginPath();c.ellipse(x,y,1+(i%4)*.72,.48+i%3*.35,Math.sin(clock+i)*.68-.57,0,pi*2);c.fill()
 }
 c.restore()
}
function movement(i){
 let {x,y,s}=spots[i],pose='idle',p=0
 const atk=mode==='swing',def=mode==='incoming',ult=mode==='ult'
 const rel=timing?timer-timing.at:timer-.78,ago=act.applied?timer-act.hitAt:0
 if(i===3){
  if(mode==='victory'){pose='dead';p=clamp(timer/.94)}
  else if((atk||ult)&&act.applied&&!(active===1&&kind===2)||def&&act.applied&&timing.key==='parry'&&timing.good){
   pose='hit';p=clamp((ult?timer-.78:ago)/.42);x+=Math.sin(p*pi)*25*s
  }else if(b.exposed){pose='break';p=1}
  else if(def){
   if(rel<-.21){pose='windup';p=clamp(timer/(timing.at-.21))}
   else{
    pose='attack';p=act.applied?.4+.6*ease(ago/.5):.4*clamp((rel+.21)/.21)
    let dest=spots[target],lunge=ease((rel+.227)/.224)*(1-ease(ago/.464))
    x-=(x-dest.x-Math.min(314*s,W*.38,W-dest.x-178*s))*lunge
    y+=(dest.y-y)*lunge
   }
  }else if(mode==='phase'){pose='windup';p=Math.sin(pi*clamp(timer/1.62))}
 }else{
  if(!b.hp[i]){pose='down';p=i===target&&def?clamp(ago/.45):1}
  else if(mode==='victory'){pose='win';p=clamp(timer/.85)}
  else if(atk&&active===i||ult){
   pose=kind===0?'attack':'skill'
   const back=ult?ease((timer-.78)/.66):ease(ago/.48)
   p=act.applied?.62+.38*back:.62*ease(1+rel/.54)
   const rush=ease(1+rel/.45)*(1-back)
   if(i!==1){
    x+=(spots[3].x-x-(i===2?284:225)*s)*rush
    y+=(spots[3].y-y+(ult&&i===2?-50*s:0))*rush-33*s*Math.sin(rush*pi)
   }else x+=24*s*rush
  }else if(def&&target===i){
   if(timing.good&&timing.key==='parry'){pose='guard';p=act.applied?1:clamp(1+rel*6)}
   else if(timing.good){
    pose='dodge';p=act.applied?.33+.67*clamp(ago/.48):.33*clamp(1+rel*7)
    x-=Math.min(x*.53,s*106)*Math.sin(p*pi);y-=Math.sin(p*pi)*20*s
   }else if(act.applied){pose='hit';p=clamp(ago/.47);x-=Math.sin(pi*p)*36*s}
  }
 }
 return {i,x,y,s,pose,p}
}
function fighter(a){
 let {i,x,y,s,pose,p}=a
 c.save();c.translate(x,y);c.scale(s,s)
 let focus=i<3&&((mode==='cmd'&&active===i)||mode==='incoming'&&target===i)
 const color=mode==='incoming'?'#ff6c4a':'#ffdf89'
 const spread=i===3?205:106
 if(pose!=='dead'){
  oval(0,0,spread,18,'#03060dc4')
  oval(0,4,spread+15+Math.sin(clock*4)*8,19,focus?color:'#cfe6e571',focus?3:1.5)
  oval(0,5,spread*1.26+Math.sin(clock*4)*8,26,focus?color+'96':'#bdf4ff4d',1)
 }
 if(focus){
  glow(0,-20,143,color,.24)
  c.beginPath();let above=-354+6*Math.cos(clock*4)
  c.moveTo(-16,above);c.lineTo(0,above+22);c.lineTo(16,above);c.lineTo(0,above+5);c.closePath()
  c.fillStyle=color;c.strokeStyle='#281107';c.lineWidth=3;c.stroke();c.fill()
 }
 if(i<3&&b.guard&&b.hp[i]){oval(0,-140,147,180,'#7cdafc2d');oval(0,-140,147,180,'#bdfcffbd',3)}
 if(i===3)drawTitan(c,run.stage,clock,pose,p,b.phase)
 else drawHero(c,i,clock,pose,p)
 c.restore()
}
function impacts(){
 const ch=chapter()
 if(mode==='swing'&&active===1&&kind!==2&&!act.applied){
  const z=clamp(1+(timer-timing.at)/.38),a=spots[1],e=spots[3]
  if(z>0)for(let j=0;j<9;j++){
   let p=clamp(z-j*.028),x=a.x+110*a.s,y=a.y-220*a.s
   x+=(e.x-x)*p;y+=(e.y-180*e.s-y)*p-65*Math.sin(p*pi)*a.s
   glow(x,y,(42-3*j)*a.s,'#24ffed',.68);oval(x,y,(10-j)*a.s,(10-j)*a.s,'#dff')
  }
 }
 if(mode==='ult'&&timer>.32&&timer<1.4){
  const a=spots[3]
  c.save();c.translate(a.x,a.y-172*a.s);c.scale(a.s,a.s);c.globalCompositeOperation='lighter'
  c.globalAlpha=Math.sin((timer-.32)*pi/1.08)
  for(let i=0;i<3;i++){
   c.rotate(pi*.66);const k=(timer-.78)*1300
   c.fillStyle=['#ffd772','#52fada','#ff4f28'][i]
   c.beginPath();c.moveTo(k-660,-4);c.lineTo(k,28);c.lineTo(k+590,-6);c.fill()
   oval(0,0,190+30*i,190+30*i,c.fillStyle,2)
  }
  c.restore()
 }
 c.save();c.globalCompositeOperation='lighter'
 sparks=sparks.filter(f=>clock-f.born<f.life)
 for(let f of sparks){
  const a=spots[f.i],t=clock-f.born,k=1-t/f.life
  const x=a.x+f.vx*t*a.s,y=a.y+(-170+f.vy*t+290*t*t)*a.s
  c.globalAlpha=k;c.lineWidth=Math.max(.8,k*4*a.s);c.strokeStyle=f.color;c.beginPath();c.moveTo(x,y);c.lineTo(x+k*f.vx*.11*a.s,y+k*f.vy*.11*a.s);c.stroke()
 }
 c.restore()
 floating=floating.filter(f=>clock-f.born<.91)
 for(let f of floating){
  const a=spots[f.i],t=clock-f.born,z=(portrait?24:clamp(area*.11,20,52))*f.size
  const y=Math.max(topY+16,a.y-(f.i===3?302:229)*a.s)-Math.sqrt(t)*z*1.13+z*(f.offset+.25)
  c.save();c.globalAlpha=clamp((.9-t)*3.3);c.translate(a.x,y);let scale=1+.24*Math.sin(pi*clamp(t/.14));c.scale(scale,scale)
  c.textAlign='center';c.font='bold '+z+'px Georgia, serif'
  c.lineWidth=4;c.strokeStyle='#1b0f0c';c.shadowColor='#000';c.shadowBlur=5;c.strokeText(f.txt,0,0);c.fillStyle=f.color;c.fillText(f.txt,0,0);c.restore()
 }
}
function paint(){
 c.clearRect(0,0,W,H)
 if(view==='menu'){mote(true);return}
 c.save()
 const shakeN=effectsOn?shake:0
 c.translate(Math.cos(clock*105)*shakeN*.6,Math.sin(clock*84)*shakeN*.5)
 horizon()
 let actors=[1,2,0,3].map(movement)
 actors.sort((a,v)=>a.y-v.y)
 if(mode==='swing')actors.push(...actors.splice(actors.findIndex(a=>a.i===active),1))
 if(mode==='incoming')actors.push(...actors.splice(actors.findIndex(a=>a.i===3),1))
 actors.forEach(fighter)
 impacts();mote()
 if(flash>0&&effectsOn){c.globalAlpha=flash;c.fillStyle=mode==='incoming'&&!timing?.good?'#ee4521':'#ffe5a6';c.fillRect(0,0,W,H)}
 c.restore()
}
let last=0
function loop(t){
 const dt=clamp((t-last)/1000,0,.055)
 last=t
 if(!document.hidden&&!paused){tick(dt);paint()}
 requestAnimationFrame(loop)
}
// Localized, touch-first UI. Inputs that matter for timing are read on pointerdown.
const lines={
 sound:'M3 9v6h4l5 4V5L7 9H3 M15 8q4 4 0 8 M18 5q7 7 0 14',
 quiet:'M3 9v6h4l5 4V5L7 9H3 M16 9l6 6m0-6-6 6',
 back:'M20 12H4m7-7-7 7 7 7',pause:'M8 5v14M16 5v14',
 right:'M4 12h16m-7-6 7 6-7 6',
 star:'M12 1l2.5 8L22 12l-7.5 3-2.5 8-2.5-8L2 12l7.5-3Z',
 blade:'M3 21l5-5m-4-4 8 8M7 14 19 2l3-1-1 4L10 17M9 15 21 2',
 claw:'M3 14 14 3m-9 1 14 16m-10-2 11-11m-9 14 10-10M5 12l7 7',
 bolt:'M14 1 5 13h6l-1 10 9-14h-6Z',
 jet:'M2 16Q7 5 15 9t7-3M3 20q7-9 13-6 5 2 6-2M3 10q4-6 9-6',
 moon:'M19 5a10 10 0 1 0 2 11A10 10 0 0 1 8 4q5-3 11 1M16 5v8m-4-4h8',
 heal:'M12 2 3 13l9 9 9-9Z M12 8v9m-4-5h8',
 spear:'M2 22 17 7M11 11l3-7 8-2-2 8-7 3M16 8l6-6',
 hook:'M4 20 18 6m-6-2 9-1-1 9m-12 2-4-3q0 8 9 9l-3-4',
 guard:'M12 2 3 6v5q1 7 9 11 8-4 9-11V6ZM12 3v17m-5-9 5-3 5 3',
 bells:'M6 16c3-4-1-11 6-12 7 1 3 8 6 12l2 2H4ZM10 21h4M12 2v2M7 14h10M2 11q0-5 3-7m14 0q3 2 3 7',
 dodge:'M2 15 13 4l-2 5h10L10 20l2-5ZM4 7h3m10 10h4',
 parry:'M3 4l14 14M3 4l4 1 12 12m-6 4 8-8M4 20l16-16-2 7M3 12l9 9',
 book:'M2 5q6-3 10 1 4-4 10-1v15q-5-3-10 0-5-3-10 0ZM12 6v14',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
}
function icon(k){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+lines[k]+'"/></svg>'}
function btn(a,label,cls='',attr=''){return '<button type="button" data-a="'+a+'" class="'+cls+'" '+attr+'>'+label+'</button>'}
function small(a,im,alt){return btn(a,icon(im),'small','aria-label="'+alt+'" title="'+alt+'"')}
function title(text){return '<h2>'+text+'</h2>'}
function cap(text){return '<div class="caption">'+text+'</div>'}
function bar(r,cl=''){return '<div class="bar '+cl+'"><i style="width:'+clamp(100*r,0,100)+'%"></i></div>'}
function portraitImg(i){return '<i class="face" style="background-position:'+i*50+'% center"></i>'}
function toolbar(){
 $('#tools').innerHTML='<a href="/" class="exit">'+icon('back')+tr('游戏大厅','Arcade')+'</a><div>'+
 (view==='menu'?btn('lang',tr('EN','中'),'small lang'):'')+
 (document.fullscreenEnabled?small('full','full',tr('全屏','Fullscreen')):'')+
 small('sound',muted?'quiet':'sound',muted?tr('开启声音','Unmute'):tr('静音','Mute'))+
 (view==='play'?small('pause','pause',tr('暂停','Pause')):'')+'</div>'
}
function menu(){
 clean();view='menu';mode='';paused=false;Score.pause(false);music('title')
 app.className='title';ui.hidden=true;$('#menu').hidden=false;closeModal();toolbar()
 $('#menu').innerHTML='<div class="wordmark"><div class="logotype"><strong>溺钟</strong><span>潮<br>生</span></div><div class="latin">DROWNED BELLS</div></div>'+
 '<div class="startbox">'+(run?btn('continue','<span>'+ (run.point==='end'?tr('重温结局','View ending'):tr('继续旅程','Continue'))+'</span><small>'+pad(run.stage+1)+' / 12</small>'+icon('right'),'primary'):'')+
 btn('new',tr('开始旅程','Begin journey')+(run?'':icon('right')),run?'plain':'primary')+
 btn('guide',icon('book')+tr('战斗指南','Battle guide'),'plain')+
 (collection.some(Boolean)?btn('archive',tr('潮声录','Endings')+' · '+collection.filter(Boolean).length+' / 2','plain'):'')+'</div>'
 resize()
}
function show(name,content,cls=''){
 sheet=name;panel.hidden=false;ui.inert=true;$('#tools').inert=true;$('#menu').inert=true;panel.className=cls
 panel.innerHTML='<section class="card">'+content+'</section>'
 panel.scrollTop=0
}
function closeModal(){ui.inert=false;$('#tools').inert=false;$('#menu').inert=false;sheet='';panel.hidden=true;panel.innerHTML='';paused=false;Score.pause(false)}
function choose(){
 show('choose',cap(tr('三章 · 十二战','THREE CHAPTERS  /  TWELVE BATTLES'))+title(tr('选择难度','Choose difficulty'))+
 '<div class="options">'+difficulties.map((d,i)=>btn('diff'+i,T(d),i===difficulty?'selected':'')).join('')+'</div><p>'+T(explanations[difficulty])+'</p>'+
 (run?'<p class="warning">'+tr('启程将覆盖当前旅程，已解锁的结局会保留。','Starting replaces your run. Unlocked endings stay.')+'</p>':'')+
 '<div class="actions">'+btn('close',tr('返回','Back'))+btn('start',tr('启程','Set out')+icon('right'),'primary')+'</div>')
}
function intro(){
 hud()
 show('intro',cap('0'+(chapter()+1)+' &nbsp; / &nbsp; '+T(Tale.places[chapter()])+' &nbsp; · &nbsp; '+pad(run.stage+1)+' / 12')+
 '<div class="front"><div>'+title(enemyName())+'<p>'+T(Tale.before[run.stage])+'</p><aside>'+icon('guard')+info()[7+lang]+'</aside></div>'+
 btn('begin',tr('迎战','Engage')+icon('right'),'primary')+'</div>','intro')
}
function learn(n){
 const atk=n===1
 show('learn'+n,cap(tr('首战指引','FIRST BATTLE')+' &nbsp; 0'+n+' / 02')+
 title(atk?tr('这一轮，谁先出手？','Who goes first?'):tr('该你接招了','Defend each strike'))+
 '<p>'+(atk?tr('每人每轮行动一次，点头像换人。可以先让明珠用「点潮」挂印，再让陆沉用「断流」引爆。','Each ally acts once. Tap a portrait to switch. Try Mingzhu’s Tidemark, then spend a seal with Lu Chen’s Riptide.'):tr('每一击只能按一次。白针进蓝区可闪避，进金区可弹反。弹反会反击并削弱架势。','One input per hit. Dodge in blue or parry in gold. A parry counters and breaks the enemy’s stance.'))+'</p>'+
 '<div class="demo '+(atk?'single':'')+'"><i></i></div><p>'+
 (atk?tr('选招后，白针进入金区时点「追击」或按空格。错过仍能造成普通伤害。','Pick a move. Tap Strike or press Space as the white needle enters gold. A miss still deals normal damage.'):tr('紫波只能闪避，金刃只能弹反。看清提示再按。','Violet waves require a dodge. Golden blades require a parry. Watch each cue.'))+
 '</p>'+btn('teach'+n,atk?tr('开始行动','Take action'):tr('准备接招','Ready'),'primary'))
}
function guide(){
 let items=[
 [tr('指挥','Orders'),tr('点头像换人，每人每轮一次。普攻回 2 潮能，全队共用。技能数字是消耗。','Tap a portrait to pick an ally. Each acts once per round. Basics restore 2 shared Tide. Skills spend it.')],
 [tr('追击','Strike'),tr('白针进金区时点追击，伤害或治疗 +32%。共鸣满 100 即可合击，不占行动。','Tap Strike in gold for +32% damage or healing. At 100 Chorus, unleash a free team attack.')],
 [tr('连招','Combo'),tr('明珠点潮挂印。陆沉断流耗印增伤，石鲸贯鲸耗印破势。架势条蓄满打断敌人，破势期间增伤 50%。','Tidemark adds seals. Riptide spends one for damage, Harpoon for break. Fill the break bar to interrupt a volley and gain +50% damage.')],
 [tr('防御','Defense'),tr('每击只能按一次。白针进蓝区闪避，进金区弹反。紫波只闪，金刃只弹。镇海全队减伤，回澜可复活队友。','One attempt per hit. Dodge in blue or parry in gold. Waves demand dodges, blades demand parries. Bulwark guards everyone. Reflow can revive.')],
 [tr('按键','Keys'),tr('Q W E 换人，1 2 3 出招，4 合击。空格追击或闪避，F 弹反，Esc 暂停。','Q W E select allies. 1 2 3 use moves. 4 team attack. Space strikes or dodges. F parries. Esc pauses.')]
 ]
 show('guide',title(tr('战斗指南','Battle guide'))+'<dl>'+items.map(a=>'<dt>'+a[0]+'</dt><dd>'+a[1]+'</dd>').join('')+'</dl>'+btn('back',tr('返回','Back'),'primary'),'guide')
}
function pause(){
 if(view!=='play'||sheet&&sheet!=='guide'&&sheet!=='relics'&&sheet!=='again')return
 paused=true;Score.pause(true)
 show('pause',cap(T(Tale.places[chapter()])+' · '+pad(run.stage+1)+' / 12 · '+T(difficulties[run.diff]))+title(tr('暂停','Paused'))+
 '<p>'+(storageOK?tr('每次选招前自动保存到当前浏览器。','Autosaves on this browser before each action.'):tr('此浏览器仅能临时保留进度。','Progress is temporary on this browser.'))+'</p>'+
 '<div class="pauseGrid">'+btn('guide',tr('战斗指南','Guide'))+btn('relics',tr('随身遗物','Relics')+' · '+run.items.length)+btn('again',tr('重试本战','Restart fight'))+btn('menu',tr('回到标题','Title screen'))+'</div>'+btn('close',tr('继续战斗','Resume'),'primary'))
}
function relicList(){
 const ids=[...new Set(run.items)]
 show('relics',title(tr('随身遗物','Relics'))+(ids.length?'<dl>'+ids.map(i=>'<dt>'+relics[i][lang]+' ×'+count(i)+'</dt><dd>'+relics[i][lang+2]+'</dd>').join('')+'</dl>':'<p>'+tr('击败敌人后可从三件遗物中选择一件。','After victory, choose one of three relics.')+'</p>')+btn('back',tr('返回','Back'),'primary'),'guide')
}
function summary(s){
 return '<div class="summary">'+[[s.round??s.rounds,tr('回合','Rounds')],[s.perfects,tr('精准','Perfect')],[s.parries,tr('弹反','Parry')],[s.dodges,tr('闪避','Dodge')]].map(a=>'<span><strong>'+a[0]+'</strong>'+a[1]+'</span>').join('')+'</div>'
}
function rewards(){
 if(run.stage===11){
  show('choice',cap(tr('终章','FINAL TOLL'))+title(tr('最后一声钟','One last toll'))+'<p>'+T(Tale.after[11])+'</p><p>'+T(Tale.choice)+'</p><div class="actions">'+Tale.endings.map((e,i)=>btn('end'+i,T(e.label),i?'':'primary')).join('')+'</div>')
  return
 }
 show('win',cap(tr('第 ','VICTORY  /  ')+pad(run.stage+1)+tr(' 战 · 胜利',' OF 12'))+
 '<p>'+T(Tale.after[run.stage])+'</p>'+summary(b)+title(tr('带走一件遗物','Claim a relic'))+
 '<div class="loot">'+run.picks.map((id,i)=>btn('pick'+i,icon(['blade','guard','bells','parry','heal','moon','dodge','bells','guard','star','jet','claw','heal','hook','bolt'][id])+'<b>'+relics[id][lang]+(count(id)?' ×'+(count(id)+1):'')+'</b><span>'+relics[id][lang+2]+'</span>')).join('')+'</div>'+
 '<small>'+tr('遗物可叠加，下一战全员恢复。','Relics stack. The party fully heals between fights.')+'</small>','rewards')
}
function ending(i,archive=false){
 const e=Tale.endings[i];if(!archive)music('ending')
 show('end',cap(tr('潮声录 · 结局','DROWNED BELLS  /  ENDING')+' 0'+(i+1))+title(T(e.title))+'<p>'+T(e.text)+'</p>'+(archive?'':summary(run.stats))+btn('menu',tr('回到标题','Title screen'),'primary'))
}
function defeat(){
 show('loss',cap(enemyName()+' · '+pad(run.stage+1)+' / 12')+title(tr('潮水没顶','Overwhelmed'))+summary(b)+
 '<p>'+info()[7+lang]+'<br>'+tr('遗物保留。试试石鲸的镇海，能让全队减伤 55%。','Relics stay. Shi Jing’s Bulwark cuts damage to all allies by 55%.')+'</p>'+
 '<div class="actions">'+btn('menu',tr('回到标题','Main menu'))+btn('retry',tr('再战','Retry'),'primary')+'</div>')
}
function top(){
 $('#place').innerHTML='<strong>'+pad(run.stage+1)+' <em>/ 12</em></strong> '+T(Tale.places[chapter()])
 $('#enemy').innerHTML='<div class="ename"><i></i><strong>'+enemyName()+'</strong>'+(boss()?'<b>'+(b.phase===1?'Ⅰ':'Ⅱ')+'</b>':'')+'<i></i></div>'+
 '<div class="health">'+bar(b.foe/b.total,'red')+'<span>'+b.foe+' / '+b.total+'</span></div>'+
 '<div class="stance"><span>'+(b.exposed?tr('破势 ×','Broken ×')+Number((1.5+.35*count(11)).toFixed(2)):tr('架势','Break')+' '+b.fracture+'/'+info()[3])+'</span>'+bar(b.fracture/info()[3],'gold')+
 (b.marks?'<b>'+tr('潮印','Seal')+' ×'+b.marks+'</b>':'')+'</div>'
}
function hud(){
 $('#deck').style.visibility=mode==='intro'?'hidden':'';top()
 $('#party').innerHTML=Tale.heroes.map((nm,i)=>{
  const spent=!!(b.done&(1<<i)),sel=mode==='cmd'&&active===i,tar=mode==='incoming'&&target===i
  const status=!b.hp[i]?tr('倒地','Down'):tar?tr('受击目标','Target'):spent?tr('已行动','Used'):tr('待命','Ready')
  return btn('hero'+i,portraitImg(i)+'<div><div class="nameline"><b>'+hero(i)+'</b><small>'+(b.guard?'◆ ':'')+status+'</small></div>'+bar(b.hp[i]/maxHP(i),b.hp[i]<maxHP(i)*.32?'red':'green')+'<span>'+b.hp[i]+' / '+maxHP(i)+'</span></div>',
   'ally '+(sel?'chosen ':'')+(tar?'danger ':'')+((spent&&mode==='cmd')||!b.hp[i]?'spent':''),'aria-pressed="'+sel+'"')
 }).join('')
 const cmd=mode==='cmd'
 let mid=''
 const intent=$('#intent')
 let predicted=alive().length&&b.foe?plan():[]
 intent.innerHTML='<b>'+tr('回合 ','ROUND ')+pad(b.round)+'</b><i></i><span>'+(cmd?(b.exposed===2?tr('已打断本轮敌方攻击','Volley cancelled'):tr('敌方预告 · ','Next • ')+info()[5+lang]+' × '+predicted.length+'   '+(predicted.length?tr('→ ','→ ')+hero(predicted[0].victim):'')):
 mode==='swing'?moves[active][kind][lang]:mode==='incoming'?info()[5+lang]+' &nbsp; '+(step+1)+' / '+queue.length+' &nbsp; → '+hero(target):enemyName())+'</span>'
 if(cmd){
  const keys=[['blade','claw','moon'],['jet','moon','heal'],['spear','hook','guard']][active]
  mid='<div class="acthead"><b>'+hero(active)+' <em> / '+T(roles[active])+'</em></b><span>'+tr('潮能','Tide')+' <strong>'+b.tide+'</strong> / 7</span><div class="pips">'+Array.from({length:7},(_,i)=>'<i class="'+(i<b.tide?'on':'')+'"></i>').join('')+'</div></div>'+
   '<div class="movegrid">'+moves[active].map((m,k)=>btn('use'+k,
   '<div class="moveTop">'+icon(keys[k])+'<b>'+(k?'−'+m[2]:'+2')+'</b></div><strong>'+m[lang]+'</strong><span>'+(active===1&&k===2?tr('治疗全队','Heal all')+' +'+(35+18*count(12))+(b.hp.includes(0)&&b.revives?tr(' · 复活',' • Revive'):''):m[5+lang])+'</span>'+(m[3]?'<small class="prediction">'+round(power(active,k)*(b.exposed?1.5+.35*count(11):1))+tr(' 伤',' DMG')+' · '+round((m[4]+(active===2&&k===1&&b.marks?26:0))*(1+.22*count(2)))+tr(' 破',' BRK')+'</small>':'<small class="prediction">'+tr('复活余 ','Revives ')+b.revives+'</small>'),
   'move '+(b.tide<m[2]?'dim':'')+(k===1&&active!==1&&b.marks||k===2&&active===0&&b.exposed?' combo':''))).join('')+
   btn('use3',icon('bells')+'<strong>'+tr('合击','Chorus')+'</strong>'+bar(b.meter/100,'gold')+'<span>'+(free()?tr('无需行动','Free cast'):b.meter+' / 100')+'</span>','move ult '+(free()?'charged':''))+'</div>'
 }else if(timing){
  let atk=mode==='swing',rule=timing.rule
  let status=atk?tr('白针入金区时追击','Strike in gold'):rule==='wave'?tr('紫波 · 只能闪避','Violet wave • Dodge only'):rule==='blade'?tr('金刃 · 只能弹反','Gold blade • Parry only'):tr('蓝区闪避 · 金区弹反','Dodge in blue • Parry in gold')
  const w=timing.span/timing.at*.69*100
  mid='<div id="response" class="'+(atk?'atk':rule)+'"><div id="hint">'+status+'</div>'+
   '<div id="track" style="--span:'+w+'%"><i class="blueZone"></i><i class="goldZone"></i><i id="pointer"></i></div><div class="defend">'+
   (atk?btn('hit',icon('bolt')+tr('追击','Strike')+' <kbd>Space</kbd>','lit'):btn('dodge',icon('dodge')+tr('闪避','Dodge')+' <kbd>Space</kbd>','evade '+(rule==='blade'?'dim':''))+btn('parry',icon('parry')+tr('弹反','Parry')+' <kbd>F</kbd>','lit '+(rule==='wave'?'dim':'')))+'</div></div>'
 }else{
  mid='<div class="interlude">'+icon(mode==='victory'?'star':'bells')+({
   phase:tr('二阶段 · 架势重铸','Phase II • Stance restored'),stun:tr('破势 · 敌方停手','Broken • Turn skipped'),
   ult:tr('合击 · 万潮归一','Chorus • The seas converge'),victory:tr('战斗胜利','Victory'),loss:tr('全队倒下','Party fallen')
  }[mode]||T(Tale.places[chapter()]))+'</div>'
 }
 $('#controls').innerHTML=mid
 layout()
 if(timing)meterFrame()
}
function meterFrame(){
 const marker=$('#pointer');if(!marker)return
 const x=clamp(timer/timing.at*.69)
 if(timing.stop===undefined&&(timing.key!==null||act.applied))timing.stop=x
 marker.style.left=(timing.stop??x)*100+'%'
 if(timing.stop!==undefined){
  let hint=$('#hint')
  const atk=mode==='swing'
  hint.textContent=timing.good?(atk?tr('精准追击','Perfect hit'):timing.key==='parry'?tr('弹反成功','Parried'):tr('闪避成功','Dodged')):
   timing.wrong?tr('应对方式错误','Wrong defense'):timing.early?tr('太早了','Too early'):timing.key?tr('太晚了','Too late'):atk?tr('普通出手','Normal hit'):tr('未防住','Hit taken')
  hint.style.color=timing.good?'#ffda82':'#ff9682'
 }
}
function action(a){
 if(!a)return
 Score.unlock()
 const id=Number(a.slice(-1))
 if(['hit','parry','dodge'].includes(a))return timingAttempt(a)
 if(a==='sound'){muted=!muted;Score.mute(muted);write('.mute',muted);toolbar();fx('tap');return}
 if(a==='full'){if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else app.requestFullscreen().catch(()=>{});return}
 if(a==='lang'){
  const url=new URL(location.href);url.searchParams.set('ggbLang',lang?'zh':'en');location.replace(url);return
 }
 if(!sheet&&view==='play'){
  if(a==='pause'){pause();return}
  if(a.startsWith('hero'))return selectHero(id)
  if(a.startsWith('use'))return strike(id)
  return
 }
 fx('tap')
 if(a==='new')choose()
 if(a==='continue')resume()
 if(a==='guide')guide()
 if(a==='close')closeModal()
 if(a==='back'){if(view==='play')pause();else closeModal()}
 if(a==='start')newRun()
 if(a==='menu')menu()
 if(a==='begin')begin()
 if(a==='relics')relicList()
 if(a==='again')show('again',title(tr('重试本战？','Restart this fight?'))+'<p>'+tr('本战从头开始，保留已获得的遗物。','Start this fight over with your current relics.')+'</p><div class="actions">'+btn('back',tr('返回','Back'))+btn('retry',tr('重试','Restart'),'primary')+'</div>')
 if(a==='retry'){run.last=null;run.point='intro';save();resume();begin()}
 if(a.startsWith('diff')){difficulty=id;choose()}
 if(a.startsWith('teach')){
  run.tutorial|=id;save();closeModal()
  if(id===1)selectHero(1)
 }
 if(a.startsWith('pick')&&sheet==='win'){
  fx('loot');run.items.push(run.picks[id]);run.stage++;run.point='intro';run.last=null;save();resume()
 }
 if(a.startsWith('end')&&sheet==='choice'){
  run.point='end';run.end=id;collection[id]=true;write('.ends',collection);save();ending(id)
 }
 if(a==='archive')show('archive',title(tr('潮声录','Endings'))+Tale.endings.map((e,i)=>btn('read'+i,collection[i]?T(e.title):tr('尚未解锁','Locked'),'plain',collection[i]?'':'disabled')).join('')+btn('close',tr('返回','Back'),'primary'))
 if(a.startsWith('read')&&collection[id])ending(id,true)
}
app.addEventListener('pointerdown',e=>{
 if(e.button!==0)return
 const a=e.target.closest('[data-a]')?.dataset.a
 if(['hit','dodge','parry'].includes(a)){e.preventDefault();action(a)}
})
app.addEventListener('click',e=>{
 const btn=e.target.closest('button')
 if(!btn||btn.disabled)return
 const a=btn.dataset.a
 if(['hit','dodge','parry'].includes(a)&&e.detail!==0)return
 action(a)
})
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||!langReady)return
 const key=e.code
 if(key==='Escape'){
  if(['pause','archive','choose'].includes(sheet))action('close')
  else if(['guide','relics','again'].includes(sheet))action('back')
  else if(!sheet)pause()
  return
 }
 if(sheet||view!=='play')return
 let a=({KeyQ:'hero0',KeyW:'hero1',KeyE:'hero2',Digit1:'use0',Digit2:'use1',Digit3:'use2',Digit4:'use3',KeyF:'parry',Space:mode==='swing'?'hit':'dodge',KeyP:'pause'})[key]
 if(a){e.preventDefault();action(a)}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!sheet&&view==='play')pause()})
addEventListener('resize',resize)
let langReady=false
window.ggbIsPlaying=()=>view==='play'&&!sheet&&!paused&&!['loss','victory','intro'].includes(mode)
function boot(){
 lang=document.documentElement.lang==='en'?1:0;langReady=true
 Score.mute(muted);menu();requestAnimationFrame(loop)
}
GGB.start({},boot)
})()
