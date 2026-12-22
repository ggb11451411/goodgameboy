import {current,pulse,limit,gap,formation} from './oath.js?v=bond3'
import {lang as L} from './campaign.js?v=bond3'
export const roleName=id=>id?L('霜卫','Frost'):L('烬卫','Ember')
export function objective(g,who,mode){
 const seg=current(g),s=g.state,[p,q]=g.players,b=g.map.blocks[seg.exit]
 const solo=mode==='solo',dual=mode==='dual'
 if(s.strain>.04||gap(g)>limit(g))return L('断链危险！立刻靠近对方','Chain breaking! Move together')
 if(s.open&&(seg.pads.length+s.hits>0||seg.key==='I'))return L('封印已破，一起进光圈','Seal broken. Both enter the circle')
 if(s.open&&[p,q].some(a=>a.x>b.x-2.69))return L('两人站进同一个光圈','Gather inside the circle')
 switch(seg.key){
 case 'N':return (s.press?L('渡船前进，站稳','Hold position'):L('登船，各站同色光环，换位驱船','Board and stand in your colour. Follow the rings'))+' · '+s.hits+'/'+seg.legs
 case 'G':return (solo?L('在钟盘上轮流跳起','Jump on the bell with each knight'):L('一起站上发光钟盘，同时起跳','Jump together on the glowing bell'))+' · '+s.hits+'/'+seg.bells.length
 case 'E':return roleName(seg.beacons[s.hits].who)+L('接火！跟随金蓝火炬交替跑',' takes the flame. Follow the next torch')+' · '+s.hits+'/'+seg.beacons.length
 case 'Q':return L('等铁锤荡开，依次穿过桥中线','Cross the middle when the hammer swings clear')
 case 'I':return s.press?L('身后正在崩塌，连续跳过断口！','The bridge is falling. Keep jumping!'):L('踏上栈道就会崩塌，等齐再跑','The first step starts the collapse. Go together')
 case 'U':return L('在风眼上跳起，乘气流登上高台','Jump on the wind grate to reach the high deck')
 case 'Y':return L('分站两侧，用锁链托住青火往前走','Walk either side. Carry the flame on your chain')+' · '+Math.floor(s.sail*100)+'%'
 case 'D':return g.map.n===1?L('烬卫踩金印，霜卫踩蓝印，同时站稳','Stand on both seals. Ember on gold, Frost on blue'):L('两人同时踩亮各自的封印','Hold both seals together')
 case 'J':return L('沿石阶斜跳，别把队友落下','Jump diagonally and stay close')
 case 'A':return L('烬卫从边缘跳起，再冲刺踩金印','Ember jumps from the edge, then dashes to gold')
 case 'F':return L('霜卫用高跳踩蓝印，放下阶梯','Frost high-jumps to blue to raise the stairs')
 case 'S':return L('金路冲刺，蓝路高跳，同时踩印','Take your colour lane. Hold both seals')
 case 'X':return L('在中间石台交叉换边，踩同色印','Cross on the middle slab, then match colours')
 case 'H':return s.press?L('别松开！另一人过桥踩印','Hold it! Partner crosses to the far seal'):
    roleName(seg.pads[0].who)+L('留在近端印上，托住桥',' holds the near seal to keep the bridge up')
 case 'K':return s.press?roleName(seg.pads[1].who)+L('接力踩印　',' on the second seal · ')+s.elapsed.toFixed(1)+'s':
    roleName(seg.pads[0].who)+L('先踩印，另一人限时接力',' first. Trigger the other seal before time runs out')
 case 'C':case 'M':case 'O':case 'B':{
   if(seg.key==='B'&&s.bossT&&pulse(g).warning){
     const attack=pulse(g)
     if(attack.hot)return L('跳！','Jump!')
     return [L('全场震击，红线合拢时跳','Quake. Jump as the rings close'),L('半场落雷，离开红线区','Move off the marked half'),L('中路地刺，去两侧','Spikes in the middle. Move out'),L('斜向裂隙，离开斜线','Mirror split. Step off the diagonal'),L('潮水横扫，去暗色一侧','Tide. Run to the unlit side'),L('雷已锁定，离开脚下红圈','Lightning locked. Leave both circles'),L('半场碾压，换到另一侧','Switch sides before the press drops'),L('月环爆裂，冲入内圈或退出去','Get inside or beyond the moon ring'),L('十字审判，躲到四角','Crossfire. Head to a corner'),L('外圈震击，退回中心','Outer shock. Move to the centre')][attack.type]
   }
   if(formation(g)&&s.charge<=.04)return L('站到两处白圈附近，让锁链穿过红晶','Stand near the two white rings. Cut through the core')
   return s.charge>.04?L('稳住锁链，切断晶核','Hold the chain across the core'):
    L('分站红晶两侧，拉开 4.6 米让链穿过','Straddle the core. Stretch the chain 4.6 m through it')
 }
 case 'L':return L('登横渡浮台，等两台靠近再跳','Wait for the moving decks to line up')
 case 'P':return L('先乘横移台，再跳上升降台','Ride the shuttle, then jump onto the lift')
 case 'T':return L('红圈收拢时起跳避雷','Jump as the red circles close')
 case 'R':case 'V':return L('旋刃扫来时跳过刀锋','Leap over the sweep of the blades')
 case 'W':return L('锁链缩短，逐台一起跳','Short chain. Take each jump together')
 }
 return ''
}
export function how(){
 return '<p class="instruction">'+L('两人同时进入绿色光圈才会记录进度。锁链变红时立刻靠拢，倒计时归零会一起回到上个光圈。','Reach the glowing circle together to save. Move closer when the chain turns red. A break resets both players to the last circle.')+'</p>'+
 '<p class="instruction">'+L('烬卫跳起再冲刺跨过宽沟，霜卫高跳或空中再跳一次。金、蓝石台只有对应角色能站。','Ember can dash mid-jump. Frost can high-jump or jump twice. Only the matching knight can stand on a coloured platform.')+'</p>'+
 '<p class="instruction">'+L('一人坠落或被击杀，两人立刻同死，从最近的共同落脚点再战。示意键只发送位置。遇到红晶时，分站两侧，让锁链穿过它。每关两枚藏印，零死亡再得一枚。','One death kills both. Restart at the shared checkpoint. Ping only marks a location. Stretch the chain through red cores. Find two seals per level and earn a third for no deaths.')+'</p>'+
 '<p class="instruction">'+L('每章打倒守关者后，两人驾驶翼艇穿环。烬卫左右转向，霜卫上下升降。单人可同时操控两轴。漏掉三个环，从起飞处再来。','After each guardian, fly through the rings. Ember steers and Frost controls altitude. Solo controls both axes. Three misses restart the flight.')+'</p>'+
 '<p class="note">'+L('键盘用 WASD 移动，空格跳，E 技能，F 示意，Q 单人切换。双人同屏的霜卫用方向键、K 跳、L 技能、J 示意。手机请横屏操作。','WASD to move, Space to jump, E for skill, F to ping, Q to swap in solo. Second local player uses arrows, K to jump, L for skill and J to ping. Rotate phones for a wider view.')+'</p>'
}
