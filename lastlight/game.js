import {seas,stages,towers,enemies,dist,clamp} from './world.js';
import {Battle,STEP,waveFor} from './engine.js';
import {Scene,icon} from './paint.js';
import {sound} from './sound.js';

const $=s=>document.querySelector(s);
const app=$('#app'),page=$('#page'),battle=$('#battle'),board=$('#world'),tray=$('#tray'),modal=$('#modal'),content=$('#content');
const portrait=matchMedia('(orientation:portrait)');
let en=false,view='',g,scene,zone=0,endless=false,sel=-1,hover=-1,speed=1,armed=false,drag=null,paused=false,auto=false;
let last=0,acc=0,storedAt=0,previewKey='',toastTimer,bannerTimer,delayNext=0;
const storeKey='ggb.lastlight.v1',runKey='ggb.lastlight.run.v1';
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
let memoryWarn=false;
function persist(k,v){
 try{if(v)localStorage.setItem(k,JSON.stringify(v));else localStorage.removeItem(k)}
 catch{if(!memoryWarn){memoryWarn=true;notify(tr('此浏览器仅支持本次游玩','Progress available for this session only'))}}
}
const profile={stars:{},records:{},mute:false,...read(storeKey)};
let resume=read(runKey);
if(!resume||!stages[resume.id]||!Array.isArray(resume.posts)||resume.over)resume=null;
const save=()=>persist(storeKey,profile);
function checkpoint(){
 if(!g||g.over||view!=='play')return;
 resume=g.save();persist(runKey,resume);storedAt=g.time;
}
const tr=(zh,eng)=>en?eng:zh;
const local=(arr,offset=0)=>arr[offset+Number(en)];
const num=i=>String(i+1).padStart(2,'0');
const sum=()=>Object.values(profile.stars).reduce((a,b)=>a+b,0);
const nextId=()=>{const first=stages.findIndex((s,i)=>!profile.stars[i]);return first===-1?29:first};
const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const right=svg('m8 4 8 8-8 8'),left=svg('m16 4-8 8 8 8'),close=svg('m6 6 12 12M6 18 18 6');
const book=svg('M3 4h6l3 2 3-2h6v15h-6l-3 2-3-2H3zM12 6v15');
const rays=svg('m2 19 20-14M5 10V3M2 6h6m10 15v-7m-3 4h6');
const chart=svg('m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15');
const loop=svg('M12 12C4 0-3 12 5 16c6 3 9-13 16-7 5 6-4 12-9 3z');
const lock=svg('M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3');
function button(action,txt,cls='',args=''){return `<button type="button" data-do="${action}" class="${cls}" ${args}>${txt}</button>`}
function stars(n){return `<span class="stars"><span class="on">${'★'.repeat(n)}</span>${'★'.repeat(3-n)}</span>`}
function title(i){return `${num(i)} · ${local(stages[i])}`}
function img(type,enemy=false,rank=0){return `<img alt="" src="${icon(type,enemy,rank)}">`}
function price(n){return `<span class="price"><i class="coin"></i>${n}</span>`}
function notify(text){
 const box=$('#toast');box.textContent=text;box.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.classList.remove('visible'),1850);
}
function banner(text){
 const a=$('#banner');a.textContent=text;a.classList.add('visible');clearTimeout(bannerTimer);bannerTimer=setTimeout(()=>a.classList.remove('visible'),1550);
}
function audioUI(){
 $('#sound').innerHTML=svg('M3 9h4l5-5v16l-5-5H3z'+(profile.mute?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8m3-11q7 7 0 14'));
 $('#sound').ariaLabel=profile.mute?tr('打开声音','Enable audio'):tr('静音','Mute audio');
}
function toggleAudio(){
 profile.mute=!profile.mute;sound.mute(profile.mute);save();audioUI();
 if($('#switch'))$('#switch').textContent=profile.mute?tr('声音已关','Audio off'):tr('声音已开','Audio on');
}
function state(mode){
 $('#toast').classList.remove('visible');
 view=mode;document.body.classList.toggle('play',mode==='play');
 page.hidden=mode==='play';battle.hidden=!page.hidden;
 page.className=mode==='atlas'?'atlas':'';
 app.classList.toggle('chart',mode==='atlas');
 if(modal.open)modal.close();paused=false;sel=hover=-1;armed=false;drag=null;previewKey='';
 $('#arcade').innerHTML=left+tr(mode==='atlas'?'返回标题':'游戏大厅',mode==='atlas'?'Title':'Arcade');
 $('#arcade').onclick=e=>{if(view==='atlas'){e.preventDefault();home()}};
}
function home(){
 state('home');g=scene=null;
 const id=resume?.id??nextId();
 const sub=resume?`${title(id)} · ${resume.loop?'∞ ':''}${tr('第 '+resume.wave+' 波','Wave '+resume.wave)}`:title(id);
 page.innerHTML=`<section class="intro">
  <div class="title"><h1>${tr('守灯人','LASTLIGHT')}</h1>
   <div class="latin">${tr('LASTLIGHT','TOWER DEFENSE')}</div>
   <p>${tr('潮声将至，守住最后一盏灯。','Hold the coast. Keep the beacon lit.')}</p></div>
  <div class="launch">
   ${button('play',`<span>${resume?tr('继续防守','Resume'):sum()?tr('继续战役','Continue'):tr('开始战役','Start campaign')}<small>${sub}</small></span>${right}`,'primary')}
   ${button('map',chart+tr('战役海图','Campaign'))}
   ${button('loop',loop+tr('无尽潮汐','Endless'))}
  </div>
  <div class="ledger"><span>${tr('已守住','Cleared')} &nbsp;<b>${Object.keys(profile.stars).length} / 30</b></span><i>·</i><span><b>★ ${sum()}</b> / 90</span></div>
 </section>`;
}
const mini=new Map();
function atlas(z,inf=false){
 state('atlas');zone=clamp(z,0,4);endless=inf;
 const heading=tr(inf?'无尽潮汐':'战役海图',inf?'Endless':'Campaign');
 page.innerHTML=`<section><div class="zone">
 ${button('prev',left,'square',`aria-label="${tr('上一个海域','Previous region')}" ${zone?'':'disabled'}`)}
 <div><small>${heading} &nbsp; ${num(zone)} / 05</small><h2>${local(seas[zone])}</h2></div>
 ${button('next',right,'square',`aria-label="${tr('下一个海域','Next region')}" ${zone===4?'disabled':''}`)}
 </div><div class="grid"></div><p class="endnote">${inf?tr('通关任意战役地图，即可在这张图上迎战无尽潮汐。','Clear a campaign map to play it in Endless.'):tr('守住灯塔解锁下一关。零漏怪获得三星。','Hold the beacon to unlock the next map. Stop every foe for three stars.')}</p></section>`;
 for(let i=zone*6;i<(zone+1)*6;i++){
   const locked=inf?!profile.stars[i]:i>nextId();
   const status=inf?`<span class="stars"><span class="on">∞ ${profile.records[i]||0}</span></span>`:stars(profile.stars[i]||0);
   const el=document.createElement('button');el.className='levelCard'+(locked?' lock':!inf&&i===nextId()?' current':'');
   el.dataset.do=`stage:${i}`;el.setAttribute('aria-disabled',String(locked));
   el.innerHTML=`${i%6===5&&!inf?'<span class="tag">Boss</span>':''}${locked?`<span class="lockmark">${lock}</span>`:''}<span class="info"><strong><b>${num(i)}</b>${local(stages[i])}</strong>${status}</span>`;
   const cv=document.createElement('canvas');cv.width=480;cv.height=320;el.prepend(cv);
   $('.grid').append(el);
   const render=()=>{
     if(!cv.isConnected)return;
     if(!mini.has(i)){
       const src=document.createElement('canvas'),m=new Scene(src,new Battle(i),false);m.draw(.02);mini.set(i,src);
     }
     cv.getContext('2d').drawImage(mini.get(i),0,0);
   };
   setTimeout(render,(i-zone*6)*38);
 }
 page.scrollTop=0;
}
function choose(i){
 if(endless?!profile.stars[i]:i>nextId())return notify(endless?tr('先在战役中守住这张图','Clear this map in Campaign first'):tr('请先守住上一关','Clear the previous map first'));
 if(!resume)return start(i,endless);
 if(resume.id===i&&resume.loop===endless)return start(i,endless,true);
 sheet(`<h2>${tr('替换当前进度？','Replace current run?')}</h2><p>${title(resume.id)} · ${tr('第 '+resume.wave+' 波','Wave '+resume.wave)}<br>${tr('新一局会覆盖未打完的这一局，已获星级保留。','Your unfinished run will be replaced. Stars and records are safe.')}</p>
 ${button('new:'+i,tr('开始新一局','Start new run'),'primary')}${button('cancel',tr('返回','Back'))}`);
}


function sheet(html,wide=false){
 if(view==='play'){paused=true;armed=false;drag=null;board.classList.remove('aim');checkpoint()}
 modal.classList.toggle('wide',wide);content.className='sheet';content.innerHTML=html;
 if(!modal.open)modal.showModal();content.scrollTop=0;
}
function closeSheet(){
 modal.close();paused=false;last=performance.now();if(view==='play')refresh();
}
function pause(){
 if(view!=='play'||g.over)return;
 sheet(`<small>${local(seas[g.map.zone])} · ${title(g.map.id)}</small><h2>${tr('暂停','Paused')}</h2>
 ${button('cancel',tr('继续防守','Resume'),'primary')}
 <div class="columns">${button('audio',profile.mute?tr('声音已关','Audio off'):tr('声音已开','Audio on'),'','id="switch"')}
 ${button('guide',book+tr('手册','Guide'))}</div>
 ${button('auto',tr('自动开波','Auto waves')+' · '+(auto?tr('开','On'):tr('关','Off')))}
 <div class="columns">${button('restart',tr('重新挑战','Restart'))}${button('title',tr('保存并退出','Save & exit'))}</div>
 <a href="/">${tr('返回游戏大厅','Back to arcade')}</a>`);
}
function guide(tab=0){
 const items=[
 [tr('建造与升级','Build and upgrade'),tr('点地图上的＋，再选一座塔。击败敌人获得金币。点已建的塔可以升级、出售或切换目标。开战前出售全额返还，开战后返还 80%。','Tap a + and choose a tower. Kills earn gold. Select a tower to upgrade, sell, or change target priority. Sell for full cost before the first wave, 80% afterwards.')],
 [tr('划出光墙','Draw a light wall'),tr('能量满时，点光墙暂停时间，在路面上拖出一条线，松手释放。光墙持续 4.5 秒，灼烧、减速并揭露隐身敌人。沿路划比横着划更能拖住敌群。','At full charge, press Light wall to freeze time. Drag along the road and release. For 4.5s the wall burns, slows and reveals foes. Trace the road to keep enemies inside longer.')],
 [tr('提前开波','Call early'),tr('当前波的敌人全都入场后，可以提前召唤下一波赚额外金币。常规开波没有时间限制。暂停菜单里可以打开自动开波。','Once every foe has spawned, start the next wave early for extra gold. Take as long as you need between waves, or enable auto waves in Pause.')],
 [tr('星级与无尽','Stars and Endless'),tr('剩余 10 点生命得三星，6–9 点得两星。首领抵达会直接熄灭灯塔。战役通关的地图可挑战无尽模式，每五波出现一位首领。','Finish with 10 life for three stars, 6–9 for two. A boss at the beacon ends your run. Each cleared map opens its Endless mode with a boss every five waves.')],
 [tr('电脑快捷键','Keyboard'),tr('点击塔座后按 1–4 选塔。空格开波，Q 光墙，F 倍速，Esc 取消或暂停。','Click a pad then press 1–4 to build. Space calls a wave, Q arms the wall, F changes speed, Esc cancels or pauses.')]
 ];
 const tabs=[tr('玩法','Basics'),tr('防御塔','Towers'),tr('潮汐图鉴','Enemies')];
 const text=tab===0?items.map(([h,p])=>`<div><h3>${h}</h3><p>${p}</p></div>`).join(''):
 tab===1?towers.map((d,i)=>`<article>${img(i)}<div><h3 style="color:${d.color}">${local(d.name)} · ${d.cost[0]}</h3><p>${local(d.tip)}<br>${d.forks.map(f=>`${local(f)} · ${local(f,2)}`).join('<br>')}</p></div></article>`).join(''):
 enemies.map((d,i)=>`<article>${img(i,true)}<div><h3>${local(d)} · ${tr('损失 '+d[5]+' 生命','Leaks '+d[5]+' life')}</h3><p>${local(d,6)}</p></div></article>`).join('');
 sheet(`<nav><h2>${tr('守灯手册','Field guide')}</h2>${button('cancel',close,'square',`aria-label="${tr('关闭','Close')}"`)}</nav><nav>${tabs.map((v,i)=>button('guide:'+i,v,i===tab?'primary':'')).join('')}</nav><div class="guide">${text}</div>${button('cancel',tr('返回','Back'))}`,true);
}
function report(win){
 const id=g.map.id;
 if(win)profile.stars[id]=Math.max(profile.stars[id]||0,g.stars);
 if(g.loop)profile.records[id]=Math.max(profile.records[id]||0,Math.max(0,g.wave-1));
 save();resume=null;persist(runKey,null);armed=false;sel=-1;
 const lastStage=id===29,headline=g.loop?tr('潮汐退去','Run complete'):win?(lastStage?tr('灯火长明','The light endures'):tr('守住了！','Beacon safe!')):tr('灯火熄灭','Beacon lost');
 let lead=win?(lastStage?tr('五座海域的灯火已经连成一线。','Every beacon on the coast is lit.'):g.stars===3?tr('零漏怪，灯塔完好。','No leaks. A flawless defense.'):tr('保住全部生命可获三星。','Keep all 10 life for three stars.')):tr('试着在拐弯处集中火力，留一面光墙拦截漏网之敌。','Group towers around bends and save a light wall for stragglers.');
 if(g.loop)lead=tr('守住 '+(g.wave-1)+' 波 · 本图纪录 '+profile.records[id]+' 波',`${g.wave-1} waves held · Map record ${profile.records[id]}`);
 sheet(`<small>${title(id)} &nbsp; · &nbsp; ${g.wave} / ${g.loop?'∞':g.map.waves}</small><h2>${headline}</h2>
 ${win?stars(g.stars):''}<p>${tr('击杀','Kills')} ${g.kills} &nbsp; · &nbsp; ${tr('剩余生命','Life left')} ${g.hp} / 10</p><p>${lead}</p>
 ${win&&!lastStage?button('advance',tr('下一关','Next map')+' '+right,'primary'):win?button('survive',tr('无尽潮汐','Endless tide'),'primary'):button('retry',tr('重新挑战','Try again'),'primary')}
 <div class="columns">${button(win?'retry':'title',win?tr('重玩本关','Replay'):tr('标题界面','Title'))}${button('maps',tr('选择地图','Maps'))}</div>
 <a href="/">${tr('返回游戏大厅','Back to arcade')}</a>`);
}
function emit(name,a,b,c){
 scene?.event(name,a,b,c);sound.cue(name);
 if(name==='wave'){banner(tr(`第 ${g.wave} 波`,`Wave ${g.wave}`));delayNext=0}
 if(name==='clear'){
   banner(tr(`守住第 ${g.wave} 波`,`Wave ${g.wave} clear`));
   armed=false;drag=null;delayNext=auto?3:0;
   if(g.loop){profile.records[g.map.id]=Math.max(profile.records[g.map.id]||0,g.wave);save()}
   checkpoint();refresh();
 }
 if(name==='win'||name==='loss')report(name==='win');
}
function start(id,inf=false,cont=false){
 state('play');page.innerHTML='';scene=null;
 g=cont?Battle.restore(resume,emit):new Battle(id,inf,emit);
 speed=1;acc=0;auto=false;delayNext=0;last=performance.now();
 $('#speed').textContent='1×';$('#banner').classList.remove('visible');$('#boss').hidden=true;
 $('#level').innerHTML=`<small>${local(seas[g.map.zone])}</small>${title(id)}`;
 $('#heading').innerHTML=`<div><small>${inf?tr('无尽潮汐','Endless'):tr('战役','Campaign')} · ${num(g.map.zone)}</small><b>${title(id)}</b></div>${button('guide',book,'square',`aria-label="${tr('手册','Guide')}"`)}`;
 scene=new Scene(board,g,portrait.matches);
 scene.draw(0);refresh();checkpoint();banner(title(id));
}
function hint(){
 const built=g.posts.some(p=>p.type>=0);
 if(!built)return tr('点地图上的 <b>＋</b> 建塔，挡住通往灯塔的敌人。','Tap a <b>+</b> to build a tower. Keep enemies away from the beacon.');
 if(!g.wave)return tr('开战前卖塔会全额退款。准备好就点 <b>迎战首波</b>。','Sell for full cost before the first wave. Tap <b>Start wave</b> when ready.');
 if(g.map.id===0&&g.wave===1)return tr('点下方 <b>光墙</b>，再沿着敌群脚下的路拖动。','Press <b>Light wall</b>, then drag along the road beneath the enemies.');
 if(g.running&&g.canCall)return tr('提前开波有额外金币，两波敌人会同时进攻。','Call early for extra gold. Both waves will attack together.');
 if(g.map.boss&&g.wave===g.map.waves-1&&!g.running)return tr('首领即将出现。升级重弩，别让首领靠近灯塔！','Boss incoming. Get a Harpoon and keep it away from the beacon!');
 if(!g.running)return tr('点已有的塔升级。升到顶级时可以选择分支。','Select a tower to upgrade. Pick a specialization at the final tier.');
 return tr('点敌人头像查看特性，点塔切换优先目标。','Tap a portrait for enemy traits, or a tower to change its target.');
}


let preview=[],previewAt=-1;
function overview(){
 if(previewAt!==g.wave||previewKey===''){
   const incoming=g.running?g.wave:g.wave+1;
   const all=waveFor(g.map,incoming,g.loop);
   const freq=new Map();
   for(const q of all)freq.set(q.type,1+(freq.get(q.type)||0));
   preview=[...freq.entries()].sort((a,b)=>b[0]-a[0]);previewAt=g.wave;
 }
 return `<h3>${g.running?tr('当前敌群','This wave'):tr('下一波','Next wave')}<small>${title(g.map.id)}</small></h3>
 <div class="foes">${preview.map(([type,n])=>button('enemy:'+type,img(type,true)+`×${n}`,'',`aria-label="${local(enemies[type])} × ${n}"`)).join('')}</div>
 <p class="advice">${hint()}</p>
 <div class="tip">${tr('光墙会随时间和击杀充能。沿路面拖动，让敌人受到更久的灼烧。','Light walls recharge over time and on kills. Drag along a lane to burn enemies for longer.')}</div>`;
}
function choices(p){
 const d=towers[p.type],r=p.rank,[hit,reach,cool]=d.tiers[r];
 const label=r<=1?local(d.name):local(d.forks[r-2]);
 const items=r===0?[1]:r===1?[2,3]:[];
 const buy=items.map(k=>{
   const [dmg,range,delay]=d.tiers[k];
   const name=k===1?tr('升级','Upgrade'):local(d.forks[k-2]);
   const note=k===1?tr(`伤害 ${hit} → ${dmg} · 射程 +${range-reach}`,`${hit} → ${dmg} dmg · +${range-reach} range`):local(d.forks[k-2],2);
   return button('up:'+k,`<span>${name}<span class="label">${note}</span></span>${price(d.cost[k])}`,'buy',`data-cost="${d.cost[k]}"`);
 }).join('');
 const targets=[tr('最前','First'),tr('最强','Strong'),tr('最后','Last')];
 return `<div class="tower">${img(p.type,false,r)}<div><b style="color:${d.color}">${label} ${['I','II','III','III'][r]}</b><small>${hit} ${tr('伤害','DMG')} · ${cool}s · ${reach} ${tr('射程','RNG')}</small></div></div>
 ${items.length?`<div class="choices">${buy}</div>`:`<p class="detail advice">${local(d.forks[r-2],2)}</p>`}
 <div class="tactics">${button('target',tr('目标','Aim')+' · '+targets[p.order])}${button('sell',tr('出售','Sell')+price(Math.floor(p.spent*g.refundRate)))}</div>
 <p class="tip">${tr('点地图空白处取消选中。','Tap outside the tower to deselect.')}</p>`;
}
function refresh(){
 previewKey='';if(!g||g.over)return;
 board.classList.toggle('aim',armed);
 const p=g.posts[sel];
 if(armed){
   tray.innerHTML=`<div class="aimNotice"><h3>${tr('时间暂停 · 划出光墙','Time stopped · Draw a wall')}</h3><p class="advice">${tr('在路上按住并拖动，松手释放。光墙灼烧并减速敌人，持续 4.5 秒。','Drag along a road and release. The wall burns and slows foes for 4.5 seconds.')}</p></div>`;
 }else if(!p)tray.innerHTML=overview();
 else if(p.type===-1)tray.innerHTML=`<h3>${tr('选择防御塔','Build a tower')}<small>${tr('点击建造','Tap to build')}</small></h3>
 <div class="builds">${towers.map((d,i)=>button('build:'+i,`${img(i)}${local(d.name)}${price(d.cost[0])}`,'buy',`data-cost="${d.cost[0]}" data-type="${i}" aria-label="${local(d.name)} ${d.cost[0]}"`)).join('')}</div>
 <p class="tip" id="desc">${tr('连弩单攻 · 火炮群攻 · 霜塔减速 · 雷塔连锁','Bolts · Splash · Slow · Chain lightning')}</p>`;
 else tray.innerHTML=choices(p);
 previewKey='ok';updateHUD();$('#panel').scrollTop=0;
}
function put(q,str){const a=$(q);if(a.textContent!==String(str))a.textContent=str}
function setHTML(node,val){if(node._ui!==val){node.innerHTML=val;node._ui=val}}
function updateHUD(){
 if(!g)return;
 put('#hp',g.hp);put('#gold',g.gold);put('#wave',`${g.wave}/${g.loop?'∞':g.map.waves}`);
 const wall=$('#wall'),call=$('#call'),charge=Math.floor(g.energy);
 wall.disabled=!g.running||charge<100;wall.classList.toggle('armed',armed);
 if(wall._charge!==charge){wall.style.setProperty('--energy',charge+'%');wall._charge=charge}
 setHTML(wall,armed?close+tr('取消','Cancel'):rays+tr('光墙','Light wall')+(charge===100?'':` ${charge}%`));
 const can=g.canCall;
 call.disabled=!can||armed;
 const countdown=delayNext>0?' '+Math.ceil(delayNext):'';
 const label=!g.running?(g.wave===0?tr('迎战首波','Start wave'):tr('下一波','Next wave'))+countdown:
 can?tr('提前开波','Call early')+` <small>+${g.bonus}</small>`:tr('剩余 ','Left ')+(g.queue.length+g.foes.length);
 setHTML(call,label+(can&&!g.running?right:''));
 const boss=g.foes.find(e=>e.type>=9&&e.hp>0);
 $('#boss').hidden=!boss;
 if(boss){put('#boss b',local(enemies[boss.type]));$('#boss i').style.width=(boss.hp/boss.max*100)+'%'}
 for(const el of tray.querySelectorAll('[data-cost]'))el.classList.toggle('poor',+el.dataset.cost>g.gold);
}
function changeSel(n){
 if(n>=0)$('#toast').classList.remove('visible');
 hover=-1;sel=n;armed=false;drag=null;delayNext=0;refresh();
}
function build(type,rank=0){
 if(sel<0)return;
 if(!g.build(sel,type,rank))return notify(tr('金币不足','Not enough gold'));
 changeSel(-1);checkpoint();
}
function launch(){
 if(!g.canCall||armed)return;
 if(!g.call())return notify(tr('先点 ＋ 建造一座塔','Build a tower on a + first'));
 changeSel(-1);checkpoint();
}
function toggleWall(){
 if(!g.running||g.energy<100)return;
 armed=!armed;drag=null;sel=hover=-1;refresh();
}
function cycle(){speed=speed===3?1:speed+1;put('#speed',speed+'×')}
function action(value){
 const [op,arg]=value.split(':'),n=Number(arg)||0;
 switch(op){
 case 'map':return atlas(Math.floor(nextId()/6));
 case 'loop':return atlas(Math.floor(Math.max(0,nextId()-1)/6),true);
 case 'prev':return atlas(zone-1,endless);
 case 'next':return atlas(zone+1,endless);
 case 'play':return resume?start(resume.id,resume.loop,true):start(nextId());
 case 'stage':return choose(n);
 case 'new':return start(n,endless);
 case 'maps':return atlas(g.map.zone,g.loop);
 case 'title':checkpoint();return home();
 case 'guide':return guide(n);
 case 'audio':return toggleAudio();
 case 'cancel':return closeSheet();
 case 'enemy':return sheet(`${img(n,true)}<h2>${local(enemies[n])}</h2><p>${local(enemies[n],6)}</p><small>${tr('抵达灯塔损失 ','Leak damage ')}${enemies[n][5]}</small>${button('cancel',tr('继续防守','Resume'),'primary')}`);
 case 'restart':return sheet(`<h2>${tr('重新挑战？','Restart map?')}</h2><p>${tr('会从本关第一波重新开始。','This run will start over at wave one.')}</p>${button('retry',tr('重新挑战','Restart'),'primary')}${button('cancel',tr('继续防守','Resume'))}`);
 case 'retry':return start(g.map.id,g.loop);
 case 'advance':return start(g.map.id+1);
 case 'survive':return start(g.map.id,true);
 case 'auto':auto=!auto;delayNext=auto&&!g.running&&g.wave?3:0;return pause();
 case 'build':return build(n);
 case 'up':return build(g.posts[sel].type,n);
 case 'target':{const p=g.posts[sel];p.order=(p.order+1)%3;checkpoint();return refresh()}
 case 'sell':g.sell(sel);changeSel(-1);checkpoint();return;
 }
}
function unselect(){
 if(modal.open){if(!g?.over)closeSheet();return}
 if(view==='atlas')return home();
 if(view!=='play'||g.over)return;
 if(armed||sel!==-1)changeSel(-1);else pause();
}
function drawFrame(now){
 const delta=Math.min(.13,Math.max(0,(now-last)/1000));last=now;
 if(view==='play'&&!paused&&!document.hidden){
   if(!armed&&g.running){
     acc+=delta*speed;
     while(acc>=STEP&&g.running){g.tick();acc-=STEP}
     if(g.running)sound.music(g.foes.some(e=>e.type>=9));
     if(g.time-storedAt>5)checkpoint();
   }else if(!g.running&&!armed&&!g.over&&delayNext>0&&sel<0){
     delayNext-=delta;if(delayNext<=0)launch();
   }
   scene.draw(armed?0:delta*(g.running?speed:1),sel,drag,armed,hover);updateHUD();
 }
 requestAnimationFrame(drawFrame);
}


function boot(){
 en=document.documentElement.lang.startsWith('en');
 sound.muted=profile.mute;audioUI();
 $('#sparks').innerHTML=Array.from({length:29},(_,i)=>`<i style="left:${(i*23)%99}%;top:${32+(i*17)%70}%;animation-delay:${-i*.43}s;animation-duration:${4+i%6}s"></i>`).join('');
 addEventListener('pointerdown',()=>sound.init(),{passive:true});
 document.addEventListener('click',e=>{
   const el=e.target.closest('[data-do]');if(!el||el.disabled)return;
   sound.cue('tap');action(el.dataset.do);
 });
 $('#book').onclick=()=>guide();
 $('#sound').onclick=toggleAudio;
 $('#speed').onclick=cycle;$('#wall').onclick=toggleWall;
 $('#call').onclick=launch;$('#pause').onclick=pause;
 content.addEventListener('click',e=>{if(e.target.closest('button'))sound.init()});
 modal.oncancel=e=>{e.preventDefault();if(!g?.over)closeSheet()};
 window.addEventListener('keydown',e=>{
   if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
   sound.init();
   if(modal.open)return;
   if(e.key==='Escape'){e.preventDefault();return unselect()}
   if(view!=='play'||g.over||paused)return;
   if(e.code==='Space'){e.preventDefault();launch()}
   if(e.code==='KeyQ')toggleWall();
   if(e.code==='KeyF')cycle();
   if(e.code==='KeyP')pause();
   if(/[1-4]/.test(e.key)&&e.key.length===1&&g.posts[sel]?.type===-1)build(Number(e.key)-1);
 });
 tray.addEventListener('pointerover',e=>{
   const el=e.target.closest('[data-type]');
   if(el&&$('#desc')){hover=Number(el.dataset.type);$('#desc').textContent=local(towers[hover].tip)}
 });
 tray.addEventListener('pointerleave',()=>{hover=-1});
 board.addEventListener('pointerdown',e=>{
   if(paused||g.over||!e.isPrimary||e.button!==0)return;
   e.preventDefault();const a=scene.local(e.clientX,e.clientY);board.setPointerCapture(e.pointerId);
   if(armed){drag={a,b:a,pid:e.pointerId};return}
   let best=-1,near=25;
   for(let i=0;i<g.posts.length;i++){
     const p=g.posts[i];let d=dist(a,p);
     if(p.type>=0)d=Math.min(d,dist(a,scene.portrait?{x:p.x-17,y:p.y}:{x:p.x,y:p.y-17}));
     if(d<near){best=i;near=d}
   }
   if(best>=0)sound.cue('tap');
   changeSel(sel===best?-1:best);
 });
 board.addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.pid)drag.b=scene.local(e.clientX,e.clientY)});
 board.addEventListener('pointerup',e=>{
   if(!drag||e.pointerId!==drag.pid||paused||!armed)return;
   g.wall(drag.a,scene.local(e.clientX,e.clientY));changeSel(-1);checkpoint();
 });
 board.addEventListener('pointercancel',()=>{drag=null});
 board.addEventListener('contextmenu',e=>e.preventDefault());
 const rotate=()=>{
   if(view!=='play'||!g||scene.portrait===portrait.matches)return;
   drag=null;scene=new Scene(board,g,portrait.matches);scene.draw(0,sel,null,armed);
 };
 portrait.addEventListener('change',rotate);window.addEventListener('resize',rotate);
 function suspend(){
   if(view!=='play'||g.over)return;
   checkpoint();if(!modal.open)pause();
 }
 window.addEventListener('pagehide',suspend);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
 window.addEventListener('blur',()=>{if(g?.running)suspend()});
 window.ggbIsPlaying=()=>view==='play'&&!!g&&!g.over&&!paused&&!document.hidden&&(g.running||sel>=0);
 home();requestAnimationFrame(drawFrame);
}
if(window.GGB)GGB.start({'游戏大厅':'Arcade','守灯手册':'Field guide','暂停':'Pause','防守地图':'Defense map','切换速度':'Change speed','守灯人 · Lastlight | Good Game Boy':'Lastlight | Good Game Boy','在《守灯人》里调度四种防御塔，亲手划出光墙，抵挡吞没灯塔的幽灵潮。30 张战役地图、5 位首领和无尽挑战，支持手机和电脑。':'Draw walls of light and build four types of towers across 30 maps. Face five bosses and play Endless on mobile or desktop.'},boot);
else{delete document.documentElement.dataset.langPending;boot()}

