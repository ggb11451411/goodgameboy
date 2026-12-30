'use strict'
// Mode flags may be combined. A friend room, a shared screen and solo play are independent.
const SOLO=1, ONLINE=2, LOCAL=4
const games = {}
function game(id,art,mode,zh,en,genre,englishGenre,hook,pitch,hookEn,pitchEn,sub='',subEn=''){
 games[id]={id,art,mode,name:[zh,en],genre:[genre,englishGenre],hook:[hook,hookEn],pitch:[pitch,pitchEn],sub:[sub,subEn]}
}
game('breakwater','breakwater',SOLO|LOCAL,'裂岸突击','Breakwater','横版跑射','Run & gun',
 '你扫低处，我打天上。','单人出击，或两人同屏闯过 12 个战区。翻身跳上钢架，朝八个方向开火。交替命中首领会增加伤害，队友倒地时靠近就能救援。',
 'You take the ground. I’ll cover the sky.','Go solo or share a screen across 12 sectors. Jump between gantries, fire in eight directions and tag team the bosses for extra damage. Stand by a fallen partner to revive them. Chinese interface.')
game('frostbell','frostbell',SOLO,'霜钟行者','Frostbell','横版动作 · 魂系','Side-scrolling action · Chinese',
 '雪夜里，死去的人又走向了钟楼。','接住来刀再反击，沿断桥杀入旧王座。六境十八关、六座试炼塔、五把武器，最后一声钟响由你决定。',
 'The dead are walking to the bell tower.','Parry the killing blow. Cross six realms, test five weapons in six trial towers and face six guardians. Choose between two endings. In Chinese.')
game('blacktide','blacktide',SOLO,'潮汐黑帆','Blacktide','航海贸易 · 舰队战','Sailing & trade · Chinese',
 '失踪七年的船回港了，甲板上只剩十六双湿靴。','靠岸做生意、招募船员，转过船身用舷炮轰开封锁。穿越六片海域，调查十二处遗迹，追查父亲最后的航程。',
 'Your ship has returned. Where is the crew?','Trade in twelve ports, hire sailors and turn broadside to blast through blockades. Search twelve ruins across six seas for traces of your father. In Chinese.')
game('redline','redline',SOLO,'赤线疾驰','Redline','拉力竞速 · 改装','Rally racing · Chinese',
 '入弯前松油，等车头回正再开氮气。','从日落湖畔跑到雨夜高架，攒奖金改装五辆赛车。拼圈速、攒漂移分、闯末位淘汰门，赢下三十三场生涯赛。',
 'Brake before the bend. Boost on the way out.','Chase rivals across six regions from Alpine sunsets to rain-slick bridges. Tune five cars and take on 33 career races, including drift and elimination events. In Chinese.')
game('undertow','undertow',1,'渊猎','Undertow','海洋吞噬 · 生存','Ocean survival',
 '从珊瑚湾一路猎到深渊。','追逐鱼群，冲破海面，撞毁巡逻艇。沿着海岸潜入海沟，解锁十种鲨鱼，挑战四位深海首领。',
 'Hunt from sunlit reefs to the abyss.','Chase shoals, breach the surface and ram patrols. Follow the coast into the trench, unlock ten sharks and face four deep-sea guardians.')
game('echo-twelve','echo-twelve',1,'十二秒同谋','Echo Twelve','时间循环 · 机关解谜','Time-loop puzzle',
 '十二秒后，谁来替你守住这扇门？','踩住开关，留下分身。让过去的你运送能源、给现在的你开路。三条时间线，二十间实验室，还有每日挑战。',
 'Who holds the door when time resets?','Seal an echo to hold a switch, carry a core and open a path for your future self. Escape 20 chambers across three timelines and try a daily puzzle.')
game('deadshift','deadshift',1,'尸潮突围','Deadshift','僵尸射击 · 数字门','Squad runner',
 '两个人上路，能带多少人冲出去？','拖动队长穿过数字门，打爆轮胎解锁机枪、霰弹枪和磁轨炮。带上冰弩手冲过 12 段废土公路，别让僵尸追上来。',
 'Two survivors start the run. How many make it out?','Steer through number gates, shoot tires to unlock new weapons and freeze the horde with your ice archer. Clear 12 highways and take on Endless.')
game('ironrush','ironrush',1,'钢铁洪流','Iron Rush','编队射击 · 数字门','Squad shooter',
 '再招几个人，还是现在就去抢机枪？','带领 6 人小队冲过 12 座高桥。左右滑动控制编队，移动时全队持续向前直射。穿过左侧蓝门招人，打碎右侧武器箱给全队换枪，回到中间清理尸群。',
 'Recruit a few more soldiers or grab the machine gun now?','Lead six soldiers across 12 bridges. Drag left or right as your squad fires straight ahead. Recruit at blue gates on the left, shoot open weapon crates on the right and clear the horde in the middle.')
