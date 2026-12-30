'use strict'
const stage=html=>{const el=$('stage');el.dataset.table=id;el.innerHTML=html}
const board=(n,fn,extra=id)=>'<div class="board '+extra+'" style="--n:'+n+'">'+seq(n*n,i=>fn(i)).join('')+'</div>'
function cell(i,text='',cls='',style='',label=i+1){return '<button data-do="act" data-val="'+i+'" class="'+cls+'" aria-label="'+label+'" style="'+style+'">'+text+'</button>'}
const at=(i,x,y,n=8)=>i%n+x<0||i%n+x>=n||Math.floor(i/n)+y<0||Math.floor(i/n)+y>=n?-1:i+x+n*y
const near=(i,n)=>[[0,-1],[1,0],[0,1],[-1,0]].map(([x,y])=>at(i,x,y,n)).filter(j=>j>=0)
const validCell=(i,n)=>/^(0|[1-9]\d*)$/.test(i)&&+i<n
const slots=(a,k=0)=>a.flatMap((v,i)=>v===k?[i]:[])
const token=i=>i? -1:1
const lines=[[1,0],[0,1],[1,1],[1,-1]]
const stone=(v,i)=>v?'<i class="stone '+(v===2?'white ':'')+(S.last===i?'hot':'')+'"></i>':''
function gridPoint(i,n){
 const x=i%n,y=Math.floor(i/n),star=x===y&&x===(n-1)/2||[n===9?2:3,n===9?6:9].includes(x)&&[n===9?2:3,n===9?6:9].includes(y)
 const cls=[x===0?'west':x===n-1?'east':'',y===0?'north':y===n-1?'south':'',star?'star':'',S.win?.includes(i)?'victory':''].join(' ')
 return cell(i,stone(S.a[i],i),cls)
}
function lengths(a,n,i,v){
 return lines.map(([x,y])=>{
  let c=1,open=0
  for(const d of [-1,1]){let j=i;while((j=at(j,d*x,d*y,n))>=0&&a[j]===v)c++;if(a[j]===0)open++}
  return [c,open]
 })
}
function connect(n,w){
 return {net:true,init(){S.n=n===3&&variant?5:n;S.w=S.n===5?4:w;S.a=fill(S.n**2);S.score=['×','○'];if(n>3)S.score=[t('黑','Black'),t('白','White')]},
 view(){
  stage(board(S.n,i=>{
   if(n>3)return gridPoint(i,S.n)
   const v=S.a[i]
   return cell(i,v?'<i class="mark"></i>':'',v?tint(v-1)+(i===S.last?' last':'')+(S.win?.includes(i)?' victory':''):'')
  })+p((n===3?t('连成 ','Connect '):t('第 ','Move '))+(n===3?S.w:S.a.filter(Boolean).length+1)+(n===3?t(' 子',''):t(' 手',''))))
 },
 act(k){
  if(!validCell(k,S.a.length)||S.a[k]!==0)return false
  let v=S.turn+1;S.a[k]=v;S.last=+k
  const direction=lengths(S.a,S.n,+k,v).findIndex(([l])=>l>=S.w)
  if(direction>=0){
   const [dx,dy]=lines[direction]
   S.win=[+k]
   for(const d of [-1,1]){let i=+k;while((i=at(i,d*dx,d*dy,S.n))>=0&&S.a[i]===v)S.win.push(i)}
   finish(S.turn)
  }else if(!S.a.includes(0))finish(-1)
  else S.turn^=1
 },bot(){
  // The classic board is small enough to search until a win or draw.
  if(S.n===3){
   const a=S.a.slice(),memo=new Map()
   function search(i,v,depth){
    a[i]=v
    const key=a.join('');let val=memo.get(key)
    if(val==null){
     val=miniWon(a,v)?10-depth:!a.includes(0)?0:-Math.max(...slots(a).map(j=>search(j,3-v,depth+1)))
     memo.set(key,val)
    }
    a[i]=0;return val
   }
   return choose(slots(a),i=>search(i,2,0)+(i===4?.01:0))
  }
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
games.go={net:true,turnBar:boardTurnBar,summary:captureSummary,init(){S.a=fill(81);S.pass=0;S.seen=[S.a.join('')]},view(){
 turnHud()
 stage(withCaptures(board(9,i=>gridPoint(i,9))))
},act(x){
 if(x==='pass'){if(++S.pass===2){S.prisoners=S.score;S.score=goScore(S.a);compare(t('数子结果 · 白贴 5.5','Area · White +5.5'));return}}
 else{if(!validCell(x,81))return false
  let m=goTry(+x)
  if(!m){if(!S.a[x]&&(mode==='local'||me()===S.turn))toast(t('禁入点或重复局面','Suicide or repeated position'));return false}
  S.taken=m.take;S.score[S.turn]+=m.take;S.a=m.a;S.seen.push(m.a.join(''));S.last=+x;S.pass=0}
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
const chessChars=' PNBRQK'
const chessShape=[
 '',
 '<path d="M17 34Q24 29 23 22A9 9 0 1 1 33 22Q32 29 39 34L37 38H19Z"/>',
 '<path d="M12 39Q15 32 24 26L21 23 14 28 7 24 13 13 21 8 21 3 27 7C41 7 44 21 45 39Z"/><path d="M27 15Q38 17 37 33M16 11L14 6 21 9" fill="none"/><circle cx="19" cy="16" r="1.5" fill="currentColor"/>',
 '<circle cx="28" cy="6" r="3"/><path d="M19 33Q8 23 28 8Q48 23 37 33L39 38H17Z"/><path d="M21 15L28 23M19 32H37" fill="none"/>',
 '<path d="M12 7H19V14H24V7H32V14H37V7H44V19L39 23 40 34 43 38H13L16 34 17 23 12 19Z"/><path d="M17 22H39M16 34H40" fill="none"/>',
 '<path d="M7 13L17 23 18 10 25 22 28 6 31 22 39 10 40 23 49 13 40 33 41 38H15L16 33Z"/><path d="M15 31Q28 27 41 31" fill="none"/>'+[[7,13],[18,10],[28,6],[39,10],[49,13]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="2.7"/>').join(''),
 '<path d="M28 3V15M22 8H34" stroke-width="4" fill="none"/><path d="M16 38Q17 34 12 28C4 18 16 13 23 20L28 14 33 20C40 13 52 18 44 28Q39 34 40 38Z"/><path d="M16 33Q28 28 40 33M23 20L28 28 33 20" fill="none"/>'
]
function chessIcon(v){
 return '<svg class="figurine" aria-hidden="true" viewBox="0 0 56 56" stroke="currentColor" stroke-width="2.35" stroke-linejoin="round" stroke-linecap="round">'+chessShape[Math.abs(v)]+'<path d="M14 39H42L46 48H10Z"/><path d="M14 44H42" fill="none"/></svg>'
}
const squareName=i=>'abcdefgh'[i%8]+(8-(i>>3))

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
function chessKey(){
 const ep=S.ep!==-1&&chessMoves(S.a,S.turn).some(([i,j])=>j===S.ep&&Math.abs(S.a[i])===1)?S.ep:-1
 const rights=S.rights.filter(k=>k!==4&&k!==60&&S.rights.includes(k<8?4:60))
 return [S.a.join(','),S.turn,ep,rights.join('.')].join('/')
}
const chessNames=()=>t(['','兵','马','象','车','后','王'],['','Pawn','Knight','Bishop','Rook','Queen','King'])
const checkerIcon=v=>'<i class="checker">'+(Math.abs(v)===2?'♛':'')+'</i>'
function boardTurnBar(mid){
 let detail=S.notation||t('点选或拖动棋子','Tap or drag a piece')
 if(S.promo)detail=t('选择升变棋子','Choose promotion')
 if(id==='go')detail=(S.pass?t('上手已停','Passed'):S.taken?t('提子 +','Captured +')+S.taken:'')+
  btn(S.pass?t('停手结算','Pass & score'):t('停一手','Pass'),'pass')
 return '<div class="board-turn"><strong>'+mid+'</strong><span>'+detail+'</span></div>'
}
// Row ownership follows the captor. The miniature pieces use the opponent's colour.
function captureRow(seat){
 const go=id==='go',white=go?seat===1:seat===0
 const owner=white?t('白方','White'):t('黑方','Black')
 const enemy=white?t('黑','Black '):t('白','White ')
 const label=go?t('提子','Captures'):t('吃子','Captures')
 const pieces=S.trophies?.[seat]||[]
 const total=go?(S.prisoners||S.score)[seat]:id==='jump'?S.score[seat]:pieces.length
 const count=Number.isSafeInteger(total)&&total>=0?total:0
 const groups=[]
 function add(n,name,icon){
  if(!Number.isSafeInteger(n)||n<=0)return
  const desc=enemy+name+' × '+n
  // Go can exceed a row of stones. Bound the number of icons for any room snapshot.
  const copies=n>(id==='chess'?15:12)?1:n
  groups.push('<span class="capture-set" role="img" aria-label="'+desc+'" title="'+desc+'">'+icon.repeat(copies)+'</span>')
 }
 if(go)add(count,t('子','stone'),'<i class="stone'+(white?'':' white')+'"></i>')
 else if(id==='jump'){
  // Older checkers saves only stored the number taken, without crown information.
  const kings=pieces.filter(v=>Math.abs(v)===2).length
  add(count-kings,t('子','checker'),checkerIcon(1))
  add(kings,t('王','king'),checkerIcon(2))
 }else{
  const names=chessNames()
  for(let k=1;k<=5;k++)add(pieces.filter(v=>Math.abs(v)===k).length,names[k],chessIcon(k))
 }
 return '<div class="capture-row'+(!S.end&&S.turn===seat?' on-turn':'')+'" data-seat="'+seat+'">'+
  '<span class="capture-owner">'+player(seat)+' '+owner+'</span>'+
  '<span class="captures piece'+(1-seat)+'">'+groups.join('')+'</span>'+
  '<span class="capture-total">'+label+' <b>'+count+'</b></span></div>'
}
function withCaptures(grid){return captureRow(1-me())+grid+captureRow(me())}
function captureSummary(){return '<div class="capture-summary">'+withCaptures('')+'</div>'}
const materialCost=[0,100,315,335,505,925,20000]
// Positive scores favour White. Weight development, bishop pairs and advanced pawns.
function materialBalance(a){
 let sum=0,wp=0,bp=0
 for(let i=0;i<64;i++){
  const v=a[i]
  if(!v)continue
  const s=Math.sign(v),k=Math.abs(v),x=i%8,y=s>0?7-(i>>3):i>>3
  const centre=7-Math.abs(x-3.5)-Math.abs(y-3.5)
  let bonus=0
  if(k===1)bonus=4*y+centre*2+(y>=5?16:0)+(y>=3&&x>=3&&x<=4?10:0)
  if(k===2)bonus=centre*7-(y===0?9:0)
  if(k===3){bonus=centre*4-(y===0?12:0);if(s>0)wp++;else bp++}
  if(k===4)bonus=y===6?25:0
  if(k===5)bonus=centre*1.2
  if(k===6)bonus=y===0&&(x===2||x===6)?44:-centre*6
  sum+=s*(materialCost[k]+bonus)
 }
 return sum+(wp>=2?22:0)-(bp>=2?22:0)
}
function chessReply(){
 const deadline=performance.now()+42
 let exhausted=false
 function search(a,p,ep,rights,depth,alpha,beta){
  const s=token(p)
  if(!depth)return [s*materialBalance(a)]
  if(performance.now()>deadline&&depth<3){exhausted=true;return [0]}
  const rows=chessMoves(a,p,ep,rights)
  if(!rows.length)return [check(a,s)?-100000-depth:0]
  const captures=([i,j])=>materialCost[Math.abs(a[j])]*12-materialCost[Math.abs(a[i])]
  rows.sort((u,v)=>captures(v)-captures(u))
  let best=-Infinity,move
  for(const m of rows){
   const [i,j]=m,b=chessPlay(a,i,j),pass=Math.abs(a[i])===1&&Math.abs(i-j)===16?(i+j)/2:-1
   const val=-search(b,1-p,pass,rights.filter(k=>k!==i&&k!==j),depth-1,-beta,-alpha)[0]
   if(exhausted)return [0]
   if(val>best){move=m;best=val}
   alpha=Math.max(alpha,val)
   if(alpha>=beta)break
  }
  return [best,move]
 }
 let best
 for(let depth=1;depth<=3;depth++){
  const [score,move]=search(S.a,S.turn,S.ep,S.rights,depth,-Infinity,Infinity)
  if(exhausted)break
  best=move
  if(score>=100000)break
 }
 return (best||chessMoves(S.a,S.turn)[0]).join(':')
}
function duel(chess){
 const possible=()=>chess?chessMoves(S.a,S.turn):jumps(S.a,S.turn,S.lock)
 const commit=([i,j,take],q)=>{
  const a=S.a,p=S.turn,v=a[i],s=token(p)
  S.from=i;S.last=j;S.sel=-1;S.lock=-1;S.promo=null
  // Read the victim before applying the move, including en passant and each leg of a jump.
  const victim=chess&&Math.abs(v)===1&&i%8!==j%8&&!a[j]?j+8*s:take??j
  const taken=a[victim]
  if(taken){S.trophies??=[[],[]];S.trophies[p].push(taken)}
  S.notation=(chess&&Math.abs(v)>1?chessChars[Math.abs(v)]+' ':'')+squareName(i)+(taken?' × ':' → ')+squareName(j)
  if(chess&&Math.abs(v)===6&&Math.abs(i-j)===2)S.notation=j>i?'O-O':'O-O-O'
  if(chess&&Math.abs(v)===1&&(j<8||j>=56))S.notation+=' = '+chessChars[q||5]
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
  if(!possible().length){
   const stale=chess&&!check(S.a,-s)
   finish(stale?-1:p,stale?t('无子可动，逼和','Stalemate'):chess?t('将死','Checkmate'):t('无棋可动','No moves'));return
  }
  const key=chessKey();if(!S.idle)S.history=[];S.history.push(key)
  const material=S.a.filter(v=>v&&Math.abs(v)!==6)
  const bishops=S.a.flatMap((v,i)=>Math.abs(v)===3?[(i%8+(i>>3))%2]:[])
  if(chess&&(material.length===1&&Math.abs(material[0])===2||material.length===bishops.length&&new Set(bishops).size<=1))finish(-1,t('子力不足','Insufficient material'))
  else if(S.idle>=100)finish(-1,t('五十回合未推进','Fifty moves without progress'))
  else if(S.history.filter(x=>x===key).length>=3)finish(-1,t('三次重复局面','Threefold repetition'))
 }
 return {net:true,turnBar:boardTurnBar,summary:captureSummary,init(){
  const r=[4,2,3,5,6,3,2,4];S.a=chess?[...r.map(x=>-x),...fill(8,-1),...fill(32),...fill(8,1),...r]:seq(64,i=>((i%8+(i>>3))%2)?i<24?-1:i>=40?1:0:0)
  S.trophies=[[],[]]
  S.rights=[0,4,7,56,60,63];S.ep=S.sel=S.lock=-1;S.idle=0;S.history=[chessKey()]
  if(chess)S.score=[t('白','White'),t('黑','Black')]
 },view(){
  let a=S.a,list=possible(),threat=chess&&check(a,token(S.turn)),jump=!chess&&list[0]?.length===3
  turnHud(threat?t('将军','Check'):jump?S.lock>=0?t('继续跳','Jump again'):t('必吃','Capture'):'')
  const promotion=S.promo&&group([5,4,3,2].map(v=>btn(chessIcon(v)+'<span>'+chessNames()[v]+'</span>','p'+v,'promote')).join(''))
  stage(withCaptures(board(8,k=>{
   const i=guest()?63-k:k,v=a[i],target=list.some(m=>m[0]===S.sel&&m[1]===i)
   const cls=[(i%8+(i>>3))%2?'':'light',i===S.sel?'pick':i===S.last?'last':i===S.from?'origin':'',target?v?'legal capture':'legal':'','piece'+(v<0?1:0),threat&&v===6*token(S.turn)?'danger':'',jump&&list.some(m=>m[0]===i)?'forced':''].join(' ')
   const coords=(k%8===0?'<small class="rank">'+(8-(i>>3))+'</small>':'')+(k>=56?'<small class="file">'+'abcdefgh'[i%8]+'</small>':'')
   const icon=v?chess?chessIcon(v):checkerIcon(v):''
   const label=squareName(i)+(v?' '+(v<0?t('黑','Black '):t('白','White '))+(chess?chessNames()[Math.abs(v)]:Math.abs(v)===2?t('王','King'):t('子','Man')):'')
   return cell(i,coords+icon,cls,'',label)
  }))+(promotion||''))
 },act(k){
  if(S.promo){if(!/^p[2345]$/.test(k))return false;commit(S.promo,+k[1]);return}
  let list=possible(),j=+k
  if(k.includes(':')){let [a,b]=k.split(':').map(Number);if(!list.some(m=>m[0]===a&&m[1]===b))return false;S.sel=a;j=b}
  if(list.some(m=>m[0]===j)){S.sel=j;return}
  const m=list.find(m=>m[0]===S.sel&&m[1]===j);if(!m)return false
  if(chess&&Math.abs(S.a[m[0]])===1&&(j<8||j>=56)&&!(bot()&&S.turn===1)){S.promo=m;return}
  commit(m)
 },bot(){
  if(chess)return chessReply()
  const m=choose(possible(),([i,j,k])=>{
   const b=S.a.slice();b[j]=j>=56?-2:b[i];b[i]=0;if(k!=null)b[k]=0
   return (k!=null?10:0)+(j>=56?3:0)+(k!=null&&jumps(b,1,j).length?4:0)-(jumps(b,0).some(m=>m[2]===j)?5:0)+Math.random()
  });return m[0]+':'+m[1]
 }}
}
games.chess=duel(true);games.jump=duel(false)
// Keep the original cell in the grid. A floating copy follows the pointer.
let picked=null,blockClick=0
function releaseBoardPiece(){
 if(!picked)return
 picked.ghost?.remove()
 picked.el.classList.remove('lifting')
 picked.hover?.classList.remove('dropzone')
 picked=null
}
document.addEventListener('pointerdown',e=>{
 const c=e.target.closest('.chess button,.jump button,.tiles button')
 if(!c||!S||S.end||paused||picked||e.button!==0||mode!=='local'&&me()!==S.turn)return
 const k=+c.dataset.val
 if(id==='tiles'?S.a[k]===k:S.a[k]*token(S.turn)<=0)return
 picked={k,pid:e.pointerId,x:e.clientX,y:e.clientY,el:c}
})
document.addEventListener('pointermove',e=>{
 const d=picked
 if(!d||e.pointerId!==d.pid)return
 if(!d.el.isConnected||paused||!S)return releaseBoardPiece()
 if(!d.ghost){
  if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<5)return
  d.ghost=d.el.cloneNode(true)
  const size=d.el.getBoundingClientRect().width
  d.ghost.className='table-ghost '+(d.el.classList.contains('piece1')?'piece1':'piece0')
  d.ghost.removeAttribute('data-do');d.ghost.removeAttribute('data-val');d.ghost.tabIndex=-1
  d.ghost.style.width=d.ghost.style.height=size+'px'
  d.ghost.style.fontSize=(size*.4)+'px'
  d.el.classList.add('lifting');document.body.append(d.ghost)
 }
 d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px'
 const over=document.elementFromPoint(e.clientX,e.clientY)?.closest('.board button')
 if(over!==d.hover){d.hover?.classList.remove('dropzone');d.hover=over;d.hover?.classList.add('dropzone')}
})
document.addEventListener('pointerup',e=>{
 if(!picked||e.pointerId!==picked.pid)return
 const d=picked,c=document.elementFromPoint(e.clientX,e.clientY)?.closest('.board button')
 releaseBoardPiece()
 if(c&&d.el.isConnected&&d.k!==+c.dataset.val){blockClick=performance.now()+120;dispatch(d.k+':'+c.dataset.val)}
})
document.addEventListener('click',e=>{if(e.target.closest('.board')&&performance.now()<blockClick)e.stopImmediatePropagation()},true)
document.addEventListener('pointercancel',releaseBoardPiece)
addEventListener('blur',releaseBoardPiece)

function fleet(){
 const a=fill(49)
 for(let n of [4,3,2]){
  const valid=[]
  for(let i=0;i<49;i++)for(let horizontal=0;horizontal<=1;horizontal++){
   const segment=seq(n,k=>at(i,horizontal*k,(1-horizontal)*k,7))
   if(segment.every(j=>a[j]===0))valid.push(segment)
  }
  pick(valid).forEach(j=>a[j]=5-n)
 }
 return a
}
function alignShip(a,ship,pos,rotate){
 const occupied=slots(a,ship),size=occupied.length
 if(size<2||size>4)return false
 const across=(occupied[1]-occupied[0]===1)!==rotate
 const start=across?pos-pos%7+Math.min(pos%7,7-size):pos%7+7*Math.min(Math.floor(pos/7),7-size)
 const dst=seq(size,n=>start+n*(across?1:7))
 if(dst.some(k=>a[k]&&a[k]!==ship))return false
 for(const k of occupied)a[k]=0
 for(const k of dst)a[k]=ship
 return true
}
games.fleet={hidden:true,net:true,init(){S.maps=[fleet(),fleet()];S.shots=[fill(49),fill(49)];S.ready=0;S.selected=0},view(){
 const a=online()?me():bot()?0:S.turn,ready=S.ready===2,active=S.turn===a
 const sea=(i,show)=>board(7,k=>{
  const fired=S.shots[1-i][k],ship=S.maps[i][k],last=S.strike?.[1-i]===k
  let kind=fired?ship?'direct':'water':show&&ship?'vessel':''
  if(kind==='vessel'){
   const shipCells=slots(S.maps[i],ship)
   const section=shipCells[0]===k?'bow':shipCells.at(-1)===k?'stern':'middle'
   kind+=' '+section+(shipCells[1]-shipCells[0]===7?' upright':'')+(active&&S.selected===ship?' chosen':'')
  }
  const coords=(k%7===0?'<small class="rank">'+(1+Math.floor(k/7))+'</small>':'')+(k<7?'<small class="file">'+'ABCDEFG'[k]+'</small>':'')
  const art=coords+(kind?'<i></i>':''),cls='sector '+kind+(last?' impact':'')
  return show&&ready?'<div class="'+cls+'">'+art+'</div>':cell(k,art,cls)
 },'sea')
 const k=S.strike?.[a]
 const report=k==null?t('点海面开火','Tap to fire'):'ABCDEFG'[k%7]+(1+Math.floor(k/7))+' · '+(S.maps[1-a][k]?t('命中','Hit'):t('落空','Miss'))
 const current=active&&S.selected
 const instruction=current?t('点空位移动，点原舰旋转','Tap water to move, tap ship again to rotate'):t('点选舰船调整位置或方向','Select a ship to move or rotate')
 stage(ready?p(report+' · '+S.score[a]+' / 9')+sea(1-a,false)+'<details class="fleet-map"><summary>'+t('己方海域','Your fleet')+' · '+(9-S.score[1-a])+'/9</summary>'+sea(a,true)+'</details>':p(active?instruction:t('等待对方布阵','Waiting for the other fleet'))+sea(a,true)+(active?group(btn(t('重新布阵','Shuffle'),'mix')+btn(t('确认','Ready'),'ok','prime')):''))
},act(k){
 if(S.ready<2){
  const a=S.maps[S.turn]
  if(k==='mix'){S.maps[S.turn]=fleet();S.selected=0;return}
  if(validCell(k,49)){
   const ship=a[k]
   if(ship&&ship!==S.selected){S.selected=ship;return}
   if(!S.selected)return false
   if(!alignShip(a,S.selected,ship?a.indexOf(ship):+k,!!ship)){
    if(mode==='local'||me()===S.turn)toast(t('这里放不下，试试别处','No room here, try another spot'))
    return false
   }
   return
  }
  if(k!=='ok')return false
  S.selected=0;S.ready++
 }else{
  if(!validCell(k,49)||S.shots[S.turn][k]!==0)return false
  S.strike??=[null,null];S.strike[S.turn]=+k;S.shots[S.turn][k]=1
  if(S.maps[1-S.turn][k])S.score[S.turn]++
  if(S.score[S.turn]===9)return finish(S.turn)
 }
 S.turn^=1
},bot(){
 if(S.ready<2)return 'ok'
 const hit=i=>S.shots[1][i]&&S.maps[0][i]
 return choose(slots(S.shots[1]),i=>{
  let priority=+(i%2===0)
  for(const [x,y] of [[0,-1],[1,0],[0,1],[-1,0]]){
   const j=at(i,x,y,7)
   if(hit(j))priority+=hit(at(j,x,y,7))===hit(j)?20:4
  }
  return priority+Math.random()
 })
}}
const edges=i=>{let j=i+Math.floor(i/4);return [i,i+4,20+j,21+j]}
games.isle={net:true,init(){S.a=fill(40);S.box=fill(16)},view(){
 stage(board(9,k=>{
  let x=k%9,y=k/9|0,i=(y>>1)*4+(x>>1)
  if(x%2&&y%2)return '<div class="claim '+(S.box[i]?tint(S.box[i]-1):'')+'">'+(S.box[i]?side(S.box[i]-1):'')+'</div>'
  if(!(x%2||y%2))return '<div class="pinpoint"></div>'
  let j=y%2?20+i+(y>>1):i
  return cell(j,'<i></i>',(y%2?'vertical ':'horizontal ')+(j===S.last?'active-edge':''),'--edge:'+(['#4c5775',...colors][S.a[j]]))
 }))
},act(k){
 if(!validCell(k,40)||S.a[k]!==0)return false
 S.last=+k;S.a[k]=S.turn+1;let extra=false
 S.box.forEach((v,i)=>{if(!v&&edges(i).every(j=>S.a[j])){S.box[i]=S.turn+1;S.score[S.turn]++;extra=true}})
 if(!S.box.includes(0))compare();else if(!extra)S.turn^=1
},bot(){return choose(slots(S.a),j=>seq(16,edges).reduce((s,a)=>s+(a.includes(j)?[0,0,-2,10][a.filter(k=>S.a[k]).length]:0),0))}}
games.chain={net:true,init(){S.a=fill(25);S.n=0},view(){
 stage(board(5,i=>{
  const charge=Math.abs(S.a[i]),max=near(i,5).length
  return cell(i,'<span class="atoms">'+('<i></i>'.repeat(charge))+'</span><span class="charge">'+seq(max,j=>'<b class="'+(j<charge?'filled':'')+'"></b>').join('')+'</span>',(charge===max-1?'armed ':'')+(i===S.last?'recent ':'')+(S.wave?.includes(i)?'wave':''),'--glow:'+colors[+(S.a[i]<0)]+';--level:'+charge)
 })+p(S.wave?.length?t('连锁爆破 × ','Chain reaction × ')+S.wave.length:t('外圈点亮后，再点一次引爆','Tap a charged cell to set it off')))
},act(k){
 const d=token(S.turn);if(!validCell(k,25)||S.a[k]*d<0)return false
 const q=[+k];S.n++;S.wave=[];S.last=+k
 for(let i=0;i<q.length&&i<3000;i++){
  const j=q[i],v=Math.abs(S.a[j])+1,n=near(j,5)
  S.a[j]=v*d
  if(v>=n.length){S.wave.push(j);S.a[j]=0;q.push(...n)}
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
 stage(board(n,i=>{let j=S.a[i];return cell(i,i===j?'<small>✓</small>':'',S.sel===i?'pick':i===j?'fixed':'','background-image:url('+bg+');background-size:'+n*100+'% '+n*100+'%;background-position:'+100*(j%n)/(n-1)+'% '+100*(j/n|0)/(n-1)+'%;border-radius:3px;'+(i===j?'outline:2px solid #69f5cf;outline-offset:-2px':''))})+'<details class="tile-source"><summary>'+t('原图','Reference')+' · '+S.a.filter((v,i)=>v===i).length+'/'+S.a.length+'</summary><img src="'+bg+'" alt=""></details>')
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
const ownedRow=(j,who)=>seq(3,x=>Math.floor(j/4)*4+x+1).every(k=>k===j||S.land[k]===who)
const lotRent=(j,level=S.level[j],who=S.land[j])=>level*27*(variant&&ownedRow(j,who)?2:1)
const storeArt=level=>'<svg class="store-art" viewBox="0 0 42 26" fill="currentColor" aria-hidden="true">'+
 (level===0?'<path d="M8 23V10L12 4H30L34 10V23ZM19 23V16H24V23M7 11H35" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 6H30L33 10H9Z"/>':
 seq(level,i=>'<g transform="translate('+(21-level*6+12*i)+' '+(level===3&&i===1?0:5)+')"><path d="M0 9L6 2 12 9V19H8V14H4V19H0Z"/></g>').join(''))+'</svg>'
const dieArt=v=>'<svg class="roll" viewBox="0 0 70 70" aria-hidden="true">'+
 '<rect x="5" y="8" width="60" height="60" rx="13" fill="#ba8861"/><rect x="5" y="3" width="60" height="60" rx="13" fill="#fff7e5"/>'+
 [[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]][v-1].map(i=>'<circle cx="'+(19+i%3*16)+'" cy="'+(17+16*Math.floor(i/3))+'" r="5" fill="'+(v===1?'#d73921':'#203244')+'"/>').join('')+'</svg>'

function cityEnd(){
 S.turn^=1;S.step=0;S.round++
 if(S.round>24||S.score.some(v=>v<0)){
  S.land.forEach((v,i)=>{if(v)S.score[v-1]+=lotCost(i)+(S.level[i]-1)*40});compare(t('现金与地产总值','Cash + property'))
 }
}
games.city={net:true,options:[['标准','Classic'],['街区连锁','Districts']],rules:()=>variant?t('集齐同一边的三间商铺，整条街租金翻倍。12 轮后结算现金和地产。','Own all three shops on a side to double their rent. Most cash and property after 12 rounds wins.'):rules('city'),init(){S.score=[250,250];S.land=fill(16);S.level=fill(16);S.pos=[0,0];S.step=0;S.log=''},view(){
 const route=[0,1,2,3,4,9,14,19,24,23,22,21,20,15,10,5],i=S.pos[S.turn]
 turnHud(t('现金','Cash'))
 const center='<div class="island">'+
  dieArt(S.die||5)+
  '<b>'+t('第 ','Round ')+Math.min(12,Math.ceil(S.round/2))+' / 12</b>'+
  '<span>'+(S.log||t('投骰出发','Roll to set off'))+'</span></div>'
 stage(board(5,k=>{
  const j=route.indexOf(k)
  if(j<0)return k===6?center:''
  const owner=S.land[j],on=S.pos.includes(j)
  const label=j%4===0?j?'✦':'+80':storeArt(S.level[j])+(owner?lotRent(j):lotCost(j))
  return '<div class="plot '+(owner?tint(owner-1):'')+(on?' here':'')+(j%4===0?' corner':'')+'"><em>'+S.pos.map((v,p)=>v===j?'<i class="seat'+p+'">'+(p+1)+'</i>':'').join('')+'</em>'+label+'</div>'
 })+group(S.step?btn(S.land[i]?t('升级 40','Upgrade 40'):t('购买 ','Buy ')+lotCost(i),'yes','prime')+btn(t('跳过','Skip'),'no'):btn(t('掷骰子','Roll dice'),'roll','prime'))+p(S.step?t('购买后租金 ','New rent ')+lotRent(i,S.level[i]+1,S.turn+1):t('经过起点 +80 · 地产格显示租金','Pass start +80 · Owned lots show rent')))
},act(k){
 const a=S.turn,b=1-a
 if(!S.step){
  if(k!=='roll')return false
  S.die=1+rand(6);S.pos[a]+=S.die;S.log=side(a)+' +'+S.die
  if(S.pos[a]>=16){S.score[a]+=80;S.pos[a]-=16;S.log+=' · +80'}
  let j=S.pos[a],who=S.land[j]
  if(j%4===0){if(j){let v=pick([-20,25,40]);S.score[a]+=v;S.log+=' · '+t('事件 ','Event ')+(v>0?'+':'')+v}}
  else if(who===b+1){let v=lotRent(j);S.score[b]+=v;S.score[a]-=v;S.log+=' · '+t('租金 ','Rent ')+v}
  else if(S.level[j]<3&&S.score[a]>=(who?40:lotCost(j))){S.step=1;return}
 }else if(k==='yes'){
  let j=S.pos[a];S.score[a]-=S.land[j]?40:lotCost(j);S.land[j]=a+1;S.level[j]++;S.log=side(a)+(S.level[j]===1?t(' 购地 −',' bought −')+lotCost(j):t(' 升级 −40',' upgrade −40'))
 }else if(k!=='no')return false
 cityEnd()
},bot(){
 if(!S.step)return 'roll'
 const j=S.pos[1],cost=S.land[j]?40:lotCost(j)
 const risk=S.level.reduce((r,v,k)=>S.land[k]===1?Math.max(r,lotRent(k)):r,0)
 return variant&&!ownedRow(j,2)&&S.score[1]-cost<risk&&S.round<20?'no':'yes'
}}


// Nine sub-boards. A move also chooses the opponent's next board.
const smallLines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]
const miniWon=(a,c)=>smallLines.some(line=>line.every(i=>a[i]===c))
const ultimate={
 init(){S.a=fill(81);S.big=fill(9);S.forced=-1;S.score=['×','○']},
 view(){
 const inner=i=>seq(9,j=>{
  let k=i*9+j,v=S.a[k];return cell(k,['','×','○'][v],(v?tint(v-1):'')+(k===S.last?' last':''))
 }).join('')
 stage('<div class="board nested" style="--n:3">'+seq(9,i=>'<div class="mini '+(S.forced===i?'focus':S.forced!==-1&&!S.big[i]?'closed':'')+' '+(S.big[i]&&S.big[i]!==3?tint(S.big[i]-1):'')+'">'+(S.big[i]?['','×','○','–'][S.big[i]]:inner(i))+'</div>').join('')+'</div>'+p(S.forced===-1?t('任选空棋盘','Any open board'):t('在亮框中下棋','Play in the marked board')))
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
   let score=miniWon(a,2)?100:0
   if(score){const big=S.big.slice();big[i]=2;if(miniWon(big,2))return 1e4}
   if(!S.big[j]){
    let next=i===j?a:S.a.slice(j*9,j*9+9)
    if(slots(next).some(l=>{let b=next.slice();b[l]=1;return miniWon(b,1)}))score-=24
   }
   a[j]=1
   return score+(miniWon(a,1)?50:0)+(j===4?3:0)-(S.big[j]?7:0)
  })
 }
}
const basicXO=games.xo
games.xo={net:true,options:[...basicXO.options,['终极九宫','Ultimate']],rules:()=>variant===2?t('每步的小格位置决定对手下一个棋盘。目标棋盘已结束就可自由选。先连赢一排大格。','Your cell sends the opponent to that mini-board. Closed boards give free choice. Take three boards in a line.'):basicXO.rules()}
for(const f of ['init','act','view','bot'])games.xo[f]=(...args)=>(variant===2?ultimate:basicXO)[f](...args)

