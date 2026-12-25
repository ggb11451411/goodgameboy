'use strict'
const stage=html=>$('stage').innerHTML=html
const board=(n,fn,extra=id)=>'<div class="board '+extra+'" style="--n:'+n+'">'+seq(n*n,i=>fn(i)).join('')+'</div>'
function cell(i,text='',cls='',style=''){return '<button data-do="act" data-val="'+i+'" class="'+cls+'" aria-label="'+(i+1)+'" style="'+style+'">'+text+'</button>'}
const at=(i,x,y,n=8)=>i%n+x<0||i%n+x>=n||Math.floor(i/n)+y<0||Math.floor(i/n)+y>=n?-1:i+x+n*y
const near=(i,n)=>[[0,-1],[1,0],[0,1],[-1,0]].map(([x,y])=>at(i,x,y,n)).filter(j=>j>=0)
const validCell=(i,n)=>Number.isInteger(+i)&&+i>=0&&+i<n
const slots=(a,k=0)=>a.flatMap((v,i)=>v===k?[i]:[])
const token=i=>i? -1:1
const lines=[[1,0],[0,1],[1,1],[1,-1]]
const stone=(v,i)=>v?'<i class="stone '+(v===2?'white ':'')+(S.last===i?'hot':'')+'"></i>':''
function lengths(a,n,i,v){
 return lines.map(([x,y])=>{
  let c=1,open=0
  for(const d of [-1,1]){let j=i;while((j=at(j,d*x,d*y,n))>=0&&a[j]===v)c++;if(a[j]===0)open++}
  return [c,open]
 })
}
function connect(n,w){
 return {net:true,init(){S.n=n===3&&variant?5:n;S.w=S.n===5?4:w;S.a=fill(S.n**2);S.score=['×','○'];if(n>3)S.score=[t('黑','Black'),t('白','White')]},
 view(){stage(board(S.n,i=>{let v=S.a[i];return cell(i,n===3?['','×','○'][v]:stone(v,i),n===3&&v?tint(v-1)+(i===S.last?' last':''):'')}))},
 act(k){
  if(S.a[k]!==0)return false
  let v=S.turn+1;S.a[k]=v;S.last=+k
  if(lengths(S.a,S.n,+k,v).some(([l])=>l>=S.w))finish(S.turn)
  else if(!S.a.includes(0))finish(-1)
  else S.turn^=1
 },bot(){
  const f=(i,v)=>lengths(S.a,S.n,i,v).reduce((s,[l,o])=>s+(l>=S.w?1e7:Math.pow(12,l)*(o===2?3:o)),0)
  return choose(slots(S.a),i=>f(i,2)*1.12+f(i,1)-Math.hypot(i%S.n-S.n/2+.5,Math.floor(i/S.n)-S.n/2+.5))
 }}
}
games.xo={...connect(3,3),options:[['标准','Classic'],['五格连四','Connect 4 · 5×5']],rules:()=>variant?t('五行五列，先连成四子获胜。','Connect four on a five by five board.'):rules('xo')}
games.five=connect(13,5)
function flood(a,i){
 const group=new Set([i]),lib=new Set()
 for(const j of group)for(const k of near(j,9))if(a[k]===a[i])group.add(k);else if(a[k]===0)lib.add(k)
 return {group,lib}
}
function goTry(i){
 const a=S.a.slice(),c=S.turn+1
 if(a[i]!==0)return
 a[i]=c;let take=0
 for(const k of near(i,9))if(a[k]===3-c){
  const {group,lib}=flood(a,k)
  if(!lib.size)for(const j of group){take++;a[j]=0}
 }
 const {lib}=flood(a,i)
 if(!lib.size||S.seen.includes(a.join('')))return
 return {a,take,air:lib.size}
}
function goScore(a){
 const sc=[0,5.5],seen=new Set()
 a.forEach((v,i)=>{
  if(v){sc[v-1]++;return}if(seen.has(i))return
  const {group}=flood(a,i),edge=new Set()
  for(const j of group){seen.add(j);for(const k of near(j,9))if(a[k])edge.add(a[k])}
  if(edge.size===1)sc[[...edge][0]-1]+=group.size
 });return sc
}
games.go={net:true,init(){S.a=fill(81);S.pass=0;S.seen=[S.a.join('')]},view(){
 turnHud(t('提子','Captures'))
 stage(board(9,i=>cell(i,stone(S.a[i],i)))+group(p(t('P1 黑 · P2 白','P1 Black · P2 White'))+btn(S.pass?t('停手结算','Pass & score'):t('停一手','Pass'),'pass')))
},act(x){
 if(x==='pass'){if(++S.pass===2){S.score=goScore(S.a);compare(t('数子结果 · 白贴 5.5','Area · White +5.5'));return}}
 else{let m=goTry(+x);if(!m)return false;S.score[S.turn]+=m.take;S.a=m.a;S.seen.push(m.a.join(''));S.last=+x;S.pass=0}
 S.turn^=1
},bot(){
 const a=slots(S.a).map(i=>[i,goTry(i)]).filter(([i,m])=>m&&(m.take||near(i,9).some(j=>S.a[j]!==2)))
 if(!a.length||S.pass&&S.seen.length>46)return 'pass'
 return choose(a,([i,m])=>10*m.take+m.air+(near(i,9).some(j=>S.a[j]===1)?2:0)+Math.random()*2)[0]
}}
const diag=[[1,1],[-1,1],[1,-1],[-1,-1]],allDir=[...diag,[0,1],[0,-1],[1,0],[-1,0]]
function jumps(a,p,lock=-1){
 let moves=[],takes=[]
 a.forEach((v,i)=>{
  if(v*token(p)<=0||lock>=0&&i!==lock)return
  for(let [x,y] of diag){
   if(Math.abs(v)===1&&y!==-token(p))continue
   let j=at(i,x,y);if(j<0)continue
   if(!a[j])moves.push([i,j])
   else if(v*a[j]<0&&a[at(j,x,y)]===0)takes.push([i,at(j,x,y),j])
  }
 })
 return takes.length||lock>=0?takes:moves
}
const chessChars=' PNBRQK',glyph=' ♟♞♝♜♛♚'
function pseudo(a,i,att=false,ep=-1){
 let v=a[i],s=Math.sign(v),k=Math.abs(v),out=[]
 if(!k)return []
 const step=(x,y,range=1)=>{
  let j=i
  for(let d=0;d<range;d++){
   j=at(j,x,y);if(j<0)break
   if(att||a[j]*s<=0)out.push(j)
   if(a[j])break
  }
 }
 if(k===1){
  for(const dx of [-1,1]){let j=at(i,dx,-s);if(j>=0&&(att||a[j]*s<0||j===ep))out.push(j)}
  if(!att&&a[i-8*s]===0){out.push(i-8*s);if((i>>3)===(s>0?6:1)&&!a[i-s*16])out.push(i-s*16)}
 }else if(k===2){for(const [x,y] of diag){step(2*x,y);step(x,2*y)}}
 else for(const [x,y] of allDir)if(k>4||(k===3?x*y:!x||!y))step(x,y,k===6?1:7)
 return out
}
function check(a,s,i=a.indexOf(6*s)){return i<0||a.some((v,j)=>v*s<0&&pseudo(a,j,true).includes(i))}
function chessPlay(a,i,j,q=5){
 const b=a.slice(),v=a[i],s=Math.sign(v)
 if(Math.abs(v)===1&&i%8!==j%8&&!a[j])b[j+8*s]=0
 if(Math.abs(v)===6&&Math.abs(i-j)===2){b[i+(j>i?1:-1)]=s*4;b[i+(j>i?3:-4)]=0}
 b[i]=0;b[j]=Math.abs(v)===1&&(j<8||j>=56)?q*s:v
 return b
}
function chessMoves(a,p,ep=S.ep,rights=S.rights){
 const out=[],s=token(p)
 a.forEach((v,i)=>{
  if(v*s<=0)return
  const list=pseudo(a,i,false,ep)
  if(v===6*s&&rights.includes(i)&&!check(a,s)){
   for(const d of [-1,1]){
    let r=i+(d>0?3:-4)
    if(rights.includes(r)&&a[r]===s*4&&!a[i+d]&&!a[i+2*d]&&(d>0||!a[i-3])&&!check(chessPlay(a,i,i+d),s))list.push(i+2*d)
   }
  }
  for(let j of list)if(Math.abs(a[j])!==6&&!check(chessPlay(a,i,j),s))out.push([i,j])
 });return out
}
function chessKey(){return [S.a.join(','),S.turn,S.ep,S.rights.join('.')].join('/')}
function duel(chess){
 const possible=()=>chess?chessMoves(S.a,S.turn):jumps(S.a,S.turn,S.lock)
 const commit=([i,j,take],q)=>{
  const a=S.a,p=S.turn,v=a[i],s=token(p)
  S.last=j;S.sel=-1;S.lock=-1;S.promo=null
  if(chess){
   S.ep=Math.abs(v)===1&&Math.abs(j-i)===16?(i+j)/2:-1
   S.rights=S.rights.filter(k=>k!==i&&k!==j)
   S.idle=Math.abs(v)===1||a[j]?0:S.idle+1
   S.a=chessPlay(a,i,j,q)
  }else{
   a[i]=0;a[j]=v
   const crown=Math.abs(v)===1&&(j<8||j>=56)
   if(crown)a[j]=s*2
   S.idle=take!=null||crown?0:S.idle+1
   if(take!=null){
    a[take]=0;S.score[p]++
    if(!crown&&jumps(a,p,j).length){S.lock=S.sel=j;return}
   }
  }
  S.turn^=1
  if(!possible().length){finish(chess&&!check(S.a,-s)?-1:p,chess?t('对方无合法着法','No legal moves'):t('无棋可动','No moves'));return}
  const key=chessKey();if(!S.idle)S.history=[];S.history.push(key)
  const material=S.a.filter(v=>v&&Math.abs(v)!==6)
  if(chess&&material.length<=1&&(!material.length||[2,3].includes(Math.abs(material[0])))||S.idle>=100||S.history.filter(x=>x===key).length>=3)finish(-1)
 }
 return {net:true,init(){
  const r=[4,2,3,5,6,3,2,4];S.a=chess?[...r.map(x=>-x),...fill(8,-1),...fill(32),...fill(8,1),...r]:seq(64,i=>((i%8+(i>>3))%2)?i<24?-1:i>=40?1:0:0)
  S.rights=[0,4,7,56,60,63];S.ep=S.sel=S.lock=-1;S.idle=0;S.history=[chessKey()]
  if(chess)S.score=[t('白','White'),t('黑','Black')]
 },view(){
  let a=S.a,list=possible()
  turnHud(chess&&check(a,token(S.turn))?t('将军','Check'):!chess&&list[0]?.length===3?t('必吃','Capture'):'')
  stage(board(8,k=>{
   const i=guest()?63-k:k,v=a[i]
   const cls=[(i%8+(i>>3))%2?'':'light',i===S.sel?'pick':i===S.last?'last':'',list.some(m=>m[0]===S.sel&&m[1]===i)?'legal':'','piece'+(v<0?1:0)].join(' ')
   return cell(i,v?chess?glyph[Math.abs(v)]:Math.abs(v)===2?'♛':'●':'',cls)
  })+(S.promo?group(seq(4,i=>btn(glyph[i+2],'p'+(i+2))).join('')):p(t('点选或拖动棋子','Tap or drag a piece'))))
 },act(k){
  if(S.promo){if(!/^p[2345]$/.test(k))return false;commit(S.promo,+k[1]);return}
  let list=possible(),j=+k
  if(k.includes(':')){let [a,b]=k.split(':').map(Number);if(!list.some(m=>m[0]===a&&m[1]===b))return false;S.sel=a;j=b}
  if(list.some(m=>m[0]===j)){S.sel=j;return}
  const m=list.find(m=>m[0]===S.sel&&m[1]===j);if(!m)return false
  if(chess&&Math.abs(S.a[m[0]])===1&&(j<8||j>=56)&&!(bot()&&S.turn===1)){S.promo=m;return}
  commit(m)
 },bot(){
  const cost=[0,1,3,3.2,5,9,100]
  const m=choose(possible(),([i,j,k])=>{
   if(!chess)return (k!=null?10:0)+(j>=56?3:0)+Math.random()
   const b=chessPlay(S.a,i,j),replies=chessMoves(b,0,-1,S.rights.filter(x=>x!==i&&x!==j))
   if(!replies.length&&check(b,1))return 1e4
   return cost[Math.abs(S.a[j])]-Math.max(0,...replies.map(m=>cost[Math.abs(b[m[1]])]))*.79+(check(b,1)?.5:0)+(S.a[i]===-1&&j>=56?8:0)+Math.random()*.4
  });return m[0]+':'+m[1]
 }}
}
games.chess=duel(true);games.jump=duel(false)
let picked=null,blockClick=0
document.addEventListener('pointerdown',e=>{
 const c=e.target.closest('.chess button,.jump button,.tiles button')
 if(c&&S&&!paused)picked=[c.dataset.val,e.pointerId]
})
document.addEventListener('pointerup',e=>{
 if(!picked||e.pointerId!==picked[1])return
 const c=document.elementFromPoint(e.clientX,e.clientY)?.closest('.board button')
 if(c&&picked[0]!==c.dataset.val){blockClick=performance.now()+250;dispatch(picked[0]+':'+c.dataset.val)}
 picked=null
})
document.addEventListener('click',e=>{if(e.target.closest('.board')&&performance.now()<blockClick)e.stopImmediatePropagation()},true)
document.addEventListener('pointercancel',()=>picked=null)

