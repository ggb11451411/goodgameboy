'use strict'
let lastCount=5
function words(){
 const a='灯塔 月亮 风车 鲨鱼 太阳 钥匙 牛奶 演员 眼镜 冰箱 海盗 彩虹 照片 枫叶 皇冠 森林 南极 鲸鱼 钢琴 蘑菇 雨伞 火星 吉他 狮子 小丑 机器人 学校 企鹅 面包 音乐 蛇 白云 头盔 雪人 跑车 鞋子 银行 蛋糕 咖啡 蝴蝶 火山 相机 沙漠 海滩 剑 石头 羽毛 桥 闹钟 雪山 耳机 手套 高塔 剪刀 刀叉 赛马 气球 恐龙 蜡烛 火箭 大象 自行车 樱桃 飞机 地图 警察 章鱼 火车 医生 鱼竿 图书馆 瓶子 兔子 拳击 帽子 望远镜 羽毛球 宇航员 熨斗 潜水 窗户 小狗 饼干 河流 鬼魂 房子'.split(' ')
 const b='Beacon Moon Mill Shark Sun Key Milk Actor Glasses Fridge Pirate Rainbow Photo Maple Crown Forest Arctic Whale Piano Mushroom Umbrella Mars Guitar Lion Clown Robot School Penguin Bread Music Snake Cloud Helmet Snowman Car Shoes Bank Cake Coffee Butterfly Volcano Camera Desert Beach Sword Rock Feather Bridge Clock Peak Headphones Glove Tower Scissors Fork Horse Balloon Dinosaur Candle Rocket Elephant Bike Cherry Plane Map Police Octopus Train Doctor Rod Library Bottle Rabbit Boxing Hat Telescope Badminton Astronaut Iron Diving Window Dog Cookie River Ghost House'.split(' ')
 return shuffle(t(a,b).concat(t('甜甜圈 冲浪 滑雪 小提琴 锤子 仙人掌 海马 水母 洋葱 橡皮鸭 风筝 戒指 龙虾 瓢虫 篝火 螃蟹 魔术 积木 蹦床 草莓 降落伞 老鹰 雪橇 麦克风 牙刷 围巾 帐篷 地球仪 枕头 水壶', 'Donut Surfing Skiing Violin Hammer Cactus Seahorse Jellyfish Onion Duck Kite Ring Lobster Ladybug Bonfire Crab Magic Blocks Trampoline Strawberry Parachute Eagle Sled Microphone Toothbrush Scarf Tent Globe Pillow Kettle').split(' ')))
}
function roundPips(n,active){
 return '<div class="round-pips">'+seq(n,i=>'<i class="'+(i<active?'past':i===active?'live':'')+'"></i>').join('')+'</div>'
}
function partyPass(who,label,key){
 stage('<div class="private privacy"><span class="envelope"></span><div class="eyebrow">'+t('请传递设备','Pass the device')+'</div><h2>'+who+'</h2>'+btn(label,key,'prime')+'</div>')
}
function revealCard(label,word,control){
 return '<div class="private reveal-card"><div class="eyebrow">'+label+'</div><strong>'+word+'</strong>'+control+'</div>'
}
function voteOptions(){
 return (S.finals||seq(S.n)).filter(i=>i!==S.i)
}
games.spy={options:[['空白身份','Blank'],['相近词','Similar words']],rules:()=>variant?t('一人拿到相近词。依次描述，投票找出拿到不同词的人。','One player gets a similar word. Describe yours, then vote.'):rules('spy'),
 init(){
 S.n=clamp(+$('players')?.value||lastCount,3,12);lastCount=S.n;S.bad=rand(S.n);S.i=S.phase=0;S.votes=fill(S.n)
 S.pair=variant?shuffle(pick(t(['牛奶 酸奶','月亮 星星','钢琴 吉他','地铁 火车','台球 冰球','雨伞 雨衣','苹果 梨子','汉堡 三明治','足球 篮球','咖啡 奶茶','火山 雪山','蜜蜂 蝴蝶','酒店 公寓','沙滩 沙漠','机场 车站','河流 湖泊','蛋糕 面包'],['Milk Yogurt','Moon Star','Piano Guitar','Subway Train','Pool Hockey','Umbrella Raincoat','Apple Pear','Burger Sandwich','Football Basketball','Coffee Tea','Volcano Mountain','Bee Butterfly','Hotel Apartment','Beach Desert','Airport Station','River Lake','Cake Bread'])).split(' ')):[words()[0],t('卧底 · 不知道词语','Impostor · No word')]
 },view(){
 const voting=S.phase>=3
 $('score').innerHTML='<div class="bar">'+(S.finals?t('加赛投票','Runoff'):voting?t('秘密投票','Private vote'):S.phase===2?t('线索','Clues'):t('查看身份','View roles'))+roundPips(S.n,S.phase===2?S.n:S.i)+(S.i+1)+' / '+S.n+'</div>'
 const who='P'+(S.i+1)
 if(S.phase===0||S.phase===3)partyPass(who,S.phase?t('秘密投票','Vote privately'):t('查看身份','Reveal'),'open')
 if(S.phase===1)stage(revealCard(who,S.pair[+(S.i===S.bad)],btn(t('记住了，隐藏','Hide & pass'),'hide','prime')))
 if(S.phase===2)stage('<div class="private privacy"><h2>'+t('轮流描述，不许说原词','Describe without saying the word')+'</h2><div class="speaker">P'+S.first+'</div>'+p(t('从这里开始，按座位顺序发言。','Start here, then go around the group.'))+btn(t('开始投票','Start voting'),'vote','prime')+'</div>')
 if(S.phase===4)stage('<div class="private privacy"><h2>'+who+t(' · 你怀疑谁？',' · Who do you suspect?')+'</h2><div class="ballot">'+voteOptions().map(i=>btn('P'+(i+1),i,S.pick===i?'active':'')).join('')+'</div>'+(S.pick==null?p(t('选中后再确认','Select a player, then confirm')):btn(t('确认投给 P','Vote for P')+(S.pick+1),'confirm','prime'))+'</div>')
 if(S.phase===5)stage('<div class="private privacy"><h2>'+t('平票 · 最后辩论','Tie · Final defence')+'</h2><h2>'+S.finals.map(i=>'P'+(i+1)).join(' / ')+'</h2>'+p(t('只给平票玩家投票。再平票则卧底胜。','Vote among the tied players. Another tie lets the impostor win.'))+btn(t('重新投票','Runoff'),'vote','prime')+'</div>')
 },act(k){
 if(k==='open'&&(S.phase===0||S.phase===3)){S.phase++;return}
 if(k==='hide'&&S.phase===1){S.phase=0;if(++S.i>=S.n){S.first=1+rand(S.n);S.phase=2;S.i=0}return}
 if(k==='vote'&&(S.phase===2||S.phase===5)){S.phase=3;return}
 if(S.phase!==4)return false
 if(validCell(k,S.n)&&voteOptions().includes(+k)){S.pick=+k;return}
 if(k!=='confirm'||S.pick==null)return false
 S.votes[S.pick]++;S.pick=null;S.phase=3
 if(++S.i===S.n){
  const m=Math.max(...S.votes),top=slots(S.votes,m),ok=top.length===1&&top[0]===S.bad
  S.i=0
  if(top.length>1&&!S.finals){S.finals=top;S.phase=5;S.votes=fill(S.n);return}
  finish(3,(ok?t('平民胜','Group wins'):t('卧底胜','Impostor wins'))+' · P'+(S.bad+1)+t(' 是卧底',' was the impostor')+ ' · '+S.pair.join(' / ')+' · '+S.votes.map((v,i)=>'P'+(i+1)+' · '+v).join('　'))
 }
 }}
