import {names,station,adjust,done,display,hintMove} from './wire.js?v=relay2'
import {rng,shuffled,clamp,tone,pad} from '../duet/core.js?v=relay2'
const pair=s=>s.split('|').map(x=>x.split('/'))
const kinds=pair('字盘/Codebook|街区/Street grid|配电/Switchboard|辨认/Lineup|相位/Phase lock|短波/Pulses|跳线/Patch bay')
const classic=['015','135','230','412','053','315','624','164','250','542','623','154','032','415','642','056','364','521','403','256','4036','3162','5423','0651','1234','3562','1436','2064','3512','6245']
export const routes=['0MW', 'D1R', 'P2L', 'W4H', 'T5M', 'R3P', 'L6D', 'M1H', 'R3T', 'W4P', 'H0D', 'L1M', 'D3T', 'W2R', 'H6P', 'T0L', 'R4M', 'D5W', 'P2H', 'M6L', '3T0D', '5L1H', '2W6R', '1P4M', '0T3H', '6D2R', '5W4L', '1M3T', '6P0D', '2H5W']
const route=s=>s.relay===2?routes[s.n]:classic[s.n]
export function linked(s){
 const k=route(s)[s.r]
 if(!names[k])return null
 const seen=routes.slice(0,s.n).join('').split(k).length-1
 return station(k,seen)
}
const rules=pair('把搭档发来的字母逐个查表，输入对应数字。/Look up each received letter. Enter its number in order.|从圆点出发，按箭头走，每步记下落点的数字。起点不算。/Start at the dot. Enter each number you land on. Skip the start.|点方块同时翻转它和上下左右邻格。点亮与来电相同的图案。/Tap to flip a light and its four neighbours. Match the received pattern.|逐条检查搭档给的特征，找出唯一符合的证件号。/Select the single ID that matches all the received traits.|点表盘使它加一，右侧相邻表也加一。按来电从左往右对准。/Tap to advance a dial and its right neighbour. Match the message from left to right.|用短点与长划查表，依次输入各组信号的数字。/Decode each group of dots and dashes using the key below.|每行任选一个端子，使各列最下方的总数与来电一致。/Choose one contact per row so the column sums match the message.')
export const meta={
 edition:2,id:'zero-hour',name:['零点密电','Zero Hour'],type:['双人谍报解谜','Co-op espionage'],per:5,
 tag:['你手里有密码本，另一头有拦截到的信号。两座电台，三十份卷宗，查出谁在借失踪者的声音发报。','Two operators. Thirty intercepts. Someone is broadcasting in the voices of the missing.'],
 roles:pair('北站 · 07/North · 07|南站 · 13/South · 13'),
 chapters:pair('静噪/Static|盲区/Blind spot|第九人/The ninth|回声室/Echo chamber|赝品/Counterfeit|最后的呼号/Sign-off'),
 levels:pair('陌生呼号/Stranger|路灯/Street lamps|断路器/Breaker|慢一小时/Lost hour|第四段录音/Tape four|反方向列车/Return train|总机房/Exchange|隔离区/Quarantine|门禁/Keycard|午夜班/Night shift|无名信封/Envelope|地下街/Underpass|无人在场/No witnesses|假表/Dead watch|第九席/Seat nine|不速之客/Intruder|镜室/Mirrors|夜雾/Fog|相位差/Offset|跨线/Crosstalk|替身/Stand-in|无声证词/Silence|撞频/Collision|红灯/Red light|被划掉的名字/Erased|广播前夕/Going live|清空磁带/Erase|送信人/Courier|城外/Outskirts|零点/Zero hour'),
 story:pair('23 时 10 分，北站收到一封来自废弃哨所的电报。发报员三年前死于雪崩。/At 23.10 North hears an abandoned outpost. Its operator died three winters ago.|发报员的旧值班表指向一条从未出现在地图上的铁路线。/His old watch log marks a railway absent from every map.|八张车票，九次检票。一名无脸乘客带走了所有人的声音。/Eight tickets. Nine punches. A faceless passenger carries the voices away.|地下室有两部收音机。左边播报昨天，右边播报明天。/Two radios in the cellar. One plays yesterday. The other plays tomorrow.|明天的广播说南站将于零点爆炸。发出疏散令的人却是你。/Tomorrow’s news reports a blast at South. The evacuation order is in your voice.|你们各拿到一半原始录音。把它们拼起来，让全城听见真相。/You each hold half of the original tape. Reassemble it and let the city hear.'),
 first:[['联动时操作金色一侧，独立题记得先发报给南站。','Use the gold controls. Transmit clues on separate boards.'],['联动时操作蓝色一侧，独立题记得先发报给北站。','Use the blue controls. Transmit clues on separate boards.']],
 help:[
 [['联动仪表','Shared instruments'],['北站与南站分别掌握部分控制权。按各自的提示操作同一块仪表，信号变绿后两人都按核对。同机模式点交换电台。','Each station has different controls on the same instrument. When aligned, both must confirm. Use Swap station for local play.']],
 [['交换情报','Exchange clues'],['上方是搭档需要的线索。按「发报」传过去，也可以直接读给对方。下方收到的内容才与自己的面板对应。','Transmit the top strip or read it to your partner. The incoming strip is the one for your own panel.']],
 [['核对','Check'],['数字题依次点数字。配电、证件、表盘和端子题直接点面板。按核对后正确的一方会锁定，另一方可以继续。','Enter digits or operate the board directly. Check to lock a correct answer. The other station can keep working.']],
 [['破局','Stuck?'],['提示会指出下一步。配电题按提示后，按标出的顺序点即可。重置只清除你这一侧。','Hint reveals the next move. On a switchboard follow the indicated presses. Reset only affects your panel.']]
 ],
 ending:['整座城第一次听到雪崩当晚的求救。没有爆炸。第九人打开车厢，送八名失踪者回家。','The city hears the original distress call. No bomb goes off. The ninth passenger unlocks the train and eight missing people step out.']
}
const evidence=pair('死者发报总会多按一下。今晚也一样。/His signature extra tap is still there.|第二盏路灯下有一张湿车票。/A wet ticket lies under the second lamp.|线路直通三年前废弃的信号楼。/The line leads to the old signal box.|站钟比腕表慢了整整一小时。/The station clock is an hour slow.|带尾藏着一声汽笛。/A train whistle hides after the leader tape.|列车从雪崩现场开回来了。/The train returned from the avalanche.|总机抹掉了当晚的通话记录。/Someone erased that night’s call log.|铁门背后仍有人换班。/Someone still changes shifts behind the iron door.|门卫的证件照是两个人拼的。/The guard’s ID combines two faces.|末班车里亮着八盏阅读灯。/Eight reading lights glow on the last train.|信封里有九道指纹。/Nine prints on the envelope.|地下街的招牌都是车站的名字。/Every shop is named after a station.|监控每隔九秒就重复一次。/The camera loops every nine seconds.|钟壳里有一盘微型磁带。/A miniature tape inside the clock.|第九名乘客是调度员。/The ninth passenger is the dispatcher.|有人先你们一步打开了暗门。/Someone else opened the hidden door.|玻璃后面是一间录音棚。/Behind the mirror is a recording booth.|气象录音盖住了人声。/A weather report masks the voices.|倒放的求救信号来自列车。/A reversed distress call comes from the train.|南北两站的播报源是同一台机器。/Both stations use one tape deck.|播音员的声音是剪出来的。/The announcer is a splice.|录音里听得见八个人的呼吸。/Eight people breathe on the tape.|爆炸声取自旧电影。/The explosion came from an old film.|疏散路线会把人群引到隧道。/The evacuation leads into the tunnel.|调度员拒绝签署死亡报告。/The dispatcher refused to certify the deaths.|有人要趁疏散转移证人。/Someone plans to move the witnesses.|空白段里还留着底噪。/The blank tape still has a hum.|送信人带回了列车钥匙。/The courier returns with a train key.|城外隧道传来敲门声。/Knocking comes from the tunnel.|载波稳定，原始录音开始全城播放。/Carrier stable. The original tape goes on air.')
export const brief=n=>[0,1].map(j=>Array.from(routes[n],c=>(names[c]||kinds[+c])[j]).join(' · '))
export const summary=s=>[evidence[s.n][0]+'　误报 '+s.errors+' · 提示 '+s.hints,evidence[s.n][1]+'　Errors '+s.errors+' · Hints '+s.hints]
const digits='123456789',abc='ABCDEFGHJ',glyphs='♠♣♦★●▲◆✚',seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const flip=(arr,j,size)=>arr.map((v,k)=>Math.abs(j%size-k%size)+Math.abs(Math.floor(j/size)-Math.floor(k/size))<=1?1-v:v)
const same=(a,b)=>a.join(',')===b.join(',')
export function puzzle(n,r,i,relay=2){
 const kind=+(relay===2?routes:classic)[n][r],chapter=Math.floor(n/5),random=rng(9521+n*42713+r*197+i*249023),int=n=>Math.floor(random()*n),mix=a=>shuffled([...a],random)
 let length=4+Math.floor(chapter/2),size=0,key=[],clue='',target=[],init=[],path=[]
 if(kind===0||kind===5){
  key=mix(digits)
  const letters=kind===0?[...abc]:seq(9,j=>(j+1).toString(2).padStart(4,'0').replaceAll('0','·').replaceAll('1','–'))
  const idx=seq(length,()=>int(9));target=idx.map(j=>+key[j]);clue=idx.map(j=>letters[j]).join('  ')
  key=key.map((v,j)=>[letters[j],v])
 }else if(kind===1){
  size=chapter>=3?5:4
  key=seq(size*size,()=>1+int(9))
  let p=int(key.length);path.push(p)
  for(let j=0;j<length+1;j++){
   let [dir,mark]=mix([[1,'→'],[-1,'←'],[size,'↓'],[-size,'↑']]).find(([d])=>p+d>=0&&p+d<key.length&&Math.abs(p%size-(p+d)%size)<=1&&p+d!==path.at(-2))
   p+=dir;clue+=mark+' ';path.push(p);target.push(key[p])
  }
 }else if(kind===2){
  size=chapter>=3?4:3
  init=seq(size*size,()=>int(2))
  path=mix(init.keys()).slice(0,3+chapter)
  target=path.reduce((a,p)=>flip(a,p,size),init)
  if(same(target,init)){path=[0,1,2];target=path.reduce((a,p)=>flip(a,p,size),init)}
  clue=seq(size,j=>target.slice(j*size,j*size+size).map(k=>k?'■':'□').join(' ')).join('\n')
 }else if(kind===3){
  size=chapter>2?3:2
  const ids=mix(seq(27,j=>j)).slice(0,size*3)
  key=ids.map((j,k)=>[101+11*k+int(10),abc[j%3],glyphs[3+Math.floor(j/3)%3],1+Math.floor(j/9)])
  const index=int(key.length),q=key[index];target=[q[0]]
  clue=q[1]+'   '+q[2]+'   '+q[3]
 }else if(kind===4){
  size=chapter>=3?5:4;init=seq(size,()=>int(8));target=seq(size,()=>int(8))
  if(same(init,target))target[0]=(target[0]+1)%8
  clue=target.join('  ')
 }else{
  size=3;key=seq(4+Math.floor(chapter/2),()=>1+int(8))
  path=key.map(()=>int(3));init=key.map(()=>-1)
  target=sums({key},path);clue=target.map((n,k)=>abc[k]+' '+pad(n)).join('　')
 }
 return {kind,key,init,size,target,path,clue}
}
function sums(q,a){return seq(3,k=>a.reduce((sum,j,l)=>sum+(k===j?q.key[l]:0),0))}
function board(s,i){
 const d=linked(s),q=d||puzzle(s.n,s.r,i,s.relay||1)
 return {a:d?[]:q.init.slice(),ok:false,sent:false,hint:0,err:0,press:[]}
}
export function make(n){
 const s={n,r:0,relay:2,errors:0,hints:0,result:0}
 prepare(s);return s
}
function prepare(s){
 s.b=[board(s,0),board(s,1)]
 s.dial=linked(s)?.initial.slice()||[]
}
function confirm(s,b){
 b.ok=true
 if(s.b.every(x=>x.ok)){
  if(++s.r===route(s).length)s.result=1
  else prepare(s)
 }
}
function joint(s,d,i,op,k){
 const b=s.b[i]
 if(op==='hint'){b.hint++;s.hints++;return}
 if(op==='send'){b.sent=true;return}
 if(op==='check'){
   if(done(d,s.dial))confirm(s,b)
   else{b.err++;s.errors++}
   return
 }
 if(s.b.some(x=>x.ok))return
 if(op==='clear'){s.dial=d.initial.slice();return}
 if(op==='tap'&&Number.isInteger(k))s.dial=adjust(d,s.dial,i,k)

}
export function solve(q,b){
 if(q.kind===2)return [...new Set([...q.path,...b.press])].filter(p=>Number(q.path.includes(p))^Number(b.press.includes(p)))
 if(q.kind===6)return q.path
 if(q.kind===4){
  const v=b.a.slice(),steps=[]
  for(let j=0;j<q.size;j++)while(v[j]!==q.target[j]){
   v[j]=(v[j]+1)%8;if(j+1<v.length)v[j+1]=(v[j+1]+1)%8;steps.push(j)
  }
  return steps
 }
 return q.target
}
export function action(s,i,[op,k,r]){
 if(s.result||r!==s.r)return
 const d=linked(s);if(d)return joint(s,d,i,op,k)
 const b=s.b[i],q=puzzle(s.n,s.r,i,s.relay||1)
 if(op==='send'){b.sent=true;return}
 if(b.ok)return
 if(op==='clear'){const {sent,err}=b;s.b[i]={...board(s,i),sent,err};return}
 if(op==='hint'){b.hint++;s.hints++;return}
 if(op==='check'){
  if(!same(q.kind===6?sums(q,b.a):b.a,q.target)||q.kind===6&&b.a.includes(-1)){s.errors++;b.err++;return}
  confirm(s,b)
  return
 }
 if(op==='back'){if([0,1,5].includes(q.kind))b.a.pop();return}
 if(op!=='tap'||!Number.isInteger(k)||k<0)return
 if(q.kind===2&&k<b.a.length){
  b.a=flip(b.a,k,q.size)
  b.press=b.press.includes(k)?b.press.filter(x=>x!==k):[...b.press,k]
 }else if(q.kind===4&&k<q.size){
  b.a[k]=(b.a[k]+1)%8;if(k+1<q.size)b.a[k+1]=(b.a[k+1]+1)%8
 }else if(q.kind===6&&k<q.key.length*3)b.a[Math.floor(k/3)]=k%3
 else if(q.kind===3&&k<q.key.length)b.a=[q.key[k][0]]
 else if([0,1,5].includes(q.kind)&&k>0&&k<=9&&b.a.length<q.target.length)b.a.push(k)
}

