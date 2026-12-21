'use strict';
function runGasBlast(){
  const C=Course,A=JetArt,S=JetFX;
  const $=id=>document.getElementById(id),field=$('play'),ctx=field.getContext('2d'),room=$('room'),overlay=$('overlay'),dialog=$('dialog');
  const statKey='ggb.gas-blast.v1';
  const slow=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const mobile=matchMedia('(pointer:coarse)').matches;
  const two=i=>String(i).padStart(2,'0');
  let prefs={last:0,muted:false,best:Array(50).fill(-1)};
  try{const old=JSON.parse(localStorage.getItem(statKey));if(old?.best?.length===50)prefs={...prefs,...old}}catch{}
  const save=()=>{try{localStorage.setItem(statKey,JSON.stringify(prefs))}catch{}};
  const total=()=>prefs.best.reduce((sum,n)=>sum+Math.max(n,0),0);
  let en=document.documentElement.lang==='en';
  const tr=(z,e)=>en?e:z;
  const numopen=()=>{const ix=prefs.best.indexOf(-1);return ix===-1?49:ix};
  const canOpen=i=>i>=0&&i<50&&i<=numopen();
  const rollIcon=n=>'<svg class="'+(n?'lit':'')+'" viewBox="0 0 52 54" aria-hidden="true" stroke-width="3.4"><g opacity="'+(n?'1':'.6')+'"><path d="M12 16 Q13 34 4 43 L24 48 L31 32" fill="'+(n?'#fbf8e9':'#b6c5cd')+'"/><path d="M11 18C12 -3 35 5 39 7L42 35Q10 42 11 18Z" fill="'+(n?'#fffdf1':'#c4cdd0')+'"/><ellipse cx="36" cy="21" rx="11" ry="15" fill="'+(n?'#fffbf1':'#c4cdd0')+'"/><ellipse cx="36" cy="21" rx="3.3" ry="6.1" fill="'+(n?'#bd8548':'#637181')+'" stroke-width="2.6"/></g></svg>';
  const trio=n=>[0,1,2].map(i=>rollIcon(i<n)).join('');
  const divider='<span class="divider">·</span>';
  let active,l,s,ready=true,down=false,keys=new Set(),finger=null,popup='',prevPopup='',tab=0;
  let lag=0,stamp=0,anim=0,ending=0,particles=[],bursts=[],thumps=0,lastBlip=-1,hint='',progress=-1,shown=-1,freeze=0;
  let W,H,D,x0,y0,sx,sy,unit,vw;
  const sparkle=['#d4f166','#f4664f','#f5cd43','#faf7ef','#63ceee'];
  function layout(){
    W=field.clientWidth;H=field.clientHeight;if(!W||!H)return;
    const tall=W/H<.8,wide=W/H>1.9;
    D=Math.min(devicePixelRatio||1,2.35,Math.sqrt(3500000/(W*H)));
    field.width=Math.round(W*D);field.height=Math.round(H*D);
    sx=Math.min(W/(tall?717:930),H*(wide?.62:.66)/C.H);
    sy=Math.min(sx*(tall?1.53:1.12),H*(tall?.56:.625)/C.H);
    unit=Math.sqrt(sx*sy);
    x0=Math.max(145*sx,W*(tall?.216:.193));vw=W/sx;
    y0=H*(tall?.476:wide?.465:.466)-sy*C.H*.5;
    A.background(room,W,H,y0+sy*(C.H-38),unit,l.ch,D);
  }
  function soundLabel(){
    S.mute(prefs.muted);
    $('sound').classList.toggle('off',prefs.muted);
    $('sound').setAttribute('aria-pressed',String(!prefs.muted));
    const label=prefs.muted?tr('开启音效','Unmute'):tr('静音','Mute');
    $('sound').title=label;$('sound').setAttribute('aria-label',label);
  }
  function language(){
    document.documentElement.lang=en?'en':'zh-Hans';document.title=tr('屁力升空','Gas Blast')+' · Good Game Boy';
    document.body.classList.toggle('en',en);
    for(const [key,val] of Object.entries({play:tr('按住放屁升空，松手下落','Hold to fart and fly. Release to drop.'),stop:tr('暂停','Pause'),home:tr('返回游戏大厅','Back to Good Game Boy'),levels:tr('选关','Levels'),level:tr('选择关卡','Choose level'),restart:tr('重玩本关','Retry')})){
      $(key).setAttribute('aria-label',val);if(key!=='play')$(key).title=val;
    }
    $('number').textContent=two(l.id);$('name').textContent=tr(l.zh,l.en);
    soundLabel();shown=-1;
  }
  function stopInputs(){finger=null;keys.clear();down=false;S.jet(false)}
  function start(i){
    stopInputs();active=C.clamp(i,0,49);const prev=l;l=C.levels[active];s=C.state();prefs.last=active;save();
    popup=prevPopup='';overlay.hidden=true;ready=true;stamp=lag=anim=ending=thumps=freeze=0;bursts=[];particles=[];
    lastBlip=-1;shown=progress=-1;
    if(!prev||prev.ch!==l.ch)layout();
    document.body.classList.toggle('flying',false);language();draw();
  }
  function instructions(){
    if(s.mode==='hit')return tr('啪叽！','Splat!');
    if(s.mode==='win')return tr('落地成功！','Touchdown!');
    if(freeze>0)return tr('按住继续飞','Hold to resume');
    if(ready){
      if(l.id===1)return '<strong>'+tr('按住放屁升空','Hold to fart & fly')+'</strong>'+divider+tr('松手下落','Release to drop');
      if(l.id===2)return tr('想拿满分？集齐三卷厕纸','Grab three rolls for a perfect run.');
      if(l.id===5)return tr('小黄鸭会动，别被它撞飞','Dodge the bobbing ducks');
      if(l.id===11)return tr('吃到肥皂泡，可以抵挡一次撞击','A bubble saves you from one hit');
      if(l.id===21)return tr('看风向，逆着气流控制高度','Watch the air currents');
      if(l.id===27)return tr('吃下辣椒，短时间无敌加速','Grab a chilli for an invincible dash');
      if(l.id===31)return tr('低重力，下落会变慢','Low gravity. Start falling sooner.');
      if(l.id===33)return tr('管道会开合，找准中间','Stay in the middle of the moving gap');
      if(l.id===50)return tr('最后一关，留住这口气！','One last toot!');
      return tr('按住升空','Hold to fly')+divider+tr('松手下落','Release to drop');
    }
    if(s.boost>0)return tr('辣椒暴走！','Chilli rush!')+' '+s.boost.toFixed(1)+'s';
    if(s.safe>0)return tr('泡泡破了，快跑！','Shield popped!');
    if(s.shield)return tr('泡泡护盾','Bubble shield');
    if(l.id===1&&s.x<465)return tr('继续按住，飞过红色皮搋子','Fly over the red plunger');
    if(l.id===1&&s.x<845)return tr('松手！从下面钻过去','Let go! Duck under it');
    if(l.id===1&&s.x<1170)return tr('再按住，越过水桶！','Up again! Clear the bucket');
    if(s.x>l.finish-350)return tr('厕所就在前面！','Almost at the loo!');
    return '';
  }
  function hud(){
    let f=Math.floor(Math.min(1,s.x/l.finish)*100);
    if(progress!==f){progress=f;$('progress').textContent=f+'%';$('fill').style.transform='scaleX('+f/100+')'}
    if(s.papers!==shown){shown=s.papers;$('papers').innerHTML=trio(shown);$('papers').setAttribute('aria-label',tr('厕纸 ','Rolls ')+shown+'/3')}
    const v=instructions();if(hint!==v){$('tip').innerHTML=v;hint=v}
  }
  function blip(text,x,y,color='#fffbd5',duration=.6){
    bursts.push({text,x,y,color,age:0,duration});
  }
  function sparks(x,y,k,n=12){
    for(let i=0;i<n;i++){
      const a=Math.random()*Math.PI*2,v=80+Math.random()*200;
      particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-96,age:0,life:.31+Math.random()*.36,color:k||sparkle[i%5],r:2+Math.random()*4,kind:'spark'});
    }
  }
  function pick(key,it){
    const x=key==='pop'?s.x:it.x,y=key==='pop'?s.y:it.y;
    if(key==='*'){S.play('paper',s.papers);blip('+1',x,y-25,'#ffffb4');sparks(x,y,'#fff192')}
    if(key==='+'){S.play('shield');blip(tr('护盾！','Shield!'),x,y-50,'#ccf9ff');sparks(x,y,'#c3f2ff')}
    if(key==='!'){S.play('start');blip(tr('要炸了！','Yikes!'),x,y-38,'#ffe07a');sparks(x,y,null,21)}
    if(key==='pop'){S.play('pop');blip(tr('啵！','Pop!'),x,y-50);sparks(x,y,'#c9f5ff',19)}
  }
  function tick(){
    const dt=C.stepTime;
    if(freeze>0){freeze=Math.max(0,freeze-dt);return}
    anim+=dt;
    for(let i=particles.length-1;i>=0;i--){
      const b=particles[i];b.age+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(b.kind==='spark')b.vy+=620*dt;
      if(b.age>b.life)particles.splice(i,1);
    }
    for(let i=bursts.length-1;i>=0;i--){bursts[i].age+=dt;if(bursts[i].age>bursts[i].duration)bursts.splice(i,1)}
    if(ready)return;
    if(s.mode!=='play'){
      ending+=dt;
      if(ending>(s.mode==='hit'?.63:.88))panel(s.mode);
      return;
    }
    C.step(l,s,down,pick);
    if(down&&s.frame%5===0&&!slow){
      particles.push({x:s.x-48,y:s.y+43,vx:-80,vy:54+Math.random()*50,age:0,life:.33+Math.random()*.26,color:s.boost?sparkle[s.frame%7%5]:'#ccf365',kind:'gas',r:8+Math.random()*7});
    }
    if(s.mode==='hit'){
      stopInputs();S.play('hit');sparks(s.x,s.y,'#ffe54b',20);blip(tr('啪叽！','SPLAT!'),s.x,s.y-33,'#fff9ed');
    }else if(s.mode==='win'){
      stopInputs();prefs.best[active]=Math.max(s.papers,prefs.best[active]);prefs.last=Math.min(active+1,49);save();
      S.play(active===49?'final':'win');sparks(s.x,s.y,null,54);
    }
  }
  function draw(){
    const time=s.frame*C.stepTime;
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,field.width,field.height);
    const hit=s.mode==='hit',win=s.mode==='win',dx=hit&&!slow?Math.sin(ending*61)*Math.max(0,1-ending*4)*6:0;
    const cam=s.x-x0/sx;
    ctx.setTransform(sx*D,0,0,sy*D,dx*D,y0*D);
    A.init(ctx);A.roomDetails(l,cam,vw,anim);
    ctx.translate(-cam,0);
    if(cam<160)A.starter(anim);
    if(ready&&l.id===1)A.ghostPath();
    if(cam+vw>=l.finish-160)A.finish(l.finish,anim);
    for(let o of l.obs){
      if(o.x<cam-130)continue;if(o.x>cam+vw+135)break;
      A.obstacle(C.geometry(o,time),anim,unit/sx);
    }
    for(let o of l.items)if(!((s.mask>>o.id)&1)&&o.x>=cam-75&&o.x<cam+vw+75)A.prize(o,anim,unit/sx);
    if(s.x>110)A.shadow(s.x,C.H,54,8,C.clamp(.32-(C.H-s.y)/1250,.06,.25));
    for(let e of particles){
      const k=e.age/e.life;ctx.globalAlpha=(1-k)*.85;
      A.begin(e.x,e.y,1,e.age*7);
      if(e.kind==='gas'){
        A.oval(0,0,e.r*(1+k),e.r*(.94+k),e.color,1.9,'#5a712a');
        A.oval(-e.r*.35,-e.r*.41,e.r*.4,e.r*.23,'#ffffd7');
      }else A.oval(0,0,e.r*1.45,e.r*.74,e.color,1.45,'#34312f');A.end();
    }
    ctx.globalAlpha=1;
    const pose=ready?'idle':hit?'hit':win?'win':down?'thrust':s.y>=C.ground?'run':'fall';
    const x=s.x+(hit&&!slow?-Math.min(100,ending*226):0);
    let y=s.y;
    if(hit&&!slow)y=C.clamp(s.y-ending*430+ending**2*1400,40,C.ground);
    if(win)y=s.y+(C.ground-s.y)*Math.min(1,ending*2);
    A.begin(x,y);
    ctx.scale(unit/sx,unit/sy);
    if(win)ctx.rotate(Math.sin(ending*8)*.04);
    if(hit&&!slow)ctx.rotate(-Math.min(1.55,ending*5));
    if(s.shield||s.safe)A.bubble(0,0,57,anim);
    if(s.boost)A.oval(0,0,54+Math.sin(anim*17)*3,54,'#ffcb3933',5,'#ffdb40');
    if(s.safe)ctx.globalAlpha=.82+.18*Math.cos(anim*27);
    JetHero.draw(ctx,0,0,1.07,anim,pose,s.vy);
    A.end();
    for(let b of bursts){
      const v=b.age/b.duration;
      A.begin(b.x,Math.max(b.y-v*64,24),1+.22*Math.sin(v*3.142),-.17);
      ctx.globalAlpha=Math.min(1,(1-v)*4);
      ctx.textAlign='center';ctx.font=en?'bold 35px Ink,sans-serif':'900 29px sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#19191d';ctx.fillStyle=b.color;
      ctx.strokeText(b.text,0,0);ctx.fillText(b.text,0,0);A.end();
    }
    hud();
  }
  function advance(){
    const now=performance.now();if(popup||document.hidden){stamp=now;return}
    if(stamp)lag+=Math.min(.42,(now-stamp)/1000);
    stamp=now;while(lag>=C.stepTime&&!popup){lag-=C.stepTime;tick()}
  }
  window.ggbIsPlaying = () => !!(!ready && !popup && s.mode==='play');
  function animate(){requestAnimationFrame(animate);if(popup||document.hidden)return;advance();draw()}
  function setOn(on){
    if(popup||s.mode!=='play')return;
    if(down===on)return;
    down=on;
    if(on){
      S.unlock();freeze=0;
      if(ready){ready=false;document.body.classList.toggle('flying',true);stamp=performance.now();lag=0;S.play('start')}
      if(anim-lastBlip>.73){
        const sounds=[tr('噗！','Pffft!'),tr('噗噗！','Toot!'),tr('噗——','Prrrrt!')];
        blip(sounds[thumps++%3],s.x-65,s.y-38,'#e7fe91',.43);lastBlip=anim;
      }
    }
    S.jet(on);
  }
  const btn=(cmd,label,cls='')=>'<button data-action="'+cmd+'" class="box '+cls+'">'+label+'</button>';
  const close=()=>'<button data-action="back" class="close" aria-label="'+tr('返回','Back')+'"><svg viewBox="0 0 32 32"><path d="M5 5L27 27M5 27L27 5" stroke-width="4.6"/></svg></button>';
  const row=(...it)=>'<div class="row">'+it.join('')+'</div>';
  function impact(){
    const z={
      p:['被吸住了！','Stuck on a plunger!'],t:['弹飞了！','Boing!'],d:['天降皮搋子！','Incoming plunger!'],l:['一头栽进去了！','Plunger hat!'],b:['喜提一桶水！','Kicked the bucket!'],
      s:['强制洗头！','Free shampoo!'],k:['鸭力太大！','Quacked up!'],
      f:['吹回老家！','Blown away!'],g:['卡在管里了！','Pipe jam!'],
      m:['撞上水管了！','Pipe down!'],q:['成夹心饼了！','Squashed!']
    };
    return tr(...(z[s.hit]||z.p));
  }
  function panel(type){
    if(type==='select'&&popup!=='select'){tab=l.ch;prevPopup=popup}
    stopInputs();popup=type;overlay.hidden=false;
    const label=tr('第 '+two(l.id)+' 关','Level '+two(l.id))+' · '+tr(l.zh,l.en);
    const heading='<p class="kicker">'+label+'</p>';
    const retry=btn('retry',tr('重玩本关','Retry')),choose=btn('select',tr('选关','Levels'));
    let html='';
    if(type==='select'){
      html=close()+'<h1 id="heading">'+tr('选择关卡','Select level')+'</h1><div class="kicker">'+tr(...C.chapters[tab])+' · '+total()+' / 150 '+tr('卷','rolls')+'</div><div class="row chapters">';
      for(let i=0;i<5;i++)html+=btn('tab'+i,(i*10+1)+'–'+(i*10+10),tab===i?'primary':'');
      html+='</div><div id="grid">';
      for(let i=tab*10;i<tab*10+10;i++){
        const open=canOpen(i);
        const lock='<svg class="lock" viewBox="0 0 28 28"><path d="M5 12H22V25H5Z M9 12V7C9 1 19 1 19 7V12" stroke-width="3.2"/></svg>';
        html+='<button class="box slot '+(active===i?'current ':'')+(prefs.best[i]>=0?'complete':'')+'" aria-label="'+(i+1)+' '+tr(C.levels[i].zh,C.levels[i].en)+'" data-action="go'+i+'" '+(open?'':'disabled')+'>'+two(i+1)+'<span>'+(open?trio(prefs.best[i]):lock)+'</span></button>';
      }
      html+='</div>'+row(btn('back',tr('返回','Back')));
    }else if(type==='pause'){
      html=close()+heading+'<h1 id="heading">'+tr('暂停放屁','Hold it in!')+'</h1>'+
        '<p class="desc">'+tr('按住放屁升空，松手下落。地面可以跑，绕过障碍到达厕所就过关。每关有三卷厕纸，收不全也能继续。','Hold to fart and fly. Release to drop. Run on the floor or fly around obstacles to reach the loo. The three rolls are optional.')+'</p>'+
        '<p class="kicker">'+(mobile?tr('泡泡挡一次撞击，辣椒让你无敌冲刺。','Bubbles block a hit. Chillies let you dash through obstacles.'):tr('空格升空 · R 重试 · Esc 暂停','Space to fly · R to retry · Esc to pause'))+'</p>'+
        row(btn('resume',tr('继续','Resume'),'primary'),retry)+row(choose,btn('lang',tr('English','中文')));
    }else if(type==='hit'){
      let msg=tr('试试轻点几下，让高度保持稳定。','Tap in short bursts to stay level.');
      if('lds'.includes(s.hit))msg=tr('提早松手，从下面钻过去。','Let go a little earlier to get under it.');
      if('ptb'.includes(s.hit))msg=tr('提早按住，从上面飞过去。','Press a little earlier to fly over it.');
      html=heading+'<h1 id="heading">'+impact()+'</h1><p class="desc">'+tr('已飞完 ','Distance ')+Math.floor(s.x/l.finish*100)+'% · '+s.papers+'/3 '+tr('卷','rolls')+'<br>'+msg+'</p>'+
        row(btn('retry',tr('再来一屁','Another go'),'primary'),choose);
    }else{
      const final=active===49;
      const title=final?tr('五十关全通！','All 50 cleared!'):s.papers===3?tr('满载而归！','Fully stocked!'):tr('安全着陆！','Safe landing!');
      html=heading+'<h1 id="heading">'+title+'</h1><div class="stars">'+trio(s.papers)+'</div><p class="desc">'+tr('本关 ','This run ')+s.papers+' / 3 · '+tr('累计 ','Total ')+total()+' / 150'+tr(' 卷',' rolls')+'</p>';
      if(total()===150)html+='<p class="kicker">'+tr('全收集达成 · 厕纸自由！','All rolls collected. You’re on a roll!')+'</p>';
      html+=row(final?btn('select',tr('回去收集','Find more rolls'),'primary'):btn('next',tr('下一关','Next level'),'primary'))+row(retry,final?btn('go0',tr('从头挑战','Play again')):choose);
    }
    if(type!=='select')html+='<a class="lobby" href="/">'+tr('返回游戏大厅','Back to Good Game Boy')+'</a>';
    dialog.innerHTML=html;dialog.scrollTop=0;
    if(!mobile)dialog.querySelector('button.primary')?.focus({preventScroll:true});
  }
  function resume(){
    popup=prevPopup='';overlay.hidden=true;stamp=lag=0;
    if(!ready)freeze=.75;
    document.activeElement?.blur();
  }
  function pause(){if(!popup&&s.mode==='play')panel('pause')}
  function back(){
    if(popup==='select'&&prevPopup){const t=prevPopup;prevPopup='';panel(t)}
    else if(popup==='select'||popup==='pause')resume();
  }
  function action(code){
    S.unlock();S.play('tap');
    if(code==='retry')start(active);
    else if(code==='next')start(active+1);
    else if(code==='resume')resume();
    else if(code==='back')back();
    else if(code==='select')panel('select');
    else if(code==='lang'){
      en=!en;
      for(const st of ['localStorage','sessionStorage']){try{window[st].setItem('ggb.language.v1',en?'en':'zh');break}catch{}}
      language();draw();panel('pause');
    }
    else if(code.startsWith('tab')){tab=+code.slice(3);panel('select')}
    else if(code.startsWith('go')){let i=+code.slice(2);if(canOpen(i))start(i)}
  }
  dialog.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(b&&!b.disabled)action(b.dataset.action)});
  overlay.addEventListener('click',e=>{if(e.target===overlay)back()});
  $('level').onclick=$('levels').onclick=()=>{if(s.mode==='play')action('select')};
  $('restart').onclick=()=>action('retry');
  $('sound').onclick=()=>{S.unlock();prefs.muted=!prefs.muted;save();soundLabel();if(!prefs.muted){S.play('tap');if(down)S.jet(true)}};
  $('stop').onclick=()=>{S.unlock();S.play('tap');pause()};
  field.addEventListener('pointerdown',e=>{
    advance();
    if(finger!==null||popup||e.button!==0||s.mode!=='play')return;
    e.preventDefault();finger=e.pointerId;try{field.setPointerCapture(finger)}catch{}
    setOn(true);
  });
  function release(e){
    if(finger!==e.pointerId)return;
    advance();finger=null;
    if(!keys.size)setOn(false);
  }
  for(let k of ['pointerup','pointercancel','lostpointercapture'])field.addEventListener(k,release);
  document.addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    advance();
    if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();if(!e.repeat)popup?back():pause();return}
    if(e.code==='KeyR'&&!e.repeat){e.preventDefault();action('retry');return}
    if(popup){
      if(e.repeat&&['Space','Enter'].includes(e.code))e.preventDefault();
      if(!e.repeat&&e.code==='Space'&&popup==='hit'){e.preventDefault();start(active);keys.add(e.code);setOn(true)}
      return;
    }
    if(!['Space','ArrowUp','KeyW'].includes(e.code))return;
    e.preventDefault();if(e.repeat||s.mode!=='play')return;keys.add(e.code);setOn(true);
  });
  document.addEventListener('keyup',e=>{
    if(!keys.has(e.code))return;advance();keys.delete(e.code);if(!keys.size&&finger===null)setOn(false);
  });
  function blur(){stopInputs();if(!ready)pause()}
  window.addEventListener('blur',blur);document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()});
  let resize;
  window.addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(()=>{layout();draw()},65)});
  start(Math.min(numopen(),prefs.last));requestAnimationFrame(animate);
}
if(window.GGB)window.GGB.start({},runGasBlast);
else runGasBlast();