function fleet(){
 let a=fill(49)
 for(let n of [4,3,2]){for(;;){let i=rand(49),x=rand(2),m=seq(n,k=>at(i,x*k,(1-x)*k,7));if(m.every(j=>a[j]===0)){m.forEach(j=>a[j]=1);break}}}
 return a
}
games.fleet={hidden:true,net:true,init(){S.maps=[fleet(),fleet()];S.shots=[fill(49),fill(49)];S.ready=0},view(){
 const a=online()?me():bot()?0:S.turn,ready=S.ready===2
 const sea=(i,show)=>board(7,k=>cell(k,S.shots[1-i][k]?S.maps[i][k]?'✹':'·':show&&S.maps[i][k]?'▰':'',S.shots[1-i][k]?S.maps[i][k]?'coral':'light':show&&S.maps[i][k]?'mint':''),'sea')
 stage((ready?sea(1-a,false)+'<details><summary>'+t('己方海域','Your fleet')+'</summary>'+sea(a,true)+'</details>':sea(a,true)+group(btn(t('重新布阵','Shuffle'),'mix')+btn(t('确认','Ready'),'ok','prime'))))
},act(k){
 if(S.ready<2){if(k==='mix'){S.maps[S.turn]=fleet();return}if(k!=='ok')return false;S.ready++}
 else{if(S.shots[S.turn][k]!==0)return false;S.shots[S.turn][k]=1;if(S.maps[1-S.turn][k])S.score[S.turn]++;if(S.score[S.turn]===9)return finish(S.turn)}
 S.turn^=1
},bot(){return S.ready<2?'ok':choose(slots(S.shots[1]),i=>near(i,7).filter(j=>S.shots[1][j]&&S.maps[0][j]).length)}}
const edges=i=>{let j=i+Math.floor(i/4);return [i,i+4,20+j,21+j]}
games.isle={net:true,init(){S.a=fill(40);S.box=fill(16)},view(){
 stage(board(9,k=>{
  let x=k%9,y=k/9|0,i=(y>>1)*4+(x>>1)
  if(x%2&&y%2)return '<div style="margin:-10%;border-radius:10px" class="'+(S.box[i]?tint(S.box[i]-1):'')+'"></div>'
  if(!(x%2||y%2))return '<div style="align-self:center;font-size:22px">●</div>'
  let j=y%2?20+i+(y>>1):i
  return cell(j,'','','background:linear-gradient('+(['#515e81',...colors][S.a[j]])+' 0 0) center/'+(y%2?'20% 100%':'100% 20%')+' no-repeat')
 }))
},act(k){
 if(S.a[k]!==0)return false
 S.a[k]=S.turn+1;let extra=false
 S.box.forEach((v,i)=>{if(!v&&edges(i).every(j=>S.a[j])){S.box[i]=S.turn+1;S.score[S.turn]++;extra=true}})
 if(!S.box.includes(0))compare();else if(!extra)S.turn^=1
},bot(){return choose(slots(S.a),j=>seq(16,edges).reduce((s,a)=>s+(a.includes(j)?[0,0,-2,10][a.filter(k=>S.a[k]).length]:0),0))}}
games.chain={net:true,init(){S.a=fill(25);S.n=0},view(){stage(board(5,i=>cell(i,'●'.repeat(Math.abs(S.a[i])),S.a[i]?tint(+(S.a[i]<0)):'','font-size:15px')))},act(k){
 const d=token(S.turn);if(!validCell(k,25)||S.a[k]*d<0)return false
 const q=[+k];S.n++
 for(let i=0;i<q.length&&i<3000;i++){
  const j=q[i],v=Math.abs(S.a[j])+1,n=near(j,5)
  S.a[j]=v*d
  if(v>=n.length){S.a[j]=0;q.push(...n)}
  if(S.n>1&&S.a.every(x=>d*x>=0)){finish(S.turn);break}
 }
 S.score=[S.a.filter(x=>x>0).length,S.a.filter(x=>x<0).length];S.turn^=1
},bot(){return choose(seq(25).filter(i=>S.a[i]<=0),i=>Math.abs(S.a[i])-near(i,5).length)}}
games.tiles={solo:true,net:true,options:[['3 × 3','3 × 3'],['4 × 4','4 × 4'],['5 × 5','5 × 5']],init(){
 S.n=variant+3;S.sel=-1;S.moves=0;S.pic=pick(['banner','drift','ice','tiles','guard','city'])
 do S.a=shuffle(seq(S.n**2));while(S.a.some((v,i)=>v===i))
},view(){
 const bg=funArt(S.pic),n=S.n
 if(bot())$('score').innerHTML='<div class="bar">'+t('步数','Moves')+' '+S.moves+'</div>'
 stage(board(n,i=>{let j=S.a[i];return cell(i,'',S.sel===i?'pick':'','background-image:url('+bg+');background-size:'+n*100+'% '+n*100+'%;background-position:'+100*(j%n)/(n-1)+'% '+100*(j/n|0)/(n-1)+'%;border-radius:3px;'+(i===j?'outline:2px solid #69f5cf;outline-offset:-2px':''))})+'<details><summary>'+t('查看原图','Reference')+'</summary><img src="'+bg+'" style="width:170px;height:170px"></details>')
},act(k){
 let [i,j]=k.split(':').map(Number);if(j==null){j=i;i=S.sel}
 if(!validCell(j,S.a.length)||S.a[j]===j)return false
 if(i===-1||i===j){S.sel=i===j?-1:j;return}
 if(!validCell(i,S.a.length)||S.a[i]===i)return false
 ;[S.a[i],S.a[j]]=[S.a[j],S.a[i]];S.moves++;S.sel=-1
 const gain=+(S.a[i]===i)+ +(S.a[j]===j);S.score[S.turn]+=gain
 if(S.a.every((v,k)=>v===k)){if(bot())finish(0,S.moves+t(' 步',' moves'));else compare()}else if(!gain&&!bot())S.turn^=1
}}
const lotCost=i=>40+10*(i%4)
function cityEnd(){
 S.turn^=1;S.step=0;S.round++
 if(S.round>24||S.score.some(v=>v<0)){
  S.land.forEach((v,i)=>{if(v)S.score[v-1]+=lotCost(i)+(S.level[i]-1)*40});compare(t('现金与地产总值','Cash + property'))
 }
}
games.city={net:true,init(){S.score=[250,250];S.land=fill(16);S.level=fill(16);S.pos=[0,0];S.step=0;S.log=''},view(){
 const route=[0,1,2,3,4,9,14,19,24,23,22,21,20,15,10,5],i=S.pos[S.turn]
 turnHud(Math.ceil(S.round/2)+'/12')
 stage(board(5,k=>{let j=route.indexOf(k);return j<0?'<div style="align-self:center;font-size:40px">'+(k===12?(S.die?'⚀⚁⚂⚃⚄⚅'[S.die-1]:'♟'):'')+'</div>':cell('lot',(S.pos[0]===j?'①':'')+(S.pos[1]===j?'②':'')+'<br>'+(j%4===0?j?'✦':'+80':S.land[j]?'⌂'+S.level[j]:lotCost(j)),S.land[j]?tint(S.land[j]-1):'','font-size:16px')})+p(S.log)+group(S.step?btn(S.land[i]?t('升级 40','Upgrade 40'):t('购买 ','Buy ')+lotCost(i),'yes','prime')+btn(t('跳过','Skip'),'no'):btn(t('掷骰子','Roll dice'),'roll','prime')))
},act(k){
 const a=S.turn,b=1-a
 if(!S.step){
  if(k!=='roll')return false
  S.die=1+rand(6);S.pos[a]+=S.die;S.log=side(a)+' +'+S.die
  if(S.pos[a]>=16){S.score[a]+=80;S.pos[a]-=16;S.log+=' · +80'}
  let j=S.pos[a],who=S.land[j]
  if(j%4===0){if(j){let v=pick([-20,25,40]);S.score[a]+=v;S.log+=' · '+t('事件 ','Event ')+(v>0?'+':'')+v}}
  else if(who===b+1){let v=S.level[j]*27;S.score[b]+=v;S.score[a]-=v;S.log+=' · '+t('租金 ','Rent ')+v}
  else if(S.level[j]<3&&S.score[a]>=(who?40:lotCost(j))){S.step=1;return}
 }else if(k==='yes'){
  let j=S.pos[a];S.score[a]-=S.land[j]?40:lotCost(j);S.land[j]=a+1;S.level[j]++
 }else if(k!=='no')return false
 cityEnd()
},bot(){return S.step?'yes':'roll'}}