function instrument(q,b,t){
 const clean=v=>String(v).padStart(2,'0')
 const panel=(k,label,on=false,cls='')=>`<button data-tap="${k}" class="${on?'lit ':''}${cls}">${label}</button>`
 const board=(n,str,cls='')=>`<div class="bank ${cls}" style="--cols:${n}">${str}</div>`
 const answer=()=>`<div class="display">${seq(q.target.length,k=>b.a[k]||'·').join(' ')}</div>`
 if(q.kind===0||q.kind===5)return answer()+board(3,q.key.map(([a,v])=>panel(v,`<em>${a}</em><b>${v}</b>`)).join(''),q.kind===5?'morse':'')
 if(q.kind===1)return answer()+board(q.size,q.key.map((v,k)=>panel(v,(k===q.path[0]?'● ':'')+v,k===q.path[0])).join(''),'gridmap')
 if(q.kind===2)return board(q.size,b.a.map((v,j)=>panel(j,v?'■':'□',v)).join(''),'breaker')
 if(q.kind===3)return board(q.size,q.key.map(([id,a,c,d],k)=>panel(k,`<em>№ ${id}</em><b>${a} ${c} ${d}</b>`,b.a[0]===id)).join(''),'badge')
 if(q.kind===4)return board(q.size,b.a.map((v,k)=>panel(k,`<i style="--angle:${v*45}deg"></i><b>${v}</b>`)).join(''),'knobs')
 const current=sums(q,b.a)
 return board(3,[...current.map((v,k)=>`<b>${abc[k]} · ${clean(v)}</b>`),...q.key.flatMap((v,j)=>seq(3,k=>panel(j*3+k,(b.a[j]===k?'● ':'○ ')+v,b.a[j]===k)))].join(''),'patch')
}
function hint(q,b,t){
 const vals=solve(q,b)
 if(q.kind===4||q.kind===2){
  if(!vals.length)return t('现在核对。','Check now.')
  return q.kind===4?t('按第 '+(vals[0]+1)+' 个表盘','Tap dial '+(vals[0]+1)):t('按第 '+(Math.floor(vals[0]/q.size)+1)+' 行、第 '+(vals[0]%q.size+1)+' 格','Press row '+(Math.floor(vals[0]/q.size)+1)+', column '+(vals[0]%q.size+1))
 }
 if(q.kind===6)return t('依行接线 ','Patch in order ')+vals.slice(0,b.hint).map(v=>abc[v]).join(' ')
 return t('正确开头 ','Starts with ')+q.target.slice(0,b.hint).join(' ')
}
export function mount({$,t,side:i,local,swap,send,get,toast}){
 $('board').innerHTML=`<div class="receiver"><div class="meter"><span>RX &nbsp; ${i?'13':'07'}</span><i></i><span>kHz</span></div>
 <div class="strip"><div><small>${t('截获 · 发给对方','FOR PARTNER')}</small><strong id="out"></strong></div><button id="transmit"></button></div>
 <div class="strip incoming"><div><small>${t('来电 · 你的线索','YOUR MESSAGE')}</small><strong id="in"></strong></div><div id="lamp"></div></div>
 <div id="device"></div></div>`
 $('side').innerHTML=`<div class="me" id="line"></div><div id="manual"></div>
 <div class="actions"><button id="check" class="main">${t('核对','Check')}</button><button id="clear"></button><button id="hint">${t('提示','Hint')}</button><button id="swap">${local?t('交换电台','Swap station'):t('再次发报','Send again')}</button></div>
 <div class="rule desk">${t('先发送上面一条，再根据下面收到的内容操作。两台都通过才能解锁下一段。','Send the top strip. Solve using the bottom one. Both stations must check in.')}</div>`
 let round=-1,err=0,sent=false,ok=false,last='',hintCount=0
 function op(name,v=0){send(name,v,round)}
 $('transmit').onclick=()=>{op('send');for(let j=0;j<5;j++)tone(740,.05+j%2*.09,'sine',.045,1,j*.13)}
 $('check').onclick=()=>op('check')
 $('hint').onclick=()=>op('hint')
 $('swap').onclick=()=>local?swap():$('transmit').click()
 $('device').onclick=e=>{const b=e.target.closest('[data-tap]');if(!b)return;op('tap',+b.dataset.tap);tone(310+Number(b.dataset.tap)*22,.11,'triangle',.055,.95)}
 function draw(s){
  const b=s.b[i],a=s.b[1-i],key=[s.r,s.dial,b.a,b.hint,b.err,b.sent,b.ok,a.ok,a.sent].join('|')
  if(last===key)return
  last=key
  if(s.r!==round){
   if(round>=0){tone(660,.15);tone(880,.16,'sine',.05,.97,.17)}
   round=s.r;err=hintCount=0;ok=sent=false
  }
  const d=linked(s),box=$('device').parentElement
  box.classList.toggle('coupled',!!d)
  $('side').querySelector('.desk').hidden=!!d
  $('transmit').disabled=false
  $('swap').hidden=!local&&!!d&&!['D','T'].includes(d.type)
  $('out').parentElement.querySelector('small').textContent=d?t('联动仪表','LINKED'):t('截获 · 发给对方','FOR PARTNER')
  $('in').parentElement.querySelector('small').textContent=d?t('远端','REMOTE'):t('来电 · 你的线索','YOUR MESSAGE')
  if(d){
    const v=display(d,s.dial,i,t),okBoth=done(d,s.dial)
    const intel=d.type==='T'||d.type==='D'
    box.dataset.panel=d.type;box.dataset.seat=String(i)
    $('out').textContent=v.clue
    $('in').textContent=okBoth?t('已对准，请双方核对','Aligned. Both confirm.'):intel&&a.sent?display(d,s.dial,1-i,t).clue:t(meta.roles[1-i])+'  /  '+(intel?t('等待线索','Awaiting clue'):t('已连接','Linked'))
    $('transmit').textContent=intel?(b.sent?t('已发送','Sent'):t('发线索','Share')):t('联动','SYNC')
    $('transmit').disabled=!intel||b.sent
    $('transmit').className=intel&&!b.sent?'main':''
    $('lamp').textContent=a.ok?'✓':'●'
    $('line').textContent=pad(round+1)+' / '+pad(route(s).length)+'  '+t(names[d.type])+' · '+t(meta.roles[i])
    $('manual').textContent=b.ok?t('已确认，等待另一站核对。','Confirmed. Waiting for partner.'):v.rule
    $('device').innerHTML=v.body
    $('device').classList.toggle('locked',b.ok||a.ok)
    $('check').disabled=$('hint').disabled=b.ok
    $('check').classList.toggle('aligned',okBoth)
    $('clear').disabled=b.ok||a.ok
    $('clear').textContent=t('双方复位','Reset both')
    $('clear').onclick=()=>op('clear')
    if(b.err>err){tone(145,.19);toast(t('还没对准，试试提示。','Not aligned. Try a hint.'))}
    if(b.hint>hintCount)toast(hintMove(d,s.dial,t))
    if(okBoth&&!ok){tone(493,.15);tone(739,.31,'sine',.04,.94,.13)}
    ok=okBoth;err=b.err;hintCount=b.hint
    return
  }
  $('check').classList.remove('aligned')
  const q=puzzle(s.n,round,i,s.relay||1),other=puzzle(s.n,round,1-i,s.relay||1)
  $('out').textContent=other.clue
  $('transmit').textContent=b.sent?t('已发报','Sent'):t('发报','Send')
  $('transmit').className=b.sent?'':'main'
  $('in').textContent=a.sent?q.clue:t('等待对方按「发报」','Awaiting transmission')
  $('lamp').textContent=a.ok?'✓':a.sent?'●':'○'
  $('line').textContent=pad(round+1)+' / '+pad(route(s).length)+'　'+t(kinds[q.kind])+' · '+t(meta.roles[i])
  $('manual').textContent=b.ok?t('本站通过，等待搭档。','Verified. Waiting for your partner.'):t(rules[q.kind])
  $('device').innerHTML=instrument(q,b,t)
  $('device').classList.toggle('locked',b.ok)
  $('check').disabled=$('hint').disabled=$('clear').disabled=b.ok
  const back=[0,1,5].includes(q.kind)
  $('clear').onclick=()=>op(back?'back':'clear')
  $('clear').textContent=back?t('退格','Delete'):t('复位','Reset')
  if(b.err>err){tone(140,.27,'square',.025,.72);toast(t('校验失败，再核对一次线索。','Mismatch. Recheck your clue.'))}
  if(b.hint>hintCount)toast(hint(q,b,t))
  if(b.ok&&!ok)tone(690,.26)
  if(a.sent&&!sent)tone(1050,.21,'sine',.04,1)
  err=b.err;sent=a.sent;ok=b.ok;hintCount=b.hint
 }
 return {draw}
}
