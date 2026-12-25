'use strict'
let lastCount=5
function words(){
 const a='灯塔 月亮 风车 鲨鱼 太阳 钥匙 牛奶 演员 眼镜 冰箱 海盗 彩虹 照片 枫叶 皇冠 森林 南极 鲸鱼 钢琴 蘑菇 雨伞 火星 吉他 狮子 小丑 机器人 学校 企鹅 面包 音乐 蛇 白云 头盔 雪人 跑车 鞋子 银行 蛋糕 咖啡 蝴蝶 火山 相机 沙漠 海滩 剑 石头 羽毛 桥 闹钟 雪山 耳机 手套 高塔 剪刀 刀叉 赛马 气球 恐龙 蜡烛 火箭 大象 自行车 樱桃 飞机 地图 警察 章鱼 火车 医生 鱼竿 图书馆 瓶子 兔子 拳击 帽子 望远镜 羽毛球 宇航员 熨斗 潜水 窗户 小狗 饼干 河流 鬼魂 房子'.split(' ')
 const b='Beacon Moon Mill Shark Sun Key Milk Actor Glasses Fridge Pirate Rainbow Photo Maple Crown Forest Arctic Whale Piano Mushroom Umbrella Mars Guitar Lion Clown Robot School Penguin Bread Music Snake Cloud Helmet Snowman Car Shoes Bank Cake Coffee Butterfly Volcano Camera Desert Beach Sword Rock Feather Bridge Clock Peak Headphones Glove Tower Scissors Fork Horse Balloon Dinosaur Candle Rocket Elephant Bike Cherry Plane Map Police Octopus Train Doctor Rod Library Bottle Rabbit Boxing Hat Telescope Badminton Astronaut Iron Diving Window Dog Cookie River Ghost House'.split(' ')
 return shuffle(t(a,b))
}
games.spy={options:[['空白身份','Blank'],['相近词','Similar words']],rules:()=>variant?t('一人拿到相近词。依次描述，投票找出拿到不同词的人。','One player gets a similar word. Describe yours, then vote.'):rules('spy'),
 init(){
 S.n=clamp(+$('players')?.value||lastCount,3,12);lastCount=S.n;S.bad=rand(S.n);S.i=S.phase=0;S.votes=fill(S.n)
 S.pair=variant?shuffle(pick(t(['牛奶 酸奶','月亮 星星','钢琴 吉他','地铁 火车','台球 冰球','雨伞 雨衣','苹果 梨子','汉堡 三明治','足球 篮球','咖啡 奶茶','火山 雪山','蜜蜂 蝴蝶','酒店 公寓','沙滩 沙漠','机场 车站','河流 湖泊','蛋糕 面包'],['Milk Yogurt','Moon Star','Piano Guitar','Subway Train','Pool Hockey','Umbrella Raincoat','Apple Pear','Burger Sandwich','Football Basketball','Coffee Tea','Volcano Mountain','Bee Butterfly','Hotel Apartment','Beach Desert','Airport Station','River Lake','Cake Bread'])).split(' ')):[words()[0],t('卧底 · 不知道词语','Impostor · No word')]
 },view(){
 $('score').innerHTML='<div class="bar">'+t('身份与投票','Roles & votes')+' · '+S.n+'</div>'
 const who='P'+(S.i+1)
 if(S.phase===0||S.phase===3)pass(who,btn(S.phase?t('秘密投票','Vote privately'):t('查看身份','Reveal'),'open','prime'))
 if(S.phase===1)stage('<div class="private"><h2>'+who+'</h2><div class="big">'+S.pair[+(S.i===S.bad)]+'</div>'+btn(t('记住了，隐藏','Hide & pass'),'hide','prime')+'</div>')
 if(S.phase===2)stage('<div class="private"><h2>'+t('轮流描述，不许说原词','Describe without saying the word')+'</h2>'+p(t('从 P','Start at P')+S.first)+btn(t('开始投票','Start voting'),'vote','prime')+'</div>')
 if(S.phase===4)stage(p(who+t(' · 你怀疑谁？',' · Who do you suspect?'))+group(seq(S.n,i=>i===S.i?'':btn('P'+(i+1),i)).join('')))
 },act(k){
 if(k==='open')S.phase++
 else if(k==='hide'){S.phase=0;if(++S.i>=S.n){S.first=1+rand(S.n);S.phase=2;S.i=0}}
 else if(k==='vote')S.phase=3
 else if(S.phase===4){
 S.votes[+k]++;S.phase=3
 if(++S.i===S.n){
  const m=Math.max(...S.votes),top=slots(S.votes,m),ok=top.length===1&&top[0]===S.bad
  S.i=0;finish(3,(ok?t('平民胜','Group wins'):t('卧底胜','Impostor wins'))+' · P'+(S.bad+1)+t(' 是卧底',' was the impostor')+ ' · '+S.pair.join(' / ')+' · '+S.votes.map((v,i)=>'P'+(i+1)+' · '+v).join('　'))
 }}
 }}
