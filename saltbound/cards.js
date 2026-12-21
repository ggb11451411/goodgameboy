import {beyond,charters,stores} from './campaign.js?v=270'
// A card is its atlas index. The forged version lives at index +48.
// Rules and text are built from the same rank so previews never roll a new result.
export const heroes=[
 ['红帆船长','Red Captain','每回合第一次攻击，每击 +4 伤害。触发双倍时获得 4 甲。','Your first attack each turn deals +4 per hit. Echoes give 4 armor.',76,[0,0,0,4,4,4,2,1,16,3]],
 ['潜钟守卫','Bell Diver','每回合保留至多 4 点剩余护甲。开战时获得 4 甲。','Start with 4 armor. Keep up to 4 between turns.',78,[0,0,0,4,4,4,5,23,0,1]],
 ['听潮女巫','Tidecaller','每回合首次施毒时，额外施加 2 毒，获得 1 甲。','First poison each turn adds 2 more and gives 1 armor.',72,[0,0,0,4,4,4,8,9,12,1]]
]
export const waters=[['白礁海峡','White Reaches'],['溺魂船坟','The Boneyard'],['赤蚀之眼','Crimson Eye']]
export const ranks=[['水手','Sailor'],['船长','Captain'],['深渊','Abyss']]
export const suits=[['火力','Gunnery'],['铁甲','Bulwark'],['巫毒','Venom'],['航术','Seamanship']]
export const suit=id=>Math.floor((id%16)/4)
export const cards=[]
for(let u=0;u<=1;u++){
 const add=(zh,en,cost,rare,z,e,fx)=>cards.push({name:[zh,en],cost,rare,desc:[z,e],...fx})
 const a=(v,w)=>u?w:v
 const hit=(z,e,c,r,d,h=1)=>add(z,e,c,r,`造成 ${d}${h>1?' × '+h:''} 伤害`,`Deal ${d}${h>1?' × '+h:''} damage`,{d,h})
 hit('弯刀','Cutlass',1,0,a(6,9))
 hit('重炮','Broadside',2,1,a(16,22))
 hit('双刃','Twin Steel',1,1,a(4,6),2)
 add('捕鲸叉','Harpoon',1,1,`${a(6,9)} 伤害，标记 ${1+u} 回合`,`Deal ${a(6,9)}. Mark for ${1+u}`,{d:a(6,9),mark:1+u})
 add('格挡','Brace',1,0,`获得 ${a(6,9)} 甲`,`Gain ${a(6,9)} armor`,{b:a(6,9)})
 add('沉锚','Anchor',1,1,`${5+2*u} 甲，造成 ${5+2*u} 伤害`,`${5+2*u} armor. Deal ${5+2*u}`,{b:5+2*u,d:5+2*u})
 add('转舵','Hard Over',1,1,`${5+3*u} 甲，抽 1 张`,`${5+3*u} armor. Draw 1`,{b:5+3*u,draw:1})
 add('巨浪','Breaker',2,1,`${12+4*u} 甲，虚弱 ${1+u} 回合`,`${12+4*u} armor. Weaken for ${1+u}`,{b:12+4*u,weak:1+u})
 add('蛇毒','Venom',1,1,`施加 ${5+3*u} 毒`,`Apply ${5+3*u} poison`,{tox:5+3*u})
 add('毒牙','Fang',1,1,`${6+2*u} 伤害，施加 ${3+u} 毒`,`Deal ${6+2*u}. Add ${3+u} poison`,{d:6+2*u,tox:3+u})
 add('蚀骨','Rot',2-u,3,'施加 2 毒，敌人当前毒层翻倍','Add 2 poison, then double poison',{tox:2,rot:1,once:1})
 add('缠绕','Entangle',1,1,`施加 ${3+2*u} 毒，虚弱 ${1+u} 回合`,`${3+2*u} poison. Weaken for ${1+u}`,{tox:3+2*u,weak:1+u})
 add('罗盘','Compass',0,1,`抽 ${2+u} 张`,`Draw ${2+u} cards`,{draw:2+u,once:1})
 add('满帆','Full Sail',0,2,`获得 1 能量，抽 ${1+u} 张`,`+1 energy. Draw ${1+u}`,{energy:1,draw:1+u,once:1})
 add('落雷','Bolt',1,2,`${5+3*u} 伤害，本回合每已打出 1 张牌 +4`,`Deal ${5+3*u} +4 per prior card this turn`,{d:5+3*u,combo:4})
 add('引航灯','Beacon',1-u,2,'以后每回合多抽 1 张','Draw 1 extra each future turn',{light:1,once:1})
 hit('快枪','Quickshot',0,1,a(4,7))
 add('火药桶','Powder',1,2,`本场战斗获得 ${2+u} 火力`,`+${2+u} power this battle`,{power:2+u,once:1})
 add('火船','Fireship',2,2,`失去 3 生命，造成 ${24+6*u} 伤害`,`Lose 3 HP. Deal ${24+6*u}`,{hurt:3,d:24+6*u})
 add('链弹','Chainshot',1,2,`${5+3*u} 伤害，标记和虚弱 ${1+u} 回合`,`Deal ${5+3*u}. Mark & weaken for ${1+u}`,{d:5+3*u,weak:1+u,mark:1+u})
 add('棘壳','Barbs',1,2,`${5+3*u} 甲，本场获得 ${3+u} 反伤`,`${5+3*u} armor. Gain ${3+u} thorns`,{b:5+3*u,thorns:3+u,once:1})
 add('堡垒','Outpost',1,2,`以后每回合获得 ${4+2*u} 甲`,`+${4+2*u} armor each future turn`,{fort:4+2*u,once:1})
 add('锻造','Hammer',1,1,`${7+3*u} 甲，本场获得 1 火力`,`${7+3*u} armor. Gain 1 power`,{b:7+3*u,power:1,once:1})
 add('盾击','Shield Bash',1,1,`伤害为当前护甲 +${4+4*u}`,`Deal armor +${4+4*u} damage`,{d:4+4*u,bash:1})
 add('毒幕','Veil',1,1,`${6+2*u} 甲，施加 ${3+2*u} 毒`,`${6+2*u} armor. Add ${3+2*u} poison`,{b:6+2*u,tox:3+2*u})
 add('邪眼','Evil Eye',0,2,`标记 ${1+u} 回合，抽 1 张`,`Mark for ${1+u}. Draw 1`,{mark:1+u,draw:1,once:1})
 add('钩刺','Hook',0,1,`施加 ${2+2*u} 毒，敌人已中毒则抽 1 张`,`${2+2*u} poison. Draw 1 if already poisoned`,{tox:2+2*u,hook:1})
 add('淬毒','Coat Blades',1,3,`此后每次攻击命中附加 ${2+u} 毒`,`Every future hit adds ${2+u} poison`,{coat:2+u,once:1})
 add('分赃','Plunder',1,1,`${9+4*u} 伤害，获得 ${10+5*u} 金币`,`Deal ${9+4*u}. Gain ${10+5*u} gold`,{d:9+4*u,gold:10+5*u,once:1})
 add('信天翁','Albatross',0,2,`下回合 +1 能量，获得 ${4+3*u} 甲`,`+1 energy next turn. ${4+3*u} armor`,{next:1,b:4+3*u,once:1})
 add('逆流','Backwash',1-u,3,'抽 1 张，下一张必定双倍','Draw 1. Next card echoes',{surge:1,draw:1,once:1})
 add('晚钟','Vespers',1,2,`恢复 ${4+2*u} 生命，获得 ${5+3*u} 甲`,`Heal ${4+2*u} HP. ${5+3*u} armor`,{heal:4+2*u,b:5+3*u,once:1})
 add('处决','Execute',2,2,`${15+5*u} 伤害，敌人半血或以下时翻倍`,`Deal ${15+5*u}. Double at half foe HP or less`,{d:15+5*u,kill:1})
 add('黑旗','Black Flag',1,3,`本场每回合首次攻击前 +${1+u} 火力`,`+${1+u} power before first attack each turn`,{flag:1+u,once:1})
 hit('飞刃','Knife Storm',2,2,4+u,4)
 add('星陨','Starfall',3,3,`清除敌甲，造成 ${32+10*u} 伤害`,`Strip armor. Deal ${32+10*u}`,{shatter:1,d:32+10*u,once:1})
 add('龟背','Carapace',1,2,`${7+3*u} 甲，此后每回合最多留 ${8+4*u} 甲`,`${7+3*u} armor. Retain up to ${8+4*u} each turn`,{b:7+3*u,keep:8+4*u,once:1})
 add('深潜','Dive',0,1,`获得 ${4+3*u} 甲`,`Gain ${4+3*u} armor`,{b:4+3*u})
 add('冰舰','Icebreaker',2,2,`${12+4*u} 伤害，${12+4*u} 甲`,`Deal ${12+4*u}. ${12+4*u} armor`,{d:12+4*u,b:12+4*u})
 add('船首像','Figurehead',1,3,`此后每次攻击命中获得 ${2+u} 甲`,`Every future hit gives ${2+u} armor`,{wing:2+u,once:1})
 add('噬毒','Devour',1,2,`伤害为敌人毒层 +${5+4*u}`,`Deal poison count +${5+4*u} damage`,{d:5+4*u,fang:1})
 add('暗月','Dark Moon',1,2,`以后每回合施加 ${3+u} 毒`,`Add ${3+u} poison each future turn`,{moon:3+u,once:1})
 add('鼠疫','Plague',2,2,`施加 ${9+3*u} 毒，抽 1 张`,`${9+3*u} poison. Draw 1`,{tox:9+3*u,draw:1})
 add('缚灵','Soul Jar',1,2,`施加 ${5+2*u} 毒，恢复 ${3+2*u} 生命`,`${5+2*u} poison. Heal ${3+2*u} HP`,{tox:5+2*u,heal:3+2*u,once:1})
 add('日轮','Solar Disc',1,3,`以后每回合 +1 能量${u?'，抽 1 张':''}`,`+1 energy each future turn${u?'. Draw 1 now':''}`,{sun:1,draw:u,once:1})
 add('赌运','Gambit',0,2,`丢弃其余手牌，抽 ${4+u} 张`,`Discard hand. Draw ${4+u}`,{redeal:1,draw:4+u,once:1})
 add('禁书','Grimoire',1-u,3,'本场强化其余手牌，抽 2 张','Forge hand this battle. Draw 2',{forge:1,draw:2,once:1})
 add('血契','Blood Oath',0,2,`失去 3 生命，获得 2 能量，抽 ${1+u} 张`,`Lose 3 HP. +2 energy. Draw ${1+u}`,{hurt:3,energy:2,draw:1+u,once:1})
}
export const relics=[
 ['海狼牙','Wolf Fang','开战获得 1 火力。','Start battles with 1 power.',0],
 ['船钉','Rivets','开战获得 9 甲。','Start battles with 9 armor.',4],
 ['风向标','Wind Vane','每场首回合多 1 能量。','+1 energy on turn one.',13],
 ['逆潮沙漏','Tideglass','潮汐计数从 2 开始。','Start with 2 tide charges.',30],
 ['蛇胆','Viper Gland','开战时给敌人施加 5 毒。','Open with 5 poison on the enemy.',9],
 ['修补针','Sail Needle','每次获胜后恢复 4 生命。','Heal 4 HP after victory.',26],
 ['红珊瑚','Red Coral','立刻获得 12 最大生命并恢复 12 生命。','Gain 12 max HP and heal 12 now.',47],
 ['盐晶','Salt Crystal','每次双倍触发后获得 6 甲。','Gain 6 armor after each echo.',38],
 ['断链','Broken Chain','开战时标记敌人 1 回合。','Mark the enemy for turn one.',19],
 ['倒钩','Briar','获得 3 反伤。','Start battles with 3 thorns.',20],
 ['空酒杯','Rum Flask','休整额外恢复 12 生命。','Heal 12 more HP at a lighthouse.',31],
 ['潮汐锤','Forge Hammer','战利品第一张牌必定强化。','The first card offered after battle is forged.',22],
 ['金牙','Gold Tooth','立刻获得 60 金币，商店打八折。','Gain 60 gold now and 20% off shop prices.',28],
 ['航海图','Sea Chart','开战时多抽 2 张牌。','Draw 2 extra cards on turn one.',12],
 ['鸣雷石','Thunderstone','每回合打出第 3 张牌，敌人失去 6 生命。','Third card each turn costs the foe 6 HP.',14],
 ['鲸油灯','Whale Oil','每 3 回合额外获得 1 能量。','Gain 1 energy every third turn.',15],
 ['铁甲片','Iron Scale','使用直接加甲的牌时，额外获得 1 甲。','Cards that grant armor give 1 more.',37],
 ['瘟疫瓶','Blight Vial','每次施毒多加 1 层。','Apply 1 more stack each time you poison.',8],
 ['夜枭','Night Owl','每回合触发双倍时抽 1 张牌。','Draw 1 after each echo.',29],
 ['不沉钟','Lifebell','濒死时恢复至 25 生命，随后损毁。','Return to 25 HP on death. Breaks on use.',31]
]

waters.push(...beyond.map(x=>x[0]))
relics.push(...charters,...stores)
