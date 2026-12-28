// Dou Dizhu. botAction receives the same projected view as the player in this seat.
// Opposing hands are never read. Inference uses exposed bottom cards and public plays.
import {rank,moves} from './rules.js';

const PASS = Object.freeze({type:'pass'});
const play = m => ({type:'play',cards:[...m.cards]});
const explosive = m => m.type==='bomb'||m.type==='rocket';
const quad = m => m.type==='fourPair'||m.type==='fourSingle';
const size = {single:1,pair:2,triple:3,tripleSingle:4,triplePair:5,
  straight:1,pairs:2,plane:3,planeSingle:4,planePair:5,
  fourSingle:6,fourPair:8,bomb:4,rocket:2};
const width = {single:1,pair:2,triple:3,tripleSingle:3,triplePair:3,
  straight:1,pairs:2,plane:3,planeSingle:3,planePair:3,
  fourSingle:4,fourPair:4,bomb:4};
const unit = {
  single:1.23, pair:1.13, triple:1.04, tripleSingle:1, triplePair:.987,
  straight:.89, pairs:.86, plane:.73, planeSingle:.72, planePair:.71,
  fourSingle:.83, fourPair:.76, bomb:.17, rocket:.055
};

const countRanks=cards=>{
  const counts=new Uint8Array(18);
  for(const c of cards) counts[rank(c)]++;
  return counts;
};

function bid(v,hand){
  const c=countRanks(hand);
  // Prefer controls and complementary groups to many disjoint low cards.
  let strength=c[17]*2.15+c[16]*1.62+c[15]*.88+c[14]*.4+c[13]*.16;
  if(c[16]&&c[17]) strength+=.76;
  let run=0, doubles=0, triples=0, weak=0;
  for(let r=3;r<=15;r++){
    run=r<15&&c[r]?run+1:0;
    doubles=r<15&&c[r]>=2?doubles+1:0;
    if(run>=5)strength+=run===5?.33:.07;
    if(doubles>=3)strength+=doubles===3?.19:.05;
    if(c[r]===3)triples++;
    if(c[r]===4)strength+=r===15?.85:2.56;
    if(c[r]===1&&r<=11)weak++;
  }
  strength+=triples*.19-Math.max(0,weak-triples-3)*.145;
  // Every complete redeal makes the next auction slightly less conservative.
  strength+=Math.min(1.9,Math.max(0,(v.deal||1)-1)*.78);
  const offer=strength>=5.8?3:strength>=4.32?2:strength>=3.4?1:0;
  return {type:'bid',value:offer>v.bid?offer:0};
}

// A nibble per rank, with no carries between ranks. This lets us test
// submultisets in two integer operations and memoize exact residual hands.
const shift=r=>((r-3)&7)*4;
const guard=0x88888888|0;
const fits=(h,m)=>((((h|guard)-m)&guard)===guard);
// Compress both one-bit jokers to give an exact 53-bit key.
const keyOf=(a,b)=>a+2147483648*((b&0x1fffff)|((b>>>3)&0x200000));

function pattern(m,freq){
  const top=m.high,bottom=top-m.len/size[m.type]+1;
  let a=0,b=0,wing=0,split=0;
  for(const card of m.cards){
    const r=rank(card);
    if(r<11)a+=1<<shift(r); else b+=1<<shift(r);
    if(m.type!=='rocket'&&(r<bottom||r>top))
      wing+=Math.max(0,r-9)*.022+Math.max(0,r-13)*.19;
  }
  for(let r=3;r<=15;r++){
    const n=((r<11?a:b)>>>shift(r))&15;
    if(!n||n===freq[r])continue;
    if(freq[r]===4)split+=2.95;
    else if(freq[r]===3)split+=.21;
    else split+=.095;
  }
  if(freq[16]&&freq[17]&&m.type!=='rocket'&&(b&0x1100000))split+=1.9;
  const bomb=explosive(m);
  const control=Math.max(0,top-8)*.036+Math.max(0,top-12)*.094+Math.max(0,top-14)*.07;
  const weight=bomb?unit[m.type]:Math.max(.19,unit[m.type]-control)+wing+split*.15;
  return {m,a,b,wing,split,weight,bomb};
}

