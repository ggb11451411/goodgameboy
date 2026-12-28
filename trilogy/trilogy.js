'use strict';
const $=id=>document.getElementById(id)
const names=['霜钟行者','潮汐黑帆','赤线疾驰'],ids=['frostbell','blacktide','redline'],genres=['横版动作　·　弹反冒险','自由航海　·　贸易海战','山路拉力　·　改装生涯'],keys=['ggb.frostbell.v3','ggb.blacktide.1','ggb.redline.v3']
const count=o=>Object.keys(o||{}).length, filled=a=>(a||[]).filter(Boolean).length
const awards=[
 [
 ['试刃','在废墟中击败首个敌人',s=>count(s.kills)>0],
 ['守夜人','点亮两盏守夜灯',s=>count(s.lit)>=2],
 ['余响','击败霜幕城的守门人',s=>s.high>=3||s.ng>0],
 ['护符匠','在一个周目内找到三枚不同护符',s=>Object.keys(s.found||{}).filter(k=>/^r\d+$/.test(k)).length>=3],
 ['云上行者','抵达悬日庭',s=>s.high>=12||s.ng>0],
 ['最后的钟声','在旧王座作出最终选择',s=>s.clear||s.ng>0]
 ],
 [
 ['白帆初展','发现三个不同的据点',s=>s.seen?.length>=3],
 ['海上猎手','击败第一艘敌舰',s=>s.kills>0],
 ['登船队长','成功完成一次接舷战',s=>s.boards>0],
 ['同舟','招募三名船员',s=>s.crew?.length>=3],
 ['制图师','发现十二个不同的据点',s=>s.seen?.length>=12],
 ['六海传说','完成六章航海主线',s=>s.ch>=6]
 ],
 [
 ['首面方格旗','通过第一场比赛',s=>s.done>0],
 ['极限操控','在一场比赛中拿到三星',s=>Object.values(s.scores||{}).some(x=>x.stars>=3)],
 ['机械师','升级四种改装部件',s=>filled(s.parts)>=4],
 ['长途旅人','累计行驶 100 公里',s=>s.distance>=100000],
 ['穿越雪线','完成凛冬松林赛区',s=>s.done>=20],
 ['赤色地平线','拿下全部 33 场赛事',s=>s.done>=33]
 ]]
