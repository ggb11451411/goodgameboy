'use strict'
// Volt 24 · one shuffled pack. Campaign state never enters a match.
window.VoltArena=({t,svg,rank,cardHtml,board,signs,knobs,esc,read,write,calm,sfx,campaign,progress})=>{
 const root=document.getElementById('arena'), find=q=>root.querySelector(q)
 const logo=document.querySelector('#campaign .logo').outerHTML
 const api='https://ggb-volt24.glitteringlatch32.chatgpt.site/api/table'
 const D=VoltDeck, {fmt,op,solve,num}=Point24
 const digits=x=>String(x).padStart(2,'0')
 const clock=ms=>{ms=Math.floor(Math.max(0,ms)/10);return digits(Math.floor(ms/6000))+':'+digits(Math.floor(ms/100)%60)+'.'+digits(ms%100)}
 const token=read('seat',null)||Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')
 write('seat',token)
 const art={
  speed:'<circle cx="24" cy="27" r="16"/><path d="M21 4h7m-4 1v5m13 3 3-3M13 26h2m9 10v2m9-12h2M24 27l7-9"/><circle cx="24" cy="27" r="2"/>',
  cup:'<path d="M13 6h22v11c0 9-5 14-11 14s-11-5-11-14zM13 11H5c0 9 3 13 9 13m21-13h8c0 9-3 13-9 13M24 31v8m-9 2h18"/>',
  solo:'<path d="M14 8 4 11l8 29 9-3M34 8l10 3-8 29-9-3M16 5h16v29H16z"/><path fill="currentColor" d="M24 13l4 6-4 6-4-6z"/>',
  bolt:'<path fill="currentColor" d="M25 4 9 28h12l-4 15 22-26H26l6-13z"/>',
  copy:'<rect x="16" y="16" width="24" height="26" rx="2"/><path d="M9 33H6V6h23v3"/>'
 }
 const icon=id=>'<svg class="vIcon" aria-hidden="true" viewBox="0 0 48 48">'+art[id]+'</svg>'
 const btn=(id,text,cls='primary')=>'<button data-a="'+id+'" class="'+cls+'">'+text+'</button>'
 const pair=(a,b)=>'<div class="actions">'+a+b+'</div>'
 const pad=()=>'<div class="alert" role="status"></div>'
 const info=(a,b)=>'<p>'+t(a,b)+'</p>'
 const status=msg=>{const node=find('.alert');if(node)node.textContent=msg}
 const face=id=>'<span class="rSuit '+(D.suit(id)%2?'rRed':'')+'">'+rank(D.rank(id))+svg(['spade','heart','club','diamond'][D.suit(id)])+'</span>'
 const boardFor=(ids,steps=[])=>board({ranks:ids.map(D.rank),suits:ids.map(D.suit),steps})
 const proof=h=>h.path==='none'?t('无解','No solution'):boardFor(h.ids,h.path).cards[0].expr.slice(1,-1)+' = 24'
 const rules=()=>info('A 算 1，J、Q、K 算 11、12、13。每张用一次，允许负数和分数。确实凑不出 24 就报无解。','A = 1, J = 11, Q = 12, K = 13. Use every card once. Negatives and fractions count. Claim “No solution” if 24 is impossible.')
 const errors={
  host:t('只有房主可以开局','Only the host can start'),more:t('还需要一位玩家','Waiting for another player'),
  seat:t('座位已失效，重新加入房间','Seat expired. Join again.'),started:t('这桌已经开局','Match already in progress'),
  full:t('房间已满 6 人','Room full (6/6)'),missing:t('房间不存在或已过期','Room not found or expired'),
  duplicate:t('同桌已有人用这个昵称，换一个吧','Name taken at this table'),
  unranked:t('用时过短，成绩未入榜','Run too short to rank'),retry:t('网络中断，请重试','Connection lost. Try again.')
 }
 let page='',epoch=0,poll,tick,initial=true,active=null,steps=[],picked=[],sign='',pending=false,local=null
 let queued=null,offset=0,freeze=false,submitted=false,drawn='',flash='',best=false,oldBest=0
 async function request(action,extra={}){
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),9000)
  const start=Date.now()
  try{
   const res=await fetch(api,{method:'POST',credentials:'omit',cache:'no-store',headers:{'Content-Type':'text/plain'},
    signal:controller.signal,body:JSON.stringify({action,key:token,...extra})})
   const data=await res.json()
   if(!res.ok||data.error)throw Error(data.error||'retry')
   data.offset=data.now-(start+Date.now())/2
   return data
  }finally{clearTimeout(timeout)}
 }
 function stop(){
  epoch++;queued=null;clearTimeout(poll);clearInterval(tick);pending=false;freeze=false;drawn=''
 }
 function top(back='home'){
  return '<header>'+(back==='ggb'?'<a href="/#games" class="home">'+svg('back')+' GGB</a>':
   btn(back,svg('back')+(back==='quit'?t('退出','Exit'):t('模式','Modes')),'vBack'))+logo+
   btn('board',icon('cup')+t('榜单','Ranks'),'vRanks')+'</header>'
 }
 function display(id,html,back='home'){
  stop();page=id;root.hidden=false;root.dataset.view=id
  root.innerHTML=top(back)+html
  root.scrollTop=0
 }
 const content=(id,tag,title,html,back)=>display(id,'<section class="vScroll"><div class="vPanel"><div class="vTag">'+tag+'</div><h2>'+title+'</h2>'+html+'</div></section>',back)
 function tile(act,badge,label,sub,stat){
  return '<button class="vTile '+act+'" data-a="'+act+'">'+icon(badge)+'<span><b>'+label+'</b><small>'+sub+'</small></span><em>'+stat+'</em></button>'
 }
 function clearHash(){if(location.hash)history.replaceState(history.state,'',location.pathname+location.search)}
 function home(){
  const incoming=initial&&window.GGBRoom?.take('volt24')
  const route=initial?location.hash.slice(1):''
  initial=false;clearHash();active=null;local=null
  if(incoming){setup('solo',incoming);enter('join');return}
  if(route==='solo'||route==='sprint')return setup(route)
  if(route==='board')return ranks()
  if(/^room=\d{5}$/.test(route))return setup('solo',route.slice(5))
  const p=progress(),resume=read('active',null)
  const cont=p.phase==='end'?t('十二章通关 · 进入无尽','Campaign clear · Endless'):p.hand>48?t('无尽','Endless')+' '+(p.hand-48):p.title+'  '+digits(p.hand)+' / 48'
  display('home','<section class="vMenu"><div class="hero vArt"><div><span>VOLT 24</span><strong>'+t('超载 24 点','MAKE 24')+'</strong></div></div>'+
    '<div class="vList"><div class="vLabel"><b>'+t('选择模式','Select mode')+'</b><i></i><span>♠ <u>♥</u> ♣ <u>♦</u></span></div>'+
    (resume&&Date.now()<resume.until?btn('resume',t('回到未结束的比赛','Resume match')+' · '+(resume.speed?'52':resume.code),'vResume'):'')+
    tile('campaign','bolt',t('暴击闯关','Critical run'),cont,p.hand>48?'∞':'48')+
    tile('solo','solo',t('SOLO 抢答','SOLO clash'),t('同一手牌，先答对拿走 4 张','First correct answer takes four.'),'2–6')+
    tile('sprint','speed',t('52 张测速','Deck sprint'),t('单人计时 · 13 手冲榜','Solo · 13 hands against the clock'),'52')+
    btn('board',icon('cup')+t('测速排行榜','Sprint leaderboard')+'<small>'+(read('best52',0)?'PB　'+clock(read('best52',0)):'TOP 50')+'</small>','vBoard')+pad()+'</div></section>','ggb')
 }
 function setup(mode,code=''){
  const speed=mode==='sprint'
  const name=read('alias','')
  content(mode,speed?'TIME TRIAL　/　52':'SOLO　/　2–6 '+t('人','PLAYERS'),speed?t('52 张测速','Deck sprint'):t('同桌抢答','SOLO clash'),
   '<div class="vStrip"><b>52</b>'+t('张牌','cards')+'<b>13</b>'+t('手','hands')+'<b>×4</b>'+t('张 / 手','per hand')+'</div>'+
   (speed?info('整副牌随机洗一次。点开始就计时，算出 24 自动翻下一手。误报无解加 5 秒，答完再决定是否公开成绩。','One fresh shuffle. The clock starts on play. Each 24 advances automatically. A false call adds 5 s. Choose whether to publish at the end.'):
   info('每手限时 60 秒，最先答对或正确报无解拿走 4 张。误报锁定 5 秒，超时弃牌。13 手后比张数，相同则并列。','60 s per hand. First correct solution or valid no-solution call takes four. A false call locks you out for 5 s. Timeouts discard the hand. Most cards wins. Ties stand.'))+
   '<label class="vField">'+t('昵称','Nickname')+'<input id="alias" maxlength="12" autocomplete="off" placeholder="'+t('留空随机生成','Random if blank')+'" value="'+esc(name)+'"></label>'+
   (speed?btn('speed',t('开始测速','Start sprint'))+pair(btn('practice',t('离线练习','Practice'),'quiet'),btn('board',t('排行榜','Leaderboard'),'quiet')):
   '<div class="vJoin"><input id="code" inputmode="numeric" pattern="[0-9]*" maxlength="5" placeholder="'+t('五位房间码','5-digit code')+'" aria-label="'+t('房间码','Room code')+'" value="'+code+'">'+btn('join',t('加入','Join'))+'</div>'+btn('host',t('创建房间','Create room'),'quiet'))+pad()+
   '<details><summary>'+t('扑克牌规则','Card rules')+'</summary>'+rules()+'</details>')
  if(find('#code'))find('#code').oninput=e=>{e.target.value=e.target.value.replace(/\D/g,'').slice(0,5)}
 }
 async function ranks(action='board'){
  const session=active
  const back=page==='result'?'result':'home'
  content('ranks','52　/　TOP 50',t('测速排行榜','Sprint leaderboard'),'<div class="rList"></div>'+pad(),back)
  const version=epoch
  status(t('正在读取成绩…','Loading times…'))
  try{
   const r=await request(action,action==='publish'?{code:session.code}:{})
   if(epoch!==version)return
   if(action==='publish')submitted=true
   let place=0
   find('.rList').innerHTML=(r.own?'<div class="vStrip">'+t('我的最佳','My best')+'<b>#'+r.own.place+'</b><b>'+clock(r.own.ms)+'</b></div>':'')+
    info('随机牌序 · 按总用时排名，含罚时。每个浏览器只保留最快一局。','Fresh shuffle · Total time including penalties. One personal best per browser.')+
    (r.top.length?r.top.map((x,i)=>{
      if(!i||x.ms!==r.top[i-1].ms)place=i+1
      return '<div class="vRow '+(x.mine?'me':'')+'"><i>'+digits(place)+'</i><span>'+esc(x.name)+'</span><small>'+t('无解 ','Pass ')+x.passes+'</small><b>'+clock(x.ms)+'</b></div>'
    }).join(''):info('还没人冲线，首个纪录等你来。','Be the first to set a time.'))+
    btn(back==='result'?'result':'sprint',back==='result'?t('返回战绩','Results'):t('挑战纪录','Race the clock'))
   status('')
  }catch(e){if(version===epoch){find('.rList').innerHTML=btn(back,t('返回','Back'),'quiet');status(errors[e.message]||errors.retry)}}
 }
 function initMatch(){
  flash='';submitted=false;best=false;oldBest=read('best52',0);drawn=''
  active=null;local=null;steps=[];picked=[];sign=''
 }
 async function enter(action){
  if(pending)return
  const last=read('active',null)
  let code=action==='resume'?last?.code:find('#code')?.value||''
  if(action==='join'&&!/^\d{5}$/.test(code)){status(t('请输入五位房间码','Enter a 5-digit room code'));return}
  if(action==='join'&&last?.code===code&&!last.speed&&last.until>Date.now())action='resume'
  const name=find('#alias')?.value.trim()||''
  if(action!=='resume')write('alias',name)
  initMatch()
  if(action==='practice'){
   local=D.shuffle()
   const now=Date.now()
   receive({speed:true,me:0,people:[{name:name||'GGB',cards:0,penalty:0,block:0}],round:0,start:now,open:now,now,offset:0,ids:local.slice(0,4),log:[],rev:0})
   return
  }
  const version=epoch
  pending=true;status(t('连接中…','Connecting…'))
  try{
   const data=await request(action==='resume'?'sync':action,{code,name})
   if(version!==epoch)return
   write('active',{code:data.code,speed:data.speed,until:Date.now()+7200000})
   receive(data)
  }catch(e){
   if(version!==epoch)return
   if(action==='resume'&&['missing','seat'].includes(e.message)){write('active',null);home()}
   status(errors[e.message]||errors.retry)
  }finally{if(version===epoch)pending=false}
 }
 function schedule(delay){
  clearTimeout(poll)
  if(local||!active||active.end)return
  if(active.speed&&!delay)return
  const wait=active.open-Date.now()-offset
  poll=setTimeout(()=>sync('sync'),delay||(wait>0?Math.min(wait+30,1600):active.start?(active.ids?850:110):1400))
 }
 async function sync(action,extra={}){
  if(!active||local||active.end)return
  if(active.preview)return
  if(pending&&action==='sync'){schedule(400);return}
  const version=epoch,code=active.code
  if(action!=='sync'){pending=true;clearTimeout(poll)}
  try{
   const data=await request(action,{code,...extra})
   if(version!==epoch||active?.code!==code)return
   if(action!=='sync')pending=false
   receive(data)
  }catch(e){
   if(version!==epoch)return
   if(['seat','missing'].includes(e.message)){
    write('active',null);home();status(errors[e.message]);return
   }
   if(action!=='sync')pending=false
   if(action==='answer'&&active.round===extra.round&&steps.length===3){steps.pop();drawCards()}
   status(errors[e.message]||t('连接中断，正在重连…','Lost connection. Retrying…'))
   schedule(1500)
  }
 }
 function waiting(){
  if(page!=='wait'){
   display('wait','<section class="vScroll"><div class="vPanel"><div class="vTag">SOLO / '+t('房间码','ROOM CODE')+'</div>'+
    '<button class="vCode" data-a="copy">'+active.code+icon('copy')+'</button>'+
    '<p class="caption">'+t('点房间码复制邀请链接','Tap the code to copy an invite')+'</p><div class="roster"></div><div class="launch"></div>'+pad()+'</div></section>','quit')
  }
  const {me,people}=active
  const html=people.map((p,i)=>'<div class="vRow '+(me===i?'me':'')+'"><i>'+digits(i+1)+'</i><span>'+esc(p.name)+'</span><small>'+(i===0?t('房主','Host'):'')+(i===me?t(' 你',' You'):'')+'</small></div>').join('')
  if(find('.roster').innerHTML!==html){
   find('.roster').innerHTML=html
   find('.launch').innerHTML=me===0?'<button data-a="start" class="primary" '+(people.length<2?'disabled':'')+'>'+t('开始抢答','Start match')+'　'+people.length+' / 6</button>':info('等待房主开局','Waiting for the host')
  }
 }
 function receive(data){
  if(active&&(data.rev<active.rev||data.rev===active.rev&&data.now<active.now))return
  const before=active
  active=data;offset=data.offset||0
  if(data.end){
   if(!local)write('active',null)
   if(data.speed&&!local&&(!oldBest||data.ms<oldBest)){best=true;write('best52',data.ms)}
   results()
   return
  }
  if(!data.start){waiting();schedule();return}
  if(page!=='match')mountMatch()
  const key=data.round+'/'+!!data.ids
  if(drawn!==key){
   drawn=key;steps=[];picked=[];sign='';flash=''
   if(data.ids&&before&&data.last&&data.speed)flash=(data.last.path==='none'?t('无解','No solution'):'24')+' ✓　'+clock(data.last.ms)
   if(data.ids){sfx('deal');drawCards(true)}
   else{
    find('.vHand').innerHTML=data.last?'<div class="vWin"><strong>'+esc(data.last.win||t('超时弃牌','Time out'))+(data.last.win?'　+4':'')+'</strong><div>'+proof(data.last)+'</div></div>':'<div class="vWin"><strong>SOLO</strong>'+t('准备抢答','Get ready')+'</div>'
    find('.vMsg').textContent=t('即将发牌','Dealing soon')
    for(const b of root.querySelectorAll('.vPlay button'))b.disabled=true
   }
   find('.alert').textContent=''
  }
  if(data.note==='wrong'){
   flash=data.speed?t('有解！罚时 +5 秒','Solvable! +5 s'):t('有解！锁定 5 秒','Solvable! Locked for 5 s')
   sfx('miss')
  }
  if(flash)status(flash)
  if(!flash&&!pending)status('')
  refreshHud()
  updateClock()
  schedule()
 }
 function mountMatch(){
  display('match','<section class="cockpit vHud"><div class="hero"><b class="vMode"></b><span class="vRound"></span></div>'+
   '<div class="vMetrics"><div><span class="vTimeTag"></span><b class="vTime"></b></div><div><span class="vUnit"></span><b class="vCount"></b></div></div>'+
   '<div class="vTrack"></div><div class="vSplit"></div></section>'+
   '<section class="board vPlay"><div class="vHand"></div><div class="vMsg" role="status"></div>'+
   '<div class="vOps">'+knobs.map((d,i)=>'<button class="op" aria-label="'+signs[i]+'" data-sign="'+signs[i]+'"><svg viewBox="0 0 24 24"><path d="'+d+'"/></svg></button>').join('')+'</div>'+
   '<div class="vTools">'+btn('undo',svg('undo')+t('撤销','Undo'),'tool')+btn('reset',svg('reset')+t('重算','Reset'),'tool')+btn('none',t('报无解','No solution'),'tool vNone')+'</div></section>'+
   '<footer class="vFoot">'+pad()+'<small>A 1　J 11　Q 12　K 13</small></footer>'+
   '<aside hidden class="vConfirm"><div><h2>'+t('退出本局？','Leave match?')+'</h2>'+(active.speed?info('计时会继续。退出后本局成绩不计入测速榜。','The clock keeps running. Leaving forfeits this run.'):info('离开后无法再抢答，其他玩家可以继续。','You cannot rejoin after leaving. The other players can continue.'))+pair(btn('stay',t('继续','Stay'),'quiet'),btn('leave',t('退出','Leave')))+'</div></aside>','quit')
  tick=setInterval(updateClock,50)
 }
 function refreshHud(){
  const {round,people,me,speed}=active,p=people[me]
  find('.vMode').textContent=speed?(local?t('离线练习','Practice'):t('52 张测速','Deck sprint')):'SOLO　'+active.code
  find('.vRound').innerHTML=digits(round+1)+' <small>/ 13</small>'
  find('.vTimeTag').textContent=speed?t('总用时','Time'):t('倒计时','Time left')
  find('.vUnit').textContent=speed?t('剩余牌','Cards left'):t('我赢得','My cards')
  find('.vCount').textContent=speed?52-round*4:p.cards
  find('.vTrack').innerHTML=Array.from({length:13},(_,i)=>'<i class="'+(i<round?'done':i===round?'now':'')+'"></i>').join('')
  find('.vSplit').innerHTML=speed?'<span>'+t('本手','Split')+'　<b class="vLap"></b></span><span>'+t('罚时','Penalty')+'　<b>+'+p.penalty/1000+'s</b></span>':
   people.map((x,i)=>'<span class="'+(me===i?'me':'')+(x.left?' gone':'')+'"><em>'+esc(x.name)+'</em><b>'+x.cards+'</b></span>').join('')
 }
 function updateClock(){
  if(!active||page!=='match')return
  const now=Date.now()+offset,{open,close,speed,ids,people,me,start}=active
  const p=people[me],left=p.block-now
  find('.vTime').textContent=speed?clock(now-start+p.penalty):!ids?Math.max(0,Math.ceil((open-now)/1000)):clock(close-now)
  if(speed&&find('.vLap'))find('.vLap').textContent=clock(now-open)
  const disabled=!ids||pending||left>0||(!speed&&now>=close)
  find('.vPlay').inert=disabled
  const button=find('.vNone')
  const label=left>0&&!speed?Math.ceil(left/1000)+'s':t('报无解','No solution')
  if(button.textContent!==label)button.textContent=label
  button.disabled=disabled
 }
 function drawCards(deal=false){
  const {cards}=boardFor(active.ids,steps)
  const hand=find('.vHand')
  hand.innerHTML=cards.map((c,i)=>cardHtml(c,i,cards.length,picked)).join('')
  for(const el of root.querySelectorAll('.vPlay button'))el.disabled=false
  if(deal&&!calm())hand.animate([{opacity:.35,transform:'translateX(8%)'},{}],{duration:145})
  const val=i=>fmt(cards[i].value)
  const label=picked.map(val)
  if(picked.length===1&&sign){
   const a=cards[picked[0]].value
   for(const b of hand.querySelectorAll('button')){
    const i=+b.dataset.slot
    if(i===picked[0])continue
    const v=op(a,sign,cards[i].value),text=v?'= '+fmt(v):'÷ 0'
    b.insertAdjacentHTML('beforeend','<span class="answer '+(text.length>6?'small':'')+'">'+text+'</span>')
   }
  }
  for(const b of root.querySelectorAll('.vOps button')){
   b.setAttribute('aria-pressed',String(sign===b.dataset.sign));b.disabled=cards.length===1
  }
  find('.vMsg').textContent=cards.length===1?val(0)+(val(0)==='24'?' ✓':t(' · 撤销再试',' · Undo to retry')):
   picked.length||sign?(label[0]||'?')+' '+(sign||'?')+' '+(label[1]||'?'):
   steps.length?cards.map(c=>fmt(c.value)).join('　')+'　→　24':t('点牌、运算符，再点另一张牌','Card · operator · card')
  updateClock()
 }
 function move(slot,operator){
  if(page!=='match'||freeze||pending||find('.vPlay').inert||!active.ids)return
  const {cards}=boardFor(active.ids,steps)
  if(cards.length===1){reset(true);return}
  flash='';status('')
  if(operator)sign=sign===operator?'':operator
  else{
   if(!cards[slot])return
   if(picked.includes(slot))picked=picked.filter(x=>x!==slot)
   else{if(picked.length===2)picked=[];picked.push(slot)}
  }
  if(picked.length===2&&sign){
   const [i,j]=picked,value=op(cards[i].value,sign,cards[j].value)
   if(!value){sign='';status(t('不能除以 0','Cannot divide by zero'));drawCards();return}
   steps.push({i,j,op:sign});picked=[];sign='';sfx('merge',steps.length)
   drawCards()
   if(steps.length===3){
    if(value.n===24*value.d)answer(steps.slice())
    else sfx('miss')
   }
  }else{sfx(operator?'op':'tap');drawCards()}
 }
 function reset(all){
  if(!active?.ids||pending||freeze)return
  if(all)steps=[]
  else if(!picked.length&&!sign)steps.pop()
  picked=[];sign='';flash='';status('');drawCards();sfx('undo')
 }
 // In a sprint, allow arithmetic immediately on the preloaded hand.
 // Keep one proof in flight, and reconcile by round before sending another.
 async function quickTurn(path){
  const version=epoch,{code,round,ids,next,open}=active
  const now=Date.now()+offset
  const last={ids,path,ms:Math.max(0,now-open)}
  receive({...active,open:now,round:round+1,ids:next,next:null,last,preview:true})
  try{
   const data=await request('answer',{code,round,path})
   if(epoch!==version)return
   const follow=queued
   queued=null;pending=false
   receive(data)
   if(follow&&active.round===round+1&&!active.end)answer(follow)
  }catch{
   if(epoch!==version)return
   // A lost response may still have been accepted. Fetch the authoritative
   // hand. If the server is behind, the unverified turn is dealt again.
   queued=null;pending=false;active.preview=false
   if(steps.length===3){steps.pop();drawCards()}
   status(t('重新核对进度…','Reconnecting…'))
   sync('sync')
  }
 }
 function answer(path){
  if(page!=='match'||pending||freeze||!active.ids||find('.vPlay').inert)return
  if(!local){
   if(active.preview){
    queued=path;pending=true;status(t('核对中…','Checking…'));updateClock();return
   }
   if(active.next&&active.speed&&(path!=='none'||!solve(active.ids.map(i=>num(D.rank(i)))))){
    quickTurn(path)
    return
   }
   status(t('核对中…','Checking…'))
   sync('answer',{round:active.round,path});updateClock();return
  }
  const now=Date.now(),s=active,p=s.people[0]
  if(path==='none'&&solve(s.ids.map(i=>num(D.rank(i))))){
   p.penalty+=5000;p.block=now+800;status(t('有解！罚时 +5 秒','Solvable! +5 s'));updateClock();refreshHud();return
  }
  s.last={ids:s.ids,path,win:p.name,ms:now-s.open}
  s.log.push(s.last);s.round++;s.open=now;s.now=now;s.rev++
  if(s.round===13){s.end=now;s.ms=s.end-s.start+p.penalty}
  s.ids=local.slice(4*s.round,4*s.round+4)
  receive(s)
 }
 function results(){
  const {speed,people,me,ms,log}=active,p=people[me]
  const order=people.slice().sort((a,b)=>Number(a.left)-Number(b.left)||b.cards-a.cards)
  const leaders=order.filter(x=>!x.left&&x.cards===order[0].cards)
  const title=speed?(local?t('练习完成','Practice complete'):best?t('个人新纪录','Personal best'):t('整副完成','Deck cleared')):
   leaders.length>1?t('并列第一','Tied for first'):leaders[0]===p?t('你赢了！','You win!'):esc(leaders[0].name)+t(' 获胜',' wins')
  const summary=speed?'<div class="vFinish">'+clock(ms)+'</div><div class="vStrip"><b>'+log.filter(h=>h.path!=='none').length+'</b>'+t('算出','solved')+'<b>'+log.filter(h=>h.path==='none').length+'</b>'+t('无解','passes')+'<b>+'+p.penalty/1000+'s</b>'+t('罚时','penalty')+'</div>'+
    (!local&&!submitted?info('上榜会公开昵称、用时和无解手数。','Publishing shares your nickname, time and no-solution count.')+btn('publish',t('提交测速榜','Post my time')):''):
    order.map((x,i)=>'<div class="vRow '+(p===x?'me':'')+'"><i>'+(x.left?'–':digits(1+order.findIndex(y=>y.cards===x.cards)))+'</i><span>'+esc(x.name)+'</span><small>'+(x.left?t('退出','Left'):x===p?t('你','You'):'')+'</small><b>'+x.cards+' / 52</b></div>').join('')
  content('result',speed?'52　/　13':'SOLO　/　'+active.code,title,summary+
   pair(btn(speed?'sprint':'solo',t('再来一局','Play again'),'quiet'),btn('home',t('选模式','Modes'),'quiet'))+pad()+
   '<div class="vLabel"><b>'+t('逐手复盘','All hands')+'</b><i></i>13 / 13</div>'+
   log.map((h,i)=>'<div class="vProof"><div>'+h.ids.map(face).join('')+'<small>'+digits(i+1)+'　'+clock(h.ms)+'</small></div><div>'+proof(h)+'<small>'+(speed?'':esc(h.win||t('弃牌','Discard')))+'</small></div></div>').join(''))
 }
 function leave(){
  if(active&&!local){write('active',null);request('leave',{code:active.code}).catch(()=>{})}
  home()
 }
 async function copyCode(){
  const code=active.code,url=location.origin+location.pathname+'#room='+code
  try{await navigator.clipboard.writeText(url);status(t('邀请链接已复制','Invite link copied'))}
  catch{status(t('分享房间码 ','Share code ')+code)}
 }
 function run(a){
  switch(a){
   case 'campaign':stop();root.hidden=true;root.innerHTML='';page='';campaign();return
   case 'home':return home()
   case 'solo':case 'sprint':return setup(a)
   case 'practice':case 'host':case 'join':case 'resume':case 'speed':return enter(a)
   case 'start':if(!pending)sync('start');return
   case 'result':return results()
   case 'publish':case 'board':if(page!=='wait'&&page!=='match')ranks(a);return
   case 'copy':return copyCode()
   case 'reset':case 'undo':reset(a==='reset');return
   case 'none':return answer('none')
   case 'quit':if(page==='wait')return leave()
    freeze=true;find('.vConfirm').hidden=false;return
   case 'stay':freeze=false;find('.vConfirm').hidden=true;return
   case 'leave':return leave()
  }
 }
 root.onclick=e=>{
  const el=e.target.closest('button')
  if(!el||el.disabled)return
  if(el.dataset.slot!=null)move(+el.dataset.slot)
  else if(el.dataset.sign)move(-1,el.dataset.sign)
  else run(el.dataset.a)
 }
 window.addEventListener('keydown',e=>{
  if(page!=='match'||pending||e.repeat||e.altKey||e.metaKey||e.ctrlKey)return
  const k=e.key.toLowerCase(),op={'+':'+','=':'+','-':'−','*':'×','x':'×','/':'÷'}[k]
  if(k==='escape')run(freeze?'stay':'quit')
  else if(freeze)return
  else if(op)move(-1,op)
  else if(/^[1-4]$/.test(k))move(Number(k)-1)
  else if(k==='r'||k==='z'||k==='backspace')reset(k==='r')
  else if(k==='n')answer('none')
  else return
  e.preventDefault()
 })
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&active&&!local&&!active.end&&!pending&&!active.preview)sync('sync')
 })
 return {home,playing:()=>page==='match'&&!freeze}
}
