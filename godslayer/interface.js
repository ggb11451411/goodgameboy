'use strict';
endings.push(['还铃|Return the bell','']);
const panel=$('ui'),icons={
 back:'M21 12H3m8-8-8 8 8 8',next:'M3 12h18m-8-8 8 8-8 8',cross:'M5 5l14 14M5 19 19 5',gear:'M12 2l3 3 5 1v4l2 3-3 3-1 4-5 1-4 1-3-4-4-2 1-5-1-4 5-2z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 book:'M12 6Q7 2 2 4V19Q7 17 12 21Q17 17 22 19V4Q17 2 12 6V21M5 8l4 1M15 9l4-1M5 12l4 1M15 13l4-1',
 soul:'M12 1 4 13 12 23 20 13Z M12 1v22 M4 13l8 3 8-3',
 sound:'M3 9h4l6-5v16l-6-5H3zM16 8q5 4 0 8M19 5q7 7 0 14',mute:'M3 9h4l6-5v16l-6-5H3zM16 9l6 6m0-6-6 6',
 dash:'M1 8h5L19 3 12 10h10L5 21l6-8H2M2 17h3',
 fire:'M12 1l3 5 5-2-1 6 4 2-4 3 1 6-5-2-3 4-3-4-5 2 1-6-4-3 4-2-1-6 5 2zM8 12l4-4 4 4-4 4z',
 0:'M3 21l5-5m-4-4 8 8m-6-6L17 3l5-1-1 5-11 11M4 20l-1-1-1 2 1 1z',
 1:'M2 22 16 8M12 8l3-4 7-2-2 7-4 3 1-5zM7 13l4 4',
 2:'M2 22 21 3m-6 0h6v6M3 6Q20 4 18 21L3 6Zm2-4 1 5M22 19l-5-1',
 3:'M3 21 17 7M10 3Q14 9 21 12Q21 16 15 20Q12 9 4 8Z M16 4l4 4',
 4:'M3 2l3 12 10 6L3 2Zm1 10 7-4M21 2l-3 12-10 6L21 2Zm-1 10-7-4',
 5:'M3 6h6l3 3 3-3h6v14l-6-1-3 3-3-3-6 1zM12 9v13M12 1v4M7 3l1 1M17 3l-1 1',
 6:'M4 15l-2-5 3-6h13l3 6-3 5v6H5zm0 0h14M9 4l-1 6m6-6v6m-9 0h14',
 7:'M4 22 16 2M6 4Q19 4 22 17Q17 9 4 9Z'
};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(icons[k]||k)+'"/></svg>';
const seal='<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="16"/><circle cx="30" cy="30" r="21"/>'+range(16).map(i=>'<path d="M30 6V'+(i%4?2:0)+'" transform="rotate('+i*22.5+' 30 30)"/>').join('')+'<path d="M30 4l6 22-6 18-6-18zM16 26h28M30 4v50M22 35l8-6 8 6"/></svg>';
const buttons=[],btn=(label,fn,cls='alt',off=false,attr='')=>'<button '+(off?'disabled ':'')+'class="'+cls+'" '+attr+' data-act="'+(buttons.push(fn)-1)+'">'+label+'</button>';
const backBtn=fn=>btn(icon('back')+L('返回|Back'),fn);
const goBtn=(s,f)=>btn(s+icon('next'),f,'primary');
const head=(s,k,f)=>'<header><div><div class="kicker">'+k+'</div><h2>'+s+'</h2></div>'+(f?backBtn(f):'')+'</header>';
const kicker=s=>'<div class="kicker">'+s+'</div>';
const center=(title,k,sub='')=>'<div class="choiceTitle">'+kicker(k)+'<h2>'+title+'</h2><p>'+sub+'</p></div>';
const footer=s=>'<footer>'+s+'</footer>';
const deck=(a,c='')=>'<div class="grid '+c+'">'+a.join('')+'</div>';
const block=s=>'<div class="slab">'+s+'</div>';
const pair=(a,b)=>'<div class="row">'+a+b+'</div>';
const small=s=>'<small>'+s+'</small>';
const para=s=>'<p>'+s+'</p>';
const option=(a,b,f,cls='')=>btn('<span>'+a+'</span><span class="gold">'+b+'</span>',f,'opt '+cls);
const title=s=>'<h3>'+s+'</h3>';
const cash=()=>L('余烬 |Ash ')+db.ash;
const hpText=()=>L('生命 |Life ')+Math.ceil(R.hp)+' / '+R.max+'　 ·　'+L('金币 |Gold ')+R.gold;
const scoreTime=n=>Math.floor(n/60)+':'+String(Math.floor(n)%60).padStart(2,0);
const saved=()=>!!db.run;
const mobile=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0;
document.body.classList.toggle('mobile',mobile);
$('embers').innerHTML=range(38).map(()=>'<i style="left:'+rand(95)+'%;animation-duration:'+(4+rand(10))+'s;animation-delay:-'+rand(14)+'s"></i>').join('');
let binding=-1,prev='',actionPointer={},padID=null,busy=false;
function clearInput(){held={};press={};pointer=null;stick={x:0,y:0};padID=null;actionPointer={};$('nub').style.transform='none'}
function page(name,body,width='',overlay=false){
 const y=name===mode&&['settings','legacy','shop','forge'].includes(name)?panel.scrollTop:0;
 if(mode==='battle')Mix.stop();
 mode=name;binding=-1;clearInput();buttons.length=0;
 const homePage=name==='home';
 $('hud').hidden=true;$('back').hidden=overlay;canvas.hidden=!overlay;$('embers').hidden=!homePage;
 document.documentElement.lang=en?'en':'zh-Hans';panel.className=homePage?'home':overlay?'battlePanel':'';
 panel.innerHTML=homePage?body():'<section class="box '+width+'">'+body()+'</section>';panel.scrollTop=y
}
panel.onclick=e=>{
 const el=e.target.closest('[data-act]');if(!el||el.disabled||busy)return;
 audioStart();if(mode!=='film')tone('ui');let f=buttons[Number(el.dataset.act)];if(f)f()
};
function toggleLang(){en=!en;db.lang=en?'en':'zh';save();home()}
function sound(){db.sound=!db.sound;if(!db.sound)Mix.stop();if(audio)master.gain.value=db.sound?.46:0;save();audioStart()}
function home(){
 const checkpoint=saved()?db.run.depth+(['gate','boss','shop'].includes(db.run.stage)?1:0):0;
 page('home',()=>'<div class="top"><a href="/">'+icon('back')+' GGB</a><div>'+
  btn(en?'中':'EN',toggleLang,'')+btn(icon(db.sound?'sound':'mute'),()=>{sound();home()},'',false,'aria-label="Audio"')+btn(icon('gear'),()=>settings(home),'',false,'aria-label="Settings"')+'</div></div>'+
  '<div class="title"><div class="sunmark">'+seal+'</div><h1>'+L('弑神录|GODSLAYER')+'</h1><div class="sub">'+L('第十三行  ·  还铃|THE THIRTEENTH LINE')+'</div><div class="menu">'+
  btn(icon(0)+(saved()?L('继续征途|Continue')+'  ·  '+numerals[Math.floor(checkpoint/8)]+' – '+(checkpoint%8+1):(db.won.includes(2)?L('归名之后|After the Roll'):L('踏上征途|Begin ascent'))),saved()?resume:forge,'primary')+
  btn(icon('soul')+L('烬火祭坛|Altar'),legacy)+btn(icon('book')+L('行刑手记|Journal'),journal)+
  '</div></div><div class="foot"><span class="crest">'+icon('fire')+'GOOD GAME BOY</span><a href="https://indieradar.games/games/godslayer" target="_blank" rel="noopener" style="display:flex;min-width:0;pointer-events:auto"><img src="https://indieradar.games/badges/spotted.svg" alt="Spotted on IndieRadar" width="320" height="86" style="width:min(132px,24vw,26vh);max-width:100%;height:auto"></a><span>'+L('轮回 |FALLS ')+String(db.deaths).padStart(2,'0')+'　·　'+cash()+'</span></div>')
}
function forge(){
 let w=db.weapon,f=db.form,a=arms[w];
 page('forge',()=>head(L('选择遗兵|Choose your relic'),'I   /   '+L('行刑人的武库|ARMORY'),home)+
 '<div class="armory">'+deck(arms.map((x,i)=>option(icon(i),L(x[0]),()=>{db.weapon=i;forge()},i===w?'active':'')),'two')+
 block(small(L(a[1])+'　/　'+L(a[8]))+title(L(a[11+f]))+para(L(a[2]))+'<div class="row">'+[0,1,2].map(i=>btn(L(a[11+i]),()=>{db.form=i;forge()},'alt '+(f===i?'active':''))).join('')+'</div>'+small(f?L(a[8+f]):L('原型 · 直击与战技伤害 +13%|Original · +13% weapon power')))+'</div>'+
 footer(btn('−',()=>{db.heat--;forge()},'alt',db.heat<=-1)+title(db.heat<0?L('余火 · 受伤减轻|Mercy · Reduced damage'):db.heat===0?L('标准|Standard'):L('苦修 |Penance ')+db.heat)+btn('+',()=>{db.heat++;forge()},'alt',db.heat>=Math.min(10,2+db.medals.length))+goBtn(L('启程|Embark'),intro)))
}
function guide(){
 const key=i=>keyName(db.bindings[i]);
 return '<div class="help">'+title(L('斩杀守门者，夺回六境|Defeat the keepers of six realms'))+
 para(mobile?L('拖动摇杆移动，按住大剑连续攻击，默认自动瞄准。左上小键施放战技，箭头闪避，日轮释放神怒。横屏视野更宽。|Drag the stick to move. Hold the large sword to strike. The upper left button casts your art. Dash with the arrow and unleash wrath with the sun. Turn sideways for a wider view.'):
 [0,2,1,3].map(key).join(' ')+' '+L('移动|Move')+'　'+key(4)+L(' / 左键长按连击| / Hold LMB to strike')+'　'+key(5)+' '+L('闪避|Dash')+'　'+key(6)+L(' / 右键战技| / RMB art')+'　'+key(7)+' '+L('神怒|Wrath')+'　'+key(8)+' '+L('暂停|Pause'))+
 para(L('红区亮起后闪避穿过攻击。完美闪避回怒并缩短战技冷却，接普攻增伤 48%。金条充满后释放神怒，清除飞弹、震击近敌并强化 4 秒。|Dash through a red attack as it lands to gain wrath and recharge your art. Strike after dashing for +48%. A full gold bar powers wrath, clearing shots and empowering you for 4s.'))+
 para((mobile?L('盾形键|Shield button'):key(9))+L(' · 金色攻击命中瞬间弹反，接攻击回锋。蓝弧挡正面，绕背、连段终击或弹反破架。红区用闪避。| · Parry amber hits on impact, then strike to riposte. Flank blue shields or break guard. Dash through red.'))+
 para(L('每境八关。优先击杀金色标记，打碎两枚血晶立即过关，闪避穿过发光符石可借用当地神力。精英房给印记，攒够三枚可在第四境末段寻找暗门。每关自动保存，死亡后只保留余烬、手记与永久强化。|Eight rooms per realm. Hunt marked foes, destroy both crystals to win and dash through glowing runes to invoke their power. Earn three elite seals to seek a hidden door late in realm IV. Saves at room boundaries. Ash, records and altar upgrades survive death.'))+'</div>'
}
function intro(){
 page('intro',()=>head(L(db.won.includes(2)?'归名之后|After the Roll':'棺中人|The coffin'),L('第十三行  /  序|PROLOGUE'),forge)+
 scene(1,L('守墓童|Grave child'),prologue(),L('你从棺中坐起。墙上的祭册只有十二行，背面却有一行小字。谁记得他们，谁就接替我。|You sit up. Twelve names on the ledger. On the back, a thirteenth line. Whoever remembers them shall take my place.'))+
 para(mobile?L('拖动摇杆移动，按住剑攻击。金光按盾反击，红区用箭头闪避。|Move with the stick. Hold the sword. Parry gold with the shield, dash through red.'):
  [0,2,1,3].map(i=>keyName(db.bindings[i])).join(' ')+' '+L('移动|Move')+' · '+keyName(db.bindings[4])+' '+L('攻击|Strike')+' · '+keyName(db.bindings[9])+' '+L('弹反|Parry')+' · '+keyName(db.bindings[5])+' '+L('闪避|Dash'))+'<details><summary>'+L('战斗与探索|Combat and exploration')+'</summary>'+guide()+'</details>'+
 footer(goBtn(L('展开六境舆图|Open atlas'),newRun)),'narrow')
}
function newRun(){
 const life=120+rank(0)*6;
 R={exclusive:true,w:db.weapon,f:db.form,heat:db.heat,depth:0,hp:life,max:life,u:0,shield:0,gifts:{},armor:0,str:0,speed:0,faith:0,move:0,skill:0,crit:.11,critPower:0,haste:0,gold:25,rerolls:1+rank(6),kills:0,record:0,lives:db.heat<0?2:0,seals:0,secret:false,seconds:0,used:[0],risk:false,plan:0,task:0,bid:-1,waves:1,earned:0,people:[],stage:'chart',peak:0};
 initStory();fillAtlas();commitRun();gates()
}
function commitRun(){db.run=clone(R);save()}
function resume(){
 R=clone(db.run);initStory();fillAtlas();Z=Math.floor(R.depth/8);S=R.depth%8;hero=arms[R.w];
 ({battle:enter,gift:gifts,school,chart:gates,gate:gates,person:meeting,reply:response,camp,letter:readLetter,shop,boss:bossGate,ending})[R.stage]()
}
async function enter(){
 busy=true;
 if(!loaded)page('loading',()=>center(L('正在点燃烛火…|Lighting the candles…'),'GODSLAYER'));
 await ready;busy=false;
 if(!loaded){page('error',()=>center(L('场景加载失败|Scene unavailable'),'GGB')+footer(goBtn(L('重新加载|Reload'),()=>location.reload())));return}
 setup();battle()
}
function battle(){
 clearInput();buttons.length=0;mode='battle';panel.innerHTML='';canvas.hidden=false;$('back').hidden=true;$('embers').hidden=true;
 $('hud').hidden=false;$('hud').classList.toggle('left',db.left&&mobile);
 $('chart').innerHTML=icon(mapIcon);$('chart').title=L('地图|Map')+' · M';
 $('actions').innerHTML=[7,6,9,5,4].map(i=>'<button class="skill" id="a'+i+'" data-key="'+i+'" aria-label="'+L(actionNames[i])+'">'+icon([null,null,null,null,0,'dash',R.w===0?'M2 9l8-7-3 7 3 3-8 9 3-8zM13 9l8-7-3 7 3 3-8 9 3-8z':R.w,'fire',null,'M12 2l9 4v6q0 5-9 10-9-5-9-10V6zM7 12h10m-5-5v10'][i])+'<b></b><em>'+keyName(db.bindings[i])+'</em></button>').join('');
 $('tutorial').textContent='';
  prev='';draw();if(!running){last=performance.now();running=true;requestAnimationFrame(anim)}
}
let nextHud=0;
function hud(){
 if(prev&&clock<nextHud)return;
 nextHud=clock+.05;fieldVoice();
 const h=Math.ceil(R.hp)+' / '+R.max+(P.shield>0?'  ◈ '+P.shield:'')+(R.lives?'  ✦ '+R.lives:'');
 if($('healthtext').textContent!==h)$('healthtext').textContent=h;
 $('hp').style.transform='scaleX('+R.hp/R.max+')';$('wr').style.transform='scaleX('+P.u/100+')';
 let a='<b>'+numerals[Z]+' · '+(S+1)+'　'+L(realms[Z])+'</b><br>'+(boss?(trial?L(trial.desc):L(boss.name)+(boss.phase?'  II':'')):objective());
 if(a!==prev){$('progress').innerHTML=a;prev=a}
 const advice=R.depth===0&&elapsed<10?(mobile?L('金光按盾，再按攻击  ·  红区闪避|Gold → shield → strike  ·  Red → dash'):keyName(db.bindings[9])+L(' 弹反金光  ·  红区闪避| parries gold  ·  Dash through red')):
  R.task===6?L('在金圈内停留 2.6 秒|Hold the marked circle for 2.6s'):R.task===7?L('赶走钟边的敌人，靠近金圈|Clear nearby enemies, approach the bell'):R.task===5?L('向灯台闪避，按顺序点亮|Dash through each lamp in order'):R.depth<3&&foes.some(e=>e.blocker)?L('蓝盾挡正面，绕后或弹反|Blue shield · flank or parry'):'';
 const hint=P.reply>0?L('攻击  ·  回锋|Strike to riposte'):advice;
 if($('tutorial').textContent!==hint)$('tutorial').textContent=hint;
 for(let i of [4,5,6,7,9]){
  let el=$('a'+i),n=i===9?P.parryCD:i===5?P.dashCD:i===6?P.art:i===7&&P.u<100?Math.max(1,100-P.u):0;
  let text=n>0?i===7?Math.floor(P.u)+'%':n.toFixed(1):'';
  if(el.children[1].textContent!==text)el.children[1].textContent=text;
  el.classList.toggle('dim',n>0);el.classList.toggle('hot',i===7&&n<=0||i===9&&(P.guardTime>0||P.bank)||i===4&&P.reply>0);el.classList.toggle('down',!!held[i])
 }
}
function legacy(){
 page('legacy',()=>head(L('烬火祭坛|Altar of ash'),cash()+'   /   '+L('永久强化|PERMANENT'),home)+
 para(saved()?L('本次征途已存档。结束征途后可强化。|Your ascent is saved. Spend ash between runs.'):L('死亡不会夺走余烬。每项可强化五次。|Ash survives death. Five ranks per blessing.'))+
 deck(legacies.map(([n,d],i)=>{let cost=5+rank(i)*5;
 return btn('<div>'+title(L(n)+' · '+rank(i)+'/5')+para(L(d))+'</div>'+small(rank(i)===5?'MAX':'◆ '+cost),()=>{db.ash-=cost;db.ranks[i]++;save();legacy()},'opt',!!db.run||rank(i)===5||db.ash<cost)}),'two'),'narrow')
}
function archive(){
 page('archive',()=>head(L('神火图鉴|Codex'),db.discover.length+' / 180   ·   '+L('已取得|COLLECTED'),journal)+
  para(L('赐福由十种神力与十五种触发方式组合。取得两种相契神力后，双神赐福有机会出现。|Ten powers combine with fifteen triggers. Compatible schools can offer a duo blessing once you own both.'))+
  deck(db.discover.map(i=>{let a=giftInfo(i);return block(small(a.type)+title(a.name)+para(a.when+' · '+a.what))}))+
  title(L('击杀记录|Vanquished')+'　'+db.codex.length+' / 58')+
  '<div class="inv">'+db.codex.map(k=>'<span>'+L((k[0]==='e'?elites:hosts)[Number(k.slice(1))][0])+'</span>').join('')+'</div>'+
  title(L('通关遗兵|Relic victories')+'　'+db.medals.length+' / 24')+
  '<div class="inv">'+db.medals.map(k=>{let [w,f]=k.split('-');return '<span>'+icon(w)+L(arms[w][11+Number(f)])+'</span>'}).join('')+'</div>'+
  title(L('最近的轮回|Recent ascents'))+db.log.map(x=>para(L(arms[x.w][11+x.f])+'　'+(x.end<0?L('倒在第 |Fell in room ')+(x.d+1):L(endings[x.end][0]))+'　 /　'+scoreTime(x.time)+'　 /　'+L('最高一击 |Peak hit ')+x.peak)).join('')+footer(backBtn(journal)))
}
function recordEnd(end){
 db.log.unshift({w:R.w,f:R.f,end,d:R.depth,time:R.seconds,peak:R.peak});db.log=db.log.slice(0,12)
}
function journal(){
 page('journal',()=>head(L('行刑手记|Journal'),'GODSLAYER　 /　'+L('最远房间 |BEST ROOM ')+db.best+' / 48',home)+
 btn(L('守门者残影 · 放映与试战|Memories · Watch or rehearse')+icon('next'),Cinema.library,'primary')+block(title(L('遗痕|Remains'))+para(L('守门者|Keepers')+' '+db.entries.length+'/13　 ·　'+L('相识|Met')+' '+db.rescued.length+'/12　 ·　'+L('结局|Endings')+' '+db.won.length+'/4')+para(db.won.map(i=>L(endings[i][0])).join('　'))+pair(btn(L('神火图鉴与战绩|Codex & records')+icon('next'),archive),btn(L('同行者与约定|Promises'),()=>logbook(journal,true))))+
 deck(realms.map((x,i)=>block(small(numerals[i]) +title(L(x))+para([i*2,i*2+1].map(j=>db.entries.includes(j)?'✦ '+L(bosses[j][0]):'— — —').join('<br>')))))+
 guide()+footer((saved()?btn(L('放弃征途|Abandon ascent'),()=>confirmQuit(journal)):btn(L('选择遗兵|Armory'),forge))+backBtn(home)))
}
const actionNames=['向上|Up','向下|Down','向左|Left','向右|Right','攻击|Strike','闪避|Dash','战技|Art','神怒|Wrath','暂停|Pause','弹反|Parry'];
function keyName(code){return code.replace('Key','').replace('Digit','').replace('Arrow','').replace('Escape','Esc')}
let settingsBack;
function settings(back=settingsBack){
 settingsBack=back;
 const toggle=(s,k,f=()=>{})=>option(L(s),db[k]?L('开|On'):L('关|Off'),()=>{db[k]=!db[k];f();save();settings()});
 page('settings',()=>head(L('设置|Settings'),'GODSLAYER',back)+deck([
 option(L('声音|Audio'),db.sound?L('开|On'):L('关|Off'),()=>{sound();settings()}),toggle('镜头震动|Screen shake','shake'),
 toggle('左手操作|Left-handed','left'),toggle('自动瞄准|Auto-aim','auto'),
 option(L('画质|Graphics'),L(['自动|Auto','原生|Native','省电|Saver'][db.quality]),()=>{db.quality=(db.quality+1)%3;frame.reset();resize();save();settings()}),
 option('Language',en?'English':'简体中文',()=>{en=!en;db.lang=en?'en':'zh';save();settings()})],'two bind')+
 title(L('按键自定|Key bindings'))+deck(actionNames.map((s,i)=>option(L(s),keyName(db.bindings[i]),()=>{binding=i;$('listen').textContent=L('请按下新键…|Press a new key…')})),'bind')+
 '<p id="listen">'+L('点击动作后按下新键，重复的按键将互换。|Select an action and press a key. Duplicate bindings will swap.')+'</p>'+
 footer(btn(L('恢复默认按键|Reset bindings'),()=>{db.bindings=[...defaults];save();settings()})+backBtn(back)),'narrow')
}

