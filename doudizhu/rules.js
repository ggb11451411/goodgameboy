// 斗地主 · game rules shared by the browser and the room service.
export const INITIAL = 10_000, BASE = 100;
export const names = {
  single:'单张', pair:'对子', triple:'三张', tripleSingle:'三带一', triplePair:'三带一对',
  straight:'顺子', pairs:'连对', plane:'飞机', planeSingle:'飞机带单', planePair:'飞机带对',
  fourSingle:'四带二', fourPair:'四带两对', bomb:'炸弹', rocket:'王炸'
};
const descending = (a,b)=>b-a;
export const rank = x => x>=52 ? x-36 : 3+(x>>2);
export const sorted = cards => cards.slice().sort(descending);
const validCard = n=> Number.isInteger(n) && n>=0 && n<54;
function valid(cards){
  if(!Array.isArray(cards) || cards.length<1 || cards.length>20)return false;
  const used=new Uint8Array(54);
  for(const x of cards)if(!validCard(x)||used[x]++)return false;
  return true;
}
function pile(cards) {
  const bins=Array.from({length:18},()=>[]);
  for(const x of sorted(cards))bins[rank(x)].push(x);
  return bins;
}
function combo(type,high,cards){
  return {type,name:names[type],high,len:cards.length,cards};
}
export function beats(c,p){
  if(!c)return false;
  if(!p)return true;
  if(p.type==='rocket')return false;
  if(c.type==='rocket')return true;
  if(c.type==='bomb' && p.type!=='bomb')return true;
  return c.type===p.type && c.len===p.len && c.high>p.high;
}
function consecutive(rs){
  return rs[0] <= 14 && rs[0]-rs[rs.length-1]===rs.length-1;
}
export function analyze(cards,previous=null){
  if(!valid(cards))return null;
  const n=cards.length,bins=pile(cards),rs=[];
  for(let r=17;r>=3;--r)if(bins[r].length)rs.push(r);
  const top=rs[0], len=rs.length;
  const every=k=>rs.every(r=>bins[r].length===k);
  function result(type,high=top,body=[]){
    const order=body.length?[...body,...rs.filter(r=>!body.includes(r))]:rs;
    const c=combo(type,high,order.flatMap(r=>bins[r]));
    return beats(c,previous)?c:null;
  }
  if(len===1)return result(['','single','pair','triple','bomb'][n]);
  if(n===2&&top===17&&rs[1]===16)return result('rocket');
  if(consecutive(rs)){
    if(n>=5 && len===n)return result('straight');
    if(len>=3 && every(2))return result('pairs');
    if(every(3)) {
      const bare=result('plane');
      if(bare)return bare;
    }
  }
  const tri=rs.filter(r=>bins[r].length===3);
  if(len===2&&tri.length===1&&(n===4||n===5))
    return result(n===4?'tripleSingle':'triplePair',tri[0],tri);
  // A four of a kind with attachments counts as a normal play.
  if(n===6||n===8){
    const four=rs.find(r=>bins[r].length===4);
    if(four && (n===6 || (len===3&&rs.every(r=>r===four||bins[r].length===2))))
      return result(n===6?'fourSingle':'fourPair',four,[four]);
  }
  // A wing may use a split pair, but may not contain a rank used by the body.
  // Try multiple interpretations if a fourth consecutive triple could be a wing.
  for(const width of [1,2]){
    const k=n/(3+width);
    if(!Number.isInteger(k)||k<2||k>tri.length)continue;
    if(width===2 && (len!==2*k||rs.filter(r=>bins[r].length===2).length!==k))continue;
    for(let i=0;i<=tri.length-k;i++){
      const body=tri.slice(i,i+k);
      if(!consecutive(body))continue;
      const m=result(width===1?'planeSingle':'planePair',body[0],body);
      if(m)return m;
    }
  }
  return null;
}

