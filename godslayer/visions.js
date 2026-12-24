'use strict';
const Cinema=(()=>{
 let film=null,returnTo=null,weapon;
 const images={},scores={};
 function poster(id){
  const [file,row]=Lantern.index(id);
  return 'style="background-image:url('+file+'.webp);background-size:'+(id===1?'200% 300%':'300% 400%')+';background-position:0 '+row*100/3+'%"'
 }
 function load(id){
  let [key]=Lantern.index(id);
  if(!images[key]){
   const im=new Image();
   images[key]=new Promise(done=>{
    im.onload=()=>done(im);im.onerror=()=>{delete images[key];done(null)};im.src=key+'.webp'
   })
  }
  return images[key]
 }
 function warm(id){
  load(id);
  let cue=vignettes[id].cue;
  if(!db.sound||!audio||scores[cue]||typeof fetch!=='function')return;
  scores[cue]=fetch('vesper'+cue+'.mp3').then(r=>r.arrayBuffer()).then(a=>audio.decodeAudioData(a)).catch(()=>{delete scores[cue];return null})
 }
 function hush(f){
  if(!f.track)return;
  const {src,vol}=f.track,now=audio.currentTime;
  vol.gain.cancelScheduledValues(now);vol.gain.setTargetAtTime(0,now,.035);src.stop(now+.15);f.track=null
 }
 async function sing(f){
  if(!db.sound||!audio||!f?.ready)return;
  const buffer=await scores[vignettes[f.id].cue];
  if(!buffer||film!==f||f.paused||f.track||f.time>f.length-.24)return;
  let src=audio.createBufferSource(),vol=audio.createGain(),now=audio.currentTime,left=f.length-f.time;
  src.buffer=buffer;src.connect(vol);vol.connect(audio.destination);
  vol.gain.value=0;vol.gain.linearRampToValueAtTime(.83,now+.11);
  vol.gain.setValueAtTime(.83,now+Math.max(.11,left-.52));vol.gain.linearRampToValueAtTime(0,now+left);
  src.start(now,(f.post?16:0)+f.time,left);f.track={src,vol,start:now-f.time}
 }
 function caption(id,post,t,v){
  const m=vignettes[id];
  return L(!post?m.before[Math.min(3,Math.floor(t/4))]:t<4?m.after:m.end[v]||m.end[0])
 }
 function present(f){
  let t=f.time,g=f.g;
  Lantern.paint(g,f.id,f.post,t,f.v,f.image);
  const a=$('intertitle'),b=caption(f.id,f.post,t,f.v);
  if(a.textContent!==b)a.textContent=b;
  a.style.opacity=Math.min(1,t%4*5,(4-t%4)*4);
  $('meter').style.transform='scaleX('+t/f.length+')'
 }
 function play(id,post,next,v=0){
  warm(id);
  page('film',()=>'<div class="proscenium"><div class="filmBar">'+
    '<div>'+small(L(post?'余音|AFTER':'前奏|BEFORE'))+'<b>'+L(bosses[id][0])+'</b></div>'+
    btn(L('跳过|Skip')+icon('next'),skip,'skip')+'</div>'+
    '<canvas width="384" height="192" id="lantern"></canvas><div class="filmLine"><i id="meter"></i></div>'+
    '<p aria-live="polite" id="intertitle">'+L('…|…')+'</p>'+
    '<div class="reelTools">'+btn('↺',()=>{const f=film;if(f){hush(f);f.time=0;f.frame=-1;f.last=0;sing(f)}},'rewind',false,'aria-label="'+L('重播|Replay')+'"')+
     btn('<span id="playState">'+L('暂停|Pause')+'</span>',toggle,'playState')+
     btn('<span id="speaker">'+icon(db.sound?'sound':'mute')+'</span>',()=>{sound();$('speaker').innerHTML=icon(db.sound?'sound':'mute');warm(id);if(db.sound)sing(film);else hush(film)},'rewind',false,'aria-label="Audio"')+'</div></div>','theatre');
  let c=$('lantern');c.width=384;c.height=192;
  const f=film={id,post,v,next,g:c.getContext('2d'),time:0,last:0,wait:0,length:post?8:16,paused:false,ready:false,frame:-1};
  load(id).then(img=>{if(film===f){f.image=img;f.ready=true;f.frame=-1;sing(f)}});
  function advance(stamp){
   if(film!==f)return;
   if(!f.ready){f.wait||=stamp;if(stamp-f.wait>3800){f.ready=true;sing(f)}}
   if(f.ready&&!f.paused){
    // The score keeps playing through a missed frame. Match it, or use
    // the full display interval while muted. Pause resets both origins.
    if(f.track&&audio.state==='running')f.time=Math.max(0,audio.currentTime-f.track.start);
    else if(f.last)f.time+=(stamp-f.last)/1000;
    f.last=stamp;
    if(f.time>=f.length){skip();return}
    const frame=Math.floor(f.time*15);
    if(f.frame!==frame){f.frame=frame;present(f)}
   }
   requestAnimationFrame(advance)
  }
  requestAnimationFrame(advance)
 }
 function skip(){
  const f=film;if(!f)return;
  film=null;hush(f);f.next()
 }
 function toggle(){
  if(!film)return;
  film.paused=!film.paused;film.last=0;
  $('playState').textContent=L(film.paused?'继续|Play':'暂停|Pause');
  if(film.paused)hush(film);else{audioStart();sing(film)}
 }
 function suspend(){if(film&&!film.paused)toggle()}
 function keys(e){
  if(e.repeat)return;
  if(e.code==='Escape'){e.preventDefault();skip()}
  if(e.code==='Space'&&e.target?.tagName!=='BUTTON'){e.preventDefault();toggle()}
 }
 function library(){
  page('reels',()=>head(L('守门者残影|Keeper memories'),'GODSLAYER   /   XIII',journal)+
   para(L('任选一场试战。可单独观看战前与战后片段，未遇见的守门者含剧透。|Rehearse a duel or watch a scene. Unseen keepers contain spoilers.'))+
   deck(vignettes.map((m,i)=>btn('<div class="still" '+poster(i)+'></div><div>'+small((i===12?'✦':String(i+1).padStart(2,'0'))+' · '+L(m.title))+title(L(bosses[i][0]))+
    (db.entries.includes(i)?'<i>◆</i>':'')+'</div>',()=>show(i),'reelCard')))+footer(backBtn(home)))
 }
 function show(id){
  const m=vignettes[id],played=db.fates?.[id];
  weapon??=db.weapon;
  warm(id);
  page('projection',()=>head(L(bosses[id][0]),L('残影|MEMORY')+'   /   '+L(m.title),home)+
   '<div class="still front" '+poster(id)+'></div>'+
   '<div class="filmQuote">'+L(id===1?m.trail[1]:m.before[0])+'</div>'+
   '<div class="rehearse">'+btn(icon(weapon)+L(arms[weapon][0])+' ↻',()=>{weapon=(weapon+1)%arms.length;show(id)})+
   goBtn(L('试战|Rehearse'),()=>practice(id))+'</div>'+
   para(L('独立试战含战前与战后演出，不改征途存档。|Includes both scenes. Your journey save is untouched.'))+
   '<div class="clips">'+btn(L('看战前|Opening')+' · 16s',()=>play(id,false,()=>show(id)))+
   btn(L('看战后|Aftermath')+' · 8s',()=>outcomes(id,played))+'</div>'+
   footer(btn(icon('book')+L('全部残影|All memories')+' · 13',library)+btn(L('回到祭坛|Home'),home)),'narrow projection')
 }
 function outcomes(id,played){
  let v=vignettes[id];
  page('reveal',()=>head(L(v.title),L('战后演出 · 含剧透|AFTERMATH · SPOILERS'),()=>show(id))+
   v.end.map((s,j)=>btn(small((j===played?'◆ ':'')+L(['余音 一|Aftermath I','余音 二|Aftermath II','余音 三|Aftermath III'][j]))+
   '<span>'+L(s)+'</span>'+icon('next'),()=>play(id,true,()=>outcomes(id,played),j),'variant')).join('')+
   footer(backBtn(()=>show(id))),'narrow')
 }
 // Rehearsal runs in an isolated copy of the account. save() is gated for
 // its entire lifetime, including pauses, sound toggles and interrupted films.
 function practice(id){
  if(rehearsal)return;
  returnTo={db,R,Z,S,hero,id};rehearsal=true;db=clone(db);
  db.weapon=weapon;db.form=0;db.heat=0;newRun();
  const d=id===12?29:3+4*id;
  Object.assign(R,{depth:d,task:0,waves:1,risk:false,bid:id,style:0,max:145+d*2,hp:145+d*2,shield:20,lives:1,
   speed:Math.min(.5,d*.014),str:d*.058,skill:.1+d*.048,crit:.16+d*.009,haste:Math.min(.35,d*.01),u:45});
  Z=d>>3;S=d%8;hero=arms[R.w];
  page('duelGate',()=>center(L(bosses[id][0]),L('独立试战|REHEARSAL'),L(hero[0]))+
   '<div class="still front" '+poster(id)+'></div>'+
   para(L(bosses[id][4]))+block(title(L('第二阶段|Phase II'))+para(L(wardBook[id][1])))+
   '<details><summary>'+L('操作|Controls')+'</summary>'+guide()+'</details>'+
   footer(backBtn(leave)+goBtn(L('推开大门|Enter'),()=>play(id,false,enter))),'narrow projection')
 }
 function leave(){
  if(!returnTo)return;
  let id=returnTo.id;({db,R,Z,S,hero}=returnTo);rehearsal=false;returnTo=null;
  if(master)master.gain.value=db.sound?.46:0;
  show(id)
 }
 function stop(){
  page('pause',()=>center(L(bosses[R.bid][0]),L('试战暂停|REHEARSAL PAUSED'))+
   para(L(wardBook[R.bid][1]))+footer(btn(L('退出试战|Leave'),leave)+goBtn(L('继续|Resume'),battle)),'narrow',true)
 }
 function conclude(win){
  const id=R.bid,v=boss?.outcome||0;
  const done=()=>page('duelEnd',()=>center(L(bosses[id][0]),L(win?'余音|AFTERMATH':'试战 · 火熄|REHEARSAL · FALLEN'))+
   '<div class="still front" '+poster(id)+'></div>'+
   '<div class="filmQuote">'+L(win?vignettes[id].trace[v]:wardBook[id][1])+'</div>'+
   para(scoreTime(R.seconds)+'　·　'+L('弹反 |Parries ')+R.parries+'　·　'+L('破架 |Breaks ')+R.breaks)+
   footer(btn(L('退出试战|Leave'),leave)+goBtn(L('再战|Retry'),()=>{leave();practice(id)})),'narrow projection');
  if(win)play(id,true,done,v);else done()
 }
 return {warm,play,caption,skip,keys,suspend,library,show,leave,stop,conclude}
})();