game('tidewake','port',1,'潮痕港','Tidewake','港口经营 · 远航','Harbor RPG',
 '一封来自三十年后的信，要你熄灭灯塔。','从一块浮木开始重建港口，派遣船员，打捞 60 艘沉船。在十二座岛上追寻失踪船队，决定谁能拥有明天。',
 'A letter from your future self asks you to put out the light.','Rebuild a port from driftwood. Assign crews, dive through 60 wrecks and hunt a missing fleet across twelve islands. Who gets to keep tomorrow?')
game('moon-brew','herb',1,'月光药铺','Moonbrew','种植炼金','Garden sim',
 '今晚的客人，想买一瓶月光。','在花园里种下药草，等它们成熟，再照着客人的心愿往坩埚里加料。药铺的灯还亮着，第 21 张配方就等你来试。', 
 'Someone wants a bottle of moonlight.','Grow herbs, harvest a handful and mix a potion for the visitor at your counter. Keep the lamp burning until all 21 recipes are in your book.')
game('burger-corner','burger',1,'汉堡街角','Burger Corner','餐厅经营','Restaurant sim',
 '肉还没翻面，队伍已经排到街口了。','先煎肉饼，还是先给柜台补货？亲手叠好第一份汉堡，用赚来的钱雇人接班，再把街角小铺开到第六家。', 
 'Flip the patty. The line’s out the door.','Stock the counter, work the grill and stack your first burger. Hire someone to take the next shift and turn one busy corner into six restaurants.')
game('tideport','fish',1,'潮汐渔港','Tideport','出海钓鱼','Fishing sim',
 '鱼上钩了，先别急着卖。','追着鱼群把船开进浪里，等浮漂一沉就起竿。同一船鱼，两座港口能开出两个价。趁现在靠岸，还是再等一潮？',
 'You’ve landed the fish. Now land the price.','Follow the shoal and set the hook when the float dips. The two ports pay different prices for the same catch. Sell now or wait for the tide to turn.')
game('spider','spider',SOLO,'蜘蛛纸牌','Spider Solitaire','单人纸牌','Solitaire',
 '两张 8 都能接 7，哪一张能帮你翻开暗牌？','把同花色的牌从 K 排到 A，收齐 8 组就通关。单花色练手，双花色和四花色挑战布局。支持点选、拖动、提示和撤销，进度自动保存在当前浏览器。',
 'Two eights can take your seven. Which move uncovers a card?','Build eight runs from king to ace in the same suit. Warm up with one suit or try two and four. Tap or drag cards, ask for a hint or undo a move. Your game saves in this browser.')
games.spider.localized=true
game('eighty','eighty',SOLO|ONLINE,'80分','Tractor 80','四人升级','Trick-taking',
 '闲家已拿 70 分，这张 K 给谁？','和对面的队友打两副牌。亮主、扣底、出拖拉机，闲家抓满 80 分就能上庄。一个人可与电脑练习，2–4 人用五位房间码联机，空位由电脑补齐。',
 'The challengers have 70 points. Who gets your king?','Team up with the player opposite you in this two-deck card game. Call trumps and lead consecutive pairs. The challengers need 80 points to take over the deal. Practice solo or invite friends with a five-digit code. Bots fill the open seats. Chinese interface.')
game('mahjong','mahjong',SOLO|ONLINE,'四川麻将','Sichuan Mahjong','血战到底','Tile strategy',
 '手里有三条、四条，二条和五条还剩几张？','四人血战到底。开局换三张、定缺，胡牌后其余玩家继续，直到三家胡牌或牌墙摸完。单人可跟电脑练习，2–4 人用五位房间码联机，空位由电脑补齐。只记积分，不涉及现金。',
 'You hold the 3 and 4 of bamboo. How many 2s and 5s are still out?','Swap three tiles and choose a suit to clear. After each win, the others keep playing until three players win or the wall runs out. Play solo or use a five-digit room code for 2–4 players. Bots fill empty seats. Points only. Chinese interface.')
game('doudizhu','doudizhu',SOLO|ONLINE,'斗地主','Dou Dizhu','三人扑克','Card strategy',
 '队友只剩一张牌，你出对子还是单张？','一人当地主，两名农民联手，谁先出完牌，哪方就赢。单人可和电脑练习，2–3 人用五位房间码联机，缺一人由电脑补位。每人免费领 10,000 枚虚拟筹码，滑动选牌，也能点「提示」查看能出的牌。',
 'Your teammate has one card left. Lead a pair or a single?','One landlord faces two farmers. Empty your hand to win for your side. Practice against bots or share a five-digit room code with one or two friends. A bot fills any open seat. Start with 10,000 free virtual chips per player. Drag to select cards or tap 提示 for a hint. Chinese interface.')
