(() => {
'use strict'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const {num,fmt,op,solve}=Point24
const audio=VoltAudio
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)')
const fmtInt=n=>n.toLocaleString('en-US')
const svg=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const rank=n=>({1:'A',11:'J',12:'Q',13:'K'}[n]||n)
const signs=['+','−','×','÷']
const symbols=['spade','heart','club','diamond']

const M=VoltMissions
const palette=['#ffd489','#75e7cd','#ff947b','#a6cfec','#fff2c8','#efa86c']
const tones=['#0b6055','#164d63','#33486e','#675133','#723045','#0b626e','#33424e','#5a3f66','#294778','#6c4129','#302c5c','#246663']
const knobs=['M4 12h16M12 4v16','M4 12h16','M5.7 5.7l12.6 12.6M5.7 18.3 18.3 5.7','M4 12h16M12 5v.4M12 18.6v.4']
const KEY='ggb.volt24.v1.'
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(KEY+k))??d}catch{return d}}
let persist=true
const write=(k,d)=>{try{localStorage.setItem(KEY+k,JSON.stringify(d))}catch{persist=false}}
const prefs=Object.assign({sound:true,music:false,fast:false,still:false},read('prefs',{}))
audio.set(prefs.sound,prefs.music)
let en=false
const t=(a,b)=>en?b:a
const modal=$('dialog')
const screen=$('#inside')
const sfx=(name,n=0)=>audio.play(name,n)
let state,best=Number(read('clubBest',0))||0,selected=[],operator='',hint=null,notice='',busy=false,lastAction=0
let quick=false,guide=false
let panel='',focusBack=null,shownScore=null

