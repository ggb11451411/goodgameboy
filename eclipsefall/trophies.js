import {names} from './world.js?v=vow9'

// The order matches the twelve boss kinds, not the equippable relic slots.
const entries=[
 ['缄声钟','Hushed Bell','弹反成功时额外恢复 12 点精力','Parries restore 12 extra stamina.','#f5b34f'],
 ['引路明灯','Wayfarer’s Lantern','血瓶上限 +1','Carry one extra flask.','#ff9950'],
 ['冰海号角','Icebound Horn','疾跑精力消耗降低 30%','Sprinting costs 30% less stamina.','#6edbea'],
 ['白夜弯刀','Midnight Saber','滚攻伤害 +20%','Roll attacks deal 20% more damage.','#b3ddff'],
 ['赤刑斧','Headsman’s Axe','处决时恢复 25 点生命','Executions restore 25 HP.','#ff6145'],
 ['绯羽簪','Vermilion Plume','三连斩的最后一击削韧 +40%','The third hit of a combo deals 40% more posture damage.','#ff775c'],
 ['眠梦圣杯','Chalice of Dreams','每瓶额外恢复生命上限的 15%','Each flask restores an extra 15% of max HP.','#bc9aff'],
 ['镜晶刺','Mirror Shard','背刺伤害 +30%','Backstabs deal 30% more damage.','#caabff'],
 ['熔铸盾','Crucible Shield','格挡精力消耗降低 25%','Blocking costs 25% less stamina.','#ff722f'],
 ['断链马刺','Unbound Spur','跑攻伤害 +25%','Running attacks deal 25% more damage.','#ffab52'],
 ['不灭日轮','Undying Sun','受致命伤时保留 1 点生命。休整或复活后可再次触发。','Survive a fatal hit with 1 HP, once per rest or respawn.','#ffdc7e'],
 ['蚀日王冠','Eclipse Crown','攻击力 +15%','Attack power increases by 15%.','#fff0b0']
]
const tr=(zh,en)=>document.documentElement.lang.startsWith('en')?en:zh