function planner(freq,all){
  const uses=Array.from({length:15},()=>[]);
  const finishes=new Set();
  let a=0,b=0;
  for(let r=3;r<=15;r++){
    if(r<11)a|=freq[r]<<shift(r);else b|=freq[r]<<shift(r);
  }
  b|=freq[16]<<20|freq[17]<<24;
  for(const m of all){
    finishes.add(keyOf(m.a,m.b));
    for(let r=3;r<=17;r++)if(((r<11?m.a:m.b)>>>shift(r))&15)uses[r-3].push(m);
  }
  // Bombs and long combinations first. A bounded fallback keeps very connected
  // 20-card deals from monopolizing a worker.
  for(const u of uses)u.sort((x,y)=>Number(y.bomb)-Number(x.bomb)||y.m.len-x.m.len);
  const memo=new Map([[0,0]]);
  let tests=0;
  function cost(x,y){
    const key=keyOf(x,y);
    const hit=memo.get(key);
    if(hit!==undefined)return hit;
    const pivot=x?31-Math.clz32(x&-x):63-Math.clz32(y&-y);
    let best=Infinity;
    const list=uses[pivot>>>2];
    const greedy=tests>44000;
    tests+=list.length;
    for(const p of list){
      if(!fits(x,p.a)||!fits(y,p.b)) continue;
      const candidate=p.weight+cost(x-p.a,y-p.b);
      if(candidate<best)best=candidate;
      if(greedy||best<.18)break;
    }
    memo.set(key,best);
    return best;
  }
  return {before:cost(a,b),after:m=>cost(a-m.a,b-m.b),
    oneLeft:m=>finishes.has(keyOf(a-m.a,b-m.b))};
}

function unplayed(v,hand){
  const unseen=new Uint8Array(18).fill(4,3,16);
  unseen[16]=unseen[17]=1;
  for(const c of hand)unseen[rank(c)]--;
  const publicBottom=new Set(v.bottom);
  for(const item of v.history||[]){
    if(item.type!=='play')continue;
    for(const c of item.cards||item.combo?.cards||[]){
      unseen[rank(c)]--;
      publicBottom.delete(c);
    }
  }
  return {unseen,known:countRanks(publicBottom)};
}

// Count possible higher matching combinations. This is conservative: unseen
// cards can be split between the other two hands.
function above(m,pool,known,count){
  if(m.len>count||m.type==='rocket')return 0;
  const length=m.len/size[m.type], n=width[m.type];
  const max=length>1?14:n===1?17:15;
  let possibilities=0;
  outer: for(let r=m.high+1;r<=max;r++){
    for(let i=0;i<length;i++)if(pool[r-i]<n)continue outer;
    if(known&&count===m.len&&count<=2){
      for(let i=3;i<=17;i++)if(known[i]&&i!==r)continue outer;
    }
    possibilities++;
  }
  return possibilities;
}

