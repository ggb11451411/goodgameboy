(() => {
'use strict'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const {num,fmt,op,solve}=Point24
const audio=VoltAudio
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)')
const svg=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const rank=n=>({1:'A',11:'J',12:'Q',13:'K'}[n]||n)
const signs=['+','−','×','÷']
const symbols=['spade','heart','club','diamond']

const M=VoltMissions
const S=VoltScore
const palette=['#43e4ff','#ffdc3d','#ff6851','#f899ff','#ffaf50','#a6f094']
const knobs=['M4 12h16M12 4v16','M4 12h16','M5.7 5.7l12.6 12.6M5.7 18.3 18.3 5.7','M4 12h16M12 5v.4M12 18.6v.4']
const KEY='ggb.volt24.v1.'
const read=(k,d)=>{try{return JSON.parse((window.GGBCloud?.store||localStorage).getItem(KEY+k))??d}catch{return d}}
let persist=true
const write=(k,d)=>{try{(window.GGBCloud?.store||localStorage).setItem(KEY+k,JSON.stringify(d))}catch{persist=false}}
const prefs=Object.assign({sound:true,music:false,fast:false,still:false},read('prefs',{}))
audio.set(prefs.sound,prefs.music)
let en=false
const t=(a,b)=>en?b:a
const modal=$('dialog')
const screen=$('#inside')
const sfx=(name,n=0)=>audio.play(name,n)
let state,selected=[],operator='',hint=null,notice='',busy=false,lastAction=0,guide=false
let panel='',focusBack=null,shownScore=null,replacing=null
const grouped=n=>BigInt(n||0).toLocaleString('en-US')
const bestKey=n=>n>48?'surgeEndlessBest':'surgeBest'
const save=()=>write('strikeRun',state)
const calm=()=>lowMotion.matches||prefs.still
const hall=n=>Math.floor(((n-1)%48)/4)
const last=n=>n%4===0
const titleFor=n=>M.rooms[hall(n)][+en]
const isDraft=n=>n%2===1
const esc=x=>String(x).replace(/[&<>"']/g,a=>'&#'+a.charCodeAt(0)+';')
const pad=n=>String(n).padStart(2,'0')
const iconPaths=[
 'M5 4v16M19 4v16M5 8h14M5 16h14',
 'M12 3v18M3 12h18',
 'M3 9h18M3 15h18',
 'M4 4l16 16M4 20 20 4',
 'M3 12h18M12 4v.5M12 19.5v.5',
 'M2 6h13l5 6-5 6H2M3 12h9',
 'M2 7l6-4 6 4-6 4zM8 15l6-4 6 4-6 4z',
 'M4 21V6l8 5 8-5v15zM12 4v1',
 'M3 4v8c0 12 18 12 18 0V4h-6v8a3 3 0 0 1-6 0V4z',
 'M5 19l12-12M4 5h.5M19 19h.5M12 4h7v7',
 'M3 17h6v-6h6V5h6',
 'M12 2l3 7 7 1-5 5 2 7-7-4-7 4 2-7-5-5 7-1z',
 'M12 2l9 9-9 10-9-10zM12 7v8',
 'M3 7l8-4v8H3zM13 13h8v8h-8z',
 'M3 18l5-13 5 13 5-13 3 13'
 ,'M11 5 4 12l7 7m9-14-7 7 7 7'
]
const badge=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.1" d="'+iconPaths[id]+'"/></svg>'
const badgeStyle=id=>'style="--t:'+palette[id%palette.length]+'"'
const key=a=>a.slice().sort((p,q)=>p-q).join(',')
function randomSeed(){return Math.floor(Math.random()*4294967296)}
function rand(seed){
 return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
}
function shuffle(a,rng){
 for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
const replace=(a,i,j,x)=>{const b=a.slice();b.splice(Math.max(i,j),1);b[Math.min(i,j)]=x;return b}
const newCard=(value,size=1,expr=fmt(value),brief=expr,suit=-1)=>({value,size,expr,brief,suit})
function board(s=state,count=s.steps.length){
 let cards=s.ranks.map((n,i)=>newCard(num(n),1,String(n),String(n),s.suits[i]))
 let log=[]
 for(const step of s.steps.slice(0,count)){
  const {i,j,op:sign}=step,a=cards[i],b=cards[j]
  const value=op(a.value,sign,b.value)
  const expr='('+a.expr+sign+b.expr+')'
  const pretty=x=>x.n<0||x.d!==1?'('+fmt(x)+')':fmt(x)
  const brief=pretty(a.value)+sign+pretty(b.value)
  log.push({sign,value,brief,size:a.size+b.size})
  cards=replace(cards,i,j,newCard(value,a.size+b.size,expr,brief))
 }
 return {cards,log}
}

function evaluate(s=state){
 const {cards,log}=board(s)
 return {cards,log,...S.grade(s,log,en)}
}
function draw(s,swap=false){
 const id=swap?2-s.swaps:0
 const rng=rand((s.seed ^ Math.imul(s.hand,2654435761) ^ Math.imul(id,2157952093))>>>0)
 const opening=s.intro&&s.hand===1&&!swap
 Object.assign(s,M.deal(s.hand,rng,s.seen,opening))
 s.seen.push(key(s.ranks))
 if(s.seen.length>=Point24.poolSize)s.seen=[]
 s.steps=[];s.help=false;s.phase='play';s.offers=[]
 S.setGoals(s,rng)
}
function fresh(seed=randomSeed(),intro=false){
 const s={seed,intro,hand:1,streak:0,swaps:2,total:'0',mods:[],levels:{},history:[],seen:[],charges:0}
 draw(s)
 return s
}
function nextHand(s){
 const next={...s,hand:s.hand+1,seen:s.seen.slice()}
 if(last(s.hand))next.swaps=2
 draw(next)
 return next
}

// All offers can pay on the upcoming hand. Prefer at least one doubling
// upgrade, and offer Echo once a usable pair exists.
function offers(s){
 const rng=rand(s.seed^Math.imul(s.hand,38114009))
 const next=nextHand(s)
 const deck=shuffle(S.powers.map((_,i)=>i).filter(id=>S.level(s,id)<4&&id!==15),rng)
 const viable=new Set()
 for(const steps of M.paths(next.ranks)){
  const a=evaluate({...next,steps,mods:deck})
  for(const id of a.lit)viable.add(id)
 }
 const fits=deck.filter(id=>viable.has(id)),picks=[]
 const upgrade=fits.find(id=>s.mods.includes(id))
 if(upgrade!==undefined&&rng()<.82)picks.push(upgrade)
 if(s.mods.some(id=>S.kind(id)==='mult'&&viable.has(id))&&S.level(s,15)<4&&
   (!s.mods.includes(15)||rng()<.4))picks.push(15)
 const special=fits.find(id=>S.kind(id)==='mult'&&!s.mods.includes(id))
 if(special!=null)picks.push(special)
 return [...new Set([...picks,...fits])].slice(0,3)
}
function bonusHint(){
 const match=(a,b)=>a.op===b.op&&((a.i===b.i&&a.j===b.j)||
    ('+×'.includes(a.op)&&a.i===b.j&&a.j===b.i))
 let best=0n,path
 for(const steps of M.paths(state.ranks)){
  if(!state.steps.every((m,i)=>match(m,steps[i])))continue
  const a=evaluate({...state,steps,help:true})
  if(BigInt(a.score)>best){best=BigInt(a.score);path=steps}
 }
 return path?.slice(state.steps.length)
}
function clear(){
 selected=[];operator='';hint=null;notice=''
}
function restart(seed,intro=false){
 modal.close();clear();state=fresh(seed,intro);save();guide=false;shownScore=null
 sfx('deal');render(true)
}
function pips(n,suit){
 if(n===1&&suit==='spade')return '<svg class="court"><use href="#ace"/></svg>'
 let points=[]
 const rows=ys=>ys.forEach(y=>points.push([25,y],[75,y]))
 if(n===1)points=[[50,50]]
 if(n===2||n===3){points=[[50,10],[50,90]];if(n===3)points.push([50,50])}
 if(n===4||n===5){rows([8,92]);if(n===5)points.push([50,50])}
 if(n>=6&&n<=8){rows([8,50,92]);if(n>=7)points.push([50,30]);if(n===8)points.push([50,70])}
 if(n>=9){rows([6,35,65,94]);if(n===9)points.push([50,50]);else points.push([50,22],[50,78])}
 const r=n===1?39:n<=5?19:n<9?15:13
 return '<svg class="pips" viewBox="0 0 100 140">'+points.map(([x,y])=>
   '<use href="#'+suit+'" x="'+(x-r)+'" y="'+(1.4*y-r)+'" width="'+2*r+'" height="'+2*r+'" transform="rotate('+(y>50?180:0)+' '+x+' '+1.4*y+')"/>').join('')+'</svg>'
}
function cardHtml(c,i,total,choice=selected){
 const n=c.value.n,v=fmt(c.value),idx=choice.indexOf(i),diff=i-(total-1)/2
 const classes=['piece',c.size>1?'made':c.suit%2?'red':'',idx>=0?'selected':''].join(' ')
 let html=''
 if(c.size===1){
  const corner='<small>'+rank(n)+'</small>'+svg(symbols[c.suit])
  html='<span class="corner">'+corner+'</span><span class="corner flip">'+corner+'</span>'+
  (n>10?'<svg viewBox="0 0 160 180" class="court"><use href="#r'+n+'"/></svg><b class="rank">'+n+'</b>':pips(n,symbols[c.suit]))
 }else{
  const val=c.value.d===1?'<b class="'+(v.length>3?'long':v.length>2?'wide':'')+'">'+v+'</b>':'<b class="frac"><span>'+n+'</span><span>'+c.value.d+'</span></b>'
  html='<span class="level">'+'<i></i>'.repeat(c.size)+'</span>'+val+'<span class="expr">'+(c.brief.length>8?t('合并','Merged'):c.brief)+'</span>'
 }
 const title=c.size>1?c.expr+' = '+v:rank(n)===n?v:rank(n)+' = '+n
 return '<button class="'+classes+'" data-slot="'+i+'" data-value="'+v+'" aria-label="'+title+'" aria-pressed="'+(idx>=0)+'" data-order="'+(idx+1)+'" style="--tilt:'+(diff*3.1)+'deg;--y:'+(Math.abs(diff)*5-2)+'%">'+html+'</button>'
}
function guideMove(){
 if(!guide)return null
 return [{i:0,j:1,op:'−'},{i:1,j:2,op:'−'},{i:0,j:1,op:'×'}][state.steps.length]
}
function showChoices(){
 const a=evaluate()
 if(guide)hint=guideMove()
 all('#hand .piece').forEach((el,i)=>{
  const order=selected.indexOf(i)
  el.classList.toggle('selected',order>=0)
  el.setAttribute('aria-pressed',String(order>=0))
  el.dataset.order=order+1
  const operand=selected.length===1&&order<0&&operator
  const result=operand?op(a.cards[selected[0]].value,operator,a.cards[i].value):null
  const shown=operand?(result?'= '+fmt(result):t('不能除以 0','No ÷ 0')):''
  let note=el.querySelector('.answer')
  if(shown){
   if(!note){note=document.createElement('span');note.className='answer';el.appendChild(note)}
   note.textContent=shown
   note.classList.toggle('small',shown.length>=7)
  }else note?.remove()
  el.classList.toggle('hinted',!!hint&&order<0&&(!selected.length?i===hint.i:!!operator&&i===hint.j))
 })
 all('.op').forEach((el,i)=>{
  el.setAttribute('aria-pressed',String(operator===signs[i]))
  el.classList.toggle('hinted',!!hint&&selected.length>0&&operator===''&&hint.op===signs[i])
 })
 const val=i=>fmt(a.cards[i].value)
 let preview=a
 if(a.cards.length===2&&selected.length===1&&operator){
  const i=selected[0],j=1-i
  const result=op(a.cards[i].value,operator,a.cards[j].value)
  if(result&&result.n===24*result.d)preview=evaluate({...state,steps:state.steps.concat({i,j,op:operator})})
 }

 paintScore(preview)
 const msg=$('#message')
 let line=''
 if(notice)line='<span class="error">'+notice+'</span>'
 else if(a.hit)line='<strong>24 !</strong>'
 else if(a.full)line=t('结果是 ','You got ')+val(0)+t('，撤销再试',' · Undo to retry')
 else if(hint){
  const move=val(hint.i)+' '+hint.op+' '+val(hint.j)
  line=t('试试','Try')+' <strong>'+move+'</strong> '+(guide?t('跟着亮框点','Follow the glow'):'')
 }else if(selected.length===2)line=val(selected[0])+' <strong>?</strong> '+val(selected[1])+' · '+t('选符号','Pick an op')
 else if(selected.length===1&&operator&&a.cards.length===2){
  const i=selected[0],j=1-i,result=op(a.cards[i].value,operator,a.cards[j].value)
  const operand=k=>a.cards[k].value.d!==1||a.cards[k].value.n<0?'('+val(k)+')':val(k)
  line=result?'<strong>'+operand(i)+' '+operator+' '+operand(j)+' = '+fmt(result)+'</strong>':'<span class="error">'+t('不能除以 0','Cannot divide by zero')+'</span>'
 }
 else if(selected.length===1)line='<strong>'+val(selected[0])+' '+(operator||'…')+'</strong> '+(operator?t('再点一张牌','Pick the next card'):t('选一个运算符','Pick an operator'))
 else if(operator)line='<strong>? '+operator+' ?</strong> '+t('依次点两张牌','Pick two cards')
 else if(a.log.length)line=a.log.map(x=>'<span class="step">'+x.brief+' = '+fmt(x.value)+'</span>').join('')+' → <strong>24</strong>'
 else line=t('点一张牌，再选运算符','Tap a card, then an operator')
 msg.innerHTML=line
 msg.classList.toggle('dense',msg.textContent.length>27)

 $('#foot').textContent=guide?t('退出引导','Exit guide'):a.full?t('重算','Reset'):
  isOpening()&&!a.log.length?t('演示暴击 ▸','Crit guide ▸'):t('计分明细 ›','Score log ›')
}
function fit(el){
 if(el.id==='score')el.parentElement.classList.toggle('bigScore',state.total.length>11)
 el.style.fontSize=''
 const w=el.clientWidth
 if(!w)return
 const size=parseFloat(getComputedStyle(el).fontSize)
 let factor=Math.min(1,w/el.scrollWidth)
 const tall=el.parentElement.classList.contains('large')
 if(tall)factor=Math.min(factor,el.parentElement.clientHeight*.56/el.scrollHeight)
 if(factor<1)el.style.fontSize=Math.max(8,Math.floor(size*factor*.98))+'px'
}
function setMult(el,n){
 const groups=grouped(n).split(',')
 const mid=Math.ceil(groups.length/2)
 el.parentElement.classList.toggle('large',n.length>5)
 el.textContent=n.length>11?groups.slice(0,mid).join(',')+',\n'+groups.slice(mid).join(','):groups.join(',')
}
function updateFit(){if(!state)return;all('#calc b,#charge b,#score').forEach(fit)}
window.addEventListener('resize',updateFit)
document.fonts.ready.then(updateFit)
document.fonts.addEventListener('loadingdone',updateFit)
// Check *all* possible finishes from here, including negative and fractional
// steps. A lit seal is already guaranteed, a crossed one needs an undo.
function futures(s,a){
 if(a.full)return [a]
 if(!a.log.length)return []
 const out=[]
 function visit(xs,log){
  for(let i=0;i<xs.length;i++)for(let j=0;j<xs.length;j++){
   if(i===j)continue
   for(const sign of signs){
    if(i>j&&'+×'.includes(sign))continue
    const value=op(xs[i].value,sign,xs[j].value)
    if(!value)continue
    const m={sign,value,size:xs[i].size+xs[j].size}
    if(xs.length===2){
     if(value.n===24*value.d)out.push(S.grade(s,log.concat(m),en))
    }else visit(replace(xs,i,j,m),log.concat(m))
   }
  }
 }
 visit(a.cards,a.log)
 return out
}
function paintScore(a){
 const s=state
 const possible=futures(s,a)
 const live=a.log.length>0&&s.phase==='play'
 const guaranteed=i=>live&&possible.length&&possible.every(x=>x.flags[i])
 const possibleBoth=!live||possible.some(x=>x.crit)
 const bonus=S.factor(s)
 // Include only locked factors in the running tally. An intermediate
 // result a player hasn't made yet must never award base points early.
 let display=a
 if(live&&possible.length&&!a.full){
  const times=possible[0].events.filter(e=>e.kind!=='base'&&possible.every(p=>
   p.events.some(x=>x.kind===e.kind&&x.id===e.id&&x.label===e.label&&x.n===e.n)))
  const mult=times.reduce((product,e)=>product*BigInt(e.n),1n)
  const lit=a.lit.filter(id=>S.kind(id)==='base')
  for(const {id} of times)if(id!=null&&!lit.includes(id))lit.push(id)
  display={...a,crit:possible.every(x=>x.crit),lit,mult:String(mult),
   events:a.events.filter(e=>e.kind==='base').concat(times)}
 }
 const activeCrit=display.crit&&live
 $('#calc .base b').textContent=grouped(a.base)
 setMult($('#calc .mult b'),display.mult)
 $('#calc .base small').textContent=t('底分','BASE')
 $('#calc .mult small').textContent=t('倍率','MULT')
 $('#calc').classList.toggle('ready',activeCrit)
 $('#quest').innerHTML=[s.target,s.second].map((g,i)=>{
  const locked=guaranteed(i),lost=live&&!possible.some(x=>x.flags[i])
  return '<span class="seal '+(locked?'lit':lost?'lost':'')+'"><i>'+(locked?'✓':lost?'×':i?'B':'A')+'</i><span>'+M.label(g,en)+'</span><b>×'+bonus[i]+'</b></span>'
 }).join('')
 $('#charge').innerHTML='<span>'+(activeCrit?t('暴击就绪','CRIT READY'):!possibleBoth?t('撤销可重试暴击','Undo to retry crit'):t('双条件暴击','DOUBLE CRIT'))+'</span><b>×'+grouped(S.critBonus(s))+'</b><em>'+
  (s.alternate&&!s.steps.length?(s.risk?t('高难 ▾','Risk ▾'):t('换条件 ▾','Switch ▾')):t('计分 ›','Details ›'))+'</em>'
 $('#charge').className=activeCrit?'hot':!possibleBoth?'lost':''
 $('#mods').innerHTML=s.mods.length?s.mods.map(id=>{
  const l=S.level(s,id)
  return '<span class="chip '+(display.lit.includes(id)?'lit':'')+'" '+badgeStyle(id)+'>'+badge(id)+'<b>'+S.name(id,en)+'</b><small>'+S.value(id,l,en)+'</small></span>'
 }).join(''):'<span class="empty">'+badge(12)+t('首手后选强化牌','Draft after hand 1')+'</span>'
 if(shownScore&&s.phase==='play'&&!calm()){
  if(shownScore.mult!==display.mult)bump($('#calc .mult b'))
  if(shownScore.base!==a.base){
   bump($('#calc .base b'))
   const delta=BigInt(a.base)-BigInt(shownScore.base)
   if(delta>0n&&a.log.length>shownScore.log.length&&a.log.length<3){
    const number=$('#calc .base b').getBoundingClientRect(),pop=document.createElement('b')
    pop.className='added';pop.textContent='+'+delta
    pop.style.left=number.left+number.width*.37+'px';pop.style.top=number.top+'px'
    document.body.appendChild(pop)
    const fly=pop.animate([{transform:'translateY(.3em) scale(.55)',opacity:0},
     {transform:'translateY(-.65em) scale(1.2)',opacity:1,offset:.24},
     {transform:'translateY(-1.1em)',opacity:1,offset:.72},{transform:'translateY(-1.55em)',opacity:0}],{duration:650})
    fly.onfinish=fly.oncancel=()=>pop.remove()
   }
  }
  if(!shownScore.crit&&activeCrit){bump($('#charge'),1.08);sfx('hint')}
 }
 shownScore=display
 updateFit()
}

function render(dealing=false){
 const a=evaluate(),n=state.hand,r=hall(n),turn=(n-1)%4
 $('body').dataset.finale=last(n)?'yes':'no'
 $('#score').textContent=grouped(state.total)
 fit($('#score'))
 $('#room').textContent=(n>48?t('无尽','Endless'):titleFor(n))
 $('#round').innerHTML=pad(n>48?n-48:n)+'<small> / '+(n>48?'∞':48)+'</small>'
 $('#dots').innerHTML=Array.from({length:4},(_,i)=>'<i class="'+(i<turn?'on':i===turn?'now':'')+'"></i>').join('')
 $('#hand').innerHTML=a.cards.map((c,i)=>cardHtml(c,i,a.cards.length)).join('')
 $('#ops').innerHTML=knobs.map((d,i)=>
 '<button class="op" data-op="'+signs[i]+'" aria-label="'+signs[i]+'" '+(a.full?'disabled':'')+'><svg viewBox="0 0 24 24"><path d="'+d+'"/></svg></button>').join('')
 $('#tools').innerHTML=['undo','reset','hint','shuffle'].map((id,i)=>
 '<button class="tool" data-act="'+id+'" '+(i===3&&!state.swaps?'disabled':'')+'>'+svg(id)+[t('撤销','Undo'),t('重算','Reset'),t('提示','Hint'),t('换牌','Swap')][i]+(i===3?'<sup>'+state.swaps+'</sup>':'')+'</button>').join('')
 showChoices()
 if(dealing&&!calm()){
  all('#hand .piece').forEach((el,i)=>{
   el.animate([{transform:'perspective(650px) translate(55%,-55%) rotateY(100deg) rotate(12deg) scale(.66)',opacity:0},
    {transform:'perspective(650px) translate(8%,-9%) rotateY(38deg) scale(1.02)',opacity:1,offset:.52},{}],
    {fill:'backwards',duration:380,delay:i*65,easing:'cubic-bezier(.19,.72,.2,1)'})
  })

 }
}
function isOpening(){return state.intro&&state.hand===1&&!state.risk&&state.ranks.join(',')==='13,7,8,4'}
function pick(i){
 if(busy||modal.open||state.phase!=='play'||i<0||i>=4-state.steps.length)return
 if(state.steps.length===3){undo(true);return}
 notice=''
 if(guide&&i!==(selected.length?hint.j:hint.i)&&!selected.includes(i)){sfx('miss');bump($('#message'));return}
 if(hint&&!guide&&!(i===hint.i||i===hint.j))hint=null
 if(guide&&selected.includes(i)){clear();showChoices();return}
 if(selected.includes(i))selected=selected.filter(x=>x!==i)
 else{if(selected.length===2)selected=[];selected.push(i)}
 if(selected.length===2&&operator)merge()
 else{sfx('tap');showChoices()}
}
function sign(op){
 if(busy||modal.open||state.phase!=='play'||state.steps.length===3)return
 notice=''
 if(guide&&op!==hint.op){sfx('miss');bump($('#message'));return}
 if(hint&&!guide&&op!==hint.op)hint=null
 operator=operator===op?'':op
 if(selected.length===2&&operator)merge()
 else{sfx('op');showChoices()}
}
function bump(el,scale=1.15){
 if(el&&!calm())el.animate([{transform:'scale(.91)'},{transform:'scale('+scale+')',offset:.47},{transform:'scale(1)'}],{duration:240})
}
function merge(){
 const [i,j]=selected,a=board().cards
 if(!op(a[i].value,operator,a[j].value)){sfx('miss');notice=t('不能除以 0，换个符号','Cannot divide by zero');operator='';showChoices();return}
 const old=all('#hand .piece'),rects=old.map(x=>x.getBoundingClientRect())
 state.steps.push({i,j,op:operator})
 clear()
 const after=evaluate()
 sfx('merge',state.steps.length)
 if(after.hit){commitHand(after);return}
 save()
 render()
 const k=Math.min(i,j),el=all('#hand .piece')[k]
 if(!calm()){
  const pos=el.getBoundingClientRect()
  const x=pos.left+pos.width/2,y=pos.top+pos.height/2
  for(const idx of [i,j]){
   const card=old[idx],r=rects[idx]
   card.className='piece ghost '+(card.classList.contains('made')?'made':card.classList.contains('red')?'red':'')
   card.setAttribute('aria-hidden','true')
   card.inert=true
   card.style.cssText+=';left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px'
   document.body.appendChild(card)
   const anim=card.animate([{transform:'none'},{transform:'translate('+(x-r.left-r.width/2)+'px,'+(y-r.top-r.height/2)+'px) scale(.62) rotate('+(idx===i?11:-11)+'deg)',opacity:0}],
    {duration:198,easing:'ease-in',fill:'forwards'})
   anim.onfinish=anim.oncancel=()=>card.remove()
  }
  all('#hand .piece').forEach((card,n)=>{
   const last=rects[n>=Math.max(i,j)?n+1:n],now=card.getBoundingClientRect()
   if(n!==k)card.animate([{translate:(last.x-now.x)+'px 0'},{}],{duration:245,easing:'ease-out'})
   else card.animate([{transform:'scale(.52) rotate(-9deg)',opacity:0},{transform:'scale(1.08)',opacity:1,offset:.68},{}],{duration:240,delay:92,fill:'backwards',easing:'ease-out'})
  })
  const ripple=document.createElement('div')
  ripple.className='ripple';ripple.style.left=x+'px';ripple.style.top=y+'px'
  document.body.appendChild(ripple)
  const ring=ripple.animate([{transform:'scale(.12)',opacity:.94},{transform:'scale(1.16)',opacity:0}],
   {duration:465,delay:75,easing:'ease-out',fill:'both'})
  ring.onfinish=ring.oncancel=()=>ripple.remove()
  burst(x,y,14)
  bump($('#calc'),1.055)
  bump($('#message'),1.06)
 }
 if(after.full){sfx('miss');if(!calm())$('#hand').animate([0,6,-6,3,0].map(x=>({translate:x+'px 0'})),{delay:200,duration:250})}
}
function undo(reset=false){
 if(!reset&&(selected.length||operator||(!guide&&hint))){clear();showChoices();sfx('undo');return}
 if(reset)state.steps=[]
 else state.steps.pop()
 clear();save();sfx('undo');render()
}
function useHint(){
 if(guide){sfx('hint');showChoices();return}
 const a=board()
 let solution=bonusHint()||solve(a.cards.map(c=>c.value)),back=0
 while(!solution&&back<state.steps.length){
  back++
  solution=solve(board(state,state.steps.length-back).cards.map(c=>c.value))
 }
 if(!state.help&&state.streak){
  return confirmPanel(t('需要提示？','Need a hint?'),t('提示会清空当前连击。依然可以暴击，撤销和重算不影响连击。','Hints reset your streak. You can still crit. Undo and reset keep your streak.'),'gethint',t('看一步','Show a move'))
 }
 revealHint(solution,back)
}
function revealHint(path,back){
 if(!path?.length)return
 if(back)state.steps.splice(-back)
 state.help=true;state.streak=0;clear();guide=false
 hint=path[0];save();sfx('hint');render()
 if(back)$('#message').prepend(t('已回退 · ','Rewound · '))
}
function action(id){
 if(state.phase!=='play'||modal.open||busy)return
 if(id==='undo')undo()
 if(id==='reset')undo(true)
 if(id==='hint')useHint()
 if(id==='shuffle'&&state.swaps)confirmPanel(t('换一手？','Swap cards?'),t('本章还能换 '+state.swaps+' 次。手数、得分和连击保留。','You have '+state.swaps+' swaps in this chapter. Keep your hand number, score and streak.'),'reroll',t('换牌','Swap'))
}
// Commit before the animation. A reload resumes the pending choice, never the payout.
function best(){return read(bestKey(state.hand),'0')}
async function playImpact(h,replay=false){
 busy=true;$('main').inert=true
 try{
  const events=h.events.map((e,i)=>({...e,label:h.labels?.[+en]?.[i]||e.label}))
  await VoltImpact.play({...h,events,en,fast:!replay&&prefs.fast,still:calm(),sfx})
 }finally{
  busy=false;$('main').inert=false
  if(replay){if(state.phase!=='play')openPanel(state.phase);return}
  if(state.phase==='next')advance()
  else{render();openPanel(state.phase)}
 }
}
function commitHand(a){
 guide=false
 const s=state
 const {base,mult,crit,score,tier,events}=a
 const h={hand:s.hand,expr:a.cards[0].expr.slice(1,-1),base,mult,crit,score,tier,events,
  labels:[false,true].map(lang=>S.grade(s,a.log,lang).events.map(e=>e.label))}
 s.total=String(BigInt(s.total)+BigInt(score))
 s.history.push(h)
 if(s.hand>48&&s.history.length>52)s.history.splice(48,1)
 if(crit)s.charges++
 if(!s.help)s.streak++
 s.phase=s.hand===48?'end':last(s.hand)?'room':isDraft(s.hand)?'draft':'next'
 if(s.phase==='draft')s.offers=offers(s)
 if(BigInt(s.total)>BigInt(best()))write(bestKey(s.hand),s.total)
 save()
 playImpact(h)
}
function advance(){
 state=nextHand(state)
 if(state.hand===49){
  state.mainTotal=state.total
  state.total='0'
 }
 clear();save();modal.close();panel='';shownScore=null;sfx('deal');render(true)
}
let dots=[],anim=0,lastTime=0
const canvas=$('#fx'),ctx=canvas.getContext('2d')
function burst(x,y,n=60){
 if(calm()||!ctx)return
 const dpr=Math.min(devicePixelRatio||1,2)
 if(canvas.width!==Math.floor(innerWidth*dpr)||canvas.height!==Math.floor(innerHeight*dpr)){
  canvas.width=innerWidth*dpr;canvas.height=innerHeight*dpr
  ctx.setTransform(dpr,0,0,dpr,0,0)
 }
 for(let i=0;i<n;i++){
  const angle=Math.random()*Math.PI*2,speed=(80+Math.random()*310)*(n<20?.62:1.6)
  dots.push({x,y,dx:Math.cos(angle)*speed,dy:Math.sin(angle)*speed-48,c:palette[i%6],angle,life:.4+Math.random()*.5,size:n<20?4:5+Math.random()*7})
 }
 if(!anim){lastTime=performance.now();anim=requestAnimationFrame(paint)}
}
function paint(now){
 const dt=Math.min(.05,(now-lastTime)/1000)
 lastTime=now;ctx.clearRect(0,0,innerWidth,innerHeight)
 dots=dots.filter(p=>p.life>0)
 dots.forEach(p=>{
  p.life-=dt;p.x+=p.dx*dt;p.y+=p.dy*dt;p.dy+=540*dt;p.angle+=dt*8
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.globalAlpha=Math.max(0,Math.min(1,p.life*3))
  ctx.fillStyle=p.c;ctx.fillRect(-p.size/2,-p.size/4,p.size,p.size*.57);ctx.restore()
 })
 anim=dots.length?requestAnimationFrame(paint):0
}
function button(id,label,cl='primary'){return '<button class="'+cl+'" data-do="'+id+'">'+label+'</button>'}
function present(name,title,html,locked=false){
 panel=name;modal.dataset.panel=name
 if(!modal.open)focusBack=document.activeElement
 screen.innerHTML=(locked?'':'<button class="close" aria-label="'+t('关闭','Close')+'" data-do="close">'+svg('close')+'</button>')+
 '<h2 id="dlgTitle">'+title+'</h2>'+html
 modal.setAttribute('aria-labelledby','dlgTitle')
 $('#ggb-language').hidden=name!=='settings'
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function confirmPanel(title,line,act,label){
 present('confirm',title,'<p>'+line+'</p><div class="actions">'+button('close',t('取消','Cancel'),'quiet')+button(act,label)+'</div>')
}
function chipInfo(id,l,attr='',extra=''){
 const tag=attr?'button':'div'
 return '<'+tag+' class="power" '+attr+' '+badgeStyle(id)+'>'+badge(id)+'<span><b>'+S.name(id,en)+' · '+['','I','II','III','IV'][l]+'</b><small>'+S.explain(id,en)+'</small></span><strong>'+S.value(id,l,en)+'</strong>'+extra+'</'+tag+'>'
}
function lines(h){
 return h.events.map((e,i)=>'<div class="event '+e.kind+'"><span>'+esc(h.labels?.[+en]?.[i]||e.label)+'</span><b>'+(e.kind==='base'?'+':'×')+grouped(e.n)+'</b></div>').join('')
}
function ledger(h,i){
 return '<details class="'+(String(h.score).length>13?'large':'')+'" '+(i===0?'open':'')+'><summary>#'+pad(h.hand)+' '+(h.crit?t('暴击','CRIT'):'')+'<b>+'+grouped(h.score)+'</b></summary><p>'+esc(h.expr)+' = 24</p>'+
  (h.events?lines(h)+'<div class="formula">'+grouped(h.base)+' × '+grouped(h.mult)+'</div><button class="quiet" data-replay="'+state.history.indexOf(h)+'">'+t('重播','Replay')+' ▸</button>':'')+'</details>'
}
function openPanel(name){
 const s=state
 const won=s.history.at(-1)
 const ok=button('close',t('知道了','Got it'))
 const summary=h=>'<div class="big">'+(h.crit?t('暴击  ','CRIT  '):'')+'+'+grouped(h.score)+'</div>'
 if(name==='draft'){
  const next=nextHand(s)
  // Tell players which upgrades can stack with both upcoming goals.
  const pool=[...new Set([...next.mods,...s.offers])].filter(id=>id!==15)
  const combo=new Set()
  for(const path of M.paths(next.ranks)){
   const a=S.grade({...next,mods:pool},M.logOf(next.ranks,path),en)
   if(a.crit)for(const id of a.lit)combo.add(id)
  }
  if(next.mods.some(id=>S.kind(id)==='mult'&&combo.has(id)))combo.add(15)
  const preview='<div class="next">'+t('下手 ','Next ')+next.ranks.map(rank).join('　')+'<small>'+M.label(next.target,en)+' · '+M.label(next.second,en)+'</small></div>'
  present(name,t('选择强化牌','Pick a power'),summary(won)+preview+
    s.offers.map(id=>{
     const up=s.mods.includes(id)
     return chipInfo(id,up?S.level(s,id)+1:1,'data-chip="'+id+'"',
      '<i>'+(up?t('升级 · ','UP · '):'')+(combo.has(id)?t('可叠下手暴击','Stacks with next crit'):t('下手需换解法','Other route'))+'</i>')
    }).join('')+'<p class="caption">'+t('同名牌可升级，最多装备四张。','Stack duplicates. Equip up to four powers.')+'</p>'+button('pass',t('跳过','Skip'),'quiet')+button('modes',t('切换模式','Modes'),'quiet'),true)
 }else if(name==='replace'){
  present(name,t('替换哪一张？','Replace which power?'),chipInfo(replacing,1)+
   s.mods.map((id,i)=>chipInfo(id,S.level(s,id),'data-replace="'+i+'"')).join('')+button('back',t('重新选择','Go back'),'quiet'),true)
 }else if(name==='room'||name==='end'){
  const end=name==='end',group=end?s.history:s.history.slice(-4)
  const headline=end?t('十二章通关','All chapters clear'):titleFor(s.hand)+t(' · 过关',' · Clear')
  present(name,headline,'<div class="big">'+grouped(s.total)+'</div><p>'+t('暴击 ','Critical hits ')+group.filter(h=>h.crit).length+' / '+group.length+
    '　'+t('下次暴击','Next crit')+' ×'+grouped(S.critBonus(s))+'</p>'+
    button('next',end?t('保留强化与暴击，进入无尽','Keep powers & crits · Endless'):t('下一章 · ','Next · ')+titleFor(s.hand+1))+
    (end?'<div class="actions">'+button('again',t('重打本局','Same deal'),'quiet')+button('new',t('新一局','New run'),'quiet')+'</div>':'')+
    button('modes',t('切换模式 · SOLO / 测速','Modes · SOLO / Sprint'),'quiet')+
    group.slice().reverse().map(ledger).join(''),true)
 }else if(name==='history'){
  const old=read('clubBest',0),legacy=read('best',0)
  present(name,t('计分明细','Score log'),'<div class="big">'+grouped(s.total)+'</div><p>'+t('最高分 ','Best ')+grouped(best())+
    (s.mainTotal?t('　主线 ',' · Campaign ')+grouped(s.mainTotal):'')+
    (old?t('　旧版 ',' · Classic ')+grouped(old):'')+(legacy?t('　初版 ',' · Original ')+grouped(legacy):'')+'</p>'+
    (won?s.history.slice().reverse().map(ledger).join(''):t('完成一手后，在这里查看每一次触发。','Finish a hand to see its breakdown.'))+ok)
 }else if(name==='settings'){
  const switches=[['sound',t('音效','Sound effects')],['music',t('背景音乐','Music')],['fast',t('快速结算','Fast scoring')],['still',t('减少动画','Reduce motion')]].map(([id,label])=>'<button class="row setting" data-pref="'+id+'" role="switch" aria-checked="'+!!prefs[id]+'">'+label+'<i></i></button>').join('')
  present(name,t('设置','Settings'),switches+'<p class="caption">'+(persist?t('进度自动保存在本机','Saved automatically on this device'):t('浏览器未开启存储','Storage unavailable'))+'</p>'+button('restart',t('重新开局','Start over'),'quiet'))
 }else if(name==='rules'){
  present(name,t('三步凑成 24','Make 24 in three moves'),
   '<p>'+t('点牌 → 运算符 → 另一张牌。四张都要用，减法和除法按点击顺序算，允许负数和分数。','Tap a card, a symbol, then another card. Use all four. Tap order matters for subtraction and division. Fractions and negatives are allowed.')+'</p>'+
   '<div class="formula">A = 1　J = 11　Q = 12　K = 13</div><p>'+t('同一手，换个解法试试。','One hand, two very different scores.')+'</p>'+
   '<div class="event">13 + 7 + 8 − 4 = 24<b>400</b></div><div class="event crit">(13 − 7) × (8 − 4) = 24<b>7,200</b></div>'+
   '<p>'+t('开局第二种解法满足「两两配对」和「乘法收尾」。底分 300 × 2 × 3 × 暴击 4，下一次暴击升到 8 倍。','On the tutorial hand the second route forms two pairs and finishes with multiplication. Base 300 × 2 × 3 × crit 4. The next crit hits for ×8.')+'</p>'+
   '<p>'+t('每章四手，可换牌两次。每两手选一次强化牌，点击底部牌组调整顺序。完成 48 手后可进入无尽模式。','Four hands and two swaps per chapter. Draft every other hand and tap your powers to reorder them. Endless mode unlocks after hand 48.')+'</p>'+
   '<p class="caption">'+t('1–4 选牌，+ − * / 运算，Z 撤销，R 重算，H 提示。','1–4 cards, + − * / operators, Z undo, R reset, H hint.')+'</p>'+button('calc',t('倍率怎么算？','How scoring works'),'quiet')+ok)
 }else if(name==='calc'){
  const f=S.factor(s),a=shownScore||evaluate()
  present(name,t('底分 × 倍率','Base × multiplier'),'<div class="formula">'+grouped(a.base)+' × '+grouped(a.mult)+'</div>'+
   '<p>'+t('凑成 24 得 100。前两步每步出偶数 +100，超过 24 改为 +200。连续不用提示，每手给下一手加 100，最多加 200。','100 for making 24. On each of the first two moves, even results add 100. Results above 24 add 200 instead. Each hint-free hand adds 100 to the next hand, up to 200.')+'</p>'+
   [s.target,s.second].map((g,i)=>'<div class="event mult">'+M.label(g,en)+'<b>×'+f[i]+'</b></div>').join('')+
   '<div class="event crit">'+t('双条件暴击','Double crit')+'<b>×'+grouped(S.critBonus(s))+'</b></div>'+
   '<p>'+t('满足一条就乘一次。两条都满足，额外乘暴击倍率。每次暴击让下次暴击翻倍，漏掉也不清零。','Each goal multiplies independently. Hit both for an extra critical multiplier. Each crit doubles your next crit. A miss keeps your charge.')+'</p>'+
   (s.alternate?(s.steps.length?'<p>'+t('重算后可以切换条件 B。','Reset to change goal B.')+'</p>':button('switch',t('切换 B · ','Switch B · ')+M.label(s.risk?s.standard:s.alternate,en)+' ×'+(s.risk?3:6),'quiet')):'')+
   lines(a)+ok)
 }else if(name==='chips'){
  present(name,t('强化牌顺序','Power order'),'<p>'+t('底分先加，倍率从左到右相乘。残响只重复左边相邻的一张倍率牌。点箭头调整顺序。','Base points add first. Multipliers fire left to right. Echo repeats the active multiplier immediately to its left. Use the arrows to reorder.')+'</p>'+
   (s.mods.length?s.mods.map((id,i)=>'<div class="sort">'+chipInfo(id,S.level(s,id))+'<button data-shift="-1" data-index="'+i+'" '+(!i?'disabled':'')+'>←</button><button data-shift="1" data-index="'+i+'" '+(i===s.mods.length-1?'disabled':'')+'>→</button></div>').join(''):
   '<p>'+t('本章第 1、3 手结束后，三选一。','Pick one of three after hands 1 and 3 of each chapter.')+'</p>')+ok)
 }else if(name==='map'){
  present(name,t('十二章 · 48 手','12 chapters · 48 hands'),M.rooms.map((v,i)=>'<div class="event '+(i===hall(s.hand)?'crit':'')+'">'+pad(i+1)+' '+v[+en]+'<small>'+M.themes[i][+en]+'</small><b>'+s.history.filter(h=>h.hand>4*i&&h.hand<=4*i+4).length+'/4</b></div>').join('')+ok)
 }
}
function closePanel(){
 if(state.phase!=='play')return
 modal.close();panel=''
 if(focusBack?.isConnected)focusBack.focus({preventScroll:true})
}
screen.onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.do==='modes'){openModes();return}
 const id=b.dataset.do,mod=Number(b.dataset.chip),pref=b.dataset.pref
 if(busy)return
 if(state.phase==='draft'&&(state.offers.includes(mod)||id==='pass'||b.hasAttribute('data-replace'))){
  if(id!=='pass'){
   if(b.hasAttribute('data-replace')){
    const i=+b.dataset.replace
    delete state.levels[state.mods[i]]
    state.mods[i]=replacing
   }else if(state.mods.includes(mod))state.levels[mod]=S.level(state,mod)+1
   else if(state.mods.length===4){replacing=mod;openPanel('replace');return}
   else state.mods.push(mod)
   sfx('upgrade')
  }
  advance()
  if(id!=='pass')bump($('#mods'),1.12)
 }else if(id==='back'){openPanel('draft')
 }else if(id==='calc'){openPanel('calc')
 }else if(id==='switch'&&state.alternate&&!state.steps.length){
  guide=false;clear();state.risk=!state.risk
  state.second=state.risk?state.alternate:state.standard
  save();render();closePanel();sfx('op')
 }else if(b.hasAttribute('data-shift')){
  const i=+b.dataset.index,j=i+Number(b.dataset.shift),m=state.mods
  ;[m[i],m[j]]=[m[j],m[i]]
  save();showChoices();openPanel('chips');sfx('tap')
 }else if(b.hasAttribute('data-replay')){
  modal.close();playImpact(state.history[+b.dataset.replay],true)
 }else if(id==='next'&&['room','end'].includes(state.phase)){
  advance()
 }else if(pref&&Object.hasOwn(prefs,pref)){
  prefs[pref]=!prefs[pref];document.body.classList.toggle('still',calm());b.setAttribute('aria-checked',prefs[pref])
  audio.set(prefs.sound,prefs.music);write('prefs',prefs);sfx('tap')
 }else if(id==='close')closePanel()
 else if(id==='reroll'){
  if(!state.swaps)return
  state.swaps--;guide=false;draw(state,true);clear();save();closePanel();sfx('deal');render(true)
 }else if(id==='gethint'){
  state.help=true;state.streak=0;closePanel();useHint()
 }else if(id==='restart'){
  confirmPanel(t('放弃本局？','Abandon this run?'),t('本局进度会清空，最高分保留。','This resets your current run. Your best score stays.'),'new',t('开新局','New run'))
 }else if(id==='new')restart()
 else if(id==='again')restart(state.seed,state.intro)
}
modal.oncancel=e=>{e.preventDefault();closePanel()}
modal.onclick=e=>{
 if(e.target!==modal)return
 const r=modal.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel()
}

$('#foot').onclick=()=>{
 if(guide){guide=false;clear();render();return}
 if(state.steps.length===3){undo(true);return}
 if(isOpening()&&state.steps.length===0){
  clear();guide=true;sfx('hint');showChoices()
 }else openPanel('history')
}
$('#rules').onclick=()=>openPanel('rules')
$('#mods').onclick=()=>openPanel('chips')
$('#progress').onclick=()=>openPanel('map')
$('.tally').onclick=()=>openPanel('history')
$('#quest').onclick=$('#calc').onclick=$('#charge').onclick=()=>openPanel('calc')
$('#settings').onclick=()=>openPanel('settings')
$('#hand').onclick=e=>{const b=e.target.closest('button');if(b)pick(+b.dataset.slot)}
$('#ops').onclick=e=>{const b=e.target.closest('button');if(b)sign(b.dataset.op)}
$('#tools').onclick=e=>{const b=e.target.closest('button');if(b)action(b.dataset.act)}
function activate(){lastAction=performance.now()+1;audio.unlock()}
window.addEventListener('pointerdown',activate,{passive:true})
window.addEventListener('keydown',e=>{
 if($('#campaign').hidden||!state||e.altKey||e.ctrlKey||e.metaKey||e.repeat||modal.open)return
 if(busy){if(e.key===' '||e.key==='Enter')VoltImpact.skip();return}
 const k=e.key.toLowerCase()
 const ops={'+':'+','=':'+','-':'−','*':'×',x:'×','/':'÷'}
 const actions={z:'undo',backspace:'undo',r:'reset',h:'hint'}
 if(/^[1-4]$/.test(k)){activate();pick(+k-1)}
 else if(Object.hasOwn(ops,k)){activate();sign(ops[k])}
 else if(Object.hasOwn(actions,k)){activate();action(actions[k])}
 else if(k==='escape'){guide=false;clear();showChoices()}
 else return
 e.preventDefault()
})
function resume(){
 const valid=s=>s&&['draft','play','end','room','next'].includes(s.phase)
 const current=read('strikeRun',null)
 if(valid(current))return current
 const club=read('clubRun',null),old=valid(club)?club:read('run',null)
 if(!valid(old))return fresh(randomSeed(),true)
 const s={...fresh(old.seed),...old,levels:{},charges:0,total:String(old.total||0),
  mods:old.mods.slice(0,4),history:old.history.map((h,i)=>({...h,hand:h.hand||i+1,score:String(h.score||0)}))}
 if(!valid(club)){
  if(s.phase==='end')s.phase='next'
  s.seen=old.seen?.length?old.seen.slice():[key(s.ranks)]
  s.intro=false
  s.streak=0;s.swaps=2
 }
 S.setGoals(s,rand(s.seed^s.hand))
 if(s.phase==='draft')s.offers=offers(s)
 return s
}
let arena
function openModes(){
 if(busy)return
 modal.close()
 $('#campaign').hidden=true
 arena.home()
}
function campaign(){
 $('#campaign').hidden=false
 updateFit()
 if(state.phase!=='play')openPanel(state.phase)
}
async function launch(){
 if(window.GGBCloud?.active)await window.GGBCloud.ready;
 en=document.documentElement.lang.startsWith('en')
 document.body.classList.toggle('still',calm())
 $('#totalTxt').textContent=t('总分 ›','SCORE ›')
 $('#mods').setAttribute('aria-label',t('调整强化牌','Arrange powers'))
 state=resume()
 if(state.phase==='next')advance()
 else{
  save()
  render(true)
  if(state.phase!=='play')openPanel(state.phase)
 }
 $('#modes').textContent=t('模式','Modes')
 $('#modes').onclick=openModes
 arena=VoltArena({t,svg,rank,cardHtml,board,signs,knobs,esc,read,write,calm,sfx,campaign,
  progress:()=>({hand:state.hand,phase:state.phase,total:grouped(state.total),title:titleFor(state.hand)})})
 if(location.hash!=='#campaign')openModes()
 if(window.GGBCloud?.active)import('/ggb-practice.js?v=2').then(({mount})=>mount('24',()=>{
  if(!$('#campaign').hidden)return {host:$('#campaign header .logo'),position:state?.phase==='play'?state.ranks:null}
  return {host:$('#arena[data-view="home"] header .logo')}
 })).catch(()=>{})
 window.ggbIsPlaying=()=>$('#campaign').hidden?arena.playing():!!lastAction&&performance.now()-lastAction<120000&&state.phase!=='end'&&(!modal.open||panel==='draft')
}
if(window.GGB)GGB.start({'游戏大厅':'Back to GGB','玩法':'How to play','设置':'Settings','超载24点 · Volt 24 | Good Game Boy':'Volt 24 | Good Game Boy','三步凑成 24，叠加倍率、连锁暴击，挑战 48 手和无尽模式。':'Make 24, stack multipliers and chain criticals over 48 hands and endless mode.'},launch)
else{delete document.documentElement.dataset.langPending;launch()}
})()