// Engraved metal, enamel and coloured stones. Each drawing is centred on (0, 0).
function jewel(id,large=false){
 const tint=entries[id-1][4],prefix='vestige'+id
 const metal='url(#'+prefix+'Metal)',stone='url(#'+prefix+'Stone)',glow='url(#'+prefix+'Glow)'
 const gold='#f2d396',white='#ffefca',dark='#231915',shadow='#714424'
 const path=(d,fill='none',stroke=gold,width=1.25)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>'
 const ring=(x,y,r,fill='none',stroke=gold,width=1.4)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>'
 const set=(transform,art)=>'<g transform="'+transform+'">'+art+'</g>'
 const rays=(n,art)=>Array.from({length:n},(_,j)=>set('rotate('+360*j/n+')',art)).join('')
 const pair=art=>art+set('scale(-1 1)',art)
 const cut=(x,y,r)=>set('translate('+x+' '+y+') scale('+r/10+')',path('M0-13 9 0 0 13-9 0Z',stone)+path('M0-11 1 1-7 0Z',white,'none')+path('M1 1 0 11 8 0Z',dark,'none'))
 const crest=()=>{
   switch(id){
    case 1:return set('rotate(12)',
      ring(0,-30,6,dark,metal,3)+path('M-27 17C-16 11-28-23 0-25 28-23 16 11 27 17L31 23H-31Z',metal)+
      path('M-19 10Q-17 0-16-10L0-16 16-10Q17 0 19 10L0 16Z',dark)+
      pair(path('M19 11 7 3 15-5M11-3 16-1 17 5M2-21Q12-21 16-14'))+
      path('M-23 16Q0 22 23 16M-29 22H29', 'none',shadow)+cut(0,0,9)+
      path('M-3 23H3L6 30 0 38-6 30Z',metal))
    case 2:return ring(0,-31,7,dark,metal,3)+
      path('M-11-21H11L24-11 19 24 9 30H-9L-19 24-24-11Z',dark)+
      path('M-17-12 0-17 17-12 12 20H-12Z',stone)+
      pair(path('M0-28 10-24 23-16 27-16 23-11 0-16M19-12 17 20 10 23 14-11',metal))+
      path('M0 17C-15 11 3 1-3-10 7-6 5 3 5 5L9 1Q12 14 0 17Z',white,tint)+
      path('M-21 20H21L15 27H-15ZM-9 28H9L0 38Z',metal)
    case 3:return path('M-36-17C-33 17-13 35 10 26Q29 19 31-9L9-13C11 23-24 16-36-17Z',metal)+
      path('M-30-1Q-17 31 6 21L12 8Q-9 21-30-1Z',dark)+
      path('M-17 13Q-8 23 7 16M-2 13V28M-9 12V27M5 11 4 26')+
      set('rotate(18 20 -10)',path('M4-23H39L35-16 30-13 29 9 10 9 11-13 5-16Z',metal)+
      path('M10-13H32L29 4H11Z',dark)+path('M1-28H41L39-23H4ZM6 9H32L30 13H8Z',metal)+cut(20,-5,8))
    case 4:return set('rotate(34)',
      path('M-7 14Q-26-12 0-43Q-8-26 7 12L0 18Z',metal)+
      path('M-4 11Q-19-15-4-34Q-14-13 3 12Z',stone,tint)+
      path('M-3 11Q-16-10-7-27','none',white)+
      path('M-4 17H4L3 32 6 36 0 42-6 36-3 32Z',dark)+
      path('M-3 24 4 21M-4 29 4 26M-3 33 3 31')+
      path('M-22 8Q-13 15 0 12Q15 14 18 4L19 14 0 21-22 14Z',metal)+cut(0,15,6))
    case 5:return set('rotate(35)',
      path('M-3-34 3-34 4 34 0 41-4 34Z',metal)+path('M-4 12H4V32H-4Z',dark)+
      path('M-3 17 3 14M-3 22 3 19M-3 27 3 24M-3 32 3 29')+
      path('M-33-33Q-14-18 6-28L16-17 5-7Q-13-16-23 10Q-38-9-33-33Z',metal)+
      path('M-28-25Q-15-19 0-23V-13Q-15-15-23 1L-27-7Z',dark)+
      path('M-25-20L-10-17-21-13-24-5Z',stone,tint)+cut(2,-17,8))
    case 6:{
     const feather=path('M0 20Q-16 1-5-20L-2-16-3-24 0-35Q9-23 8-13L4-7 9-9Q11 3 0 20Z',stone)+
      path('M0-27V24M0-6 5-13M0 3-7-7M0 11 7 2')
     return pair(set('translate(0 10) rotate(55)',feather))+set('translate(0 -5)',feather)+
       path('M0 39-6 21-20 16-12 12H12L20 16 6 21Z',metal)+cut(0,17,8)
    }
    case 7:return path('M-25 32 0 21 25 32 19 36H-19Z',metal)+
     path('M-5 22V5H5V22L0 27Z',dark)+path('M-28-10H28C20 18-20 18-28-10Z',metal)+
     path('M-27-8Q0 1 27-8M-15-3 0 10 15-3','none',shadow)+cut(0,12,7)+
     path('M0-39C-5-31-18-22-8-14 0-8 10-13 10-21Q10-26 0-39Z',stone)+path('M-6-21Q-5-27 0-32','none',white,2)+
     pair(path('M17-13Q21-21 17-29L23-23 31-24 26-18 26-10',dark))
    case 8:return set('rotate(30)',
     path('M0-44 14-16 7 14H-7L-14-16Z',stone)+path('M0-44V10L-14-16 14-16 0 10M-8 12 0 2 8 12')+
     path('M0-41-1-16-11-17Z',white,'none')+path('M0-12 13-15 6 9Z',dark,'none')+
     path('M-4 12H4V31L8 35 0 42-8 35-4 31Z',metal)+
     path('M-20 2-8 13H8L20 2 17 15 0 21-17 15Z',dark)+cut(0,14,7)+
     pair(path('M21-24 25-8 19-2 17-12Z',stone)))
    case 9:return path('M0-36Q11-27 30-27L27 5Q24 22 0 38Q-24 22-27 5L-30-27Q-11-27 0-36Z',metal)+
     path('M0-29 24-21 20 7 0 29-20 7-24-21Z',dark)+
     pair(path('M0 20 15 1 19-14 3-21M3 21 14 12 17 3M4-2 12-8 12-15 3-11',metal))+
     path('M0-24V24M-12 2 0 14 12 2')+cut(0,-2,11)
    case 10:{
     const link=path('M-5-6Q0-13 5-6V6Q0 13-5 6Z','none',metal,3)
     return [set('translate(-33 -22) rotate(-32)',link),set('translate(-28 -11) rotate(-16)',link),set('translate(-26 0)',link),
       path('M-28 5Q-16 25-9 18L-6 6-10-6-19-14-17-25 0-20 7-9 7 21Q-9 38-27 15Z',metal),
       path('M-18-20 0-15 2-7-7-10Z',dark),
       set('translate(13 4)',rays(8,path('M-5-8 0-27 5-8Z',metal))+ring(0,0,11,dark)+cut(0,0,7))].join('')
    }
    case 11:return rays(12,path('M-4-23 0-39 5-22Z',metal))+ring(0,0,25,dark,metal,4)+
       path('M0-23 5-10-1-6 6-1 3 4 12 13 2 8-3 21-3 8-12 2-6-3-11-15-2-10Z',stone,tint)+
       path('M-5-4 2-2 0 5Z',white)+ring(0,0,19,'none',gold,.6)
    case 12:return ring(0,-13,17,dark,metal,2.6)+ring(0,-13,14,'none',tint,.7)+
      path('M-27 16Q0 29 27 16L33-8 0 4-33-8Z',dark)+
      pair(path('M0 20 0-27 11-4 21-23 19 0 36-13 27 16 0 25Z',metal)+
       path('M4 11 11 4 17-9 15 8 28-2 24 13 3 18Z',dark)+cut(20,9,4))+
      path('M-27 15Q0 25 27 15L25 23Q0 32-25 23Z',metal)+cut(0,11,11)+cut(0,-31,6)
   }
 }
 const halo=large?'<g class="v-drift">'+ring(0,0,49,'none','#b39356',.5)+rays(12,
   path('M-2-49 0-52 2-49 0-46Z',gold,'none')+path('M5-48 6-55M11-47 12-50M16-45 17-48','none','#967547',.7))+'</g>':''
 return '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="-57 -57 114 114" class="v-art" stroke-linejoin="round" stroke-linecap="round">'+
   '<defs><linearGradient id="'+prefix+'Metal" x1="0" y1="0" x2="1" y2="0.4"><stop stop-color="#734523"/><stop offset=".31" stop-color="#ffeec0"/><stop offset=".57" stop-color="#ba803e"/><stop offset=".83" stop-color="#6a401d"/><stop offset="1" stop-color="#e4b063"/></linearGradient>'+
   '<radialGradient id="'+prefix+'Stone" cx=".36" cy=".24" r=".85"><stop stop-color="#fff3d9"/><stop offset=".38" stop-color="'+tint+'"/><stop offset="1" stop-color="#3c1313"/></radialGradient>'+
   '<radialGradient id="'+prefix+'Glow"><stop stop-color="'+tint+'" stop-opacity=".34"/><stop offset="1" stop-color="'+tint+'" stop-opacity="0"/></radialGradient></defs>'+
   ring(0,0,55,glow,'none')+halo+crest()+'</svg>'
}

