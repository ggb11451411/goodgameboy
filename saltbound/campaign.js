// Ten volumes. Each line covers an entire 27-stop leg of one continuing run.
export const volumes=[
 ['雾海初航','Into the Mist','沿海图找到负月古鲸。','Trace the lost Moonbearer.','#071619'],
 ['北境长夜','Polar Night','浮冰。敌人开战有 12 甲，开场首次攻击每击额外造成 4 伤害。','Ice. Foes start with 12 armor. Your opening attack gains 4 per hit.','#051c2a'],
 ['燃海熔炉','The Furnace','余烬。每次双倍额外造成 10 点穿甲伤害。敌人开战火力 +2。','Embers. Echoes pierce for 10. Foes start with 2 power.','#30150e'],
 ['沉根雨林','The Drowned Grove','瘴气。每回合开始时，敌人获得 2 毒，你获得 2 甲。','Miasma. Each turn gain 2 armor and inflict 2 poison.','#0d251d'],
 ['发条之城','Clockwork Port','擒纵。奇数回合少抽 1 张，偶数回合多 1 能量。','Escapement. Odd turns draw one fewer. Even turns grant 1 energy.','#11212a'],
 ['鎏金沙海','The Gilded Deep','流沙。每回合打出的第 2 张牌带来 4 金。敌人每 3 回合再加 1 火力。','Quicksand. Earn 4 gold on card two each turn. Foes gain 1 extra power every 3 turns.','#2c2011'],
 ['亡者回廊','Procession of Souls','夜祭。每回合少抽 1 张，首次攻击命中时恢复 2 生命。','Vigil. Draw one fewer each turn. Your first attack heals 2.','#20172e'],
 ['风暴王庭','Storm Court','雷暴。每 3 回合，双方各获得 12 甲，你多 1 能量。','Squall. Every third turn both gain 12 armor and you gain 1 energy.','#081937'],
 ['群星沉没','Falling Stars','星引。首张牌必定双倍。敌人每个偶数回合获得 8 甲。','Starlight. Open with an echo. Foes gain 8 armor on even turns.','#13152e'],
 ['日冕尽头','The Last Crown','终潮。敌人开战火力 +3。每次双倍恢复 3 生命。','Last tide. Foes start with 3 power. Each echo heals 3 HP.','#301216']
]
export const TOTAL=volumes.length*27
export const volume=s=>Math.floor(s.act/3)
export const bossId=act=>15+act
export const isBoss=id=>id>=15&&id<=44
export const isElite=id=>id>=12&&id<=14||id>=54
// These charters are mutually exclusive within each volume, permanent across seas.
// Their indices are the relic IDs 20–46. Portraits use the original card engravings.
export const charters=[
 ['破冰钩','Ice Hook','每战首次攻击每击额外 +6。','First attack of a battle gains 6 damage per hit.',3],
 ['双层船壳','Double Hull','开战获得 17 甲。','Open each battle with 17 armor.',36],
 ['霜腺','Frost Gland','开战时施加 10 毒。','Open with 10 poison.',9],
 ['炉心','Furnace Heart','每次双倍永久增加本场 1 火力。','Each echo grants 1 power for this fight.',17],
 ['铸钢甲','Steel Plating','每回合开始时获得 5 甲。','Gain 5 armor each turn.',22],
 ['灼毒','Cinder Venom','每次双倍额外施加 8 毒。','Each echo adds 8 poison.',24],
 ['蔓生','Overgrowth','每次战斗的第三回合获得 4 火力。','Gain 4 power on turn three.',33],
 ['神木','Heartwood','生命上限 +22，立即恢复 22。','Gain 22 max HP and heal 22 now.',43],
 ['绿潮','Green Tide','每回合开始时施加 4 毒。','Add 4 poison at the start of every turn.',41],
 ['飞轮','Flywheel','每场前 2 回合多 1 能量。','1 more energy on turns one and two.',44],
 ['棘轮','Ratchet','额外保留 12 甲，开战获得 5 反伤。','Keep 12 more armor. Start with 5 thorns.',20],
 ['齿轮组','Gear Train','每回合多抽 1 张。','Draw 1 extra card each turn.',15],
 ['金刃','Gilt Edge','开战火力 +3。','Start with 3 power.',2],
 ['琥珀','Amber','每次双倍恢复 5 生命。','Heal 5 on each echo.',31],
 ['蝎针','Scorpion Sting','每次攻击命中追加 2 毒。','Add 2 poison per hit.',27],
 ['招魂幡','Soul Banner','每次双倍直接扣除敌人 22 生命。','Each echo pierces for 22.',14],
 ['渡魂灯','Spirit Light','每次直接加甲的牌额外 +5 甲。','Cards granting armor give 5 extra.',37],
 ['魂语','Whisper','开战施加 2 回合标记。','Start with 2 extra turns of mark.',25],
 ['雷锚','Storm Anchor','出牌第 3 张额外造成 18 穿甲伤害，每回合重置。','The third card each turn pierces for 18.',5],
 ['避雷鳞','Storm Scales','每回合首次出牌获得 10 甲。','First card each turn gives 10 armor.',4],
 ['满舵','Full Rudder','每个偶数回合多 1 能量。','Gain 1 extra energy on even turns.',6],
 ['星陨弹','Comet Shot','每回合首次攻击每击 +6。','First attack each turn gains 6 per hit.',35],
 ['星轨','Star Ring','每次双倍加 16 甲。','Gain 16 armor per echo.',39],
 ['暗星','Dark Star','开战施加 2 回合虚弱和 12 毒。','Open with 2 weak and 12 poison.',11],
 ['日辉','Daybreak','每回合开始时 +2 火力。','Gain 2 power each turn.',1],
 ['不落','Undying Sun','生命上限 +30，开战恢复 8 生命。','Gain 30 max HP. Heal 8 when combat begins.',32],
 ['蚀日','Eclipse','每回合开始时施加 10 毒。','Add 10 poison each turn.',10]
]
export const stores=[
 ['火药箱','Powder crate','下场战斗火力 +5。','Next battle starts with 5 more power.',17],
 ['装甲板','Armor plates','下场战斗开局 +32 甲。','Next battle starts with 32 more armor.',36],
 ['毒蒺藜','Venom flasks','下场战斗开局施加 19 毒。','Start the next fight with 19 extra poison.',8]
]
// [area name, adversary, approach, base health, attack cycle].
// Telegraphs refer to current-turn progress. The UI and resolution share a single check.
const a=(z,e,d,h=1,o={})=>({name:[z,e],d,h,...o})
const trial=(z,e,d,task,n=0)=>a(z,e,d,1,{task,n})
const guard=(z,e,d,g)=>a(z,e,d,1,{guard:g})
const fury=(z,e,d,r)=>a(z,e,d,1,{rage:r})
const veil=(z,e,d)=>a(z,e,d,1,{fog:1})
const molt=(z,e,d)=>a(z,e,d,1,{cleanse:1})
const regen=(z,e,d,heal)=>a(z,e,d,1,{heal})
export const beyond=[
 [['冰牙湾','Tusk Bay'],['白罴','Ice Bear'],['古鲸撞开北面的冰墙。被封了百年的海湾里，有东西嗅到了活人的气味。','The whale breaks the northern ice. Something in the sealed bay catches a living scent.'],215,[guard('冰衣','Icecoat',14,18),trial('踏雪','Stampede',33,'brace',13),a('裂爪','Maul',9,2),fury('怒嗥','Howl',11,3)]],
 [['冻魂渡','Frozen Ferry'],['无面舟师','Ferryman'],['船夫伸出一只空手。他要的船费，是你上岸后最想见的那个人的名字。','The ferryman demands the name of the one you hope to see ashore.'],259,[veil('白雾','Whiteout',13),a('划桨','Oar',7,3),trial('索魂','Soul Toll',35,'count',3),regen('渡亡','Passage',14,13)]],
 [['寒星裂谷','Rime Rift'],['独角霜龙','Rimewyrm'],['冰封的星图亮起第一个坐标。巨龙的独角正钉在那颗星上。','A lone star burns through the ice chart, impaled on a dragon’s horn.'],358,[a('冻息','Frost',9,2),guard('冰盾','Ice Wall',14,23),trial('穿心','Impale',42,'shatter'),molt('蜕鳞','Shed',19)]],
 [['黑曜浅滩','Obsidian Bar'],['熔山龟','Caldera'],['岛屿开始移动。你听见地底的铁链把一座火山拖进海里。','The island moves. Somewhere below, a chain drags a volcano out to sea.'],260,[guard('玄甲','Basalt',12,25),a('喷涌','Eruption',8,3),trial('陨岩','Boulder',38,'heavy',2),regen('岩浆','Lava',16,12)]],
 [['千锤港','Anvil Harbor'],['烙铁匠','Brandsmith'],['港口每响起一次锤声，古鲸身上的锁链就多出一环。','Each blow on the harbor anvil adds a link to the whale’s chains.'],298,[fury('淬火','Quench',14,2),trial('碎甲锤','Hammer',39,'reserve',1),a('飞溅','Sparks',6,4),guard('回炉','Recast',16,15)]],
 [['灰烬天门','Cinder Gate'],['烬羽凰','Ashwing'],['凤凰叼走了铁匠的钥匙。它只在翅膀化作灰烬的一刻落地。','The firebird steals the smith’s key. Only when the wings burn away can it land.'],395,[a('掠火','Scorch',9,2),regen('再燃','Rekindle',14,26),trial('焚天','Inferno',45,'echo'),a('火雨','Fire Rain',7,4)]],
 [['食人花峡','Bloom Sound'],['裂瓣花','Mawflower'],['钥匙落在花海深处。船员闻到烤面包味，你却看见花瓣在咀嚼。','The key sinks into a garden. It smells like warm bread. The petals chew.'],310,[a('藤鞭','Vine',7,3),trial('吞咽','Swallow',39,'damage',31),regen('汲取','Drain',17,18),veil('花粉','Pollen',14)]],
 [['沉木沼','Sunken Woods'],['古根巨像','Rootwalker'],['树林挪开脚步，露出一排被根须吊着的船。每一艘都和你的船同名。','The forest lifts its roots. Dozens of hanging ships bear the name of yours.'],354,[guard('树皮','Bark',15,20),trial('盘根','Rootbind',42,'hits',2),a('枝落','Boughs',10,2),fury('年轮','Rings',14,3)]],
 [['翡翠蛇庭','Jade Court'],['翠蛇后','Jade Queen'],['蛇后把钥匙含在口中。她说王座没有主人，锁链会自己长出来。','The queen holds the key in her mouth. She says the throne is empty and its chains grow on their own.'],438,[molt('蜕皮','Molting',17),a('群蛇','Brood',7,4),trial('石化','Petrify',46,'brace',19),a('毒牙','Fangs',12,2)]],
 [['沉钟船坞','Bell Docks'],['铆齿鲨','Rivetjaw'],['一只鲨鱼游过船底，腹中响起钟声。全城的齿轮跟着转了一格。','A bell rings inside the shark below. Every gear in port turns one notch.'],356,[a('锯齿','Saw',8,3),guard('铁鳍','Steel Fins',16,24),trial('断龙骨','Keelbreak',46,'shatter'),a('回旋','Circle',11,2)]],
 [['逆时塔','Reverse Tower'],['刻时师','Clockmaker'],['塔钟向后走了九分钟。你第二次听到刚才那句警告。','The tower clock winds back nine minutes. The same warning sounds a second time.'],402,[trial('停摆','Standstill',38,'count',3),veil('逆时','Reverse',17),a('秒针','Tick',7,4),regen('倒转','Rewind',16,24)]],
 [['黄铜心脏','Brass Heart'],['零号机','Unit Zero'],['塔下的机关每转一周，就把一段记忆压成金币。那是你的脸。','The engine beneath the tower stamps memories into gold. Your face is on the coin.'],480,[guard('锁死','Lock',17,28),a('棘轮','Ratchet',8,4),fury('超载','Overload',12,3),trial('归零','Reset',55,'echo')]],
 [['流金滩','Gold Shoals'],['沙针王','Stinglord'],['金币指向一片会流动的沙滩。每一粒沙下都埋着一根细针。','The coin points to moving dunes. A fine needle lies beneath every grain.'],406,[a('钳击','Pincers',12,2),trial('尾刺','Sting',46,'heavy',2),molt('脱壳','Shell',19),a('流沙','Sands',8,3)]],
 [['落日神殿','Sun Temple'],['隼面祭司','Sun Priest'],['神殿的壁画里，一个长着隼头的祭司正在称量海水的重量。','A hawk-headed priest in the temple mural weighs the ocean. His scales begin to tip.'],444,[veil('遮光','Dusk',18),trial('审判','Verdict',48,'reserve',1),fury('献祭','Offering',17,3),a('落羽','Feathers',8,4)]],
 [['狮身海门','Lion Strait'],['金鬃守谜者','The Sphinx'],['守门人问，世上最深的海在哪里。船员们同时指向自己的影子。','The gatekeeper asks where the deepest sea lies. Every sailor points to their shadow.'],536,[a('谜面','Riddle',9,3),trial('谜底','Answer',48,'exact',3),guard('金墙','Gold Wall',18,27),trial('埋葬','Entomb',53,'shatter')]],
 [['暮色渡口','Duskwater'],['冥河驹','Pale Rider'],['夜里，蹄声从水下追来。每踏一步，你的影子就多一位乘客。','Hooves thunder underwater. With each step your shadow carries another rider.'],452,[a('踏浪','Gallop',8,4),trial('冲锋','Charge',48,'brace',22),veil('鬼火','Wisp',18),a('回踢','Kick',13,2)]],
 [['碎镜礁','Mirror Reef'],['镜中新娘','Glass Bride'],['她递来一面破镜。镜子里，你正站在婚礼上，手里握着一把断剑。','She offers a broken mirror. In it you stand at a wedding holding a shattered sword.'],492,[guard('镜面','Glass',18,23),trial('镜裂','Shards',53,'hits',3),regen('誓约','Vow',17,26),a('挽歌','Elegy',10,3)]],
 [['万魂钟楼','Soul Belfry'],['丧钟之王','Knell King'],['第一声钟唤醒死者，第二声让他们想起名字。别让第三声响起。','The first bell wakes the dead. The second restores their names. Silence the third.'],592,[a('初鸣','First Toll',13,2),fury('再鸣','Second Toll',17,3),trial('终鸣','Last Toll',59,'damage',54),molt('静默','Silence',22)]],
 [['雷羽海','Thunderhead'],['引雷鸦','Boltwing'],['丧钟的碎片化作黑鸟飞上云端，带走了这片海上最后一盏船灯。','The bell shatters into black birds. They take the last light from the fleet.'],513,[a('电弧','Arc',9,3),trial('引雷','Lightning',51,'count',4),a('雷羽','Quills',8,4),veil('黑云','Cloud',21)]],
 [['独眼礁','One-Eye Reef'],['执雷者','Stormsmith'],['巨人指着那片没有闪电的云。你在云上发现了王座的轮廓。','The giant points at the only cloud without lightning. A throne stands upon it.'],573,[fury('蓄雷','Charge',18,3),a('连锤','Twin Hammers',16,2),trial('天罚','Skyfall',56,'reserve',2),guard('雷甲','Boltmail',21,28)]],
 [['风眼深井','Eye of the Storm'],['飓风之子','Tempest'],['风眼里风平浪静。你看见自己的船在头顶倒悬，桅杆指向海底。','All is still within the storm. Your ship hangs upside down overhead, mast pointing to the deep.'],675,[a('四风','Four Winds',8,4),trial('风眼','Eye',53,'echo'),molt('龙卷','Twister',26),trial('巨涛','Surge',54,'brace',24)]],
 [['星屑湾','Stardust Bay'],['星纹鳐','Star Ray'],['鳐鱼背上亮起九枚光点。与你走过的航线一模一样，只是方向颠倒。','Nine points glow on the ray’s back. They chart your course in reverse.'],564,[a('掠星','Starfall',14,2),trial('遮天','Eclipse',55,'hits',3),regen('星光','Radiance',17,33),a('星雨','Meteor',9,4)]],
 [['悬空天文台','The Orrery'],['观星者','Astronomer'],['天文学家将世界仪倒转。你终于看清，整片海正缓缓流向一顶王冠。','He turns the globe over. Every sea is slowly draining into one crown.'],608,[guard('星环','Orbit',19,35),trial('坍缩','Collapse',58,'shatter'),a('三星','Trinary',11,3),trial('逆行','Retrograde',56,'exact',4)]],
 [['螺旋星渊','Spiral Abyss'],['星壳古神','Nautilus'],['星辰一颗颗坠入螺壳。最后落下的是太阳，世界只余一线红光。','Stars fall into the shell one by one. The sun falls last, leaving a thin line of red.'],765,[regen('星涡','Vortex',22,34),trial('深陷','Sink',58,'damage',72),a('虹吸','Siphon',9,4),trial('虚无','Void',61,'echo')]],
 [['断头海峡','Axe Strait'],['执锚刑官','Axeman'],['刽子手守在日落与日出之间。他的斧头上刻着所有失踪船只的名字。','The executioner stands between dusk and dawn. On his axe are the names of every ship lost at sea.'],640,[fury('磨斧','Hone',19,3),trial('断首','Behead',61,'heavy',2),a('横劈','Cleave',17,2),trial('宣判','Sentence',59,'brace',27)]],
 [['牵丝王宫','Silken Palace'],['提线师','Puppeteer'],['九片海上的锁链都缠在这只手上。你循着最后一根金丝，望向空王座。','Every chain meets at this hand. One last thread runs to an empty throne.'],752,[veil('牵丝','Thread',21),trial('人偶戏','Marionette',61,'exact',3),a('割线','Cut Strings',10,4),trial('谢幕','Curtain',65,'reserve',1)]],
 [['无潮王座','Tidefall Throne'],['无潮之王','Tide Tyrant'],['王座从海里站了起来。它本身就是王。击碎甲胄、斩断锁链，最后摧毁日冕。','The throne rises from the sea. It was the king all along. Break its armor, cut its chains and destroy the crown.'],335,[guard('王铠','Plate',20,42),trial('镇海','Subdue',62,'shatter'),a('怒潮','Fury',12,3)]]
]
export const finale=[
 beyond.at(-1)[4],
 [veil('锁喉','Bind',22),trial('断魂','Sever',62,'count',4),a('铁索','Shackles',11,4)],
 [a('落日','Sunset',16,2),trial('日熄','Blackout',66,'echo'),fury('余晖','Afterglow',23,4),trial('灭潮','Oblivion',73,'damage',85)]
]
export const extras=[
 ['长牙海象','Frost Tusk',118,[guard('浮冰','Floe',12,14),a('冲撞','Ram',21),a('双牙','Tusks',8,2)]],
 ['炎尾蜥','Ash Newt',109,[a('溅射','Spatter',5,3),fury('点燃','Ignite',12,3),a('甩尾','Tail',17)]],
 ['镰叶螳','Leafblade',119,[a('双镰','Scythes',9,2),veil('伏击','Ambush',13),molt('脱壳','Moult',14)]],
 ['齿轮蛛','Cog Spider',105,[a('连刺','Jabs',5,4),guard('收网','Web',11,22),a('钻头','Drill',21)]],
 ['沙海蝰','Dune Viper',112,[veil('扬沙','Dust',12),a('扑咬','Pounce',10,2),fury('响尾','Rattle',12,3)]],
 ['游魂','Willowisp',100,[regen('吸魂','Siphon',14,15),veil('魅惑','Charm',12),a('追魂','Hunt',7,3)]],
 ['电剑鱼','Swordfish',104,[a('贯穿','Pierce',21),a('闪光','Flash',5,3),fury('电流','Shock',12,2)]],
 ['千目海星','Void Star',123,[a('五芒','Five Points',4,5),molt('再生','Split',15),regen('复原','Regrow',12,15)]],
 ['赤衣祭司','Sun Acolyte',120,[fury('祈祷','Prayer',11,3),a('裁决','Judgment',22),a('圣光','Glare',9,2)]],
 ['冰墓守卫','Ice Golem',182,[guard('冰窟','Glacier',14,24),trial('崩塌','Avalanche',35,'shatter'),a('碎冰','Crush',8,3)]],
 ['燎原狮','Cinder Lion',176,[fury('咆哮','Roar',16,3),a('爪击','Claws',11,2),trial('扑杀','Pounce',36,'brace',14)]],
 ['巨角金龟','Great Stag',196,[guard('披甲','Carapace',16,25),a('冲撞','Ram',20),trial('角斗','Duel',40,'hits',2)]],
 ['夜巡枭','Clock Owl',172,[veil('暗幕','Night',16),a('夜袭','Raid',8,3),trial('倒计时','Countdown',38,'count',3)]],
 ['金鳞鳄','Sun Croc',191,[a('撕扯','Tear',11,2),trial('翻滚','Death Roll',41,'heavy',2),molt('脱皮','Molt',18)]],
 ['燃烛人','Candlekeeper',181,[regen('燃魂','Kindle',14,21),trial('焚灭','Douse',40,'echo'),a('烛泪','Wax',8,3)]],
 ['暗翼魔','Blackwing',195,[a('翼刃','Wingbeat',7,4),trial('天坠','Plunge',42,'damage',45),fury('血契','Blood Pact',14,3)]]
]
export const lore=[
 ['冰甲之后是撞击。','A charge follows its armor.'],['火苗越烧越旺。','The flames grow with each cycle.'],['它会借蜕皮减毒。','Molting halves its poison.'],['它在第二回合结网护身。','It weaves armor on turn two.'],['扬沙会挡住你的视线。','Dust costs a card next turn.'],['它偷走你的体温。','It feeds on warmth.'],['开场就是一记突刺。','Prepare for a piercing opener.'],['五条触腕怕反伤。','Thorns punish all five arms.'],['在祷告后防备重击。','A heavy blow follows its prayer.'],
 ['崩塌前清除护甲。','Strip armor during Avalanche.'],['用 14 甲拦住扑杀。','Build 14 armor to stop Pounce.'],['角斗时命中两次。','Hit twice during Duel.'],['倒计时打出三张牌。','Play three cards during Countdown.'],['翻滚时使用费用至少为 2 的牌。','Pay 2 or more for one card during Death Roll.'],['在焚灭回合触发双倍。','Echo during Douse.'],['天坠回合打掉 45 生命。','Deal 45 HP damage during Plunge.']
]
// A trial replaces the attack if fulfilled. Some, like keeping energy,
// can be unsatisfied again before ending a turn.
export function cleared(m,b){
 switch(m.task){
 case 'count':return b.played>=m.n
 case 'exact':return b.played===m.n
 case 'heavy':return b.heavy>=m.n
 case 'reserve':return b.en>=m.n
 case 'hits':return b.hits>=m.n
 case 'shatter':return b.guard===0
 case 'brace':return b.block>=m.n
 case 'damage':return b.before-b.hp>=m.n
 case 'echo':return b.echoed
 default:return false
 }
}
export function trialText(m){
 const n=m.n
 return ({count:['打出至少 '+n+' 张','Play '+n+'+ cards'],exact:['恰好打 '+n+' 张','Play exactly '+n],heavy:['出一张 ≥'+n+' 费牌','Play a '+n+'+ cost card'],reserve:['留 '+n+' 能量','Save '+n+' energy'],hits:['命中 '+n+' 次','Land '+n+' hits'],shatter:['击破护甲','Break armor'],brace:['达到 '+n+' 甲','Reach '+n+' armor'],damage:['打掉 '+n+' 生命','Deal '+n+' HP'],echo:['触发双倍','Trigger an echo']})[m.task]
}
