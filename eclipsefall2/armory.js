// Draw the same equipment and skeletons that the player will use in the world.
// Cache two small stills, releasing the preview context before the journey.
import {gear,parts,protection} from './harness.js?v=temple4'
import * as THREE from '/eclipsefall/three.js'
import {actor} from './actors.js?v=temple4'
import {spells,relics,finds,supplies} from './grimoire.js?v=temple4'
import {titles} from './levels.js?v=temple4'
const portraits=[]
function paintRoles(){
 const targets=document.querySelectorAll('.effigy canvas')
 if(!targets.length)return
 let renderer
 try{
  for(const [i,c] of targets.entries()){
   if(!portraits[i]){
    if(!renderer){
     renderer=new THREE.WebGLRenderer({antialias:true,alpha:true})
     renderer.setSize(480,484,false)
     renderer.toneMapping=THREE.ACESFilmicToneMapping
    }
    const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1.24,1.24,1.25,-1.25,.1,20)
    camera.position.set(0,1.38,5)
    camera.lookAt(0,1.16,0)
    scene.add(new THREE.HemisphereLight(0xffefe1,0x8a746e,1.63))
    const lamp=(color,power,x,y,z)=>{
     const light=new THREE.DirectionalLight(color,power)
     light.position.set(x,y,z);scene.add(light)
    }
    lamp(i?0xdbf7ff:0xffe6c7,3.1,-3,5,4)
    lamp(i?0x6ccdfb:0xff7239,6.5,3,2,-2)
    lamp(i?0xc8edff:0xffd6a5,3.6,-1,3,-4)
    const figure=actor('player',0,i)
    figure.root.rotation.y=i?-.32:.28
    scene.add(figure.root)
    figure.update({t:1.1,role:i})
    renderer.render(scene,camera)
    c.getContext('2d').drawImage(renderer.domElement,0,0)
    figure.dispose()
    portraits[i]=c
   }else c.getContext('2d').drawImage(portraits[i],0,0)
  }
 }catch(err){console.warn('Class preview unavailable',err)}
 finally{renderer?.dispose();renderer?.forceContextLoss()}
}
// Small etched emblems for the three memory slots and two talismans.
const shapes=[
 'M8 33 19 5l-2 13 7-4-4 9 12-5-15 16 3-10Z',
 'M21 4c1 9 13 13 10 22-2 6-6 8-11 9 4-5 3-9-1-14-1 5-7 7-5 12-10-5-4-17 1-20l-1 6Q21 12 21 4Z',
 'M20 4v32M6 12l28 16M6 28l28-16M11 20l9-10 9 10-9 10Z',
 'M6 9l14-5 14 5-4 16-10 10-10-10ZM20 9v20M13 14h14',
 'M24 3 9 22l10-1-4 16 16-22-11 3Z',
 'M20 5Q3 27 20 35 37 27 20 5ZM13 24h14M20 17v13',
 'M8 31Q2 21 13 9q-1 11 13 12t6-11M9 33q4-10 14-8t9-12',
 'M20 5a15 15 0 1 0 15 15Q18 31 20 5ZM27 6v12M21 12h12',
 'm7 26 13-22 13 22H7Zm13 10L7 14h26Z',
 'M5 20Q20 2 35 20 20 38 5 20ZM20 14a6 6 0 1 0 .01 0M20 4v5m0 22v5',
 'M5 9q14 1 15 24Q21 10 35 9l-6 8 5 1-12 10M5 17l12 11M9 21l-2 3 10 6',
 'M12 30Q-2 12 22 7L17 4M28 10q14 18-10 23l5 3M20 12l7 8-7 8-7-8Z',
 'M6 13l7 20 7-27 7 27 7-20-14 13Z',
 'M8 5l24 30M32 5 8 35M9 8l7 3-3 5ZM31 8l-7 3 3 5ZM12 26l5 4m6 0 5-4',
 'M5 22Q22 8 35 23L21 8v25M7 29l14-6 11 5M14 35l7-3 5 3',
 'M20 4l4 11 11 5-11 4-4 12-4-12-11-4 11-5ZM8 8l5 5m14 14 5 5m0-24-5 5M8 32l5-5',
 'M7 28h26L29 12Q20 3 11 12ZM16 31q4 6 8 0M20 4v5M13 21l3-8',
 'M7 20q10-2 13-16 2 13 13 16-10 2-13 16Q17 22 7 20ZM20 12v16M12 20h16',
 'M20 7a13 13 0 1 0 .1 0M20 2v8m0 20v8M2 20h8m20 0h8M7 7l5 5m16 16 5 5M7 33l5-5M28 12l5-5'
]
const charms=[
 'M20 34Q-2 18 12 9q5-2 8 4 3-6 8-4 14 9-8 25ZM8 20h8l3-5 3 10 3-5h7',
 'M20 4 9 22l11 14 11-14ZM9 22h22L20 12ZM20 23v12',
 'M7 33Q3 17 32 5q1 21-25 28ZM5 36l22-24M12 12l2 11 10-1',
 'M12 6h16l5 10-13 19L7 16ZM13 13l7 14 7-14M7 16h8m10 0h8',
 'M12 7c-7 21-11 24 8 28C12 24 27 22 20 5q21 26 4 29',
 'M6 10h28v10H6ZM15 20v15h10V20M9 14h22M20 5v5'
]
const spellIcons=[0,1,3,9,6,5,4,10,8,14,2,12,11,13,7,15,16,17,18]
const color=n=>'#'+(n>>>0).toString(16).padStart(6,'0')
function rune(i,items){
 const d=items===spells?shapes[spellIcons[i]]:items===relics?charms[i]:[
  'M15 5h10v4h-2v6q15 12 3 20H14Q2 27 17 15V9h-2ZM10 25h20M16 20h8',
  'M9 26h22l-3 7H12ZM13 34l-1 3m15-3 1 3M20 26 28 8M16 26 13 9M17 13Q7 4 19 3M25 5l-3-3',
  'M20 5a15 15 0 1 0 .1 0M20 9a11 11 0 1 0 .1 0M15 15h10v10H15Z'
 ][i]
 return '<svg viewBox="0 0 40 40" class="rune" aria-hidden="true" fill="none" stroke="'+color(items[i].color)+'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
}
export function armory({T,tr,esc}){
 const roles=[T('刀客','Blade'),T('法师','Mage')],empty=T('空位','Empty')
 function select(selected,submit,sub){
  return '<div class="origins">'+roles.map((r,i)=>
   '<button data-do="pick'+i+'" aria-pressed="'+(selected===i)+'" class="path'+i+'"><div class="effigy"><canvas width="480" height="484"></canvas></div><span>'+r+'</span><small>'+
    (i?T('法杖 · 远攻与辅助','Staff · Range & support'):T('长刀 · 近战与处决','Sword · Close combat'))+
   '</small></button>').join('')+'</div><p class="oath">'+sub+'</p><div class="origin-actions"><button data-do="back">'+T('返回','Back')+'</button><button class="hot" data-do="commitRole">'+submit+'<small>'+roles[selected]+'  ›</small></button></div>'
 }
 const details=i=>i?T('纯法杖远攻。每次施法都耗蓝，法力不会自动恢复。在余火分配元素瓶，记得预留蓝瓶。','Staff only. All spells cost MP, which does not regenerate. Reserve azure flasks at a fire.'):
 T('贴身连斩，弹反破势。拾取的法卷留在背包，转为法师后可施放。','Parry, chain cuts and break enemy posture. Keep every scroll you find for your Mage form.')
 const num=n=>String(n).padStart(2,'0')
 function inventory(s,id,tab,selected,M){
  const p=s.players[id],ally=s.players[1-id]
  const items=tab?relics:spells,owned=tab?s.relics:s.spells,slots=tab?p.relics:p.slots
  const selectedId=owned.includes(selected)?selected:owned.at(-1)
  const item=items[selectedId],target=slots.indexOf(selectedId)
  const button=(key,name,cls='',disabled=false)=>'<button data-do="'+key+'" class="'+cls+'" '+(disabled?'disabled':'')+'>'+name+'</button>'
  const summary='<div class="kit-summary"><div><b>'+roles[p.role]+'</b> '+(p.canRole?button('change',T('转职','Change class')):'')+'</div><span>HP '+Math.ceil(p.hp)+' / '+esc(p.maxHp)+'</span><span>SP '+esc(p.maxSp)+'</span>'+(p.role?'<span>MP '+Math.ceil(p.mp)+' / '+esc(p.maxMp)+'</span>':'')+'<span class="ruby">'+T('红瓶 ','Red ')+esc(p.flasks)+'/'+esc(p.maxRed)+'</span>'+(p.role?'<span class="azure">'+T('蓝瓶 ','Blue ')+esc(p.blueFlasks)+'/'+esc(p.maxBlue)+'</span>':'')+'<span>◈ '+esc(s.money)+'</span></div>'
  const tabs='<div class="kit-tabs">'+[T('法术','Spells'),T('遗物','Relics'),T('道具','Items'),T('手记','Journal'),T('护甲','Armour')].map((v,i)=>button('tab'+i,v+['  '+s.spells.length+'/'+spells.length,'  '+s.relics.length+'/'+relics.length,'','',''][i],tab===i?'lit':'')).join('')+'</div>'
  let content
  if(tab===4){
   content=armourPanel(s,p,selected,button,T,tr,esc)
  }else if(tab===2){
   content='<div class="kit-pack">'+supplies.map((item,j)=>{
    const used=[p.flasks>=p.maxRed,p.incense,s.votive][j]
    const label=used?(j?T('生效中','Active'):p.maxRed?T('已满','Full'):T('无红瓶','No red slot')):T('使用','Use')
    return '<div>'+rune(j,supplies)+'<div><strong>'+tr(item.name)+'  × '+p.pack[j]+'</strong><p>'+tr(item.desc)+'</p></div>'+
     button('consume'+j,label,'',!p.canEquip||!p.pack[j]||used)+'</div>'
   }).join('')+'</div>'
  }else if(tab===3){
   const urns=M.props.map((v,j)=>s.props[j]?v.type:'')
   const report=(title,value)=>'<div><span>'+esc(title)+'</span><b>'+esc(value)+'</b></div>'
   const count=key=>urns.filter(x=>x===key).length+' / '+M.props.filter(x=>x.type===key).length
   const local=finds(M)
   const found=local.filter(x=>(x.kind==='spell'?s.spells:s.relics).includes(x.id))
   content='<div class="journal">'+report(num(s.zone+1)+' · '+tr(M.name),T('本狱探索','This court'))+
    report(T('法卷与遗物','Scrolls & relics'),found.length+' / '+local.length)+report(T('机关','Seals'),count('lever'))+
    report(T('开启的宝匣','Opened coffers'),count('chest'))+report(T('已读碑文','Inscriptions'),count('lore'))+
    report(T('狱主','Wardens'),s.bosses.filter(Boolean).length+' / 3')+report(T('生命 · 精力 · 锋芒','Vitality · Stamina · Power'),s.lv.join('  /  '))+
    report(T('遗落的血钱','Lost coins here'),s.lost?.money||0)+
    (ally?report(T('同伴','Partner'),roles[ally.role]+'  ·  '+Math.ceil(ally.hp)+' HP'):'')+'</div><p>'+
    T('余火休整会补满红蓝瓶、生命和法力，杂兵随之复生。法师可在余火分配元素瓶。死亡不会丢失法卷、遗物和护甲。','Rest to refill flasks, HP and MP. Lesser enemies return. Mages can allot elemental flasks at a fire. Spells, relics and armour survive death.')+'</p>'
  }else{
   const bar='<div class="kit-slots '+(tab?'two':'')+'">'+slots.map((n,j)=>{
    const name=n<0?empty:tr(items[n].name)
    return button('item'+n,'<small>'+['Ⅰ','Ⅱ','Ⅲ'][j]+'</small>'+(n>=0?rune(n,items):'')+'<span>'+esc(name)+'</span>',(!tab&&p.slot===j?'current ':'')+(target===j?'lit':''),n<0)
   }).join('')+'</div>'
   const grid='<div class="kit-grid">'+[...owned].sort((a,b)=>a-b).map(n=>button('item'+n,rune(n,items)+'<span>'+esc(tr(items[n].name))+'</span>'+(slots.includes(n)?'<i>◆</i>':''),selectedId===n?'lit':'')).join('')+'</div>'
   let detail=''
   if(item){
    const from=tab?selectedId*3:selectedId-1
    const origin=from<0?T('初始法术','Innate'):num(from+1)+'  /  '+tr(titles[from])
    const choices=slots.map((n,j)=>{
     if(!tab&&j===0)return ''
     const remove=n===selectedId
     return button('wear'+j,(remove?T('卸下','Remove'):T('装入','Equip'))+' '+['Ⅰ','Ⅱ','Ⅲ'][j]+(n>=0&&!remove?'<small>'+esc(tr(items[n].name))+'</small>':''),'',!p.canEquip)
    }).join('')
    detail='<div class="kit-detail"><small>'+esc(origin)+'</small><h3>'+rune(selectedId,items)+esc(tr(item.name))+'</h3>'+
     (tab?'':'<div class="kit-cost">'+item.cost+' MP  ·  '+item.sp+' SP · '+item.len.toFixed(2)+' s '+T('施法','cast')+(item.cd?'  ·  '+item.cd+' s '+T('冷却','cooldown'):'')+(item.range?'  ·  '+item.range+' m':'')+'</div>')+
     '<p>'+esc(tr(item.desc))+'</p>'+(!tab&&selectedId===0?'<small>'+T('固有法术 · 常驻第一格','Innate spell · fixed in slot I')+'</small>':'<div class="kit-set">'+choices+'</div>')+
     '</div>'
   }else detail='<div class="kit-detail"><h3>'+T('尚未寻得遗物','No relics found')+'</h3><p>'+T('在舆图上寻找空心星印 ✧。遗物装备后持续生效，两种职业通用。','Look for ✧ on the map. Equipped relics have lasting effects for either class.')+'</p></div>'
   content=bar+'<div class="kit-items">'+detail+grid+'</div>'
  }
  const hint=!p.canEquip?T('交战或行动中无法换装。','Finish your action and leave combat to equip items.'):tab===0?(
   p.role?T('轻点「换术」或按 C 循环法术。','Tap Cycle or press C to switch spells.'):T('在余火转为法师即可施法。','Change to Mage at a fire to cast.')):tab===1?T('两件遗物可同时生效。','Equip up to two relics at once.'):tab===2?T('开启宝匣补充道具。两人各得一份。','Coffers grant one item to each player.'):''
  return summary+tabs+content+'<div class="kit-end"><small>'+hint+(ally?' '+T('联机不暂停。','Co-op stays live.'):'')+'</small>'+button('back',T('返回','Back'))+'</div>'
 }
 return {roles,select,details,paintRoles,inventory}
}