function choose(v,hand){
  const prev=v.last,me=v.turn;
  const answer=moves(hand,prev);
  if(!answer.length)return PASS;
  const finish=answer.find(m=>m.len===hand.length);
  if(finish)return play(finish);
  const landlord=v.landlord,next=(me+1)%3,other=(me+2)%3;
  const mate=me===landlord?-1:3-me-landlord;
  const teammateFirst=mate===next;
  const friend=mate>=0?v.players[mate].count:Infinity;
  const nextIsFoe=next!==mate;
  const count=i=>v.players[i].count;
  const small=mate>=0?count(landlord):Math.min(count(next),count(other));
  const biggest=mate>=0?count(landlord):Math.max(count(next),count(other));
  const allyLed=prev&&v.leader===mate;
  const {unseen,known}=unplayed(v,hand);
  const threat = n => mate>=0?count(landlord)===n:count(next)===n||count(other)===n;
  // Let a teammate keep their lead. Make an exception for an exposed low
  // single/pair immediately in front of an opponent who could go out.
  const cover=prev&&prev.len<=2&&nextIsFoe&&count(next)===prev.len&&
    above(prev,unseen,mate>=0?known:null,count(next))>0;
  const yieldLead=allyLed&&!cover&&
    (!nextIsFoe||friend<=4||prev.len>2||prev.high>=11||small<=3);
  if(yieldLead&&hand.length>8)return PASS;
  if(!allyLed&&prev&&teammateFirst&&friend===prev.len&&prev.len<=2&&prev.high<=10&&small>2)return PASS;

  const freq=countRanks(hand);
  const shapes=(prev?moves(hand):answer).map(m=>pattern(m,freq));
  const candidates=prev?answer.map(m=>pattern(m,freq)):shapes;
  const plan=planner(freq,shapes);
  const forced=prev&&!allyLed&&count(v.leader)<=2;
  const pressure=small<=3;
  // After a long play the landlord is often down to one last combination.
  // Don't save a bomb for a turn that may never arrive.
  const risk=prev&&!allyLed&&count(v.leader)<=6&&
    (prev.len>=4||prev.high>=14||friend<=3);
  const early=hand.length>=8&&!pressure&&!risk;
  // A lower score is better. Declining a partner's lead is cheap. Passing
  // back control to an opponent with one or two cards is a last resort.
  let best=!prev||cover||forced?Infinity:
    plan.before+(allyLed?-1.08:pressure?1.05:risk?.86:.19);
  let choice;
  const enemyRocket=biggest>=2&&unseen[16]&&unseen[17];
  const enemyBomb=biggest>=4&&unseen.some(x=>x===4);
  const canFollow=prev&&answer.some(other=>!explosive(other));
  for(const candidate of candidates){
    const {m,wing,split,bomb}=candidate;
    const after=plan.after(candidate);
    const more=above(m,unseen,mate>=0?known:null,biggest);
    const safe=m.type==='rocket'||(!more&&!enemyRocket&&(!enemyBomb||bomb));
    const close=plan.oneLeft(candidate);
    if(yieldLead&&!(close&&safe))continue;
    let score=after+wing+split*(pressure?.55:1);
    const canFinish=threat(m.len)&&more>0;
    if(!prev){
      score+=.038*(m.high-8)-.082*m.len;
      if(m.len===1&&m.high>=14)score+=.43;
      if(m.type==='triple')score+=.22;
      if(teammateFirst&&friend===m.len&&m.len<=2){
        score-=m.len===1?3.5:1.6;
        score+=(friend===1?.29:.19)*(m.high-3);
      }
      // Avoid giving an easy pickup to the landlord. Let a farmer directly
      // downstream take cheap singles; block low leads on the upstream side.
      if(mate>=0&&nextIsFoe&&m.len===1&&small<=8)
        score+=.13*Math.max(0,11-m.high);
    }else{
      score+=.025*(m.high-prev.high);
      if(m.high>=15&&!pressure)score+=.16;
      if(allyLed&&!cover&&!close&&(m.high>12||split||bomb))continue;
      if(teammateFirst&&friend===1&&!allyLed&&!more)score-=.53;
      if(nextIsFoe&&mate>=0&&m.len<=2&&prev.high<=10)
        score-=.15*Math.min(13-prev.high,m.high-prev.high);
      if(teammateFirst&&!allyLed&&friend<=3&&m.len<=2)
        score+=.1*(m.high-8);
    }
    if(bomb){
      score+=close?.51:early?3.0:pressure||risk?.63:1.45;
      if(prev&&prev.len>=5&&!pressure&&!risk&&!close)score+=.82;
      if(canFollow)score+=.24;
      if(!prev&&plan.before<1.1)score-=3.5;
    }
    if(quad(m))score+=early?1.67:.77;
    if(canFinish){
      // Don't offer a cheap single or a pair to an opponent holding exactly
      // that many cards. If trapped, make them beat the strongest blocker.
      const feed=teammateFirst&&friend===m.len&&!prev;
      score+=(m.len<=2?4.3:m.len<=4?1.7:.57)*(feed?.32:1);
      if(m.len<=2)score+=Math.min(more,12)*.32;
    }
    if(!more&&pressure)score-=.38;
    if(cover&&!more)score-=1.1;
    // Retaining the lead with one complete combination left wins the game.
    if(close)score-=safe?8.5:!more?1.7:bomb?.25:.55;
    if(score<best){best=score;choice=m}
  }
  return choice?play(choice):PASS;
}

export function botAction(v){
  if(!v||v.phase==='over')return null;
  const hand=v.players[v.turn].hand;
  if(v.phase==='bid')return bid(v,hand);
  if(v.phase!=='play'||!hand?.length)return null;
  return choose(v,hand);
}
