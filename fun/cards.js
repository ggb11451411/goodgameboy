'use strict'
const suit=k=>Math.floor(k/13),rank=k=>k%13,faces='23456789TJQKA',suits='♣♦♥♠'
const face=k=>faces[rank(k)]==='T'?'10':faces[rank(k)]
const deck=()=>shuffle(seq(52))
const hues=['#68c6fc','#ff856e','#ffe078','#87e5b1'],hueShapes=['●','◆','▲','■']
const pipPath=[
 '',
 'M12 1L21 12 12 23 3 12Z',
 'M12 22C10 19 1 13 1 8A5.8 5.8 0 0 1 12 6A5.8 5.8 0 0 1 23 8C23 13 14 19 12 22Z',
 'M12 1C15 5 23 9 23 14C23 20 16 20 13 16L16 23H8L11 16C8 20 1 20 1 14C1 9 9 5 12 1Z'
]
const pip=i=>'<svg class="pip" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">'+(i===0?'<circle cx="12" cy="6" r="5.5"/><circle cx="6.5" cy="13" r="5.5"/><circle cx="17.5" cy="13" r="5.5"/><path d="M11 11L13 11 16 23H8Z"/>':'<path d="'+pipPath[i]+'"/>')+'</svg>'
function card(k,click=false,legal=true){
 const tag=click?'button':'span',color=id==='color',back=k==null||k===-1
 const r=rank(k),s=suit(k)
 let art='<i>✦</i>',decor='',cls='back',label=t('牌背','Hidden card')
 if(!back&&color){
  label=r<10?String(r):['+2','↻','★'][r-10]
  cls='hue-card'+(r===12?' wild':'')
  decor='--tone:'+hues[s]
  art='<small>'+label+'</small><b>'+label+'</b><i>'+(r===12?'✦':hueShapes[s])+'</i>'
  if(r!==12)label+=' '+t(['蓝','红','黄','绿'],['blue','red','yellow','green'])[s]
 }else if(!back){
  label=face(k)+suits[s]
  cls=[1,2].includes(s)?'red':'dark'
  const corner='<span>'+face(k)+pip(s)+'</span>'
  art=corner+'<i>'+pip(s)+'</i>'+corner
 }
 return '<'+tag+' class="card '+cls+'" aria-label="'+label+'" style="'+decor+'" '+(click?'data-do="act" data-val="'+k+'" '+(legal?'':'disabled'):'')+'>'+art+'</'+tag+'>'
}
const fan=(a,legal)=>'<div class="hand">'+a.map(k=>card(k,!!legal,!legal||legal(k))).join('')+'</div>'
const handSide=()=>online()?me():bot()?0:S.turn
const felt=body=>'<div class="felt">'+body+'</div>'
const dealStrip=(a,n)=>'<div class="opponent">'+player(a)+'<span class="backs">'+seq(Math.min(n,10),()=>'<i></i>').join('')+'</span><strong>'+n+'</strong></div>'
function cardView(content,legal,info=''){
 const a=handSide(),mine=S.turn===a
 const sorted=S.hand[a].slice().sort((u,v)=>id==='fish'?rank(u)-rank(v)||suit(u)-suit(v):u-v)
 const n=sorted.filter(legal).length
 turnHud(t('牌堆 ','Stock ')+S.deck.length)
 stage(dealStrip(1-a,S.hand[1-a].length)+felt(content)+
 '<div class="my-cards">'+player(a)+'<b>'+S.hand[a].length+t(' 张',' cards')+'</b><span>'+(info||(!mine?t('等对手行动','Waiting for rival'):n?n+t(' 张可选',' playable'):''))+'</span></div>'+fan(sorted,legal))
}
function deal(n,pack=deck()){
 S.deck=pack;S.hand=[pack.splice(0,n),pack.splice(0,n)];S.log=''
}
const scoreHand=()=>{S.score=S.hand.map(a=>a.length)}
function refill(){if(!S.deck.length&&S.trash.length)S.deck=shuffle(S.trash.splice(0))}
function pull(p,n){for(let i=0;i<n;i++){refill();if(S.deck.length)S.hand[p].push(S.deck.pop())}}
const wild=k=>rank(k)===(id==='color'?12:6)
const canPlay=k=>wild(k)||rank(k)===rank(S.top)||suit(k)===S.suit
const hue=i=>'<b class="hue-dot" style="color:'+hues[i]+'">'+hueShapes[i]+'</b>'
const switchSuit=()=>'<div class="colour-choice">'+seq(4,i=>btn(id==='color'?hue(i):pip(i),'s'+i,[1,2].includes(i)?'red':'')).join('')+'</div>'
games.eight=games.color={hidden:true,net:true,init(){
 deal(7);S.trash=[];S.top=S.deck.splice(S.deck.findIndex(k=>rank(k)<6),1)[0];S.suit=suit(S.top);scoreHand();S.skip=0
},view(){
 const mine=handSide()===S.turn,valid=mine&&S.hand[S.turn].some(canPlay)
 const current=id==='color'?hue(S.suit):'<b class="suit-tag '+([1,2].includes(S.suit)?'red':'')+'">'+suits[S.suit]+'</b>'
 const draw=mine&&!S.choose&&!valid
 const deckLabel=S.deck.length||S.trash.length?t('摸一张','Draw one'):t('跳过','Pass')
 const last=S.trash.length?card(S.trash.at(-1)):''
 cardView('<div class="piles"><div class="stock">'+card(null)+'<b>'+S.deck.length+'</b></div><div class="discard">'+last+card(S.top)+'</div></div>'+
 (mine&&S.choose?p(id==='color'?t('选择颜色','Pick a colour'):t('选择花色','Pick a suit'))+switchSuit():p((id==='color'?t('当前颜色 ','Colour '):t('当前花色 ','Suit '))+current)+
 (draw?btn(deckLabel,'draw','prime'):S.effect?p(S.effect):'')),
 k=>mine&&!S.choose&&canPlay(k))
},act(k){
 const p=S.turn,a=S.hand[p]
 if(S.choose){if(!/^s[0-3]$/.test(k))return false;S.suit=+k[1];S.choose=false;S.effect='';S.turn^=1;return}
 if(k==='draw'){
  if(a.some(canPlay))return false
  refill()
  if(!S.deck.length){if(++S.skip===2)finish(S.score[0]===S.score[1]?-1:+(S.score[0]>S.score[1]));S.turn^=1;return}
  pull(p,1);S.effect=side(p)+t(' 摸一张',' drew one');scoreHand();if(!a.some(canPlay))S.turn^=1;return
 }
 if(!a.includes(+k)||!canPlay(+k))return false
 S.skip=0;S.effect='';S.trash.push(S.top);S.top=+k;S.suit=suit(+k);a.splice(a.indexOf(+k),1)
 if(!a.length){scoreHand();return finish(p)}
 if(wild(+k))S.choose=true
 else if(id==='color'&&rank(+k)===10){pull(1-p,2);S.effect=side(1-p)+t(' 摸两张 · 再出一张',' drew two · Play again')}
 else if(id==='color'&&rank(+k)===11)S.effect=t('回环 · 再出一张','Loop · Play again')
 else S.turn^=1
 scoreHand()
},bot(){return S.choose?'s'+choose(seq(4),i=>S.hand[1].filter(k=>suit(k)===i).length):choose(S.hand[1].filter(canPlay),k=>wild(k)?0:id==='color'&&rank(k)>9?20:1+S.hand[1].filter(c=>suit(c)===suit(k)).length)??'draw'}}
function books(p){
 let a=S.hand[p]
 for(let r=0;r<13;r++)if(a.filter(k=>rank(k)===r).length===4){S.score[p]++;if(S.books)S.books[p].push(r);S.hand[p]=a=a.filter(k=>rank(k)!==r)}
 if(!a.length&&S.deck.length){a.push(...S.deck.splice(0,Math.min(5,S.deck.length)));books(p)}
}
games.fish={hidden:true,net:true,init(){
 deal(7);S.books=[[],[]];S.asked=[-1,-1];books(0);books(1)
},view(){
 const a=handSide()
 const collections=i=>'<div class="books">'+player(i)+(S.books?.[i]||[]).map(r=>'<b>'+face(r)+'</b>').join('')+(S.score[i]?'':'—')+'</div>'
 cardView(p(S.log||t('点手牌，索要相同点数','Tap a rank to ask for it'))+collections(1-a)+collections(a),()=>S.turn===a,S.turn===a?t('选点数','Pick a rank'):'')
},act(k){
 const p=S.turn,b=1-p;if(!S.hand[p].includes(+k))return false
 const r=rank(+k),got=S.hand[b].filter(c=>rank(c)===r)
 S.asked??=[-1,-1];S.asked[p]=r
 S.log=side(p)+t(' 要 ',' asked for ')+face(+k)
 if(got.length){
  S.hand[b]=S.hand[b].filter(c=>rank(c)!==r);S.hand[p].push(...got)
  S.log+=' · +'+got.length
 }else{
  let v=S.deck.pop();if(v!=null)S.hand[p].push(v)
  if(v==null||rank(v)!==r){S.turn=b;S.log+=t(' · 换手',' · Next turn')}
  else S.log+=t(' · 摸中，继续',' · Lucky draw, go again')
 }
 const was=S.score[p];books(p);books(b)
 if(S.score[p]>was)S.log+=t(' · 集齐一组',' · Book!')
 if(S.score[0]+S.score[1]===13||!S.deck.length&&S.hand.some(a=>!a.length))compare()
},bot(){return choose(S.hand[1],c=>(rank(c)===S.asked?.[0]?5:0)+S.hand[1].filter(k=>rank(k)===rank(c)).length)}}
function siegeLegal(k){
 const a=S.table,v=a.at(-1)
 if(a.length%2)return suit(v)===suit(k)?rank(k)>rank(v):suit(k)===S.trump
 return !a.length||a.length<12&&S.hand[1-S.turn].length>0&&a.some(c=>rank(c)===rank(k))
}
function endSiege(take){
 const atk=take?1-S.turn:S.turn
 if(take)S.hand[S.turn].push(...S.table)
 S.table=[];S.turn=take?atk:1-atk
 for(let p of [atk,1-atk])while(S.hand[p].length<6&&S.deck.length)S.hand[p].push(S.deck.pop())
 scoreHand()
 if(S.hand.some(a=>!a.length))finish(S.score[0]===S.score[1]?-1:+!!S.score[0])
}
games.fort={net:true,hidden:true,init(){deal(6,deck().filter(k=>rank(k)>=4));S.trump=suit(S.deck[0]);S.table=[];scoreHand()},view(){
 const def=S.table.length%2,mine=handSide()===S.turn
 const pairs=seq(Math.ceil(S.table.length/2),i=>'<div class="battle-pair">'+card(S.table[i*2])+card(S.table[i*2+1])+'</div>').join('')
 const action=def?t('防守','Defend'):S.table.length?t('追加同点数','Match a rank'):t('出牌进攻','Attack')
 cardView(p(t('王牌 ','Trump ')+'<b class="suit-tag '+([1,2].includes(S.trump)?'red':'')+'">'+suits[S.trump]+'</b> · '+action)+
 (pairs?'<div class="skirmish">'+pairs+'</div>':'<div class="battle-pair">'+card(null)+card(null)+'</div>')+
 (S.table.length&&mine?btn(def?t('收牌','Take'):t('结束攻击','End attack'),'stop'):''),
 k=>mine&&siegeLegal(k))
},act(k){
 let a=S.hand[S.turn]
 if(k==='stop'&&S.table.length){endSiege(S.table.length%2);return}
 if(!a.includes(+k)||!siegeLegal(+k))return false
 S.table.push(...a.splice(a.indexOf(+k),1));S.turn^=1;scoreHand()
 if(S.table.length%2===0&&(S.table.length>=12||S.hand.some(a=>!a.length)))endSiege(false)
},bot(){return choose(S.hand[1].filter(siegeLegal),k=>-rank(k)-(suit(k)===S.trump?20:0))??'stop'}}
games.check={net:true,options:[['标准','Classic'],['连猜挑战','Streak']],rules:()=>variant?t('猜中可继续，每次 +1，最多连续三次。随时收分换手，猜错丢失本轮分。先得 7 分。','Keep guessing up to three times, or take your points and pass. A miss loses this streak. First to seven.'):rules('check'),init(){S.deck=deck();S.top=S.deck.pop();S.streak=0},view(){
 const guess=S.turn===handSide()
 const line=['2','3','4','5','6','7','8','9','10','J','Q','K','A'].map((r,i)=>'<b class="'+(rank(S.top)===i?'marked':'')+'">'+r+'</b>').join('')
 stage(felt('<div class="rankline">'+line+'</div><div class="comparison">'+
  '<div><small>'+t('上一张','Previous')+'</small>'+card(S.old)+'</div><div class="current"><small>'+t('现在','Current')+'</small>'+card(S.top)+'</div><div><small>'+t('下一张','Next')+'</small>'+card(null)+'</div></div>'+
  p(S.log||t('下一张会更大吗？','Higher or lower?')))+
  (guess?'<div class="predictions">'+btn('↓ '+t('更小','Lower'),'lo')+btn('↑ '+t('更大','Higher'),'hi','prime')+'</div>'+(variant&&S.streak?btn(t('收分换手 +','Take points +')+S.streak,'bank'):''):p(t('等待对方猜牌','Waiting for rival'))))
},act(k){
 const bank=()=>{
  S.log=side(S.turn)+t(' 收分 +',' takes +')+S.streak
  S.score[S.turn]+=S.streak;S.streak=0
  if(S.score[S.turn]>=7)finish(S.turn)
  S.turn^=1
 }
 if(k==='bank'&&variant&&S.streak){bank();return}
 if(!['hi','lo'].includes(k))return false
 S.old=S.top;if(!S.deck.length)S.deck=deck().filter(c=>c!==S.old);S.top=S.deck.pop()
 const d=rank(S.top)-rank(S.old)
 if(!d){S.log=t('平点 · 再猜','Tie · Guess again');return}
 const ok=(d>0)===(k==='hi');S.log=side(S.turn)+(d>0?' ↑ ':' ↓ ')+(ok?t('猜对 +1','Correct +1'):t('猜错','Miss'))
 if(variant&&ok){
  if(++S.streak===3||S.score[S.turn]+S.streak>=7)bank()
  else S.log=side(S.turn)+t(' 连中 × ',' streak × ')+S.streak
  return
 }
 if(variant)S.streak=0
 if(ok&&++S.score[S.turn]===7)finish(S.turn)
 S.turn^=1
},bot(){
 if(variant&&S.streak&&Math.abs(rank(S.top)-6)<2+S.streak)return 'bank'
 return rank(S.top)<6?'hi':'lo'
}}
function fiveRank(a){
 const r=a.map(rank).sort((a,b)=>b-a),same=a.every(k=>suit(k)===suit(a[0]))
 const count=seq(13,i=>r.filter(v=>v===i).length),u=seq(13).filter(i=>count[i]).sort((a,b)=>count[b]-count[a]||b-a)
 let high=u.length===5?(r[0]-r[4]===4?r[0]:r.join()==='12,3,2,1,0'?3:-1):-1
 const c=count[u[0]],d=count[u[1]],cat=high>=0&&same?8:c===4?7:c===3&&d===2?6:same?5:high>=0?4:c===3?3:c===2&&d===2?2:c===2?1:0
 return [cat,...(high>=0?[high]:u),0,0,0,0].slice(0,6).reduce((x,v)=>x*14+v,0)
}
function sevenRank(a){
 let v=-1;for(let i=0;i<7;i++)for(let j=0;j<i;j++)v=Math.max(v,fiveRank(a.filter((_,k)=>k!==i&&k!==j)))
 return v
}
const pokerName=v=>t(['高牌','一对','两对','三条','顺子','同花','葫芦','四条','同花顺'],['High card','Pair','Two pair','Trips','Straight','Flush','Full house','Quads','Straight flush'])[Math.floor(v/14**5)]
function riverDeal(){deal(2);S.table=[];S.phase=0;S.turn=0;S.ranks=null;S.swap=0}
function bestVisible(a){
 if(a.length<5)return -1
 if(a.length===5)return fiveRank(a)
 if(a.length===6)return Math.max(...a.map((_,i)=>fiveRank(a.filter((v,j)=>i!==j))))
 return sevenRank(a)
}
games.poker={net:true,hidden:true,options:[['标准','Classic'],['翻牌换一张','One swap']],rules:()=>variant?t('发出三张公共牌后，每人可换一张底牌。最终七选五比牌型，先赢三局。','After the flop, each player may replace one hole card. Best five of seven wins. First to three.'):rules('poker'),init:riverDeal,view(){
 const a=handSide()
 const deciding=variant&&S.phase===3&&S.swap<2&&a===S.turn
 const labels=[t('底牌','Hole cards'),t('底牌','Hole cards'),t('底牌','Hole cards'),t('翻牌','Flop'),t('转牌','Turn'),t('河牌','River'),t('摊牌','Showdown')]
 const h=i=>{
  const value=S.ranks?S.ranks[i]:bestVisible([...S.table,...S.hand[i]])
  const won=S.ranks&&S.ranks[i]>S.ranks[1-i]
  return '<div class="river-hand '+(won?'winner':'')+'">'+player(i)+fan(S.hand[i],deciding?()=>true:null)+(value>=0?p(pokerName(value)):'')+'</div>'
 }
 stage(felt('<div class="streets">'+[2,3,4,5,6].map(i=>'<span class="'+(i===Math.max(2,S.phase)?'now':'')+'">'+labels[i]+'</span>').join('')+'</div>'+fan([...S.table,...fill(5-S.table.length,null)]))+
 (S.ranks?group(h(0)+h(1)):h(a))+
 (deciding?p(t('点一张底牌换掉，或保持原牌','Tap a hole card to swap, or keep both'))+btn(t('保留两张','Keep both'),'keep','prime'):a===S.turn?btn(S.phase<2?t('看好了','Ready'):S.phase===6?t('下一局','Next round'):labels[S.phase+1],'next','prime'):p(t('等待对方','Waiting'))))
},act(k){
 if(variant&&S.phase===3&&S.swap<2){
  if(k!=='keep'){
   const h=S.hand[S.turn],index=h.indexOf(+k)
   if(index<0)return false
   h[index]=S.deck.pop()
  }
  S.swap++;S.turn^=1;return
 }
 if(k!=='next')return false
 if(S.phase===6){riverDeal();return}
 if(S.phase<2){S.turn^=1}else if(S.phase<5){S.table.push(...S.deck.splice(0,S.phase===2?3:1))}
 else{
 S.ranks=S.hand.map(h=>sevenRank([...S.table,...h]))
 if(S.ranks[0]!==S.ranks[1]){let i=+(S.ranks[0]<S.ranks[1]);if(++S.score[i]===3)finish(i,S.ranks.map(pokerName).join(' / '))}
 }
 S.phase++
},bot(){
 if(variant&&S.phase===3&&S.swap<2){
  const h=S.hand[1]
  if(bestVisible([...S.table,...h])>=14**5)return 'keep'
  return rank(h[0])<rank(h[1])?h[0]:h[1]
 }
 return 'next'
}}

