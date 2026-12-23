// The set index identifies the enemy. Keep these numbers stable in saves.
// Groups of four always use head, torso, hands, legs, in that order.
import {wardens} from './levels.js?v=temple4'
export const mobNames=[
 ['执刀僧','Oathblade'],['撞山鬼','Crag Fiend'],['穿堂卫','Pikeman'],['焚香师','Censer'],
 ['双刃侍','Twinblade'],['回旋僧','Dervish'],['伏弩手','Arbalist'],['伏地兽','Stone Beast'],
 ['遮天鸦','Veil Crow'],['铁壁卫','Iron Guard'],['鸣钟使','Bell Keeper']
]
export const parts=[['头盔','Helm'],['胸甲','Cuirass'],['手甲','Gauntlets'],['腿甲','Greaves']]
export {CROW,GUARD,BELL} from './levels.js?v=temple4'
export const BOSS=mobNames.length
export const MOB_RATE=.05, BOSS_RATE=.5
const weave=[ // plate, edge, physical mitigation, elemental mitigation, weight
 [0x453a3b,0xffc172,4,3,3],[0x69422b,0xf3975e,6,3,5],[0x554a40,0xffecbf,4,5,4],
 [0x424857,0xe7bd78,4,3,3],[0x22575c,0x76e7d9,2,6,2],[0x474c37,0xd3dd8a,4,4,3],
 [0x84432c,0xf0bb87,5,3,4],[0x572738,0xff97a8,3,4,2],[0x305270,0x9edfff,3,5,2],
 [0x393453,0xfad580,3,5,3]
]
const dyes=[3,0,6,4,7,5,9,1,8,1,9]
const bossDyes=[0,1,0,2,3,4,1,2,3,5,5,4,1,6,6,0,7,3,7,7,5,3,2,2,3,8,6,8,9,8,5,5,4,0,0,9,2,2,3,9,4,4,0,3,0,9,1,8,7,0,1,6,0,1]
const names=mobNames.concat(wardens)
export const gear=names.flatMap((source,set)=>parts.map(([zh,en],slot)=>{
 const rare=set>=BOSS, index=set-BOSS
 const dye=rare?bossDyes[index]:dyes[set]
 const [steel,trim,guard,ward,load]=weave[dye]
 const scale=[.85,1.5,.68,1][slot], bonus=rare?1:0
 const pattern=rare?(index%3+1):set%3
 return {id:set*4+slot,slot,set,steel,trim,rare,pattern,
  source,name:[source[0]+' · '+zh,source[1]+' · '+en],
  def:Math.round((guard+bonus)*scale),res:Math.round((ward+bonus)*scale),load:Math.round(load*scale)}
}))
export function protection(ids){
 const stats={def:0,res:0,load:0}
 for(const id of ids){
  const item=gear[id]
  if(!item)continue
  stats.def+=item.def;stats.res+=item.res;stats.load+=item.load
 }
 // Armour reduces stamina regeneration, never walking speed or dodge invulnerability.
 stats.penalty=Math.max(0,stats.load-8)*2
 return stats
}
export function rollPiece(enemy,zone,rng=Math.random){
 const mob=enemy.boss<0
 if(rng()>=(mob?MOB_RATE:BOSS_RATE))return -1
 const set=mob?enemy.variant:BOSS+zone*3+enemy.boss
 return set*4+Math.floor(rng()*4)
}
