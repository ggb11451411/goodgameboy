'use strict';
// World, armory and pact inscriptions. Strings use Chinese | English.
const realms=['殓钟圣院|Belfry of Ash','覆舟港|Drowned Reach','熔心王炉|Furnace of Kings','倒生林|Weeping Weald','无月星宫|Lunar Archive','日冕王庭|Solar Court'];
const numerals=['I','II','III','IV','V','VI'];
const omens=['钟鸣震地|Bell strikes','潮水横扫|Tidal sweep','熔岩喷涌|Lava vents','荆棘追猎|Hunting briars','星轨交错|Astral crossing','日蚀光环|Eclipse rings'];
const colors=['#f5bf7d','#79e3da','#ff8543','#c4e48e','#b7bbff','#ffe889'];
const arms=[
['断祷|Vesper','长剑|Sword','三连斩，末击横扫。战技释放三道剑气。|Three cuts, ending with a wide sweep. Art casts three piercing crescents.',134,33,.285,1.26,'#ffe2ad','斩浪|Cleave','剑气回旋|Returning waves','末击附加雷霆|Lightning finisher','断祷|Vesper','归潮|Ebb','霹雳|Fulminant'],
['穿圣|Nail','长枪|Pike','长距离贯刺。战技穿阵，沿途无敌。|Long thrusts. Vault through a line of foes unharmed.',205,39,.32,.42,'#c8eeff','破阵|Vault','枪尖伤害翻倍|Double tip damage','穿阵后引爆落点|Blast after vault','穿圣|Nail','白棘|Thorn','飞星|Comet'],
['挽歌|Dirge','战弓|Bow','远射，第三箭穿透。战技降下连续箭雨。|Every third arrow pierces. Art blankets an area in arrow rain.',690,35,.35,0,'#ebd590','箭雨|Volley','三箭散射，各 52%|Triple shot at 52%','命中爆裂|Explosive arrows','挽歌|Dirge','三弦|Trio','流焰|Firefall'],
['墓碑|Gravestone','巨斧|Axe','慢速大范围重斩。战技持续旋斩，可移动。|Heavy sweeping blows. Move freely during a spinning art.',156,70,.55,1.67,'#ffc180','飓风|Whirl','全周横扫|Full-circle blows','每击震地|Impact tremors','墓碑|Gravestone','屠轮|Wheel','崩岩|Quake'],
['窃火|Cinders','双匕|Daggers','五连快刺。战技瞬袭近敌，连续刺杀。|Five fast strikes. Art blinks to prey for a flurry.',97,17,.139,1.1,'#ff9e91','瞬杀|Flurry','近身暴击率 +28%|Close crit +28%','每击飞出血刃|Blood knives on hit','窃火|Cinders','猩红|Rouge','千刃|Barrage'],
['渊典|Abyss','禁书|Grimoire','发射追踪咒弹。战技创造牵引黑洞。|Homing orbs. Art summons a vortex that pulls foes in.',605,40,.39,0,'#bfa5ff','虚空|Vortex','咒弹穿透|Piercing spells','双弹追踪，各 70%|Twin bolts at 70%','渊典|Abyss','蚀魂|Hollow','双生|Twinned'],
['鸣钟|Knell','拳铠|Gauntlets','四连拳，重拳击退。战技轰出直线裂隙。|Four punches with knockback. Art tears a fault line.',105,25,.19,.94,'#95ddff','裂地|Rift','终拳眩晕|Stun finisher','每 8 击获 6 护盾|6 ward per 8 hits','鸣钟|Knell','镇魂|Silence','铁壁|Bastion'],
['收割|Requiem','镰刀|Scythe','弧斩拉近敌人。战技抛出回旋巨镰。|Curved cuts draw foes in. Throw a returning blade with your art.',169,47,.405,1.54,'#89f2cf','回镰|Reap','战技三重回镰|Triple reaping','末击吸血 2 点|Drain 2 on finisher','收割|Requiem','收魂|Harvest','暴食|Hunger']
];
// Schools have distinct resolution rules shared by normal and concordant blessings.
const schools=[
['雷主|Storm','#91dfff','链雷跃向 3 个目标|Lightning arcs to 3 foes','M15 2 5 14h6l-2 8 10-13h-6z'],
['灼母|Flame','#ff9664','点燃目标并溅射|Ignite and splash nearby foes','M11 2Q14 10 6 10Q0 19 12 22Q25 19 16 7L15 12Z'],
['霜女|Frost','#8aeaf3','霜爆减速，叠加冻结|Chill in an area. Reapply to freeze','M12 1v22M2 6l20 12M2 18 22 6M8 4l4 3 4-3M8 20l4-3 4 3'],
['血侯|Blood','#ff7785','撕裂流血，三层血爆|Bleed. Three stacks burst','M12 2Q7 10 5 13A7 7 0 1 0 19 13Z M8 15Q8 18 12 19'],
['潮王|Tide','#59d9be','潮汐击退周围敌人|Tidal shockwave knocks back foes','M2 12Q12 1 21 9Q12 5 12 13Q14 19 22 15M2 17Q8 13 12 18T22 18'],
['夜神|Night','#b9a3ff','黑洞聚敌并持续侵蚀|Gravity well deals damage over time','M16 2A10 10 0 1 0 22 16Q7 18 16 2Z'],
['棘后|Thorn','#bddd74','毒素蔓延，叠加延时|Spreading venom grows with each hit','M12 22V10M12 18Q12 8 2 7Q2 16 12 18M12 14Q12 3 22 2Q22 12 12 14'],
['日父|Sun','#ffd773','圣光标记，承伤加深|Solar brand amplifies incoming damage','M12 0v5m0 14v5M0 12h5m14 0h5M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3M12 6l6 6-6 6-6-6z'],
['猎神|Hunt','#f1d4ff','三枚追魂飞刃|Release three seeking blades','M3 21 20 4M11 4h9v9M8 4Q1 6 4 16M8 20Q18 23 20 16'],
['铸神|Forge','#ffbd80','重锤震晕并破甲|Stagger and break armor','M2 8l6-6 10 10-6 6zM11 14l-7 8-2-2 7-8M17 3l4 4']
];
const rites=[
['烙印|Brand','普攻命中 · 冷却 1 秒|Strike · 1s cooldown',1,1],
['终音|Coda','连段收尾|Combo finisher',0,1.3],
['秘仪|Rite','使用战技|Weapon art',0,1.7],
['逐风|Gale','闪避起点|Dash origin',0,.75],
['残像|Trace','闪避落点|Dash landing',0,.76],
['断魂|Sever','击杀 · 冷却 0.4 秒|Kill · 0.4s cooldown',.4,1.05],
['裂痕|Split','暴击 · 冷却 0.7 秒|Critical hit · 0.7s cooldown',.7,1.12],
['报偿|Reprisal','受伤时|When hurt',0,2.3],
['先兆|Omen','每波敌人出现时|Each wave',0,3],
['王怒|Wrath','神怒时双重触发|Twice on wrath',0,2.2],
['律动|Pulse','每 4 秒|Every 4s',0,1.7],
['逆命|Defiance','完美闪避时|Perfect dodge',0,2.5],
['狂宴|Frenzy','每 8 次直接命中|Every 8 direct hits',0,1.5],
['追猎|Pursuit','闪避后首击|First hit after dash',0,1.05],
['绝境|Last stand','生命低于一半，每 2 秒|Every 2s below half health',0,1.6]
];
const accords=['合鸣|Confluence','共誓|Covenant','双生|Gemini'];
const vows=['每次战技|Each art','每次连段收尾|Each finisher','每次完美闪避或击杀首领|Perfect dodge or boss kill'];
const legacies=[
['心火|Heartfire','初始生命 +6|Start with +6 life'],['利刃|Edge','直击伤害 +4%|Direct damage +4%'],['饮泉|Well','过关恢复 +1|Heal +1 after each room'],['明眼|Sight','暴击率 +2%|Crit chance +2%'],['怨火|Fury','神怒积累 +8%|Wrath gain +8%'],['流影|Afterglow','闪避冷却 −4%|Dash cooldown −4%'],['记忆|Memory','开局重掷 +1|+1 reroll per run'],['圣甲|Aegis','进房补充 3 护盾|+3 ward per room'],['神谕|Oracle','赐福伤害 +5%|Blessing damage +5%'],['贪欲|Greed','金币收入 +10%|Gold +10%']
];
// Ordinary foes: sprite, action sequence, life, approach speed, recovery, distance.
const hosts=[
['掘墓人|Digger',3,'cut',64,72,1.45,62],['巡夜弩兵|Watch',4,'bolt',50,53,1.94,325],['饥犬|Cur',5,'rush',45,105,1.6,165],['失声修女|Sister',6,'mark',51,54,2,266],['殓卫|Pallbearer',7,'slam',113,50,2,84],['烛蛛|Wickling',8,'web',47,75,1.6,153],['守灯人|Lantern',13,'ring bolt',73,48,1.76,245],
['溺亡者|Drowner',24,'pool',70,58,2.22,244],['断桅蟹|Shellback',25,'pinch rush',99,55,1.65,95],['鱼叉手|Harpooner',4,'snipe',62,65,1.95,400],['盲鲛|Reef maw',11,'rush fan',81,89,1.64,214],['浪魂|Whitecap',6,'wave',54,83,1.89,292],['锚链卫|Warden',7,'pull slam',132,45,1.75,184],['盐灯|Brine light',31,'orbit',48,82,1.8,207],
['炉心兽|Kiln hound',5,'rush burst',72,104,1.56,182],['熔甲|Clinker',12,'slam pool',145,42,2,81],['轧轮|Roller',30,'longrush',88,74,1.44,296],['焦骨|Cinder',3,'cut burst',69,95,1.2,69],['火铳|Gunner',22,'fan',64,55,1.45,292],['炉眼|Furnace eye',26,'cross',55,63,2,302],['铸刃者|Templer',23,'line slam',122,66,1.66,128],
['腐芽|Spore',27,'bloom',73,25,2,367],['孢子蛛|Brood',8,'web pool',62,87,1.5,194],['剥皮客|Flayer',29,'step cut',66,115,1.25,113],['鹿灵|Hart',14,'root fan',92,48,1.92,300],['荆棘兽|Briar',5,'pinch rush rush',74,125,1.36,111],['孽医|Leech',13,'heal bolt',79,46,2.36,360],['寄生颅|Parasite',31,'burst',46,115,1.42,83],
['月寒石|Moonstone',28,'cross slam',136,52,1.91,116],['星眼|Stargazer',26,'cross orbit',66,70,1.86,249],['白袍|Crescent',6,'step ring',67,77,1.5,210],['观星者|Augur',20,'snipe mark',78,60,1.6,379],['月牙刃|Ecliptic',29,'longrush cut',70,118,1.41,216],['星轮|Orrery',30,'orbit rush',103,68,1.53,208],
['金翎|Giltwing',26,'fan snipe',72,64,1.25,345],['日卫|Hoplite',23,'pull line cut',150,66,1.4,130],['朝圣者|Pilgrim',3,'step burst',81,102,1.36,110],['燃冠狮|Pride',21,'ring rush',123,93,1.6,169],['执笔者|Scribe',22,'heal snipe fan',93,59,1.95,317],['黄昏骑士|Dusk',7,'wave longrush slam',174,58,1.55,165]
];
const elites=[
['缄口|Hush',0,'wave'],['招魂|Séance',3,'summon'],['轰雷|Thunder',4,'cross'],
['涡心|Whorl',7,'pull'],['破浪|Breakwater',10,'wave'],['礁王|King crab',8,'pool'],
['铁雨|Shrapnel',18,'ring'],['破城|Siege',16,'cross'],['渴火|Smelter',15,'burst'],
['繁殖|Swarm',22,'summon'],['夜刺|Nightshade',23,'root'],['枯枝|Deadwood',24,'heal'],
['弦月|Waxing',30,'orbit'],['冰葬|Burial',28,'root'],['星殒|Starfall',31,'bloom'],
['落日|Sunset',36,'cross'],['敕令|Edict',38,'summon'],['天罚|Scourge',39,'ring']
];
// Each keeper has its own attack score and a second movement at half health.
const bosses=[
['敲钟人 · 埃诺|Eno, Bell Ringer',9,'toll clapper hush','requiem clapper toll hush','贴进铜钟内圈避震。钟摆回程能弹反。|Shelter under the bell. Parry the returning clapper.'],
['缝唇圣母|The Stitched Mother',10,'aisle hem needle','suture aisle needle hem','长枪永远留着门前那条路。红线合拢前从两端脱身。|Spears spare the doorway. Escape past either end of the seam.'],
['断缆的提督|Admiral Adrift',17,'broadside weigh keel','salvage weigh broadside keel','借断桅挡炮，绕开正面舷甲。锚落地就离开锁链。|Hide behind a mast and flank his armor. Leave the chain before he hauls.'],
['沉城鲸骸|Maw of the Deep',11,'deluge sound fluke','maelstrom fluke deluge sound','迎着浪找缺口，鲸下潜后沿水痕的侧面跑。|Follow the notch in the wave. Run sideways when the whale dives.'],
['折刃匠|The Unmaker',18,'fault bellows quench','shards bellows fault quench','裂纹先直后分叉。绕到锤后，或弹回他收锤的那一击。|Cracks fork after the strike. Get behind him or parry the backswing.'],
['活熔炉|The Living Kiln',12,'grate vent stoke','smelt vent grate stoke','炉甲挡热刃。积热后踩蓝槽淬刃，趁冷反击。|Heat hardens his plates. Temper your hot blade in a blue trough, then strike.'],
['茧中女王|Widow Regent',19,'listen shears spool','shroud listen spool shears','丝颤时停步。剪翼从外往里收，向她身后走。|Keep still while silk trembles. Go behind the closing wings.'],
['白鹿 · 故春|Hart of Last Spring',14,'rut hind briar','bridge rut briar hind','引鹿角撞上枯木。它抬起后蹄时，别再追尾。|Line up the antlers with deadwood. Avoid the raised rear hooves.'],
['盲星司|Blind Astrologer',20,'chart survey transit','redshift transit chart survey','星图记住你走过的路。观星时绕近，摘星时离开旧脚印。|Leave your old path. Circle close to outrun the telescope.'],
['称魂天使|Angel of Scales',16,'tribute pinion plunge','verdict pinion tribute plunge','离开下沉的秤盘。羽雨里只有大羽的影子安全。|Leave the sinking pan. Shelter under a great feather in the rain.'],
['食日者|Sun Eater',21,'stalk rend drag','blackmane drag stalk rend','它落地后还会撕咬。把它引到墙边，横走让它撞墙。|Sidestep by a wall so it crashes. Otherwise it bites after landing.'],
['无名日神|The Nameless Sun',15,'noon sundial corona','eclipse nightfall sundial corona noon','在碑影里停一瞬，趁日冕碎裂反击。跟在日晷指针后面。|Hold in a stele’s shadow to crack the crown. Follow behind the dial hand.'],
['遗忘的行刑者|The Forgotten Headsman',2,'witness sentence reprisal','behead witness reprisal sentence','他会照搬你刚才的出招。等剑离肩再弹反，别抢先。|He replays your last attacks. Parry when his blade leaves his shoulder.']
];
const people=[
['焚名人|The Nameburner','我们每天烧掉一个名字。钟才能响，天才能亮。|To ring the bell and raise the sun, we burn a name each day.'],
['守墓童|Grave child','我认得你。去年，埋下我的人就是你。|I know you. Last year, you dug my grave.'],
['摆渡者|The Ferryman','渡船上只有鞋。海水把脚印留给了岸。|Only shoes on my ferry. The sea left their footprints on shore.'],
['裁帆师|Sailmaker','我曾把一整座城的名字缝在帆上。有人割断了绳。|I stitched a city of names on one sail. Someone cut the rope.'],
['弃徒|Apprentice','王炉从来不烧煤。你闻到头发烧焦的味道了吗？|No coal here. Do you smell burning hair?'],
['无掌铁匠|Handless smith','那副头盔是我打的。摘下它，你便会想起自己的名字。|I forged that helm. Take it off and your name will return.'],
['种骨女|Bone gardener','孩子的手指种在土里，每年开出五朵白花。|I planted his hand. Each spring I count five white flowers.'],
['养鹿人|The Keeper','它曾把迷途的人带回家。现在，家都不在了。|It used to lead lost people home. There are no homes left.'],
['抄星员|Copyist','有一天我数过，天上少的星星，恰好和死者一样多。|As many stars missing as there are dead. I counted once.'],
['称盐人|Salt weigher','他们说灵魂有重量，我只称过眼泪。|They claim a soul has weight. I have only weighed tears.'],
['侍日者|Attendant','上一个弑神者，也坐上了那把椅子。|The last godslayer took that throne, too.'],
['你的影子|Your shadow','你曾替太阳砍下一万颗头颅。还差最后一颗。|Ten thousand heads you took for the sun. One remains.']
];
const endings=[
['新的太阳|Another Sun','你坐在仍温热的王座上。清晨，侍者送来了第一张名单。排在最前面的是守墓童。|The seat is still warm. At dawn an attendant brings a list. The grave child is first.'],
['漫长的夜|A Long Night','你砸碎日轮。黑暗里，摆渡者点起了一盏灯。接着是第二盏，第三盏。|You break the sun. In the dark, the ferryman lights a lantern. Another follows. Then another.'],
['归名|The Roll of Names','你念出所有名字，最后摘下头盔。守墓童牵起你的手。第一次，黎明不再需要祭品。|You read every name and lift your helm. The grave child takes your hand. For the first time, dawn asks for no one.']
];