const read=(key)=>{try{return localStorage.getItem(key)}catch{return null}}
const write=(key,val)=>{try{localStorage.setItem(key,val)}catch{}}
function parse(k,d){try{return JSON.parse(read(k))??d}catch{return d}}
let active=-1,selected=0,frame=null,noticeId
let laurels=parse('ggb.trilogy.achievements.1',{})
function announce(msg,time=2400){
 clearTimeout(noticeId);$('notice').textContent=msg;$('notice').hidden=false
 noticeId=setTimeout(()=>$('notice').hidden=true,time)
}
function progress(i,s){
 if(!s)return ''
 if(i===0)return s.clear?'已通关　·　第 '+(1+s.ng)+' 周目':(s.ng>0?'第 '+(s.ng+1)+' 周目　·　':'')+'第 '+(s.level+1)+' / 18 关'
 if(i===1)return (s.ch>=6?'已通关':'第 '+(s.ch+1)+' / 6 章')+'　·　发现 '+(s.seen||[]).length+' 处'
 return (s.done>=33?'已夺冠':'已完成 '+s.done+' / 33 场')+(s.distance>=1000?'　·　'+Math.floor(s.distance/1000)+' km':'')
}
function update(i){
 const s=parse(keys[i],null);if(!s)return
 let changed=false
 awards[i].forEach((a,k)=>{if(!laurels[i+'-'+k]&&a[2](s)){laurels[i+'-'+k]=1;changed=a[0]}})
 if(changed){write('ggb.trilogy.achievements.1',JSON.stringify(laurels));if(active===i)announce('成就解锁　·　'+changed,2200)}
}
function refresh(){
 ids.forEach((id,i)=>{
  update(i)
  const s=parse(keys[i],null),card=$('games').children[i],visited=!!s&&(i!==2||s.distance>0||s.done>0)
  card.querySelector('.genre').textContent=visited?progress(i,s):genres[i]
  card.querySelector('.action').textContent=visited?'继续游戏':'开始游戏'
 })
 $('trophies').querySelector('span').textContent=count(laurels)+' / 18'
}
function openAwards(i){
 selected=i;refresh()
 Array.from($('tabs').children).forEach((b,k)=>{b.classList.toggle('selected',i===k);b.setAttribute('aria-pressed',i===k)})
 $('status').textContent=progress(i,parse(keys[i],null))||'尚未开始'
 let sum=0
 $('medals').innerHTML=awards[i].map(([name,desc],k)=>{
  const on=!!laurels[i+'-'+k];if(on)sum++
  return '<div class="badge '+(on?'won':'')+'"><svg role="img" aria-label="'+(on?'已获得':'未获得')+'"><use href="#'+(on?'won':'locked')+'"/></svg><div><strong>'+name+'</strong><p>'+desc+'</p></div></div>'
 }).join('')
 $('unlocked').textContent=sum+' / '+awards[i].length
 if(!$('awards').open)$('awards').showModal()
}
$('trophies').onclick=()=>openAwards(selected)
$('close').onclick=()=>$('awards').close()
$('awards').onclick=e=>{if(e.target===$('awards')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}}
let music=read('ggb.trilogy.music')!=='off',track=null
function setButton(){
 $('music').setAttribute('aria-pressed',music)
 $('music').title=music?'关闭游戏配乐':'开启游戏配乐'
 $('slash').style.display=music?'none':''
}
function muted(i){
 if(i===0)return read(keys[0]+'.audio')==='1'
 if(i===1)return read('ggb.blacktide.muted')==='1'
 return parse(keys[2],{})?.sound===false
}
function soundtrack(){
 if(!track)return
 if(document.hidden||!music||muted(active)){track.pause();return}
 if(track.paused)track.play().catch(()=>{})
}
function playSong(i){
 if(track){track.pause();track.removeAttribute('src');track.load();track=null}
 if(i<0||i===1)return
 track=new Audio('/trilogy/audio/'+ids[i]+'.mp3');track.loop=true;soundtrack()
}
$('music').onclick=()=>{music=!music;write('ggb.trilogy.music',music?'on':'off');setButton();announce(music?'已开启游戏配乐':'已关闭配乐，保留游戏音效')}
setButton()
if(document.fullscreenEnabled||document.webkitFullscreenEnabled){
 $('full').hidden=false
 $('full').onclick=async()=>{
 try{
 if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
 else{let el=document.documentElement;await (el.requestFullscreen||el.webkitRequestFullscreen).call(el)}
 }catch{announce('当前浏览器暂不支持全屏')}
 }
 function fs(){
 const expanded=document.fullscreenElement||document.webkitFullscreenElement
 $('full').title=expanded?'退出全屏':'全屏'
 $('fullpath').setAttribute('d',expanded?'M4 9h5V4m6 0v5h5M9 20v-5H4m16 0h-5v5':'M9 4H4v5M15 4h5v5M4 15v5h5M20 15v5h-5')
 }
 document.addEventListener('fullscreenchange',fs);document.addEventListener('webkitfullscreenchange',fs)
}
const direct=ids.indexOf(document.body.dataset.entry)
window.ggbIsPlaying=()=>{try{return frame?.contentWindow?.ggbIsPlaying?.()===true}catch{return false}}
function exitGame(){
 if(direct>=0){update(direct);location.replace('/trilogy/');return}
 if(active<0)return
 if(history.state?.viaLobby){history.back();return}
 history.replaceState(null,'',location.pathname+location.search)
 route()
}
function route(){
 const i=direct>=0?direct:ids.indexOf(location.hash.substring(1))
 if(direct<0&&i>=0){location.replace('/'+ids[i]+'/');return}
 if(active===i)return
 if($('awards').open)$('awards').close()
 $('notice').hidden=true
 if(active>=0)update(active)
 if(frame){frame.remove();frame=null}
 active=i;playSong(i)
 $('lobby').hidden=i>=0;$('stage').hidden=i<0
 document.title=i<0?'GGB · 游戏合集':names[i]+' · GGB'
 if(i<0){refresh();$('games').children[selected].focus({preventScroll:true});return}
 selected=i
 let loader=$('loading');loader.style.opacity=1;loader.hidden=false
 loader.querySelector('strong').textContent=names[i]
 const f=document.createElement('iframe');frame=f
 f.title=names[i];f.allow='autoplay; fullscreen; gamepad';f.setAttribute('allowfullscreen','')
 f.onload=()=>{
  if(f!==frame)return
  f.focus();f.contentWindow.focus()
  try{
   f.contentWindow.addEventListener('pointerdown',soundtrack,true)
   f.contentWindow.addEventListener('keydown',ev=>{if(ev.key==='F8'){ev.preventDefault();$('music').click();soundtrack()}else if(track?.paused)soundtrack()},true)
  }catch{}
  loader.style.opacity=0
  setTimeout(()=>{if(f===frame)loader.hidden=true},280)
 }
 f.src='/trilogy/'+ids[i]+'.html';$('stage').append(f)
}
ids.forEach((id,i)=>{
 let b=document.createElement('button');b.className='game'
 b.innerHTML='<img loading="lazy" alt="" draggable="false" src="/trilogy/art/cover-'+i+'.webp"><span class="copy"><span class="kicker">'+id.toUpperCase()+'</span><span class="name">'+names[i]+'</span><span class="genre"></span><span class="launch"><svg><use href="#play"/></svg><span class="action"></span></span></span>'
 b.onclick=()=>{location.href='/'+id+'/'}
 b.onfocus=()=>selected=i
 $('games').appendChild(b)
 const tab=document.createElement('button');tab.textContent=names[i];tab.onclick=()=>openAwards(i);$('tabs').appendChild(tab)
})
addEventListener('popstate',route)
addEventListener('hashchange',route)
addEventListener('message',e=>{if(frame&&e.source===frame.contentWindow&&e.data==='ggb:exit')exitGame()})
addEventListener('storage',e=>{
 if(active<0)refresh()
 else{if(e.key===keys[active])update(active);soundtrack()}
})
addEventListener('pagehide',()=>{track?.pause();if(active>=0)update(active)})
addEventListener('pageshow',()=>{if(active<0)refresh();else soundtrack()})
document.addEventListener('visibilitychange',soundtrack)
addEventListener('keydown',e=>{
 if(active!==-1||$('awards').open||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key==='ArrowLeft'||e.key==='ArrowUp'||e.key==='ArrowRight'||e.key==='ArrowDown'){
 e.preventDefault();let v=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1
 $('games').children[document.activeElement.classList.contains('game')?(selected+v+3)%3:0].focus()
 }
 if(['1','2','3'].includes(e.key)&&!e.repeat)$('games').children[+e.key-1].click()
})
if(direct>=0){$('lobby').hidden=true}
refresh();route()
