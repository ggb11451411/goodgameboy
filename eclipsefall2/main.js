import {gear} from './harness.js?v=temple4'
import {vial} from './flask.js?v=temple4'
import {spells,relics,supplies} from './grimoire.js?v=temple4'
import {armory} from './armory.js?v=temple4'
import {create} from './sim.js?v=temple4'
import {titles,level} from './levels.js?v=temple4'
import {controls} from './controls.js?v=temple4'
import {viewport} from './view.js?v=temple4&perf=1'
import {sound} from './sound.js?v=temple4'
import {interface2D,mapDraw} from './hud.js?v=temple4&perf=1'
import {remembered,connect} from './net.js?v=return1'
import {technique} from './skills.js'
const $=s=>document.querySelector(s),en=document.documentElement.lang==='en'
const T=(cn,eng)=>en?eng:cn,tr=a=>Array.isArray(a)?a[+en]:a||'',pad=i=>String(i).padStart(2,'0')
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const key='ggb.eclipsefall2.v1.',read=(k,f=null)=>{try{return JSON.parse((window.GGBCloud?.store||localStorage).getItem(key+k))??f}catch{return f}}
function store(k,v){try{(window.GGBCloud?.store||localStorage).setItem(key+k,JSON.stringify(v));return true}catch{return false}}
if(window.GGBCloud?.active)await window.GGBCloud.ready;
const kit=armory({T,tr,esc})
const inventoryLabel=T('背包','Inventory'),roleLabel=T('选择职业','Choose your class')
$('#bag').title=inventoryLabel+' · I'
$('#bag').setAttribute('aria-label',inventoryLabel)
let chosen=0,destination='',roomCode='',bagTab=0,selection=-1,bagFrom='',kitKey='',accepted=0,joinRole=null
const prefs={quality:matchMedia('(any-pointer:coarse)').matches?1:2,volume:.6,sens:1,shake:.5,...read('prefs',{})}
sound.set(prefs.volume)
const hud=interface2D($('#hud'),T,en)
let s,g,M,net,id=0,view,session=false,mode='',request=0,clock=0,zone=-1,lastEvent=0,saveRev=-1,lastSave=0,saveKey='',storageError=false
let lastTime=0,previousHP=0,page='',layer,wasMap='',started=false,ignoreFirst=false
const modal=$('#modal'),card=$('#card'),splash=$('#splash'),home=$('#home')
const running=()=>session&&!mode&&!net?.blocked
const aim=controls({T,playing:running,settings:prefs,menu(k){
 if(mode){back();return true}
 if(!session)return false
 actions[k]();return true
}})
const btn=(key,text,extra='',cls='',disabled=false)=>'<button data-do="'+key+'" class="'+cls+'" '+(disabled?'disabled':'')+'><span>'+esc(text)+'</span>'+(extra?'<small>'+esc(extra)+'</small>':'')+'</button>'
const goBack=()=>btn('back',T('返回','Back'),'‹'),rows=(...a)=>'<div class="rows">'+a.join('')+'</div>',p=x=>'<p>'+esc(x)+'</p>'
const line=a=>'<div class="line">'+a.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>'
const stats=()=>line([T('主线 ','Wardens ')+s.clears+'/36',T('支线 ','Hunts ')+s.side+'/18',T('击杀 ','Slain ')+s.kills,T('死亡 ','Deaths ')+s.deaths,T('弹反 ','Parries ')+s.parries])
const seat=()=>id?T('同伴','Guest'):T('房主','Host')
const realm=()=>pad(s.zone+1)+'  /  '+tr(M.name)
const worldName=save=>save&&titles[save.zone]?pad(save.zone+1)+'  '+tr(titles[save.zone]):''
const settingsLabel=T('设置','Settings'),guideLabel=T('操作与战斗','How to play'),atlasLabel=T('舆图','Map'),returnLabel=T('返回标题','Title screen')
function dialog(kind,kicker,title,body,wide=false){
 mode=kind;aim.clear();card.className=wide?'wide':''
 card.innerHTML='<h4>'+esc(kicker)+'</h4><h2>'+esc(title)+'</h2>'+body
 modal.hidden=false;card.scrollTop=0;card.focus({preventScroll:true})
}
function dismiss(){
 mode='';modal.hidden=true;card.innerHTML='';card.blur();lastTime=performance.now()
}
function resumePlay(){
 if(mode==='camp')aim.command('leave:0')
 dismiss()
}
function back(){
 const k=mode
 if(k==='camp'){resumePlay();return}
 if(k==='origin'){
  if(destination==='change'){if(bagFrom==='change'&&s.players[id].camp)camp();else bag(true)}
  else if(destination==='host')cooperate()
  else if(destination==='guest'){join();$('#code').value=roomCode}
  else dismiss()
  return
 }
 if(k==='bag'){
  if(bagFrom==='camp'&&s.players[id].camp)camp()
  else if(bagFrom==='pause')pause()
  else dismiss()
  return
 }
 if(k==='loading'||k==='wait'||k==='connect'){leave();return}
 if(k==='options'||k==='guide'||k==='restart'||k==='bestiary'||k==='leave'){if(session)pause();else dismiss();return}
 if(k==='atlas'&&wasMap==='pause'){pause();return}
 if(k==='warp'&&s?.players[id].camp){camp();return}
 if(k==='join'||k==='error'){cooperate();return}
 if(k==='webgl'){leave();return}
 dismiss()
}
let timer
function notice(a){
 $('#notice').hidden=false;$('#notice').textContent=a
 clearTimeout(timer);timer=setTimeout(()=>$('#notice').hidden=true,3600)
}
$('#chapter').textContent=T('十 八 狱','EIGHTEEN HELLS')
$('#place').textContent=T('血幡古寺  ·  第一狱','TEMPLE OF BLOOD BANNERS')
$('#options').textContent=settingsLabel;$('#atlas').textContent=T('图','M')
for(let i=0;i<54;i++){
 const e=document.createElement('i');e.style.cssText='left:'+Math.random()*100+'%;top:'+(42+Math.random()*70)+'%;animation-duration:'+(4+Math.random()*12)+'s;animation-delay:-'+Math.random()*15+'s'
 $('.vapor').append(e)
}
function title(){
 const save=read('solo')
 splash.hidden=false
 home.innerHTML=btn('solo',save?T('继续独行','Continue'):T('独自入狱','Play solo'),save?kit.roles[save.roles?.[0]||0]+' · '+worldName(save):T('单机','Solo'))+btn('coop',T('双人联机','Online co-op'),T('五位房间码','Room code'))+btn('guide',guideLabel,'?')+(save?btn('restart',T('新的旅程','New journey')):'')
}
// Arriving from the final choice in Eclipsefall I. Only read its result.
function epilogue(){
 if(location.hash!=='#after-eclipsefall')return
 history.replaceState(history.state,'',location.pathname+location.search)
 let run
 try{run=JSON.parse((window.GGBCloud?.store||localStorage).getItem('ggb.eclipsefall.1'))}catch{return}
 if(![1,2].includes(run?.ending))return
 const dawn=run.ending===1,soloSave=read('solo')
 const outcome=dawn?T('黎明无王','Dawn Without a King'):T('长夜加冕','Crown of Night')
 const story=dawn?
  T('你拔出了最后一枚葬钉。断钟王城传来一声迟到十二年的晨钟，灰尘落在你的空盔里。','You pull the last burial nail. Twelve years late, the morning bell rings across the capital. Dust settles in your empty helm.'):
  T('你在王座上坐下。掌中最后一点微光安静熄灭，而远方，有人在地牢里醒来。','You take the throne. The last glimmer in your palm goes out. Far away, someone wakes in the old gaol.')
 dialog('epilogue',T('葬日 I  /  ','ECLIPSEFALL I  /  ')+outcome,T('葬日 II · 十八狱','Eclipsefall II'),p(story)+
  line([Math.floor((run.seconds||0)/60)+T(' 分钟',' min'),T('击杀 ','Kills ')+(run.kills||0),T('弹反 ','Parries ')+(run.parries||0),T('死亡 ','Deaths ')+(run.deaths||0),T('遗物 ','Relics ')+(run.found?.length||0)+'/12'])+
  rows(btn('solo',soloSave?T('继续二代单机','Continue solo'):T('单机 · 独自入狱','Play solo'),worldName(soloSave)||T('血幡古寺','Blood Banners'),'hot'),
       btn('coop',T('双人联机','Online co-op'),T('建房 / 输入五位码','Host / Join')),
       btn('firstEnding',T('一代结局与新周目','Eclipsefall I · New Game+'),'‹'),
       btn('continue',T('二代标题画面','Eclipsefall II title'),'→')))
}
function origins(kind,role=0){
 destination=kind;chosen=role===1?1:0
 const subtitle=kind==='host'?T('创建房间','Host'):kind==='guest'?T('加入房间','Join'):kind==='change'?T('确认转职','Confirm'):T('踏入狱门','Begin')
 const kicker=kind==='change'?T('余火  /  转职','KINDLED  /  CHANGE CLASS'):kind==='host'||kind==='guest'?T('双人  /  双方独立选择，可同职业','CO-OP  /  PICK INDEPENDENTLY'):T('独行  /  可在余火转职','SOLO  /  CHANGE AT A FIRE')
 dialog('origin',kicker,roleLabel,kit.select(chosen,subtitle,kit.details(chosen)))
 card.classList.add('origins-panel')
 requestAnimationFrame(()=>{if(mode==='origin')kit.paintRoles()})
}
function choose(i){
 chosen=i
 card.querySelectorAll('.origins button').forEach((node,j)=>node.setAttribute('aria-pressed',String(j===i)))
 card.querySelector('.oath').textContent=kit.details(i)
 card.querySelector('.origin-actions small').textContent=kit.roles[i]+'  ›'
}
function commitRole(){
 if(destination==='change'){
  if(!configure('role:'+chosen))return
  if(bagFrom==='change'&&s.players[id].camp)camp()
  else bag(true)
 }else if(destination==='host')online('',false,chosen)
 else if(destination==='guest')online(roomCode,false,chosen)
 else solo(true,chosen)
}
function signature(){
 const p=s.players[id]
 return [s.rev,p.role,p.canRole,p.canEquip,p.slot,p.slots,p.relics,p.flasks,p.blueFlasks,p.maxBlue,p.mp,Math.ceil(p.hp),s.spells,s.relics,p.armor,s.armory].join('/')
}
function bag(keep=false){
 if(!session)return
 const p=s.players[id]
 if(!keep){
  bagFrom=mode;bagTab=0;selection=p.slots[p.slot]
 }
 const scroll=keep&&mode==='bag'?card.scrollTop:0
 const list=keep&&mode==='bag'?card.querySelector('.kit-grid')?.scrollTop:0
 const html=kit.inventory(s,id,bagTab,selection,M)
 if(mode!=='bag'){
  dialog('bag',inventoryLabel+'  /  '+realm(),inventoryLabel,'<div class="kit-body">'+html+'</div>',true)
  card.classList.add('inventory')
 }else{
  const active=document.activeElement?.dataset?.do
  card.querySelector('.kit-body').innerHTML=html
  if(active)card.querySelector('[data-do="'+active+'"]')?.focus({preventScroll:true})
 }
 kitKey=signature()
 if(list&&card.querySelector('.kit-grid'))card.querySelector('.kit-grid').scrollTop=list
 card.scrollTop=scroll
}
function configure(cmd){
 if(net?.blocked&&cmd.startsWith('use:')){
  notice(T('等同伴重新连接后再使用道具。','Reconnect before using an item.'));return false
 }
 if(!s.players[id].canEquip||cmd.startsWith('role:')&&!s.players[id].canRole){
  notice(T('等脱离战斗或回到余火后再试。','Try again out of combat or at a fire.'));return false
 }
 if(id){
  if(q.some(a=>a.cmd===cmd))return false
  if(q.length>=12){notice(T('等待同步','Waiting for sync'));return false}
  q.push({n:++serial,cmd});net.flush()
  if(net.blocked)notice(T('等待连接恢复后同步配装','Loadout queued until your partner reconnects.'))
 }else{
  if(!g.configure(0,cmd)){notice(T('暂时无法更换','Cannot change that now'));return false}
  save(true)
 }
 return true
}
function wear(j){
 if(mode!=='bag'||bagTab>1)return
 const p=s.players[id],items=bagTab?s.relics:s.spells
 const n=items.includes(selection)?selection:items.at(-1)
 const slots=bagTab?p.relics:p.slots
 if(!Number.isInteger(n))return
 if(configure((bagTab?'charm:':'slot:')+j+':'+(slots[j]===n?-1:n)))bag(true)
}
function guide(){
 const touch=aim.mobile
 const help=touch?[
 ['左摇杆走路，推满也不耗精。右侧拖动转向。','Move with the stick. Even at full tilt, walking costs no stamina. Drag to turn.'],
 ['法师点「术」施放，点「换术」切换。每次出手消耗法力和精力。','Mages use Cast and Cycle. Every spell costs MP and stamina.'],
 ['刀客点「斩」连击或背刺。两种职业都能轻点「弹」迎击。','Blades use Cut for combos or a backstab. Both classes can tap Parry just before impact.'],
 ['轻点「滚」翻滚，按住并移动疾跑。「锁」锁定敌人。点瓶身饮用，点上方「换瓶」切换颜色。','Tap Roll to evade, hold while moving to sprint. Lock faces a target. Tap a flask to drink or Swap above it to change colour.'],
 ['点屏幕中央的提示或「用」互动。点「息」休整，点「救」救援。','Tap the on-screen prompt or Act to interact, Aid to revive, Rest at a fire.']
 ]:[
 ['移动 / 视角','Move / Camera','WASD  /  '+T('鼠标或拖动','Mouse or drag')],
 ['斩击 / 弹反','Cut / Parry',T('左键 J  /  右键 F','LMB J  /  RMB F')],
 ['翻滚 / 疾跑','Roll / Sprint',T('轻点空格或 K  /  长按空格、K 或 Shift','Tap Space or K  /  Hold Space, K or Shift')],
 ['锁定 / 换目标','Lock / Cycle',T('Q  /  滚轮','Q  /  Wheel')],
 ['饮用元素瓶 / 换瓶','Drink / Swap flask','R  /  T'],
 ['法师施法 / 换术','Cast / Cycle spell',T('左键或 J  /  C','LMB or J  /  C')],
 ['背包','Inventory','I'],
 ['互动 · 救援 / 地图 / 菜单','Interact & revive / Map / Menu','E   /   M   /   P']
 ]
 dialog('guide','ECLIPSEFALL   II',guideLabel,(touch?help.map(a=>p(tr(a))).join(''):'<div class="keys">'+help.map(a=>'<span>'+tr(a)+'</span><b>'+a[2]+'</b>').join('')+'</div>')+
 p(T('法师只用法杖。烬矢每发消耗 4 MP，施法周期 1.05 秒。蓝条不会自动恢复。余火处分配元素瓶，红瓶恢复 48% 生命，蓝瓶恢复 60% 法力。双人各自分配。首次解印可补回一瓶用过的蓝瓶。','Mages fight with a staff. Cinder Dart costs 4 MP per 1.05 s cast. MP does not regenerate. Allot elemental flasks at a fire. Crimson restores 48% HP and azure restores 60% MP. Each player has their own supply. Breaking a seal refills one spent azure flask.'))+
 p(T('遮天鸦俯冲落地后可近战。铁壁卫挡正面攻击，绕背或打空架势。鸣钟使会治愈周围敌人，贴近可避开音波。','Strike crows as they land. Flank Iron Guards or break their posture. Bell Keepers heal nearby enemies. Stay inside the ring to dodge the pulse.'))+
 p(T('小怪有 5% 几率掉落护甲，狱主有 50% 几率留下自身四个部位之一。拾取金色光柱里的护甲，在背包中穿戴。','Mobs have a 5% chance to drop armour. Wardens have a 50% chance to leave one of four signature pieces. Take the golden drop and equip it in your bag.'))+
 p(T('在余火处可转职，装备和收集进度保留。休整可补满生命、法力和药瓶。','Change class at a fire and keep your equipment and discoveries. Resting refills HP, MP and flasks.'))+
 p(T('找寻舆图上的 ✦ 法卷与 ✧ 遗物，靠近后互动拾取。双人共享发现，各自配装。脱战后在背包中选择物品，再指定装备栏。','Look for ✦ scrolls and ✧ relics on the map. Interact to collect them. Your party shares discoveries, but equips independently. Out of combat, pick an item in your inventory and choose its slot.'))+
 p(T('刀客靠近小怪背后，出现「背刺」时按斩击。疾跑和翻滚后接斩可变招。打满敌人金色架势条后，近身斩击处决。','As a Blade, approach a lesser enemy from behind. Attack at the Backstab prompt. Attack out of a sprint or roll for a different strike. Break enemy posture, then cut up close to execute.'))+
 p(T('宝匣里的道具在背包中使用。凝血砂补充一瓶红元素瓶，碎甲香提高架势伤害，护魂钱能保住全队的血钱。','Use coffer items from your inventory. Blood Salt refills one red flask, Sunder Incense increases posture damage, and a Votive Coin protects the party’s coins.'))+
 p(T('金色可弹反，长按不会持续防御。红色攻击不能弹，收圈时翻滚避开。','Parry gold strikes with a single tap. Holding gives no extra protection. Roll through red strikes as the ring closes.'))+
 p(T('追踪赤白印，绕到门背后开捷径。每狱有两位主线和一位隐藏狱主。击败后场内生火，休整会复活杂兵。死亡后回到遗落处取回血钱。','Seek the seals. Open shortcuts from behind. Each court holds two wardens and a hidden hunt. Victory lights a fire. Resting brings mobs back. Return to the site of death to reclaim coins.'))+
 p(T('双人须一起休整、过境。靠近倒下的同伴互动，留在身边直到救起。进度存于房主当前浏览器，单人另存。','Rest and travel together. Interact near a fallen ally and stay close to revive. Co-op progress stays in the host browser, separate from solo.'))+rows(goBack()),true)
}
function options(){
 dialog('options','SYSTEM',settingsLabel,rows(
 btn('quality',T('画质','Graphics'),[T('流畅','Low'),T('均衡','Balanced'),T('精细','High')][prefs.quality]),
 btn('volume',T('音量','Volume'),Math.round(prefs.volume*100)+'%'),
 btn('sens',T('视角灵敏度','Look speed'),prefs.sens+'×'),
 btn('shake',T('镜头震动','Camera shake'),[T('关','Off'),T('轻','Subtle'),T('强','Full')][prefs.shake*2]),
 btn('screen',T('切换全屏','Toggle fullscreen'),'↗'),goBack()))
}
function cooperate(){
 const save=read('duo'),code=remembered()
 dialog('coop','TWO PILGRIMS',T('双人同行','Play together'),p(T('双方自选职业，可以同职。房主保存共同进度和两人的配装，单人独立。将五位码发给同伴即可一起推图。联机期间打开菜单不会暂停。','Pick classes independently, even two Mages. The host saves the journey and both loadouts separately from solo. Share the five-digit code with one partner. Menus do not pause co-op.'))+rows(
 btn('host',save?T('继续开房','Host saved run'):T('创建房间','Create room'),worldName(save),'hot'),
 btn('join',T('输入房间码','Join by code'),'→'),code?btn('resume',T('重连上次房间','Reconnect'),code):'',goBack()))
}
function joinByCode(code){
 roomCode=code
 if(remembered(code))return online(code,true)
 origins('guest',1)
}
function join(){
 dialog('join','CO-OP',T('加入同伴','Join partner'),'<input id="code" inputmode="numeric" autocomplete="off" maxlength="5" pattern="[0-9]{5}" placeholder="00000" aria-label="Room code">'+rows(btn('pair',T('加入','Join'),'→','hot'),goBack()))
 $('#code').oninput=e=>e.target.value=e.target.value.replace(/[^0-9]/g,'')
 $('#code').onkeydown=e=>{if(e.key==='Enter')actions.pair()}
 $('#code').focus()
}
function pause(){
 if(!session)return
 dialog('pause',net?'CO-OP   /   '+seat()+'   '+net.code:'PAUSED',realm(),stats()+
 (net?p(T('队伍仍在战斗，菜单不暂停。','Your world is still live.')):'')+
 rows(btn('continue',T('继续','Continue'),'→','hot'),btn('bag',inventoryLabel,kit.roles[s.players[id].role]+'  ·  I'),'<div class="pair">'+btn('atlas',atlasLabel,'M')+btn('bestiary',T('狱主录','Wardens'))+btn('guide',guideLabel)+btn('options',settingsLabel)+'</div>',btn('leave',returnLabel)))
}
function atlas(){
 const floors=[...new Set(M.tiles.filter(t=>t.kind!=='bridge').map(t=>t.y))].sort((a,b)=>a-b)
 if(mode!=='atlas'){wasMap=mode;layer=null}
 const y=s.players[id].y
 dialog('atlas',T('舆图  /  高度 ','MAP  /  ALTITUDE ')+Math.round(y)+' m',realm(),
 '<canvas id="map"></canvas>'+line([T('◆ 主线','◆ Warden'),T('◇ 支线','◇ Hunt'),T('◎ 印','◎ Seal'),T('× 门','× Gate'),T('♨ 火','♨ Fire'),T('⇥ 出口','⇥ Exit'),T('✦ 法卷','✦ Scroll'),T('✧ 遗物','✧ Relic'),T('✥ 护甲','✥ Armour')])+
 '<div class="rows"><div class="pair">'+btn('floor',T('切换高度','Layer'),layer==null?T('全部','All'):layer+' m')+goBack()+'</div></div>',true)
 const draw=()=>mapDraw($('#map'),M,s,id,layer,aim.yaw)
 draw();actions.floor=()=>{layer=floors[floors.indexOf(layer)+1]??null;atlas()}
}
function bestiary(){
 const details=M.bosses.map((b,i)=>{
  const name=(s.bosses[i]?'✓ ':i===2?'◇ ':'◆ ')+tr(b.name)
  const known=s.bosses[i]||s.enemies.some(e=>e.boss===i&&e.active)
  return '<strong>'+esc(name)+'</strong>'+p(known?[0,1,2].map(n=>tr(technique(3*s.zone+i,n,5).name)).join('  ·  '):T('尚未交锋','Awaiting an encounter'))
 }).join('')
 dialog('bestiary','THE WARDENS',realm(),p(tr(M.intro))+p(tr(M.guide))+details+p(T('每位隐藏狱主都会永久提高攻击与生命，每击败六位，元素瓶上限增加一瓶。','Hidden hunts permanently improve damage and HP. Every six add a flask.'))+rows(goBack()))
}
function campState(){
 const player=s.players[id]
 return [player.role,player.maxFlasks,player.maxBlue,s.money,s.lv].join('-')
}
function flasks(player){
 const {maxRed:red,maxBlue:blue,maxFlasks:total}=player
 const gauge=Array.from({length:total},(_,i)=>vial('rest'+i,i>=red,1,1)).join('')
 const plus=(name,n,isBlue)=>'<button data-do="'+(isBlue?'addBlue':'addRed')+'" class="'+(isBlue?'azure':'ruby')+'" '+(!(isBlue?red:blue)?'disabled':'')+'><span>'+name+' × '+n+'</span><small>＋</small></button>'
 return '<div class="ration"><div>'+T('元素瓶','Elemental flasks')+'<span aria-hidden="true">'+gauge+'</span>'+T('共 '+total+' 瓶',total+' total')+'</div>'+
  (player.role?'<div class="pair">'+plus(T('红瓶','Crimson'),red,false)+plus(T('蓝瓶','Azure'),blue,true)+'</div><p>'+T('点 ＋ 从另一色调入一瓶。红瓶恢复 48% 生命，蓝瓶恢复 60% 法力。','Tap ＋ to move a charge from the other colour. Crimson restores 48% HP, azure 60% MP.')+'</p>':
   '<p>'+T('刀客的元素瓶全部用于恢复生命。转为法师后可分配蓝瓶。','Blades carry only crimson flasks. Change to Mage to allot azure flasks.')+'</p>')+'</div>'
}
function allot(delta){
 const player=s.players[id]
 if(mode!=='camp'||!player.camp||!player.role)return
 const blue=player.maxBlue+delta
 if(blue<0||blue>player.maxFlasks)return
 if(id&&q.some(x=>x.cmd?.startsWith('blue:')))return
 if(configure('blue:'+blue)&&!id)camp()
}
function camp(){
 const scroll=mode==='camp'?card.scrollTop:0
 campKey=campState()
 const lv=s.lv
 dialog('camp','KINDLED',T('余火','Resting fire'),line(['◈ '+s.money,T('强化消耗  ','Cost  ')+s.cost,T('支线  ','Hunts  ')+s.side+'/18'])+rows(
 '<div class="pair">'+btn('bag',inventoryLabel,'I')+btn('change',T('转职','Class'),kit.roles[s.players[id].role])+'</div>',
 flasks(s.players[id]),
 ...[T('生命','Vitality'),T('精力','Stamina'),T('锋芒 · 刀与法术','Power · Blade & magic')].map((a,i)=>btn('up'+i,a+'   '+lv[i]+'/18',(s.players[id].role?['≈10 HP','≈4 SP +4 MP','+9.5%']:['+14 HP','+5 SP','+9.5%'])[i],'',lv[i]>=18||s.money<s.cost)),
 btn('warp',T('巡游诸狱','Travel'),pad(s.furthest+1)+' / 18'),btn('continue',T('离火','Leave fire'),'→','hot')))
 card.scrollTop=scroll
}
function warp(){
 dialog('warp','TRAVEL',T('巡游诸狱','Travel'),p(T('返回旧地会重置杂兵。','Travelling restores lesser enemies.'))+'<div class="grid">'+titles.slice(0,s.furthest+1).map((a,i)=>btn('warp'+i,pad(i+1)+'  '+tr(a),'','',s.zone===i)).join('')+'</div>'+rows(goBack()),true)
}
function ending(){
 dialog('win','ECLIPSEFALL   II',s.side>=18?T('十八狱尽 · 天明','Daybreak'):T('黎明未至','Pale dawn'),
 p(s.side>=18?T('最后一面血幡烧尽时，阳光第一次穿过古寺。你看见了自己的影子。','The last banner burns away. Sunlight crosses the temple floor. You see your shadow for the first time.'):T('日轮重回天上。那些没有被你斩断的影子，仍在深处等候。你可以从余火回访各狱。','The sun returns. The shadows you left behind still stir below. Return to earlier courts at a fire.'))+stats()+rows(btn('continue',T('继续探索','Keep exploring'),'→','hot'),btn('quit',returnLabel)))
}
function save(force=false){
 if(!g||!started)return
 if(force||saveRev!==g.s.rev||performance.now()-lastSave>12000){
  if(!store(saveKey,g.S)&&!storageError){storageError=true;notice(T('浏览器无法写入存档','This browser cannot save progress.'))}
  saveRev=g.s.rev;lastSave=performance.now()
 }
}
function leave(){
 request++;save(true);net?.close();net=null
 aim.clear();hud.clear();view?.clear();id=0;zone=-1;lastEvent=0;session=started=false;saveRev=-1
 q=[];pending={};page='';ignoreFirst=false;accepted=0;joinRole=null;wasBlocked=false;g=s=M=null;document.body.classList.remove('play');dismiss();title()
}
function fault(err){
 const errors={full:T('该房间已有两人','This room is full.'),gone:T('房间不存在或已过期','Room not found or expired.'),code:T('检查五位房间码','Check the five-digit code.'),update:T('房间版本有变化，请刷新','Refresh to update the room protocol.'),size:T('同步数据过大','Sync packet too large.'),busy:T('服务繁忙，请重试','Service busy. Try again.')}
 leave();dialog('error','CO-OP',T('连接中断','Connection interrupted'),p(errors[err]||T('暂时无法连接。请检查网络后重试。','Could not reach your partner. Check the connection and retry.'))+rows(goBack()))
}
function ready(){
 if(!view)view=viewport($('#world'),prefs)
}
function visualError(err){
 console.error(err);leave()
 dialog('webgl','ECLIPSEFALL   II',T('画面载入失败','Scene failed to load'),p(T('请启用 WebGL 2 和硬件加速后重试。','Enable WebGL 2 and graphics acceleration, then try again.'))+rows(btn('reload',T('重新载入','Reload')),btn('quit',returnLabel)))
}
function launch(saveData,duo=false){
 try{
  ready();saveKey=duo?'duo':'solo'
  g=id?null:create(saveData,duo);s=g?.s;M=g?.M
  if(!duo)enter()
 }catch(err){visualError(err);return false}
 return true
}
function enter(){
 started=session=true;document.body.classList.add('play');splash.hidden=true
 dismiss();zone=-1;clock=0;previousHP=0;save(true)
}
function solo(fresh=false,role=0){
 if(!fresh&&!read('solo')){origins('solo');return}
 dialog('loading','ECLIPSEFALL   II',T('踏入狱门','Entering the courts'),p(T('正在点燃灯火…','Lighting the lanterns…')))
 const serial=++request
 setTimeout(()=>{if(serial===request)launch(fresh?{roles:[role,0]}:read('solo'))},44)
}
// Clients send held directions plus a short reliable queue for edge actions.
// The host acknowledges only commands already consumed by a simulation tick.
const idle=()=>({x:0,z:0,yaw:Math.PI,run:false,lock:-1})
let remote=idle(),local=idle(),received=0,ack=0,serial=0,q=[],peerEpoch=0
const keys=['attack','heal','swap','parry','roll','use','cycle']
function held(a){
 const clamp=n=>Number.isFinite(n)?Math.max(-1,Math.min(1,n)):0
 return {x:clamp(a.x),z:clamp(a.z),yaw:Number.isFinite(a.yaw)?a.yaw:Math.PI,run:!!a.run,lock:Number.isInteger(a.lock)&&a.lock>=0&&a.lock<g.s.enemies.length?a.lock:-1}
}
function command(a){
 let obj={}
 for(const k of keys)if(a[k]===true)obj[k]=true
 if((obj.roll||obj.parry||obj.attack)&&a.dir&&typeof a.dir==='object')Object.assign(obj,held(a.dir))
 if(typeof a.cmd==='string'&&/^(?:(?:up|warp):[0-9]{1,2}|role:[01]|blue:[0-6]|armor:[0-3]:(?:-1|[0-9]{1,3})|leave:0|use:[012]|(?:slot|charm):[0-2]:(?:-1|[0-9]{1,2}))$/.test(a.cmd))obj.cmd=a.cmd
 return obj
}
function send(){
 if(id)return {a:local,q,role:joinRole}
 const a=g.s
 // Keep the wire copy independent of the save, with compact effect history.
 const world={...a,events:a.events.slice(-55)}
 // Reserve room for the relay envelope during volleys and multi-hit bosses.
 if(world.events.length>14&&JSON.stringify(world).length>60000)world.events=world.events.slice(-14)
 return {world,ack,accepted}
}
// Only accept a complete loadout from this build. IDs index authored names,
// colours and icons locally, never markup supplied by the other seat.
function hasGear(a){
 const valid=(v,n)=>Number.isInteger(v)&&v>=0&&v<n
 const list=(values,n)=>Array.isArray(values)&&values.length<=n&&values.every(i=>valid(i,n))
 return a&&valid(a.zone,18)&&list(a.spells,spells.length)&&a.spells.includes(0)&&list(a.relics,relics.length)&&
  list(a.armory,gear.length)&&Array.isArray(a.loot)&&a.loot.length<=gear.length&&
  a.loot.every(o=>o&&valid(o.id,gear.length)&&[o.x,o.y,o.z].every(Number.isFinite))&&
  Array.isArray(a.enemies)&&Array.isArray(a.events)&&Array.isArray(a.bolts)&&
  Array.isArray(a.players)&&a.players.length===2&&a.players.every(p=>
   p&&valid(p.role,2)&&valid(p.slot,3)&&Array.isArray(p.slots)&&p.slots.length===3&&p.slots[0]===0&&
   Array.isArray(p.armor)&&p.armor.length===4&&p.armor.every((n,k)=>n===-1||a.armory.includes(n)&&gear[n].slot===k)&&
   typeof p.selectedBlue==='boolean'&&valid(p.maxFlasks,7)&&p.maxFlasks>=3&&valid(p.maxBlue,p.role?p.maxFlasks+1:1)&&
   p.maxRed===p.maxFlasks-p.maxBlue&&valid(p.flasks,p.maxRed+1)&&valid(p.blueFlasks,p.maxBlue+1)&&
   p.slots.every(i=>i===-1||a.spells.includes(i))&&a.spells.includes(p.slots[p.slot])&&
   Array.isArray(p.relics)&&p.relics.length===2&&p.relics.every(i=>i===-1||a.relics.includes(i))&&
   Array.isArray(p.pack)&&p.pack.length===supplies.length&&p.pack.every(n=>valid(n,100)))
}
function receive(data){
 if(id===0){
  if(!data.a||!Array.isArray(data.q))return
  if(accepted!==net.peer){
   // Apply the joining player's class once, before either client starts.
   // Reconnecting to a running fight must never reset HP or overwrite a loadout.
   if(!session&&[0,1].includes(data.role))g.configure(1,'role:'+data.role)
   accepted=net.peer;ack=0;q=[]
  }
  remote=held(data.a);received=performance.now()
  for(const cmd of data.q.slice(0,12)){
   if(!Number.isSafeInteger(cmd?.n)||cmd.n<=ack||q.some(r=>r.n===cmd.n))continue
   q.push({n:cmd.n,...command(cmd)})
  }
 }else{
  if(data.accepted!==net.id)return
  const a=data.world
  if(!hasGear(a))return
  // A later host reconnect must retain any class change made at a fire.
  joinRole=null
  if(peerEpoch!==net.peer){peerEpoch=net.peer;lastEvent=0;zone=-1;ignoreFirst=true}
  q=q.filter(b=>b.n>data.ack)
  s=a
 }
}
async function online(code='',recover=false,role=null){
 const token=++request
 dialog('connect','CO-OP',T('连接中…','Connecting…'),rows(goBack()))
 try{
  ready()
  const link=await connect(code,recover)
  if(token!==request){link.close();return}
  net=link;id=link.host?0:1;remote=idle();local=idle();q=[];ack=received=peerEpoch=0;serial=Date.now()*100
  const data=read('duo',{})||{}
  joinRole=id?role:null;accepted=0
  if(!id&&role!==null)data.roles=[role,data.roles?.[1]??1]
  // A host still waiting for a partner has not written the first camp save yet.
  const waitingRole=link.saved?.world?.players?.[0]?.role
  if(!id&&!link.paired&&[0,1].includes(waitingRole))data.roles=[waitingRole,data.roles?.[1]??1]
  if(!launch(data,true)){link.close();return}
  dialog('wait','CO-OP   /   '+seat(),T('等待同伴','Waiting for partner'),'<div class="code">'+net.code+'</div>'+p(id?T('等候房主同步当前旅程。','Waiting for the host world.'):T('将房间码发给同伴。对方加入后自动开始。','Share this code. Play begins when your partner joins.'))+rows(btn('copy',T('复制房间码','Copy code')),goBack()))
  link.run(send,receive,err=>{if(net===link)fault(err)})
 }catch(e){if(token===request){if(!view)visualError(e);else fault(e.message)}}
}
const actions={
 firstEnding:()=>location.replace('/eclipsefall/?ggbLang='+(en?'en':'zh')+'#ending'),
 solo:()=>solo(),restart:()=>dialog('restart','NEW JOURNEY',T('重新开始独行？','Start over?'),p(T('新旅程会覆盖此浏览器的单人进度。双人存档不受影响。','Replace this browser’s solo save? Co-op progress is separate.'))+rows(btn('fresh',T('覆盖并开始','Replace and begin'),'','hot'),goBack())),
 fresh:()=>origins('solo'),guide,options,coop:cooperate,host:()=>origins('host',read('duo')?.roles?.[0]),resume:()=>online('',true),join,
 pair:()=>{let c=$('#code').value;if(!/^\d{5}$/.test(c)){notice(T('请输入五位数字','Enter five digits.'));return}joinByCode(c)},
 bag:()=>bag(),change:()=>{if(mode==='camp')bagFrom='change';origins('change',s.players[id].role)},
 pick0:()=>choose(0),pick1:()=>choose(1),commitRole,
 addRed:()=>allot(-1),addBlue:()=>allot(1),
 copy:async()=>{try{await navigator.clipboard.writeText(net.code);notice(T('房间码已复制','Copied'))}catch{notice(net.code)}},
 continue:resumePlay,back,pause,atlas,bestiary,warp,
 leave:()=>dialog('leave','ECLIPSEFALL   II',returnLabel,p(net?T('离开将中断双人战斗。进度由房主保存，房主重进后从篝火出发。','Leaving interrupts co-op. Progress stays with the host, who resumes from a fire.'):T('从已记录的篝火继续。杂兵复活，首领与机关进度保留。','Resume at the last fire. Enemies respawn. Slain wardens and opened routes persist.'))+rows(btn('quit',T('确认返回','Return to title')),goBack())),
 quit:leave,reload:()=>location.reload(),
 screen:async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notice(T('此浏览器不支持全屏，请横屏游玩','Fullscreen is unavailable. Use landscape orientation.'))}}
}
for(const [k,arr] of Object.entries({quality:[0,1,2],volume:[0,.2,.4,.6,.8,1],sens:[.5,.75,1,1.3,1.6],shake:[0,.5,1]}))actions[k]=()=>{
 prefs[k]=arr[(arr.indexOf(prefs[k])+1)%arr.length];store('prefs',prefs);sound.set(prefs.volume);options()
}
for(let j=0;j<5;j++){
 actions['tab'+j]=()=>{
  const p=s.players[id]
  bagTab=j;selection=j===4?(s.armory.at(-1)??-1):j?p.relics[0]:p.slots[p.slot];bag(true)
  card.scrollTop=0
  const grid=card.querySelector('.kit-grid')
  if(grid)grid.scrollTop=0
 }
 if(j<3){
  actions['wear'+j]=()=>wear(j)
  actions['consume'+j]=()=>{if(mode==='bag'&&bagTab===2&&configure('use:'+j))bag(true)}
 }
}
for(let k=0;k<4;k++)actions['part'+k]=()=>{
 if(mode!=='bag'||bagTab!==4)return
 const worn=s.players[id].armor[k]
 selection=worn>=0?worn:([...s.armory].reverse().find(n=>gear[n].slot===k)??-k-1)
 bag(true)
}
for(const piece of gear)actions['piece'+piece.id]=()=>{
 if(mode!=='bag'||bagTab!==4||!s.armory.includes(piece.id))return
 selection=piece.id;bag(true)
}
actions.equipPiece=()=>{
 if(mode!=='bag'||bagTab!==4||!s.armory.includes(selection))return
 const k=gear[selection].slot
 if(configure('armor:'+k+':'+(s.players[id].armor[k]===selection?-1:selection)))bag(true)
}
for(let j=0;j<spells.length;j++)actions['item'+j]=()=>{selection=j;bag(true)}
for(let j=0;j<18;j++){
 actions['warp'+j]=()=>{dismiss();aim.command('warp:'+j)}
 if(j<3)actions['up'+j]=()=>{dismiss();aim.command('up:'+j);page='camp'}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]')
 if(!b)return
 sound.start();b.blur();actions[b.dataset.do]?.()
})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){save(true);aim.clear();local=idle();if(session&&!mode&&!net)pause()}
})
addEventListener('pagehide',()=>save(true))
addEventListener('resize',()=>{if(mode==='atlas')atlas()})
window.ggbIsPlaying=()=>running()&&!document.hidden
$('#world').addEventListener('webglcontextlost',e=>{e.preventDefault();save(true);visualError('Graphics context lost')})
let district=-1,pending={},campTime=0,wasBlocked=false,campKey
function transition(){
 zone=s.zone;M=g?g.M:level(zone);district=-1
 if(mode)dismiss()
 previousHP=0;aim.reset(s.players[id]);hud.clear()
 hud.title(realm(),tr(M.intro));pending={};page=''
 if(ignoreFirst){lastEvent=s.events.at(-1)?.id||0;ignoreFirst=false}
}
function dispatch(){
 const p=s.players[id]
 for(const e of s.events){
  if(e.id<=lastEvent)continue
  lastEvent=e.id
  if(e.type==='camp'&&e.who===id)camp()
  if(e.type==='win')ending()
  if(e.type==='lore'&&e.who===id&&!net)dialog('lore',realm(),T('碑文','Inscription'),pText(e.text)+rows(goBack()))
  hud.event(e,id);view.event(e);sound.event(e,p,aim.yaw)
 }
 function pText(t){return '<p>'+esc(tr(t))+'</p>'}
}
function tick(now){
 const raw=(now-lastTime)/1000||.016,dt=Math.min(.1,Math.max(.001,raw));lastTime=now
 if(!session&&net&&!net.blocked&&s&&(id||accepted===net.peer))enter()
 if(!session){sound.tick(null,null,0,document.hidden);return}
 if(s.zone!==zone)transition()
 const p=s.players[id]
 if(M.districts&&running()){
  const t=M.tiles.find(o=>o.kind!=='bridge'&&Math.abs(p.y-o.y)<.25&&Math.abs(p.x-o.x)<o.w*.5&&Math.abs(p.z-o.z)<o.d*.5)
  if(t&&t.district!==district){
   const next=M.districts[t.district]
   if(district>=0)hud.message('◇  '+tr(next.name),2)
   district=t.district
  }
 }
 if(previousHP<=0&&p.hp>0){aim.reset(p);pending={}}
 previousHP=p.hp
 const frozen=net?net.blocked:!!mode
 if(net?.blocked&&!wasBlocked){
  aim.clear();remote=idle()
  // A wardrobe selection is safe to revalidate at the host after a stall.
  // Drop stale combat inputs instead of rolling or drinking on reconnect.
  q=q.filter(r=>/^(role|slot|charm|blue|armor):/.test(r.cmd))
 }
 wasBlocked=frozen
 const a=running()?aim.frame(s,p,dt):{...idle(),yaw:p.yaw}
 const press=aim.take()
 if(id){
  // Submit movement and the tap together, including its original direction.
  let urgent=a.run!==local.run||Math.abs(a.x-local.x)+Math.abs(a.z-local.z)>.55
  local=a
  if(!frozen&&Object.keys(press).length&&q.length<12){
   q.push({...press,dir:press.roll||press.parry||press.attack?a:undefined,n:++serial})
   urgent=true
  }
  if(urgent)net.flush()
 }else if(!frozen){
  Object.assign(pending,press)
  clock+=dt
  while(clock>=1/60){
   let other=now-received<620?remote:idle(),cmd=q.shift()
   if(cmd){ack=cmd.n;other={...other,...cmd}}
   g.step(1/60,[{...a,...pending},other])
   pending={};clock-=1/60;s=g.s
   if(s.zone!==zone){transition();clock=0;break}
  }
  save()
 }
 if(s.zone!==zone)transition()
 if(page==='camp'){
  if(press.cmd)campTime=now
  if((id?q.length===0:!pending.cmd)||now-campTime>2400){page='';if(s.players[id].camp)camp()}
 }
 dispatch()
 if(mode==='camp'&&!s.players[id].camp)dismiss()
 if(mode==='camp'&&campKey!==campState())camp()
 if(mode==='bag'&&kitKey!==signature())bag(true)
 if(net&&s.players[id].hp<=0&&['bag','origin'].includes(mode))dismiss()
 sound.tick(s,s.players[id],aim.yaw,frozen)
 const resize=view.camera.aspect!==innerWidth/innerHeight
 if(!frozen||net||mode==='options'||resize){
  // Keep the connection and HUD responsive while choosing a kit. If a
  // fight starts, resume drawing immediately even behind the open menu.
  const loadout=mode==='origin'||mode==='bag'||mode==='camp'
  if(resize||!net||(!frozen&&(!loadout||!s.players[id].canEquip)))view.draw(M,s,id,aim,dt,frozen?0:raw)
  hud.draw(M,s,id,aim,view,net,dt)
 }
}
function frame(t){
 try{tick(t)}catch(e){visualError(e)}
 requestAnimationFrame(frame)
}
title()
roomCode=window.GGBRoom?.take('eclipsefall2')||''
if(roomCode)joinByCode(roomCode)
else epilogue()
requestAnimationFrame(frame)
