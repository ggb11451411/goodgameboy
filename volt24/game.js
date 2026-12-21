(() => {
'use strict'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const {num,fmt,op,solve,deal}=Point24
const audio=VoltAudio
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)')
const fmtInt=n=>n.toLocaleString('en-US')
const svg=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const rank=n=>({1:'A',11:'J',12:'Q',13:'K'}[n]||n)
const signs=['+','−','×','÷']
const symbols=['spade','heart','club','diamond']
const palette=['#5ae6eb','#ff799d','#ffd84c','#bd94ff','#92ec9b','#ffac68']
const knobs=[
 ['#62e8ed','#1e9eae','M4 12h16M12 4v16',30],
 ['#ff87b6','#cf457f','M4 12h16',40],
 ['#ffd94e','#d8842b','M6 6l12 12M18 6 6 18',1],
 ['#be9bff','#764cc4','M4 12h16M12 4v.3M12 19.7v.3',2]
]
const KEY='ggb.volt24.v1.'
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(KEY+k))??d}catch{return d}}
let persist=true
const write=(k,d)=>{try{localStorage.setItem(KEY+k,JSON.stringify(d))}catch{persist=false}}
const prefs=Object.assign({sound:true,music:false,fast:false},read('prefs',{}))
audio.set(prefs.sound,prefs.music)
let en=false
const t=(a,b)=>en?b:a
const modal=$('dialog')
const screen=$('#inside')
const sfx=(name,n=0)=>audio.play(name,n)
let state,best=Number(read('best',0))||0,selected=[],operator='',hint=null,notice='',busy=false,lastAction=0
let quick=false,guide=false
let panel='',focusBack=null,shownScore=null
const lit=()=>state.hand===6?3:2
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
// Bonuses operate on the three completed reductions. Flat points precede
// multiplier increments, then independent multipliers fire in draft order.
const chips=[
 ['蓄电池','Battery','每手底分 +75','+75 base each hand','base',()=>75],
 ['正电荷','Positive','每用一次 +，底分 +90','+90 base for each +','base',r=>90*r.count('+')],
 ['负电荷','Negative','每用一次 −，底分 +100','+100 base for each −','base',r=>100*r.count('−')],
 ['交叉线','Crosswire','每用一次 ×，倍率 +3','+3 mult for each ×','mult',r=>3*r.count('×')],
 ['分流器','Splitter','每用一次 ÷，倍率 +5','+5 mult for each ÷','mult',r=>5*r.count('÷')],
 ['连锁','Chain','连续两步用同一符号，得分 ×2','Two identical ops in a row → score ×2','times',r=>r.repeat?2:0],
 ['变频器','Mixer','用 3 种不同符号，得分 ×3','Three different ops → score ×3','times',r=>r.kinds===3?3:0],
 ['王冠','Crown','每张 J、Q、K 让倍率 +3','+3 mult for each J, Q or K','mult',r=>3*r.courts],
 ['磁极','Poles','前两步分别算两对牌，底分 +180','Merge two separate pairs → +180 base','base',r=>r.pairs?180:0],
 ['高压','Voltage','中途算出大于 24 的数，得分 ×3','Go above 24 mid-hand → score ×3','times',r=>r.high?3:0],
 ['升压梯','Ramp','手数 × 25 加到底分','+25 base per hand number','base',r=>25*r.hand],
 ['火花','Spark','不用提示，倍率 +2','Skip hints → +2 mult','mult',r=>r.clean?2:0],
 ['超频','Overdrive','完成翻倍挑战，再乘 2','Meet the contract → another ×2','times',r=>r.met?2:0],
 ['偶数机','Even odds','每步结果是偶数，底分 +45','+45 base per even result','base',r=>45*r.evens],
 ['双声道','Stereo','恰好用 2 种符号，得分 ×2','Exactly two different ops → score ×2','times',r=>r.kinds===2?2:0]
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
 const met=hit&&ops[2]===s.target
 const r={met,clean:!s.help,hand:s.hand,count:v=>ops.filter(o=>o===v).length,kinds:new Set(ops).size,
  repeat:ops.some((o,i)=>i>0&&ops[i-1]===o),courts:s.ranks.filter(n=>n>10).length,pairs:log[1]?.size===2,
  high:log.slice(0,2).some(x=>x.value.n>24*x.value.d),evens:log.filter(x=>x.value.d===1&&x.value.n%2===0).length}
 let base=100,mult=1,events=[]
 function add(label,kind,n,id){
  if(!n)return
  if(kind==='base')base+=n
  else if(kind==='mult')mult+=n
  else mult*=n
  events.push({label,kind,n,id,base,mult})
 }
 log.forEach(step=>{
  const i=signs.indexOf(step.sign)
  add(step.brief+' = '+fmt(step.value),i<2?'base':'mult',knobs[i][3])
 })
 add(t('连击','Streak'),'mult',s.help?0:s.streak)
 for(const k of ['base','mult','times']){
  for(const id of s.mods)if(chips[id][4]===k&&(k!=='times'||full))add(chipName(id),k,chips[id][5](r),id)
 }
 if(met)add(t('闪电挑战','Contract'),'times',s.hand===6?3:2)
 return {base,mult,score:base*mult,events,met,hit,full,log,cards}
}
// Catalogue the outcomes of integer routes once per deal. This gives every
// contract a solution and avoids drafting chips that cannot pay next hand.
function routes(ranks){
 const results=[],steps=[]
 function visit(xs){
  if(xs.length===1){
   if(xs[0]===24)results.push(steps.slice())
   return
  }
  for(let i=0;i<xs.length;i++)for(let j=0;j<xs.length;j++){
   if(i===j)continue
   const a=xs[i],b=xs[j]
   for(const sign of signs){
    if(i>j&&(sign==='+'||sign==='×'))continue
    const n=sign==='+'?a+b:sign==='−'?a-b:sign==='×'?a*b:a/b
    if(!Number.isInteger(n)||n<=0)continue
    steps.push({i,j,op:sign});visit(replace(xs,i,j,n));steps.pop()
   }
  }
 }
 visit(ranks)
 return results
}
function challenge(ranks,rng){
 const ends=new Set(routes(ranks).map(path=>path[2].op))
 return shuffle([...ends],rng)[0]
}
function draw(s,reroll=false){
 const id=reroll?3-s.swaps:0
 const rng=rand((s.seed ^ Math.imul(s.hand,2654435761) ^ Math.imul(id,2157952093))>>>0)
 const opening=s.intro&&s.hand===1&&!reroll
 s.ranks=opening?[13,7,8,4]:deal(s.hand,rng,s.seen)
 s.target=opening?'×':challenge(s.ranks,rng)
 s.suits=opening?[0,1,2,3]:shuffle([0,1,2,3],rng)
 s.seen.push(key(s.ranks))
 s.steps=[];s.help=false;s.phase='play';s.offers=[]
}
function fresh(seed=randomSeed(),intro=false){
 const s={seed,intro,hand:1,streak:0,swaps:2,total:0,mods:[],history:[],seen:[],startBest:best}
 draw(s)
 return s
}
function offers(s){
 const rng=rand(s.seed^Math.imul(s.hand,38114009))
 const deck=shuffle(chips.map((_,i)=>i).filter(i=>!s.mods.includes(i)),rng)
 const easy=deck.find(id=>[0,10,11,13].includes(id))
 const next={...s,hand:s.hand+1,seen:s.seen.slice()}
 draw(next)
 const viable=new Set()
 for(const steps of routes(next.ranks)){
  const result=evaluate({...next,steps,mods:deck})
  for(const e of result.events)if(e.id!=null)viable.add(e.id)
 }
 const choices=deck.filter(id=>id!==easy&&viable.has(id))
 if(easy!==undefined)choices.splice(2,0,easy)
 return shuffle(choices.slice(0,3),rng)
}
function save(){write('run',state)}
function clear(){
 selected=[];operator='';hint=null;notice=''
}
function restart(seed,intro=false){
 modal.close();clear();state=fresh(seed,intro);save();guide=false
 sfx('deal');render(true)
}
function cardHtml(c,i,total){
 const n=c.value.n,v=fmt(c.value),idx=selected.indexOf(i),diff=i-(total-1)/2
 const classes=['piece',c.size>1?'made':c.suit%2?'red':'',idx>=0?'selected':'',hint&&(hint.i===i||hint.j===i)?'hinted':''].join(' ')
 let html=''
 if(c.size===1){
  const corner='<small>'+rank(n)+'</small>'+svg(symbols[c.suit])
  html='<span class="corner">'+corner+'</span><span class="corner flip">'+corner+'</span><span class="middle">'+
  (n>10?'<svg class="face"><use href="#r'+n+'"/></svg><b class="rank">'+n+'</b>':
   '<b class="'+(n===10?'ten':'')+'">'+n+'</b><svg class="pip"><use href="#'+symbols[c.suit]+'"/></svg>')+'</span>'
 }else{
  const val=c.value.d===1?'<b class="'+(v.length>2?'wide':'')+'">'+v+'</b>':'<b class="frac"><span>'+n+'</span><span>'+c.value.d+'</span></b>'
  html='<span class="level">'+'<i></i>'.repeat(c.size)+'</span>'+val+'<span class="expr">'+(c.brief.length>9?t('合并','Merged'):c.brief)+'</span>'
 }
 const title=c.size>1?c.expr+' = '+v:rank(n)===n?v:rank(n)+' = '+n
 return '<button class="'+classes+'" data-slot="'+i+'" data-value="'+v+'" aria-label="'+title+'" aria-pressed="'+(idx>=0)+'" data-order="'+(idx+1)+'" style="--tilt:'+(diff*2.8)+'deg;--y:'+(Math.abs(diff)*1.4-.9)+'em">'+html+'</button>'
}
function formula(base,mult,show=true){
 return '<div class="formula"><b class="base">'+fmtInt(base)+'</b><i>×</i><b class="factor">'+fmtInt(mult)+'</b>'+(show?'<i>=</i><b class="subtotal">'+fmtInt(base*mult)+'</b>':'')+'</div>'
}
function score(n){
 const digits=String(n)
 $('#score').innerHTML='<i>'+'0'.repeat(Math.max(0,6-digits.length))+'</i>'+digits
 $('#score').style.fontSize=(digits.length>6?6.15:8)+'em'
}
const targetText=()=>t('用 '+state.target+' 收尾','End with '+state.target)
function guideMove(){
 if(!guide)return null
 return [{i:0,j:1,op:'−'},{i:1,j:2,op:'−'},{i:0,j:1,op:'×'}][state.steps.length]
}
function showChoices(){
 const a=evaluate()
 if(guide)hint=guideMove()
 all('.piece').forEach((el,i)=>{
  const order=selected.indexOf(i)
  el.classList.toggle('selected',order>=0)
  el.setAttribute('aria-pressed',String(order>=0))
  el.dataset.order=order+1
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
 $('#calc').innerHTML='<span>'+(preview.hit?t('本手得分','Payout'):t('本手预估','Live score'))+'</span>'+formula(preview.base,preview.mult)
 $('#calc').classList.toggle('ready',preview.hit)
 $('#quest').classList.toggle('lit',preview.met)
 shownScore=preview
 if(preview!==a)bump($('#calc .subtotal'))
 const msg=$('#message')
 let line=''
 if(notice)line='<span class="error">'+notice+'</span>'
 else if(a.hit)line='<strong>24 !</strong>'
 else if(a.full)line=t('结果是 ','You got ')+val(0)+t('，撤销再试',' · Undo to retry')
 else if(hint){
  const move=val(hint.i)+' '+hint.op+' '+val(hint.j)
  line=t('试试','Try')+' <strong>'+move+'</strong> '+(guide?t('跟着亮框点','Follow the glow'):'')
 }else if(selected.length===2)line=val(selected[0])+' <strong>?</strong> '+val(selected[1])+' · '+t('选符号','Pick an op')
 else if(selected.length===1)line='<strong>'+val(selected[0])+' '+(operator||'…')+'</strong> '+(operator?t('再点一张牌','Pick the next card'):t('选一个运算符','Pick an operator'))
 else if(operator)line='<strong>? '+operator+' ?</strong> '+t('依次点两张牌','Pick two cards')
 else if(a.log.length)line=a.log.map(x=>'<span class="step">'+x.brief+' = '+fmt(x.value)+'</span>').join('')+' → <strong>24</strong>'
 else line=t('用完 4 张牌，凑出','Use all 4 cards to make')+' <strong>24</strong>'
 msg.innerHTML=line
 msg.style.fontSize=line.length>118?'3.42em':''
 const foot=$('#foot button')
 if(guide)foot.textContent=t('退出教学','Exit tutorial')
 else if(a.full)foot.textContent=t('点这里，整手重算','Tap here to reset this hand')
 else if(a.log.length||selected.length||operator)foot.textContent=t('A = 1　J = 11　Q = 12　K = 13','A = 1　J = 11　Q = 12　K = 13')
 else foot.innerHTML=svg('play')+(isOpening()?t('第一次玩？跟我算一手','Learn with a guided hand'):t('点牌 → 选符号 → 点牌','Card → operator → card'))
 $('[data-act=undo]').disabled=!state.steps.length&&!selected.length&&!operator&&!hint
 $('[data-act=reset]').disabled=!state.steps.length&&!selected.length&&!operator&&!hint
}
function render(dealing=false){
 const a=evaluate()
 score(state.total)
 $('#best').textContent=fmtInt(best)
 $('#round').innerHTML=t('第 <strong>'+state.hand+'</strong> / 6 手','<strong>'+state.hand+'</strong> / 6')
 $('#dots').innerHTML=Array.from({length:6},(_,i)=>'<i class="'+(i<state.hand?'on':'')+'"></i>').join('')
 $('#combo').textContent=t('连击 ','Streak ')+(state.help?0:state.streak)
 $('#quest').innerHTML='<svg class="bolt" viewBox="-14 -16 28 32"><use href="#flash"/></svg><strong>'+targetText()+'</strong><b>×'+lit()+'</b>'
 $('#quest').classList.toggle('lit',a.met)
 $('#mods').innerHTML=Array.from({length:5},(_,i)=>{let id=state.mods[i];return id==null?'<span></span>':'<span class="active" '+badgeStyle(id)+'>'+badge(id)+'</span>'}).join('')
 
 $('#hand').innerHTML=a.cards.map((c,i)=>cardHtml(c,i,a.cards.length)).join('')
 $('#ops').innerHTML=knobs.map(([color,shade,d,bonus],i)=>
 '<button class="op" data-op="'+signs[i]+'" aria-label="'+signs[i]+'" style="--tone:'+color+';--shade:'+shade+'" '+(a.full?'disabled':'')+'><svg viewBox="0 0 24 24"><path d="'+d+'"/></svg><small>+'+bonus+' '+(i<2?t('底分','base'):t('倍率','mult'))+'</small></button>').join('')
 $('#tools').innerHTML=['undo','reset','hint','shuffle'].map((id,i)=>
 '<button class="tool" data-act="'+id+'" '+(i===3&&!state.swaps?'disabled':'')+'>'+svg(id)+[t('撤销','Undo'),t('重算','Reset'),t('提示','Hint'),t('换牌','Swap')][i]+(i===3?'<sup>'+state.swaps+'</sup>':'')+'</button>').join('')
 showChoices()
 if(dealing&&!lowMotion.matches)all('.piece').forEach((el,i)=>el.animate([{transform:'translate(50%,22%) scale(.72) rotate(18deg)',opacity:0},{}],{fill:'backwards',duration:280,delay:i*55,easing:'cubic-bezier(.23,.85,.24,1.13)'}))
}
function isOpening(){return state.intro&&state.hand===1&&key(state.ranks)==='4,7,8,13'}
function pick(i){
 if(busy||modal.open||state.phase!=='play'||i<0||i>=4-state.steps.length)return
 if(state.steps.length===3){undo(true);return}
 notice=''
 if(guide&&i!==(selected.length?hint.j:hint.i)&&!selected.includes(i)){sfx('miss');bump($('#message'));return}
 if(hint&&!guide&&!(i===hint.i||i===hint.j))hint=null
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
 if(el&&!lowMotion.matches)el.animate([{transform:'scale(.91)'},{transform:'scale('+scale+')',offset:.47},{transform:'scale(1)'}],{duration:240})
}
function merge(){
 const [i,j]=selected,a=board().cards
 if(!op(a[i].value,operator,a[j].value)){sfx('miss');notice=t('不能除以 0，换个符号','Cannot divide by zero');operator='';showChoices();return}
 const old=all('.piece').map(x=>x.getBoundingClientRect())
 const before=evaluate()
 state.steps.push({i,j,op:operator})
 clear()
 const after=evaluate()
 sfx('merge',state.steps.length)
 if(after.hit){commitHand(after);return}
 save()
 render()
 const k=Math.min(i,j),el=all('.piece')[k]
 if(!lowMotion.matches){
  all('.piece').forEach((x,n)=>{
   const last=old[n>=Math.max(i,j)?n+1:n],now=x.getBoundingClientRect()
   if(n!==k)x.animate([{translate:(last.x-now.x)+'px 0'},{}],{duration:186})
   else x.animate([{transform:'translateX('+((old[i].x+old[j].x)/2-now.x)+'px) scale(.6) rotate(-12deg)',opacity:.5},{transform:'scale(1.13)'},{}],{duration:260,easing:'ease-out'})
  })
  const pos=el.getBoundingClientRect()
  burst(pos.left+pos.width/2,pos.top+pos.height/2,12)
 }
 if(before.base!==after.base)bump($('#calc .base'))
 if(before.mult!==after.mult)bump($('#calc .factor'))
 if(after.full){sfx('miss');if(!lowMotion.matches)$('#hand').animate([0,6,-6,3,0].map(x=>({translate:x+'px 0'})),{duration:250})}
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
 let solution=solve(a.cards.map(c=>c.value)),back=0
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
 if(id==='shuffle'&&state.swaps)confirmPanel(t('换一手？','Swap cards?'),t('本局还能换 '+state.swaps+' 次。手数、得分和连击保留。','You have '+state.swaps+' swaps left. Keep your hand number, score and streak.'),'reroll',t('换牌','Swap'))
}
function commitHand(a){
 // Settle once, before any animation. A reload always opens the pending
 // draft or the final tally and never pays the hand twice.
 busy=true;quick=false;guide=false
 const s=state,prev=s.total
 const expr=a.cards[0].expr.slice(1,-1)
 s.total+=a.score
 s.history.push({expr,score:a.score,met:a.met,help:s.help,base:a.base,mult:a.mult})
 if(!s.help)s.streak++
 s.phase=s.hand===6?'end':'draft'
 if(s.phase==='draft')s.offers=offers(s)
 best=Math.max(best,s.total)
 write('best',best);save()
 render()
 score(prev)
 $('main').inert=true
 showPayout(a,expr,prev).finally(()=>{
  busy=false;$('#payout').hidden=true;$('main').inert=false
  score(s.total);openPanel(s.phase)
 })
}
let dots=[],anim=0,lastTime=0
const canvas=$('#fx'),ctx=canvas.getContext('2d')
function burst(x,y,n=60){
 if(lowMotion.matches||!ctx)return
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
async function showPayout(a,expr,prev){
 const fast=prefs.fast||lowMotion.matches
 $('#payout').hidden=false
 $('#speed').textContent=t('快速结算 ››','Skip tally ››')
 $('#resultEq').textContent=expr+' = 24'
 $('#trigger').textContent=t('算对了！','Exactly!')
 $('#reels').innerHTML=formula(100,1,false)
 $('#earned').textContent=''
 sfx('hit');burst(innerWidth/2,innerHeight*.43,65)
 await sleep(fast?110:320)
 for(const [i,e] of a.events.entries()){
  if(quick||fast)break
  $('#trigger').innerHTML=(e.id==null?'':'<span class="badge" '+badgeStyle(e.id)+'>'+badge(e.id)+'</span>')+'<span>'+e.label+'</span> <b class="'+e.kind+'">'+effect(e)+'</b>'
  $('#reels').innerHTML=formula(e.base,e.mult,false)
  bump($('#reels .'+(e.kind==='base'?'base':'factor')),e.kind==='times'?1.34:1.15)
  sfx('tick',i)
  if(e.kind==='times')burst(innerWidth/2,innerHeight*.54,36)
  await sleep(e.kind==='times'?310:200)
 }
 $('#reels').innerHTML=formula(a.base,a.mult,false)
 $('#trigger').textContent=a.met?t('闪电挑战 ×','Contract ×')+lit():t('成功凑出 24','Made 24')
 $('#earned').textContent='+'+fmtInt(a.score)
 sfx('cash')
 burst(innerWidth/2,innerHeight*.62,85)
 bump($('#earned'),1.26)
 const start=performance.now()
 while(!fast&&!quick&&performance.now()-start<420){
  const progress=(performance.now()-start)/420
  $('#earned').textContent='+'+fmtInt(Math.round(a.score*(1-Math.pow(1-progress,3))))
  score(prev+Math.floor(progress*a.score))
  await sleep(17)
 }
 $('#earned').textContent='+'+fmtInt(a.score)
 await sleep(quick?35:fast?440:570)
}
function effect(e){
 if(e.kind==='times')return '×'+e.n
 return '+'+e.n+' '+(e.kind==='base'?t('底分','base'):t('倍率','mult'))
}
function button(id,label,cl='primary'){return '<button class="'+cl+'" data-do="'+id+'">'+label+'</button>'}
function present(name,title,html,locked=false){
 panel=name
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
 return '<p class="goal"><b>'+targetText()+' · ×'+lit()+'</b><br>'+t('用指定符号做最后一步，整手得分翻倍，最后一手是三倍。其他解法照常得分。','Finish with the shown operator to double your score, or triple it on hand 6. Other solutions still pay.')+'</p>'
}
function openPanel(name){
 const s=state
 if(name==='draft'){
  const h=s.history.at(-1)
  const next={...s,hand:s.hand+1,seen:s.seen.slice()};draw(next)
  present(name,t('选一枚芯片','Pick a chip'),
   '<div class="won"><b>+'+fmtInt(h.score)+'</b> '+t('总分 ','Total ')+fmtInt(s.total)+'</div><div class="desc">'+t('本局持续生效，下一手','Lasts this run · Next hand')+' <strong>'+next.ranks.map(rank).join(' · ')+'</strong></div>'+
   '<div class="picks">'+s.offers.map(id=>chipRow(id,true)).join('')+'</div><p class="caption">'+t('第 '+(s.hand+1)+' 手 / 6','Hand '+(s.hand+1)+' of 6')+'</p>',true)
 }else if(name==='end'){
  const award=s.total>s.startBest?t('新纪录！','New best!'):t('六手结算','Six hands down')
  const list=s.history.map((h,i)=>'<div class="entry"><b>'+(i+1)+'</b><span>'+h.expr+' = 24</span><em>'+(h.met?'⚡':'')+'</em><strong>+'+fmtInt(h.score)+'</strong></div>').join('')
  present(name,award,'<div class="final">'+fmtInt(s.total)+'</div><div class="desc">'+t('闪电挑战 ','Contracts ')+s.history.filter(h=>h.met).length+'/6　'+t('最高分 ','Best ')+fmtInt(best)+'</div><div class="entries">'+list+'</div><div class="actions">'+button('again',t('重打同一副','Same cards'),'quiet')+button('new',t('再来一局','New run'))+'</div><a class="exit" href="/#games">'+svg('back')+t('回游戏大厅','Back to GGB')+'</a>',true)
  sfx('finish')
 }else if(name==='settings'){
  const switches=[['sound',t('音效','Sound effects')],['music',t('背景音乐','Music')],['fast',t('快速结算','Fast scoring')]].map(([id,label])=>'<button class="row setting" data-pref="'+id+'" role="switch" aria-checked="'+prefs[id]+'">'+label+'<i></i></button>').join('')
  present(name,t('设置','Settings'),switches+'<p class="caption">'+(persist?t('本机自动保存进度','Progress saved on this device'):t('浏览器未开启存储','Storage unavailable'))+'</p>'+button('restart',t('重新开局','Start over'),'quiet'))
 }else if(name==='rules'){
  present(name,t('怎么玩','How to play'),
   '<p>'+t('先点一张牌，再选加减乘除，最后点第二张牌。两张合成一张，三步用完四张牌，结果要等于 24。','Tap a card, an operator, then another card. Merge all four in three moves to make 24.')+'</p><div class="example">A = 1　J = 11　Q = 12　K = 13</div><p>'+t('例如 K − 7 = 6，8 − 4 = 4，最后 6 × 4 = 24。减法和除法按点牌顺序计算，允许负数和分数。','Try K − 7 = 6, then 8 − 4 = 4. Finish with 6 × 4 = 24. Order matters. Fractions and negatives work.')+'</p><p>'+t('一局 6 手，不限时。每手选一枚芯片，强化后面的牌。点预估分看明细，点芯片查看效果。','Six hands, no timer. Draft a chip between hands. Tap the score preview or your chips for details.')+'</p>'+goalCopy()+
   '<p>'+t('撤销、重算不限次数。每局可换牌两次。提示会清空连击。','Unlimited undo and reset. Two swaps per run. Hints break your streak.')+'</p><p class="keys">'+t('键盘 1–4 选牌，+ − * / 运算，Z 撤销，R 重算，H 提示。','Keys 1–4 pick cards. + − * / for ops. Z undo, R reset, H hint.')+'</p>'+
   button('close',t('知道了','Got it')))
 }else if(name==='chips'){
  present(name,t('闪电与芯片','Contract & chips'),goalCopy()+
   (s.mods.length?'<div class="picks">'+s.mods.map(id=>chipRow(id)).join('')+'</div>':'<p>'+t('完成第一手即可三选一，最多装备五枚。芯片效果可以叠加。','Choose one of three after each hand. Up to five chips stack.')+'</p>')+button('close',t('继续','Continue')))
 }else if(name==='calc'){
  const a=shownScore||evaluate()
  present(name,t('计分明细','Score breakdown'),'<div class="bigFormula">'+formula(a.base,a.mult)+'</div><p>'+t('每手从 100 × 1 开始。加减涨底分，乘除涨倍率。不用提示，每连过一手，下一手倍率再加 1。','Start at 100 × 1. Add and subtract for base, multiply and divide for mult. Each hand without hints adds +1 mult to your streak for the next hand.')+'</p>'+
   a.events.map(e=>'<div class="row line"><span>'+e.label+'</span><b class="'+e.kind+'">'+effect(e)+'</b></div>').join('')+
   '<p>'+t('预估只显示已触发的效果。凑出 24 时，先结算底分和倍率，再叠乘芯片和挑战奖励。','The preview counts active effects. Make 24 to cash in. Base and mult apply first, then chips and the contract multiply the total.')+'</p>'+button('close',t('继续','Continue')))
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
 if(state.phase==='draft'&&state.offers.includes(mod)){
  state.mods.push(mod);state.hand++;draw(state)
  clear();save();modal.close();sfx('upgrade');render(true)
 }else if(pref&&Object.hasOwn(prefs,pref)){
  prefs[pref]=!prefs[pref];b.setAttribute('aria-checked',prefs[pref])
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
 if(!state.steps.length&&isOpening()){
  clear();guide=true;sfx('hint');showChoices()
 }else openPanel('rules')
}
$('#payout').onclick=()=>{quick=true}
$('#rules').onclick=()=>openPanel('rules')
$('#mods').onclick=$('#quest').onclick=()=>openPanel('chips')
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
function launch(){
 en=document.documentElement.lang.startsWith('en')
 $('#totalTxt').textContent=t('总分','SCORE')
 $('#mods').setAttribute('aria-label',t('查看芯片','View chips'))
 $('#calc').setAttribute('aria-label',t('计分明细','Score breakdown'))
 $('#foot').innerHTML='<button></button>'
 state=read('run',null)
 if(!state||!['draft','play','end'].includes(state.phase))state=fresh(randomSeed(),!read('played',false))
 write('played',true)
 save()
 render(true)
 if(state.phase!=='play')openPanel(state.phase)
 window.ggbIsPlaying=()=>!!lastAction&&performance.now()-lastAction<120000&&state.phase!=='end'&&(!modal.open||panel==='draft')
}
if(window.GGB)GGB.start({'游戏大厅':'Back to GGB','玩法':'How to play','设置':'Settings','超载24点 · Volt 24 | Good Game Boy':'Volt 24 | Good Game Boy','A 算 1，J、Q、K 算 11、12、13。四张牌凑出 24，选芯片，叠倍率，六手冲高分。':'Make 24 with four playing cards. Build a stack of chips and chase a high score over six hands.'},launch)
else{delete document.documentElement.dataset.langPending;launch()}
})()