const platePaths=[
 'M7 20Q8 6 20 5Q32 6 33 20L30 34 23 30V21L29 17 20 19 11 17 17 21V30L10 34ZM20 5V19M8 14L20 16 32 14',
 'M4 14L9 7 15 5Q20 13 25 5L31 7 36 14 30 19 27 31 20 35 13 31 10 19ZM10 19L20 25 30 19M12 25L20 30 28 25M20 12V24',
 'M9 6L25 4 28 17 33 21 31 26 27 24 26 33 15 36 9 30 12 20ZM12 20L28 17M11 15L26 12M12 25L25 23M16 29V34M21 27V33',
 'M12 4L28 6 26 23 34 29V34H10L13 24ZM13 10L27 12M13 16L26 18M13 24L26 23M10 29L31 30'
]
function armourPanel(s,p,selected,button,T,tr,esc){
 const item=gear[selected],part=item?.slot??Math.max(0,-selected-1)
 const equipped=p.armor[part]===selected&&!!item
 const icon=(k,g)=>'<svg class="rune" aria-hidden="true" viewBox="0 0 40 40" stroke="'+(g?color(g.trim):'#9b856a')+'" stroke-width="1.6" stroke-linejoin="round" fill="'+(g?color(g.steel):'none')+'"><path d="'+platePaths[k]+'"/></svg>'
 const worn='<div class="kit-slots plates">'+p.armor.map((id,k)=>{
  const g=gear[id]
  return button('part'+k,icon(k,g)+'<strong>'+tr(parts[k])+'</strong><span>'+esc(g?tr(g.source):T('未穿戴','Empty'))+'</span>',k===part?'lit':'')
 }).join('')+'</div>'
 const now=protection(p.armor),trial=[...p.armor]
 if(item)trial[part]=equipped?-1:selected
 const after=protection(trial)
 const stat=(label,k,unit='',penalty=false)=>{
  const n=after[k]-now[k],good=penalty?n<0:n>0
  return '<div><span>'+label+'</span><b>'+now[k]+unit+'</b>'+(n?'<em class="'+(good?'better':'worse')+'">'+(n>0?'+':'')+n+unit+'</em>':'')+'</div>'
 }
 const stats='<div class="smith-stats">'+stat(T('物理减伤','Physical'),'def','%')+stat(T('红招减伤','Red strikes'),'res','%')+stat(T('负重','Weight'),'load','',true)+stat(T('回精惩罚','Regen loss'),'penalty','%',true)+'</div>'
 const detail=item?'<small>'+(item.rare?T('狱主遗甲','Warden relic'):T('战利品','Spoil'))+'</small><h3>'+icon(part,item)+esc(tr(item.name))+'</h3>'+
 '<div class="kit-cost">'+T('物防 ','Physical ')+item.def+'% · '+T('红招 ','Red ')+item.res+'% · '+T('重量 ','Weight ')+item.load+'</div><div class="kit-set">'+
 button('equipPiece',equipped?T('卸下','Unequip'):p.armor[part]>=0?T('替换','Replace'):T('穿戴','Equip'),'hot',!p.canEquip)+'</div>':
 '<h3>'+icon(part)+tr(parts[part])+'</h3><p>'+T('尚未获得此部位。击杀小怪有 5% 几率掉落护甲，狱主有 50% 几率掉落自身四件之一。靠近金色光柱拾取。','No piece yet. Mobs have a 5% drop chance. Wardens have a 50% chance to drop one of four pieces. Collect the golden light.')+'</p>'
 const grid=[...s.armory].reverse().filter(n=>gear[n].slot===part).map(id=>{
  const g=gear[id]
  return button('piece'+id,icon(part,g)+'<span>'+esc(tr(g.source))+'</span>'+(p.armor[part]===id?'<i>◆</i>':''),selected===id?'lit':'')
 }).join('')
 return worn+stats+'<div class="kit-items smith"><div class="kit-detail">'+detail+'</div>'+(grid?'<div class="kit-grid">'+grid+'</div>':'')+'</div><p class="smith-note">'+
 T('负重每超过 8 一点，精力恢复速度降低 2%。重复的护甲折为血钱。','Each weight point over 8 slows stamina recovery by 2%. Duplicate pieces turn into blood coins.')+'</p>'
}