const calm=()=>lowMotion.matches||prefs.still
const hall=n=>Math.floor(((n-1)%48)/4)
const last=n=>n%4===0
const titleFor=n=>M.rooms[hall(n)][+en]
const mission=s=>M.label(s.target,en)
const bounty=n=>last(n)?100:50
const streakPoints=s=>s.help?0:Math.min(5,s.streak)*10
const isDraft=n=>n%2===1
const bestKey=n=>n>48?'endlessBest':'clubBest'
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
]
const badge=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.1" d="'+iconPaths[id]+'"/></svg>'
const badgeStyle=id=>'style="--t:'+palette[id%palette.length]+'"'
// Every entry pays a flat amount. Chips trigger at most once per hand.
const chips=[
 ['蓄电池','Battery','每手 +20','Every hand +20',20,()=>true],
 ['正电荷','Positive','用过加法 +30','Use addition +30',30,r=>r.ops.includes('+')],
 ['负电荷','Negative','用过减法 +30','Use subtraction +30',30,r=>r.ops.includes('−')],
 ['交叉线','Crosswire','用过乘法 +30','Use multiplication +30',30,r=>r.ops.includes('×')],
 ['分流器','Splitter','用过除法 +50','Use division +50',50,r=>r.ops.includes('÷')],
 ['连锁','Chain','连续两步用同一符号 +40','Repeat a symbol in a row +40',40,r=>r.repeat],
 ['变频器','Mixer','用三种符号 +60','Use three different symbols +60',60,r=>r.kinds===3],
 ['王冠','Crown','起手含 J、Q 或 K +30','Start with a J, Q or K +30',30,r=>r.court],
 ['磁极','Poles','前两步各算一对原始牌 +40','Make two separate pairs +40',40,r=>r.pairs],
 ['高压','Voltage','中途算出大于 24 的数 +50','Go above 24 along the way +50',50,r=>r.high],
 ['升压梯','Ramp','三步结果都是正整数 +25','Three positive integer results +25',25,r=>r.whole],
 ['火花','Spark','不用提示 +25','Solve without hints +25',25,r=>r.clean],
 ['超频','Overdrive','完成本手额外挑战 +40','Meet the bonus goal +40',40,r=>r.met],
 ['偶数机','Even odds','第一步得偶数 +35','Make an even number first +35',35,r=>r.even],
 ['双声道','Stereo','恰好用两种符号 +35','Use exactly two symbols +35',35,r=>r.kinds===2]
]
const chipName=id=>chips[id][+en]
const chipDesc=id=>chips[id][2+Number(en)]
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
 const {log,cards}=board(s),ops=log.map(x=>x.sign),full=ops.length===3
 const hit=full&&cards[0].value.n===24*cards[0].value.d
 const met=hit&&M.met(s.target,log)
 const r={met,ops,clean:!s.help,kinds:new Set(ops).size,
  repeat:ops.some((o,i)=>i>0&&ops[i-1]===o),court:s.ranks.some(n=>n>10),pairs:log[1]?.size===2,
  high:log.some(x=>x.value.n>24*x.value.d),whole:log.every(x=>x.value.d===1&&x.value.n>0),
  even:log[0]?.value.d===1&&log[0].value.n%2===0}
 const events=[]
 const add=(label,n,id)=>{if(n)events.push({label,n,id})}
 if(hit){
  add(t('凑成 24','Made 24'),100)
  if(met)add(mission(s),bounty(s.hand))
  add(t('连击','Streak'),streakPoints(s))
  for(const id of s.mods)if(chips[id][5](r))add(chipName(id),chips[id][4],id)
 }
 return {score:events.reduce((v,e)=>v+e.n,0),events,met,hit,full,log,cards}
}
function draw(s,swap=false){
 const id=swap?2-s.swaps:0
 const rng=rand((s.seed ^ Math.imul(s.hand,2654435761) ^ Math.imul(id,2157952093))>>>0)
 const opening=s.intro&&s.hand===1&&!swap
 Object.assign(s,M.deal(s.hand,rng,s.seen,opening))
 s.suits=opening?[0,1,2,3]:shuffle([0,1,2,3],rng)
 s.seen.push(key(s.ranks))
 if(s.seen.length>=1346)s.seen=[]
 s.steps=[];s.help=false;s.phase='play';s.offers=[]
}
function fresh(seed=randomSeed(),intro=false){
 best=Number(read('clubBest',0))||0
 const s={seed,intro,hand:1,streak:0,swaps:2,total:0,mods:[],history:[],seen:[],startBest:best,stars:0}
 draw(s)
 return s
}
function nextHand(s){
 const next={...s,hand:s.hand+1,seen:s.seen.slice()}
 if(last(s.hand))next.swaps=2
 draw(next)
 return next
}
function offers(s){
 const rng=rand(s.seed^Math.imul(s.hand,38114009))
 const deck=shuffle(chips.map((_,i)=>i).filter(i=>!s.mods.includes(i)),rng)
 const next=nextHand(s),viable=new Set()
 for(const steps of M.paths(next.ranks)){
  for(const e of evaluate({...next,steps,mods:deck}).events)if(e.id!=null)viable.add(e.id)
 }
 return deck.filter(id=>viable.has(id)).slice(0,3)
}
function save(){write('clubRun',state)}
function bonusHint(){
 // Prefer a path earning the bonus, with commutative moves in either order.
 const match=(a,b)=>a.op===b.op&&((a.i===b.i&&a.j===b.j)||
    ('+×'.includes(a.op)&&a.i===b.j&&a.j===b.i))
 const path=M.paths(state.ranks).find(steps=>state.steps.every((a,i)=>match(a,steps[i]))&&
   M.met(state.target,board({...state,steps}).log))
 return path?.slice(state.steps.length)
}
function clear(){
 selected=[];operator='';hint=null;notice=''
}
function restart(seed,intro=false){
 modal.close();clear();state=fresh(seed,intro);save();guide=false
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
function cardHtml(c,i,total){
 const n=c.value.n,v=fmt(c.value),idx=selected.indexOf(i),diff=i-(total-1)/2
 const classes=['piece',c.size>1?'made':c.suit%2?'red':'',idx>=0?'selected':''].join(' ')
 let html=''
 if(c.size===1){
  const corner='<small>'+rank(n)+'</small>'+svg(symbols[c.suit])
  html='<span class="corner">'+corner+'</span><span class="corner flip">'+corner+'</span>'+
  (n>10?'<svg class="court"><use href="#r'+n+'"/></svg><b class="rank">'+n+'</b>':pips(n,symbols[c.suit]))
 }else{
  const val=c.value.d===1?'<b class="'+(v.length>3?'long':v.length>2?'wide':'')+'">'+v+'</b>':'<b class="frac"><span>'+n+'</span><span>'+c.value.d+'</span></b>'
  html='<span class="level">'+'<i></i>'.repeat(c.size)+'</span>'+val+'<span class="expr">'+(c.brief.length>8?t('合并','Merged'):c.brief)+'</span>'
 }
 const title=c.size>1?c.expr+' = '+v:rank(n)===n?v:rank(n)+' = '+n
 return '<button class="'+classes+'" data-slot="'+i+'" data-value="'+v+'" aria-label="'+title+'" aria-pressed="'+(idx>=0)+'" data-order="'+(idx+1)+'" style="--tilt:'+(diff*3.1)+'deg;--y:'+(Math.abs(diff)*5-2)+'%">'+html+'</button>'
}
function score(n){$('#score').textContent=fmtInt(n)}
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
 const wasHit=shownScore?.hit
 shownScore=preview
 const plus=x=>'<b>+'+x+'</b>'
 $('#calc').innerHTML=(preview.hit?t('本手合计','Total'):t('凑成 24','Make 24'))+plus(preview.hit?preview.score:100)
 $('#calc').classList.toggle('ready',preview.hit)
 $('#quest').classList.toggle('lit',preview.met)
 $('#quest').innerHTML=preview.hit?
  '<span>'+(preview.met?t('✓ 已含挑战奖 '+bounty(state.hand)+' 分','✓ Includes '+bounty(state.hand)+' bonus'):t('未达成额外挑战','No goal bonus'))+'</span>':
  '<span>'+t('额外 · ','Bonus · ')+esc(mission(state))+'</span>'+plus(bounty(state.hand))
 if(preview.hit&&!wasHit)bump($('#calc b'))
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
 const foot=$('#foot')
 if(guide)foot.textContent=t('退出教学','Exit tutorial')
 else if(a.full)foot.textContent=t('重新计算','Reset hand')
 else if(isOpening()&&!a.log.length)foot.innerHTML=svg('play')+t('跟我算一手','Guided play')
 else foot.textContent='A 1  ·  J 11  ·  Q 12  ·  K 13'
 $('[data-act=undo]').disabled=!state.steps.length&&!selected.length&&!operator&&!hint
 $('[data-act=reset]').disabled=!state.steps.length&&!selected.length&&!operator&&!hint
}
function render(dealing=false){
 const a=evaluate(),n=state.hand,r=hall(n),turn=(n-1)%4
 if(document.body.dataset.hall!==String(r)){
  document.body.dataset.hall=r
  const petals=[8,4,2,12,6,9,5,3,7,10,11,16][r]
  const motifs=['M0-14V-44H9V-54H18V-66H26V-82H0','M0-12L42-44 0-81-42-44Z','M0-11C84-37 66-80 0-84Q41-57 0-11Z','M0-10V-64L12-81H-12L0-64','M0-13Q8-66 40-70Q15-82 0-13','M0-14Q27-38 0-80Q-4-58-14-49Q3-53 0-14Z','M0-17L29-52 0-85-29-52Z','M0-74A31 31 0 1 1 0-12 31 31 0 1 1 0-74','M0-8L19-71-24-31 0-77 24-31-19-71Z','M0-13V-87M-8-44V-66H8V-44Z','M0-14Q25-22 0-81Q-26-22 0-14','M0-8L14-79 0-72-14-79Z']
  const path=Array.from({length:petals},(_,i)=>'<path transform="rotate('+360*i/petals+')" d="'+motifs[r]+'"/>').join('')
  $('.table div').innerHTML='<svg class="inlay" viewBox="-96 -96 192 192"><circle r="90"/><circle r="87"/><circle r="11"/>'+path+'</svg>'
 }
 document.documentElement.style.setProperty('--felt',tones[r])
 document.body.dataset.finale=last(n)?'yes':'no'
 score(state.total)
 $('#best').textContent=fmtInt(best)
 $('#room').textContent=(n>48?'∞':pad(r+1))+' · '+titleFor(n)
 $('#round').innerHTML=pad(n>48?n-48:n)+'<small> / '+(n>48?'∞':48)+'</small>'
 $('#dots').innerHTML=Array.from({length:4},(_,i)=>'<i class="'+(i<turn?'on':i===turn?'now':'')+'"></i>').join('')
 $('#charges').innerHTML=[0,1,2].map(i=>'<circle r="72.5" pathLength="360" stroke="'+(i<a.log.length?'#85ffdb':'#22534a')+'" stroke-dasharray="27 333" transform="rotate('+(47+i*30)+')"/>').join('')
 $('#combo').innerHTML=t('连击','Streak')+' <b>'+state.streak+'</b>'+(state.streak?' <em>+'+streakPoints(state)+'</em>':'')
 $('#mods').innerHTML=state.mods.length?state.mods.map(id=>'<span class="badge" '+badgeStyle(id)+'>'+badge(id)+'</span>').join(''):badge(12)+t('芯片','Chips')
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
  $('#orbit').animate([{transform:'rotate(-45deg)'},{transform:'rotate(0deg)'}],{duration:860,easing:'ease-out'})
 }
}
function isOpening(){return state.intro&&state.hand===1&&key(state.ranks)==='4,7,8,13'}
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
  bump($('.dial'),1.055)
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
  return confirmPanel(t('需要提示？','Need a hint?'),t('提示会清空当前连击。仍能拿挑战加成，撤销和重算不影响连击。','Hints reset your streak. The contract still pays. Undo and reset keep your streak.'),'gethint',t('看一步','Show a move'))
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
 if(id==='shuffle'&&state.swaps)confirmPanel(t('换一手？','Swap cards?'),t('本厅还能换 '+state.swaps+' 次。手数、得分和连击保留。','You have '+state.swaps+' swaps in this hall. Keep your hand number, score and streak.'),'reroll',t('换牌','Swap'))
}
// Commit before the animation. A reload resumes the pending choice, never the payout.
function commitHand(a){
 busy=true;quick=false;guide=false
 const s=state,prev=s.total
 const expr=a.cards[0].expr.slice(1,-1)
 s.total+=a.score
 s.history.push({hand:s.hand,expr,score:a.score,met:a.met,help:s.help})
 if(s.hand>48&&s.history.length>52)s.history.splice(48,1)
 if(a.met)s.stars++
 if(!s.help)s.streak++
 s.phase=s.hand===48?'end':last(s.hand)?'room':isDraft(s.hand)?'draft':'next'
 if(s.phase==='draft')s.offers=offers(s)
 best=Math.max(best,s.total)
 write(bestKey(s.hand),best);save()
 $('main').inert=true
 showPayout(a,expr,prev).finally(()=>{
  busy=false;$('#payout').hidden=true;$('main').inert=false
  $('#earned').getAnimations().forEach(anim=>anim.cancel())
  if(s.phase==='next')advance()
  else{render();openPanel(s.phase)}
 })
}
function advance(){
 const change=last(state.hand)
 state=nextHand(state)
 if(state.hand===49){
  state.mainTotal=state.total
  state.total=0
  state.streak=0
  best=Number(read('endlessBest',0))||0
 }
 clear();save();modal.close();panel='';sfx('deal');render(true)
 if(change&&!calm()){
  $('.sky').animate([{opacity:.2},{opacity:1}],{duration:900})
  bump($('#progress'))
 }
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
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
function line(e){
 return '<div class="row line"><span>'+esc(e.label)+'</span><b>+'+e.n+'</b></div>'
}
async function showPayout(a,expr,prev){
 const fast=prefs.fast||calm()
 $('#earned').getAnimations().forEach(anim=>anim.cancel())
 const payout=$('#payout'),earned=$('#earned')
 $('#speed').textContent=t('跳过动画  ››','Skip  ››')
 $('#resultEq').textContent=expr+' = 24'
 $('#hit').textContent=a.met?t('挑战达成','Bonus earned'):t('正好 24','Exactly 24')
 $('#earnings').innerHTML=a.events.map(line).join('')
 earned.textContent='+0'
 payout.hidden=false
 payout.classList.toggle('bonus',a.met)
 sfx('hit')
 const rows=all('#earnings .row')
 rows.forEach(r=>r.style.visibility='hidden')
 if(!fast){
  burst(innerWidth*.2,innerHeight*.4,28)
  burst(innerWidth*.8,innerHeight*.4,28)
  await sleep(150)
 }
 let subtotal=0
 for(const [i,e] of a.events.entries()){
  const row=rows[i]
  row.style.visibility='visible'
  subtotal+=e.n
  earned.textContent='+'+fmtInt(subtotal)
  score(prev+subtotal)
  if(fast||quick)continue
  row.animate([{opacity:0,transform:'translateY(14px)'},{}],{duration:195})
  bump(earned,1.09);sfx('tick',i)
  await sleep(158)
 }
 if(!quick&&!fast){
  if(a.met){
   burst(innerWidth*.14,innerHeight*.72,40)
   burst(innerWidth*.86,innerHeight*.72,40)
  }
  sfx('cash')
  const r=earned.getBoundingClientRect(),dest=$('#score').getBoundingClientRect()
  const flight=earned.animate([{}, {offset:.68,transform:'scale(1.045)'},{transform:'translate('+
   (dest.x+dest.width/2-r.x-r.width/2)+'px,'+(dest.y+dest.height/2-r.y-r.height/2)+'px) scale(.3)',opacity:0}],
   {duration:735,easing:'ease-in',fill:'forwards'})
  flight.onfinish=()=>flight.cancel()
 }
 for(let ms=0;!quick&&ms<(fast?360:745);ms+=40)await sleep(40)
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
function chipRow(id,button=false){
 const tag=button?'button':'div'
 return '<'+tag+' class="pick" data-chip="'+id+'"><span class="badge" '+badgeStyle(id)+'>'+badge(id)+'</span><span><b>'+chipName(id)+'</b><small>'+chipDesc(id)+'</small></span>'+(button?'<strong>›</strong>':'')+'</'+tag+'>'
}
function goalCopy(){
 return '<div class="goals">'+line({label:t('凑成 24','Make 24'),n:100})+
 line({label:mission(state),n:bounty(state.hand)})+
 (streakPoints(state)?line({label:t('连击','Streak'),n:streakPoints(state)}):'')+'</div><p>'+
 t('算出 24 即可过关。完成额外挑战再加分，所有分数直接相加。','Any solution to 24 wins. Meet the optional goal for extra points. All bonuses add up.')+'</p>'
}
function historyRows(list){
 return '<div class="entries">'+list.map(h=>'<div class="entry"><b>'+pad(h.hand)+'</b><span>'+esc(h.expr)+' = 24</span><em>'+(h.met?'✦':'')+'</em><strong>+'+fmtInt(h.score)+'</strong></div>').join('')+'</div>'
}
const againActions=()=>'<div class="actions">'+button('again',t('重打同一局','Same deal'),'quiet')+button('new',t('开新局','New run'),'quiet')+'</div>'
function openPanel(name){
 const s=state
 const won=s.history.at(-1),room=hall(s.hand)
 const ok=button('close',t('知道了','Got it'))
 if(name==='draft'){
  const next=nextHand(s)
  present(name,t('选一枚芯片','Pick a chip'),
   '<div class="won">+'+fmtInt(won.score)+'　·　'+t('下一手 ','Next ')+next.ranks.map(rank).join('　')+'</div>'+
   '<p class="caption">'+(s.mods.length===3?t('已装备 3 枚。新芯片将替换「'+chipName(s.mods[0])+'」。','Full. Picking a chip replaces '+chipName(s.mods[0])+'.'):
   t('满足条件就加分，每枚每手限一次，最多装备 3 枚。','Each chip can pay once per hand. Equip up to three.'))+'</p>'+
   '<div class="picks">'+s.offers.map(id=>chipRow(id,true)).join('')+'</div>'+
   button('pass',t('跳过，保留现有芯片','Skip and keep current chips'),'quiet'),true)
 }else if(name==='room'||name==='end'){
  const end=name==='end',list=end?s.history:s.history.slice(-4),stars=list.filter(h=>h.met).length
  const title=end?t('十二厅通关','All halls cleared'):titleFor(s.hand)+t(' · 过关',' · Clear')
  present(name,title,'<div class="final">'+fmtInt(end?s.total:list.reduce((v,h)=>v+h.score,0))+'</div>'+
   '<div class="desc">'+(end&&s.total>s.startBest?t('新纪录 · ','New best · '):'')+t('额外挑战 ','Bonuses ')+stars+' / '+list.length+'</div>'+
   (end?'<p>'+t('无尽模式已解锁。保留芯片，积分单独记录。','Endless mode unlocked. Keep your chips and start a separate score.')+'</p>':historyRows(list))+
   button('next',end?t('进入无尽模式','Play endless'):t('下一厅 · ','Next · ')+titleFor(s.hand+1)+'  ›')+
   (end?againActions()+'<details><summary>'+t('查看 48 手记录','All 48 hands')+'</summary>'+historyRows(list)+'</details>':'')+
   '<a class="exit" href="/#games">'+svg('back')+t('回游戏大厅','Back to GGB')+'</a>',true)
  sfx('finish')
 }else if(name==='map'){
  const past=s.history.filter(h=>h.hand<=48)
  const map=M.rooms.map((r,i)=>{
   const wins=past.filter(h=>h.hand>4*i&&h.hand<=4*i+4)
   return '<div class="stop '+(room===i&&s.hand<=48?'here':'')+'"><small>'+pad(i+1)+'</small><strong>'+r[+en]+'</strong>'+
     '<span>'+M.themes[i][+en]+'</span><b>'+wins.map(h=>h.met?'✦':'•').join('')+'</b></div>'
  }).join('')
  present(name,t('十二座牌厅','The twelve halls'),'<p>'+t('每厅 4 手，第四手的额外挑战值 100 分。集满 48 手开启无尽模式。','Four hands per hall. The fourth goal earns 100 extra points. Finish 48 hands to play endless mode.')+'</p><div class="map">'+map+'</div>'+
   (s.hand>48?'<p>'+t('无尽模式 · 第 ','Endless · Hand ')+(s.hand-48)+'</p>':'')+ok)
 }else if(name==='history'){
  const old=Number(read('best',0))||0
  present(name,t('得分记录','Scores'),'<div class="final">'+fmtInt(s.total)+'</div><div class="desc">'+
   t('主线最高 ','Best run ')+fmtInt(Number(read('clubBest',0))||0)+'　'+t('无尽最高 ','Best endless ')+fmtInt(Number(read('endlessBest',0))||0)+'</div>'+
   (old?'<p class="caption">'+t('旧版六手纪录 ','Legacy six-hand record ')+fmtInt(old)+'</p>':'')+
   (s.history.length?'<p>'+t('最近的牌局 · ✦ 额外挑战','Recent hands · ✦ Bonus')+'</p>'+historyRows(s.history.slice(s.hand>48?48:-8).reverse()):'<p>'+t('完成第一手后，这里会保留你的算式。','Finish a hand to see your solutions here.')+'</p>')+ok)
 }else if(name==='settings'){
  const switches=[['sound',t('音效','Sound effects')],['music',t('背景音乐','Music')],['fast',t('快速结算','Fast scoring')],['still',t('减少动画','Reduce motion')]].map(([id,label])=>'<button class="row setting" data-pref="'+id+'" role="switch" aria-checked="'+!!prefs[id]+'">'+label+'<i></i></button>').join('')
  present(name,t('设置','Settings'),switches+'<p class="caption">'+(persist?t('进度自动保存在本机','Saved automatically on this device'):t('浏览器未开启存储','Storage unavailable'))+'</p>'+button('restart',t('重新开局','Start over'),'quiet'))
 }else if(name==='rules'){
  present(name,t('三步凑成 24','Make 24 in three moves'),
   '<p>'+t('点一张牌，选运算符，再点另一张。两张合成一张，用完四张牌凑出 24。减法和除法按点牌顺序计算，可以得到负数或分数。','Tap a card, an operator and a second card. Use all four cards to make 24. Order matters for subtraction and division. Fractions and negatives work.')+'</p>'+
   '<div class="example">A = 1　J = 11　Q = 12　K = 13</div><p>'+t('例如 K − 7 = 6，8 − 4 = 4，最后 6 × 4 = 24。','Try K − 7 = 6, then 8 − 4 = 4 and 6 × 4 = 24.')+'</p>'+goalCopy()+
   '<p>'+t('每厅 4 手，共 48 手。第 1、3 手后可以选芯片，每厅可换牌两次。撤销、重算不限次数。每连续一手不用提示，下一手多加 10 分，上限 50 分。提示会清空连击。','12 halls of four hands. Draft after hands 1 and 3. Two swaps per hall, unlimited resets and undos. Every hint-free hand adds 10 to the next streak bonus, up to 50. Hints reset the streak.')+'</p><p class="keys">'+t('1–4 选牌，+ − * / 运算，Z 撤销，R 重算，H 提示。','1–4 for cards, + − * / for operators, Z to undo, R to reset, H for hints.')+'</p>'+ok)
 }else if(name==='chips'){
  present(name,t('已装备芯片','Your chips'),(s.mods.length?'<div class="picks">'+s.mods.map(id=>chipRow(id)).join('')+'</div>':'')+'<p>'+t('每厅第 1、3 手后可以三选一。最多装备 3 枚，每枚每手最多加一次分。槽位满时，选新芯片会替换最早装备的一枚。','Choose one of three after hands 1 and 3 of each hall. Each chip pays once per hand. A fourth pick replaces the oldest chip.')+'</p>'+ok)
 }else if(name==='calc'){
  const a=shownScore||evaluate()
  present(name,t('本手计分','This hand'),a.hit?'<div class="final">+'+fmtInt(a.score)+'</div>'+a.events.map(line).join('')+ok:
   goalCopy()+'<p>'+t('每连续一手不用提示，下一手多加 10 分，最多加 50 分。','Each hint-free hand adds 10 points to the next streak bonus, up to 50.')+'</p>'+
   (s.mods.length?'<div class="picks">'+s.mods.map(id=>chipRow(id)).join('')+'</div>':'')+ok)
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
 const id=b.dataset.do,mod=Number(b.dataset.chip),pref=b.dataset.pref
 if(state.phase==='draft'&&(state.offers.includes(mod)||id==='pass')){
  if(id!=='pass'){
   if(state.mods.length===3)state.mods.shift()
   state.mods.push(mod)
   sfx('upgrade')
  }
  advance()
  if(id!=='pass')bump($('#mods'),1.25)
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
 }else openPanel('rules')
}
$('#payout').onclick=()=>{quick=true}
$('#rules').onclick=()=>openPanel('rules')
$('#mods').onclick=()=>openPanel('chips')
$('#progress').onclick=()=>openPanel('map')
$('.tally').onclick=()=>openPanel('history')
$('#quest').onclick=()=>openPanel('calc')
$('#calc').onclick=()=>openPanel('calc')
$('#settings').onclick=()=>openPanel('settings')
$('#hand').onclick=e=>{const b=e.target.closest('button');if(b)pick(+b.dataset.slot)}
$('#ops').onclick=e=>{const b=e.target.closest('button');if(b)sign(b.dataset.op)}
$('#tools').onclick=e=>{const b=e.target.closest('button');if(b)action(b.dataset.act)}
function activate(){lastAction=performance.now()+1;audio.unlock()}
window.addEventListener('pointerdown',activate,{passive:true})
window.addEventListener('keydown',e=>{
 if(!state||e.altKey||e.ctrlKey||e.metaKey||e.repeat||modal.open)return
 if(busy){if(e.key===' '||e.key==='Enter')quick=true;return}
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
// Retain the untouched six-hand archive and its separate best. Re-score any
// completed hands from a live legacy run under the new flat point system.
function resume(){
 const current=read('clubRun',null)
 if(current&&['draft','play','end','room','next'].includes(current.phase))return current
 const old=read('run',null)
 if(old&&['play','draft'].includes(old.phase)){
  const s={...old,mods:old.mods.slice(-3),stars:0,startBest:0,total:0}
  s.history=old.history.map(({expr,met,help},i)=>{
   const score=100+(met?bounty(i+1):0)
   s.total+=score
   if(met)s.stars++
   return {hand:i+1,expr,met,help,score}
  })
  if(s.phase==='draft')s.offers=offers(s)
  return s
 }
 return fresh(randomSeed(),true)
}
function launch(){
 en=document.documentElement.lang.startsWith('en')
 document.body.classList.toggle('still',calm())
 $('#totalTxt').textContent=t('总分','Score')
 $('#mods').setAttribute('aria-label',t('查看芯片','View chips'))
 state=resume()
 best=Math.max(state.total,Number(read(bestKey(state.hand),0))||0)
 if(state.phase==='next')advance()
 else{
  save()
  render(true)
  if(state.phase!=='play')openPanel(state.phase)
 }
 window.ggbIsPlaying=()=>!!lastAction&&performance.now()-lastAction<120000&&state.phase!=='end'&&(!modal.open||panel==='draft')
}
if(window.GGB)GGB.start({'游戏大厅':'Back to GGB','玩法':'How to play','设置':'Settings','超载24点 · Volt 24 | Good Game Boy':'Volt 24 | Good Game Boy','四张牌凑出 24 得 100 分，挑战 12 座牌厅、48 手牌，通关后解锁无尽模式。':'Score 100 for making 24. Clear 48 hands across 12 halls, then play endless mode.'},launch)
else{delete document.documentElement.dataset.langPending;launch()}
})()
