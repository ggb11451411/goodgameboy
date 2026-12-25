'use strict'
const suit=k=>Math.floor(k/13),rank=k=>k%13,faces='23456789TJQKA',suits='♣♦♥♠'
const face=k=>faces[rank(k)]==='T'?'10':faces[rank(k)]
const deck=()=>shuffle(seq(52))
function card(k,click=false,legal=true){
 const tag=click?'button':'span',color=id==='color',back=k==null||k===-1
 let label=back?'✦':face(k)+'<br>'+suits[suit(k)],decor=''
 if(color&&!back){
  label=rank(k)<10?rank(k):['ϟ','⟳','★'][rank(k)-10]
  if(rank(k)!==12){decor='background:'+['#7bdbfc','#ff9269','#fbd871','#9bea95'][suit(k)];label+='<br><small>'+['●','◆','▲','■'][suit(k)]+'</small>'}
 }
 return '<'+tag+' class="card '+(back?'back':!color&&[1,2].includes(suit(k))?'red':'')+'" style="'+decor+'" '+(click?'data-do="act" data-val="'+k+'" '+(legal?'':'disabled'):'')+'>'+label+'</'+tag+'>'
}
const fan=(a,legal)=>'<div class="hand">'+a.map(k=>card(k,!!legal,!legal||legal(k))).join('')+'</div>'
const handSide=()=>online()?me():bot()?0:S.turn
function cardView(content,legal,info=''){
 const a=handSide()
 turnHud(t('牌堆 ','Stock ')+S.deck.length)
 stage(p(side(1-a)+' · '+S.hand[1-a].length+t(' 张牌',' cards')+'　'+info)+'<div class="well stack">'+content+'</div>'+p(side(a)+' · '+S.hand[a].length+t(' 张手牌',' cards'))+fan(S.hand[a],legal))
}
function deal(n,pack=deck()){
 S.deck=pack;S.hand=[pack.splice(0,n),pack.splice(0,n)];S.log=''
}
const scoreHand=()=>{S.score=S.hand.map(a=>a.length)}
function refill(){if(!S.deck.length&&S.trash.length)S.deck=shuffle(S.trash.splice(0))}
function pull(p,n){for(let i=0;i<n;i++){refill();if(S.deck.length)S.hand[p].push(S.deck.pop())}}
const wild=k=>rank(k)===(id==='color'?12:6)
const canPlay=k=>wild(k)||rank(k)===rank(S.top)||suit(k)===S.suit
const hue=i=>'<b style="color:'+['#7bdbfc','#ff9269','#fbd871','#9bea95'][i]+'">'+['●','◆','▲','■'][i]+'</b>'
const switchSuit=()=>group(seq(4,i=>btn(id==='color'?hue(i):suits[i],'s'+i)).join(''))
games.eight=games.color={hidden:true,net:true,init(){
 deal(7);S.trash=[];S.top=S.deck.splice(S.deck.findIndex(k=>rank(k)<6),1)[0];S.suit=suit(S.top);scoreHand();S.skip=0
},view(){
 const valid=S.hand[S.turn].some(canPlay),mine=handSide()===S.turn
 cardView(fan([S.top])+p(t('当前花色 ','Current ')+(id==='color'?hue(S.suit):suits[S.suit]))+(mine?S.choose?switchSuit():!valid?btn(t('摸一张','Draw one'),'draw','prime'):'':p(t('等待出牌','Waiting'))),k=>mine&&!S.choose&&canPlay(k))
},act(k){
 const p=S.turn,a=S.hand[p]
 if(S.choose){if(!/^s[0-3]$/.test(k))return false;S.suit=+k[1];S.choose=false;S.turn^=1;return}
 if(k==='draw'){
  if(a.some(canPlay))return false
  refill()
  if(!S.deck.length){if(++S.skip===2)finish(S.score[0]===S.score[1]?-1:+(S.score[0]>S.score[1]));S.turn^=1;return}
  pull(p,1);scoreHand();if(!a.some(canPlay))S.turn^=1;return
 }
 if(!a.includes(+k)||!canPlay(+k))return false
 S.skip=0;S.trash.push(S.top);S.top=+k;S.suit=suit(+k);a.splice(a.indexOf(+k),1)
 if(!a.length){scoreHand();return finish(p)}
 if(wild(+k))S.choose=true
 else if(id==='color'&&rank(+k)===10)pull(1-p,2)
 else if(!(id==='color'&&rank(+k)===11))S.turn^=1
 scoreHand()
},bot(){return S.choose?'s'+choose(seq(4),i=>S.hand[1].filter(k=>suit(k)===i).length):choose(S.hand[1].filter(canPlay),k=>wild(k)?0:1)??'draw'}}
function books(p){
 let a=S.hand[p]
 for(let r=0;r<13;r++)if(a.filter(k=>rank(k)===r).length===4){S.score[p]++;S.hand[p]=a=a.filter(k=>rank(k)!==r)}
 if(!a.length&&S.deck.length){a.push(...S.deck.splice(0,Math.min(5,S.deck.length)));books(p)}
}
games.fish={hidden:true,net:true,init(){deal(7);books(0);books(1)},view(){cardView(p(S.log||t('点任意一张牌索要相同点数','Ask for the rank of any card'))+p(t('已集齐 ','Books ')+S.score.join(' / ')),()=>S.turn===handSide())},act(k){
 const p=S.turn,b=1-p;if(!S.hand[p].includes(+k))return false
 const r=rank(+k),got=S.hand[b].filter(c=>rank(c)===r)
 S.log=side(p)+' · '+face(+k)+' × '+got.length
 if(got.length){S.hand[b]=S.hand[b].filter(c=>rank(c)!==r);S.hand[p].push(...got)}
 else{let v=S.deck.pop();if(v!=null)S.hand[p].push(v);if(v==null||rank(v)!==r)S.turn=b}
 books(p);books(b);if(S.score[0]+S.score[1]===13||!S.deck.length&&S.hand.some(a=>!a.length))compare()
},bot(){return choose(S.hand[1],c=>S.hand[1].filter(k=>rank(k)===rank(c)).length)}}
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
 let def=S.table.length%2
 cardView(p(t('王牌 ','Trump ')+suits[S.trump]+' · '+(def?t('防守','Defend'):t('进攻','Attack')))+fan(S.table)+(S.table.length&&handSide()===S.turn?btn(def?t('收牌','Take'):t('结束攻击','End attack'),'stop'):''),
 k=>handSide()===S.turn&&siegeLegal(k))
},act(k){
 let a=S.hand[S.turn]
 if(k==='stop'&&S.table.length){endSiege(S.table.length%2);return}
 if(!a.includes(+k)||!siegeLegal(+k))return false
 S.table.push(...a.splice(a.indexOf(+k),1));S.turn^=1;scoreHand()
 if(S.table.length%2===0&&(S.table.length>=12||S.hand.some(a=>!a.length)))endSiege(false)
},bot(){return choose(S.hand[1].filter(siegeLegal),k=>-rank(k)-(suit(k)===S.trump?20:0))??'stop'}}
games.check={net:true,init(){S.deck=deck();S.top=S.deck.pop()},view(){
 stage('<div class="private">'+fan([...(S.old==null?[]:[S.old]),S.top])+p(S.log||t('下一张会更大吗？','Higher or lower?'))+group(btn(t('更小','Lower'),'lo')+btn(t('更大','Higher'),'hi','prime'))+'</div>')
},act(k){
 if(!['hi','lo'].includes(k))return false
 S.old=S.top;if(!S.deck.length)S.deck=deck().filter(c=>c!==S.old);S.top=S.deck.pop()
 const d=rank(S.top)-rank(S.old)
 if(!d){S.log=t('平点 · 再猜','Tie · Guess again');return}
 const ok=(d>0)===(k==='hi');S.log=side(S.turn)+(ok?' +1':' +0')
 if(ok&&++S.score[S.turn]===7)finish(S.turn)
 S.turn^=1
},bot(){return rank(S.top)<6?'hi':'lo'}}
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
function riverDeal(){deal(2);S.table=[];S.phase=0;S.turn=0;S.ranks=null}
games.poker={net:true,hidden:true,init:riverDeal,view(){
 let a=handSide()
 const h=i=>'<div>'+player(i)+fan(S.hand[i])+(S.ranks?p(pokerName(S.ranks[i])):'')+'</div>'
 stage(fan([...S.table,...fill(5-S.table.length,null)])+(S.ranks?group(h(0)+h(1)):h(a))+
 (a===S.turn?btn([t('看好了','Ready'),t('看好了','Ready'),t('翻牌','Flop'),t('转牌','Turn'),t('河牌','River'),t('摊牌','Showdown'),t('下一局','Next round')][S.phase],'next','prime'):p(t('等待对方','Waiting'))))
},act(k){
 if(k!=='next')return false
 if(S.phase===6){riverDeal();return}
 if(S.phase<2){S.turn^=1}else if(S.phase<5){S.table.push(...S.deck.splice(0,S.phase===2?3:1))}
 else{
 S.ranks=S.hand.map(h=>sevenRank([...S.table,...h]))
 if(S.ranks[0]!==S.ranks[1]){let i=+(S.ranks[0]<S.ranks[1]);if(++S.score[i]===3)finish(i,S.ranks.map(pokerName).join(' / '))}
 }
 S.phase++
},bot:()=>'next'}

