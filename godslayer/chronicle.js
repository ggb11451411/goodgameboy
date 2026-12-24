'use strict';
// Two responses per witness. The first keeps their promise, the second takes their offer.
// Both leave a record and a different reply. Callbacks refer to choices from this run.
const tale=[
 ['灰上的指纹|Fingerprints in ash',
 '昨晚我把你的名字扔进火里。今早你还站在这儿。把手伸出来。|I burned your name last night. And here you stand. Give me your hand.',
 '他按住你的拇指。祭册上，十二枚指印里有十一枚是你的。|He presses your thumb to the book. Eleven of its twelve prints are yours.',
 ['留下那页|Keep the page','他怕火。把证词缝进我的披风里。|He fears fire. Sew his testimony into my cloak.','火里还有半行字。要是见到那孩子，别叫她的名字。|Half a line is still in the coals. If you meet the child, do not call her by name.','护盾 +20|20 ward',()=>R.shield=Math.min(60,R.shield+20)],
 ['把手按下去|Sign again','用第十二枚指印换炉里的火。|Trade the twelfth print for the flame.','他松开手。你听见墙里有人替你说了声「我愿意」。|He lets go. Inside the wall your voice says, “I will.”','神怒充满|Fill wrath',()=>R.u=100]],
 ['一个活人的坟|A grave for the living',
 '去年你埋我的时候，怕我冷，还往棺材里塞了一件红披风。你看，袖子太长了。|When you buried me you tucked a red cloak in my coffin for warmth. Look. The sleeves are too long.',
 '孩子掀起袖口。铜铃缺了一角，刚好嵌进你剑柄上的凹槽。|The child pulls up a sleeve. The chip missing from her bell fits the notch in your hilt.',
 ['把铃留给她|Let her keep the bell','说好，走散了就摇三下。|Promise to ring three times if we get separated.','我叫小满。名字只告诉你一个人。你可别写下来。|My name is Xiaoman. Only you may know it. Please do not write it down.','生命上限 +12，回复 26|12 max life and 26 healing',()=>{R.max+=12;heal(26)}],
 ['收缴这只铃|Take the bell','这东西已经害死过你一次了。|This thing has killed you once already.','她摊开掌心。铜锈里印着和你一模一样的指纹。|She opens her palm. In the green patina you see your own thumbprint.','破精英或首领架势回复 4 生命|Heal 4 when breaking an elite or boss',()=>R.bellHeal=true]],
 ['一张回程票|A return ticket',
 '这艘船每晚把十二个活人送过去。到早晨，只回来一副盔甲。|Every night I ferry twelve people across. At dawn a single suit of armor comes back.',
 '船板下有人在敲。两声，停一停，又一声。|Something knocks beneath the planks. Twice, a pause, then once.',
 ['掀开船板|Lift the planks','放出藏起来的乘客。|Let the stowaways out.','一双双湿鞋走上码头。老头把桨塞给你，自己跳下海去数人。|Pairs of wet shoes walk ashore. He gives you the oar and dives in to count them.','闪避冷却缩短 12%|12% quicker dash',()=>R.oar=true],
 ['让他开船|Cast off','接过上一位乘客留下的钱袋。|Take the purse left behind.','别回头。你从前每回都回头。|Do not look back. Every time before, you did.','金币 +85|85 gold',()=>R.gold+=85]],
 ['逆风的帆|Against the wind',
 '我把全城的名字缝在船帆上。烧一个名字就破一个洞。后来风从整座城穿了过去。|I sewed the city into a sail. Each burned name left a hole. Then the wind blew through the whole city.',
 '她从你领口拆下一根红线，穿进针眼。|She draws a red thread from your collar and threads her needle.',
 ['帮她补完|Help her mend it','剪下披风补上那些洞。|Cut patches from your cloak.','要是天亮时听见风响，记得抬头。他们会在那里。|If you hear the wind at dawn, look up. They will be there.','完美闪避获得 5 护盾|Perfect dodge grants 5 ward',()=>R.sail=true],
 ['割下主帆|Cut the sail','给下一位乘客做一面白旗。|Give the next passenger a white flag.','她将剪刀递给你。这次，你得亲手来。|She passes you the shears. This time, do it yourself.','移速 +12%|Move 12% faster',()=>R.move+=.12]],
 ['冷下来的铁|Cold iron',
 '师父叫我数头盔。一共十三顶。可祭册上一年才写十二个人。|Master told me to count the helms. Thirteen. The ledger takes only twelve people a year.',
 '最小的一顶还未冷透，里衬沾着一朵白花。|The smallest is still warm. A white flower clings to the lining.',
 ['偷走模具|Steal the mold','别再给孩子铸头盔。|Never forge a helm for a child again.','他用铁钳夹碎模具。炉里传来一声婴儿的啼哭。|He crushes the mold with his tongs. A baby cries somewhere in the furnace.','弹反追加 25 点削架|Parries deal 25 extra poise damage',()=>R.tongs=true],
 ['带走炉火|Take the fire','先借一把火，活着出去。|Borrow enough fire to get out alive.','他把白花扫回炉底。下次见到我，就当从没来过。|He sweeps the flower into the grate. Next time, pretend we never met.','战技威力 +30%|Art power +30%',()=>R.skill+=.3]],
 ['头盔的里侧|Inside the helm',
 '想起来了？你来订这顶盔时，抱着一个孩子。你求我把锁打在里面。|Remember now? You came with a child in your arms. You asked me to put the lock inside.',
 '你摸到一道小小的刻痕。那是给乳牙留的位置。|You trace a tiny notch. Room for a milk tooth.',
 ['打开内锁|Release the lock','请他替下一位继任者卸掉锁。|Make sure the next wearer can leave.','老铁匠把钥匙压在你舌下。难怪每次宣誓，嘴里都是铁味。|He slips the key under your tongue. So that was the iron taste each time you swore.','复活 +1|One revive',()=>R.lives++],
 ['焊死面甲|Seal the visor','只要我不倒下，就轮不到她。|As long as I stand, she is safe.','你听见自己的声音慢慢变成了钟声。|You hear your own voice turn into the toll of a bell.','减伤 13%|Take 13% less damage',()=>R.armor+=.13]],
 ['土中的春天|Spring underground',
 '她每年春天都来认领这个坟头。说下面埋着她爹。可你怎么就不肯躺好呢？|Every spring she comes to her father’s grave. Why can you never stay put?',
 '你的墓碑背面有十二道量身高的横线。最后一道到你的胳膊肘。|Twelve height marks cross the back of your stone. The last comes up to your elbow.',
 ['带走白花|Take the flower','替我记住她有多高。|Remember how tall she was for me.','她把一粒种子塞进你掌心。活人也能长根。|She presses a seed into your palm. The living can put down roots, too.','每房结束额外回复 4|Heal 4 more after each room',()=>R.roots=true],
 ['把碑拔掉|Uproot the stone','让她别再回来扫墓。|Give her no grave to visit.','碑下是空的。你早就替她把自己挖了出来。|An empty grave. You already dug yourself out for her.','暴击伤害 +40%|Critical damage +40%',()=>R.critPower+=.4]],
 ['鹿走过的路|Where the stag went',
 '白鹿从不带死人回家。你看它一直在跟谁。|The white stag never brings the dead home. Look whom it follows.',
 '树后有人穿着你的盔甲，手里提着一个小小的空头盔。|Someone in your armor waits behind a tree, carrying a tiny, empty helm.',
 ['请他领路|Ask for a guide','送她回渡口。|Take her back to the ferry.','鹿低头嗅了嗅你的手。你们两个，连怕的东西都一样。|The stag noses your hand. You two even fear the same things.','护盾 +38|38 ward',()=>R.shield=Math.min(60,R.shield+38)],
 ['追那道影子|Hunt the shadow','记住它的脚步。|Learn the rhythm of its steps.','影子跑一步，你的膝盖就痛一次。|Your knee aches at each step the shadow takes.','闪避追击伤害再加 35%|Dash strikes deal 35% more',()=>R.hunt=true]],
 ['改错一个字|A correction',
 '你们把祭册念反了。第十三行的「继」字，原来写的是「记」。|You misread the thirteenth line. “Inherit” was once “remember.”',
 '抄星员把两张羊皮纸叠到灯前。每个字都对得上，除了那一笔。|She holds two pages up to a lamp. All but a single stroke matches.',
 ['复原旧字|Restore the word','让她把证据抄给每一座城。|Send a copy to every city.','那我得熬个通宵。把天亮的事往后推一会儿，好吗？|I will be up all night. Can you put off dawn for a little while?','重掷 +4，神火威力 +15%|4 rerolls and 15% boon power',()=>{R.rerolls+=4;R.faith+=.15}],
 ['藏起原本|Hide the original','留下一个能接班的人。|Keep a successor ready.','书页合上。星图熄了一角。|The book shuts. A corner of the sky goes dark.','暴击率 +10%|Crit +10%',()=>R.crit+=.1]],
 ['一颗牙的重量|The weight of a tooth',
 '行刑人交班前，得把自己的记忆放在天平上。你只剩这么一点了。|An executioner must surrender all memory before passing on the helm. This is all you have left.',
 '秤盘上是一颗乳牙。你记起她第一次叫你爹，漏了半个音。|A milk tooth. You remember the first time she tried to say “Papa.” She missed a syllable.',
 ['赎回那晚|Buy back the night','把牙留给我。|Let me keep it.','他装作没听见天平碎裂的声音。|He pretends he cannot hear the balance crack.','花 45 金币，复活 +1|Pay 45 gold for a revive',()=>{R.gold-=45;R.lives++}],
 ['交出记忆|Surrender it','让天平归零。|Balance the scales.','你记得该去找一个人。年纪、长相、名字，一点都想不起来。|You know you must find someone. Age, face, name, all gone.','神怒获取 +35%|35% more wrath',()=>R.salt=true]],
 ['日出之前|Before sunrise',
 '陛下问您想要什么样的葬礼。小殿下已经替您挑好了钟。|His Majesty asks how you wish to be buried. Your little heir has already chosen the bell.',
 '门外的人正在排练悲伤。第三声啜泣时，所有人一起跪下。|The court rehearses its grief. On the third sob, everyone kneels.',
 ['敞开宫门|Open the palace','请所有的证人进来。|Let the witnesses come in.','第一个跨过门槛的是一双湿鞋。|A pair of wet shoes crosses the threshold first.','最终战开场削去一半架势|Halve the Sun’s starting poise',()=>R.openCourt=true],
 ['穿上礼服|Dress for court','让他们以为我认命了。|Let them think I accept.','镜中有个人跪下。你还站着。|Your reflection kneels. You remain standing.','生命上限 +24，恢复 40|24 max life and 40 healing',()=>{R.max+=24;heal(40)}]],
 ['第十三行|The thirteenth line',
 '十二个人供太阳升起。第十三个人负责记住他们。你把这差事传给她，她就得永远戴着盔。|Twelve feed the sunrise. The thirteenth remembers. Pass her your work and she must wear the helm forever.',
 '影子摘下面甲。里面是你自己的脸，比你记得的老了十二岁。|Your shadow takes off the visor. Your own face is twelve years older than you remember.',
 ['让影子同行|Bring the shadow','这一次，我们一起念。|This time we read together.','它伸手挽住你的手肘。像一个人扶着年老的父亲。|It takes your elbow, as one would help an aging father.','神怒充满，护盾 +25|Fill wrath and gain 25 ward',()=>{R.u=100;R.shield=Math.min(60,R.shield+25)}],
 ['赶走影子|Dismiss the shadow','我已经知道她叫什么了。|I know her name now.','它还想开口。门在你们之间关上。|It tries to speak. The door closes between you.','直击与战技威力 +22%|Weapon power +22%',()=>R.str+=.22]]
];
const letters=[
 ['夹在袖口的信|Hem of a sleeve','爹，抬棺材的人打瞌睡了。我自己爬出来了。下回你往里放个枕头。|Papa, the bearers fell asleep. I climbed out by myself. Put a pillow inside next time.'],
 ['漂回来的信|Drift mail','我试过了。把一个名字分给很多人记，火就烧不完它。|I tried it. If enough people share a name, the fire runs out first.'],
 ['铁屑里的信|Iron filings','第一顶盔没有锁。大家轮流戴。后来有个人说，轮流太麻烦了。|The first helm had no lock. Everyone took turns until someone called it inconvenient.'],
 ['根须里的信|Tangled roots','你每死一次，我就来这里量一次身高。等我够得着那口钟，就换我叫你起床。|Each time you die I measure myself here. When I can reach the bell I will wake you.'],
 ['写在星背的信|Back of a star','十三这个数可以拆开。十个人站在下面，三个人爬上肩膀，就能敲到钟。|Thirteen comes apart. Ten below, three on their shoulders. Tall enough to reach the bell.'],
 ['没有封口的信|Unsealed','别替我写名字。我已经会写了。明天教你。|Stop signing for me. I can write now. Tomorrow I will teach you.']
];
const gateLines=[
 '我敲了十二年的丧钟。只有你，每回都从棺材里答一声「到」。|Twelve years of tolling. Only you ever answered roll call from inside a coffin.',
 '你来接孩子？她已经替你守了一整年的墓。|Here to collect the child? She has spent a year tending your grave.',
 '我们出港时，船上还没装棺材。|There were no coffins aboard when we sailed.',
 '鲸腹里亮着灯。你听见孩子在练习敲钟，第一下总比后两下重。|A light inside the whale. A child practices ringing. The first toll is always the loudest.',
 '这把刀每断一次，你就忘一个人。还要我动手吗？|Every time this blade breaks, you forget someone. Shall I go on?',
 '火里有人喊了一声「爹」。护手上的铁开始融化。|Someone in the fire calls “Papa.” The iron on your gauntlet melts.',
 '只要不破茧，她就不用长大。你也这样想过吧。|Inside a cocoon she never has to grow up. You thought so too, once.',
 '白鹿用鹿角扒开泥土。墓里躺着一把和你手中一样的兵器。|The stag digs with its antlers. In the grave lies a relic exactly like yours.',
 '我能算出明天几点日出。可我算不出你为什么还要回来。|I know the minute the sun will rise. Why you keep coming back eludes me.',
 '左边放你的记忆，右边放她的明天。别把手按在秤上。|Your memory on the left, her tomorrow on the right. Hands off the scales.',
 '它吐出半只铜铃。缺口朝上，像一弯小小的月亮。|It spits out half a bell. The broken rim turns upward like a little moon.',
 '你可以杀我。明早她会坐在你的位置上，替所有人记得这一刀。|Kill me if you wish. Tomorrow she will take your seat and remember this blow for everyone.',
 '我就是没能走到这里的你。你真的肯让她继承这一切？|I am the you who never made it here. Will you really let her inherit this?'
];
const witnessCount=(r=R)=>r.choices.filter(x=>x===0).length;
const remember=(r=R)=>r.choices[1]===0&&witnessCount(r)>=6&&r.letters.length>=2;
const demand='把铃留给守墓童，履行 6 个约定，读 2 封营火遗书。|Leave the bell with the child, keep 6 promises and read 2 camp letters.';
function initStory(){
 R.choices??=[];R.letters??=[];R.path??=[];R.parries??=0;R.breaks??=0;
 if(R.depth&&R.style==null)R.style=0
}
function face(i){
 return '<div class="portrait" style="--x:'+((i%4)*100/3)+'%;--y:'+((i>>2)*100/3)+'%"></div>'
}
function scene(i,name,line,context=''){
 return '<article class="scene">'+face(i)+'<div>'+small(name)+'<blockquote>'+line+'</blockquote></div></article>'+(context?'<div class="aside">'+context+'</div>':'')
}
function prologue(fallen=false){
 if(!fallen&&db.won.includes(3))return L('爹，你在梦里又说了一遍那十二个名字。这回让我来讲，好不好？|Papa, you said those twelve names in your sleep. May I tell it this time?');
 if(!fallen&&db.won.includes(2))return L('你上次摘了头盔，天就亮了。今天早上他们把头盔送到了我家。爹，为什么里面刻了我的名字？|When you took off the helm, dawn came. They delivered it to my door this morning. Papa, why is my name inside?');
 if(!fallen&&db.won.includes(1))return L('夜里点起的灯快烧完了。摆渡人说，再念一次祭册，也许能找回天亮的办法。|The lamps are nearly out. The ferryman says to read the ledger again. There may be another way to dawn.');
 if(!fallen&&db.won.includes(0))return L('你坐上王座的第一天，有人敲我的门。他们说，是你选的我。|On your first morning as king they knocked. They said you chose me.');
 if(db.deaths&&db.log.length){
  let z=db.log[0].d>>3;
  return L(['我敲了三下棺盖。第四下是你自己敲的。|I knocked on the coffin three times. You made the fourth knock.',
   '鞋已经晒干了。下次跳海前，记得先把盔甲脱了。|Your shoes have dried. Take off the armor before jumping in next time.',
   '你带回一身的灰。我替你拍了一夜。|You came home covered in ash. I brushed your cloak all night.',
   '树根把你送回来的时候，你手里还攥着那束花。|When the roots returned you, you still held those flowers.',
   '你这次睡得好久。我都学会认星星了。|You slept so long this time. I learned the names of the stars.',
   '离他只有一步了，对吗？我都听见你拔刀了。|You were only a step away. I heard you draw your blade.'][z])
 }
 return L('喂，棺材里的人。天快亮了，他们说这次要烧掉我的名字。你能不能先替我拿着这只铃？|Hey, you in the coffin. They say they will burn my name at dawn. Will you hold this bell for me?')
}
function echoes(id){
 const c=R.choices;
 const links=[
  [0,1,'你藏的那张纸上，最后一枚指印很小。她把手指贴上去，刚好合适。|She fits a finger to the last little print on the page you hid. A perfect match.','她看见你拇指上的黑灰，把手缩了回去。|She sees the black ash on your thumb and pulls back.'],
  [1,2,'三声铃响。她还记得约定。|Three chimes. She remembered.','你低头看了一眼掌心。铃还在你手里。|You look down. You still hold the bell.'],
  [2,3,'你救出的乘客正在码头替她拉帆。|The passengers you freed haul on her lines.','她认出了你腰上的钱袋。那是我弟弟的。|She recognizes your purse. “That was my brother’s.”'],
  [4,5,'屋角堆着碎模具。他早知道徒弟会帮你。|Broken molds in the corner. He knew the apprentice would help.','小头盔冷了。他没再问你拿走了什么。|The little helm has cooled. He does not ask what you took.'],
  [5,6,'内锁弹开。隔着头盔，你第一次闻到花香。|The lock gives. For the first time you can smell the flowers.','面甲焊得太牢。她说了两次，你才听见。|The sealed visor muffles her voice. She has to speak twice.'],
  [6,7,'白花在你手心开了第二次。|The flower in your palm blooms a second time.','鹿角上挂着你拔掉的墓碑。|Your uprooted stone hangs from the antlers.'],
  [8,9,'城里传来抄书的沙沙声。称盐人把窗关紧。|Pens scratch throughout the city. The merchant shuts the window.','原本沉甸甸的，压在你胸前。|The original weighs heavy against your chest.'],
  [9,10,'你用舌尖碰了碰那颗乳牙。|Your tongue finds the little tooth.','小殿下？你已经想不起她的样子。|An heir? You cannot remember her face.'],
  [10,11,'开着的宫门外，很多人同时吸了一口气。|Beyond the open doors, a crowd draws breath as one.','大厅空荡荡的，只有礼服的下摆在擦地。|Only the rustle of your robes in the empty hall.']
 ];
 const x=links.find(([a,b])=>b===id&&c[a]!=null);
 if(x)return L(x[2+c[x[0]]]);
 if(db.memory[id]!=null)return L(db.memory[id]===0?'上一轮的约定，还算数吗？|Your last promise is remembered.':'上一次交易留下的印记还在。|The mark of your last trade remains.');
 return ''
}
function meeting(){
 const id=Z*2+Number(S===5),[name,line,detail,...offers]=tale[id],person=L(people[id][0]);
 page('person',()=>head(L(name),L(realms[Z])+'   /   '+(id+1)+' · 12')+
  scene(id,person,L(Fragments.prompts[id]))+'<details class="evidence"><summary>'+L('细看|Look closer')+'</summary>'+para(L(line))+para(L(detail))+para(echoes(id))+'</details>'+
  deck(offers.map(([n,d,r,eff,act],i)=>btn(small(i?L('接受馈赠|Take the offer'):L('约定|Promise'))+title(L(n))+small(L(eff)),()=>{
   act();unique(db.rescued,id);unique(R.people,id);R.choices[id]=i;db.memory[id]=i;unique(db.chronicle,2*id+i);
   R.reply=r;R.replyAt=R.depth+1;makeGates()
  },'card',id===9&&i===0&&R.gold<45)),'two')+
  para(hpText()+'　·　'+L('约定 |Vows ')+witnessCount()+'/6'),'narrow')
}
function response(){
 const id=Z*2+Number(S===5),v=tale[id][3+R.choices[id]];
 page('reply',()=>kicker(L(v[0]))+scene(id,L(people[id][0]),L(v[2]),L(v[3]))+
  footer(btn(icon('book')+L('行记|Log'),()=>logbook(response))+goBtn(L('展开地图|Open atlas'),makeGates)),'narrow')
}
function logbook(back,history=false){
 const pages=history?db.chronicle:R.choices.flatMap((v,i)=>v==null?[]:[2*i+v]);
 page('storyLog',()=>head(L('第十三行|The thirteenth line'),history?L('历世记忆|ALL MEMORIES'):L('本次同行|THIS ASCENT'),back)+
  (history?para(L('已见的对话分支 |Witness paths ')+pages.length+' / 24'):block(title(L('还铃|Return the bell')+' · '+witnessCount()+'/6 · '+R.letters.length+'/2')+para(L(demand))+
  para(L('铜铃 |Bell ')+(R.choices[1]==null?L('待定|Undecided'):R.choices[1]===0?L('在她手中|With her'):L('在你手中|With you')))))+
  Fragments.archive(history)+(history?db.echoes:R.letters).map(z=>scene(z*2,L(letters[z][0]),L(letters[z][1]))).join('')+
  [...pages].reverse().map(k=>{let i=k>>1,t=tale[i],v=t[3+k%2];return scene(i,L(people[i][0])+' · '+L(v[0]),L(t[1]),L(t[2])+'　'+L(v[1])+'　'+L(v[2]))}).join('')+
  (!pages.length?para(L('在第二和第六处落脚，你会遇到这里的人。|Meet witnesses at the second and sixth stops in each realm.')):'')+
  footer(backBtn(back)),'narrow')
}
function epilogue(i){
 let last=[
 '太阳照常升起。你在名单第一行读到「守墓童」。窗外有人敲了三下，等你开门。|The sun rises on time. The first entry reads “Grave child.” Three knocks at the window. Someone waits to be let in.',
 '你砸碎日轮。摆渡者在黑暗中点起第一盏灯。你们走到水边，把剩下的灯一盏盏送出去。|You break the sun. The ferryman kindles a lamp. Together at the water’s edge you send the others out, one by one.',
 '你念完所有名字，摘下头盔。小满握住你的手。第一次，黎明不再索要祭品。门后，侍者把一只小头盔装进了木匣。|You read every name and take off the helm. Xiaoman takes your hand. For once dawn asks for no sacrifice. Behind a door an attendant boxes a little helm.',
 '小满摇了三下铃。你刚念出第一个字，人群便接了下去。每个人只记一小段，谁都不用再戴那顶盔了。|Xiaoman rings three times. At your first word the crowd takes up the roll. Each remembers a little. No one ever wears the helm again.'
 ][i];
 const after=i===3?L('第二天，你睡过了日出。女儿把冰凉的手伸进你脖子里，笑得像个缺牙的孩子。|You sleep through the next sunrise. Your daughter slips cold fingers down your neck and laughs through the gap in her teeth.'):
 R.choices[1]===0?L('她还留着那只铃，等你应一声。|She still has the bell. She waits for you to answer.'):L('铃在你掌心。没有人来取。|The bell rests in your palm. No one comes for it.');
 const voices=R.fates?.[1];
 const memory=voices==null||i<2?'':L([
  '念到圣母时，门后仍旧没有人出声。|At the Mother’s name, the door stays silent.',
  '念到圣母时，门后两个声音一起答了「到」。|At the Mother’s name, two voices answer together.',
  '念到圣母时，门后有个孩子答了两遍。|At the Mother’s name, one child answers twice.'
 ][voices]);
 return scene([13,15,1,14][i],L(endings[i][0]),L(last),memory||after)
}