game('prism','prism',SOLO|ONLINE|LOCAL,'UNO','UNO','四色接牌','Color matching',
 '下家只剩一张，换哪种颜色？','每人 7 张，接同色、同数字或同符号的牌。选明牌还是盲抽？用反转和换色打乱对手，剩一张时记得报牌。2–10 人可用五位码联机，也能同机轮流或和电脑对战。',
 'One card left across the table. Which color will you call?','Match colors, numbers or symbols and race to empty your hand. Take a visible card or draw blind. Call your last card before someone catches you. Play online with a five-digit code, pass one device among 2–10 players or practice with bots. Chinese interface.')
game('bay-tycoon','bay-tycoon',SOLO|ONLINE|LOCAL,'海湾大富翁','Bay Tycoon','地产桌游','Property trading',
 '买下整条街，还是让朋友抬价？','2–6 人同屏轮流玩，或用五位房间码远程联机。掷骰买地、竞拍车站、谈判换地，凑齐同色街区就能盖房收租。缺人时可以让电脑补位。',
 'Buy the street or call for bids?','Trade deeds, bid on stations and build hotels on a 40-space board. Play with bots, share one screen or invite 2–6 players with a five-digit room code. Chinese interface.')
game('canal-guilds','canal',SOLO|ONLINE|LOCAL,'江南行商','Canal Guilds','商路桌游','Trade & strategy',
 '只差一匹绸，织坊却被抢了。','派伙计采茶、烧瓷、织绸，赶在商船离岸前交货。约上两三人抢船单、争三城商印，也能先和电脑过几招。',
 'One bolt of silk short. Your rival took the loom.','Send workers for tea, silk and porcelain. Fill shipping orders before your rivals and claim the seals of three towns. Play against the computer or at a table of two or three.')
game('frostfire','ice',1,'极寒余火','Frostfire','生存建造','Survival',
 '风雪里有人呼救，营火却快熄了。','砍下林子边的树，给火堆续上最后几根柴。走远一点也许能救回一个人，回程时你还看得见火光吗？',
 'Someone is out there. Your fire is fading.','Chop wood at the edge of camp and feed the flames. Push into the blizzard to bring a survivor home while you can still see the glow.')
game('lastlight','beacon',1,'守灯人','Lastlight','手绘塔防','Tower defense',
 '最后一只幽灵漏过去了。快，划一道光！','幽灵潮就要越过防线。搭配四种防御塔，亲手划一道光封住缺口。守过 30 张地图和五位首领，还能去无尽模式试试极限。',
 'A gap in the line. Draw it shut.','Place four kinds of towers and draw walls of light to keep the ghosts off your lighthouse. Face five bosses across 30 maps, then see how long you last in endless mode.')
game('eclipsefall','sun',1,'葬日','Eclipsefall','3D 魂系动作','3D action RPG',
 '黑日之下，先活过那一刀。','穿过沉船的暗舱，从门背后打开回到篝火的捷径。听出下一记重斩的节奏，翻滚或弹反，向六境的十二位守誓者夺回黎明。',
 'Survive the first swing under a dead sun.','Slip below the wreck and unbar a shortcut back to the fire. Read the next heavy swing, roll or parry, and take dawn back from twelve oathkeepers across six realms.')
game('emberblade','maple',1,'烬刃','Emberblade','横版动作肉鸽','Action roguelite',
 '刀锋一碰，就轮到你了。','红枫坂上，迎着来刀弹反，趁敌人失衡追上一串连斩。每次过关都得挑一次强化。这一趟五境，你押雷伤还是押刀法？',
 'Steel meets steel. Now it’s your turn.','Parry under the red maples and punish a stagger with a flurry of cuts. Pick an upgrade after each stage. Take lightning or trust your blade across the Five Realms.','五境篇','Five Realms')
game('godslayer','veil',1,'弑神录','Godslayer','俯视角动作肉鸽','Action roguelite',
 '今夜，祭册上是你的名字。','挑一把遗兵，穿过六境。闪避迎面而来的攻击，夺取神火，把一刀串成一场雷暴。三枚精英印记能打开倒生林的暗门。',
 'Tonight the sun demands your name.','Choose a relic and fight through six realms. Dash into danger, steal divine fire and turn one swing into a storm. Three elite seals reveal a hidden path in the Weald.')
