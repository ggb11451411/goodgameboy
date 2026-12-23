import {mobNames} from './harness.js?v=temple4'
import {spells,finds} from './grimoire.js?v=temple4'
const {sin,cos,hypot,PI,min,max,ceil}=Math
const gold='#ecc28b',paper='#fff4d7',cyan='#7fe4e1',rust='#e95d42',ink='#090707cb'
const txt=(a,en)=>Array.isArray(a)?a[+en]:a||''
const runes=spells.map(a=>'#'+a.color.toString(16).padStart(6,'0'))
export function interface2D(canvas,T,en){
 const c=canvas.getContext('2d'),pulse=document.querySelector('#pulses')
 let w,h,pixel,hit=0,toast=null,chapter=null,nums=[],tools,safeLeft
 const role=o=>o.role===1?T('法师','Mage'):T('刀客','Blade')
 const ward=o=>T('护身 ','Ward ')+ceil(o.ward)+'s'
 const effects=[['lotus',T('莲','Lotus'),runes[7]],['curse',T('咒','Curse'),runes[8]],['venom',T('毒','Venom'),runes[11]],['slow',T('缓','Slow'),runes[16]]]
 function afflictions(enemy,cx,y,space){
  if(!enemy.lotus&&!enemy.curse&&!enemy.venom&&!enemy.slow)return false
  const active=effects.filter(([k])=>enemy[k]>0),width=min(en?66:46,space/active.length)
  active.forEach(([k,title,col],i)=>{
   const time=k==='lotus'?(ceil(enemy[k]*10)/10).toFixed(1):ceil(enemy[k])
   text(title+' '+time+'s',cx+(i-(active.length-1)/2)*width,y,12,col,'center',width-4)
  })
  return true
 }
 const text=(a,x,y,s=14,color=paper,align='center',limit=w,font='"Songti SC",Georgia,serif')=>{
   c.font=s+'px '+font;c.textAlign=align;c.fillStyle=color;c.shadowBlur=4;c.shadowColor='black';c.shadowOffsetY=1
   c.fillText(String(a),x,y,limit);c.shadowBlur=0;c.shadowOffsetY=0
 }
 const diamond=(x,y,size,color,fill=true)=>{
  c.beginPath();c.moveTo(x-size,y);c.lineTo(x,y-size);c.lineTo(x+size,y);c.lineTo(x,y+size);c.closePath()
  c.fillStyle=c.strokeStyle=color
  if(fill)c.fill();else c.stroke()
 }
 const bar=(x,y,b,h,value,lo,hi)=>{
   c.fillStyle='#040506de';c.fillRect(x-2,y-2,b+4,h+4);c.strokeStyle='#ccb18590';c.strokeRect(x-1.5,y-1.5,b+3,h+3)
   const n=max(0,min(1,value))*b
   let g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,hi);g.addColorStop(.46,lo);g.addColorStop(1,lo);c.fillStyle=g;c.fillRect(x,y,n,h)
   c.fillStyle='#ffdbac4d';for(let i=1;i<5;i++)c.fillRect(x+i*b/5,y,1,h)
 }
 function band(y,b,h,opacity=.8){
  const g=c.createLinearGradient((w-b)/2,0,(w+b)/2,0)
  g.addColorStop(0,'#0c080600');g.addColorStop(.3,'#0c0806ee');g.addColorStop(.7,'#0c0806ee');g.addColorStop(1,'#0c080600')
  c.save();c.globalAlpha*=opacity;c.fillStyle=g;c.fillRect((w-b)/2,y-h/2,b,h);c.restore()
 }
 function message(a,duration=2.2){if(a)toast={str:a,t:performance.now(),duration}}
 function title(main,sub,red=false){chapter={main,sub,t:performance.now(),red}}
 function event(e,id){
  if(e.type==='hurt'&&e.who===id)hit=1
  if(['msg','lore'].includes(e.type)&&(e.who===id||e.who<0))message(txt(e.text,en),e.type==='lore'?5:2.5)
  if(['crit','hit','gain','hurt'].includes(e.type)&&e.value){
   nums.push({...e,life:1,x:e.x+Math.random()*.6-.3})
  }
  if(e.type==='boss')title(txt(e.text,en)||T('狱主已斩','WARDEN SLAIN'),T('余火已燃','A new fire burns'),true)
  if(e.type==='phase')message(txt(e.text,en)||T('血相显现','Blood aspect'),1.6)
 }
 function draw(M,s,id,aim,view,net,dt){
  const now=performance.now()
  const density=min(devicePixelRatio,2)*view.hudScale
  if(innerWidth!==w||innerHeight!==h||pixel!==density||!tools?.width){
   w=innerWidth;h=innerHeight;pixel=density
   canvas.width=w*pixel;canvas.height=h*pixel;c.setTransform(pixel,0,0,pixel,0,0)
   tools=document.querySelector('#tools').getBoundingClientRect()
   safeLeft=parseFloat(getComputedStyle(canvas).getPropertyValue('--arc-left'))||0
  }
  c.clearRect(0,0,w,h)
  const p=s.players[id],other=s.players[1-id],small=h<540||w<710,mob=aim.mobile,portrait=w<h
  const mage=p.role===1,active=mage?p.slots[p.slot]:0,spell=spells[active]||spells[0]
  const top=max(small?22:32,tools.top+10),x=max(small?18:32,w*.043,safeLeft+12)+20
  const b=min(small?188:286,w*(portrait?.4:.29),tools.left-x-10),bossTop=small||mob||portrait
  const label=(e,o)=>view.project(e,o)
  pulse.style.opacity=String(min(1,hit+(p.hp>0&&p.hp/p.maxHp<.24?.21+.07*sin(s.t*4):0)));hit=max(0,hit-dt*1.9)
  let boss=null,closest=1e6
  for(let i=0;i<s.enemies.length;i++){
   const e=s.enemies[i];if(e.hp<=0)continue
   const d=hypot(p.x-e.x,p.y-e.y,p.z-e.z),locked=i===aim.lock
   if(e.boss>=0&&e.active&&d<closest){boss=e;closest=d}
   if(!mage&&i===p.rear){
    const pt=label(e,2.38)
    if(pt){
     const y=max(45,pt[1]-26)
     diamond(pt[0],y+13,4,gold)
     text(mob?T('背刺','BACKSTAB'):T('背刺 · 斩击','BACKSTAB · Cut'),pt[0],y,16,'#ffdb94')
    }
   }
   if(d>20||!locked&&!e.active&&e.hp>=e.maxHp)continue
   let pt=label(e,e.boss>=0?3.6:2.42+(e.lift||0))
   if(pt&&e.boss<0){
    const [x,y]=pt
    bar(x-30,y,60,4,e.hp/e.maxHp,'#aa281d','#ff8c52')
    bar(x-30,y+8,60,2,e.poise/e.maxPoise,'#dbb767','#fee89e')
    if(locked){
     const status=afflictions(e,x,y-6,140)
     const tag=e.guard?T('举盾','Guard'):e.variant===8?e.lift>.72?T('腾空','Airborne'):T('落地','Landed'):''
     text(txt(mobNames[e.variant],en)+(tag?' · '+tag:''),x,y-(status?23:7),13,e.guard?gold:paper,'center',178)
    }
   }
   if(locked||e.broken>0){
    let point=label(e,e.boss>=0?1.95:1.18+(e.lift||0));if(!point)continue
    const [x,y]=point;diamond(x,y,9,ink);diamond(x,y,5,e.broken>0?rust:paper);diamond(x,y,9,paper,false)
    if(e.broken>0)text(mage?T('破势','BROKEN'):T('处决','RIPOSTE'),x,y-24,16,gold)
    if(locked&&mage&&spell.range>0&&spell.type!=='ferry'&&d>spell.range){
     text(T('超出射程','Out of range')+' · '+ceil(d)+' m',x,y+25,12,'#ffb887')
    }
   }
  }
  for(const n of nums){
   n.life-=dt*1.18
   if(n.life<=0)continue
   const point=label(n,(n.type==='gain'?2.32:1.48)+(1-n.life)*1.6)
   if(!point)continue
   c.globalAlpha=min(1,n.life*3)
   text((n.type==='crit'&&n.text?txt(n.text,en)+'  ':n.type==='gain'?'+':'')+n.value,point[0],point[1]-(n.type==='gain'?12:0),n.type==='crit'?(small?24:30):18,n.type==='hurt'?'#ff7964':n.type==='hit'?paper:gold)
   c.globalAlpha=1
  }
  nums=nums.filter(n=>n.life>0)
  const edge=x+b,orb=x-16,rune=runes[active]||cyan
  diamond(orb,top+7,13,'#211210');diamond(orb,top+7,12,gold,false);diamond(orb,top+7,8,mage?rune:rust)
  bar(x,top,b,small?7:10,p.hp/p.maxHp,'#aa1f1f','#f97354')
  bar(x,top+(small?13:17),b*.86,small?4:6,p.sp/p.maxSp,'#4a8562','#93c992')
  text(p.ward>0?ward(p):role(p),x,top-6,small?11:13,p.ward>0||mage?cyan:gold,'left',b*.47)
  text(ceil(p.hp)+' / '+p.maxHp,edge,top-6,small?11:13,paper,'right',b*.5)
  const row=top+(small?45:62)
  if(mage){
   const y=top+(small?24:31)
   bar(x,y,b-51,small?4:6,p.mp/p.maxMp,'#3372a9','#94d8f9')
   text(Math.floor(p.mp)+'/'+p.maxMp,edge,y+6,small?11:13,'#bde2ff','right',46)
   for(const [n,i] of p.slots.entries()){
    const on=n===p.slot
    diamond(orb,y+2+n*(small?10:13),on?5:3,runes[i]||'#baa98c',i>=0)
   }
   const cost=min(b*.3,46),cd=p.cd>0?min(40,b*.23):0
   text(txt(spell.name,en),x,row,small?13:16,rune,'left',b-cost-cd-5)
   if(cd)text((ceil(p.cd*10)/10).toFixed(1)+'s',edge-cost-3,row,small?11:14,cyan,'right',cd-2)
   if(p.casting>=0)bar(x,row+3,b,2,Math.min(1,p.u/.55),'#4890aa',rune)
   text(spell.cost+' MP',edge,row,small?12:14,p.mp<spell.cost?'#ff8362':paper,'right',cost)
  }
  const stock=mage?row+(small?17:21):top+(small?36:48),gap=min(11,b*.42/p.maxFlasks)
  const flaskWidth=min(56,b*.30)
  if(mage){
   const red=p.flasks,blue=p.blueFlasks??0
   text((!p.selectedBlue?'◆ ':'')+T('红 ','HP ')+red+'/'+(p.maxRed??p.maxFlasks),x,stock,small?12:15,red?'#ff9a81':'#baa99e','left',flaskWidth-4)
   text((p.selectedBlue?'◆ ':'')+T('蓝 ','MP ')+blue+'/'+(p.maxBlue??0),x+flaskWidth,stock,small?12:15,blue?'#84d5ff':'#baa99e','left',flaskWidth-4)
  }else{
   for(let i=0;i<p.maxFlasks;i++)diamond(x+3+i*gap,stock-4,min(4.4,gap*.42),i<p.flasks?'#ffb155':'#a78b73',i<p.flasks)
   const weapon=[T('打刀','Katana'),T('斩马刃','Horse cutter'),T('薙刀','Naginata')][p.weapon]
   text(weapon,edge,stock,small?12:14,paper,'right',b*.55)
  }
  text((s.votive?'✧ ':'')+(p.incense?'↑ ':'')+'◈ '+s.money,mage?edge:x,mage?stock:stock+(small?18:21),small?13:16,gold,mage?'right':'left',mage?b-2*flaskWidth:b*.56)
  if(!portrait&&!(boss&&bossTop)){
   const right=tools.left-17,space=min(w*.34,right-edge-14)
   text(String(s.zone+1).padStart(2,'0')+'   /   '+txt(M.name,en),right,top+4,small?13:17,paper,'right',space)
   text(T('主线 ','Wardens ')+(Number(s.bosses[0])+Number(s.bosses[1]))+'/2    '+T('支线 ','Hunt ')+(+s.bosses[2])+'/1',right,top+24,12,gold,'right',space)
  }
  let bottom=max(stock+(mage?0:22),tools.bottom)
  if(other){
   const len=min(tools.width,tools.right-edge-12),left=tools.right-len,ay=tools.bottom+21
   const tag=other.hp<=0?T('倒地','Down'):other.ward>0?ward(other):role(other)
   text(tag,left,ay-6,12,cyan,'left',len*.47)
   text((net.direct?'P2P':'⇆')+' '+net.code,tools.right,ay-6,11,paper,'right',len*.49)
   bar(left,ay,len,5,other.hp/other.maxHp,'#308c92',cyan)
   if(other.role===1)bar(left,ay+10,len,3,other.mp/other.maxMp,'#3372a9','#94d8f9')
   bottom=max(bottom,ay+14)
   let l=label(other,2.42)
   if(l&&l[0]>12&&l[0]<w-12&&l[1]>12&&l[1]<h-12)text(other.hp<=0?'✚':'◆',...l,17,cyan)
   else{
    const a=Math.atan2(other.x-p.x,other.z-p.z)-aim.yaw
    c.save();c.translate(w*.5-w*.32*sin(a),h*.5-h*.3*cos(a));c.rotate(-a);text('▲',0,0,16,cyan);c.restore()
   }
   if(p.rescue>0||other.rescue>0)bar(w/2-65,h*.61,130,6,max(p.rescue,other.rescue),'#338c8e',cyan)
  }
  if(boss){
   const stack=portrait||tools.left-edge<180
   const len=min(680,bossTop?stack?w*.78:tools.left-edge-32:w*.52)
   const bx=(bossTop&&!stack?tools.left+edge:w)/2-len/2,by=bossTop?stack?bottom+32:top+20:h-61
   if(bossTop)bottom=max(bottom,by+22)
   const name=txt(M.bosses[boss.boss].name,en)
   text((boss.boss===2?T('隐  /  ','HUNT  /  '):'')+name,bx,by-9,small?15:21,paper,'left',len*.58)
   text(boss.broken>0?T('破势','Broken'):txt(boss.skill,en)||['','I','II'][boss.phase],bx+len,by-9,small?12:16,boss.phase===2?'#ff997b':gold,'right',len*.4)
   bar(bx,by,len,small?6:10,boss.hp/boss.maxHp,'#92211c','#ff8961')
   bar(bx,by+(small?12:17),len,3,boss.poise/boss.maxPoise,'#c88a48','#ffe6a1')
   afflictions(boss,bx+len/2,by+(small?30:36),len)
  }
  if(aim.lock<0&&!mob&&!boss&&w>800){
   const attack=mage?T('J  施法     C  换术','J  Cast     C  Cycle'):T('J  斩击','J  Cut')
   const flask=mage?T('R  饮用     T  换瓶','R  Drink     T  Swap flask'):T('R  药','R  Heal')
   text(T('WASD  移动     空格  滚 / 疾跑     ','WASD  Move     Space  Roll / Sprint     ')+attack+T('     F  弹反     Q  锁定     ','     F  Parry     Q  Lock     ')+flask+T('     E  互动     I  背包     M  地图','     E  Interact     I  Bag     M  Map'),w/2,h-21,13,'#e8dcca','center',w*.95)
  }
  if(!mob&&p.prompt&&p.hp>0){
   const y=h*(portrait?.65:small?.79:.82),b=min(440,w*.86)
   band(y,b,34);text('[ E ]    '+txt(p.prompt,en),w/2,y+5,small?14:16,gold,'center',b*.92)
  }
  if(boss&&chapter&&!chapter.red)chapter=null
  if(chapter){
   let f=(now-chapter.t)/1000
   if(f>3.7)chapter=null
   else{
    c.globalAlpha=max(0,min(1,f*4,(3.7-f)*1.6))
    const y=max(bottom+(small?32:45),h*(boss?.34:portrait?.25:.24))
    band(y,w*.75,small?60:96,.5);text(chapter.main,w/2,y,small?23:36,chapter.red?'#ffab85':paper,'center',.79*w)
    text(chapter.sub,w/2,y+(small?20:29),small?12:16,gold,'center',w*.8);c.globalAlpha=1
   }
  }
  if(toast){
   let f=(now-toast.t)/1000
   if(f>toast.duration)toast=null
   else{
    let y=h*(portrait?.57:.71)
    c.globalAlpha=min(1,3*(toast.duration-f));band(y,min(780,w),38)
    text(toast.str,w/2,y+5,small?14:16,paper,'center',w*(small?.68:.78));c.globalAlpha=1
   }
  }
  if(p.hp<=0||s.wipe>0){
   band(h*.48,w,118)
   text(s.wipe>0?T('身   死','YOU FELL'):T('倒地 · 等待同伴救援','Downed · Awaiting rescue'),w/2,h*.5,small?26:42,'#f7654f','center',w*.8)
  }
  if(net?.blocked){
   band(h*.48,w,70,1);text(T('等候同伴重新连接','Waiting for your partner'),w*.5,h*.5,18,gold)
  }
 }
 return {event,message,title,draw,clear(){nums=[];hit=0;chapter=toast=null;c.clearRect(0,0,canvas.width,canvas.height);pulse.style.opacity=0}}
}
export function mapDraw(canvas,M,s,id,layer,yaw){
 const dpr=min(2,devicePixelRatio),w=canvas.clientWidth,h=canvas.clientHeight
 canvas.width=w*dpr;canvas.height=h*dpr
 const c=canvas.getContext('2d');c.scale(dpr,dpr)
 const xs=M.tiles.map(t=>t.x),zs=M.tiles.map(t=>t.z)
 const cx=(max(...xs)+min(...xs))/2,cz=(max(...zs)+min(...zs))/2
 const r=min((w-10)/(max(...xs)-min(...xs)+32),(h-10)/(max(...zs)-min(...zs)+32))
 const X=x=>w*.5+(x-cx)*r,Y=z=>h*.5+(z-cz)*r
 const active=o=>layer==null||Math.abs(o.y-layer)<.1
 for(const pass of [false,true])for(const t of M.tiles){
  const on=active(t)||t.kind==='bridge'&&t.next.some(n=>active(M.tiles[n]))
  if(on!==pass)continue
  let x=X(t.x-t.w/2),y=Y(t.z-t.d/2)
  c.globalAlpha=on?1:.1
  c.fillStyle=t.kind==='bridge'?t.dx||t.dz?'#967c52':'#66584b':t.kind==='boss'?'#793524':t.kind==='side'?'#604059':'#40362e'
  if(t.theme&&t.kind==='room')c.fillStyle=['#5c4233','#33444a','#754231','#285654','#646379'][t.district]
  c.fillRect(x,y,t.w*r,t.d*r)
  if(t.blocks)for(const b of t.blocks){
   c.fillStyle='#100d10';c.fillRect(X(b.x-b.w/2),Y(b.z-b.d/2),b.w*r,b.d*r)
  }
  c.strokeStyle='#d6b896a0';c.strokeRect(x,y,t.w*r,t.d*r)
 }
 function glyph(o,k,col,size=14){
   c.globalAlpha=active(o)?1:.27;c.fillStyle=col;c.font='bold '+size+'px system-ui';c.textAlign='center';c.textBaseline='middle'
   c.fillText(k,X(o.x),Y(o.z))
 }
 glyph(M.start,'♨',gold)
 M.fires?.forEach(o=>glyph(o,'♨',gold))
 s.loot.forEach(o=>glyph(o,'✥','#fff4ad',17))
 M.bosses.forEach((b,i)=>glyph(b,s.bosses[i]?'♨':i===2?'◇':'◆',s.bosses[i]?gold:i===2?'#f7adff':'#ff937c'))
 M.props.forEach((o,i)=>{
  if(o.type==='door'&&!s.props[i])glyph(o,'×',o.need===4?paper:o.need===3?rust:gold)
  if(o.type==='lever'&&!s.props[i])glyph(o,'◎',o.num===3?rust:paper)
  if(o.type==='exit')glyph(o,'⇥',paper)
 })
 if(s.lost)glyph(s.lost,'◈','#fcd25f')
 for(const f of finds(M)){
   const spell=f.kind==='spell'
   if((spell?s.spells:s.relics).includes(f.id))continue
   // The first scroll is very close to the starting fire. A short leader
   // keeps its symbol clear of both the fire and the facing arrow.
   const x=X(f.x),y=Y(f.z),dx=x<w/2?14:-14,dy=y<h/2?14:-14
   c.save();c.globalAlpha=active(f)?1:.25
   c.strokeStyle=spell?cyan:gold;c.lineWidth=1
   c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.stroke()
   c.fillStyle='#131111';c.beginPath();c.arc(x+dx,y+dy,9,0,PI*2);c.fill();c.stroke()
   c.fillStyle=c.strokeStyle;c.fillText(spell?'✦':'✧',x+dx,y+dy);c.restore()
 }
 s.players.forEach((p,i)=>{
   c.save();c.translate(X(p.x),Y(p.z));c.rotate(PI-(i===id?yaw:p.yaw))
   c.beginPath();c.moveTo(0,-10);c.lineTo(-6,6);c.lineTo(0,3);c.lineTo(6,6);c.closePath();c.fillStyle=id===i?'#fff':cyan;c.strokeStyle='#000';c.globalAlpha=1;c.fill();c.stroke();c.restore()
 })
 c.globalAlpha=1;c.font='12px Georgia';c.fillStyle=gold;c.fillText('N ↑',20,20)
}