games.hint={init(){S.words=words().slice(0,20);S.secret=shuffle([...fill(7,0),...fill(6,1),...fill(6,2),3]);S.open=fill(20);S.phase=0;S.score=[7,6]},view(){
 turnHud(t('剩余','Left'))
 if(!S.phase)return partyPass(player(S.turn)+' · '+t('队长','Captain'),t('查看密钥','View key'),'key')
 const peek=S.phase===1
 const label=peek?t('只给队长看 · 说一个词，再选数量','Captain only · Give one clue, then pick a number'):t('还能猜 ','Guesses left ')+S.left
 stage(p(label)+
 '<div class="word-grid">'+S.words.map((w,i)=>{
  const c=S.secret[i],known=peek||S.open[i],tag=known?['mint','coral','neutral','hazard'][c]:''
  return '<button class="word '+tag+(S.open[i]?' revealed':'')+'" '+(known?'disabled':'data-do="act" data-val="'+i+'"')+'><small>'+(known?['P1','P2','–','×'][c]:'')+'</small>'+w+'</button>'
 }).join('')+'</div>'+(peek?'<div class="clue-count">'+seq(S.score[S.turn],i=>btn(i+1,'n'+(i+1))).join('')+'</div>':group(btn(t('结束本轮','End turn'),'skip'))))
 },act(k){
 if(k==='key'&&!S.phase){S.phase=1;return}
 if(S.phase===1&&/^n[1-7]$/.test(k)&&+k[1]<=S.score[S.turn]){S.phase=2;S.left=+k[1]+1;return}
 if(S.phase!==2)return false
 if(k!=='skip'){
  if(!validCell(k,20)||S.open[k])return false
  let c=S.secret[k];S.open[k]=1
  if(c===3)return finish(1-S.turn,t('踩中黑格','Black tile')+' · '+S.words[k])
  if(c<2&&!--S.score[c])return finish(c)
  if(c===S.turn&&--S.left)return
 }
 S.turn^=1;S.phase=0
 }}
