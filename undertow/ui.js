'use strict';
const graphics={
 fin:'<path fill="currentColor" stroke="none" d="M1 20Q10 17 17 2Q16 13 23 17Q12 15 1 20M2 22Q14 17 22 19Q15 19 2 22"/>',
 shark:'<path d="M2 6l5 5 4-2 3-6 1 6q5 1 8 4-5 4-12 2l-3 3v-3l-2-1-5 4 2-6z"/><path d="M18 12h.1M16 10l-1 3"/>',
 evolve:'<path d="M6 2c0 10 12 10 12 20M18 2C18 12 6 12 6 22M7 5h10M9 9h6m-6 6h6m-8 4h10"/>',
 map:'<circle cx="12" cy="12" r="9"/><path d="M16.5 6.5l-3 7-6 4 3-7zM12 1v2m0 18v2M1 12h2m18 0h2"/>',
 book:'<path d="M3 4q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1zM12 5v15m-6-11h3m-3 4h3m6-4h3m-3 4h3"/>',
 task:'<path d="M4 3h16l-1 12-7 6-7-6zM8 11l3 3 5-6"/>',
 coin:'<circle cx="12" cy="12" r="10" fill="#cf782a" stroke="#ffc944"/><circle cx="12" cy="12" r="7.4" fill="#ffba29" stroke="#ffe784"/><path d="M12 6l4 6-4 6-4-6z" stroke="none" fill="#fff3a9"/>',
 gem:'<path d="M6 3h12l5 7-11 12L1 10z" fill="#008d9f" stroke="#6af8f4"/><path d="M1 10h22L17 3h-3l3 7-5 12-5-12 3-7H6z" stroke="none" fill="#44e5d6"/><path d="M6 3l-5 7h6l4-7z" fill="#d7ffef" stroke="none"/>',
 on:'<path d="M3 9h4l6-5v16l-6-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
 off:'<path d="M3 9h4l6-5v16l-6-5H3zM17 10l5 5m0-5-5 5"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M10 2h4l1 3 2 1 3-.5 2 3-2 2v3l2 2-2 3-3-.5-2 1-1 3h-4l-1-3-2-1-3 .5-2-3 2-2v-3l-2-2 2-3 3 .5 2-1z"/>',
 go:'<path d="M5 5l6 7-6 7m8-14 6 7-6 7" stroke-width="3"/>',
 back:'<path d="M15 4l-8 8 8 8"/>',next:'<path d="M9 4l8 8-8 8"/>',
 cup:'<path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H2q0 7 6 7m9-7h5q0 7-6 7M12 14v6m-5 1h10"/>',
 boost:'<path d="M13 2L4 14h7l-1 8L21 9h-8z" fill="currentColor"/>',
 ping:'<circle cx="12" cy="12" r="2"/><path d="M7 7q-5 5 0 10m10-10q5 5 0 10M4 4q-8 8 0 16M20 4q8 8 0 16"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',lock:'<path d="M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
 heart:'<path fill="currentColor" d="M12 21C-8 7 7-2 12 7 17-2 32 7 12 21z"/>',
 target:'<circle cx="12" cy="12" r="7"/><path d="M12 1v7m0 8v7M1 12h7m8 0h7"/>'
};
const ic=(key,size=24)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+graphics[key]+'</svg>',
btn=(act,html,cl='',dis=false)=>'<button data-do="'+act+'" class="'+cl+'" '+(dis?'disabled':'')+'>'+html+'</button>',
ico=(act,key,name,cl='round')=>'<button data-do="'+act+'" class="'+cl+'" aria-label="'+name+'">'+ic(key)+'</button>',
meter=p=>'<span class="bar"><b style="width:'+clamp(p)*100+'%"></b></span>',
currency=(x,k='coin')=>ic(k,20)+' '+num(x),
wallet=()=>'<div class="wallet"><span>'+currency(db.coins)+'</span><span>'+currency(db.pearl,'gem')+'</span></div>',
navs=['shark','evolve','map','book','task'],names=['鲨鱼舱|Sharks','进化|Evolution','海图|Chart','图鉴|Codex','任务|Missions'];
function home(){
 const id=db.selected,s=Sharks[id],lv=level(id),q=ready();
 return '<header><a href="/#games" class="brand">'+ic('back',18)+ic('fin',32)+'<strong>GGB</strong><span>'+T('游戏大厅','LOBBY')+'</span></a><div class="line">'+wallet()+ico('audio',db.on?'on':'off',T('音效','Sound'))+ico('settings','settings',T('设置','Settings'))+'</div></header>'+
 '<section class="hero"><div class="gameLogo"><h1 aria-label="渊猎">渊猎</h1><div class="subtitle">UNDERTOW</div></div>'+
 '<div class="loadout">'+btn('shark',ic('shark',26)+'<strong>'+tx(s[0])+'</strong><small>LV. '+lv+'</small>'+ic('next',14),'equipped')+
 btn('mode',tx(modes[mode])+ic('next',14),'mode')+'</div>'+
 btn('start','<span>'+T('开始狩猎','HUNT NOW')+'</span>'+ic('go',30),'play')+'</section>'+
 '<footer><nav>'+navs.map((n,i)=>btn(n,ic(n,30)+'<span>'+tx(names[i])+'</span>'+(i===4&&q?'<em>'+q+'</em>':''))).join('')+'</nav><section class="highscore">'+ic('cup',22)+'<span>'+T('最高分','BEST')+'</span><strong>'+num(db.best)+'</strong></section></footer>'
}
function nameOfScene(){
 return ({settings:T('设置','Settings'),mode:T('狩猎模式','Game mode'),pause:T('已暂停','Paused'),result:T('狩猎报告','Dive report')})[scene]||tx(names[navs.indexOf(scene)]||'')
}
function shell(content,hint='',cl=''){
 return '<div class="panel '+cl+'"><header>'+ico('back','back',T('返回','Back'))+'<h2>'+nameOfScene()+'</h2>'+wallet()+'</header><div class="scroll">'+(hint?'<div class="hint">'+hint+'</div>':'')+content+'</div></div>'
}
function sharkPage(){
 const i=sharkView,s=Sharks[i],owned=db.owned.includes(i),lv=level(i),ready=eligible(i),allow=owned||ready&&db.coins>=s[7];
 const stats=[[T('咬合','Bite'),s[5],8],[T('速度','Speed'),s[4],370],[T('生命','Health'),s[6],290]];
 const action=owned?(i===db.selected?T('已出战','Equipped'):T('选择出战','Equip')):!ready?ic('lock',17)+T(' 尚未达成',' Locked'):s[7]?T('解锁  ','Unlock ')+currency(s[7]):T('免费领取','Claim shark');
 return shell('<div class="sharkMain"><div class="tank"><span class="eyebrow">N° '+String(i+1).padStart(2,'0')+' / 10  &nbsp; · &nbsp; LV. '+lv+'</span><canvas id="sharkCanvas"></canvas><div class="tcontrols">'+ico('prev','back',T('上一条','Previous'))+ico('next','next',T('下一条','Next'))+'</div>'+
 '<div class="swatches">'+['#548197','#e2ddd4','#152232'].map((col,j)=>btn('skin-'+j,'<i style="background:'+col+'"></i>'+(db.skins[i]===j?'✓':j?'Lv.'+(j===1?3:6):''),'swatch',!owned||j>0&&lv<(j===1?3:6))).join('')+'</div></div>'+
 '<div class="sharkStats"><h3>'+tx(s[0])+'</h3><h4>'+ic('shark',21)+tx(s[1])+'</h4><p>'+tx(s[2])+'</p>'+
 stats.map(([n,k,m])=>'<div class="stat">'+n+meter(k/m)+'<b>'+k+'</b></div>').join('')+
 '<div class="objective">'+(owned?('XP  '+db.xp[i]+(lv===10?'  MAX':' / '+(lv*lv*24))):tx(s[9])+'   '+Math.min(s[8](),s[10])+' / '+s[10])+'</div>'+btn('buy',action,'primary',!allow||i===db.selected)+'</div></div>'+
 '<div class="sharkRail">'+Sharks.map((q,j)=>btn('select-'+j,'<canvas width="190" height="110" data-shark="'+j+'"></canvas>'+(db.owned.includes(j)?'':ic('lock',14)),j===i?'chosen':'')).join('')+'</div>')
}
function evolution(){
 return shell('<div class="tileGrid">'+upgrade.map((n,i)=>{
  const k=db.up[i];return '<article><h3>'+ic(['shark','go','boost','heart'][i],28)+tx(n)+'</h3><p>'+tx(upDesc[i])+'</p><div class="ticks">'+Array.from({length:5},(_,j)=>'<i class="'+(j<k?'fill':'')+'"></i>').join('')+'</div>'+btn('upgrade-'+i,k===5?'MAX':T('升级  ','Upgrade ')+currency(price(i)),'primary',k===5||db.coins<price(i))+'</article>'
 }).join('')+'</div><article class="exchange"><span>'+currency(1,'gem')+'  →  '+currency(120)+'</span>'+btn('exchange',T('兑换金币','Exchange'),'secondary',!db.pearl)+'</article>',T('强化对所有鲨鱼永久生效。','Upgrades apply to every shark permanently.'))
}
function questPage(){
 return shell('<div class="list">'+quests.map(([n,value,max,money,pearl,label],i)=>{
  const got=db.quests.includes(i),v=Math.min(value(),max);
  return '<article class="row'+(got?' done':'')+'"><div><h4>'+tx(n)+'</h4><p>'+tx(label)+' &nbsp; '+v+' / '+max+'</p>'+meter(v/max)+'</div><aside>'+currency(money)+currency(pearl,'gem')+'</aside>'+btn('claim-'+i,got?'✓':v>=max?T('领取','Claim'):T('进行中','Active'),'secondary',got||v<max)+'</article>'
 }).join('')+'</div>',T('完成挑战可获得金币与珍珠。','Complete challenges to earn coins and pearls.'))
}
function bookPage(){
 return shell('<div class="tabs">'+[T('海洋生物','Wildlife')+' '+db.bio.length+'/16',T('深海首领','Bosses')+' '+db.boss.length+'/4'].map((a,i)=>btn('tab-'+i,a,tabIndex===i?'selected':'')).join('')+'</div>'+
 '<div class="codex">'+(tabIndex?lords:species).map((s,i)=>{
  const ok=(tabIndex?db.boss:db.bio).includes(i);return '<article class="'+(ok?'':'unknown')+'"><canvas width="400" height="166" data-species="'+i+'"></canvas><h4>'+tx(s)+'</h4><p>'+(tabIndex?tx(zones[[3,4,2,7][i]])+' · '+(ok?T('已击败','Defeated'):T('未击败','Alive')):T('捕食等级 ','Bite tier ')+needs[i]+(ok?'  ✓':''))+'</p>'+(tabIndex?btn('target-'+dens[i],T('标记位置','Track'),'secondary'):'')+'</article>'
 }).join('')+'</div>',T('用声呐扫描或捕食猎物，点亮图鉴。','Scan or eat prey to record each species.'))
}
function mapPage(){
 const playing=!!run;
 return shell((playing?btn('ping',ic('ping',20)+T('声呐扫描','Sonar scan')+(run.sonar?' · '+Math.ceil(run.sonar)+'s':''),'secondary scan',run.sonar>0):'')+'<div class="chart"><canvas id="chart" width="1800" height="466"></canvas></div><div class="legend"><span>● '+T('已发现','Explored')+' '+db.sites.length+'/17</span><span>◆ '+T('首领','Boss')+'</span><span>▲ '+T('当前位置','Position')+'</span><span style="color:#ffe9ad">━ '+T('泳滩','Beaches')+'</span></div>'+
 '<div class="siteGrid">'+Reef.sites.map((o,i)=>{
  const boss=dens.indexOf(i),seen=db.sites.includes(i);
  return btn('site-'+i,'<b>'+String(i+1).padStart(2,'0')+'</b><span>'+(db.en?o.en:o.zh)+'</span>'+(boss>=0?'<strong>◆</strong>':seen?'✓':''),(i===(playing?waypoint:spawn)?'chosen':'')+(seen?' seen':''))
 }).join('')+'</div>',playing?T('点地标切换导航。返回后跟随蓝绿色箭头。','Select a marker to toggle guidance. Follow the teal arrow.'):T('已发现的地标可以作为出发点，未发现的可设为目标。','Start at a known site or set a course for a new one.'))
}
function instructions(){
 return '<div class="instructions"><p>'+T('靠近猎物自动撕咬。橙标要冲刺才能吃，红标先避开。四秒没吃就会掉血，进食能恢复生命，连吃触发无敌狂猎。','Swim into prey to bite. Boost to eat amber targets and avoid red ones. Eat within four seconds to prevent hunger. Chain bites for frenzy.')+'</p><p>'+T('冲刺撞击首领，躲开红色攻击范围。趁首领力竭再次撕咬。巡逻艇和潜航器可用冲刺撞毁。','Ram bosses with boost. Dodge red attacks and bite exhausted bosses. Ram patrols to destroy them.')+'</p><p>'+(isTouch?T('推左下摇杆游动，轻推慢游，松手滑行。按住右下闪电键冲刺。海图里可用声呐找宝箱。','Use the left stick to swim. Push gently to slow down, release to glide. Hold the lightning button to boost. Scan for chests on the chart.'):T('鼠标或 WASD 游动，左键或空格冲刺。Q 声呐，M 海图，Esc 暂停。','Mouse / WASD to swim, click or Space to boost. Q sonar, M chart, Esc pause.'))+'</p></div>'
}
function settings(){
 return shell('<div class="list compact">'+[[T('音效与音乐','Audio'),'audio',db.on],[T('屏幕震动','Camera shake'),'shake',db.shake],[T('高画质','High quality'),'quality',db.quality],['语言 / Language','lang',db.en?'EN':'中文']].map(([n,a,v])=>'<article class="row">'+n+btn(a,typeof v==='string'?v:v?T('开','On'):T('关','Off'),'secondary')+'</article>').join('')+instructions()+'<p>'+ (noSave?T('浏览器禁止存档','Storage disabled'):T('进度自动保存在当前浏览器。','Progress saves in this browser.'))+'</p></div>')
}
function dialog(title,contents){
 return '<section class="veil"><div class="dialog"><div class="eyebrow">GGB &nbsp; / &nbsp; UNDERTOW</div><h2>'+title+'</h2>'+contents+'</div></section>'
}
function overlay(){
 const g=run;
 if(scene==='restore'){
  const old=checkpoint.state;
  return dialog(T('上次的狩猎','Unfinished dive'),'<h4 class="lastRun">'+tx(Sharks[old.id][0])+' · '+tx(zones[old.zone])+'</h4><p>'+num(old.score)+' '+T('分','pts')+' · '+Math.max(0,Math.floor(old.p.y/10))+'m</p>'+btn('continue',T('继续上次狩猎','Continue dive'),'primary')+btn('newrun',T('放弃本局，重新出发','Discard dive and start new'),'textbtn')+btn('back',T('返回','Back'),'textbtn'))
 }
 if(scene==='mode')return shell('<div class="list compact">'+modes.map((s,i)=>btn('choose-'+i,'<h3>'+tx(s)+(i===mode?'  ✓':'')+'</h3><p>'+[T('持续捕食维持生命，打完四大首领后仍可继续生存。','Feed to survive. Keep hunting after all four bosses fall.'),T('150 秒倒计时，争夺最高分。纪录 ','Race the 150s clock. Best ')+num(db.sprint),T('免疫伤害和饥饿，不累计战利品与进度。','No damage or hunger. No loot or progress.')][i]+'</p>',mode===i?'modeChoice chosen':'modeChoice')).join('')+'</div>');
 if(scene==='pause')return dialog(nameOfScene(),btn('resume',T('继续狩猎','Resume'),'primary')+'<div class="pair">'+btn('map',T('海图','Chart'),'secondary')+btn('settings',T('设置','Settings'),'secondary')+'</div>'+btn('leave',T('结算并返回','End dive'),'textbtn')+instructions());
 if(scene==='result'){
  const title=g.dead?T('狩猎结束','Dive over'):g.banked?T('征服深渊','Ocean conquered'):g.win?T('挑战完成','Time up'):T('返回海港','Back in port');
  return dialog(title,'<div class="scoreBig">'+num(g.score)+'</div><p>'+(g.record?T('新纪录 · ','New best · '):'')+(g.dead&&g.hit?T('死因 · ','Lost to ')+g.hit:tx(modes[mode]))+'</p>'+
   '<div class="report">'+[[T('捕食','Prey'),g.eaten],[T('最高连击','Chain'),g.best],[T('下潜','Depth'),g.depth+'m']].map(([k,v])=>'<span>'+k+'<b>'+v+'</b></span>').join('')+'</div>'+
   '<div class="gains">'+(record()?currency(g.coins)+currency(g.pearls,'gem'):T('自由探索不计入进度','Free dive • no rewards'))+'</div>'+btn('start',T('再次狩猎','Dive again'),'primary')+btn('home',T('返回海港','Return to port'),'textbtn'))
 }
}
function joystick(){
 if(!isTouch)return '';
 return '<div id="joystick" role="group" aria-label="'+T('游动摇杆','Swim joystick')+'"><i></i>'+
  '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="32" stroke="currentColor" stroke-dasharray="1 5.28" fill="none" opacity=".55"/>'+
  '<path fill="currentColor" d="M44 11 50 6 56 11 50 9Z M89 44 94 50 89 56 91 50Z M44 89 50 94 56 89 50 91Z M11 44 6 50 11 56 9 50Z"/></svg></div>'
}
function gameHud(){
 return '<div class="hud"><div class="vitals"><div class="profile">'+ic('shark',24)+'<b>'+tx(Sharks[run.id][0])+'</b><span id="tier"></span></div><div class="hp">'+ic('heart',14)+meter(1)+'</div><div class="stamina">'+ic('boost',14)+meter(1)+'</div><div id="rage"></div></div>'+
 '<div class="hudScore"><strong id="score">0</strong><span id="area"></span><div id="combo"></div></div>'+
 '<div class="hudBtns"><div class="tally">'+ic('coin',17)+'<span id="haul"></span><span id="timer"></span></div>'+ico('map','map',T('海图','Chart'))+ico('pause','pause',T('暂停','Pause'))+'</div><div id="bossbar"><strong></strong>'+meter(1)+'</div>'+
 joystick()+'<div id="touchHelp"></div><div class="actions">'+btn('boost',ic('boost',34)+'<small>'+(isTouch?T('冲刺','Boost'):'SPACE')+'</small>','act boost')+'</div></div>'
}