const styles=`<style>
#modal:has(.v-list),#modal:has(.v-win){grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr)}
#card:has(.v-win),#card:has(.v-list){
 padding:clamp(15px,3vh,32px) clamp(14px,3vw,34px);
 border-color:#b69662;background:radial-gradient(ellipse at top,#372a1c 0,#181410 53%,#0d0d0e 96%);
 box-shadow:0 20px 60px #000b,inset 0 0 0 4px #120f0b,inset 0 0 0 5px #ad925131;
 overscroll-behavior:contain
}
#card:has(.v-win){width:min(590px,100%)}
#card:has(.v-list){width:min(1020px,100%);display:flex;flex-direction:column;min-height:0;max-height:min(100%,calc(100dvh - 30px));padding-bottom:14px}
#card:has(.v-list)>h2,#card:has(.v-win)>h2{font-size:clamp(18px,2.6vh,25px);letter-spacing:.16em;line-height:1.4;flex:none;margin-bottom:6px}
#card:has(.v-list)>h2::after,#card:has(.v-win)>h2::after{margin-top:9px}
#card:has(.v-list)>button,#card:has(.v-win)>button{flex:none;width:min(100%,310px);background:linear-gradient(90deg,#a67b2d16,#a67b2d47,#a67b2d16);min-height:44px;padding:9px 14px}
#card:has(.v-list)>button:hover,#card:has(.v-win)>button:hover{background-color:#85562f66}
#card .v-win{text-align:center;line-height:1.4}
#card .v-art{display:block;stroke:none;fill:none}
#card .v-win svg{width:clamp(120px,26vh,236px);height:auto;margin:0 auto;filter:drop-shadow(0 4px 12px #050402)}
#card .v-win h3{color:#ffe7ad;font-size:clamp(24px,4.1vh,35px);font-weight:normal;margin:4px 0 0;letter-spacing:.075em;text-shadow:0 2px 16px #d3823b52}
#card .v-win .v-boss{color:#d2b896;font-size:15px;letter-spacing:.055em;margin:6px 0 0}
#card .v-win .v-effect{font-size:clamp(16px,2.7vh,21px);color:#fff6e6;margin:10px auto;max-width:23em}
#card .v-win .v-status{margin:0 auto 12px;font-size:14px;color:#b9b5a7}
#card .v-embers{display:inline-flex;align-items:center;gap:10px;padding:4px 18px 8px;color:#ffca81;font-size:20px;font-variant-numeric:tabular-nums}
#card .v-embers::after,#card .v-embers::before{content:'';display:inline-block;width:clamp(14px,6vw,57px);height:1px;background:linear-gradient(90deg,transparent,#e4a34f)}
#card .v-embers::after{transform:scaleX(-1)}
#card h2 .v-count{font:normal .84em Georgia,serif;letter-spacing:.05em;color:#d0aa6e;margin-left:15px}
#card .v-info{text-align:center;flex:none;font-size:14px;line-height:1.4;color:#cdbb9f;margin:2px 0 12px}
#card .v-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,275px),1fr));gap:0 15px;overflow-y:auto;min-height:0;scrollbar-width:thin;scrollbar-color:#92774f #130f0d;overscroll-behavior:contain}
#card .v-slot{display:flex;align-items:center;border-top:1px solid #ac916039;gap:8px;padding:9px 3px;min-height:82px}
#card .v-slot h3{margin:0;font-weight:normal;line-height:1.3;font-size:18px;color:#fedfa3}
#card .v-slot p{font:14px/1.35 system-ui,sans-serif;color:#e3d7c5;margin:4px 0}
#card .v-slot small{display:block;margin-bottom:4px;color:#b59f81;font-size:12px;line-height:1.3}
#card .v-slot svg{width:60px;height:auto;margin-left:-4px}
#card .v-slot.v-locked{color:#a29584;min-height:58px}
#card .v-locked span{display:grid;place-items:center;font:15px Georgia,serif;flex:none;margin:0 8px 0 4px;width:44px;height:44px;border:1px solid #9588726e;border-radius:50%;box-shadow:inset 0 0 0 5px #161411,inset 0 0 0 6px #77684d61}
@media(prefers-reduced-motion:no-preference){
 #card .v-win svg{animation:v-reveal .65s ease-out both}
 #card .v-drift{transform-origin:0 0;animation:v-turn 60s linear infinite}
}
@keyframes v-reveal{from{opacity:0;transform:scale(.83)}to{opacity:1;transform:scale(1)}}
@keyframes v-turn{to{transform:rotate(1turn)}}
@media(max-height:560px) and (min-width:530px){
 #card:has(.v-win){width:min(740px,100%)}
 #card .v-win{display:grid;grid-template-columns:31% 1fr;align-items:center;gap:6px}
 #card .v-win svg{width:min(100%,46vh);max-width:198px}
 #card .v-win h3{font-size:clamp(20px,6.8vh,27px)}
 #card .v-win .v-boss{font-size:14px;margin:0}
 #card .v-win .v-status,#card .v-win .v-effect{margin:4px auto}
 #card .v-embers{padding:1px 8px 2px;font-size:17px}
 #card .v-slot{padding:6px 1px}
 #card .v-info{margin:0 0 6px}
 #card:has(.v-list)>h2::after,#card:has(.v-win)>h2::after{margin-top:4px}
}
@media(max-width:360px){
 #card .v-slot svg{width:47px}
 #card .v-slot h3{font-size:16px}
 #card .v-embers{padding:2px;font-size:18px}
}
</style>`