game('eclipsefall2','temple',3,'葬日 II','Eclipsefall II','3D 地牢探索','Dungeon crawler',
 '死在门后两次了？带个朋友。','血幡一路垂进古寺深处。独闯或邀一位朋友，穿过十八座上下交错的迷宫，在五十四位狱主的刀下找出一条生路。', 
 'That door killed you once. Bring a friend.','Follow the blood-red banners into the temple. Trace a path through eighteen vertical labyrinths and face 54 wardens alone or with a partner.','十八狱','Eighteen Hells')
game('iron-vow','steel',3,'刃契','Iron Vow','冷兵器对决','Melee duel',
 '再挡一刀，你的架势就碎了。','灰石要塞里，从六名战士中挑一个。用长兵器卡距离，或拿短刀贴身抢攻。和电脑练手，再约朋友打满一场五局三胜。', 
 'One more block and your guard breaks.','Choose one of six fighters. Hold the line with a long weapon or get inside their reach with a short blade. Spar against the computer or duel a friend in a best of five.')
game('ashen-couriers','bond',2,'灰烬信使','Ashen Couriers','双人协作平台','Co-op platformer',
 '一人坠落，两人同死。','在渡船上换位掌舵，逃过身后崩塌的栈道，再同时跳起敲响古钟。十章六十关，断链或阵亡都会让两人回到上一个共同落脚点。',
 'One fall takes you both.','Trade places to steer the ferry, outrun a collapsing bridge and leap together to toll the bells. If either courier dies, both return to the last shared checkpoint.','共命篇','One Lifeline')
game('ravenhold','crow',ONLINE|LOCAL,'鸦堡','Ravenhold','双人战棋','Co-op tactics',
 '你举盾的方向，决定弩手能不能活。','骑士顶上窄口，弩手绕到侧翼做好标记。把下一步商量好，两人同时行动，在三十场战斗里拆掉六位首领的防线。',
 'The archer lives or dies by your shield.','Block the choke point while your crossbow partner flanks and marks a target. Agree on a move, act together and beat six bosses over 30 battles.')
game('drowned-bells','bell',1,'溺钟','Drowned Bells','弹反回合制','Timed turn-based RPG',
 '晚钟少响了一声。巨像抬起了手。','带三人小队走进暮锈港。选完招也别放下手机，敌人的回合照样要找准时机闪避、弹反，才能撑过十二场巨像战。', 
 'The bell skips a beat. A colossus stirs.','Lead a trio through the port. Stay sharp after you pick your move. Dodge and parry on the enemy turn across twelve battles against towering foes.')
game('saltbound','ship',1,'雾海牌局','Saltbound','牌组构筑','Deckbuilder',
 '甲板下只剩四口气，还往下潜吗？','在三十片海域打磨牌组，靠第五张牌翻倍逆转海战。战斗间隙潜捞沉船、避开暗礁，还能熔掉旧牌强化主力。',
 'Four breaths left. Dive again?','Explore 30 seas and make every fifth card echo. Dive for wrecks, pilot through reefs and melt a spare card to forge another.')
game('twin-comets','comet',SOLO|ONLINE,'双星突围','Twin Comets','双人飞行射击','Co-op shooter',
 '僚机失控了。掉头去救，还是先护住运输舰？','两个人，一红一蓝两架战机。轮流引开炮火，在密集弹幕里撕出一条航线，穿过六片星域，迎击敌方指挥舰。',
 'Your wingmate is down. The convoy is exposed.','Fly Red Wing and Blue Wing together. Trade cover, rescue each other and punch a hole through the barrage on your way to the command ships in six star sectors.')
game('zero-hour','radio',ONLINE|LOCAL,'零点密电','Zero Hour','双人解谜','Co-op puzzles',
 '你掌方向，我管升降。','两座电台，共用一套机关。比对雷达亮点，拼回失踪的录音，再让两条波形重合。三十份卷宗，共一百组谜题。',
 'You steer. I handle the lift.','Share controls across two stations. Match the contact on both radars, splice the missing tape and align two waveforms across 30 cases and 100 puzzles.')
game('rushline','sprint',3,'疾影','Rushline','天台竞速','Rooftop racer',
 '终点前，身后传来冲刺声。','二段跳飞过楼间缺口，落地滑铲过障碍。把最后一次冲刺留给直道，还是用它撞开朋友？先单人试跑，再上天台约战。',
 'One roof to go. Footsteps right behind you.','Double-jump the gap and slide under the next obstacle. Save your dash for the finish or bump your rival out of the way. Run a solo warm-up before racing a friend.')
