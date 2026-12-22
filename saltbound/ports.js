import {stops,mass,value,setBonus} from './crossings.js?v=shoal1'
import {stores} from './campaign.js?v=270'
import {cards} from './cards.js?v=270'
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const compass=n=>['←','·','→'][n+1]
const ink=['#e4ad66','#aee1d5','#dfa2a2','#b8d57f','#bee5fa','#f29b5b']
const hull=(x,y,scale=1,c='#f1d38a')=>`<g transform="translate(${x} ${y}) scale(${scale})"><path fill="#142c35" stroke="${c}" stroke-width="2" d="M-31 2L34-3L20 13H-18ZM-3-44V0M-12-40H8"/><path fill="${c}" d="M1-40Q21-21 17-9L1-6M-7-35L-25-5L-7-8"/><path stroke="${c}" d="M-36 19H19M-27 23H7" opacity=".7"/></g>`
const rim=(x,y,r,color)=>`<circle fill="none" stroke="${color}" cx="${x}" cy="${y}" r="${r}"/>`
const text=(x,y,s,c='#ffe6ac')=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="middle" font-size="17" font-weight="700">${s}</text>`
const foam=(n,x,y)=>seq(n,k=>`<path d="M${x+((k*211)%550)} ${y+k%9*6}q8 3 22 0" stroke="#84cfca" opacity="${.18+.15*(k%3)}" fill="none"/>`)
const wrap=(i,body)=>`<svg class="etching" viewBox="0 0 600 210" role="img"><defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="${['#135258','#276164','#64403c','#4a4236','#2e3b56','#492623'][i]}"/><stop offset="1" stop-color="#07141d"/></linearGradient></defs><path d="M0 0H600V210H0Z" fill="url(#wash)"/>${body}<path d="M5 30V5H30 M570 5H595V30 M595 180V205H570 M30 205H5V180" fill="none" stroke="#c1a56f"/></svg>`
// A seeded coastline per sea, with paper contours and soundings instead of
// one repeated island outline. Kept behind the navigable buttons.
export function landmass(act){
 let seed=54161+act*1231
 const dice=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const count=[4,9,2,6,3,7][act%6]
 const bodies=seq(count,j=>{
   const x=(j+.36+dice()*.25)*990/count,y=(j+act)%2?290-dice()*70:18+dice()*59
   const w=44+192/count+dice()*60,h=25+dice()*64
   const outline=seq(66,k=>{
     const a=Math.PI*k/33,f=.75+dice()*.25+.13*Math.sin((4+act%5)*a)
     return (k?'L':'M')+(Math.cos(a)*w*f).toFixed(1)+' '+(Math.sin(a)*h*f).toFixed(1)
   })+'Z'
   return `<g transform="translate(${x} ${y}) rotate(${dice()*80-40})">`+seq(4,k=>`<path d="${outline}" transform="scale(${1.21-k*.122})" fill="${k===2?'#71775b':'none'}" stroke="#e0c18d" stroke-width="${k===2?2:.8}" opacity="${k===2?.66:.37}"/>`)+seq(5,k=>`<path d="M${(k-2.5)*16} 4l9 -14 9 14 -9 -6Z" fill="#182b2a" opacity=".6"/>`)+'</g>'
 })
 const hue=['#245a63','#264963','#643735','#255249','#5f503f','#65522b','#433354','#123d60','#363564','#632532'][Math.floor(act/3)]
 return `<svg class="coast" viewBox="0 0 1000 300" preserveAspectRatio="none"><rect width="1000" height="300" fill="${hue}" opacity=".5"/>${bodies}${seq(65,j=>`<path d="M${dice()*970} ${dice()*300}q7 4 15 0t15 0" fill="none" stroke="#cfdfd5" opacity=".13"/>`)}</svg>`
}
export function portPage(s,{t,name,desc,btn,heading,trail,I}){
 const x=s.trip,lt=stops[x.i],title=heading(trail(),name(lt))
 const pick=(i,label,off=false,cl='')=>btn('trip:'+i,label,'portKey '+cl,off)
 const k=x.k
 const row=body=>'<div class="portRow">'+body+'</div>'
 const price=n=>I('gold')+' '+n
 const kit=j=>name(stores[j])
 const haul=()=>'<div class="haul">'+price(x.loot)+(x.gear>=0?'　＋ '+kit(x.gear):'')+(x.damage?'　−'+Math.min(s.hp-1,x.damage)+' HP':'')+(x.heal?'　+'+Math.min(s.max-s.hp,x.heal)+' HP':'')+'</div>'
 let pic='',note='',keys='',info=''
 switch(x.i){
 case 0:{
   const y=44+23*k,cost=x.depths[k]?.[0]||0
   pic=foam(28,0,7)+hull(152,54,1.18)+`<path d="M159 55Q240 42 276 ${y}" fill="none" stroke="#ecd197" stroke-width="2"/><path d="M0 195L104 159 206 184 426 166 455 112 530 99 600 81V210H0" fill="#08171a"/><g transform="translate(276 ${y})"><path d="M-20 12L-11 -8Q0 -19 11 -8L20 12Z" fill="#bb833b" stroke="#fbe6ad"/><circle r="7" fill="#14353b" stroke="#ffe1aa"/></g>`+
     seq(6,j=>text(398,67+23*j,(j+1)*10+' m  ·  +'+x.depths[j][1]+(j===3?' ◆':''),j<k?'#8bdcbe':j===k?'#ffe4a0':'#8b9d9c'))+
     seq(12,j=>`<circle r="6" cx="${29+j*15}" cy="117" fill="${j<x.air?'#9ff1ed':'#203740'}"/>`)
   info=t('氧气 ','Air ')+x.air+'　'+t('返程需 ','Return ')+k+'　'+t('已捞取 ','Cargo ')+x.loot
   note=t('每层返程消耗 1 氧气。40 米处藏有补给。氧气不够返航会丢失本次收获并损失 7 生命。','Reserve one air per layer for the return. Supplies at 40 m. Running short costs your haul and 7 HP.')
   keys=row(pick(0,t('继续下潜','Dive')+' −'+cost+' O₂',false,x.air-cost<k+1?'danger':'')+pick(9,t('带货上浮','Surface')))
   break
 }
 case 1:{
   pic=seq(3,j=>`<path d="M0 ${35+70*j}H600" stroke="#96ddd5" opacity=".26" stroke-dasharray="5 9"/>`)+
    seq(6,j=>{const [wind,b,r]=x.board[j],px=111+j*86
     return `<g opacity="${j<k?.18:1}">${j===k?'<rect x="'+(px-38)+'" y="2" width="76" height="204" stroke="#eaba68" fill="#ffe4bd10"/>':''}<path d="M-27 10l11 -26 11 17 9 -22 23 31Z" fill="#45232c" stroke="#f08771" stroke-width="3" transform="translate(${px} ${35+r*70})"/><g transform="translate(${px} ${35+b*70}) rotate(29)"><path d="M-4 -17H4V-9L11-5V14H-11V-5L-4-9Z" fill="#a1e5bd" stroke="#ffe9ad" stroke-width="2"/></g>${text(px,40+(3-r-b)*70,['↑','—','↓'][wind+1])}</g>`})
   pic+=hull(k*86+32,45+x.pos*70,.84)
   if(k<6){
     const wind=x.board[k][0]
     info=t('洋流 ','Drift ')+['↑','—','↓'][wind+1]+'  ·  '+(k+1)+' / 6　'+price(x.loot)
     keys=row(seq(3,j=>{const q=x.pos+wind+j-1;return pick(j,[t('向上','Up'),t('直行','Hold'),t('向下','Down')][j]+(q<0||q>2?'':' → '+(q+1)),q<0||q>2)}))
   }
   note=t('每次前进一列，先加洋流再转舵。1 为上路，3 为下路。绿瓶 +12 金，红礁 −3 生命。收集五瓶获装甲板。','Move one column. Current first, then rudder. 1 is top, 3 bottom. Bottles give 12 gold, reefs cost 3 HP. Five bottles earn armor plates.')
   break
 }
 case 2:{
   pic=foam(48,5,145)+seq(3,j=>{
     const h=x.hulls[j],a=x.orders[k]?.[j]||0,px=111+189*j
     return (h?hull(px,137,1.34,j===1?'#cc9591':'#c7ded4'):text(px,133,'×'))+seq(3,w=>`<rect x="${px-38+w*26}" width="21" height="8" y="182" fill="${h>w?'#9ae2c6':'#4b5055'}"/>`)+seq(a,n=>`<path d="M${px-3+11*n} 29v34l-6 -9m6 9 6 -9" stroke="#fc9466" fill="none" stroke-width="4"/>`)+text(px,23,String.fromCharCode(65+j))
   })
   info=t('第 ','Volley ')+Math.min(4,k+1)+' / 4'
   note=t('每轮保护一艘船，挡下它的所有炮火。每支箭扣一格船身。每艘幸存船奖励 18 金和 3 生命，全员生还再得火药箱。','Shield one ship per volley. Each arrow takes one hull. Each survivor grants 18 gold and 3 HP. Save all three for powder.')
   if(k<4)keys=row(seq(3,j=>pick(j,t('保护 ','Guard ')+'ABC'[j]+' · '+x.orders[k][j],!x.hulls[j])))
   break
 }
 case 3:{
   const m=mass(x),gear=setBonus(x)
   pic=foam(62,0,142)+`<path d="M57 100Q290 150 532 93L461 168H151Z" fill="#331f1d" stroke="#d8b677" stroke-width="3"/>`+seq(6,j=>{
     const px=118+73*j
     return `<g transform="translate(${px} 83)" opacity="${x.load>>j&1?1:.19}"><rect x="-29" y="-32" width="58" height="58" fill="#533b28" stroke="${ink[j>>1]}" stroke-width="3"/><path d="M-27 -30L27 24M27 -30L-27 24" stroke="${ink[j>>1]}" stroke-width="4"/>${text(0,-42,'ABC'[j>>1]+(j%2+1))}</g>`
   })+seq(x.max,j=>`<rect x="${157+j*26}" y="181" width="20" height="9" fill="${j<m?'#ffca73':'#455058'}"/>`)
   info=m+' / '+x.max+' t　'+price(value(x))+'　'+(gear>=0?kit(gear):'')
   note=t('点箱子装卸。同字母成对加送补给，仅取首套。A 火药、B 护甲、C 毒剂。','Tap to load or remove. The first matching pair adds supplies. A powder, B armor, C venom.')
   keys='<div class="freight">'+x.goods.map(([w,v],j)=>pick(j,'ABC'[j>>1]+(j%2+1)+' · '+w+'t '+price(v),!(x.load>>j&1)&&m+w>x.max,x.load>>j&1?'stowed':'')).join('')+'</div>'+pick(9,t('封舱出售','Seal and trade'))
   break
 }
 case 4:{
   pic=foam(50,4,89)+seq(5,j=>rim(79+111*j,82,42,'#768e94')+text(79+111*j,155,'ABCDE'[j]))+hull(79+111*x.pos,91,1.1,'#f18e73')+seq(x.shell,j=>rim(281+34*j,185,11,'#eecc87'))
   if(k<5){
    info=t('敌舰航向 ','Movement ')+x.bursts[k].map(compass).join(' ')+'　'+t('弹药 ','Shots ')+x.shell+'　'+t('命中 ','Hits ')+x.hits+' / 3'
    keys=row(seq(5,j=>pick(j,'ABCDE'[j],!x.shell)))+pick(5,t('装弹并等一拍','Reload and wait'))
   }
   note=t('五拍内命中三炮可拿火药箱。两枚箭头相加，越界停在边缘。命中 +19 金，落空 −2 生命。','Score three hits in five beats for powder. Add the two arrows, stopping at the edge. Hits pay 19 gold. Misses cost 2 HP.')
   break
 }
 case 5:{
   const title=j=>name(cards[s.deck[j]].name)
   pic=seq(72,j=>`<circle cx="${50+j*73%498}" cy="${j*53%190}" r="${j%3+1}" fill="#ffb556" opacity="${j%4*.15}"/>`)+`<path d="M164 72H429V99L369 109L356 151L405 176H223L265 153L257 113Q190 113 164 72Z" fill="#18232c" stroke="#e5b571" stroke-width="3"/><path d="M274 25L355 40 346 76 265 60Z" stroke="#ffe4b6" fill="#612d1f"/><path d="M350 58L496 74" stroke="#a87a51" stroke-width="15"/>`
   info=x.cut<0?t('先选永久移除的牌','Select a card to remove'):(title(x.cut)+' → '+(x.forge<0?t('选择要强化的牌','Pick a card to forge'):title(x.forge)))
   note=t('第一张永久移除，第二张永久强化，恢复 8 生命。再点第一张可取消。至少保留 5 张牌。','Remove one card, forge another and heal 8. Tap the first to undo. Keep at least 5 cards.')
   keys='<div class="freight decklist">'+s.deck.map((id,j)=>pick(j,title(j)+(id>=48?' +':''),s.deck.length<=5||x.cut>=0&&x.forge<0&&j!==x.cut&&id>=48,j===x.cut?'danger':j===x.forge?'stowed':'')).join('')+'</div>'+row(pick(-2,t('确认熔铸','Confirm forge'),x.forge<0)+pick(-1,t('卖废铁 +19 金','Sell scrap +19')))
   break
 }
 }
 const over=x.complete
 return `<section class="page away">${title}${wrap(x.i,pic)}
 ${over?'<h3>'+t('返航结算','Back aboard')+'</h3>'+haul()+btn('settle',t('继续航行','Continue')+I('next'),'primary'):'<div class="haul">'+info+'</div><p class="hint">'+note+'</p>'+keys}
 </section>`
}