games.hint={init(){S.words=words().slice(0,20);S.secret=shuffle([...fill(7,0),...fill(6,1),...fill(6,2),3]);S.open=fill(20);S.phase=0;S.score=[7,6]},view(){
 turnHud(t('剩余','Left'))
 if(!S.phase)return pass(player(S.turn)+' · '+t('队长','Captain'),btn(t('查看密钥','View key'),'key','prime'))
 const peek=S.phase===1
 stage(p(peek?t('记住己方词，避开黑色。说一个词，选择相关数量。','Remember your colour. Avoid black. Give one clue, choose a number.'):t('还能猜 ','Guesses left ')+S.left)+
 '<div style="display:grid;width:100%;grid-template-columns:repeat(4,1fr);gap:5px">'+S.words.map((w,i)=>{
 let c=S.secret[i];return '<button class="word '+((peek||S.open[i])&&c<2?tint(c):'')+'" '+(peek||S.open[i]?'disabled':'data-do="act" data-val="'+i+'"')+' style="'+(peek||S.open[i]?'opacity:'+(S.open[i]?.55:1)+';'+(c===2?'background:#9395ad;color:#141526':c===3?'background:black':''):'')+'">'+w+'</button>'
 }).join('')+'</div>'+group(peek?seq(S.score[S.turn],i=>btn(i+1,'n'+(i+1))).join(''):btn(t('结束本轮','End turn'),'skip')))
 },act(k){
 if(k==='key'){S.phase=1;return}
 if(k.startsWith('n')){S.phase=2;S.left=+k[1]+1;return}
 if(k!=='skip'){
  let c=S.secret[k];S.open[k]=1
  if(c===3)return finish(1-S.turn,t('踩中黑格','Black tile'))
  if(c<2&&!--S.score[c])return finish(c)
  if(c===S.turn&&--S.left)return
 }
 S.turn^=1;S.phase=0
 }}
games.draw={options:[['画画','Draw'],['比动作','Act'],['说提示','Describe']],rules:()=>[rules('draw'),t('只能用动作比划，不能出声。每题 30 秒。','Act silently. You have 30 seconds.'),t('不说出题目中的字，用语言描述。每题 30 秒。','Describe it without saying any part of the word. 30 seconds.')][variant],
 init(){S.words=words();S.phase=0;S.i=0;S.points=0;S.left=30},view(){
 $('score').innerHTML='<div class="bar"><span>'+t('题目 ','Round ')+(S.i+1)+' / 6</span><b id="clock">'+Math.ceil(S.left)+'s</b><span>'+t('猜对 ','Solved ')+S.points+'</span></div>'
 if(!S.phase)return pass(t('交给出题人','Pass to clue giver'),btn(t('查看词语','Reveal'),'reveal','prime'))
 if(S.phase===1)return stage('<div class="private"><h1>'+S.words[S.i]+'</h1>'+btn(t('开始倒计时','Start timer'),'go','prime')+'</div>')
 if(S.phase===3)return stage('<div class="private"><h2>'+S.words[S.i]+'</h2>'+p(S.ok?t('猜对了','Correct'):t('未猜出','Missed'))+btn(t('继续','Continue'),'next','prime')+'</div>')
 stage((variant?p(G.rules()):'<canvas width="720" height="660" id="pad" style="background:#fff9e7;width:min(100%,53dvh)"></canvas>')+group(btn(t('猜对了','Solved'),'yes','prime')+btn(t('跳过','Skip'),'skip')+(variant?'':btn(t('擦除','Clear'),'clear'))))
 if(!variant){
 const el=$('pad'),c=el.getContext('2d');c.strokeStyle='#252640';c.lineWidth=7;c.lineCap='round';let last=null
 S.strokes??=[]
 for(const [x,y,u,v] of S.strokes){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 const pos=e=>{const b=el.getBoundingClientRect();return [(e.clientX-b.left)*720/b.width,(e.clientY-b.top)*660/b.height]}
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);last=pos(e)}
 el.onpointermove=e=>{if(!last)return;c.beginPath();c.moveTo(...last);let next=pos(e);S.strokes.push([...last,...next]);last=next;c.lineTo(...last);c.stroke()}
 el.onpointercancel=el.onpointerup=()=>last=null
 }
 },act(k){
 if(k==='reveal')S.phase=1
 if(k==='clear'||k==='go')S.strokes=[]
 if(k==='go'){S.phase=2;S.left=30}
 if(k==='skip'||k==='yes'){S.ok=k==='yes';S.points+=+S.ok;S.phase=3}
 if(k==='next'){if(++S.i===6){S.i--;return finish(3,t('猜对 ','Solved ')+S.points+' / 6')}S.phase=0;S.left=30}
 },frame(dt){
 if(S.phase===2){S.left-=dt;if($('clock'))$('clock').textContent=Math.max(0,Math.ceil(S.left))+'s'
 if(S.left<=0){S.ok=false;S.phase=3;refresh()}}
 }}