function giftInfo(i){
 const god=i%10,r=Math.floor(i/10),a=schools[god],b=schools[(god+1+r-15)%10],duo=r>=15,k=r-15;
 return {name:L(a[0])+' · '+L(duo?b[0]:rites[r][0]),color:duo?'#ffda87':a[1],path:a[3],
 type:duo?L('双神|Duo')+' '+L(accords[k]):L('神赐|Blessing')+'  × '+rites[r][3].toFixed(2),
 when:L(duo?vows[k]:rites[r][1]),what:L(a[2])+(duo?' ＋ '+L(b[2]):'')}
}
function replacement(i){
 if(!R.exclusive)return null;
 return Object.keys(R.gifts).map(Number).find(j=>i!==j&&Math.floor(i/10)===Math.floor(j/10))
}
function roll(){
 let own=Object.keys(R.gifts).map(Number),seen=own.filter(i=>i<150).map(i=>i%10);
 let pool=range(150).filter(i=>(R.gifts[i]||0)<3&&(R.depth>=4||[0,1,2,3,4,5,10,13].includes(Math.floor(i/10))));
 let pairs=range(30).map(i=>i+150).filter(i=>!R.gifts[i]&&seen.includes(i%10)&&seen.includes((i%10+1+Math.floor((i-150)/10))%10));
 let pick1=choose(pool.filter(i=>i%10===R.god))??choose(pool);
 let pick2=pairs.length&&(R.bid>=0||Math.random()<.14)?choose(pairs):choose(pool.filter(i=>i!==pick1));
 const preferred=pool.filter(i=>i!==pick1&&i!==pick2&&(R.gifts[i]||replacement(i)==null));
 let pick3=choose(preferred.filter(i=>R.gifts[i]))??choose(preferred)??choose(pool.filter(i=>i!==pick1&&i!==pick2&&(!seen.length||seen.includes(i%10))))??choose(pool.filter(i=>i!==pick1&&i!==pick2));
 R.offers=[pick1,pick2,pick3];commitRun()
}
function gifts(){
 page('gift',()=>center(L('窃取神火|Steal the flame'),numerals[Z]+' – '+(S+1)+'   /   '+L(R.bid>=0||R.depth===29&&R.secret?'余音|AFTERMATH':'肃清|CLEARED')+'   ·   '+cash(),hpText())+
 (R.depth%4===3||R.depth===29&&R.secret?'':Fragments.line())+
 (R.exclusive?'<div class="giftTip">'+L('同种触发只留一份，双神赐福独立计算。|One boon per trigger. Duo powers use their own slots.')+'</div>':'')+deck(R.offers.map(i=>{let a=giftInfo(i),old=replacement(i);return btn(icon(a.path)+small(a.type)+title(a.name)+'<span>'+a.when+'</span>'+para(a.what)+
 '<small class="stamp">'+(old!=null?L('替换 |Replace ')+giftInfo(old).name:R.gifts[i]?L('强化 · 效力 +65%|Upgrade · +65% power'):i>=150?L('双重触发 · ×1.65|Both effects · ×1.65'):L('取得赐福|Claim blessing'))+'　→</small>',()=>{
  if(old!=null)delete R.gifts[old];R.gifts[i]=(R.gifts[i]||0)+1;unique(db.discover,i);afterGift()
 },'card',false,'style="--c:'+a.color+'"')}))+
 footer(btn(L('重掷|Reroll')+' · '+R.rerolls,()=>{R.rerolls--;roll();gifts()},'alt',!R.rerolls)+btn(R.hp>=R.max?L('放弃赐福，金币 +18|Skip for 18 gold'):L('放弃赐福，回复 26|Skip to heal 26'),()=>{if(R.hp>=R.max)R.gold+=18;else heal(26);afterGift()})),'',true)
}
function unique(a,i){if(!a.includes(i))a.push(i)}
function finishRoom(){
 if(rehearsal){Cinema.conclude(R.hp>0);return}
 if(R.hp<=0){defeat();return}
 let ash=(R.bid>=0?7:R.risk?4:2)+Math.max(0,R.heat);
 db.best=Math.max(db.best,R.depth+1);db.ash+=ash;R.earned+=ash;
 R.shield=P.shield;R.u=P.u;R.peak=Math.max(R.peak,bestHit);
 heal((R.bid>=0?18:3)+rank(2)+(R.roots?4:0));
 if(R.risk){R.seals++;R.gold+=20}
 const keeper=R.bid;
 if(keeper>=0){unique(db.entries,keeper);R.rerolls++;Fragments.set(keeper)}
 if(R.bid===12){R.secret=true;R.lives++;R.critPower+=.45;R.bid=-1}
 Fragments.rememberRoom();
 if(R.reward===1)heal(16);
 if(R.reward===2)R.gold+=42;
 if(R.reward===3){R.max+=6;heal(6)}
 if(R.depth===0&&R.style==null){R.stage='school';commitRun();school();return}
 R.stage=R.depth===47?'ending':'gift';
 if(R.stage==='ending')commitRun();else roll();
 const next=R.stage==='ending'?ending:gifts;
 if(keeper>=0)Cinema.play(keeper,true,next,R.fates[keeper]);else next()
}
function afterGift(){
 if(S===1||S===5){R.stage='person';commitRun();meeting()}
 else if(S===2||S===6){R.stage='shop';R.paid=[];commitRun();shop()}
 else makeGates()
}
const goods=[
 ['泉水|Spring water','恢复 48 生命|Heal 48',27,()=>heal(48)],
 ['狼牙|Fang','暴击率 +5%|Crit +5%',55,()=>R.crit+=.05],
 ['龙鳞|Scale','护盾 +36|Ward +36',48,()=>R.shield=Math.min(60,R.shield+36)],
 ['鹰羽|Plume','攻速 +8%（上限 58%），移速 +3%|Attack speed +8% (cap 58%), move +3%',68,()=>{R.speed=Math.min(.58,R.speed+.08);R.move+=.03}],
 ['残星|Stardust','战技冷却 −5%（上限 35%），威力 +9%|Art cooldown −5% (cap 35%), power +9%',65,()=>{R.haste=Math.min(.35,R.haste+.05);R.skill+=.09}],
 ['代死偶|Effigy','致死时复活一次|Revive once',145,()=>R.lives++]
];
function shop(){
 page('shop',()=>center(L('烛下交易|Candle market'),L('守门者在前方|KEEPER AHEAD'),hpText()+'　 ·　'+L('复活 |Revives ')+R.lives)+
 deck(goods.map(([n,d,c,f],i)=>btn(title(L(n))+para(L(d))+small(R.paid.includes(i)?L('已购|Sold'):'◈ '+c),()=>{R.gold-=c;f();R.paid.push(i);commitRun();shop()},'card',R.gold<c||R.paid.includes(i)||i===0&&R.hp===R.max||i===2&&R.shield===60||i===4&&R.haste>=.34||i===3&&R.speed>=.58)))+
 footer(goBtn(L('前往门前|Face the keeper'),()=>{R.stage='boss';commitRun();bossGate()})))
}
function bossGate(){
 if(!loaded){page('loading',()=>center(L('正在点燃烛火…|Lighting the candles…'),'GODSLAYER'));ready.then(()=>loaded?bossGate():page('error',()=>goBtn(L('重新加载|Reload'),()=>location.reload())));return}
 let d=R.depth+1,o=stageRoutes(d)[0],i=o.bid,b=bosses[i];
 DuelArt.load(i);
 Cinema.warm(i);
 page('boss',()=>center(L(b[0]),L(realms[Z])+'   /   '+L('守门者|KEEPER'),hpText())+
 '<div class="bossArt"><div class="region z'+Z+'"></div><img alt="" src="'+(sprites[keeperFrame(i)]||sprites[b[1]]).toDataURL()+'"></div>'+
 '<div class="quote">'+L(vignettes[i].trail[2])+'</div>'+para(L(b[4]))+para(L('二阶段 · |Phase II · ')+L(wardBook[i][1]))+
 footer(btn(icon(mapIcon)+L('地图|Atlas'),()=>drawChart(Z,d,null,bossGate))+goBtn(L('推开大门|Enter'),()=>followRoad(o,d))),'narrow')
}
function stats(){
 return block(title(L(hero[11+R.f])+'　 ·　'+L('第 |Room ')+(R.depth+1)+' / 48')+para(L('击杀 |Kills ')+R.kills+'　 ·　'+L('最高连击 |Best chain ')+R.record+'　 ·　'+L('战斗时间 |Combat ')+scoreTime(R.seconds)+'　 ·　'+L('本轮余烬 |Ash earned ')+R.earned+'　 ·　'+L('弹反 |Parries ')+R.parries+'　 ·　'+L('破架 |Breaks ')+R.breaks))
}
function defeat(){
 R.peak=Math.max(R.peak,bestHit);recordEnd(-1);db.deaths++;db.ash+=2;R.earned+=2;db.run=null;save();
 page('dead',()=>center(L('此身成烬|Reduced to ash'),L(realms[Z])+'   /   '+L('轮回 |FALL ')+db.deaths)+
 scene(1,L('守墓童|Grave child'),prologue(true),L('最后一击  ·  |Last blow · ')+(R.fallenTo?L(R.fallenTo):L(omens[Z])))+stats()+
 footer(backBtn(home)+btn(L('烬火祭坛|Altar'),legacy)+goBtn(L('再战|Retry'),newRun)),'narrow',true)
}
function ending(){
 page('ending',()=>center(L('王座空悬|An empty throne'),'VI   /   EPILOGUE')+
  (R.fates?.[11]!=null?Fragments.line(vignettes[11].trace[R.fates[11]]):'')+
  scene(1,L('守墓童|Grave child'),L(remember()?'你叫了那么多人来。那我数到三，咱们一起念。|You brought so many people. On three, let us read together.':'我等了你好久。这回，你还要我替你记住什么？|I waited so long. What must I remember for you this time?'))+
  deck(['戴上日冕|Wear the crown','斩断日轮|Break the sun','摘下头盔|Lift the helm','让众人接唱|Let them answer'].map((s,i)=>{
   const off=i===2&&!R.secret||i===3&&!remember();
   return btn(small(numerals[i])+title(L(s))+para(off?L(i===2?'在第四境击败镜像|Defeat the reflection in IV':demand):L(endings[i][0])),()=>{
    recordEnd(i);unique(db.won,i);unique(db.medals,R.w+'-'+R.f);db.run=null;save();tone('win');
    page('won',()=>center(L(endings[i][0]),'FIN   /   '+numerals[i])+epilogue(i)+stats()+
     footer(btn(icon('book')+L('本轮行记|Your trail'),()=>logbook(home))+goBtn(L('返回祭坛|Return'),home)),'narrow')
   },'card',off)
  }),'two')+stats(),'narrow')
}
function pause(){
 if(rehearsal&&mode==='battle'){Cinema.stop();return}
 if(mode!=='battle'&&mode!=='settings'&&mode!=='confirm'&&mode!=='guide'&&mode!=='chartView'&&mode!=='storyLog')return;
 page('pause',()=>head(L('暂歇|Paused'),L(realms[Z])+'　/　'+hpText())+
 pair(goBtn(L('继续|Resume'),battle),btn(icon(mapIcon)+L('六境舆图|Atlas'),()=>drawChart(Z,R.depth,null,pause))+btn(icon('book')+L('行记|Log'),()=>logbook(pause))+btn(icon('gear')+L('设置|Settings'),()=>settings(pause)))+
 '<div class="help">'+title(L(hero[11+R.f])+'　·　'+L(hero[8]))+para(L(hero[2]))+(R.style==null?'':para(L(styles[R.w][R.style][0])+'　·　'+L(styles[R.w][R.style][1])))+
 para(L('暴击 |Crit ')+Math.round((R.crit+.02*rank(3))*100)+'%　 ·　'+L('复活 |Revives ')+R.lives+'　 ·　'+L('印记 |Seals ')+R.seals+'　 ·　'+scoreTime(R.seconds))+'</div>'+
 '<div class="inv">'+Object.entries(R.gifts).map(([k,v])=>{let info=giftInfo(+k);return '<span style="color:'+info.color+'">'+icon(info.path)+info.name+' ×'+v+' · '+info.when+'</span>'}).join('')+'</div>'+
 para(L('离开后从本房间起点继续。|Leaving resumes at room entry.'))+
 footer(btn(L('玩法|Controls'),()=>page('guide',()=>guide()+footer(backBtn(pause)),'narrow'))+btn(L('保存并退出|Save & exit'),home)+btn(L('放弃征途|Abandon'),()=>confirmQuit(pause))),'narrow',true)
}
function confirmQuit(back){
 page('confirm',()=>center(L('放弃本次征途？|Abandon this ascent?'),cash(),L('本轮赐福和房间进度会丢失，永久强化和余烬保留。|Room progress and blessings will be lost. Keep your ash and permanent upgrades.'))+footer(backBtn(back)+btn(L('确认放弃|Abandon'),()=>{db.run=null;save();home()})),'narrow')
}
function keydown(e){
 if(mode==='film'){Cinema.keys(e);return}
 if(binding>=0){
  e.preventDefault();if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||!e.code)return;
  let before=db.bindings.indexOf(e.code);if(before>=0)db.bindings[before]=db.bindings[binding];
  db.bindings[binding]=e.code;binding=-1;save();settings();return
 }
 if(mode==='chartView'&&panel.querySelector('.mapTitle .alt')&&(e.code==='Escape'||(e.code==='KeyM'&&!db.bindings.includes('KeyM')))&&!e.repeat){e.preventDefault();panel.querySelector('.mapTitle .alt').click();return}
 if(mode==='pause'&&e.code===db.bindings[8]&&!e.repeat){battle();return}
 if(mode!=='battle')return;
 let i=db.bindings.indexOf(e.code);if(i<0&&e.code==='KeyM'&&!e.repeat){atlasPause();return}if(i<0)return;e.preventDefault();if(e.repeat)return;
 if(i===8){pause();return}held[i]=true;press[i]=.18
}
addEventListener('keydown',keydown);
addEventListener('keyup',e=>{held[db.bindings.indexOf(e.code)]=false});
function updatePad(e){
 let box=$('pad').getBoundingClientRect(),x=e.clientX-box.x-box.width/2,y=e.clientY-box.y-box.height/2,r=box.width*.38,d=Math.max(Math.hypot(x,y),r);
 stick={x:x/d,y:y/d};$('nub').style.transform='translate('+stick.x*r+'px,'+stick.y*r+'px)'
}
$('pause').onclick=pause;$('chart').onclick=atlasPause;
$('touch').onpointerdown=e=>{padID=e.pointerId;e.currentTarget.setPointerCapture(padID);updatePad(e)};
$('actions').onpointerdown=e=>{
 let b=e.target.closest('button');if(!b)return;e.preventDefault();let k=+b.dataset.key;
 b.setPointerCapture(e.pointerId);held[k]=true;press[k]=.22;actionPointer[e.pointerId]=k
};
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerdown=e=>{
 if(mode!=='battle'||e.pointerType==='touch')return;
 let k=e.button===2?6:4;pointer={x:(e.clientX-ox)/scale,y:(e.clientY-oy)/scale};
 press[k]=.19;held[k]=true;actionPointer[e.pointerId]=k
};
addEventListener('pointermove',e=>{
 if(mode!=='battle')return;
 if(e.pointerId===padID)updatePad(e);
 if(e.pointerType==='mouse')pointer={x:(e.clientX-ox)/scale,y:(e.clientY-oy)/scale}
});
function release(e){
 if(padID===e.pointerId){stick={x:0,y:0};$('nub').style.transform='none';padID=null}
 if(e.pointerType==='mouse'){held[4]=!!(e.buttons&1);held[6]=!!(e.buttons&2)}
 else held[actionPointer[e.pointerId]]=false;
 delete actionPointer[e.pointerId]
}
for(let t of ['pointerup','pointercancel'])addEventListener(t,release);
function interrupt(){if(mode==='battle')pause();else if(mode==='film')Cinema.suspend()}
addEventListener('blur',interrupt);document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt()});
for(let n of ['gesturestart','gesturechange','gestureend'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});
let last=0;
function anim(ms){
 let real=(ms-last)/1000;last=ms;
 if(mode==='battle'){
  if(db.quality===0&&frame.sample(Math.min(real,.24)))resize();
  let step=Math.min(.115,real);clock+=step;
  while(step>0){let dt=Math.min(.01667,step);tick(dt);step-=dt}
  if(mode==='battle'){draw();score()}
 }
 if(mode==='battle')requestAnimationFrame(anim);else running=false
}
let running=false;
const directReel=query.get('reel');
if(directReel==='mother')Cinema.show(1);
else if(directReel==='all')Cinema.library();
else home();