// Enumerate rank combinations directly. Suits never change the strength of a move.
export function moves(hand,previous=null){
  if(!valid(hand)||previous?.type==='rocket')return [];
  const bins=pile(hand),available=[],out=[],seen=new Set();
  for(let r=3;r<=17;r++)if(bins[r].length)available.push(r);
  const wants=(type,len,high)=> !previous||
    (type===previous.type&&len===previous.len&&high>previous.high)||
    type==='rocket'||(type==='bomb'&&previous.type!=='bomb');
  const emit=(type,high,cards)=>{
    if(!wants(type,cards.length,high))return;
    if(type==='planeSingle'){
      const key=sorted(cards).join(',');
      if(seen.has(key))return;
      seen.add(key);
      const choice=analyze(cards,previous);
      if(!choice||choice.type!=='planeSingle')return;
      out.push(choice);
      return;
    }
    out.push(combo(type,high,cards));
  };
  const wings=(type,high,low,base,count,width)=>{
    const len=base.length+count*width;
    if(len>hand.length||!wants(type,len,high))return;
    const rest=available.filter(r=>(r<low||r>high)&&bins[r].length>=width);
    const wing=[];
    function attach(first,need){
      if(!need){emit(type,high,base.concat(sorted(wing)));return;}
      for(let i=first;i<rest.length;i++){
        const group=bins[rest[i]], max=width===1?Math.min(need,group.length):1;
        for(let j=1;j<=max;j++){
          for(let c=(j-1)*width;c<j*width;c++)wing.push(group[c]);
          attach(i+1,need-j);
        }
        wing.length-=max*width;
      }
    }
    attach(0,count);
  };
  for(const r of available){
    const row=bins[r];
    emit('single',r,[row[0]]);
    if(row.length>=2)emit('pair',r,row.slice(0,2));
    if(row.length>=3){
      const t=row.slice(0,3);
      emit('triple',r,t);
      wings('tripleSingle',r,r,t,1,1);
      wings('triplePair',r,r,t,1,2);
    }
    if(row.length===4){
      emit('bomb',r,row);
      wings('fourSingle',r,r,row,2,1);
      wings('fourPair',r,r,row,2,2);
    }
  }
  for(const [width,min,type] of [[1,5,'straight'],[2,3,'pairs'],[3,2,'plane']]){
    if(previous&&previous.type!==type&&!(width===3&&previous.type.startsWith('plane')))continue;
    for(let low=3;low<=15-min;low++){
      const base=[];
      for(let r=low;r<=14&&bins[r].length>=width;r++){
        base.unshift(...bins[r].slice(0,width));
        const k=r-low+1;
        if(k<min)continue;
        emit(type,r,base.slice());
        if(width===3){
          wings('planeSingle',r,low,base,k,1);
          wings('planePair',r,low,base,k,2);
        }
      }
    }
  }
  if(bins[16].length&&bins[17].length)emit('rocket',17,[53,52]);
  // Hints preserve bombs and existing sets; a legal one-turn finish goes first.
  function weight(m){
    if(m.len===hand.length)return -500;
    if(m.type==='rocket')return 500;
    if(m.type==='bomb')return 450+m.high;
    let cost=m.high-(previous?0:m.len*4),n=0;
    for(let i=0;i<m.len;i++){
      const r=rank(m.cards[i]);
      ++n;
      if(i+1<m.len&&rank(m.cards[i+1])===r)continue;
      if(n<bins[r].length)cost+=bins[r].length===4?110:bins[r].length===3?18:10;
      if(r>15&&bins[16].length&&bins[17].length)cost+=80;
      if(r>m.high)cost+=(r-3)*(r>=15?1.3:.04);
      n=0;
    }
    return cost;
  }
  return out.map(m=>[weight(m),m]).sort((a,b)=>a[0]-b[0]||a[1].high-b[1].high).map(pair=>pair[1]);
}