// Nine sub-boards. A move also chooses the opponent's next board.
const smallLines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]
const miniWon=(a,c)=>smallLines.some(line=>line.every(i=>a[i]===c))
const ultimate={
 init(){S.a=fill(81);S.big=fill(9);S.forced=-1;S.score=['×','○']},
 view(){
 const inner=i=>seq(9,j=>{
  let k=i*9+j,v=S.a[k];return cell(k,['','×','○'][v],(v?tint(v-1):'')+(k===S.last?' last':''))
 }).join('')
 stage('<div class="board nested" style="--n:3">'+seq(9,i=>'<div class="mini '+(S.forced===i?'focus':'')+' '+(S.big[i]&&S.big[i]!==3?tint(S.big[i]-1):'')+'">'+(S.big[i]?['','×','○','–'][S.big[i]]:inner(i))+'</div>').join('')+'</div>'+p(S.forced===-1?t('任选空棋盘','Any open board'):t('在亮框中下棋','Play in the marked board')))
 },act(k){
  if(!validCell(k,81))return false
  const i=Math.floor(+k/9),j=+k%9,v=S.turn+1
  if(S.a[k]||S.big[i]||S.forced>=0&&S.forced!==i)return false
  S.last=+k;S.a[k]=v
  const sub=S.a.slice(i*9,i*9+9)
  if(miniWon(sub,v))S.big[i]=v;else if(!sub.includes(0))S.big[i]=3
  if(miniWon(S.big,v))finish(S.turn);else if(!S.big.includes(0))finish(-1)
  S.forced=S.big[j]?-1:j;S.turn^=1
 },bot(){
  return choose(slots(S.a).filter(k=>!S.big[k/9|0]&&(S.forced===-1||S.forced===(k/9|0))),k=>{
   let i=k/9|0,j=k%9,a=S.a.slice(i*9,i*9+9);a[j]=2
   let score=miniWon(a,2)?100:0;a[j]=1
   return score+(miniWon(a,1)?50:0)+(j===4?3:0)-(S.big[j]?7:0)
  })
 }
}
const basicXO=games.xo
games.xo={net:true,options:[...basicXO.options,['终极九宫','Ultimate']],rules:()=>variant===2?t('每步的小格位置决定对手下一个棋盘。目标棋盘已结束就可自由选。先连赢一排大格。','Your cell sends the opponent to that mini-board. Closed boards give free choice. Take three boards in a line.'):basicXO.rules()}
for(const f of ['init','act','view','bot'])games.xo[f]=(...args)=>(variant===2?ultimate:basicXO)[f](...args)