function label(id){
 const [zh,en,benefit,desc]=entries[id-1]
 return '<h3>'+tr(zh,en)+'</h3><p class="v-effect">'+tr(benefit,desc)+'</p>'
}

export function trophy(id,modal,close,totalXP,repeat=false){
 const note=repeat?tr('誓物已生效，同种效果不会叠加','Already active. This bonus does not stack.'):
   tr('永久生效 · 后续周目保留','Active now and in future journeys.')
 const title=repeat?tr('再破誓约','Oath broken again'):tr('获得誓物','Vestige acquired')
 const body=styles+'<section class="v-win">'+jewel(id,true)+'<div><p class="v-boss">'+names[id-1]+'</p>'+label(id)+
   '<p class="v-status">'+note+'</p><div class="v-embers">+'+totalXP+tr(' 余烬',' embers')+'</div></div></section>'
 modal(title,body,[[tr('继续旅程','Continue'),close,'primary']],close)
}

export function ledger(S,modal,back){
 const earned=new Set(S.crowns||[])
 const slots=entries.map((_,i)=>{
   const id=i+1,n=String(id).padStart(2,'0')
   if(!earned.has(id))return '<div class="v-slot v-locked"><span>'+n+'</span>'+tr('尚未获得','Unclaimed')+'</div>'
   return '<div class="v-slot">'+jewel(id)+'<div><small>'+n+'　'+names[i]+'</small>'+label(id)+'</div></div>'
 }).join('')
 const title=tr('誓物','Vestiges')+'<span class="v-count">'+earned.size+' / 12</span>'
 const note=tr('首领留下的誓物永久生效，跨周目保留。重复获得时效果不叠加。','Boss vestiges remain active across journeys. Duplicate bonuses do not stack.')
 modal(title,styles+'<p class="v-info">'+note+'</p><section class="v-list" tabindex="0">'+slots+'</section>',[[tr('返回','Back'),back,'primary']],back)
}
