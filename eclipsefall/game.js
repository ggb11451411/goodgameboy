import {tr} from './pilgrimage.js?v=hearth10'
import {ledger,trophy} from './trophies.js?v=vow9'
import {atlas as drawAtlas} from './atlas.js?v=vow9'
const ggbT = globalThis.GGB?.t ?? (text => text);
import {init,fresh,lands,weapons,rings,names,angle,diff,dist,clamp,unblock} from './world.js?v=hearth10'
import {view} from './view.js?v=hearth10&perf=1'
import {score,sound,sfx,suspendAudio} from './sound.js?v=vow9'
const $=id=>document.getElementById(id),show=(id,v=true)=>{const el=$(id);if(el.hidden!==!v)el.hidden=!v},txt=(id,x)=>{if($(id).textContent!==String(x))$(id).textContent=x}
const key='ggb.eclipsefall.1',menu=$('card'),opening=$('opening'),touch=matchMedia('(pointer:coarse)').matches
let volatile=false
function load(k){try{return JSON.parse((window.GGBCloud?.store||localStorage).getItem(k))}catch{return null}}
function put(k,v){try{(window.GGBCloud?.store||localStorage).setItem(k,JSON.stringify(v))}catch{volatile=true}}
if(window.GGBCloud?.active)await window.GGBCloud.ready;
let S=load(key),cfg={sound:true,shake:true,quality:1,assist:true,...load(key+'.prefs')},g,V,back=null,deadTime=0,bannerEnd=0,toastEnd=0,prev=performance.now(),lastStep=0,saving=0,mode='home',over=0
if(S&&S.zone===0&&!S.stage&&S.checkpoint===0&&!S.kills&&!S.lost)S.checkpoint=24
const prefs=()=>{put(key+'.prefs',cfg);$('sound').querySelector('use').setAttribute('href',cfg.sound?'#audio':'#muted')}
const save=()=>{if(S){put(key,S);if(volatile)toast(ggbT('浏览器存储不可用 · 进度只在本页保留'))}}
const level=()=>1+S.level.reduce((a,b)=>a+b,0),cost=()=>62+level()*23
const toast=(s,d=2)=>{txt('toast',s);$('toast').style.opacity=1;toastEnd=performance.now()+d*1000}
const banner=(a,b,d=2.45)=>{$('banner').innerHTML=a+'<small>'+b+'</small>';$('banner').style.opacity=1;bannerEnd=performance.now()+d*1000}
const pressed=new Set()
let rollDown=null
const mainButton=document.querySelector('[data-key=attack]')
function releaseRoll(cancel=false){
 const held=rollDown;rollDown=null
 if(held&&!cancel&&!held.sprinted&&g?.active&&!g.down&&!held.spent)g.queue('dodge')
}
let stick=[0,0],drag=null,padId=null,padKey={},padAngle=0,padStrength=0
function clear(){releaseRoll(true);if(document.pointerLockElement)document.exitPointerLock();pressed.clear();stick=[0,0];padId=null;drag=null;padStrength=0;padKey={};$('pad').firstElementChild.style.transform='';if(g){g.queued='';g.followRoll=g.guard=false}}
function modal(title,body,buttons,cancel){
 suspendAudio(true);clear();if(g)g.active=false
 show('modal');menu.innerHTML='<h2>'+title+'</h2>'+body;back=cancel
 for(const row of buttons){
   let target=menu,arr=[row]
   if(Array.isArray(row[0])){target=document.createElement('div');target.className='row';menu.appendChild(target);arr=row}
   for(const [name,fn,style] of arr){
     const b=document.createElement('button');b.innerHTML=name;b.className=style||'';b.disabled=!fn;b.onclick=()=>{sfx('click');fn?.()};target.appendChild(b)
   }
 }
 menu.scrollTop=0
}
function close(){
 suspendAudio(!g);show('modal',false);back=null;clear();prev=performance.now();if(g)g.active=true
}
function home(){
 if(g){save();V.dispose();V=null;g=null}
 mode='home';close();document.body.classList.remove('play');show('hud',false);show('opening')
 show('resume',!!S);txt('resume',S?.ending?ggbT('结局与续作'):ggbT('继续旅程'));txt('start',S?ggbT('新的旅程'):ggbT('开始游戏'))
 txt('summary',S?lands[S.zone][0]+ggbT('　·　等级 ')+level()+ggbT('　·　第 ')+(S.ng+1)+ggbT(' 周目'):'')
 show('pauseBtn',false);show('atlas',false)
}
function help(cancel){
 modal(ggbT('操作指南'),ggbT('<p>前两境需击败 ◆ 执印者。此后留意机关、碑文和门闩，迷路时可查看暂停菜单里的旅途手记。击败首领后，场内会燃起余火并记录复活点。击败守钟人后，也可以在钟旁休整。首领誓物永久生效。地图可点楼梯换层。</p><dl><dt>移动 / 疾跑</dt><dd>WASD / 长按空格或 Shift</dd><dt>视角 / 锁定</dt><dd>鼠标或拖动 / Q</dd><dt>斩击 / 背刺</dt><dd>左键或 J</dd><dt>格挡与弹反</dt><dd>右键或 F</dd><dt>翻滚 / 喝药</dt><dd>轻点空格 / R</dd><dt>互动 / 地图</dt><dd>E / M</dd><dt>暂停与整备</dt><dd>Esc 或 P</dd></dl><p>走近敌人身后，出现提示时斩击可背刺。疾跑会惊动敌人。首领需先打满金色架势条，再近身斩击处决。</p><p>轻点翻滚，起手无敌 0.4 秒。翻滚时按斩击接起身攻击。长按翻滚并移动可疾跑，途中按斩击发动跑攻。</p><p>金圈合拢前按防御可弹反，长按格挡。红招必须躲避。触屏右侧拖动视角，疾跑时可滑向斩击。手柄用双摇杆、RB 或 RT 斩击、LB 防御、B 翻滚或疾跑、Y 喝药、A 互动，按右摇杆锁定。</p><p class="desc">死亡后余烬遗落原地，再次死亡前将其取回。</p>'),[[ggbT('返回'),cancel,'primary']],cancel)
}
function settings(cancel){
 const set=(field)=>()=>{cfg[field]=field==='quality'?(cfg.quality+1)%3:!cfg[field];prefs();sound(cfg.sound);V?.resize();settings(cancel)}
 const toggle=(id,name)=>[name+'　'+(cfg[id]?ggbT('开'):ggbT('关')),set(id)]
 modal(ggbT('游戏设置'),'<p class="desc">'+(V?.soft?ggbT('当前设备使用兼容渲染，分辨率自动调整。'):ggbT('画质调节渲染分辨率。存档保存在当前设备的浏览器内。'))+'</p>',[
  toggle('sound',ggbT('音乐与音效')),toggle('shake',ggbT('镜头震动')),toggle('assist',ggbT('接敌自动锁定')),[ggbT('画质　')+[ggbT('流畅'),ggbT('自适应'),ggbT('精细')][cfg.quality],V?.soft?null:set('quality')],[ggbT('返回'),cancel,'primary']
 ],cancel)
}
function selectWeapon(){
 const choose=i=>()=>{S=fresh();S.weapon=i;start()}
 modal(ggbT('选择初始兵器'),ggbT('<p>钟声停了十二年。你从王城地牢醒来，身上只剩一枚刻着自己名字的葬钉。</p><p class="desc">三种兵器都可在安全时自由切换。</p>'),[...weapons.map((w,i)=>[w[0]+'<small>'+w[1]+'</small>',choose(i),'weapon']),[ggbT('返回'),close]],close)
}
$('start').onclick=()=>{sound(cfg.sound);if(S)modal(ggbT('重新启程'),ggbT('<p>选择新兵器后会覆盖当前旅程和遗物。</p>'),[[ggbT('选择兵器'),selectWeapon],[ggbT('保留现有存档'),close,'primary']],close);else selectWeapon()}
$('resume').onclick=()=>{sound(cfg.sound);if(S.ending)credits();else start()}
$('how').onclick=()=>help(close)
$('settings').onclick=()=>settings(close)
$('sound').onclick=()=>{cfg.sound=!cfg.sound;prefs();sound(cfg.sound);sfx('click')}
$('screen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{if(g)toast(ggbT('当前浏览器不支持全屏'));else modal(ggbT('全屏模式'),ggbT('<p>当前浏览器不支持全屏。可将手机横置，或添加到主屏幕后打开。</p>'),[[ggbT('返回'),close]],close)}}
if(!document.documentElement.requestFullscreen)show('screen',false)
function start(){
 clear();V?.dispose();mode='play'
 const migrate=!S.crowns
 g=init(S,onEvent);V=view(g,cfg)
 close();show('opening',false);show('hud');document.body.classList.add('play');show('pauseBtn');show('atlas')
 $('toast').style.opacity=0;show('use',false);deadTime=0;manual=0;saving=0;lastStep=0
 save();if(!S.zone&&g.p.z>7)banner(ggbT('烛骨礼拜堂'),'CHAPEL OF WICKS',2.3);else banner(lands[S.zone][0],lands[S.zone][1],2.25);V.draw(.016)
 if(S.prize)claim(S.prize)
 else if(migrate&&S.crowns.length)toast(tr('已补发誓物 · 暂停菜单查看','Vestiges restored · View in Pause'),3.6)
}
function claim(d){
 sfx('reward')
 trophy(d.id,modal,()=>{delete S.prize;save();close()},d.award,d.repeat)
}
function safe(){return !g.boss&&!g.enemies.some(e=>e.hp>0&&e.alert&&dist(g.p,e)<10)}
function pause(){
 if(g.down)return
 modal(ggbT('旅途暂停'),'<p class="desc">'+lands[S.zone][0]+ggbT('　·　等级 ')+level()+ggbT('　·　余烬 ')+S.xp+ggbT('　·　已破誓 ')+(S.zone*2+S.stage)+'/12</p>',[
 [ggbT('继续游戏'),close,'primary'],[[ggbT('区域地图'),()=>atlas(pause)],[ggbT('兵器与遗物'),safe()?()=>equip(pause):null]],
 [[ggbT('操作指南'),()=>help(pause)],[ggbT('游戏设置'),()=>settings(pause)]],
 [[tr('誓物','Vestiges')+' · '+S.crowns.length+'/12',()=>ledger(S,modal,pause)],[tr('旅途手记','Journal'),journal]],
 [ggbT('返回复活点'),()=>modal(ggbT('返回余火'),ggbT('<p>保留余烬，回到上次记录的位置。敌人的生命会重置。</p>'),[[ggbT('确认返回'),start],[ggbT('取消'),pause]],pause)],
 [ggbT('保存并返回标题'),home]
 ],close)
}
$('pauseBtn').onclick=pause
function journal(){
 const clue=g.rumour()
 const text=clue||lands[S.zone][2]
 const marks=g.M.fixtures.filter(o=>o.done&&['key','antidote','sun','sluice','lever','dial'].includes(o.kind))
 const labels={key:tr('骨钥匙','Bone key'),antidote:tr('解毒石','Curestone'),sun:tr('金像碎片','Idol shard'),sluice:tr('渡台已浮起','Ferry raised'),lever:tr('炉压已泄','Pressure released'),dial:tr('晷影归位','Dial aligned')}
 modal(tr('旅途手记','Journal'),'<p class="desc">'+lands[S.zone][0]+'</p><p>'+text+'</p><p class="desc">'+marks.map(o=>labels[o.kind]).join(' · ')+'</p>',[[tr('返回','Back'),pause,'primary']],pause)
}
function equip(cancel){
 const again=()=>equip(cancel)
 const list=weapons.map((w,i)=>[w[0]+'<small>'+w[1]+'</small>',()=>{S.weapon=i;V.dispose();V=view(g,cfg);V.draw(.016);save();again()},'weapon '+(S.weapon===i?'on':'')])
 for(const id of S.found)list.push([(S.equipped.includes(id)?'◆ ':'◇ ')+rings[id].join(' · '),()=>{
   const old=g.p,pt=[old.hp,old.sp,old.flasks]
   if(S.equipped.includes(id))S.equipped=S.equipped.filter(x=>x!==id)
   else if(S.equipped.length<2)S.equipped.push(id)
   else {modal(ggbT('遗物已满'),ggbT('<p>卸下一枚已装备的遗物再选择。</p>'),[[ggbT('返回'),again]],again);return}
   g.refill();old.hp=Math.min(old.hp,pt[0]);old.sp=Math.min(old.sp,pt[1]);old.flasks=Math.min(old.flasks,pt[2]);save();again()
 },S.equipped.includes(id)?'on':''])
 modal(ggbT('兵器与遗物'),ggbT('<p class="desc">已装备 ')+S.equipped.length+ggbT('/2 枚遗物　·　共寻得 ')+S.found.length+ggbT('/12 枚</p>'),[...list,[ggbT('返回'),cancel]],cancel)
}
function rest(){
 const stats=[ggbT('体魄　生命 +18'),ggbT('耐力　精力 +11'),ggbT('锋芒　攻击 +10.5%')]
 const opts=stats.map((s,i)=>[s+'　·　'+S.level[i]+ggbT(' 级'),S.xp>=cost()?()=>{S.xp-=cost();S.level[i]++;save();g.refill();rest()}:null])
 modal(ggbT('余火'),ggbT('<p class="desc">等级 ')+level()+ggbT('　·　持有 ')+S.xp+ggbT(' 余烬　·　升级需 ')+cost()+ggbT('</p><p>生命与血瓶已补满。重燃会让尚未攻克的区域重置，执印者不会复生。</p>'),[...opts,[ggbT('兵器与遗物'),()=>equip(rest)],[ggbT('重燃并出发'),start,'primary']],start)
}
function atlas(cancel=close){drawAtlas(g,modal,cancel,names,lands)}
$('atlas').onclick=()=>{if(!g.down)atlas()}
function sequel(){
 const lang=document.documentElement.lang==='en'?'en':'zh'
 location.assign('/eclipsefall2/?ggbLang='+lang+'#after-eclipsefall')
}
function credits(){
 const end=S.ending===1
 modal(end?ggbT('黎明无王'):ggbT('长夜加冕'),'<p>'+(end?ggbT('你拔出了最后一枚葬钉。断钟王城传来一声迟到十二年的晨钟，灰尘落在你的空盔里。'):ggbT('你在王座上坐下。掌中最后一点微光安静熄灭，而远方，有人在地牢里醒来。'))+ggbT('</p><p class="desc">第 ')+(S.ng+1)+ggbT(' 周目　·　十二誓尽破　·　')+Math.floor(S.seconds/60)+ggbT(' 分钟<br>击败 ')+S.kills+ggbT('　弹反 ')+S.parries+ggbT('　死亡 ')+S.deaths+ggbT('　遗物 ')+S.found.length+'/12</p>',[
 [tr('进入《葬日 II》','Play Eclipsefall II')+'<small>'+tr('单机 / 双人联机','Solo / Online co-op')+'</small>',sequel,'primary'],
 [ggbT('继承等级与遗物 · 开启下一周目'),()=>{S={...fresh(),ng:S.ng+1,level:S.level,weapon:S.weapon,found:S.found,equipped:S.equipped,xp:S.xp,crowns:S.crowns||Array.from({length:12},(_,i)=>i+1)};start()}],[ggbT('返回标题'),home]],home)
}
function next(){
 if(S.zone<5){
   S.zone++;S.stage=0;S.anchor=null;S.keys=[];S.lost=null;S.checkpoint=0;save()
   modal(lands[S.zone][0],'<p>'+lands[S.zone][2]+'</p>',[[ggbT('踏入下一境'),start,'primary']],start)
 }else{
   const finish=id=>()=>{
     S.ending=id
     save()
     // Keep the epilogue available on Back, or if storage is unavailable.
     credits()
     if(!volatile&&load(key)?.ending===id)sequel()
   }
   modal(ggbT('最后一枚葬钉'),ggbT('<p>黑日之下，王座已经空了。你握住胸口那枚刻着自己名字的钉子。</p>'),[[ggbT('拔出葬钉，放太阳归去'),finish(1)],[ggbT('继承王座，守住永夜'),finish(2)]])
 }
}
function onEvent(type,d){
 if(type==='award'){claim(d);return}
 if(type==='save'){save();return}
 if(type==='say'){toast(d);return}
 V?.effect(type,d);sfx(type,S.weapon,d)
 if(type==='boss'){bannerEnd=0;toast(ggbT('金色可弹反 · 红色需躲避'),2.3)}
 if(type==='phase')toast(d.kind===12?tr('击碎日核，截断光束','Shatter the suns to stop the beams'):ggbT('誓约破裂 · 退开'),2.35)
 if(type==='break')toast(ggbT('架势崩溃 · 靠近斩击处决'),1.35)
 if(type==='victory')banner(ggbT('誓 约 已 断'),names[d.kind-1],2.4)
 if(type==='death'&&!d.kind){deadTime=1.76;banner(ggbT('身 殒'),'ASHES TO ASHES',2.2);clear()}
 if(type==='next')next()
 if(type==='rest'){g.refill();rest()}
 if(type==='loot')modal(ggbT('遗物 · ')+rings[d][0],'<p>'+rings[d][1]+'</p><p class="desc">'+(S.equipped.includes(d)?ggbT('已自动装备'):ggbT('可在暂停菜单的「兵器与遗物」中切换'))+'</p>',[[ggbT('收下'),close,'primary']],close)
 if(type==='lore')modal(ggbT('碑文'),'<p>'+(g.rumour()||lands[S.zone][2])+ggbT('</p><p class="desc">获得 ')+(125+S.zone*40)+ggbT(' 余烬</p>'),[[ggbT('离开'),close]],close)
}
function updateHUD(rear){
 const {p,boss:b,interact:o}=g
 const backstab=!!rear,running=p.action==='sprint'
 const caption=backstab?'背刺':p.rollUntil>g.t?'滚攻':running?'跑攻':'斩击'
 txt('attackText',ggbT(caption));mainButton.classList.toggle('ready',backstab)
 txt('rollText',ggbT(running?'疾跑':'翻滚'))
 const fill=(n,r)=>$(n).style.width=(clamp(r,0,1)*100).toFixed(1)+'%'
 fill('health',p.hp/p.maxhp);fill('stamina',p.sp/p.maxsp)
 txt('hand',weapons[S.weapon][0]+'　'+Math.max(0,p.hp)+' / '+p.maxhp);txt('ash',S.xp+ggbT(' 余烬'));txt('bottle',p.flasks)
 show('bossBar',!!b);show('use',!!o&&!g.down)
 if(o)txt('use',(touch?'':'E　')+o.label)
 if(b){
   txt('enemyName',names[b.kind-1]+(b.phase?'　Ⅱ':''));txt('enemyNum',Math.ceil(b.hp)+' / '+b.maxhp)
   fill('bossHp',b.hp/b.maxhp);fill('poise',b.post/b.maxpost)
   txt('compass',g.suns?.some(s=>s.live)?ggbT('日核 · ')+g.suns.filter(s=>s.live).length:'')
   txt('objective','')
 }else{
   const en=document.documentElement.lang.startsWith('en')
   const near=g.M.labels.find(o=>o.layer===p.layer&&dist(p,o)<10)
   const place=near?near[en?'en':'zh']:g.M.floors[p.layer][en?1:0]
   txt('compass',!S.zone&&p.z>7&&Math.abs(p.x)<8?ggbT('烛骨礼拜堂'):place)
   const heading=(Math.round(V.yaw*4/Math.PI)%8+8)%8
   const cardinal=en?['N','NE','E','SE','S','SW','W','NW']:['北','东北','东','东南','南','西南','西','西北']
   txt('objective',g.miasma?tr('墓瘴侵蚀','Miasma'):cardinal[heading])
 }
 if(performance.now()>bannerEnd)$('banner').style.opacity=0
 if(performance.now()>toastEnd)$('toast').style.opacity=0
}
const codes={KeyJ:'attack',KeyF:'guard',KeyL:'guard',Space:'dodge',KeyR:'heal',KeyE:'use',KeyQ:'lock',KeyM:'map',KeyP:'pause',Escape:'pause'}
let manual=0
function press(k){
 if(!g?.active||g.down)return
 if(k==='pause'){pause();return}
 if(k==="map"){atlas();return}
 if(k==='dodge'){rollDown??={at:performance.now(),sprinted:false,spent:false};return}
 if(k==='attack'&&rollDown){
   if(!rollDown.sprinted&&!rollDown.spent)releaseRoll()
   else rollDown.spent=true
 }
 if(k==='guard'){
  const p=g.p
  pressed.add('guard')
  if(g.t>(g.guardTime||0)&&['idle','run','guard','sprint'].includes(p.action)){
   p.action='parry';p.dur=.4;p.time=0;g.guardTime=g.t+.41
   const near=g.lock||g.target(8,V.yaw);p.yaw=near?angle(p,near):V.yaw
  }
  return
 }
 if(k==='lock')manual=g.lock?g.t+5:0
 g.queue(k)
}
window.addEventListener('keydown',e=>{
 if(!e.repeat&&e.code==='Escape'&&!$('modal').hidden){e.preventDefault();back?.();return}
 if(!g?.active)return
 if(e.code==='Tab')return
 if(e.code==='Space'||codes[e.code]||['KeyW','KeyS','KeyA','KeyD'].includes(e.code))e.preventDefault()
 if(e.repeat)return
 pressed.add(e.code)
 if(codes[e.code])press(codes[e.code])
})
window.addEventListener('keyup',e=>{pressed.delete(e.code);if(e.code==='Space')releaseRoll();if(codes[e.code]==='guard')pressed.delete('guard')})
document.oncontextmenu=e=>e.preventDefault()
const world=$('world')
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===world&&g?.active&&!g.lock)V.look(e.movementX*.0028,e.movementY*.0022)})
world.onpointerdown=e=>{
 if(!g?.active)return
 if(e.pointerType==='mouse'&&e.button===0&&world.requestPointerLock){if(!document.pointerLockElement){try{world.requestPointerLock()?.catch(()=>{})}catch{}}else{press('attack');return}}
 if(e.pointerType==='mouse'&&e.button===2){press('guard');return}
 if(e.pointerType==='mouse'&&e.button===1){press('lock');return}
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,d:0}
 if(e.pointerType!=='mouse'&&world.hasPointerCapture(e.pointerId)===false)world.setPointerCapture(e.pointerId)
 if(e.pointerType==='mouse'&&g.lock)press('attack')
}
world.onpointermove=e=>{
 if(document.pointerLockElement||!g?.active||drag?.id!==e.pointerId)return
 if(e.pointerType==='mouse'&&!(e.buttons&1)){drag=null;return}
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.d+=Math.abs(dx)+Math.abs(dy)
 if(!g.lock)V.look(dx*4.2/(innerWidth*screenScale),dy*1.4/(innerHeight*screenScale))
}
world.onpointerup=e=>{
 if(e.button===2)pressed.delete('guard')
 if(drag?.id===e.pointerId){
   if(e.pointerType==='mouse'&&e.button===0&&drag.d<8&&!g?.lock&&!document.pointerLockElement)press('attack')
   drag=null
 }
}
window.addEventListener('pointerup',e=>{if(e.button===2)pressed.delete('guard')})
world.onpointercancel=()=>{drag=null;pressed.delete('guard')}
for(const b of document.querySelectorAll('#touch button')){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(b.dataset.key)}
 b.onpointerup=e=>{
   if(b.dataset.key==='dodge')releaseRoll()
   if(b.dataset.key==='guard')pressed.delete('guard')
 }
 b.onpointercancel=b.onlostpointercapture=()=>{
   if(b.dataset.key==='dodge')releaseRoll(true)
   if(b.dataset.key==='guard')pressed.delete('guard')
 }
 if(b.dataset.key==='dodge')b.onpointermove=e=>{
    if(!rollDown||rollDown.spent||!b.hasPointerCapture(e.pointerId))return
    const box=mainButton.getBoundingClientRect()
    if(Math.hypot(e.clientX-box.x-box.width*.5,e.clientY-box.y-box.height*.5)<box.width*.49){
      if(!rollDown.sprinted)releaseRoll()
      press('attack')
    }
 }
}
const pad=$('pad')
pad.onpointerdown=e=>{padId=e.pointerId;pad.setPointerCapture(padId);pad.onpointermove(e)}
pad.onpointermove=e=>{
 if(e.pointerId!==padId)return
 const box=pad.getBoundingClientRect(),r=box.width*.37
 let x=(e.clientX-box.x-box.width/2)/r,y=(e.clientY-box.y-box.height/2)/r,n=Math.max(1,Math.hypot(x,y))
 stick=[x/n,y/n];pad.firstElementChild.style.transform='translate('+stick[0]*r/screenScale+'px,'+stick[1]*r/screenScale+'px)'
}
pad.onlostpointercapture=()=>{stick=[0,0];padId=null;pad.firstElementChild.style.transform=''}
$('use').onclick=()=>press('use')
function input(dt){
 let x=stick[0]+Number(pressed.has('KeyD'))-Number(pressed.has('KeyA')),y=stick[1]+Number(pressed.has('KeyS'))-Number(pressed.has('KeyW'))
 const gamepad=navigator.getGamepads?.()?.[0]
 if(gamepad?.mapping==='standard'){
   const [a,b,rx,ry]=gamepad.axes
   if(Math.hypot(a,b)>.2){x+=a;y+=b}
   if(!g.lock&&Math.hypot(rx,ry)>.2)V.look(rx*dt*2.65,ry*dt)
   for(const [i,k] of [[0,'use'],[1,'dodge'],[3,'heal'],[4,'guard'],[5,'attack'],[7,'attack'],[9,'pause'],[11,'lock']]){
     let down=gamepad.buttons[i]?.pressed
     if(down&&!padKey[i])press(k)
     if(!down&&padKey[i]&&k==='dodge')releaseRoll()
     if(!down&&padKey[i]&&k==='guard')pressed.delete(k)
     padKey[i]=down
   }
 }
 if(!gamepad&&padKey[1]){releaseRoll(true);padKey={}}
 if(cfg.assist&&!g.lock&&g.t>manual&&!g.down){
   let e=g.target(6.8,V.yaw);if(e&&Math.abs(diff(angle(g.p,e),V.yaw))<1.25)g.lock=e
 }
 if(rollDown&&!rollDown.spent&&performance.now()-rollDown.at>=185&&Math.hypot(x,y)>.12)rollDown.sprinted=true
 return {mag:Math.min(1,Math.hypot(x,y)),angle:V.yaw+Math.atan2(x,-y),guard:pressed.has('guard'),yaw:V.yaw,sprint:pressed.has('ShiftLeft')||pressed.has('ShiftRight')||!!rollDown?.sprinted}
}
// The iOS browser can restore a pinch-zoomed viewport even with maximum-scale=1.
// Fit the full scene and its HUD together, preserving the active run.
let screenScale=1
function fitVisibleArea(){
 const viewport=window.visualViewport
 if(!viewport)return
 const body=document.body
 if(viewport.scale<=1.01){
   if(screenScale!==1){
     for(const key of ['transform','transform-origin','width','height'])body.style.removeProperty(key)
     screenScale=1
   }
   return
 }
 if(!(viewport.width>0&&viewport.height>0))return
 screenScale=1/viewport.scale
 body.style.transformOrigin='0 0'
 body.style.width=viewport.width/screenScale+'px'
 body.style.height=viewport.height/screenScale+'px'
 body.style.transform='translate('+viewport.pageLeft+'px,'+viewport.pageTop+'px) scale('+screenScale+')'
}
window.visualViewport?.addEventListener('resize',fitVisibleArea)
window.visualViewport?.addEventListener('scroll',fitVisibleArea)
addEventListener('pageshow',fitVisibleArea)
addEventListener('resize',fitVisibleArea)
fitVisibleArea()
function resize(){
 V?.resize();$('sparks').width=innerWidth;$('sparks').height=innerHeight
}
const air=$('sparks').getContext('2d')
function motes(now){
 const W=innerWidth,H=innerHeight;air.clearRect(0,0,W,H)
 for(let i=0;i<74;i++){
  let t=now/1000*(.65+i%7*.14),x=(W*(i*.618%1)+Math.sin(t*.77+i)*14+t*11)%W,y=H-(i*253+t*25)%H
  air.fillStyle='rgba(255,178,86,'+(.28+.22*Math.sin(i*4+t*3))+')'
  air.fillRect(x,y,i%3===1?2:1,i%4===0?3:1.5)
 }
}
window.ggbIsPlaying = () => !!(mode==='play' && g?.active && !g.down);
function loop(now){
 requestAnimationFrame(loop)
 let dt=clamp((now-prev)/1000,.0001,.084);prev=now
 if(mode==='home'){motes(now);return}
 if(!g?.active)return
 const io=input(dt)
 if(!g.active)return
 const n=Math.ceil(dt*90)
 for(let j=0;j<n&&g.active;j++)g.step(dt/n,io)
 if(!g.active)return
 if(g.lastLayer!==g.p.layer){
   if(g.lastLayer!=null&&!g.down)toast(g.M.floors[g.p.layer][document.documentElement.lang.startsWith('en')?1:0],1.6)
   g.lastLayer=g.p.layer
 }
 if(!S.zone&&!S.stage&&!g.down&&S.anchor.z===24){
   if(!g.rollTip&&g.t>2.6&&g.p.z>14){g.rollTip=true;toast(ggbT('轻点翻滚 · 长按疾跑 · 滚动中斩击'),2.55)}
   if(!g.stabTip&&g.p.z<13&&g.p.z>6&&!S.kills){g.stabTip=true;toast(ggbT('步行靠近背后 · 斩击背刺'),2.1)}
 }
 if(S.zone===0&&!g.emerged&&g.p.z<-7&&S.anchor.z>0){g.emerged=true;banner(lands[0][0],lands[0][1],1.88)}
 const sprint=g.p.action==='sprint'
 if((sprint||g.p.action==='run')&&g.t-lastStep>(sprint?.192:.277)){sfx(sprint?'sprint':'step',S.weapon);lastStep=g.t}
 score(g.boss?.kind||0,S.zone,g.p);const rear=g.backTarget();updateHUD(rear);V.draw(dt,rear)
 if(g.down&&(deadTime-=dt)<=0)modal(ggbT('身殒'),'<p class="desc">'+(S.lost?S.lost.xp+ggbT(' 余烬遗落在死亡地点'):ggbT('重整旗鼓，再向前一步'))+'</p>',[[ggbT('在余火重生'),start,'primary'],[ggbT('返回标题'),home]])
 if(g.t-saving>22){save();saving=g.t}
}
addEventListener('blur',()=>{clear();if(g?.active&&!g.down)pause()})
addEventListener('pagehide',()=>{if(g)save()})
addEventListener('resize',resize)
resize();prefs();home()
if(location.hash==='#ending'){
 history.replaceState(history.state,'',location.pathname+location.search)
 if(S?.ending)credits()
}
requestAnimationFrame(loop)
