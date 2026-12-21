const ggbT = globalThis.GGB?.t ?? (text => text);
import {Duel,separation} from './duel.js'

// The instructor only scripts distance and tells. Hits, blocks, dodges, feints
// and parries are decided by the same simulation as regular duels.
export const lessons=[
 [ggbT('靠近对手'),ggbT('按 W 向前，走到对手身边'),ggbT('左侧摇杆向前推，走到对手身边'),'stick'],
 [ggbT('换向出刀'),ggbT('鼠标向左划，再点左键出刀'),ggbT('从「出刀」向左划，松手后再点「出刀」'),'attack'],
 [ggbT('格挡'),ggbT('鼠标向右划，对准红色来刀，先别出刀'),ggbT('从「出刀」向右划，对准红色来刀，松手等格挡'),'right'],
 [ggbT('闪避'),ggbT('等对手抬刀，红光变金时按空格'),ggbT('等对手抬刀，红光变金时点「闪避」'),'dodge'],
 [ggbT('假动作'),ggbT('点左键出刀，起手时马上向右划鼠标'),ggbT('点「出刀」，起手时马上再向右划'),'attack'],
 [ggbT('弹反'),ggbT('向上划鼠标，红光变金的瞬间点左键'),ggbT('从「出刀」向上划，红光变金时点「出刀」'),'attack'],
 [ggbT('架势压制'),ggbT('等绿条恢复，连续左键出刀，打满对手的橙条'),ggbT('等绿条恢复，连续点「出刀」，打满对手的橙条'),'attack'],
 [ggbT('冲撞破防'),ggbT('按住 W 快按两次空格，撞开格挡。遇到出刀会被砍'),ggbT('摇杆向前推，快速点两次「闪避」。遇到出刀会被砍'),'dodge']
]
export class Practice extends Duel{
 constructor(k,emit){
   super(k,0,()=>{})
   this.emit=emit;this.practice=true;this.startLesson(0)
 }
 startLesson(idx){
   this.lesson=idx;this.done=false;this.wait=0;this.incoming=1.25;this.stop=0
   this.phase='play';this.elapsed=0
   const p=this.player,e=this.enemy
   for(const f of this.list){
     Object.assign(f,{action:null,buffer:null,move:[0,0],x:0,z:(f.ai?-1:1)*(idx===0?1.65:.806),dir:1,hp:100,stamina:100,posture:0,brace:0,rest:0,stride:0})
   }
   e.dir=idx===2?2:idx===5?1:0
   if(idx===1)e.dir=2
   if(idx===5)p.dir=0
   if(idx===6){e.dir=1;e.posture=Math.max(0,100-p.weapon.posture*2);e.brace=12}
   if(idx===7){p.z=1.06;e.z=-1.06}
   this.confine();this.emit('lesson',p,idx)
 }
 finishLesson(){
   if(this.done)return
   this.done=true;this.wait=.97;this.emit('learned',this.player,this.lesson)
 }
 hint(t){if(!this.done)this.emit('coach',this.player,t)}
 think(){}
 change(f,d){
   const feint=super.change(f,d)
   if(feint&&this.lesson===4&&d===2)this.finishLesson()
   return feint
 }
 start(f,kind){
   if(this.done)return false
   const started=super.start(f,kind)
   if(started&&kind==='attack'){
     const a=f.action
     if(f.ai){
       a.wind=this.lesson===2?1.12:.906;a.duration=a.wind+.413
     }else if(this.lesson===4){
       a.wind=.89;a.duration=1.19;a.training=true
     }
   }
   return started
 }
 breakGuard(g,dir){
   super.breakGuard(g,dir)
   if(g.ai&&[6,7].includes(this.lesson))this.finishLesson()
 }
 impact(f,g){
   const idx=this.lesson,dir=f.action.dir
   if(idx===6)g.dir=dir
   super.impact(f,g)
   if(idx===6&&!this.done&&g.ai){g.brace=12;this.hint(ggbT('继续出刀，打满橙条'))}
   if((idx===1&&!f.ai&&g.hp<100&&dir===0)||
      (idx===2&&f.ai&&g.action?.kind==='block')||
      (idx===3&&f.ai&&f.action?.missed&&g.action?.kind==='dodge')||
      (idx===5&&f.ai&&g.action?.kind==='parry'))this.finishLesson()
   else if(!this.done){
     if(idx===1)this.hint(ggbT('先把架势切到左边'))
     if(idx===2)this.hint(ggbT('对准右侧，等对方的刀落下'))
     if(idx===3)this.hint(ggbT('等红光变金再闪避'))
     if(idx===4)this.hint(ggbT('出刀后立刻向右换向'))
     if(idx===5)this.hint(!f.ai?ggbT('出刀早了，等金光'):g.dir!==1?ggbT('先切到上方'):ggbT('对准上方，变金时出刀'))
   }
   f.hp=g.hp=100
 }
 update(dt){
   if(this.phase!=='play')return
   const idx=this.lesson,p=this.player,e=this.enemy
   if(this.done){
     if((this.wait-=dt)<=0){
       if(idx===lessons.length-1){this.phase='complete';this.emit('complete',p);return}
       this.startLesson(idx+1);return
     }
   }
   if((idx!==0&&idx!==7)||this.done)p.move=[0,0]
   if(idx===6){e.dir=p.dir;e.brace=12}
   if(idx===7&&p.action?.kind==='dodge'&&p.action.t>.32)this.hint(ggbT('向前连按两次，再快一点'))
   if(idx!==0&&!this.done&&!e.action&&!p.action&&this.stop<=0){
     const d=separation(p,e)
     if((idx!==7||Math.hypot(...p.move)<.18)&&Math.abs(d-1.612)>.008){
       const shift=maxStep((d-1.612)*.5,dt)
       this.push(p,0,shift);this.push(e,0,shift)
     }else if([2,3,5].includes(idx)&&(this.incoming-=dt)<=0){
       this.start(e,'attack');this.incoming=.914
     }
   }
   super.update(dt)
   if(idx===0&&separation(p,e)<=1.86)this.finishLesson()
   if(idx===4&&!this.done&&!p.action&&p.dir===2)p.dir=1
 }
}
const maxStep=(v,dt)=>Math.max(-1.35*dt,Math.min(1.35*dt,v))
