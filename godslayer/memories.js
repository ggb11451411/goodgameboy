'use strict';
// Four beats before the encounter, two after it. The final beat, and the
// keepsake in the next room, depend on what actually happened on the floor.
const vignettes=[
 {
  title:'慢一拍|A beat late',cue:0,
  trail:['晨钟响过三遍，东门就落锁。|The east gate locks at the third toll.',
   '门框上全是小手摸过的亮印。|Small hands have polished the doorframe.',
   '一个男孩坐在台阶上，拼命系鞋带。|A boy on the steps fumbles with his laces.'],
  before:['埃诺从不误时。|Eno was never late.','今天，他往东门看了七次。|Today he has checked the east gate seven times.',
   '第一声。第二声。|One. Two.','「等等。他才刚学会。」|“Wait. He only just learned.”'],
  after:'铜钟把他的手震得发抖。|The bell leaves his hands shaking.',
  end:['门缝里夹着半截鞋带。|Half a lace sticks out under the gate.','门合上了。门里响起两只鞋的声音。|The gate shuts. Two shoes patter away inside.'],
  trace:['鞋带上打着一个死结。|A lace knotted too tight to undo.','一双小鞋，跑得比你还快。|A pair of shoes overtakes you.']
 },
 {
  title:'点名|Roll call',cue:0,
  trail:['这里的孩子上课从不答「到」。|The children here never answer the roll.',
   '上个答到的孩子，第二天成了墙上的金字。|The last to answer was gilded onto the wall.',
   '祭册上，领读人的签名是你的。|You signed the roll as the one who calls.'],
  before:['「听见自己的名字，就看着我。」|“When you hear your name, look at me.”',
   '「我摇头，你们就别出声。」|“If I shake my head, stay quiet.”',
   '门外，你照着祭册念了下去。|Outside, you keep reading down the roll.',
   '「小满。」|“Xiaoman.”'],
  after:'你的刀落下去。她还在摇头。|Your blade falls. She is still shaking her head.',
  end:['门后，孩子们还在等她摇头。|Behind the door they still wait for her to shake her head.',
   '你第一次替孩子答了「到」。|For the first time you answer in their place.',
   '一根线断了。另一头还在轻轻地拽。|One thread snaps. A small hand still tugs the other.'],
  trace:['码头点名。两件小斗篷挂在原处。|Roll call at the quay. Two little cloaks still hang there.',
   '两行湿脚印绕开你，朝海边跑了。|Two trails of wet feet give you a wide berth.',
   '一串小脚印走了几步，又折回来等。|One trail of footprints doubles back to wait.']
 },
 {
  title:'最后一刀|The last cut',cue:1,
  trail:['救生艇的名册上，提督排在最后。|The admiral is last on the lifeboat list.',
   '斧柄断了。缆绳上有十七道豁口。|A split handle. Seventeen nicks in the hawser.',
   '两门侧炮把小艇死死拴在沉船上。|Two gun carriages lash the skiff to the wreck.'],
  before:['他把桨递给了最后一个水手。|He gives the last sailor his oar.',
   '回身一斧。缆绳只断了一半。|One swing. The cable holds by a thread.',
   '大船开始拖着小船往下沉。|The ship starts taking the skiff down with her.',
   '「朝这儿打！别看我！」|“Fire here! Keep your eyes off me!”'],
  after:'他把空着的那只手举得很高。|He raises his empty hand high.',
  end:['绳子绷紧了。海面又平了。|The cable goes taut. The sea goes flat.',
   '小艇漂出去很远，还有人在向他回礼。|Far out to sea, a sailor still salutes.'],
  trace:['岸上只剩一截湿缆。|A length of wet rope washes up.','搁浅的小艇上，十七个人刻下了名字。|Seventeen names cut into a beached skiff.']
 },
 {
  title:'借一口气|Borrowed breath',cue:1,
  trail:['鲸背上，有人刚刚晾过衣裳。|Fresh laundry hangs on the whale’s back.',
   '整条街都在跟着它呼吸。|A whole street breathes with it.',
   '潮眼每亮起一次，教堂就浮高一寸。|Each bright eddy lifts the chapel an inch.'],
  before:['海淹过钟楼时，它接住了整座城。|When the belfry sank, it caught the city.',
   '一艘纸船挠了挠它的眼皮。|A paper boat tickles its eyelid.',
   '下面的人喊，上浮。上浮。|From below comes a chant. Up. Up.',
   '它只剩一口气了。|It has one breath left.'],
  after:'鲸松开了背。|The whale eases its back.',
  end:['那艘小船，成了海面上唯一的屋顶。|A paper boat is the only roof above water.',
   '十二扇窗同时打开，抢着喘气。|Twelve windows fly open, gasping for air.'],
  trace:['纸船翻了。底下写着地址。|An address under a capsized paper boat.','窗户里飘出煎鱼的味道。|A smell of frying fish drifts from the windows.']
 },
 {
  title:'钝刀|A blunt edge',cue:2,
  trail:['军械库退回了三百把刀。|The armory returned three hundred blades.',
   '每一把都切得开铁，切不断棉线。|Each cuts iron but leaves cotton intact.',
   '两座铁砧上，刻着行刑所的印。|Both anvils bear the executioner’s seal.'],
  before:['工钱三枚铜子。磨快一把刀。|Three coppers to sharpen a blade.',
   '昨夜他亲眼看见这刀用在了谁身上。|Last night he saw who it was used on.',
   '今早，三百把刀全卷了刃。|This morning, three hundred edges curl.',
   '「剩你手里这一把了。」|“Only the one in your hand left.”'],
  after:'他把最后一枚铜子退给你。|He returns the last copper.',
  end:['隔壁的学徒接过了订单。|The apprentice next door takes the order.',
   '两座铁砧都碎了。学徒终于下了工。|With both anvils gone, the apprentice goes home.'],
  trace:['锉刀又响起来。|The file rasps again.','那枚铜子给学徒买了张车票。|One copper bought the apprentice a ticket.']
 },
 {
  title:'取暖费|The price of heat',cue:2,
  trail:['王宫的雪一落地就化。|Snow melts on the palace steps.',
   '城外，面包得用锤子敲开。|Outside the walls, they crack bread with hammers.',
   '炉心绕得越快，宫里越暖。|The faster the cores turn, the warmer the court.'],
  before:['头一年，火挨家挨户送。|The first year, fire went door to door.',
   '后来，宫里给它套上了铁链。|Then the palace put it in chains.',
   '两枚炉心，把热往墙里抽。|Twin pumps draw the heat inside the walls.',
   '它拖着整座王宫向你扑来。|It lunges at you, dragging a palace behind it.'],
  after:'风箱停了。窗外下起雪来。|The bellows stop. Snow falls outside.',
  end:['今夜依然只有一扇窗是暖的。|One window stays warm tonight, as always.',
   '巷子里，冻了三年的水壶吹了声口哨。|A kettle frozen three years gives a whistle.'],
  trace:['冻硬的半块面包。|Half a loaf, hard as stone.','屋檐化了，雪水滴了你一脖子。|The thaw drips down your collar.']
 },
 {
  title:'不准长大|No growing up',cue:2,
  trail:['女王每年都给臣民过六岁生日。|Every year the queen gives her subjects a sixth birthday.',
   '床沿刻了四十七道。|Forty-seven notches on a bedstead.',
   '茧里有人拿指甲划着同一个字。开。|A nail scratches one word inside a cocoon. Open.'],
  before:['「在我这里，没人会老。」|“No one grows old here.”',
   '茧里一个男人喊她妈妈。|A grown man in silk calls her Mother.',
   '她抽紧丝线。那声音又变小了。|She tightens the silk. His voice grows small again.',
   '「听，多乖呀。」|“There. Such a good boy.”'],
  after:'一只飞蛾停在空王座上。|A moth settles on the empty throne.',
  end:['林子里又响起了童谣。|The nursery rhyme starts again in the trees.',
   '一个白发男人，过了他的七岁生日。|A white-haired man turns seven.'],
  trace:['树梢上粘着新丝。|Fresh silk in the branches.','七根蜡烛，一根都舍不得吹。|Seven candles. He cannot bear to blow them out.']
 },
 {
  title:'过桥|The crossing',cue:1,
  trail:['火烧断了山路。蹄印到崖边就没了。|Fire cuts the pass. Hoofprints end at the cliff.',
   '脚下的桥，每隔一会儿就要喘口气。|Every so often the bridge has to breathe.',
   '鹿灵在啃桥根。最后两个人还没过去。|Spirits gnaw the bridge. Two walkers remain.'],
  before:['白鹿把角搁在了对岸。|The hart rests its antlers on the far bank.',
   '每走过一个人，它就跪低一点。|It kneels a little lower with every crossing.',
   '寄生的影子闻到了血。|The parasites scent blood.',
   '它朝你低下头，露出了颈子。|It bows to you, baring its neck.'],
  after:'漫山的人都停下来，向山谷低头。|Along the ridge, every traveler bows.',
  end:['山谷里还回荡着两声呼救。|Two cries still echo in the ravine.',
   '春天，桥上开出了第一朵花。|In spring the bridge puts out a flower.'],
  trace:['两盏找人的灯在谷底晃。|Two search lamps sway below.','一瓣白花落进你领口。|A white petal slips under your collar.']
 },
 {
  title:'漏掉一颗|One star short',cue:1,
  trail:['钦天台用星图征税，也用它抓人。|The court uses star charts to levy taxes and find people.',
   '图上没有你昨晚借宿的村子。|Last night’s village is missing.',
   '两座星门对准它时，全村都熄灯。|When both gates align, the village goes dark.'],
  before:['星司第一次算错，漏了一座村。|His first mistake cost the map a village.',
   '王命他再看清楚些。|The king told him to look harder.',
   '第二天，他蒙着眼进了宫。|Next morning he came to court blindfolded.',
   '「你也没看见，对吧？」|“You saw nothing either, did you?”'],
  after:'观星台上只剩一张空图。|A blank chart on the observatory floor.',
  end:['远处，搜山的火把排成一颗新星。|Torches on the mountain form a new star.',
   '山里有人偷偷点了一盏灯。又一盏。|One light dares to shine. Another follows.'],
  trace:['有人在挨家挨户敲门。|A knock at every door.','门缝里推出来一碗热汤。|A bowl of soup slides under the door.']
 },
 {
  title:'谁来付|Who pays',cue:0,
  trail:['天使的右翅比左翅短了许多。|One wing is much shorter than the other.',
   '每放走一个孩子，秤盘就多一根羽毛。|For each child freed, a feather on the scale.',
   '小满把手套摘下来。她以为这就够了。|Xiaoman offers a mitten. She thinks it will be enough.'],
  before:['「要过秤的，还有谁？」|“Who is left to weigh?”',
   '天使摸了摸右边最后一根羽毛。|She feels for the last feather on her right.',
   '小满踮起脚，把手套往上放。|Xiaoman stands on tiptoe to put up her mitten.',
   '秤没动。她把另一只也摘了。|Nothing. She takes off the other one too.'],
  after:'秤平了。小满把两只手套都拿了回来。|Balance. Xiaoman gets both mittens back.',
  end:['「你家远吗？我陪你走回去。」|“Is it far? I’ll walk you home.”',
   '羽毛留在翅膀上。你的手老了十年。|She keeps her feather. Your hands age ten years.'],
  trace:['雪地里，多了一大一小两行脚印。|Two sets of prints in the snow, one small.','手套太小了。她硬往你手上套。|The mittens are tiny. She tries them on you anyway.']
 },
 {
  title:'赊一夜|A night on credit',cue:2,
  trail:['已经六十二天没有天黑了。|No night for sixty-two days.',
   '孩子们管闭眼叫「装月亮」。|Children call closing their eyes “playing moon.”',
   '两枚日印把太阳钉死在正午。|Two seals pin the sun to noon.'],
  before:['人们求它吃掉太阳。|They begged it to swallow the sun.',
   '火烫穿了上颚。它不肯松口。|The fire burns through its palate. It holds on.',
   '两道锁链钉住了白昼。|Two chains nail the day in place.',
   '让它的爪子，落在锁上。|Bring its claws down on the locks.'],
  after:'狮子终于把头搁在前爪上。|The lion finally rests its head on its paws.',
  end:['夜只够人闭一次眼。|Night lasts the length of a blink.',
   '城里最后一个醒着的人，替它盖上了旗。|The last to sleep pulls a flag over its shoulders.'],
  trace:['正午的影子又缩了回去。|The noon shadows shrink again.','城里有人打起了呼噜。|Somewhere in the city, a snore.']
 },
 {
  title:'轮到你了|Your turn',cue:2,
  trail:['王座背后，没有神的名字。|No god’s name on the back of the throne.',
   '只刻着一代代行刑人的身高。越来越矮。|Only the heights of headsmen. Each one shorter.',
   '最下面那一横，是你替小满量的。|The lowest mark is in your hand. Xiaoman’s height.'],
  before:['「哪有什么祭品。」|“Sacrifices? Oh dear, no.”',
   '「我只是找人来换班。」|“I’m looking for my relief.”',
   '两枚日核里，各坐着一个戴盔的孩子。|A child in a helm sits inside each sun.',
   '「上回，你也是这么哄她的。」|“You told her the same thing last time.”'],
  after:'王座裂开。里面塞满了垫脚的小凳子。|The throne splits open. Footstools spill out.',
  end:['还没等你坐下，里面已经有人答到。|Before you sit, a voice inside answers the roll.',
   '两顶小头盔滚下台阶。里面空了。|Two little helmets tumble down the steps. Empty.'],
  trace:['凳子底下的敲门声还没停。|The knocking under the stool goes on.','小满把凳子搬来，跟你站得一样高。|Xiaoman climbs a stool to meet you eye to eye.']
 },
 {
  title:'上一次|The last time',cue:0,
  trail:['镜框里卡着一截红披风。|A red hem caught in the mirror.','倒影先你一步垂下了刀。|Your reflection lowers its blade before you do.','听，那一刀有回声。|Listen for the echo of the blade.'],
  before:['第十二遍。他又把刀举了起来。|For the twelfth time he raises the blade.',
   '镜子里的人和你一样，缺了一根小指。|The man in the glass is missing the same little finger.',
   '「我试过砸镜子。每一片里，都有我。」|“I broke the glass once. I was in every piece.”',
   '「这次，接住我。」|“Catch me this time.”'],
  after:'雪落在旧头盔里。|Snow gathers in the old helm.',
  end:['小满弯下腰，一片片地捡你。|Xiaoman picks you up, piece by piece.',
   '她接过头盔。两个爹，同时松了手。|She takes the helm. Both fathers let go.'],
  trace:['碎镜里的人还在挥刀。|A blade still falls in the shards.','雪里，两副脚印合成一副。|Two sets of tracks become one.']
 }
];