game('fracture','fracture',1,'崩界','Fracture','物理拆除','Demolition sandbox',
 '三炮能拆掉一栋六层楼吗？','双击跳跃飞到楼顶，换个角度拆楼。试试三炮挑战，慢放回看楼板落在哪里。',
 'Can three shots bring down six floors?','Double-tap jump to fly. Try the three-shot challenge and replay your collapse in slow motion.')
game('skyrail','rail',1,'云轨疾驰','Skyrail','极速跑酷','Endless runner',
 '刚擦过车头，下一列已经进站。','沿海滨高架左右换道，低头滑过横杆，双击踩上滑板。每过一千分列车就更难躲，捡到喷气背包，干脆飞过整条街。', 
 'You cleared one train. Here comes another.','Switch lanes along the coast, duck under the barrier and double-tap to ride your board. The pace jumps every 1,000 points. Grab a jetpack for a shortcut over the tracks.')
game('orbit-feast','void',1,'黑洞大作战','Orbit Feast','城市吞噬','City arena',
 '三分钟前，你连一棵树都吞不下。','先从路牌和街灯下口，越吃洞口越大，直到整栋楼滑进来。在十五座城市挑张地图，和六个电脑对手抢地盘，三分钟见分晓。',
 'From a parking meter to a whole city block.','Start with street signs and lampposts. Grow until entire towers tip into the void. Pick one of fifteen cities and outgrow six computer rivals in three minutes.')
game('volt24','volt',3,'超载24点','Volt 24','算式卡牌','Math & cards',
 '一副牌，谁先算出 24？','2–6 人凭房间码同桌抢答，答对就拿走四张牌。也能独自挑战 52 张测速榜，或在 48 手闯关和无尽模式里叠加暴击。',
 'One deck. Who makes 24 first?','Race 2–6 players for each hand, sprint through a shuffled deck on the leaderboard, or chain critical hits in 48 campaign hands and endless mode.')
game('panic-flush','plumb',1,'憋不住了！','Panic Flush','物理抛射','Physics puzzle',
 '马桶就在面前，偏偏中间横着一根水管。','手指往后一拖，把角度压低一点，再加几分力。找出那条刚好能越过障碍、落进马桶的抛物线，连闯 50 关。', 
 'So close to the bowl. So many pipes.','Drag back, trim the angle and give it a bit more pressure. Find the arc that clears the plumbing and lands in the bowl across 50 increasingly awkward levels.')
game('gas-blast','gas',1,'屁力升空','Gas Blast','单指飞行','One-touch flight',
 '别笑，松口气就掉下去了。','按住放屁升空，松手俯冲。在橡皮鸭、皮搋子和风扇之间反复横跳。飞过 50 关不算完，空中还有 150 卷厕纸等你捡。',
 'One little toot. A whole lot of altitude.','Hold to fart your way skyward and release to dive. Weave between ducks, plungers and fans in 50 levels and try to grab all 150 rolls of toilet paper.')
// Pocket table entries use the same IDs for favourites, recent games and stats.
if (typeof lineup!=='undefined') {
 for (const [slug,cat,zh,en,cn,us] of lineup) {
  const key='fun-'+slug
  const mode=cat===1?LOCAL:slug==='pin'?SOLO:SOLO|ONLINE|LOCAL
  const kind=cat===0?['街机','Arcade']:categories[cat]
  game(key,slug,mode,zh,en,...kind,zh,cn,en,us)
  games[key].mini=true
 }
}
game('summer','0mobile',1,'盛夏未寄出的信','Letters Unsent','恋爱视觉小说 · 校园','Campus romance · Chinese text',
 '七秒钟，全校听见我向三个人求婚。','直播灯亮着，话筒却没插上。下一段即将播出三位当事人的私房话。先拉闸，还是用空白磁带顶掉录音？三条人物线，七个结局。',
 'Three proposals in seven seconds. On the campus radio.','The entire campus just heard you propose to three women. Your mic is unplugged. Stop the tape before it plays their private replies. Three romances and seven endings. Story in Chinese.')
game('nocturne','1mobile',1,'永夜来信','Letters After Midnight','恋爱视觉小说 · 哥特悬疑','Gothic romance · Chinese text',
 '给我送死亡通知的人，长着我的脸。','邮务长说，昨晚给门外那个人开门后，他又埋了你一次。在第十三声钟响前，找到愿意为你作证的人。三条人物线，七个结局。',
 'The courier with your death notice has your face.','A bell keeper, a forger and a knight each hold part of the truth about a city trapped in night. Explore three romances and seven endings. Story in Chinese.')
games.summer.novel=games.nocturne.novel=true

