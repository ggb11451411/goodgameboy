(function(){"use strict";
/* 海湾 · 地产棋  —  pure state transitions, no DOM dependencies */
const G = (() => {
  "use strict";
  const colors = ["#ae704a","#4daecf","#c85a96","#e88835","#d34544","#eab629","#239460","#345baf"];
  const groups = colors.map(() => []);
  const board = [];
  function tile(type, name, data = {}) {
    const id = board.length;
    board.push({ id, name, type, ...data });
    return id;
  }
  function street(group, name, price, rents) {
    const build = 50 + 50 * Math.floor(group / 2);
    groups[group].push(tile('street', name, { group, price, color:colors[group], rents, build }));
  }
  function rail(name) { tile('rail', name, {price:200}); }
  function utility(name) { tile('utility', name, {price:150}); }
  tile('start', '起点');
  street(0,'船坞街',60,[3,14,42,110,175,260]);
  tile('chest','基金');
  street(0,'盐仓巷',80,[5,22,65,175,295,415]);
  tile('tax','关税',{tax:180});
  rail('海港站');
  street(1,'月牙湾',100,[6,30,92,260,405,560]);
  tile('chance','机会');
  street(1,'水手街',110,[7,34,100,285,430,590]);
  street(1,'帆影路',120,[8,40,118,310,470,620]);
  tile('jail','监狱');
  street(2,'花市街',140,[10,50,150,430,610,735]);
  utility('电厂');
  street(2,'风铃巷',150,[11,56,165,455,640,775]);
  street(2,'剧院路',160,[12,60,180,490,680,825]);
  rail('南湾站');
  street(3,'钟楼街',180,[14,70,210,545,730,905]);
  tile('chest','基金');
  street(3,'画廊路',190,[15,76,225,570,760,940]);
  street(3,'珊瑚湾',200,[16,80,240,600,810,985]);
  tile('free','自由港');
  street(4,'灯塔路',220,[18,90,270,675,845,1030]);
  tile('chance','机会');
  street(4,'红杉街',230,[19,96,285,695,885,1060]);
  street(4,'枫桥湾',240,[20,100,300,730,920,1100]);
  rail('云山站');
  street(5,'金沙滩',260,[22,110,330,775,965,1150]);
  street(5,'落日街',270,[23,116,345,795,995,1190]);
  utility('水厂');
  street(5,'金帆路',280,[24,120,365,835,1035,1250]);
  tile('gojail','入狱');
  street(6,'翠湖路',300,[26,130,390,895,1110,1290]);
  street(6,'松岛湾',310,[27,136,405,920,1135,1330]);
  tile('chest','基金');
  street(6,'山海路',330,[30,150,450,985,1210,1420]);
  rail('蓝湾站');
  tile('tax','豪宅税',{tax:100});
  street(7,'珍珠湾',360,[36,180,525,1130,1375,1630]);
  tile('chance','机会');
  street(7,'云顶岛',400,[48,190,575,1350,1690,1980]);

  const cards = {
    chance: [
      ['快艇专线','前进到起点，领取 200。','go',0],
      ['海上观光','前往灯塔路，经过起点可领 200。','go',21],
      ['压轴晚宴','前往云顶岛。','go',39],
      ['海风顺行','顺风前进 3 格。','steps',3],
      ['错过渡轮','沿原路退后 3 格。','steps',-3],
      ['特快列车','前往下一座车站，如需付租则支付双倍。','train'],
      ['检修专线','前往下一座公用设施，如需付租则支付点数的 10 倍。','power'],
      ['灯节订单','花灯大卖，收到货款 135。','cash',135],
      ['寻得沉船','交还失物获得 90。','cash',90],
      ['帆船冠军','领取奖金 160。','cash',160],
      ['逆潮拖船','付拖船费 65。','cash',-65],
      ['货轮延误','赔偿滞港费 95。','cash',-95],
      ['闯禁航区','立即入狱，经过起点无收入。','jail'],
      ['台风过境','检修屋顶，每栋房屋付 25，每座酒店付 90。','fix',25,90]
    ],
    chest: [
      ['救生勋章','获得一张出狱卡。入狱后可在掷骰前使用。','pass'],
      ['义工嘉奖','获得一张出狱卡。入狱后可在掷骰前使用。','pass'],
      ['港务分红','收到分红 100。','cash',100],
      ['小店退税','收到退税 55。','cash',55],
      ['风帆市集','摊位收入 75。','cash',75],
      ['渔场丰收','收到渔业合作社分红 145。','cash',145],
      ['修船补贴','获造船厂补贴 120。','cash',120],
      ['灯塔募捐','捐款 40 用于保护古灯塔。','cash',-40],
      ['海滩清洁','分摊清洁费 60。','cash',-60],
      ['换季保险','缴纳保险费 85。','cash',-85],
      ['码头翻修','缴纳公共工程款 100。','cash',-100],
      ['水道疏通','每栋房屋付 30，每座酒店付 100。','fix',30,100],
      ['返港庆典','前进到起点，领取 200。','go',0],
      ['违规卸货','立即入狱，经过起点无收入。','jail']
    ]
  };

  function dieIf(bad, msg) { if (bad) throw new Error(msg); }
  const validId = i => Number.isInteger(i) && i >= 0 && i < 40;
  const amountOK = n => Number.isSafeInteger(n) && n >= 0;
  const value = i => (board[i]?.price || 0) / 2;
  const cost = i => Math.ceil(value(i) * 11 / 10);
  const owned = (s,p) => board.filter(t => s.lots[t.id].owner === p).map(t=>t.id);
  const worth = (s,p) => s.players[p].cash + owned(s,p).reduce((sum,i) => {
    const t = board[i], lot = s.lots[i];
    return sum + t.price + lot.level * (t.build||0) - (lot.mortgaged ? value(i) : 0);
  },0);
  const liquid = (s,p) => s.players[p].cash + owned(s,p).reduce((sum,i)=>{
    const lot = s.lots[i];
    return sum + (lot.mortgaged ? 0 : value(i)) + lot.level * (board[i].build||0) / 2;
  },0);
  function full(s,i) {
    const set = groups[board[i]?.group], owner = s.lots[i]?.owner;
    return !!set && owner >= 0 && set.every(j=>s.lots[j].owner === owner);
  }
  function stock(s) {
    let houses=32, hotels=12;
    for (const lot of s.lots) {
      if(lot.level === 5) hotels--;
      else houses -= lot.level;
    }
    return {houses,hotels};
  }
  function rent(s,i,diceSum=7) {
    const t=board[i], lot=s.lots[i];
    if(!t?.price || lot.mortgaged) return 0;
    if(t.type === 'street') {
      return t.rents[lot.level] * (!lot.level && full(s,i) ? 2 : 1);
    }
    const n=lot.owner<0 ? 1 : board.filter(b=>b.type===t.type && s.lots[b.id].owner===lot.owner).length;
    return t.type==='rail' ? 25*(2**(n-1)) : diceSum * (n===2 ? 10 : 4);
  }
  function actor(s) {
    if(s.phase==='over') return -1;
    if(s.phase==='trade') return s.trade.to;
    if(s.phase==='auction') return s.auction.actor;
    return s.turn;
  }

  function randomSeed() {
    const r=new Uint32Array(1);
    if(typeof globalThis!=='undefined' && globalThis.crypto?.getRandomValues)
      globalThis.crypto.getRandomValues(r);
    return r[0] || 1+Math.floor(Math.random()*4294967295);
  }
  // Deterministic replays from saved state, including both shuffled decks.
  function rand(s,n) {
    let x=s.seed;
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    s.seed=x>>>0;
    return Math.floor(s.seed / 4294967296 * n);
  }
  function create(players,opts={}) {
    dieIf(!Array.isArray(players)||players.length<2||players.length>6,'请选择 2 到 6 位玩家');
    const rounds=opts.rounds??0;
    dieIf(!amountOK(rounds),'轮数无效');
    const s={
      players:players.map((p,id)=>({
        id, name:Array.from(String((typeof p==='string' ? p : p?.name) || '').trim()).slice(0,24).join('')||('玩家'+(id+1)),
        bot:!!p?.bot, pos:0, cash:1500, jail:0, passes:0, out:false
      })),
      lots:board.map(()=>({owner:-1,level:0,mortgaged:false})),
      turn:0, round:1, rounds, dice:[0,0], doubles:0, phase:'roll', offers:0,
      auction:null, trade:null, debt:null, path:[], card:null, winner:-1,
      seed:(opts.seed>>>0)||randomSeed(), decks:{}, pending:[],
      log:['开局，每人领取 1500。经过起点可领 200。']
    };
    for (const k of ['chance','chest']) {
      const deck=s.decks[k]=cards[k].map((_,i)=>i);
      for (let i=deck.length-1;i>0;i--) {
        const j=rand(s,i+1);
        [deck[i],deck[j]]=[deck[j],deck[i]];
      }
    }
    return s;
  }

  function isBuilt(s,i) {
    return groups[board[i].group]?.some(j=>s.lots[j].level>0)||false;
  }
  function checkTrade(s,a) {
    const x=s.turn, y=a.to, other=s.players[y];
    dieIf(!Number.isInteger(y)||!other||x===y||other.out,'请选择其他在场玩家');
    const pay=a.pay??0, ask=a.ask??0, give=a.give??[], take=a.take??[];
    dieIf(!amountOK(pay)||!amountOK(ask)||pay>s.players[x].cash||ask>other.cash,'交易金额无效或现金不足');
    dieIf(pay>0&&ask>0,'请填写双方的现金差额');
    for(const [list,seat] of [[give,x],[take,y]]) {
      dieIf(!Array.isArray(list)||list.length>28||list.length!==new Set(list).size,'交易地契有误');
      for(const i of list){
        dieIf(!validId(i)||s.lots[i].owner!==seat,'只能交易各自持有的地契');
        dieIf(isBuilt(s,i),'先卖掉该色组的全部建筑');
      }
    }
    dieIf(!pay&&!ask&&!give.length&&!take.length,'请选择现金或地契');
  }
  function checkAsset(s,a) {
    const i=a.lot, t=board[i], l=s.lots[i], p=s.players[s.turn];
    dieIf(!validId(i)||!t.price||l.owner!==s.turn,'请选择自己的地产');
    const set=groups[t.group];
    if(a.type==='mortgage') {
      dieIf(l.mortgaged,'已抵押');
      dieIf(isBuilt(s,i),'先卖掉该色组的全部建筑');
    } else if(a.type==='redeem') {
      dieIf(!l.mortgaged,'该地契没有抵押');
      dieIf(p.cash<cost(i),'现金不足，无法赎回');
    } else if(a.type==='build') {
      dieIf(!full(s,i),'集齐同色地契后才可建房');
      dieIf(set.some(j=>s.lots[j].mortgaged),'请先赎回本色组的全部地契');
      dieIf(l.level>=5,'已建酒店');
      dieIf(set.some(j=>s.lots[j].level<l.level),'平均建设，请先升级本组较低的地产');
      const avail=stock(s);
      dieIf(l.level===4 ? !avail.hotels : !avail.houses, l.level===4?'银行没有剩余酒店':'银行没有剩余房屋');
      dieIf(p.cash<t.build,'现金不足，无法建造');
    } else {
      if(a.type==='sellGroup') {
        dieIf(!isBuilt(s,i),'本组没有建筑');
        return;
      }
      dieIf(!l.level,'没有可出售的建筑');
      dieIf(set.some(j=>s.lots[j].level>l.level),'平均出售，请先出售本组较高的建筑');
      dieIf(l.level===5&&stock(s).houses<4,'银行房屋不足，酒店无法拆分，可整组出售');
    }
  }
  function validate(s,a) {
    dieIf(!a||typeof a.type!=='string','无效操作');
    const type=a.type, p=s.players[s.turn], phase=s.phase;
    dieIf(phase==='over','对局已结束');
    dieIf(a.seat!==undefined&&a.seat!==actor(s),'请等待轮到你');
    switch(type) {
      case 'roll': case 'pass': case 'bail':
        dieIf(phase!=='roll','当前不能掷骰');
        dieIf(type!=='roll'&&!p.jail,'当前未入狱');
        dieIf(type==='pass'&&!p.passes,'没有出狱卡');
        dieIf(type==='bail'&&p.cash<50,'保释需要 50');
        return;
      case 'end': dieIf(phase!=='end','本回合尚未完成'); return;
      case 'buy': case 'auction':
        dieIf(phase!=='buy','没有待购地产');
        dieIf(type==='buy'&&p.cash<board[p.pos].price,'现金不足，可以抵押地契或进入拍卖');
        return;
      case 'bid': case 'fold': {
        dieIf(phase!=='auction','拍卖已结束');
        if(type==='fold') return;
        dieIf(!amountOK(a.amount)||a.amount<=s.auction.bid,'出价须高于当前价格');
        dieIf(a.amount>s.players[actor(s)].cash,'现金不足，不能出价');
        return;
      }
      case 'accept': case 'reject':
        dieIf(phase!=='trade','没有待确认的交易'); return;
      case 'bankrupt':
        dieIf(phase!=='debt','没有待偿还的欠款');
        dieIf(liquid(s,s.turn)>=s.debt.amount,'仍可筹足欠款，请先卖房或抵押');
        return;
      case 'trade': case 'build': case 'sell': case 'sellGroup': case 'mortgage': case 'redeem':
        dieIf(!['roll','buy','end','debt'].includes(phase),'请先完成当前操作');
        dieIf(phase==='debt'&&(type==='build'||type==='redeem'),'请先偿还欠款');
        if(type==='trade') checkTrade(s,a); else checkAsset(s,a);
        return;
      default: throw new Error('未知操作');
    }
  }
  function can(s,a) {
    try { validate(s,a); return true; } catch (_) { return false; }
  }

  function log(s,text) {
    s.log.push(text);
    if(s.log.length>60) s.log.shift();
  }
  const nextPhase = s => s.doubles ? 'roll' : 'end';
  function finish(s) {
    const live=s.players.filter(p=>!p.out);
    live.sort((a,b)=>worth(s,b.id)-worth(s,a.id)||b.cash-a.cash||a.id-b.id);
    s.winner=live[0].id;
    s.phase='over';
    s.auction=s.trade=s.debt=null;
    s.pending=[];
    log(s,live[0].name+' 获胜，净资产 '+worth(s,s.winner)+'。');
  }
  function nextTurn(s) {
    let seat=s.turn;
    do { seat=(seat+1)%s.players.length; } while(s.players[seat].out);
    if(seat<=s.turn) {
      if(s.rounds&&s.round>=s.rounds){finish(s);return;}
      s.round++;
    }
    s.turn=seat;
    s.phase='roll';
    s.doubles=s.offers=0;
    s.card=null;
  }

  function settle(s) {
    const d=s.debt, p=s.players[s.turn];
    if(!d||p.cash<d.amount) return;
    p.cash-=d.amount;
    if(d.to>=0) s.players[d.to].cash+=d.amount;
    const target=d.to>=0 ? '向 '+s.players[d.to].name+' ' : '';
    log(s,p.name+' '+target+'支付'+d.reason+' '+d.amount+'。');
    s.debt=null;
    s.phase=nextPhase(s);
    if(d.steps) move(s,d.steps);
  }
  function charge(s,amount,reason,to=-1,steps=0) {
    const p=s.players[s.turn];
    s.phase='debt';
    s.debt={amount,reason,to,steps};
    if(p.cash>=amount) settle(s);
    else log(s,p.name+' 需要支付'+reason+' '+amount+'，还缺 '+(amount-p.cash)+'。');
  }
  function jail(s) {
    const p=s.players[s.turn];
    p.pos=10;
    p.jail=1;
    s.doubles=0;
    s.phase='end';
    if(s.path.at(-1)!==10) s.path.push(10);
    log(s,p.name+' 被送入监狱。');
  }
  function draw(s,type) {
    const p=s.players[s.turn], deck=s.decks[type], index=deck.shift();
    const [title,text,effect,n,h]=cards[type][index];
    s.card={title,text,type};
    // The two pass cards leave the public fund deck until spent or returned.
    if(effect!=='pass') deck.push(index);
    log(s,p.name+' 抽到「'+title+'」'+text);
    switch(effect) {
      case 'cash':
        if(n<0) charge(s,-n,'费用');
        else p.cash+=n;
        break;
      case 'steps': move(s,n); break;
      case 'go': move(s,(n+40-p.pos)%40||40); break;
      case 'jail': jail(s); break;
      case 'pass': p.passes++; break;
      case 'train': case 'power': {
        let count=1;
        while(board[(p.pos+count)%40].type!==(effect==='train'?'rail':'utility')) count++;
        move(s,count,effect);
        break;
      }
      case 'fix': {
        const total=owned(s,p.id).reduce((sum,i)=>sum+(s.lots[i].level===5 ? h : n*s.lots[i].level),0);
        if(total) charge(s,total,'维修费');
        else log(s,p.name+' 没有建筑，无需缴费。');
        break;
      }
    }
  }
  function returnPass(s) {
    s.decks.chest.push(s.decks.chest.includes(0) ? 1 : 0);
  }
  function move(s,steps,bonus='') {
    const p=s.players[s.turn];
    for(let k=0;k<Math.abs(steps);k++) {
      p.pos=(p.pos+(steps>0?1:39))%40;
      s.path.push(p.pos);
      if(!p.pos&&steps>0){ p.cash+=200; log(s,p.name+' 经过起点，领取 200。'); }
    }
    const t=board[p.pos], l=s.lots[p.pos];
    s.phase=nextPhase(s);
    if(t.price) {
      if(l.owner<0) {
        s.phase='buy';
        log(s,p.name+' 抵达 '+t.name+'，地价 '+t.price+'。');
      } else if(l.owner===s.turn) log(s,p.name+' 回到自己的 '+t.name+'。');
      else if(l.mortgaged) log(s,t.name+' 已抵押，免租。');
      else {
        const sum=s.dice[0]+s.dice[1];
        const rentDue=bonus==='power' ? sum*10 : rent(s,p.pos,sum)*(bonus==='train'?2:1);
        charge(s,rentDue,t.name+'租金',l.owner);
      }
    } else if(t.type==='gojail') jail(s);
    else if(t.type==='chance'||t.type==='chest') draw(s,t.type);
    else if(t.type==='tax') charge(s,t.tax,t.name);
    else if(t.type==='jail') log(s,p.name+' 来监狱探访，可自由离开。');
    else if(t.type==='free') log(s,p.name+' 在自由港休息。');
  }
  function roll(s) {
    const p=s.players[s.turn], a=1+rand(s,6), b=1+rand(s,6);
    s.dice=[a,b];
    s.card=null;
    log(s,p.name+' 掷出 '+a+' + '+b+'。');
    if(p.jail) {
      s.doubles=0;
      if(a===b) {
        p.jail=0;
        log(s,p.name+' 掷出对子，出狱前进，本次不连掷。');
      } else if(p.jail<3) {
        p.jail++;
        s.phase='end';
        log(s,p.name+' 留在监狱，下回合可再试。');
        return;
      } else {
        p.jail=0;
        charge(s,50,'保释金',-1,a+b);
        return;
      }
    } else {
      s.doubles=a===b ? s.doubles+1 : 0;
      if(s.doubles===3) {
        log(s,'连续三次掷出对子。');
        jail(s);
        return;
      }
    }
    move(s,a+b);
  }

  function buy(s,seat,i,price) {
    s.players[seat].cash-=price;
    s.lots[i].owner=seat;
    log(s,s.players[seat].name+' 以 '+price+' 买下 '+board[i].name+'。');
    if(full(s,i)) log(s,s.players[seat].name+' 集齐同色地契，空地租金翻倍。');
  }
  function rotateAuction(s,after) {
    const a=s.auction;
    a.active=a.active.filter(i=>i===a.leader || s.players[i].cash>a.bid);
    if(a.active.length>(a.leader>=0?1:0)) {
      do {after=(after+1)%s.players.length;} while(!a.active.includes(after)||after===a.leader);
      a.actor=after;
      return;
    }
    if(a.leader>=0) buy(s,a.leader,a.lot,a.bid);
    else log(s,board[a.lot].name+' 无人出价，流拍。');
    s.auction=null;
    if(s.pending.length) auction(s,s.pending.shift());
    else if(s.players[s.turn].out) nextTurn(s);
    else s.phase=nextPhase(s);
  }
  function auction(s,i) {
    s.phase='auction';
    s.auction={lot:i,bid:0,leader:-1,actor:-1,active:s.players.filter(p=>!p.out&&p.cash>0).map(p=>p.id)};
    log(s,'拍卖 '+board[i].name+'，起拍价 1。');
    rotateAuction(s,s.turn);
  }
  function bankrupt(s) {
    const p=s.players[s.turn], to=s.debt.to, creditor=s.players[to];
    const list=owned(s,p.id);
    for(const i of list) {
      const l=s.lots[i];
      p.cash+=l.level*(board[i].build||0)/2;
      l.level=0; l.owner=to;
      if(!creditor) l.mortgaged=false;
    }
    if(creditor) {
      creditor.cash+=p.cash;
      creditor.passes+=p.passes;
    } else {
      for(let j=0;j<p.passes;j++) returnPass(s);
      s.pending=list;
    }
    p.cash=p.passes=p.jail=0;
    p.out=true;
    s.doubles=0;
    s.debt=null;
    log(s,p.name+' 破产，资产移交给'+(creditor?creditor.name:'银行')+'。');
    if(s.players.filter(q=>!q.out).length===1) finish(s);
    else if(s.pending.length) auction(s,s.pending.shift());
    else nextTurn(s);
  }
  function asset(s,a) {
    const p=s.players[s.turn], i=a.lot, t=board[i], l=s.lots[i];
    if(a.type==='mortgage') {
      l.mortgaged=true;
      p.cash+=value(i);
      log(s,p.name+' 抵押 '+t.name+'，获得 '+value(i)+'。');
    } else if(a.type==='redeem') {
      l.mortgaged=false;
      p.cash-=cost(i);
      log(s,p.name+' 花 '+cost(i)+' 赎回 '+t.name+'。');
    } else if(a.type==='build') {
      l.level++;
      p.cash-=t.build;
      log(s,p.name+' 花 '+t.build+' 在 '+t.name+(l.level===5?' 建成酒店。':' 建造第 '+l.level+' 栋房屋。'));
    } else if(a.type==='sell') {
      l.level--;
      p.cash+=t.build/2;
      log(s,p.name+' 在 '+t.name+' 出售一级建筑，获得 '+t.build/2+'。');
    } else {
      let proceeds=0;
      for(const j of groups[t.group]) {
        proceeds+=s.lots[j].level*t.build/2;
        s.lots[j].level=0;
      }
      p.cash+=proceeds;
      log(s,p.name+' 出售 '+t.name+' 同色组全部建筑，获得 '+proceeds+'。');
    }
    settle(s);
  }
  function trade(s,accept) {
    const {from,to,give,take,pay,ask,resume}=s.trade, x=s.players[from], y=s.players[to];
    if(accept) {
      x.cash+=ask-pay;
      y.cash+=pay-ask;
      for(const i of give) s.lots[i].owner=to;
      for(const i of take) s.lots[i].owner=from;
      const text=(list,amount)=>[...list.map(i=>board[i].name),...(amount?[amount+' 现金']:[])].join('、')||'无';
      log(s,x.name+' 与 '+y.name+' 成交：'+text(give,pay)+' ⇄ '+text(take,ask)+'。');
    } else log(s,y.name+' 拒绝交易。');
    s.phase=resume;
    s.trade=null;
    settle(s);
  }

  function step(input,a) {
    validate(input,a);
    const s={...input, path:[], players:input.players.map(p=>({...p})), lots:input.lots.map(l=>({...l})),
      dice:input.dice.slice(), log:input.log.slice(), pending:input.pending.slice(),
      decks:{chance:input.decks.chance.slice(),chest:input.decks.chest.slice()}};
    if(s.auction) s.auction={...s.auction,active:s.auction.active.slice()};
    const p=s.players[s.turn];
    switch(a.type) {
      case 'roll': roll(s); break;
      case 'bail':
        p.cash-=50;
        p.jail=0;
        log(s,p.name+' 支付保释金 50，可以掷骰。');
        break;
      case 'pass':
        p.passes--;
        returnPass(s);
        p.jail=0;
        log(s,p.name+' 使用出狱卡，可以掷骰。');
        break;
      case 'end': nextTurn(s); break;
      case 'buy':
        buy(s,s.turn,p.pos,board[p.pos].price);
        s.phase=nextPhase(s);
        break;
      case 'auction': auction(s,p.pos); break;
      case 'bid': case 'fold': {
        const bidder=actor(s), au=s.auction;
        if(a.type==='bid') {
          au.bid=a.amount;
          au.leader=bidder;
          log(s,s.players[bidder].name+' 出价 '+a.amount+'。');
        } else {
          au.active=au.active.filter(i=>i!==bidder);
          log(s,s.players[bidder].name+' 退出拍卖。');
        }
        rotateAuction(s,bidder);
        break;
      }
      case 'trade':
        s.trade={from:s.turn,to:a.to,give:(a.give??[]).slice(),take:(a.take??[]).slice(),pay:a.pay??0,ask:a.ask??0,resume:s.phase};
        s.offers++;
        s.phase='trade';
        log(s,p.name+' 向 '+s.players[a.to].name+' 提出交易。');
        break;
      case 'accept': case 'reject': trade(s,a.type==='accept'); break;
      case 'bankrupt': bankrupt(s); break;
      default: asset(s,a);
    }
    return s;
  }
  return {create,step,can,actor,worth,owned,full,stock,liquid,value,cost,rent,colors,groups,board};
})();
// A public-information player. The same policy can move for a disconnected seat.
// No deck, seed or predicted dice are used. All bids and prices are in whole coins.
function botAction(s) {
  if (s.phase === 'over') return null;
  const me = G.actor(s), p = s.players[me], lots = s.lots, board = G.board;
  const mine = G.owned(s, me);
  const act = (type, lot) => lot === undefined ? {type} : {type, lot};
  const legal = move => G.can(s, move);
  const districts = G.groups;
  const same = i => board[i].type === 'street' ? districts[board[i].group] :
    board.filter(b => b.type === board[i].type).map(b => b.id);
  const count = (ids, owner) => ids.reduce((n,i) => n + (lots[i].owner === owner), 0);
  const finalRound = s.rounds > 0 && s.round >= s.rounds;
  const style = [.98, 1.12, .94, 1, 1.07, .88][me] || 1;
  const traffic = (from,i) => Math.max(0, 6 - Math.abs(7 - (i - from + board.length) % board.length));
  let exposure = 0, largest = 0, vacant = 0;
  for (const b of board) {
    const i = b.id, o = lots[i].owner;
    if (b.price && o < 0) vacant++;
    if (o < 0 || o === me || lots[i].mortgaged) continue;
    const rent = G.rent(s,i,7);
    largest = Math.max(largest, rent);
    exposure += traffic(p.pos,i) * rent / 36;
  }
  const reserve = Math.round(Math.min(410, 115 + .13*largest + .84*exposure)*style);

  // If a district is almost assembled, invest more to finish it or block a rival.
  function estimate(i) {
    const b = board[i], ids = same(i), n = count(ids, me);
    const completes = n+1 === ids.length;
    const blocks = s.players.some(q=>q.id !== me && !q.out && count(ids,q.id) === ids.length-1);
    let ratio = b.type === 'rail' ? 1.13 + .17*n :
        b.type === 'utility' ? (n ? 1.23 : .96) : completes ? 1.78 : n ? 1.27 : blocks ? 1.26 : 1.08;
    if (b.type === 'street' && b.group >= 2 && b.group <= 5) ratio += .07;
    if (finalRound) ratio = 1;
    const floor = finalRound ? 0 : (completes ? .30 : n || blocks ? .66 : .92) * reserve;
    return Math.max(0, Math.floor(Math.min(b.price*ratio, p.cash-floor)));
  }

  // Price the entire portfolio on each side of a trade, counting set bonuses and
  // mortgage costs. The counterparty never sees the actor's cash as free money.
  const networks = ['rail','utility'].map(t=>board.filter(b=>b.type === t).map(b=>b.id));
  function assess(who, give, take) {
    const owns = i => (lots[i].owner === who && !give.includes(i)) || take.includes(i);
    let value = 0;
    for (const ids of [...districts,...networks]) {
      let base = 0, n = 0, cost = 0;
      for (const i of ids) if (owns(i)) {
        n++;
        base += board[i].price;
        if (lots[i].mortgaged) cost += G.cost(i);
      }
      if (!n) continue;
      const t = board[ids[0]].type;
      const weight = t === 'street' ? (n === ids.length ? 1.62 : n>1 ? 1.11 : 1) :
         t === 'rail' ? (1 + .13*n) : (n === 2 ? 1.22 : .94);
      value += base*(finalRound ? 1 : weight) - cost;
    }
    return value;
  }
  function tradeDelta(other, give, take) {
    return [assess(me,give,take)-assess(me,[],[]), assess(other,take,give)-assess(other,[],[])];
  }
  if (s.phase === 'trade') {
    // An absent human may be on automatic play. Never agree to a voluntary
    // exchange for someone who is not at the table.
    if (!p.bot) return act('reject');
    const t = s.trade, cash = (t.pay??0)-(t.ask??0);
    const [ours,theirs] = tradeDelta(t.from, t.take||[], t.give||[]);
    const gain = ours+cash, theirGain = theirs-cash;
    const funded = cash >= 0 || p.cash+cash >= reserve*.62;
    const fair = gain >= Math.max(6, theirGain*.37, -cash*.08);
    return act(funded && fair && legal(act('accept')) ? 'accept' : 'reject');
  }

  // Prefer a cheap mortgage to giving up a developed street. If the bank is out
  // of houses, a whole-district sale can be the only way to pay a creditor.
  function raiseFunds(need, protect = [], allowSale = false) {
    const choices = [];
    function offer(type, i, money, penalty) {
      if (!money) return;
      choices.push({move:act(type,i), score:penalty/money + .15*Math.abs(money-need)/Math.max(need,money)});
    }
    for (const i of mine) {
      if (protect.includes(i) || lots[i].mortgaged) continue;
      const b = board[i], level = lots[i].level;
      if (!level) {
        const loan = G.value(i);
        offer('mortgage',i,loan,loan*(G.full(s,i) ? .41 : .1) + G.rent(s,i,7)*.7);
      } else if (allowSale) {
        const loss = b.rents[level] - b.rents[level-1];
        offer('sell',i,b.build/2, b.build*.32 + loss*.24);
        const ids = same(i);
        if (level===5 && G.stock(s).houses < 4) {
          const proceeds = ids.reduce((sum,j)=>sum+lots[j].level*board[j].build/2,0);
          offer('sellGroup',i,proceeds,proceeds*4);
        }
      }
    }
    return choices.sort((a,b)=>a.score-b.score).find(c=>legal(c.move))?.move;
  }
  if (s.phase === 'debt') {
    if (legal(act('bankrupt'))) return act('bankrupt');
    const move = raiseFunds(s.debt.amount-p.cash, [], true);
    return move || mine.map(i=>act('sellGroup',i)).find(legal) || act('bankrupt');
  }
  if (s.phase === 'auction') {
    const {lot,bid} = s.auction, limit = estimate(lot), list = board[lot].price;
    if (bid>=limit) return act('fold');
    // Open below list and use meaningful raises, leaving room for human bids.
    const next = bid ? bid + Math.max(10,list*.18) : list*.55;
    const move = {type:'bid',amount:Math.min(limit, Math.ceil(next/5)*5)};
    return legal(move) ? move : act('fold');
  }
  if (s.phase === 'buy') {
    const i=p.pos, b=board[i], ids=same(i);
    if (estimate(i)>=b.price && legal(act('buy'))) return act('buy');
    if (b.type==='street' && !finalRound && count(ids,me)===ids.length-1) {
      if (p.cash>=b.price && legal(act('buy'))) return act('buy');
      const available = mine.filter(j=>!ids.includes(j) && !lots[j].mortgaged && !G.full(s,j));
      if (available.reduce((v,j)=>v+G.value(j),p.cash)>=b.price) {
        const move = raiseFunds(b.price-p.cash, mine.filter(j=>!available.includes(j)));
        if (move) return move;
      }
    }
    return act('auction');
  }
  if (s.phase === 'roll') {
    // Rush out while many deeds are still for sale. Avoid high rents late on.
    if (p.jail && (vacant >= 7 || exposure < 32 || p.jail >= 3)) {
      if (p.passes && legal(act('pass'))) return act('pass');
      if (p.jail < 3 && p.cash > reserve+50 && legal(act('bail'))) return act('bail');
    }
    return act('roll');
  }

  // Stagger unsolicited offers. Each offer to a person completes one of
  // their districts. Give human players time to negotiate before the bots
  // start buying one another's missing deeds.
  const mixed = s.players.some(q=>!q.bot && !q.out);
  const askBot = !mixed ? (s.round+me)%3===0 : s.round>=10 && (s.round+me)%4===0;
  const askHuman = mixed && s.round>=10 && (s.round-10)%12===me;
  if (p.bot && !s.offers && !finalRound && s.round>=4 && (askBot||askHuman) && vacant<=13) {
    let best=null, score=0;
    function quote(to, give, take) {
      const other = s.players[to];
      if (!other || other.out || !(other.bot ? askBot : askHuman)) return;
      const completes = give.some(i=>board[i].type==='street' && count(same(i),to)===same(i).length-1);
      if (!completes && (!other.bot || (mixed && s.round<14))) return;
      const [ours,theirs] = tradeDelta(to,give,take);
      const surplus = ours+theirs;
      if (surplus < 30 || surplus <= score) return;
      const pay = Math.round((ours-surplus*.50)/10)*10;
      if (!other.bot && -pay>Math.min(360,other.cash*.40)) return;
      if (p.cash-pay<reserve || other.cash+pay<180) return;
      const move = {type:'trade', to, give, take, pay:Math.max(0,pay), ask:Math.max(0,-pay)};
      if (legal(move)) { best=move; score=surplus; }
    }
    const spares = mine.filter(j=>!lots[j].level && !G.full(s,j));
    for (const ids of districts) {
      if (count(ids,me) !== ids.length-1) continue;
      const i=ids.find(j=>lots[j].owner!==me), to=lots[i].owner;
      quote(to,[],[i]);
      for (const j of spares) if(!ids.includes(j)) quote(to,[j],[i]);
    }
    if (askHuman) for (const q of s.players) if (!q.bot && !q.out) {
      const options=G.owned(s,q.id).filter(i=>!G.full(s,i));
      for (const j of spares) if (board[j].type==='street' && count(same(j),q.id)===same(j).length-1) {
        quote(q.id,[j],[]);
        for (const i of options) if (!same(j).includes(i)) quote(q.id,[j],[i]);
      }
    }
    if (best) return best;
  }
  // Buildings count at full value in timed games. Even on the last round,
  // build if another player can still land on the newly improved streets.
  if (!finalRound || s.players.some(q=>q.id>me && !q.out)) {
    const choices=[];
    for (const i of mine) {
      const b=board[i], l=lots[i];
      if (!finalRound && l.mortgaged && p.cash >= G.cost(i)+reserve) {
        const n=count(same(i),me);
        const priority = G.full(s,i) ? 2.8 : b.type==='rail' ? .22*n : .16;
        choices.push({move:act('redeem',i), score:priority});
      }
      if (b.type!=='street' || l.level>=5 || l.mortgaged || !G.full(s,i)) continue;
      if (p.cash < reserve+b.build) continue;
      const level = l.level, gain=b.rents[level+1]-b.rents[level]*(level===0 ? 2 : 1);
      const visits = s.players.reduce((n,q)=>n+(q.id===me || q.out ? 0 : traffic(q.pos,i)),0);
      const score=(gain/b.build + (level<3 ? .51 : 0))*(1+visits/30);
      choices.push({move:act('build',i),score});
    }
    const best=choices.sort((a,b)=>b.score-a.score).find(c=>legal(c.move));
    if (best) return best.move;
  }
  return act('end');
}
// The server owns online dice, card order and AI. Browsers submit only the current seat's choices.
;(function (root) {
  "use strict";
  root.HarborNet = function HarborNet(onUpdate, onError) {
    const endpoint = "https://ggb-harbor-estates.glitteringlatch32.chatgpt.site/api/room";
    const key = "ggb.harbor.room.v1";
    let auth=null, view=null, serial=0, timer=null, pending=false, failures=0, fallback;
    let controller=null;
    const notify = msg=>{ if(typeof onError==="function") onError(msg); };
    const publish = info=>{ if(typeof onUpdate==="function") onUpdate(info); };
    function read(code) {
      if(fallback && (!code || fallback.code===code)) return fallback;
      for(const kind of ["sessionStorage","localStorage"]) try {
        const data=JSON.parse(root[kind].getItem(key));
        if(data && (!code || data.code===code) && /^[1-9]\d{4}$/.test(data.code) && /^[0-9a-f]{48}$/.test(data.token)) return data;
      } catch {}
      return null;
    }
    function store(item) {
      fallback=item;
      for(const name of ["sessionStorage","localStorage"]) try {
        const storage=root[name];
        if(item) storage.setItem(key,JSON.stringify(item));
        else if(JSON.parse(storage.getItem(key))?.token===auth?.token) storage.removeItem(key);
      } catch {}
    }
    function stop(forget, announce) {
      ++serial;
      clearTimeout(timer);
      controller?.abort();
      controller=null;
      if(forget) store(null);
      pending=false;
      auth=null;view=null;failures=0;
      if(announce) publish(null);
    }
    function schedule(next) {
      clearTimeout(timer);
      if(!auth || !view) return;
      const delay=next ?? (failures ? Math.min(8200,1000*2**failures) :
        root.document?.hidden ? 3800 : view.game?.phase==="over" ? 6500 : 1050 + Math.random()*180);
      timer=setTimeout(()=>run("sync"), delay);
    }
    async function run(op, fields={}) {
      const poll=op==="sync", entering=op==="join"||op==="create"||op==="resume";
      if(pending) return false;
      if(entering && view) {notify("请先离开当前房间。"); return false;}
      if(!entering && (!auth||!view)) return false;
      if(root.location?.protocol==="file:" && !root.HARBOR_API) {
        notify("好友房间需要联网版。离线版可用同屏模式。"); return false;
      }
      if(op==="resume") {
        auth=read(fields.code);
        if(!auth) {notify("这台设备还没有可恢复的房间。");return false;}
      }
      const payload = {v:1,op:op==="resume"?"sync":op,...fields};
      if(auth && op!=="create" && op!=="join") {
        payload.code=auth.code;
        payload.token=auth.token;
        if(view) payload.rev=view.rev;
      }
      pending=!poll;
      clearTimeout(timer);
      const marker=++serial;
      controller?.abort();
      const request = controller=new AbortController();
      const timeout=setTimeout(()=>request.abort(),9500);
      let data;
      try {
        const response = await root.fetch(endpoint,{
          method:"POST",headers:{"Content-Type":"application/json"},cache:"no-store",
          body:JSON.stringify(payload),signal:request.signal
        });
        data=await response.json();
        if(!data || data.reason==="server" || (!data.error&&!data.code&&!data.left)) throw Error("network");
      } catch {
        if(marker!==serial) return false;
        pending=false;
        if(op==="leave") {
          stop(true,true);
          notify("已离开本机，掉线 90 秒后由电脑接管。");
          return true;
        }
        if(view && view.online) {
          view={...view,online:false};
          publish(view);
        }
        failures++;
        if(!poll || failures===1) notify(view ? "网络中断，正在自动重连…" : "暂时连不上房间服务，请稍后重试。");
        if(entering) auth=null;
        schedule();
        return false;
      } finally {
        clearTimeout(timeout);
      }
      if(marker!==serial) return false;
      pending=false;
      controller=null;
      failures=0;
      if(data.error) {
        if((data.reason==="gone" || data.reason==="lost") && auth) stop(true,true);
        else {
          if(entering) auth=null;
          schedule(data.reason==="stale" ? 0 : 1600);
        }
        if(!poll || data.reason!=="stale") notify(data.error);
        return false;
      }
      if(op==="leave") {stop(true,true);return true;}
      const {token,...info}=data;
      if(token) auth={token,code:info.code};
      if(entering) store(auth);
      if(!("game" in info)) info.game=view?.game??null;
      info.online=true;
      const different=!view || !view.online || view.rev!==info.rev || JSON.stringify(view.seats)!==JSON.stringify(info.seats);
      view=info;
      schedule();
      if(different) publish(view);
      return true;
    }
    return {
      create:(name,limit=0)=>run("create",{name,limit}),
      join:(code,name)=>run("join",{name,code:String(code).trim()}),
      resume:code=>run("resume",{code}),
      saved:code=>read(code)?.code || null,
      start:(bots=0)=>run("start",{bots}),
      act:action=>run("act",{action}),
      leave:()=>run("leave"),
      disconnect:()=>stop(false,false)
    };
  };
})(globalThis);
const paths={
 sound:'<path d="M11 4 5 9H2v6h3l6 5zM15 8q4 4 0 8M18 5q7 7 0 14"/>',
 mute:'<path d="M11 4 5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6"/>',
 rules:'<path d="M2 4q5-2 10 1 5-3 10-1v16q-5-2-10 1-5-3-10-1zM12 5v16M5 8l4 .5M5 12l4 .5M19 8l-4 .5M19 12l-4 .5"/>',
 users:'<circle cx="9" cy="7" r="3.7"/><path d="M2 20v-2a7 6 0 0 1 14 0v2M16 4c4 0 5 6 1 7M18 14q4 1 4 6"/>',
 human:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-1a8 7 0 1 1 16 0v1"/>',
 bot:'<rect x="3" y="7" width="18" height="13" rx="4"/><path d="M12 7V3M10.7 3h2.6M8 12v2M16 12v2M1 12v3M23 12v3M10 17h4"/>',
 globe:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20M4 6q8 3 16 0M4 18q8-3 16 0"/>',
 edit:'<path d="m4 16 12-12q2.5-2 4 0t0 4L8 20l-5 1zM14 6l4 4"/>',
 dice:'<rect x="3" y="3" width="18" height="18" rx="4" transform="rotate(-12 12 12)"/><g fill="currentColor" stroke="none">'+[[7,9],[15,7],[12,12],[9,17],[17,15]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="1.45"/>').join('')+'</g>',
 plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',close:'<path d="m5 5 14 14M19 5 5 19"/>',
 building:'<path d="M4 21V3h10v18m0-13h6v13M2 21h20M8 7h2M8 11h2M8 15h2m7-3h.1M17 16h.1"/>',
 trade:'<path d="M3 7h17l-5-5M21 17H4l5 5"/>', log:'<path d="M6 3h12v18H4V3zM8 8h6m-6 4h6m-6 4h4M18 7h3v14h-3"/>',
 home:'<path d="m2 11 10-9 10 9M5 9v12h5v-7h4v7h5V9"/>',
 copy:'<rect x="8" y="8" width="13" height="14" rx="2"/><path d="M15 5V2H2v13h3"/>',
 crown:'<path d="M4 17 2 6l6 4 4-7 4 7 6-4-2 11ZM5 21h14"/>',
 time:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 fast:'<path d="m3 5 8 7-8 7zm10 0 8 7-8 7z"/>',
 arrow:'<path d="m9 6 6 6-6 6"/>',
 wheel:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/>'+Array.from({length:8},(_,i)=>'<path d="M12 10V1" transform="rotate('+i*45+' 12 12)"/>').join(''),
 anchor:'<circle cx="12" cy="4" r="2.4"/><path d="M12 6v16M7 9h10M2 14q1 7 10 8 9-1 10-8M1 18l1-4 4 2m12 0 4-2 1 4"/>',
};
function icon(n,size=19){return '<svg class="icon" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+paths[n]+'</svg>'}
const tones=[
 ['#ffb19a','#f34b39','#a01719','#590e18'],['#b9e6ff','#419bf3','#1552ad','#102e64'],['#b4ffdc','#25cc8f','#07855c','#044538'],['#fffbc4','#ffbf21','#da750c','#844005'],['#ecd1ff','#bf81ee','#7a37b6','#411869'],['#ffcee9','#fa75b0','#bc3166','#671333']
];
function definitions(){
return '<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>'+tones.map(([glint,base,shade,deep],i)=>`
<radialGradient id="head${i}" cx=".32" cy=".23" r=".75"><stop stop-color="${glint}"/><stop offset=".38" stop-color="${base}"/><stop offset=".88" stop-color="${shade}"/><stop offset="1" stop-color="${deep}"/></radialGradient>
<linearGradient id="barrel${i}"><stop stop-color="${deep}"/><stop offset=".1" stop-color="${shade}"/><stop offset=".22" stop-color="${base}"/><stop offset=".32" stop-color="${glint}"/><stop offset=".49" stop-color="${base}"/><stop offset=".77" stop-color="${shade}"/><stop offset=".94" stop-color="${deep}"/><stop offset="1" stop-color="${base}"/></linearGradient>
<g id="p${i}" stroke="${deep}" stroke-width=".9" fill="url(#barrel${i})">
<path d="M3 42v-4h34v4C37 51 3 51 3 42Z"/><ellipse cx="20" cy="38" rx="17" ry="6.6" fill="url(#head${i})"/>
<path d="M7 36c0-3 7-7 7-16h12c0 9 7 13 7 16C33 42 7 42 7 36Z"/><ellipse cx="20" cy="21" rx="9" ry="3.2"/>
<circle cx="20" cy="12.4" r="10.4" fill="url(#head${i})"/>
<ellipse cx="16" cy="8" rx="3.4" ry="1.8" fill="#fff" fill-opacity=".72" stroke="none" transform="rotate(-36 16 8)"/>
<path d="M5 40q8 6 25 3M9 36q1 2 7 2" stroke="white" stroke-opacity=".48" fill="none"/></g>`).join('')+`
<linearGradient id="face" x1="0" x2=".8" y2="1"><stop stop-color="#fffef5"/><stop offset=".6" stop-color="#fff3d7"/><stop offset="1" stop-color="#e3c796"/></linearGradient>
<linearGradient id="dieEdge"><stop stop-color="#986b42"/><stop offset=".25" stop-color="#dfba89"/><stop offset=".55" stop-color="#fff5d7"/><stop offset=".83" stop-color="#97734f"/><stop offset="1" stop-color="#ca9d6e"/></linearGradient>
<radialGradient id="pip" cx=".5" cy=".8" r=".7"><stop stop-color="#35435a"/><stop offset="1" stop-color="#080f1d"/></radialGradient>
</defs></svg>`
}
function pawn(i){return `<svg class="pawn" aria-hidden="true" viewBox="0 0 40 51"><use href="#p${i}"/></svg>`}
function die(n){
const p=[[0,0],[1,1],[2,2],[0,2],[2,0],[0,1],[2,1]];
return `<svg class="die" viewBox="0 0 100 100" role="img" aria-label="${n} 点">
<rect x="5" y="12" width="90" height="84" rx="17" fill="url(#dieEdge)" stroke="#664428" stroke-width="1.2"/>
<rect x="5" y="3" width="90" height="84" rx="17" fill="url(#face)" stroke="#fff6d4" stroke-width="1.8"/>
<path d="M12 20Q12 9 25 9H72" stroke="white" stroke-width="3" stroke-linecap="round" fill="none"/>
${[[],[1],[0,2],[0,1,2],[0,2,3,4],[0,1,2,3,4],[0,2,3,4,5,6]][n].map(v=>`<circle cx="${27+23*p[v][0]}" cy="${23+22*p[v][1]}" r="${n===1?11:7.2}" fill="${n===1?'#bc3b27':'url(#pip)'}" stroke="#fffde9" stroke-width="1.5"/>`).join('')}</svg>`
}
const engravings={
rail:'<rect x="7" y="2" width="26" height="29" rx="6" fill="currentColor"/><path d="M7 36h26M13 30l-8 9m22-9 8 9" stroke-width="3"/><g stroke="none" fill="#fff4d3"><rect x="10" y="10" width="9" height="10" rx="1"/><rect x="21" y="10" width="9" height="10" rx="1"/><circle cx="13" cy="25" r="2.3"/><circle cx="27" cy="25" r="2.3"/><rect x="14" y="5" width="12" height="2.5" rx="1"/></g>',
start:'<path d="M1 20 18 5v9h19v12H18v9Z" fill="currentColor"/>',
jail:'<path d="M4 34V12a16 11 0 0132 0v22ZM2 37h36M3 13h34M11 14v19m9-19v19m9-19v19M5 30h30" stroke-width="3"/><circle cx="20" cy="7.5" r="2" fill="currentColor"/>',
gojail:'<path d="M3 13 7 7l13-4 13 4 4 6-5 6H8ZM9 20h22c0 7-22 7-22 0Z" fill="currentColor"/><path d="m20 6 5 3-2 6h-6l-2-6z" fill="#ffe7a4"/><path d="M12 24c-1 13 17 13 16 0M3 38l9-5 8 5 8-5 9 5" stroke-width="3"/>',
free:'<circle cx="20" cy="7" r="4"/><path d="M20 11v26M12 15h16M4 23q2 11 16 14 14-3 16-14M3 31l1-8 7 3m18 0 7-3 1 8" stroke-width="3.8"/>',
chance:'<path d="M10 12C10-1 31-1 31 12c0 8-11 7-11 13" stroke-width="6.5"/><circle cx="20" cy="34" r="3.1" fill="currentColor"/>',
chest:'<path d="M2 18v-5q0-7 8-7h20q8 0 8 7v5zm1 4h34v12H3z" fill="currentColor"/><path d="M10 7v25M30 7v25" stroke="#f6d68b" stroke-width="3"/><rect x="16" y="16" width="8" height="9" rx="1.5" fill="#ffe7a2"/><path d="M20 20v2"/>',
tax:'<path d="M2 12 20 3l18 9zM3 34h34v3H3z" fill="currentColor"/><path d="M5 15h30M5 31h30M9 16v13m7-13v13m8-13v13m7-13v13" stroke-width="3.4"/>',
water:'<path d="M20 2C15 12 7 17 7 25a13 13 0 0 0 26 0C33 17 25 12 20 2Z" fill="currentColor"/><path d="M12 24q-1 7 7 9" stroke="#fff4d8" stroke-width="3"/>',
power:'<path d="M24 1 6 24h12l-3 15 19-24H21Z" fill="currentColor"/>'
};
function engraving(t){
return `<svg viewBox="0 0 40 40" class="engrave" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${engravings[t]}</svg>`
}

const root=document.getElementById('bay'), $=q=>root.querySelector(q);
const esc=value=>String(value??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'})[c]);
const money=n=>'$'+Number(n).toLocaleString('en-US');
const sleep=ms=>new Promise(done=>setTimeout(done,ms));
const storage={get(k,def){try{return JSON.parse(localStorage.getItem('bay1.'+k))??def}catch{return def}},set(k,v){try{localStorage.setItem('bay1.'+k,JSON.stringify(v));return true}catch{return false}}};
let guard=0,game=null, room=null, cpuTimer, busy=false, moving=false, sound=storage.get('sound',true), rapid=storage.get('rapid',false), context, saved=storage.get('save',null), rounds=0, count=4, bots=0, noticeTimer, generation=0, nextRoom, logMode='', modalId='', openLot=-1;
const slots=Array.from({length:6},(_,i)=>({name:'玩家'+(i+1),bot:i>1}));
let nick=storage.get('nick',''), code=location.hash.slice(1).match(/^\d{5}$/)?.[0]||'', mode=code?'net':'local';
const params=new URLSearchParams(location.search);
const entry=params.get('mode');
const lobby=params.get('ggbLang')==='en'?'/en/':'/';
if(entry==='online')mode='net';
if(entry==='solo')slots[1].bot=true;
if(entry==='local'){
 const n=Number(params.get('players'));
 count=Number.isInteger(n)&&n>=2&&n<=6?n:2;
 slots.forEach(p=>p.bot=false);
}
window.ggbIsPlaying=()=>!!game&&game.phase!=='over'&&!modalId;
const net=globalThis.HarborNet(updateRoom,msg=>{
 notify(msg);
 if(!room&&msg.includes('连不上')&&!$('#backup'))panel.insertAdjacentHTML('beforeend','<a class="soft centered" id="backup" href="https://ggb-harbor-estates.glitteringlatch32.chatgpt.site/'+(code?'#'+code:'')+'">打开备用联机入口</a>');
});
function notify(text){clearTimeout(noticeTimer);$('#toaster').textContent=text;noticeTimer=setTimeout(()=>$('#toaster').textContent='',2700)}
function audioUnlock(){if(!sound) return; try{context??=new (window.AudioContext||window.webkitAudioContext)();if(context.state==='suspended')context.resume()}catch{}}
function fx(kind='tap'){
 if(!sound||!context||context.state!=='running')return;
 const ctx=context, now=ctx.currentTime;
 const ping=(hz,end,ms,gain,offset=0,shape='sine')=>{
  const o=ctx.createOscillator(), g=ctx.createGain(), t=now+offset;
  o.type=shape;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+ms*.6);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+ms);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+ms+.01)
 };
 if(kind==='coin'||kind==='win'){ping(1320,1315,.31,.05);ping(2370,2320,.35,.014,.009);ping(1770,1766,.47,.041,.1);if(kind==='win')ping(2100,2090,.82,.042,.2)}
 else if(kind==='dice'){
  for(const t of [0,.046,.09,.164,.2,.28,.335,.39]){ping(690+Math.random()*560,160,.06,.1,t,'triangle');ping(260,102,.08,.07,t)}
 }else if(kind==='step')ping(420,200,.065,.055,0,'triangle');
 else if(kind==='loss')ping(223,88,.3,.071);
 else ping(610,430,.08,.048);
}
function rose(){return ['','second'].map(cls=>`<svg viewBox="-280 -280 560 560" class="rose ${cls}" fill="none" stroke="currentColor" aria-hidden="true"><circle r="195"/><circle r="186"/><circle r="215"/><circle r="145"/><circle r="207" stroke-width="9" stroke-dasharray="1.6 8.24"/>${Array.from({length:16},(_,i)=>`<g transform="rotate(${22.5*i})"><path d="M0 0 18 -21 0 -${i%2?118:i%4?180:256} -18 -21Z"/><path fill="currentColor" d="M0 0 18 -21 0 -${i%2?118:i%4?180:256}Z"/></g>`).join('')}</svg>`).join('')}
root.innerHTML=definitions()+rose()+`<div class="shell"><header></header><main>
<div class="frame"><div class="board" aria-label="海湾地产棋盘">
<div class="scene"><div id="center"></div><div class="dice"></div></div>
<div class="pieces"></div></div></div>
<section id="side" class="panel"></section></main></div>
<div id="modal" class="modal"></div><div id="toaster" role="status"></div>`;
const board=$('.board'), panel=$('#side'), modal=$('#modal');
const action=(id,text,cls='ghost',disabled=false,desc='')=>`<button type="button" class="${cls}" data-do="${id}" ${disabled?'disabled':''} ${desc?'aria-label="'+esc(desc)+'"':''}>${text}</button>`;
const row=(left,right,cls='')=>`<div class="row ${cls}"><span>${left}</span><b>${right}</b></div>`;
function header(){
 $('header').innerHTML=`<a class="cluster brand" href="${lobby}" aria-label="返回 GGB 游戏大厅">${icon('wheel',32)}GGB<span>游戏大厅</span></a><div class="hair"></div>
 <div class="cluster">${game||room?action('return',icon('home')+'返回',''):''}${action('sound',icon(sound?'sound':'mute')+(game||room?'':'音效'),'',false,sound?'关闭音效':'开启音效')}${action('rules',icon('rules')+(game||room?'规则':'玩法说明'),'')}</div>`
}
function coords(i){return i<10?[10-i,10]:i<20?[0,20-i]:i<30?[i-20,0]:[10,i-30]}
const centerOf=c=>c===0?5.725:c===10?94.275:11.45+(c-.5)*77.1/9;
const B=G.board;
const tiles=B.map(t=>{
 const [x,y]=coords(t.id), d=document.createElement('button');
 d.style.gridArea=(y+1)+' / '+(x+1);d.className='tile '+(t.id%10===0?'corner':y===10?'s':x===0?'w':y===0?'n':'e')+' '+t.type;
 d.dataset.do='tile:'+t.id;d.setAttribute('aria-label',t.name+(t.price?'，地价 '+t.price:''));
 d.innerHTML=(t.color?`<div class="stripe" style="--stripe:${t.color}"></div>`:engraving(t.type==='utility'?(t.id===12?'power':'water'):t.type))+`<strong>${t.name}</strong>${(t.price||t.tax)?'<span class="price">'+money(t.price||t.tax)+'</span>':''}`;
 board.appendChild(d);return d;
});
function updateTiles(){
 tiles.forEach((d,i)=>{
  const lot=game?.lots[i];
  d.classList.toggle('focus',!!game&&game.phase!=='over'&&(game.auction?.lot??game.players[game.turn].pos)===i);
  d.classList.remove('moving');
  d.classList.toggle('mortgaged',!!lot?.mortgaged);
  d.querySelector('.owner')?.remove();
  if(lot?.owner>=0)d.insertAdjacentHTML('beforeend',`<i class="owner" style="--c:${tones[lot.owner][1]};--edge:${tones[lot.owner][3]}"></i>`);
  if(B[i].color)d.querySelector('.stripe').innerHTML=lot?.level===5?'<b>H</b>':'<i class="house"></i>'.repeat(lot?.level||0);
 })
}
function updatePawns(people,move=-1,pos=-1){
 const layer=$('.pieces');board.classList.toggle('hasStart',people.some(p=>!p.out&&!p.pos));
 if(layer.childElementCount!==people.length)layer.innerHTML=people.map((p,i)=>`<i class="token">${pawn(i)}</i>`).join('');
 const positions=people.map((p,i)=>p.out?-1:move===i?pos:p.pos??0);
 people.forEach((p,i)=>{
  const el=layer.children[i],slot=positions[i];el.hidden=!!p.out;if(p.out)return;
  const crew=positions.map((c,k)=>c===slot?k:-1).filter(n=>n>=0);
  const n=crew.length, k=crew.indexOf(i), [cx,cy]=coords(slot),corner=slot%10===0;
  const cols=n>4?3:n>2?2:n, inRow=Math.min(cols,n-Math.floor(k/cols)*cols);
  const dx=(k%cols-(inRow-1)*.5)*(corner?3.2:2.7);
  const dy=n<3?(corner?2:1.2):Math.floor(k/cols)*(corner?3.85:3)-(corner?1.35:1);
  const width=slot===0?(n===1?4.4:n===2?3.8:3.1):n===1?4.65:n===2?3.8:corner?3.5:3;
  const alongX=corner?0:cx===0?4.55:cx===10?-4.55:0,alongY=slot===0?(n>2?1.59:1.1):corner?0:cy===0?3.9:cy===10?-4.9:0;
  board.classList.toggle('hasStart',positions.includes(0));
  el.style.cssText=`width:${width}%;top:${centerOf(cy)+dy+alongY}%;left:${centerOf(cx)+dx+alongX}%;`;
  el.className='token'+(game&&i===game.turn?' live':'')+(move===i?' jump':'')
 })
}
function dice(values){$('.dice').innerHTML=(!values?.[0]?[5,3]:values).map(die).join('')}
function splash(){
 $('#center').innerHTML=`<div class="poster"><svg class="sunrise" viewBox="0 0 160 36" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${Array.from({length:13},(_,i)=>`<path transform="rotate(${-78+i*13} 80 34)" d="M80 14V${i%2?7:1}"/>`).join('')}<path d="M64 34a16 16 0 0 1 32 0Zm-52 0h51m34 0h51m-119-5h23m56 0h23" /><path fill="currentColor" d="m1 34 6-2 6 2-6 2zm146 0 6-2 6 2-6 2zM69 34a11 11 0 0 1 22 0z"/></svg><h1>海湾大富翁</h1><div class="sub">BAY TYCOON</div></div>`;
 dice();updateTiles();updatePawns(room?.seats||slots.slice(0,mode==='local'?count:0));
}
function counter(key,val,min,max){
 return `<div class="counter">${action(key+':-1',icon('minus',16),'square',val<=min,'减少人数')}<b class="value">${val}</b>${action(key+':1',icon('plus',16),'square',val>=max,'增加人数')}</div>`
}
function limits(){
 return `<div class="field"><div class="bar">对局长度<small>${!rounds?'最后一位未破产的玩家获胜':'结束时净资产最高者获胜'}</small></div>
 <div class="toggle">${[0,20,40].map(n=>action('limit:'+n,n?n+' 轮':'经典无限',rounds===n?'on':'')).join('')}</div></div>`
}
function setup(){
 header();panel.className='panel';splash();
 let tabs=`<h2 class="title orn">对局设置</h2><div class="segment">${action('local',icon('users')+'同屏游玩',mode==='local'?'on':'')}${action('net',icon('globe')+'好友联机',mode==='net'?'on':'')}</div>`;
 if(room){
  const n=room.seats.length;
  bots=Math.min(bots,6-n);
  panel.innerHTML=`<h2 class="title orn">好友房间</h2>
  <div class="field centered"><small>${room.online?'五位房间码':'正在重连…'}</small>
  ${action('copy',room.code+icon('copy',20),'code',false,'复制房间码 '+room.code)}
  <div class="label">${room.limit?room.limit+' 轮结算':'经典无限'} · ${n}/6 人已加入</div></div>
  ${action('invite',icon('copy',17)+'复制邀请链接','soft')}
  <div class="roster">${room.seats.map((p,i)=>`<div class="seat">${pawn(i)}<b>${esc(p.name)}${i===room.me?' · 我':''}</b><small>${!p.online?'离线':i===0?'房主':'已就绪'}</small></div>`).join('')}</div>
  ${room.host?`<div class="bar">添加电脑${counter('bots',bots,0,6-n)}</div><div class="stack">${action('netstart',icon('dice')+'开始游戏','primary start-game',n+bots<2||!room.online)}<small class="centered">${n+bots<2?'等待好友加入，也可添加电脑补位':'开局后不再接受新玩家'}</small></div>`:'<div class="wait">等待房主开局</div>'}
  ${action('leave','离开房间','resume')}`;
 }else if(mode==='local'){
 panel.innerHTML=tabs+`<div class="field"><div class="bar">玩家人数${counter('count',count,2,6)}</div>
 <div class="roster">${slots.slice(0,count).map((p,i)=>`<div class="seat">${pawn(i)}<label class="name"><input aria-label="玩家 ${i+1} 昵称" data-player="${i}" value="${esc(p.name)}" maxlength="10" placeholder="玩家${i+1}" autocomplete="off">${icon('edit',15)}</label>${action('who:'+i,icon(p.bot?'bot':'human',16)+(p.bot?'电脑':'真人'),'who'+(p.bot?' cpu':''),false,'玩家 '+(i+1)+' 切换为'+(p.bot?'真人':'电脑'))}</div>`).join('')}</div></div>
 ${limits()}
 <div class="actions">${action('start',icon('dice',24)+'开始游戏','primary start-game')}${saved?action('continue',icon('time',16)+'继续上局 · 第 '+Number(saved.round)+' 轮','resume'):''}</div>`;
 }else{
 panel.innerHTML=tabs+`<div class="field"><div class="bar">我的昵称</div><input id="nick" maxlength="10" value="${esc(nick)}" placeholder="输入昵称" autocomplete="off"></div>
 ${net.saved()?action('rejoin',icon('time')+'重连房间 '+esc(net.saved()),'soft'):''}
 ${limits()}
 ${action('create',icon('plus')+'创建房间','primary')}
 <div class="field section"><label class="bar" for="code">加入好友房</label><div class="action-row"><input id="code" type="text" inputmode="numeric" maxlength="5" class="join-code" placeholder="五位房间码" value="${esc(code)}"><button class="soft" data-do="join">加入房间</button></div></div><small class="centered">${location.protocol==='file:'?'请用联机版网址开房，离线文件可同屏游玩。':'2–6 人 · 无需注册 · 支持断线重连'}</small>`;
 }
}
function begin(){
 if(slots.slice(0,count).every(x=>x.bot))return notify('至少保留一位真人玩家');
 const seen=new Set();
 const people=slots.slice(0,count).map((p,i)=>{
  let name=p.name.trim()||'玩家'+(i+1);
  while(seen.has(name))name+='·'+(i+1);
  seen.add(name);return {name,bot:p.bot}
 });
 game=G.create(people,{rounds});saveGame();fx('coin');render();
}
function saveGame(){
 if(room)return;
 saved=game&&game.phase!=='over'?game:null;
 if(!storage.set('save',saved))notify('此浏览器未允许保存进度');
}
function closeModal(){modal.innerHTML='';modalId='';openLot=-1}
function dialog(id,title,body){
 clearTimeout(cpuTimer);modalId=id;
 modal.innerHTML=`<section class="window" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="topline"><h2>${esc(title)}</h2>${action('close',icon('close'),'square',false,'关闭')}</div>${body}</section>`;
}
function confirmChoice(title,text,yes,accept){
 dialog('confirm',title,`<div class="stack"><p class="notes">${text}</p><div class="action-row">${action('close','取消')}${action(accept,yes,'primary')}</div></div>`)
}
function closeAndResume(){closeModal();scheduleCpu()}
function player(id){return esc(game.players[id]?.name||'银行')}
function mine(){
 if(!game||game.phase==='over'||moving)return false;
 const i=G.actor(game);return room?room.me===i&&room.online:!game.players[i].bot
}
function manage(){return mine()&&['roll','buy','end','debt'].includes(game.phase)}
function lotRent(i){
 const t=B[i],l=game.lots[i];
 if(l.mortgaged)return '抵押免租';
 return t.type==='utility'?'点数 × '+G.rent(game,i,1):money(G.rent(game,i));
}
const titles={roll:'掷骰',end:'回合结算',buy:'购入地产',auction:'公开竞拍',debt:'偿付欠款',trade:'交易确认',over:'对局结束'};
function message(top,main,last){
 $('#center').innerHTML=`<div class="chatter"><div class="type">${esc(top)}</div><b class="big">${main}</b><span class="bubble">${last}</span></div>`
}
function currentTitle(){
 const s=game,id=G.actor(s),p=s.players[id],last=esc(s.log.at(-1));
 if(s.phase==='over')return message('本局赢家',player(s.winner),'净资产 '+money(G.worth(s,s.winner)));
 if(s.auction)return message('公开竞拍',B[s.auction.lot].name,(s.auction.bid?player(s.auction.leader)+' 出价 '+money(s.auction.bid):'尚无人出价')+' · 轮到 '+player(id));
 if(s.trade)return message('交换地契',player(s.trade.from)+' 与 '+player(id),'等待 '+player(id)+' 确认');
 if(s.debt)return message('现金不足',player(id),'还需筹集 '+money(s.debt.amount-p.cash));
 if(s.card)return message(s.card.type==='chest'?'公共基金':'机会',esc(s.card.title),esc(s.card.text));
 if(s.phase==='roll'&&!s.doubles)return message('第 '+s.round+' 轮',player(id)+' 的回合',p.jail?'在狱中 · 第 '+p.jail+' 次尝试':(s.log.length===1?'经过起点领取 $200':last));
 const title=B[p.pos].name;
 message(s.dice[0]+' + '+s.dice[1]+'  ·  '+playerPlain(id),title,s.phase==='buy'?'地价 '+money(B[p.pos].price)+'　租金 '+lotRent(p.pos):last)
}
function playerPlain(id){return game.players[id].name}
function render(){
 if(!game)return setup();
 header();dice(game.dice);updateTiles();updatePawns(game.players);currentTitle();
 renderPanel();scheduleCpu()
}
function stand(p){
 const s=game, onlineSeat=room?.seats[p.id],isMe=room?.me===p.id;
 const id=G.actor(s),n=G.owned(s,p.id).length;
 return `<button data-do="estate:${p.id}" class="stat ${id===p.id?'active':''} ${p.out?'out':''}" style="--token:${tones[p.id][1]}">${pawn(p.id)}<strong>${esc(p.name)}${isMe?' · 我':''}</strong><b>${p.out?'破产':money(p.cash)}</b><small>${p.out?'已出局':(p.bot?'电脑 · ':onlineSeat?.auto?'托管 · ':onlineSeat&&!onlineSeat.online?'离线 · ':'')+n+' 处地产'}</small><small class="place">${p.out?'':p.jail?'服刑中':B[p.pos].name}</small></button>`
}
function description(){
 const s=game,id=G.actor(s),p=s.players[id],t=B[p.pos],au=s.auction, tr=s.trade;
 if(s.phase==='buy')return action('tile:'+p.pos,`<span>${t.name} · ${money(t.price)}</span><span class="tight label">租金 ${lotRent(p.pos)}${icon('arrow',16)}</span>`,'')+`<span class="label">${p.cash<t.price?'余额不足，可抵押筹款或拍卖':'放弃购买后，所有玩家均可参与竞拍。'}</span>`;
 if(au)return action('tile:'+au.lot,`<span>${B[au.lot].name} · 拍卖</span><span class="tight label">地价 ${money(B[au.lot].price)}${icon('arrow',16)}</span>`,'')+`<p>${au.bid?player(au.leader)+' 领先 · '+money(au.bid):'底价 $1'}　<span class="label">剩余 ${au.active.length} 人</span></p>`;
 if(tr)return `<span>${player(tr.from)} 给出　${bundle(tr.give,tr.pay)}</span><span>${player(tr.to)} 给出　${bundle(tr.take,tr.ask)}</span>`;
 if(s.debt)return `<b>向${player(s.debt.to)}支付${esc(s.debt.reason)} ${money(s.debt.amount)}</b><span class="label">还缺 ${money(s.debt.amount-p.cash)}，卖房、抵押或交易后自动还款。</span>`;
 if(s.phase==='roll'&&p.jail)return `<b>服刑中 · 第 ${p.jail} 次尝试</b><span class="label">掷出对子即可出狱。第三次失败须支付 $50。</span>`;
 return `<p>${esc(s.log.at(-1))}</p>${s.phase==='roll'&&s.doubles?'<span class="card-note">掷出对子，再掷一次。连续三次对子将入狱。</span>':''}`
}
function bundle(ids,cash){return [...ids.map(i=>B[i].name+(game.lots[i].mortgaged?'（已抵押）':'')),...(cash?[money(cash)]:[])].join('、')||'无'}
function choices(){
 const s=game, p=s.players[G.actor(s)];
 const a=(k,label,cls='ghost')=>action('act:'+k,label,cls,!G.can(s,{type:k}));
 if(!mine())return `<div class="wait">${room&&!room.online?'连接中断，正在重连…':player(p.id)+(p.bot?' 正在操作…':' 正在决策…')}</div>`;
 switch(s.phase){
 case 'roll': return (p.jail?`<div class="action-row">${a('bail','保释 $50')}${p.passes?a('pass','出狱卡 × '+p.passes):''}</div>`:'')+a('roll',icon('dice',22)+(p.jail?'掷骰出狱':s.doubles?'再掷一次':'掷骰子'),'primary start-game');
 case 'end':return a('end','结束回合','primary');
 case 'buy':return `<div class="action-row">${a('auction','转入拍卖')}${a('buy','购买 '+money(B[p.pos].price),'primary')}</div>`;
 case 'auction':{
  const min=s.auction.bid+1,def=Math.max(min,Math.min(p.cash,s.auction.bid+10));
  return (min>p.cash?'<span class="label">余额不足，请退出竞拍。</span>':`<div class="action-row bid"><input id="offer" type="number" inputmode="numeric" min="${min}" max="${p.cash}" value="${def}" aria-label="出价金额">${action('bidup:10','+10')}${action('bidup:50','+50')}</div>`)+`<div class="action-row">${a('fold','退出竞拍')}${action('bid','确认出价','primary',min>p.cash)}</div>`
 }
 case 'trade':return `<div class="action-row">${a('reject','拒绝')}${a('accept','接受交易','primary')}</div>`;
 case 'debt':return action('estate:'+p.id,'卖房或抵押','primary')+(G.can(s,{type:'bankrupt'})?action('bankrupt','宣告破产','ghost danger'):'');
 }
}
function renderPanel(){
 const s=game, id=G.actor(s),p=s.players[id];panel.className='panel play';
 const top=`<div class="topline"><b>第 ${s.round}${s.rounds?' / '+s.rounds:''} 轮</b>${room?action('copy',room.code+icon('copy',15),'tag'):action('speed',icon('fast',16)+(rapid?'快速':'常速'),'tag')}</div>`;
 const stats=`<div class="standings">${s.players.map(stand).join('')}</div>`;
 if(s.phase==='over'){
  panel.innerHTML=top+`<h2 class="title orn">本局结算</h2><div class="row">${icon('crown',24)}<h3 class="gold">${player(s.winner)} 获胜</h3></div><div class="stack">${s.players.slice().sort((a,b)=>+a.out- +b.out||G.worth(s,b.id)-G.worth(s,a.id)||b.cash-a.cash).map((x,i)=>row((i+1)+'　'+player(x.id),x.out?'已破产':money(G.worth(s,x.id)))).join('')}</div><div class="actions">${action('history','查看记录')}${action(room?'quit':'home','返回开局设置','primary')}</div>`;return;
 }
 const controls=`<div class="toolbar">${action('estate:'+(room?room.me:id),icon('building',18)+'地产')+action('trade',icon('trade',18)+'交易','ghost',!manage())+action('history',icon('log',18)+'记录')}</div>`;
 panel.innerHTML=top+stats+`<div class="turn"><h3 class="headline">${pawn(id)}<span class="turnname">${player(id)}</span> · ${moving?'移动中':s.phase==='roll'?'当前回合':titles[s.phase]}</h3>${moving?'<div class="wait">正在移动棋子…</div>':`<div class="event" aria-live="polite">${description()}</div><div class="actions">${choices()}</div>`}</div>${controls}`
}


function scheduleCpu(){
 clearTimeout(cpuTimer);
 if(!game||room||moving||modalId||game.phase==='over'||!game.players[G.actor(game)].bot)return;
 const s=game, plan=botAction(s);
 const wait=['sell','mortgage','build','redeem','sellGroup'].includes(plan.type)?260:['end','bid','fold'].includes(plan.type)?720:575;
 cpuTimer=setTimeout(()=>{if(game===s&&!modalId&&!moving&&!room)execute(plan,true)},rapid?Math.min(155,wait):wait);
}
function refreshDetails(){
 if(modalId==='deed'&&openLot>=0)deed(openLot);
 else if(modalId==='estate')estate(Number(logMode));
}
async function transition(next,isRoll){
 const prev=game,gen=++generation;
 const animate=(isRoll||next.path.length)&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
 if(animate){
  moving=true;
  renderPanel();
  const actor=prev.turn;
  if(isRoll){
   fx('dice');dice(next.dice);$('.dice').classList.add('rolling');
   const n=next.dice[0]+next.dice[1];
   message('掷出 '+next.dice.join(' + '),player(actor),n+' 点');
   await sleep(rapid&&!room?220:430);
   if(gen!==generation)return;
   $('.dice').classList.remove('rolling');
  }
  let last=-1;
  const times=Math.min(115,1180/Math.max(1,next.path.length));
  for(const i of next.path){
   if(gen!==generation)return;
   if(last!==-1)tiles[last].classList.remove('moving');last=i;
   tiles[i].classList.add('moving');updatePawns(prev.players,actor,i);if(times>52)fx('step');
   await sleep(rapid&&!room?Math.min(29,times):times);
  }
 }
 if(gen!==generation)return;
 moving=false;
 if(next.phase==='over')fx('win');
 else if(next.players.some((p,i)=>p.cash>prev.players[i].cash))fx('coin');
 else if(prev.players[prev.turn].cash>next.players[prev.turn].cash)fx('loss');
 game=next;
 if(modalId==='trade'||(modalId==='confirm'&&next.phase==='over'))closeModal();
 render();refreshDetails();
 if(nextRoom){const r=nextRoom;nextRoom=null;updateRoom(r)}
}
function updateRoom(info){
 if(!info){goHome();return}
 if(moving){nextRoom=info;return}
 const old=room;room=info;mode='net';
 if(!room.game){if(modalId==='choose')closeModal();return setup()}
 if(!game||!old){
  closeModal();game=room.game;fx('coin');return render()
 }
 if(old.rev===room.rev){if(!$('#offer:focus'))renderPanel();return}
 const rolled=old.game?.phase==='roll'&&(info.game.path.length>0||info.game.phase==='end'||info.game.phase==='debt'||info.game.dice.join('-')!==game.dice.join('-'));
 transition(room.game,rolled);
}
async function onlineRequest(fn){
 if(busy)return false;
 busy=true;panel.setAttribute('aria-busy','true');
 try{return await fn()}finally{busy=false;panel.removeAttribute('aria-busy')}
}
async function execute(move,robot=false){
 if(!game||busy||moving||(!robot&&!mine()))return;
 if(!G.can(game,move)){
  if(move.type==='bid')return notify('出价须高于当前价格，且不能超过现金余额');
  return notify('当前无法执行此操作')
 }
 if(!['sellGroup','sell','mortgage','redeem','build'].includes(move.type))closeModal();
 if(room)return onlineRequest(()=>net.act(move));
 try{
  const next=G.step(game,move);
  if(!storage.set('save',next.phase==='over'?null:next))notify('未能存档，请勿刷新页面');
  saved=next.phase==='over'?null:next;
  await transition(next,move.type==='roll')
 }catch(err){moving=false;notify(err.message);console.error(err);render()}
}
function goHome(){
 clearTimeout(cpuTimer);generation++;game=null;nextRoom=null;moving=false;room=null;bots=0;net.disconnect();closeModal();$('.dice').classList.remove('rolling');setup()
}
function rules(){
 const entries=[
 ['开局与胜负','每人带 $1,500 出发。沿棋盘顺时针前进，经过或停在起点领 $200。经典局剩一人未破产就获胜。限轮局每人行动后算一轮，到期按净资产排名，同分依次比较现金和座次。'],
 ['掷骰与收租','两颗点数相同可以再掷，连续三次对子直接入狱。走到他人未抵押的地块，立即支付租金。点棋盘任意一格，可查详细地价和租金。'],
 ['买地与竞拍','在无主地块可按原价购买或转入拍卖。全员轮流出价，包括放弃原价购买的人。每次至少加 $1，退出后不能再出价，无人出价则留给银行。'],
 ['凑齐街区，建造酒店','点击「地产」或自己的地块管理。拥有同色全组，空地租金翻倍。全组均未抵押时才能平均建房，各地相差不超过一级。四栋房屋再升一级成为酒店。银行共有 32 栋房屋、12 座酒店。'],
 ['车站与公用设施','拥有 1 至 4 座车站时，每次分别收 $25、$50、$100、$200。电厂和水厂按本次点数的 4 倍收租，同时持有则按 10 倍。'],
 ['交易与欠款','用「交易」交换现金和地契，双方确认才成交。有建筑的整组不能交易或抵押。房屋按造价的一半售回，抵押可得地价的一半，赎回另加 10% 并向上取整。现金筹足后自动还款，变卖后仍不足可宣告破产。'],
 ['监狱和事件','监狱格普通停留只算探访。入狱后可支付 $50、使用出狱卡，或尝试掷出对子。第三次失败需付 $50 并前进。服刑时仍可收租。停在自由港无奖惩，机会与基金格自动抽卡。'],
 ['同屏与房间','同屏时，按高亮的玩家依次操作，点击真人或电脑即可在开局前切换。进度自动保存在本浏览器。联机开局前把五位码给好友，开局后掉线 90 秒由电脑代玩，原浏览器可重连。房间自最后一次操作起保留 24 小时。']
 ];
 dialog('rules','玩法说明',`<div class="guide stack">${entries.map(([h,p])=>`<section><h3>${h}</h3><p>${p}</p></section>`).join('')}${action('close','知道了','primary')}</div>`)
}
const specialText={start:'每次正常前进经过或抵达起点时，领取 $200。',free:'自由港是休息区，停留在这里不用支付任何费用。',jail:'普通停留只算探访。被送入监狱后，支付 $50、用出狱卡或掷出对子即可离开。',gojail:'立即进入监狱，本回合结束，不领取起点收入。',chest:'抽取一张公共基金卡。可能获得出狱卡、分红，或分担公共支出。',chance:'抽取一张机会卡。可能获得奖金、跳到其他地块，或遭遇意外支出。'};
const buildingName=n=>n===5?'酒店':n?n+' 栋房屋':'空地';
const swatch=i=>`<i class="swatch" style="background:${B[i].color||(B[i].type==='rail'?'#829ead':'#d99d59')}"></i>`;
function estate(id){
 const s=game,p=s.players[id],list=G.owned(s,id),stock=G.stock(s);
 logMode=id;
 const body=list.map(i=>{
  const l=s.lots[i];
  return action('tile:'+i,swatch(i)+`<b>${B[i].name}</b>${l.mortgaged?'抵押':G.can(s,{type:'build',lot:i})&&s.turn===id?'可建造':l.level?buildingName(l.level):''}<small>${l.mortgaged?'赎回 '+money(G.cost(i)):'租 '+lotRent(i)}</small>`+icon('arrow',16),'lotline')
 }).join('');
 dialog('estate',p.name+' · 地产',`<div class="stack">
 <div class="receipt">${row('现有现金',money(p.cash))+row('净资产',money(G.worth(s,id)))+row('出狱卡',p.passes+' 张')}</div>
 <div class="bar">地契 ${list.length} 份<small>银行余房 ${stock.houses} · 酒店 ${stock.hotels}</small></div>
 ${list.length?'<div class="list">'+body+'</div>':'<p class="notes">暂无地契。停在无主地产时可以购买，也能在拍卖中竞得。</p>'}
 ${list.length?'<span class="notes">点击地契可查租金、建房或抵押。凑齐同一颜色的街区才能建房。</span>':''}
 ${s.debt&&s.turn===id?'<p class="gold">还需筹集 '+money(s.debt.amount-p.cash)+'</p>':''}
 ${action('close','回到棋盘','soft')}</div>`)
}
function deed(i){
 const s=game,t=B[i],l=s?.lots[i],owner=l?.owner??-1;
 openLot=i;
 if(!t.price)return dialog('tile',t.name,`<div class="flow"><div class="deed">${t.tax?'停留时向银行缴纳 '+money(t.tax)+'。':specialText[t.type]}</div>${action('close','返回棋盘','soft')}</div>`);
 const r=(left,right,active)=>row(left,right,active?'chosen':'');
 let desc=r('地价',money(t.price));
 if(t.type==='street'){
  desc+=t.rents.map((v,n)=>r(n?buildingName(n):'基础租金',money(v),owner>=0&&l.level===n&&!l.mortgaged&&(n||!G.full(s,i)))).join('');
  desc+=r('同色成套 · 空地',money(t.rents[0]*2),owner>=0&&G.full(s,i)&&!l.level&&!l.mortgaged)+r('每级造价',money(t.build));
 }else if(t.type==='rail')desc+=[25,50,100,200].map((v,k)=>r('持有 '+(k+1)+' 站',money(v),owner>=0&&v===G.rent(s,i))).join('');
 else desc+=r('持有一处','点数 × 4',owner>=0&&G.rent(s,i,1)===4)+r('同时持有两处','点数 × 10',owner>=0&&G.rent(s,i,1)===10);
 desc+=r('抵押 / 赎回',money(G.value(i))+' / '+money(G.cost(i)));
 let extra='',buttons='';
 if(owner>=0&&owner===s.turn&&manage()){
  const opt=(k,txt,cls='soft')=>G.can(s,{type:k,lot:i})?action('asset:'+k+':'+i,txt,cls):'';
  buttons=opt('build',(l.level===4?'升级酒店':'建造房屋')+' −'+money(t.build),'primary')+opt('sell','出售一级 +'+money(t.build/2))+opt('mortgage','抵押 +'+money(G.value(i)))+opt('redeem','赎回 −'+money(G.cost(i)));
  if(l.level===5&&G.stock(s).houses<4)buttons+=opt('sellGroup','出售整组建筑','ghost danger');
  if(l.mortgaged&&!buttons)extra='现金不足或尚有欠款，暂时不能赎回。';
  else if(t.color&&!l.mortgaged&&!G.can(s,{type:'build',lot:i})){
   const missing=G.groups[t.group].filter(k=>s.lots[k].owner!==owner);
   extra=missing.length?'凑齐 '+missing.map(k=>B[k].name).join('、')+' 即可成套。':l.level===5?'酒店已满级。':G.groups[t.group].some(k=>s.lots[k].mortgaged)?'请先赎回同色地契。':s.debt?'欠款期间只能出售或抵押。':s.players[owner].cash<t.build?'现金不足。':'请先升级本组较低的地块，或检查银行的建筑库存。'
  }
 }
 const group=t.color?`<div class="action-row">${G.groups[t.group].map(k=>action('tile:'+k,B[k].name+(s?.lots[k].level?' · '+(s.lots[k].level===5?'H':s.lots[k].level):''),i===k?'soft':'ghost',i===k)).join('')}</div>`:'';
 dialog('deed',owner>=0?'业主 · '+s.players[owner].name:'地契详情',`<div class="stack">${owner>=0?row(l.mortgaged?'已抵押':l.level?buildingName(l.level):'当前租金',lotRent(i)):''}<div class="deed"><h3 style="--strip:${t.color||'#296273'}">${t.name}</h3>${desc}</div>
 ${group}${extra?'<p class="notes">'+extra+'</p>':''}
 ${buttons?'<div class="action-row">'+buttons+'</div>':''}
 ${owner>=0?action('estate:'+owner,'查看业主全部地产','resume'):action('close','返回棋盘','ghost')}</div>`)
}
function trade(target){
 if(!manage())return;
 const s=game,from=s.turn,others=s.players.filter(p=>!p.out&&p.id!==from);
 const to=target??others[0].id;
 const column=(seat,name,key)=>`<div class="stack"><h3>${player(seat)} 给出</h3><span class="label">现金 ${money(s.players[seat].cash)}</span><input id="${name}" type="number" min="0" max="${s.players[seat].cash}" inputmode="numeric" placeholder="金额" aria-label="${player(seat)}给出的金额">
 ${G.owned(s,seat).map(i=>{
  const locked=G.groups[B[i].group]?.some(k=>s.lots[k].level);
  return `<label class="check"><input type="checkbox" name="${key}" value="${i}" ${locked?'disabled':''}>${swatch(i)}<span>${B[i].name}${locked?'（有建筑）':s.lots[i].mortgaged?'（抵押）':''}</span></label>`
 }).join('')}</div>`;
 dialog('trade','发起交易',`<div class="stack"><div class="row"><label for="target">选择交易对象</label><select id="target">${others.map(p=>`<option value="${p.id}" ${to===p.id?'selected':''}>${esc(p.name)}${p.bot?' · 电脑':''}</option>`).join('')}</select></div>
 <div class="deals">${column(from,'pay','give')+column(to,'ask','take')}</div>
 <p class="notes">填入现金或勾选地契。双方均填金额时以差额结算。有建筑的同色地契无法交易，抵押状态随地契转移。</p>
 ${action('send','交给对方确认','primary')}</div>`)
}
function sendTrade(){
 const checks=k=>Array.from(modal.querySelectorAll('input[name='+k+']:checked'),el=>+el.value);
 const pay=Number($('#pay').value),ask=Number($('#ask').value),delta=pay-ask;
 if([pay,ask].some(n=>!Number.isSafeInteger(n)||n<0))return notify('请输入非负整数金额');
 const move={type:'trade',to:Number($('#target').value),pay:Math.max(0,delta),ask:Math.max(0,-delta),give:checks('give'),take:checks('take')};
 if(!G.can(game,move))return notify('请选择交易内容，并检查双方现金余额');
 execute(move);
}
function historyView(){
 dialog('history','对局记录',`<div class="history">${game.log.slice().reverse().map(x=>'<p>'+esc(x)+'</p>').join('')}</div>`)
}
async function copyRoom(){
 try{await navigator.clipboard.writeText(room.code);notify('房间码已复制')}catch{notify('房间码 '+room.code)}
}
root.addEventListener('input',e=>{
 const el=e.target;
 if(el.dataset.player!==undefined)slots[+el.dataset.player].name=el.value;
 if(el.id==='nick')nick=el.value;
 if(el.id==='code')el.value=code=el.value.replace(/\D/g,'').slice(0,5);
});
root.addEventListener('change',e=>{if(e.target.id==='target')trade(+e.target.value)});
root.addEventListener('click',e=>{
 if(e.target===modal)return closeAndResume();
 const el=e.target.closest('[data-do]');if(!el||el.disabled||busy)return;
 const [k,v,z]=el.dataset.do.split(':'),i=+v;
 audioUnlock();
 if(['act','bid','send','asset'].includes(k)){
  if(performance.now()<guard)return;
  guard=performance.now()+245;
 }
 if(k!=='act')fx();
 if(moving&&!['sound','close'].includes(k))return;
 switch(k){
  case 'sound':sound=!sound;storage.set('sound',sound);audioUnlock();fx();header();break;
  case 'rules':rules();break;
  case 'speed':rapid=!rapid;storage.set('rapid',rapid);renderPanel();scheduleCpu();break;
  case 'local':case 'net':mode=k;setup();break;
  case 'count':count=Math.min(6,Math.max(2,count+i));if(slots.slice(0,count).every(p=>p.bot))slots[0].bot=false;setup();break;
  case 'who':
   if(!slots[i].bot&&slots.slice(0,count).filter(x=>!x.bot).length===1)return notify('至少保留一位真人玩家');
   slots[i].bot=!slots[i].bot;setup();break;
  case 'limit':rounds=i;setup();break;
  case 'start':
    if(saved)confirmChoice('开启新对局','新对局会覆盖本机上次未结束的进度。','重新开局','new');
    else begin();break;
  case 'new':closeModal();begin();break;
  case 'continue':game=saved;render();break;
  case 'close':closeAndResume();break;
  case 'tile':deed(i);break;
  case 'estate':estate(i);break;
  case 'asset':
    if(v==='sellGroup')confirmChoice('出售整组建筑','将以半价出售这一组所有房屋与酒店。','确认出售','cashout:'+z);
    else execute({type:v,lot:+z});break;
  case 'cashout':closeModal();execute({type:'sellGroup',lot:i});break;
  case 'bankrupt':confirmChoice('宣告破产','你将退出本局，剩余资产将交给债权人。','确认破产','act:bankrupt');break;
  case 'trade':trade();break;
  case 'send':sendTrade();break;
  case 'history':historyView();break;
  case 'bidup':$('#offer').value=Math.min(+$('#offer').max,+$('#offer').value+i);break;
  case 'bid':execute({type:'bid',amount:+$('#offer').value});break;
  case 'act':execute({type:v});break;
  case 'return':
    if(room){dialog('exit','返回设置',`<div class="stack"><p class="notes">暂离后可在原浏览器重连。${game?'离线 90 秒后由电脑暂时接手。':'等候室会在 90 秒后释放空位。'}</p>${action('home','暂时离开','primary')}${action('leave','退出房间','ghost danger')}</div>`)}
    else confirmChoice('返回设置','这局的进度已保存在当前浏览器，之后可以继续。','保存并返回','home');break;
  case 'home':goHome();break;
  case 'leave':if(game&&game.phase!=='over')confirmChoice('确定退出房间？','位置将永久交给电脑，本局无法再次加入。','确认退出','quit');else onlineRequest(()=>net.leave());break;
  case 'quit':onlineRequest(()=>net.leave());break;
  case 'create':case 'join':
    if(k==='join'&&!/^[1-9]\d{4}$/.test(code))return notify('请输入有效的五位房间码');
    storage.set('nick',nick);
    if(k==='join'&&code===net.saved(code)){
      dialog('choose','选择座位',`<div class="stack"><p class="notes">这个浏览器已有该房间的座位。加入新座位会更新本机的重连记录。</p>${action('rejoin','重连原座位','primary')}${action('extra','以新身份加入','ghost')}</div>`);break;
    }
    onlineRequest(()=>k==='join'?net.join(code,nick):net.create(nick,rounds));break;
  case 'extra':closeModal();onlineRequest(()=>net.join(code,nick));break;
  case 'rejoin':{
    const target=modalId==='choose'?code:net.saved();
    closeModal();onlineRequest(()=>net.resume(target));break;
  }
  case 'copy':copyRoom();break;
  case 'invite':{
   const invite='https://goodgameboy.com/bay-tycoon/#'+room.code;
   const showInvite=()=>dialog('invite','邀请好友','<div class="stack"><p class="notes">复制链接发给好友，对方打开后会自动填入房间码。</p><input readonly id="inviteurl" value="'+invite+'"></div>');
   if(!navigator.clipboard)showInvite();
   else navigator.clipboard.writeText(invite).then(()=>notify('已复制邀请链接，打开后自动填入房间码')).catch(showInvite);
   break;
  }
  case 'bots':bots+=i;setup();break;
  case 'netstart':onlineRequest(()=>net.start(bots));break;
 }
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&modalId)closeAndResume();
 if(e.key==='Enter'&&e.target.id==='code')$('[data-do="join"]')?.click();
 if(e.key==='Enter'&&e.target.id==='offer')$('[data-do="bid"]')?.click();
 if(e.key===' '&&!e.repeat&&!modalId&&mine()&&game.phase==='roll'&&e.target===document.body){e.preventDefault();audioUnlock();execute({type:'roll'})}
});
const incoming=window.GGBRoom?.take('bay-tycoon')
if(incoming){code=incoming;mode='net'}
setup();
if(incoming)onlineRequest(()=>net.saved(incoming)===incoming?net.resume(incoming):net.join(incoming,nick))
})();
