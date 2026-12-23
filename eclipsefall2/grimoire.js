import {titles} from './levels.js?v=temple4'
// Stable indices are also the saved IDs. Times in seconds, distances in world units.
function spell(name,desc,color,type,cost,sp,cd,len,range,radius,power,poise){
 return {name,desc,color,type,cost,sp,cd,len:type==='dart'?len:Math.max(1.10,Math.round(len*125)/100),range,radius,power,poise}
}
export const spells=[
 spell(['烬矢','Cinder Dart'],['凝聚法力射出追魂矢。出手前受击会中断施法。','Channel a seeking dart. A hit before release interrupts the cast.'],0x90ecff,'dart',4,16,0,1.05,14,0,33,13),
 spell(['焚幡','Bannerflame'],['掷出燃烧的血幡，击中后炸伤周围敌人。','A burning banner bursts on contact, scorching nearby enemies.'],0xff8c48,'fire',22,17,2.6,.86,15,3.8,78,29),
 spell(['悬棺印','Coffin Seal'],['为自己和附近同伴结印，6 秒内减伤 52%。','Shelter yourself and nearby allies. Take 52% less damage for 6s.'],0x70e8eb,'ward',34,13,17,.73,0,7,0,0),
 spell(['千眼','Many Eyes'],['五枚飞眼分袭视野内的敌人。锁定后集中齐射。','Five eyes seek foes in sight. Lock on to focus the volley.'],0xe5b6ff,'eyes',29,18,4,.94,14,0,20,8),
 spell(['涤骨潮','Marrow Tide'],['骨浪震伤四周，每击中一敌回复 3% 生命，最多 9%。','A wave of bone restores 3% HP per foe struck, up to 9%.'],0xffc4a4,'tide',30,19,9,.79,0,4.7,61,34),
 spell(['慈泥','Clay Mercy'],['消耗一瓶红元素瓶，为自己和附近同伴回复 63% 生命。','Spend one red flask to restore 63% HP to yourself and nearby allies.'],0x9ef3b4,'mend',20,10,7,.95,0,8,0,0),
 spell(['穿狱针','Prison Needle'],['以长针贯穿直线上的敌人，削减大量架势。','A long needle pierces enemies in a line, dealing high posture damage.'],0xf5ebbf,'needle',27,17,4.4,.97,16,0,72,65),
 spell(['肉莲','Blood Lotus'],['在敌人身上种下血莲，2 秒后炸开。宿主死去也会开花。','Plant a lotus that erupts after 2s, even if its host dies.'],0xff647c,'lotus',32,21,6,.83,14,4.5,112,42),
 spell(['焚名帖','Paper Effigy'],['焚去敌人的姓名，使其在 8 秒内多受 30% 伤害。','Burn a foe’s name. They take 30% more damage from all sources for 8s.'],0xe5d190,'curse',27,12,14,.78,15,0,28,12),
 spell(['天葬风','Sky Burial'],['掀起前方扇形风暴，击退小怪。','A gust sweeps a wide arc ahead, driving lesser foes back.'],0xa6eed2,'gust',20,14,3.1,.63,7,0,64,38),
 spell(['返照镜','Glass Reversal'],['为自己凝镜 4 秒，减伤 52%。首次受击时反射原伤害的 150%。','For 4s, take 52% less damage and reflect 150% of the first hit’s original damage.'],0xbddcff,'mirror',25,11,10,.54,0,0,0,0),
 spell(['蚀雨','Venom Rain'],['毒雨溅向一群敌人，持续侵蚀 6 秒。毒素只刷新时长。','Splash a cluster with venom for 6s. Further hits refresh the poison.'],0xb5ec78,'venom',26,14,8,.81,14,4.1,23,9),
 spell(['断弦','Broken Chord'],['拨断无声之弦，震碎四周敌人的架势。','Snap a silent string to shatter posture all around you.'],0xf6cf89,'chord',32,18,8,.68,0,5.2,32,112),
 spell(['霜盐散','Salt Scatter'],['七枚盐晶扇射，贴身命中多枚威力更大。','Fan out seven salt shards. At close range several can strike the same foe.'],0xe3faff,'salt',27,15,3.9,.64,9,0,19,7),
 spell(['引渡','Soul Ferry'],['远距救起同伴并回复其 50% 生命。无人倒下时，护身 6 秒并回满精力。','Revive a fallen ally at range with 50% HP. Otherwise gain a 6s ward and full stamina.'],0x7ed4ff,'ferry',44,13,22,1.16,12,0,0,0),
 spell(['饕餮','Ravenous Maw'],['撕咬单个敌人，自身每损失 10% 生命，威力提高 18%。','Devour a foe. Each 10% of HP you lack adds 18% damage.'],0xff7863,'maw',30,18,5,.82,10,0,77,34),
 spell(['漏刻','Stolen Hours'],['令范围内敌人行进迟缓 65%，持续 7 秒。出招节奏不变。','Reduce enemy movement by 65% in an area for 7s. Attack timing stays unchanged.'],0xb697ff,'slow',24,12,9,.77,15,5.4,45,20),
 spell(['断脊','Spinebreaker'],['凌空重击。敌人生命低于 30% 或架势崩溃时，造成三倍伤害。','Strike from above for triple damage against broken foes or those below 30% HP.'],0xffbf82,'spine',39,24,7.6,1.07,12,0,86,58),
 spell(['葬日','Eclipsefall'],['凝聚最后的日光，降下大范围爆裂的暗日。施法慢，谨慎把握时机。','Gather the last light into a dark sun. A slow cast with a devastating blast.'],0xffb33a,'eclipse',62,31,12,1.52,16,5.8,195,81)
]
export const relics=[
 {name:['残灯芯','Last Wick'],desc:['生命上限 +24。','+24 maximum HP.'],color:0xff8563},
 {name:['引魂铃','Soul Bell'],desc:['法力上限 +25。','+25 maximum MP.'],color:0x85d9ff},
 {name:['枯莲子','Dried Lotus'],desc:['精力上限 +16，精力恢复速度每秒 +8。','+16 maximum stamina and +8 stamina per second during recovery.'],color:0x9fdc8c},
 {name:['裂镜片','Mirror Shard'],desc:['弹反成功回复 6% 生命。','A successful parry restores 6% HP.'],color:0xe8ccff},
 {name:['饿鬼牙','Famine Fang'],desc:['生命低于 40% 时，刀与法术伤害提高 20%。','Below 40% HP, deal 20% more blade and spell damage.'],color:0xe96b54},
 {name:['镇塔钉','Pagoda Nail'],desc:['刀与法术的架势伤害提高 22%。','+22% posture damage with blade and spell attacks.'],color:0xf4c786}
]
export const supplies=[
 {name:['凝血砂','Blood Salt'],desc:['补充一个空的红元素瓶。','Refill one empty red flask.'],color:0xe97e62},
 {name:['碎甲香','Sunder Incense'],desc:['刀与法术的架势伤害提高 25%，直到休整、重生或离开本狱。','Deal 25% more posture damage until you rest, respawn or leave this court.'],color:0xc4c0ff},
 {name:['护魂钱','Votive Coin'],desc:['全队下次覆灭时保留血钱，原有遗失物也不会被覆盖。','Keep the party’s blood coins on the next wipe. Earlier lost coins remain recoverable.'],color:0xe9be78}
]
export function cofferGift(M,zone,j){
 const order=M.props.slice(0,j).filter(o=>o.type==='chest').length
 return zone%3===0&&order===3?2:(order+zone)%2
}
// Place each inscription on a real floor, never on a seal, hazard, moving gate
// or arena. Do not append to M.props: its indices are part of existing saves.
const sites=[
 [0,0,-4.8],[2,-3.8,-2],[17,-4,-2],[7,2.6,3],[18,-4,1],[4,2,-4],
 [9,4,0],[20,-3.8,1],[27,-2,4],[19,3,2.4],[10,0,-5],[18,4,1],
 [17,2.1,3.6],[21,-2.4,-3.1],[20,3.9,0],[7,1.8,-4],[19,-4,0],[16,-4,-3]
]
const shrines=[[1,-3.2,1],[25,-3.4,-2],[26,2.4,-2.5],[7,-3.3,1],[20,3.8,-1],[21,-2,-3.6]]
const cache=new WeakMap()
export function finds(M){
 if(cache.has(M))return cache.get(M)
 // Maps are rebuilt independently on each peer from level(zone).
 const n=titles.findIndex(a=>a[1]===M.name[1])
 if(n<0)return []
 function item([tile,x,z],kind,id){
  const t=M.tiles[tile]
  return {x:t.x+x,y:t.y,z:t.z+z,kind,id}
 }
 const list=[item(sites[n],'spell',n+1)]
 if(n%3===0)list.push(item(shrines[n/3],'relic',n/3))
 cache.set(M,list)
 return list
}
