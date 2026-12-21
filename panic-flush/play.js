'use strict';
function runPanicFlush(){
  const {levels,clamp,target,wind,launch,step,X,STEP,RATE,MIN_A,MAX_A}=GAME;
  const $=id=>document.getElementById(id), field=$('play'), ctx=field.getContext('2d');
  const overlay=$('overlay'),dialog=$('dialog'),room=$('room'),bar=$('bar'),tip=$('tip');
  const storage='panic-flush.1';let prefs={stars:Array(50).fill(0),last:0,muted:false,lang:'zh'};
  try{
    const found=JSON.parse(localStorage.getItem(storage)||'null');
    if(found&&Array.isArray(found.stars)&&found.stars.length===50)prefs={...prefs,...found};
  }catch{}
  if(window.GGB)prefs.lang=document.documentElement.lang==='en'?'en':'zh';
  const save=()=>{try{localStorage.setItem(storage,JSON.stringify(prefs))}catch{}};
  const tx=(cn,en)=>prefs.lang==='zh'?cn:en,num=v=>String(v).padStart(2,'0');
  const chapterName=i=>tx(GAME.chapterNames[i],GAME.chaptersEN[i]);
  const available=()=>{let i=prefs.stars.indexOf(0);return i<0?49:Math.min(i,49)};
  const unlocked=i=>i<=available()||prefs.stars[i]>0;
  const starCount=()=>prefs.stars.reduce((a,b)=>a+b,0);
  const keys=new Set();let finger=null,shooting=false;
  let W,H,D,K,ox,oy,portrait,scaleY;
  let mode='play',popup='',returnTo='',tab=0,active=0,l,life,spent,score,errors,attempts,spentAll,clock,frame,timeToWait,shake,stars=0;
  let drops=[],bits=[],lastHit=-3,lastImpact=-3,lastType='',sequence=0,a=39,p=51;
  const fine=matchMedia('(pointer:fine)').matches;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastTick=0,lag=0;
  function layout(){
    W=field.clientWidth;H=field.clientHeight;D=Math.min(window.devicePixelRatio||1,2.4,Math.sqrt(3900000/(W*H)));
    portrait=W/H<.8;
    field.width=Math.round(W*D);field.height=Math.round(H*D);
    K=Math.min(W/(portrait?1004:1008),H/(H<500?660:706));
    scaleY=K*(portrait?1.11:1);
    ox=W*.5-500*K+(portrait?3:0);
    oy=H*(portrait?.556:H<500?.523:.554);
    Art.background(room,W,H,oy+47*scaleY,K,l.chapter,D);
  }
  let ggbHasActed=false;
  function start(i){
    ggbHasActed=false;
    silence();active=clamp(i,0,49);const old=l;l=levels[active];prefs.last=active;save();
    mode='play';popup='';returnTo='';overlay.hidden=true;
    clock=frame=lag=lastTick=shake=timeToWait=attempts=spent=score=errors=spentAll=sequence=0;
    life=3;stars=0;lastHit=lastImpact=-3;lastType='';drops=[];bits=[];
    a=l.a;p=l.p;
    $('number').textContent=num(l.id);
    $('breeze').hidden=!(l.wind||l.gust);
    if(!old||old.chapter!==l.chapter)layout();
    localize();hud();draw();
  }
  function silence(){
    finger=null;keys.clear();flow(false);
  }
  function flow(on){
    on=!!(on&&!popup&&mode==='play'&&spent<l.capacity);
    if(shooting===on)return;
    shooting=on;
    if(on){SFX.unlock();sequence+=2;SFX.play('release',p/100)}
    SFX.stream(on);
  }
  function localize(){
    const en=prefs.lang==='en';
    document.title=(en?'Panic Flush':'憋不住了！')+' · Good Game Boy';
    document.body.classList.toggle('en',en);document.documentElement.lang=en?'en':'zh-Hans';
    for(const el of document.querySelectorAll('[data-zh]'))el.textContent=el.dataset[prefs.lang];
    for(const [id,label] of Object.entries({home:tx('返回游戏大厅','Back to Good Game Boy'),stop:tx('暂停','Pause'),level:tx('选择关卡','Level select'),levels:tx('选择关卡','Level select'),restart:tx('重玩本关','Retry level'),sound:prefs.muted?tx('开启音效','Unmute'):tx('静音','Mute')})){
      $(id).setAttribute('aria-label',label);$(id).title=label;
    }
    field.setAttribute('aria-label',tx('按住出水，左右调力度，上下调角度','Hold to spray. Drag horizontally for power, vertically for angle.'));
    SFX.mute(prefs.muted);$('sound').classList.toggle('off',prefs.muted);$('sound').setAttribute('aria-pressed',!prefs.muted);
  }
  const dot='<span class="divider">·</span>';
  function coaching(){
    if(mode==='win')return tx('正中目标！','Right on target!');
    if(mode==='again')return tx('水用完了，换一罐再来！','Out of water! Refilling…');
    if(mode==='lose')return tx('再换个角度试试','Try another angle!');
    if(clock-lastHit<.28)return tx('稳住！','Steady!')+dot+Math.floor(score/l.need*100)+'%';
    if(clock-lastImpact<1.22&&clock-lastHit>.32){
      switch(lastType){
        case 'short':return tx('太近了，往右滑加大力度','Too short! Drag right for more power.');
        case 'edge':return tx('擦到边了，再微调一点','Just the rim. Nudge your aim.');
        case 'long':case 'tank':return tx('冲过头了，往左滑减小力度','Too far! Drag left for less power.');
        case 'lid':return tx('盖子合上了，先松手','Lid closed. Let go for a moment.');
        case 'pipe':return tx('撞管了，上下滑动改变弧线','Hit a pipe. Drag up or down.');
      }
    }
    if(!spent&&!attempts){
      if(l.id===1)return tx('按住出水'+dot+'左右调力度'+dot+'上下调角度','Hold to spray'+dot+'Drag ↔ power'+dot+'↕ angle');
      if(l.id===2)return tx('向右滑，增加力度'+dot+'松手停水','Drag right for power'+dot+'Release to stop');
      if(l.id===3)return tx('试试往左滑，减小力度','Drag left to ease off');
      if(l.id===4)return tx('向上滑，抬高角度','Drag up for a higher arc');
      if(l.id===9)return tx('抬高角度，越过水管','Aim higher to clear the pipe');
      if(l.id===11)return tx('提前瞄准马桶要去的位置','Aim ahead of the moving bowl');
      if(l.id===15)return tx('盖子打开时再出水','Time your shot with the lid');
      if(l.id===21)return tx('顺风会让水柱飞得更远','Tailwind adds distance');
      if(l.id===32)return tx('降低角度，从下方穿过','Keep the arc low');
    }
    if(!spent&&attempts)return tx('已保留上次瞄准'+dot+'按住再试','Aim kept'+dot+'Hold to retry');
    if(shooting)return tx('松手停水','Release to stop');
    if(spent>=l.capacity)return tx('最后一滴…','Last drop…');
    return tx(l.name,l.en)+dot+tx('按住出水','Hold to spray');
  }
  function update(el,t){if(el.textContent!==t)el.textContent=t}
  let lastTip='';
  function hud(){
    update($('power'),Math.round(p)+'%');update($('angle'),Math.round(a)+'°');
    if(l.wind||l.gust){const v=wind(l,clock);update($('wind'),(v<-9?'← ':v>9?'→ ':'')+Math.round(Math.abs(v)/35))}
    const msg=coaching();if(msg!==lastTip){tip.innerHTML=msg;lastTip=msg}
    Art.gauge(bar,life,1-spent/l.capacity,score/l.need,clock,prefs.lang,shooting);
  }
  function particle(x,y,good,big=false){
    bits.push({x,y,vx:(Math.random()-.5)*(big?470:210),vy:-(35+Math.random()*(big?420:170)),life:big?.58:.18+Math.random()*.24,r:1.7+Math.random()*(big?5:3),color:good?(Math.random()>.48?'#74d8ff':'#e2faff'):'#ffdb43'});
  }
  function victory(tar){
    mode='win';timeToWait=.88;silence();drops=[];shake=reduce?0:3;
    stars=attempts?1:errors<=l.need*.19?3:errors<=l.need*.65?2:1;
    prefs.stars[active]=Math.max(stars,prefs.stars[active]);
    prefs.last=active===49?49:active+1;save();
    for(let i=0;i<57;i++)particle(tar.x+tar.r*(Math.random()-.5),tar.y,true,true);
    SFX.play(active===49?'final':'win');
  }
  function tick(){
    clock+=STEP;frame++;
    shake=Math.max(0,shake-STEP*6);
    for(let i=bits.length-1;i>=0;i--){
      const b=bits[i];b.life-=STEP;b.x+=b.vx*STEP;b.y+=b.vy*STEP;b.vy+=900*STEP;
      if(b.life<=0)bits.splice(i,1);
    }
    if(mode!=='play'){
      timeToWait-=STEP;
      if(timeToWait<=0){
        if(mode==='again'){mode='play';score=spent=0;lastHit=lastImpact=-3;bits=[]}
        else panel(mode);
      }
      return;
    }
    if(keys.size){
      const held=(k,z)=>(keys.has(k)||keys.has(z))?1:0;
      p=clamp(p+(held('ArrowRight','KeyD')-held('ArrowLeft','KeyA'))*32*STEP,0,100);
      a=clamp(a+(held('ArrowUp','KeyW')-held('ArrowDown','KeyS'))*24*STEP,MIN_A,MAX_A);
    }
    if(shooting&&frame%2===1&&spent<l.capacity){
      const d=launch(l,clock-STEP,a,p);d.seq=sequence++;drops.push(d);spent++;spentAll++;
      if(spent===l.capacity)flow(false);
    }
    const tar=target(l,clock);
    for(let i=0;i<drops.length;){
      const d=drops[i],hit=step(d,l,clock,STEP,tar);
      if(!hit){i++;continue}
      drops.splice(i,1);const good=hit==='in';
      if(Math.random()<.8)particle(d.x,d.y,good);
      if(good){
        if(clock-lastHit>.37)SFX.play('hit');
        else if(score%11===0)SFX.play('splash',score/l.need);
        lastHit=clock;
        score++;
        if(score>=l.need){victory(tar);return}
      }else{
        errors++;
        if(clock-lastImpact>.15||hit!==lastType)SFX.play(hit==='pipe'||hit==='edge'||hit==='lid'||hit==='tank'?'rim':'miss',.5);
        lastType=hit;lastImpact=clock;
      }
    }
    if(!drops.length&&spent===l.capacity){
      life--;attempts++;silence();shake=reduce?0:4;
      mode=life>0?'again':'lose';timeToWait=life>0?1.08:.64;SFX.play(life?'miss':'lose');
    }
  }
  function draw(){
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,field.width,field.height);
    ctx.setTransform(D*K,0,0,D*scaleY,(ox+shake*Math.sin(clock*60))*D,(oy+shake*Math.cos(clock*45))*D);
    Art.init(ctx);
    const t=clock,tar=target(l,t),fill=Math.min(1,score/l.need),hit=t-lastHit<.17;
    Art.airflow(l,t,wind(l,t));
    for(const b of l.blocks)Art.pipe(b,t,-oy/scaleY-4);
    Art.toilet(l,tar,t,fill,hit,mode==='win',portrait);
    if(mode==='play'&&spent<l.capacity)Art.guide(l,t,a,p,t,shooting,attempts>0);
    Art.liquid(drops,bits,t,shooting);
    Art.character(t,a,p,shooting,mode==='win',mode==='lose'||mode==='again',portrait);
    Art.targetTag(t,tar,fill,hit,K,portrait);
    hud();
  }
  function advance(){
    const now=performance.now();
    if(popup||document.hidden){lastTick=now;return}
    // Step up to the input timestamp before applying it, even on a slow display.
    if(lastTick)lag+=Math.min(.85,(now-lastTick)/1000);
    lastTick=now;
    while(lag>=STEP&&!popup){lag-=STEP;tick()}
  }
  window.ggbIsPlaying = () => !!(ggbHasActed && !popup && mode==='play');
  function animate(){
    requestAnimationFrame(animate);
    if(popup||document.hidden)return;
    advance();draw();
  }
  const star=filled=>'<svg viewBox="0 0 42 42"><path d="M21 3L27 14L39 16L30 25L32 38L21 32L9 38L11 25L3 16L15 14Z" fill="'+(filled?'#ffd53c':'#d5d6cf')+'" stroke-width="3.4"/></svg>';
  const trio=n=>[0,1,2].map(i=>star(i<n)).join('');
  const btn=(cmd,label,cls='')=>'<button data-action="'+cmd+'" class="box '+cls+'">'+label+'</button>';
  const close=()=>'<button data-action="back" class="close" aria-label="'+tx('返回','Back')+'"><svg viewBox="0 0 32 32"><path d="M5 5L27 27M5 27L27 5" stroke-width="4.6"/></svg></button>';
  const row=(...it)=>'<div class="row">'+it.join('')+'</div>';
  function panel(type){
    if(type==='select'&&popup!=='select'){returnTo=popup;tab=l.chapter}
    silence();popup=type;overlay.hidden=false;
    let html='',label=tx('第 '+num(l.id)+' 关','Level '+num(l.id))+'  ·  '+tx(l.name,l.en);
    const replay=btn('retry',tx('重新挑战','Retry')),choose=btn('select',tx('选关','Levels'));
    if(type==='pause'){
      html=close()+'<div class="kicker">'+label+'</div><h1 id="heading">'+tx('暂停一下','Time out!')+'</h1>'+
      '<p class="desc">'+tx('按住出水，松手停水。左右滑调力度，上下滑调角度。马桶上方到 100% 就过关。','Hold to spray. Drag left or right for power and up or down for angle. Release to stop. Fill the bowl to 100%.')+'</p>'+
      '<p class="desc">'+tx('一颗心有一管水。水用完还没接满就扣一颗心。越少浪费，星星越多。','Each heart gives one tank. If you run out, you lose a heart. Waste less to earn more stars.')+'</p>'+
      '<p class="kicker">'+(fine?tx('方向键瞄准 · 空格出水 · R 重试','Arrows to aim · Space to spray · R to retry'):tx('拖动左上角数值，可先瞄准再出水','Drag the top-left numbers to aim without spraying.'))+'</p>'+
      row(btn('resume',tx('继续游戏','Resume'),'primary'),replay)+row(choose,btn('lang',tx('English','中文')));
    }else if(type==='select'){
      html=close()+'<h1 id="heading">'+tx('选择关卡','Choose a level')+'</h1><p class="kicker">'+chapterName(tab)+' · '+starCount()+' / 150 ★</p><div class="row chapters">';
      for(let i=0;i<5;i++)html+=btn('tab'+i,(10*i+1)+'–'+(10*i+10),i===tab?'primary':'');
      html+='</div><div id="grid">';
      for(let i=tab*10;i<tab*10+10;i++){
        const open=unlocked(i);
        html+='<button class="box slot '+(active===i?'current':'')+'" aria-label="'+(i+1)+' '+tx(levels[i].name,levels[i].en)+'" data-action="go'+i+'" '+(open?'':'disabled')+'>'+num(i+1)+'<span>'+(open?trio(prefs.stars[i]):'<svg class="lock" viewBox="0 0 28 28"><path d="M5 12H22V25H5Z M9 12V7C9 1 19 1 19 7V12" stroke-width="3.2"/></svg>')+'</span></button>';
      }
      html+='</div>'+row(btn('back',tx('返回','Back')));
    }else{
      const won=type==='win',last=active===49&&won;
      const title=won?(last?tx('五十关全通！','All 50 cleared!'):errors===0?tx('一滴不漏！','Spotless!'):stars===3?tx('神准！','Bullseye!'):tx('冲进去了！','Flushed!')):tx('真的憋不住了…','All tapped out…');
      const accuracy=Math.round(100*score/Math.max(1,score+errors));
      html='<p class="kicker">'+label+'</p><h1 id="heading">'+title+'</h1>';
      if(won)html+='<div class="stars">'+trio(stars)+'</div><p class="desc">'+tx('命中率 ','Accuracy ')+accuracy+'%'+dot+tx('累计 ','Total ')+starCount()+' / 150 ★</p>';
      else html+='<p class="desc">'+tx('最后一次接到了 ','Last attempt ')+Math.floor(score/l.need*100)+'%<br>'+tx('试试分几次出水，松手就能停。','Try shorter bursts. Let go to stop.')+'</p>';
      html+=row(won?last?btn('select',tx('回去补星','Collect stars'),'primary'):btn('next',tx('下一关','Next level'),'primary'):btn('retry',tx('再来一次','Try again'),'primary'))+row(won?replay:'',!last?choose:btn('go0',tx('从头挑战','Start over')));
    }
    if(type!=='select')html+='<a class="lobby" href="/">'+tx('返回游戏大厅','Back to Good Game Boy')+'</a>';
    dialog.innerHTML=html;dialog.scrollTop=0;
    if(fine)dialog.querySelector('.primary, .slot.current')?.focus({preventScroll:true});
  }
  function resume(){
    popup='';overlay.hidden=true;lastTick=lag=0;document.activeElement?.blur();
  }
  function back(){
    if(popup==='select'&&returnTo){const go=returnTo;returnTo='';panel(go)}
    else if(popup==='pause'||popup==='select')resume();
  }
  function pause(){if(!popup&&mode==='play')panel('pause')}
  function action(code){
    SFX.unlock();SFX.play('tap');
    if(code==='retry')start(active);
    else if(code==='next')start(active+1);
    else if(code==='resume')resume();
    else if(code==='select')panel('select');
    else if(code==='back')back();
    else if(code==='lang'){
      prefs.lang=tx('en','zh');
      for(const store of ['localStorage','sessionStorage']){
        try{window[store].setItem('ggb.language.v1',prefs.lang);break}catch{}
      }
      save();localize();draw();panel('pause')}
    else if(code.startsWith('tab')){tab=+code.slice(3);panel('select')}
    else if(code.startsWith('go')){const ix=+code.slice(2);if(unlocked(ix))start(ix)}
  }
  dialog.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(b&&!b.disabled)action(b.dataset.action)});
  overlay.addEventListener('click',e=>{if(e.target===overlay)back()});
  $('level').onclick=$('levels').onclick=()=>{if(mode==='play')action('select')};
  $('restart').onclick=()=>action('retry');
  $('sound').onclick=()=>{SFX.unlock();prefs.muted=!prefs.muted;localize();save();if(!prefs.muted){SFX.play('tap');if(shooting)SFX.stream(true)}};
  $('stop').onclick=()=>{SFX.unlock();SFX.play('tap');pause()};
  function pointer(e){
    advance();
    if(finger||popup||mode!=='play'||e.button>2||spent>=l.capacity)return;
    e.preventDefault();SFX.unlock();
    const r=$('status').getBoundingClientRect();
    const dry=e.button===2||e.shiftKey||e.clientX<r.right+12&&e.clientY>=r.top+$('level').offsetHeight&&e.clientY<r.bottom+18;
    ggbHasActed=true;finger={id:e.pointerId,x:e.clientX,y:e.clientY,dry};
    try{field.setPointerCapture(e.pointerId)}catch{}
    if(!dry)flow(true);
  }
  field.addEventListener('pointerdown',pointer);
  field.addEventListener('pointermove',e=>{
    if(!finger||e.pointerId!==finger.id||popup)return;
    advance();if(!finger||popup)return;
    const sens=Math.min(660,Math.max(320,Math.min(W,H)));
    p=clamp(p+(e.clientX-finger.x)*100/(sens*.7),0,100);
    a=clamp(a-(e.clientY-finger.y)*48/(sens*.53),MIN_A,MAX_A);
    finger.x=e.clientX;finger.y=e.clientY;
  });
  function release(e){advance();if(finger&&finger.id===e.pointerId){finger=null;if(!keys.has('Space'))flow(false)}}
  for(let event of ['pointerup','pointercancel','lostpointercapture'])field.addEventListener(event,release);
  document.addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    advance();
    if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();if(e.repeat)return;popup?back():pause();return}
    if(popup){
      if(e.repeat){if(e.code==='Space'||e.code==='Enter')e.preventDefault();return}
      if(e.code==='Enter'&&['win','lose'].includes(popup)&&!dialog.contains(document.activeElement)){e.preventDefault();action(popup==='win'?(active===49?'select':'next'):'retry')}
      return;
    }
    if(e.code==='KeyR'&&!e.repeat){action('retry');return}
    if(mode!=='play'||!['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyS','KeyA','KeyD'].includes(e.code))return;
    e.preventDefault();if(e.repeat)return;
    ggbHasActed=true;keys.add(e.code);if(e.code==='Space')flow(true);
  });
  document.addEventListener('keyup',e=>{advance();keys.delete(e.code);if(e.code==='Space'&&(!finger||finger.dry))flow(false)});
  function blur(){const mid=shooting||drops.length||spent;silence();if(mid)pause()}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()});
  window.addEventListener('blur',blur);
  let resizer;
  window.addEventListener('resize',()=>{clearTimeout(resizer);resizer=setTimeout(()=>{layout();draw()},60)});
  start(Math.min(prefs.last,available()));
  requestAnimationFrame(animate);
 }
if(window.GGB)window.GGB.start({},runPanicFlush);
else runPanicFlush();