// A paused or backgrounded device should never reopen on a private clue.
function maskParty(){
 if(!S||S.end)return
 if(id==='hint'&&S.phase===1){S.phase=0;G.view()}
 if(id==='spy'&&(S.phase===1||S.phase===4)){S.phase--;S.pick=null;G.view()}
 if(id==='draw'&&S.phase===1){S.phase=0;G.view()}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)maskParty()})
document.addEventListener('click',e=>{if(e.target.closest('[data-do="pause"],[data-do="exit"]'))maskParty()},true)
const inks=['#20273d','#ec5043','#2081d9','#13916d']
function drawPad(){
 const el=$('pad'),c=el.getContext('2d')
 c.lineCap='round';c.lineJoin='round'
 let active=null
 function drawPath(line,from=0){
  const pts=line.pts
  c.strokeStyle=c.fillStyle=inks[line.ink];c.lineWidth=line.size
  if(pts.length===1){c.beginPath();c.arc(...pts[0],line.size/2,0,Math.PI*2);c.fill();return}
  c.beginPath();c.moveTo(...pts[from])
  for(let i=from+1;i<pts.length;i++)c.lineTo(...pts[i])
  c.stroke()
 }
 S.strokes.forEach(line=>drawPath(line))
 const pos=e=>{const b=el.getBoundingClientRect();return [Math.round((e.clientX-b.left)*el.width/b.width),Math.round((e.clientY-b.top)*el.height/b.height)]}
 el.onpointerdown=e=>{
  if(active||paused||S.phase!==2)return
  el.setPointerCapture(e.pointerId)
  const line={ink:S.ink,size:S.size,pts:[pos(e)]}
  active={pid:e.pointerId,line};S.strokes.push(line);drawPath(line)
 }
 el.onpointermove=e=>{
  if(active?.pid!==e.pointerId||paused||S.phase!==2)return
  const line=active.line,pts=line.pts,from=pts.length-1
  const samples=e.getCoalescedEvents?.()
  for(const entry of samples?.length?samples:[e]){
   const xy=pos(entry),last=pts.at(-1)
   if(xy[0]!==last[0]||xy[1]!==last[1])pts.push(xy)
  }
  drawPath(line,from)
 }
 el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>{if(active?.pid===e.pointerId)active=null}
}
games.draw={options:[['画画','Draw'],['比动作','Act'],['说提示','Describe']],rules:()=>[rules('draw'),t('只能用动作比划，不能出声。每题 30 秒。','Act silently. You have 30 seconds.'),t('不说出题目中的字，用语言描述。每题 30 秒。','Describe it without saying any part of the word. 30 seconds.')][variant],
 init(){S.words=words();S.phase=0;S.i=0;S.points=0;S.left=30;S.ink=0;S.size=8;S.strokes=[]},view(){
 $('score').innerHTML='<div class="bar"><span>'+t('题目 ','Round ')+(S.i+1)+' / 6</span><b id="clock">'+Math.ceil(S.left)+'s</b><span>'+t('猜对 ','Solved ')+S.points+'</span></div>'
 if(!S.phase)return partyPass(t('交给出题人','Pass to clue giver'),t('查看词语','Reveal'),'reveal')
 if(S.phase===1)return stage(revealCard(t('只有你能看','For your eyes only'),S.words[S.i],btn(t('开始倒计时','Start timer'),'go','prime')))
 if(S.phase===3)return stage(revealCard(S.ok?t('猜对了','Correct'):t('未猜出','Missed'),S.words[S.i],btn(t('继续','Continue'),'next','prime')))
 const palette=inks.map((color,i)=>'<button data-do="act" data-val="ink'+i+'" aria-label="'+t(['黑','红','蓝','绿'],['Black','Red','Blue','Green'])[i]+'" aria-pressed="'+(S.ink===i)+'" style="--ink-colour:'+color+'"><i></i></button>').join('')
 stage('<div class="drain"><i id="remaining" style="transform:scaleX('+(S.left/30)+')"></i></div>'+
 (variant?'<div class="private privacy"><h2>'+G.rules()+'</h2></div>':'<canvas width="720" height="660" id="pad"></canvas><div class="brushes">'+palette+btn(S.size===8?t('粗笔','Thick'):t('细笔','Thin'),'weight')+btn(t('撤销','Undo'),'undo')+btn(t('清空','Clear'),'clear')+'</div>')+
 group(btn(t('猜对了','Solved'),'yes','prime')+btn(t('跳过','Skip'),'skip')))
 if(!variant)drawPad()
 },act(k){
 if(k==='reveal'&&!S.phase){S.phase=1;return}
 if(k==='go'&&S.phase===1){S.strokes=[];S.phase=2;S.left=30;return}
 if(S.phase===2){
  if(k==='clear'){S.strokes=[];return}
  if(k==='undo'){S.strokes.pop();return}
  if(/^ink[0-3]$/.test(k)){S.ink=+k[3];return}
  if(k==='weight'){S.size=S.size===8?19:8;return}
  if(k==='skip'||k==='yes'){S.ok=k==='yes';S.points+=+S.ok;S.phase=3;return}
 }
 if(S.phase!==3||k!=='next')return false
 if(k==='next'){if(++S.i===6){S.i--;return finish(3,t('猜对 ','Solved ')+S.points+' / 6')}S.phase=0;S.left=30}
 },frame(dt){
 if(S.phase===2){
 const previous=Math.ceil(S.left);S.left=Math.max(0,S.left-dt)
 if(previous!==Math.ceil(S.left)){
  if($('clock'))$('clock').textContent=Math.ceil(S.left)+'s'
  if($('remaining'))$('remaining').style.transform='scaleX('+(S.left/30)+')'
  if(S.left<=5){$('clock')?.classList.add('urgent');ping(655,.08)}
 }
 if(S.left<=0){S.ok=false;S.phase=3;refresh()}}
 }}