// Each ordinary stop carries one line. The fourth line comes from play.
// This also lets a player who skipped a scene read its outcome later.
const Fragments=(()=>{
 const prompts=[
 '伸手。祭册上十一个指印，都是你的。|Your thumb, please. Eleven prints in this book are yours.',
 '你埋我的时候，给的披风太长了。|The cloak you buried me in is much too long.',
 '去时十二个人，回来一副盔甲。|Twelve out. One suit of armor back.',
 '那一船人里，谁买了回程票？|Who on board bought a return ticket?',
 '小头盔照着谁的脑袋打的？|Whose head did they fit that little helm to?',
 '锁在里面。你自己扣上的。|The catch is inside. You fastened it yourself.',
 '你去年埋下的东西，开花了。|What you buried last year has flowered.',
 '每年都有两个你来找我。|Two of you come looking for me every year.',
 '一张图能烧掉。一城人记得呢？|One chart burns easily. What about a city’s memory?',
 '这颗乳牙，你还认得吗？|Recognize this baby tooth?',
 '殿下，门外那些人，要赶走吗？|Shall I send the crowd away, Your Highness?',
 '你走以后，这顶盔谁戴？|When you go, who wears the helm?'
 ];
 function words(d=R.depth){
  let id=d===29&&R.secret?12:d>>2,m=vignettes[id];
  if(id===12||d%4===3)return m.end[R.fates?.[id]]||gateLines[id];
  return m.trail[d%4]
 }
 function rememberRoom(){
  (R.leaves??=[])[R.depth]=words();(db.leaves??=[])[R.depth]=words()
 }
 function line(s=words()){return '<div class="shard"><i></i>'+L(s)+'</div>'}
 function archive(history){
  const src=history?db:R;
  return '<details class="evidence"><summary>'+L('沿途残页|Along the road')+' · '+(src.leaves||[]).filter(Boolean).length+' / 48</summary>'+
    (src.leaves||[]).map((s,j)=>s?para(small(String(j+1).padStart(2,'0'))+'　'+L(s)):'').join('')+'</details>'+
    Object.keys(src.fates||{}).filter(k=>src.fates[k]!=null).reverse().map(k=>{
     const v=vignettes[k],n=src.fates[k];
     return '<details class="evidence"><summary>'+L(bosses[k][0])+'　·　'+L(v.title)+'</summary>'+
       para(L(v.end[n]))+para(L(v.trace[n]))+'</details>'
    }).join('')
 }
 function set(id){
  let v=boss?.outcome||0;
  (R.fates??={})[id]=v;(db.fates??={})[id]=v;
  R.keepsake=id
 }
 function start(){
  if(!land||!mission)return;
  // A real, walkable side tile close to the entrance. Collecting nothing
  // never gates progression, enemies, or any of the original four endings.
  const id=R.keepsake,home=land.anchors[0];
  const spots=land.tiles.filter(q=>q!==home&&dist(q,home)<390&&dist(q,home)>102&&
   rocks.every(r=>dist(q,r)>78)&&(!altar||dist(q,altar)>100)&&mission.tag.every(r=>dist(q,r)>92));
  if(!spots.length)return;
  const q=spots.sort((a,b)=>dist(a,home)-dist(b,home))[Math.min(2,spots.length-1)];
  mission.sign={x:q.x,y:q.y,id:id??(R.depth>>2),past:id!=null,v:R.fates?.[id]||0};
  if(id!=null)delete R.keepsake
 }
 function step(){
  let q=mission?.sign;
  if(!q||q.found||dist(P,q)>77)return;
  q.found=true;let s=q.past?vignettes[q.id].trace[q.v]:words();
  mission.local=L(s);mission.untilLocal=elapsed+3.6;
  ring(q,109,'#ffd6a3');
  if(!q.past)return;
  if(q.v===1){
   if(q.id===0){for(let e of foes)e.stun=Math.max(e.stun,2);label(P,L('缓钟|DELAY'),'#fbd694',true)}
   else if([1,2,7,9,12].includes(q.id)){shield(12);label(P,L('护盾 +12|WARD +12'),'#9bf7f2',true)}
   else if([3,5,8].includes(q.id)){heal(12);label(P,L('生命 +12|LIFE +12'),'#baefa2',true)}
   else{P.art=0;addU(20);label(P,L('神怒 +20|WRATH +20'),'#fbd694',true)}
  }else if(q.v===2){shield(6);label(P,L('护盾 +6|WARD +6'),'#9bf7f2',true)}
 }
 function draw(){
  const q=mission?.sign;if(!q)return;
  const {x,y,id,v,past,found}=q,c=found?'#bb9579':'#ffe6b0';
  if(!found){glow(x,y-16,51,'#f69c64');gem(x,y-63+sin(clock*3)*4,4,7,'#fff0be')}
  const a=colors[Math.min(5,id>>1)];
  if(id===1){
   for(let j=0;j<(past?[0,2,1][v]:2);j++)for(let i=0;i<6;i++){
    let k=x+20*j+(i%2)*8;
    oval(k,y-i*12,3,'#e4c7a8',0,5);oval(k+1,y-i*12-6,2,c)
   }
   beam(x-23,y+7,x+15,y+11,'#ef4148',3);beam(x+15,y+11,x+28,y+2,'#ef4148',2)
  }else if(id===0||id===4||id===12){
   beam(x-25,y,x+24,y,'#986d48',7);beam(x-11,y-2,x+11,y-37,c,6);beam(x-13,y-20,x+5,y-9,'#e69454',4);
   if(past&&v)beam(x+14,y-6,x+29,y-20,c,4)
  }else if(id===2||id===3){
   for(let k=0;k<4;k++)beam(x-27+5*k,y-15+4*k,x+25-4*k,y-15+4*k,c,4);
   beam(x,y-16,x,y-50,c,2);gem(x+8,y-34,9,13,past&&!v?'#736579':a)
  }else if(id===6||id===7){
   beam(x,y,x,y-40,css(),4);for(let k of [-1,1]){
    beam(x,y-14,x+21*k,y-39,css(),3);
    for(let j=1;j<4;j++)gem(x+k*(18-j*4),y-j*8-12,6,9,css())
   }
  }else{
   oval(x,y-4,22,'#906a4b',0,8);beam(x,y-9,x,y-42,c,3);oval(x,y-35,16,css(),2);
   if(!past||v){glow(x,y-35,38,a);gem(x,y-35,7,13,c)}
  }
  if(!found&&dist(P,q)<205)ink(L(past?'遗物|RELIC':'字迹|NOTE'),x,y+36,17,c);
  function css(){return past&&!v?'#887164':c}
 }
 return {prompts,line,rememberRoom,archive,set,start,step,draw}
})();