function insist(ok,msg){if(!ok)throw new Error(msg);}
const seatOK=i=>Number.isInteger(i)&&i>=0&&i<3;
const inc=i=>(i+1)%3;
function deal(players,start,round,dealNumber=1,supplements=[0,0,0]){
  const deck=Array.from({length:54},(_,i)=>i);
  const random=new Uint32Array(54);
  globalThis.crypto.getRandomValues(random);
  for(let i=53;i>0;i--){
    const j=Math.floor(random[i]/4294967296*(i+1));
    [deck[i],deck[j]]=[deck[j],deck[i]];
  }
  const first=seatOK(start)?start:Math.floor(random[0]/4294967296*3);
  const p=players.map(({name,bot,chips},id)=>({
    id,name,bot,chips,hand:sorted(deck.slice(id*17,(id+1)*17)),count:17,bid:null,plays:0
  }));
  return {players:p,phase:'bid',turn:first,start:first,round,deal:dealNumber,landlord:-1,bid:0,
    bottom:deck.slice(51),last:null,leader:-1,passes:0,actions:[null,null,null],bombs:0,mult:1,
    history:[],result:null,supplements};
}
// Top up only at the start of a new round, including a fresh table opened
// with a saved zero balance. A redeal preserves the original supplement.
function beginRound(players,start,round){
  const extra=players.map(p=>p.chips===0?INITIAL:0);
  players.forEach((p,i)=>p.chips+=extra[i]);
  return deal(players,start,round,1,extra);
}
export function create(players,options={}){
  insist(Array.isArray(players)&&players.length===3,'斗地主需要三位玩家');
  const p=players.map((q,id)=>{
    const name=(typeof q==='string'?q:q?.name)||'玩家'+(id+1);
    const chips=q?.chips??INITIAL;
    insist(Number.isSafeInteger(chips)&&chips>=0&&chips<=1e12,'筹码余额不正确');
    return {name:Array.from(String(name)).slice(0,16).join(''),bot:!!q?.bot,chips};
  });
  const round=Number.isSafeInteger(options.round)&&options.round>=1?options.round:1;
  return beginRound(p,options.start,round);
}
// All hidden information lives in players[].hand and bottom. Do not forward
// arbitrary room/server fields when constructing a public state.
export function view(s,seat){
  insist(seatOK(seat),'座位无效');
  const {phase,turn,start,round,deal,landlord,bid,bottom,last,leader,passes,actions,bombs,mult,history,result,supplements}=s;
  return {
    players:s.players.map(({id,name,bot,chips,hand,count,bid,plays})=>({
      id,name,bot,chips,hand:id===seat||phase==='over'?hand.slice():[],count,bid,plays
    })),phase,turn,start,round,deal,landlord,bid,bottom:phase==='bid'?[]:bottom.slice(),
    last,leader,passes,actions,bombs,mult,history,result,supplements
  };
}
function validate(s,a,seat){
  insist(a && typeof a==='object'&&!Array.isArray(a),'无效操作');
  if(a.type==='next'){
    insist(s.phase==='over','本局还没结束');
    return;
  }
  insist(s.phase!=='over','本局已经结束');
  insist(seatOK(seat)&&seat===s.turn,'还没轮到你');
  if(s.phase==='bid'){
    insist(a.type==='bid','请先叫分');
    insist(Number.isInteger(a.value)&&a.value>=0&&a.value<=3,'请叫 1 至 3 分，或选择不叫');
    insist(a.value===0||a.value>s.bid,'叫分必须比上一家高');
    return;
  }
  if(a.type==='pass'){
    insist(s.last,'首家必须出牌');
    return;
  }
  insist(a.type==='play','请选择出牌或不出');
  insist(valid(a.cards),'请选择手中不同的牌');
  insist(a.cards.every(card=>s.players[seat].hand.includes(card)),'只能出自己手上的牌');
  const m=analyze(a.cards,s.last);
  if(!m)throw new Error(analyze(a.cards)?'请出同牌型且更大的牌，或用炸弹、王炸':'所选的牌不能组成有效牌型');
  return m;
}
export function can(s,a,seat=s.turn){
  try {validate(s,a,seat);return true;}catch{return false;}
}
function finish(s,winner){
  const lord=s.landlord, landlordWon=winner===lord;
  const farmers=s.players.filter(p=>p.id!==lord);
  const spring=landlordWon ? (farmers.every(p=>p.plays===0)?'春天':'')
    : (s.players[lord].plays===1?'反春':'');
  if(spring)s.mult*=2;
  const unit=BASE*s.bid*s.mult, deltas=[0,0,0];
  let capped=false;
  if(landlordWon){
    for(const p of farmers){
      const amount=Math.min(unit,p.chips);
      deltas[p.id]=-amount;
      deltas[lord]+=amount;
      if(amount<unit)capped=true;
    }
  }else{
    const amount=Math.min(2*unit,s.players[lord].chips);
    deltas[lord]=-amount;
    for(const p of farmers)deltas[p.id]=Math.floor(amount/2)+(p.id===winner?amount%2:0);
    capped=amount<2*unit;
  }
  for(const p of s.players)p.chips+=deltas[p.id];
  s.phase='over'; s.turn=-1;
  s.result={winner,landlordWon,spring,unit,deltas,capped};
}
export function step(input,action,seat=input.turn){
  const m=validate(input,action,seat);
  const players=input.players.map(p=>({...p}));
  if(action.type==='next')return beginRound(players,inc(input.start),input.round+1);
  const s={...input,players,actions:input.actions.slice(),history:input.history.slice()};
  const p=s.players[seat],type=action.type;
  let record={type};
  if(type==='bid')record.value=action.value;
  if(type==='play'){record.combo=m;record.cards=m.cards;}
  s.actions[seat]=record;
  s.history.push({seat,...record});
  s.turn=inc(seat);
  if(type==='bid'){
    p.bid=action.value;
    if(p.bid>0)s.bid=p.bid;
    if(s.bid===3||s.players.every(p=>p.bid!==null)){
      if(!s.bid)return deal(players,inc(s.start),s.round,s.deal+1,s.supplements);
      const landlord=s.players.find(q=>q.bid===s.bid);
      s.turn=s.landlord=landlord.id;
      landlord.hand=sorted(landlord.hand.concat(s.bottom));
      landlord.count=landlord.hand.length;
      s.phase='play';s.actions=[null,null,null];
    }
  }else if(type==='pass'){
    if(++s.passes===2){
      s.last=null;s.leader=-1;s.passes=0;s.actions=[null,null,null];
    }
  }else{
    s.last=m;s.leader=seat;s.passes=0;
    p.hand=p.hand.filter(x=>!m.cards.includes(x));p.count=p.hand.length;p.plays++;
    if(m.type==='bomb'||m.type==='rocket'){s.bombs++;s.mult*=2;}
    if(p.count===0)finish(s,seat);
  }
  return s;
}