// A game can live on several shelves. Play modes and supported headcounts
// are kept separate so e.g. a three-player search never shows a two-seat room.
const genres={
 action:['动作冒险','Action & adventure'],souls:['魂系挑战','Soulslike'],
 shooter:['射击防守','Shooters & defense'],run:['跑酷竞速','Racing & runners'],
 survival:['生存探索','Survival'],sim:['模拟经营','Simulation'],
 puzzle:['休闲益智','Casual & puzzles'],strategy:['策略战棋','Strategy'],
 tabletop:['棋牌桌游','Cards & board'],arcade:['街机游戏','Arcade'],
 party:['聚会游戏','Party games'],novel:['视觉小说','Visual novels']
}
const genresByGame={
 'spider':'tabletop puzzle',
 'fun-beat':'arcade party','fun-tug':'arcade party','fun-turbo':'arcade party run','fun-signal':'party arcade','fun-vault':'arcade puzzle',
 'fun-echo':'party puzzle','fun-weave':'arcade run','fun-salvo':'strategy arcade','fun-stacker':'arcade puzzle',
 'eighty':'tabletop strategy',
 'mahjong':'tabletop strategy',
 'doudizhu':'tabletop strategy',
 'prism':'tabletop party',
 'bay-tycoon':'tabletop strategy sim',
 'frostbell':'action souls','blacktide':'action sim survival','redline':'run arcade',
 'breakwater':'shooter arcade action',
 'eclipsefall':'action souls','eclipsefall2':'action souls','emberblade':'action souls',
 'godslayer':'action','iron-vow':'action','ashen-couriers':'action puzzle',
 'undertow':'survival action','echo-twelve':'puzzle','deadshift':'shooter run','ironrush':'shooter run',
 'tidewake':'sim survival','moon-brew':'sim','burger-corner':'sim','tideport':'sim',
 'canal-guilds':'tabletop strategy sim','frostfire':'survival sim strategy','lastlight':'shooter strategy',
 'ravenhold':'strategy tabletop','drowned-bells':'strategy action','saltbound':'tabletop strategy',
 'twin-comets':'shooter','zero-hour':'puzzle','rushline':'run','skyrail':'run',
 'fracture':'puzzle sim','orbit-feast':'puzzle','volt24':'tabletop puzzle',
 'panic-flush':'puzzle','gas-blast':'puzzle','summer':'novel','nocturne':'novel',
 'fun-ice':'arcade party','fun-pool':'arcade','fun-guard':'shooter strategy arcade',
 'fun-fuse':'party arcade','fun-coil':'arcade party','fun-pong':'arcade party','fun-mole':'party arcade',
 'fun-drift':'puzzle arcade','fun-tiles':'puzzle','fun-chain':'strategy puzzle',
 'fun-hint':'party puzzle','fun-spy':'party','fun-draw':'party',
 'fun-eight':'tabletop','fun-fort':'tabletop strategy','fun-color':'tabletop party',
 'fun-poker':'tabletop','fun-check':'tabletop party','fun-fish':'tabletop','fun-chess':'tabletop strategy',
 'fun-jump':'tabletop strategy','fun-go':'tabletop strategy','fun-five':'tabletop strategy',
 'fun-fleet':'tabletop strategy','fun-isle':'tabletop puzzle','fun-xo':'tabletop puzzle',
 'fun-pin':'arcade','fun-city':'tabletop sim strategy'
}
const aliases={
 'spider':'蜘蛛纸牌 蜘蛛紙牌 蜘蛛接龙 蜘蛛接龍 纸牌接龙 扑克 单人纸牌 單人撲克 扑克牌 纸牌游戏 单色 双色 四色 单花色 双花色 四花色 solitaire spider patience cards 1 suit 2 suits 4 suits',
 'fun-beat':'节奏 音游 敲鼓 复刻 鼓点 对拍 rhythm drums beat battle','fun-tug':'拔河 手速 较劲 tug of war','fun-turbo':'手速游戏 点击 连点 赛车 tap speed','fun-signal':'手速 反应 红绿灯 reaction',
 'fun-vault':'手速 解锁','fun-stacker':'叠塔 堆叠','fun-echo':'记忆力 memory',
 'eighty':'八十分 80分 升级 拖拉机 打升级 双升 扑克 纸牌 四人 联机 亮主 反主 扣底 甩牌 级牌 2v2 升級 拖拉機 tractor shengji sheng ji eighty points trick taking cards',
 'mahjong':'麻将 四川麻將 麻雀 川麻 成都麻将 四人麻将 四人麻將 三人麻将 双人麻将 麻将牌 血战到底 血戰到底 换三张 換三張 定缺 碰杠 胡牌 听牌 清一色 自摸 七对 棋牌 麻将联机 联机麻将 四人联机 mah jongg mah-jong majiang mj sichuan sichuanese chinese tiles blood battle 3 players 4 players',
 'doudizhu':'斗地主 鬥地主 斗地主三人 三人斗地主 农民 地主 叫分 扑克 纸牌 棋牌 炸弹 王炸 春天 筹码 飞机 三带一 ddz fight the landlord chinese cards poker',
 'prism':'四色牌 四色接牌 纸牌 颜色 配对 桌游 报牌 扑克 反转 跳过 罚抽 加四 卡牌 换色 多人 聚会 cards color colour matching party multiplayer',
 'bay-tycoon':'大富翁 买地 收租 棋盘 地产 拍卖 掷骰 交易 多人 桌游 棋类 盖房 board game property trading dice',
 'frostbell':'魂游 霜钟 弹反 横版 骑士 soulslike parry','blacktide':'海盗 海战 大航海 帆船 港口 贸易 舰炮 pirates ship naval','redline':'赛车 飙车 漂移 拉力赛 氮气 改装 racing drift cars rally',
 'breakwater':'街机 横版射击 跑射 闯关 合作 双打 像素 八向射击 platform shooter pixel run and gun',
 'eclipsefall':'葬日1 葬日一 魂游 硬核 黑日 3D souls soulslike',
 'eclipsefall2':'葬日2 葬日二 十八狱 魂游 法师 3D souls soulslike',
 'emberblade':'五境篇 尽刃 魂游 横版 肉鸽 roguelike',
 'godslayer':'肉鸽 roguelike','iron-vow':'格斗 骑士 1v1 duel fighter',
 'undertow':'鲨鱼 吞噬 大鱼吃小鱼 深海 shark diving','orbit-feast':'黑洞 吞噬 black hole',
 'volt24':'暴击24点 二十四点 扑克 抢答 速算 24 points','moon-brew':'种田 农场 farming farm',
 'tideport':'钓鱼 捕鱼','burger-corner':'汉堡 烹饪 cooking','deadshift':'丧尸 打僵尸 zombies',
 'lastlight':'塔防 守塔','ironrush':'小队 编队 直射 尸潮 僵尸 武器箱 滑动 自由移动 squad zombie weapons drag','zero-hour':'无线电 密码 电台',
 'summer':'galgame 恋爱 校园 双笺 文字剧情 romance','nocturne':'galgame 恋爱 悬疑 双笺 剧情 romance',
 'fun-hint':'猜词 组队 分队 暗号','fun-spy':'谁是卧底 推理 undercover spy','fun-draw':'你画我猜 画画 draw guess',
 'fun-pool':'台球 桌球 撞球 billiards','fun-ice':'空气冰球 air hockey',
 'fun-pong':'乒乓球 pong','fun-coil':'贪吃蛇 snake','fun-chess':'国际象棋 chess',
 'fun-go':'围棋','fun-five':'五子棋','fun-xo':'井字棋 三连棋 tic tac toe','fun-check':'比大小',
 'fun-poker':'扑克 德州','fun-city':'买地 地产','fun-isle':'点格棋','fun-fleet':'海战 战舰'
}
const partySizes={'fun-hint':[4,Infinity],'fun-draw':[2,Infinity],'fun-spy':[3,12]}
const partyPlay=new Set(Object.keys(partySizes))
const coop=new Set(['breakwater','zero-hour','twin-comets','ashen-couriers','ravenhold','eclipsefall2','fun-guard','fun-drift'])
const ids=s=>s.split(' ').filter(id=>Object.hasOwn(games,id))
const allIDs=Object.keys(games)
const onlineOnly=id=>games[id].mode===ONLINE
const groupSize=(g,mode)=>{
 if(!(mode&g.mode))return null
 if(mode===SOLO)return [1,1]
 if(g.id==='eighty')return [2,4]
 if(g.id==='mahjong')return [2,4]
 if(g.id==='prism')return [2,10]
 if(g.id==='canal-guilds'||g.id==='doudizhu')return [2,3]
 if(g.id==='volt24'||g.id==='bay-tycoon')return [2,6]
 return partySizes[g.id]||[2,2]
}
const fits=(g,mode,n=0)=>{
 if(!mode)return true
 const range=groupSize(g,mode)
 return !!range&&(!n||(n>=range[0]&&n<=range[1]))
}
const groupLabel=(g,mode)=>{
 const range=groupSize(g,mode)
 if(!range)return ''
 const [min,max]=range
 return min===max?String(min):max===Infinity?min+'+':min+'–'+max
}
const normalize=s=>s.toLowerCase().normalize('NFKC').replace(/[\s·/・_-]+/g,'')
for(const g of Object.values(games)){
 g.tags=(genresByGame[g.id]||'').split(' ').filter(k=>genres[k])
 g.style=partyPlay.has(g.id)?'party':coop.has(g.id)?'coop':g.mode===SOLO?'':'versus'
 const labels=[...g.name,...g.sub,g.id,...g.genre,...g.tags.flatMap(k=>genres[k]),aliases[g.id]||'']
 g.shortIndex=normalize(labels.join('|'))
 if(g.mini)labels.push('趣味小游戏 playroom')
 if(g.mode&SOLO)labels.push('单人 单机 solo')
 if(g.mode&LOCAL)labels.push('同屏 本地 同机 一起玩 shared screen couch local')
 if(g.mode&ONLINE)labels.push('在线 联机 远程联机 好友房 online')
 if(fits(g,LOCAL,2))labels.push('双人同屏 同屏双人 两人同屏 2人同屏')
 if(fits(g,ONLINE,2))labels.push('双人联机 联机双人 两人联机 2人联机')
 for(let n=3;n<=12;n++)if(fits(g,LOCAL,n)||fits(g,ONLINE,n))labels.push(n+'人')
 if(g.mode&(ONLINE|LOCAL))labels.push('多人 multiplayer')
 if(fits(g,ONLINE,2)||fits(g,LOCAL,2))labels.push('双人 两人 2人 2 players duo')
 if(g.style==='coop')labels.push('双人合作 协作 co-op')
 if(g.style==='versus')labels.push('对战 竞技 pvp versus')
 if(g.tags.includes('souls'))labels.push('魂游')
 g.index=normalize(labels.concat(g.hook,g.pitch).join('|'))
}
// Permanent home lineup, in display order. One hero and the other three covers.
// Adding a release or changing the library order must not replace a featured game.
const features=[
 ['eclipsefall','/eclipsefall/dusk.webp','3D 魂系动作 · 单人','3D action RPG · Solo'],
 ['emberblade','/emberblade/cover.webp','横版动作 · 单人','Action roguelite · Solo'],
 ['eclipsefall2','/eclipsefall2/blood.webp','魂系探索 · 单人 / 双人','Action RPG · Solo / Co-op'],
 ['volt24','/volt24/gaze.svg','算式卡牌 · 单人 / 联机','Math & cards · Solo / Online']
]
const featuredCovers=active=>features.filter((_,i)=>i!==active).map(([id])=>id)
const libraryPicks=ids('undertow emberblade moon-brew iron-vow fun-ice echo-twelve canal-guilds godslayer zero-hour tideport fun-spy eclipsefall2 saltbound frostfire eclipsefall ashen-couriers lastlight')
const arrivals=ids('spider fun-beat fun-turbo fun-tug fun-signal fun-vault fun-salvo fun-echo fun-weave fun-stacker eighty mahjong doudizhu prism bay-tycoon frostbell blacktide redline breakwater undertow echo-twelve summer nocturne ironrush deadshift fracture tidewake')
const sharedPicks=ids('fun-beat fun-turbo fun-tug fun-signal fun-pong fun-weave prism bay-tycoon breakwater fun-ice fun-spy fun-guard fun-draw fun-pool fun-coil fun-hint canal-guilds fun-mole fun-chess fun-drift fun-five zero-hour ravenhold')
const networkPicks=ids('fun-beat fun-turbo fun-tug fun-vault fun-salvo eighty mahjong doudizhu prism bay-tycoon volt24 eclipsefall2 iron-vow zero-hour canal-guilds ashen-couriers twin-comets rushline ravenhold fun-ice fun-chess fun-pool')
const unique=list=>[...new Set(list)]
const libraryOrder=unique([...ids('eclipsefall emberblade undertow volt24 spider eighty mahjong doudizhu prism bay-tycoon frostbell blacktide redline moon-brew fun-ice fun-spy zero-hour iron-vow echo-twelve canal-guilds summer'),...libraryPicks,...allIDs])
function findGames(list,mode=0,genre='',query='',style='',players=0){
 const terms=query.toLowerCase().trim().split(/\s+/).map(normalize).filter(Boolean)
 const filtered=list.filter(id=>{
  const g=games[id]
  return fits(g,mode,players)&&(!genre||g.tags.includes(genre))&&(!style||g.style===style)
   &&terms.every(term=>g.index.includes(term))
 })
 if(!terms.length)return filtered
 const exact=terms.join('')
 const weight=g=>g.name.some(x=>normalize(x)===exact)?0:
   g.name.some(x=>normalize(x).includes(exact))?1:terms.every(t=>g.shortIndex.includes(t))?2:3
 return filtered.sort((a,b)=>weight(games[a])-weight(games[b]))
}
