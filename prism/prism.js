(()=>{
"use strict";
if(window.__prism) return; window.__prism=true;
/* 棱彩 • Pure, serializable match state. Send a player only Prism.view(match, seat). */
const Prism = (() => {
  'use strict';
  const colors = ['r', 'b', 'g', 'y'];
  const ink = { r: '红', b: '蓝', g: '绿', y: '黄' };
  const symbols = { skip: '跳过', reverse: '反转', two: '+2', wild: '换色', four: '+4' };

  function check(ok, msg) {
    if (!ok) throw new Error(msg);
  }

  function shuffle(cards) {
    const bytes = new Uint32Array(cards.length);
    const rng = globalThis.crypto;
    if (rng && rng.getRandomValues) rng.getRandomValues(bytes);
    else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.random() * 4294967296;
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(bytes[i] / 4294967296 * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    return cards;
  }

  function pack() {
    const cards = [];
    function add(c, v, n) {
      for (let k = 0; k < n; k++) cards.push({ id: cards.length + 1, c, v });
    }
    for (const c of colors) {
      for (let i = 0; i <= 9; i++) add(c, String(i), 2);
      for (const v of ['skip', 'reverse', 'two']) add(c, v, 3);
    }
    add('w', 'wild', 8);
    add('w', 'four', 4);
    return shuffle(cards);
  }

  const top = g => g.pile[g.pile.length - 1];
  const stock = g => g.deck.length + g.pile.length - 1;
  const next = (g, steps = 1) => (g.turn + steps * g.dir + g.players.length) % g.players.length;
  const matches = (g, card) => card.c === 'w' || card.c === g.color || card.v === top(g).v;
  const canPlay = (g, card) => (g.phase === 'play' || (g.phase === 'drawn' && card.id === g.drawn)) && matches(g, card);
  const title = card => (ink[card.c] || '') + (symbols[card.v] || card.v);
  const validSeat = (g, i) => Number.isInteger(i) && i >= 0 && i < g.players.length;
  function say(g, message) {
    g.log.unshift(message);
    if (g.log.length > 12) g.log.length = 12;
  }

  function start(names, firstSeat = 0) {
    check(Array.isArray(names) && names.length >= 2 && names.length <= 10, '需要 2 至 10 位玩家');
    const players = Array.from(names, name => {
      check(typeof name === 'string' && name.trim(), '请填写玩家昵称');
      return { name: name.trim(), hand: [] };
    });
    const deck = pack();
    for (let i = 0; i < 7; i++) {
      for (const p of players) p.hand.push(deck.pop());
    }
    // At most 70 of 80 numbered cards have been dealt.
    const pile = deck.splice(deck.findIndex(c => !symbols[c.v]), 1);
    const game = {
      players, deck, pile, reserve: deck.pop(), color: pile[0].c, dir: 1, turn: firstSeat,
      phase: 'play', drawn: null, pending: null, winner: null, unsafe: null, log: [], last: null
    };
    check(validSeat(game, firstSeat), '无效的起始座位');
    say(game, '开局亮出' + title(pile[0]) + '，' + players[firstSeat].name + ' 先手');
    return game;
  }

  // Deliberately project public fields instead of stripping private fields from the full match.
  function view(g, me) {
    check(validSeat(g, me), '无效的玩家座位');
    const hand = g.players[me].hand.map(c => ({ ...c }));
    return {
      players: g.players.map(p => ({ name: p.name, count: p.hand.length })),
      me, hand, top: { ...top(g) }, color: g.color, reserve: g.reserve && { ...g.reserve },
      stock: stock(g), turn: g.turn, dir: g.dir, phase: g.phase,
      drawn: g.turn === me ? g.drawn : null, challengeBy: g.pending ? g.pending.seat : null,
      legal: g.turn === me ? hand.filter(c => canPlay(g, c)).map(c => c.id) : [],
      winner: g.winner, unsafe: g.unsafe, log: g.log.slice(), last: g.last && { ...g.last }
    };
  }

  function pop(g) {
    if (!g.deck.length && g.pile.length > 1) {
      const keep = g.pile.pop();
      g.deck = shuffle(g.pile);
      g.pile = [keep];
    }
    return g.deck.pop() || null;
  }

  // Reshuffle discards first. Only a table holding the entire supply can exhaust a penalty.
  function penalty(g, i, amount) {
    let n = 0;
    while (n < amount) {
      let card = pop(g);
      if (!card && g.reserve) {
        card = g.reserve;
        g.reserve = null;
      }
      if (!card) break;
      g.players[i].hand.push(card);
      n++;
    }
    return g.players[i].name + ' 罚抽 ' + n + ' 张';
  }

  function finish(g, i) {
    g.phase = 'over';
    g.turn = g.winner = i;
    g.unsafe = null;
    say(g, g.players[i].name + ' 出完手牌，赢得本局');
  }

  function play(g, i, a) {
    const p = g.players[i];
    const index = p.hand.findIndex(c => c.id === a.id);
    check(index >= 0, '手中没有这张牌');
    const card = p.hand[index];
    check(canPlay(g, card), g.phase === 'drawn' ? '只能出刚抽到的牌' : '请出同色、同数字、同符号或换色牌');
    if (card.c === 'w') check(colors.includes(a.color), '请先选定颜色');
    check(a.call == null || typeof a.call === 'boolean', '无效的报牌选项');
    // This fact must stay private until a challenge, even if the offender gets caught first.
    const hadColor = card.v === 'four' && p.hand.some(c => c.c === g.color);
    p.hand.splice(index, 1);
    g.drawn = null;
    g.phase = 'play';
    g.pile.push(card);
    g.color = card.c === 'w' ? a.color : card.c;
    g.unsafe = p.hand.length === 1 && !a.call ? i : null;
    let line = p.name + ' 出了' + title(card);
    if (card.c === 'w') line += '，选' + ink[g.color] + '色';
    if (p.hand.length === 1 && a.call) line += '，已报牌';
    let steps = 1;
    switch (card.v) {
      case 'skip':
        line += '，跳过 ' + g.players[next(g)].name;
        steps = 2;
        break;
      case 'reverse':
        g.dir *= -1;
        if (g.players.length === 2) {
          steps = 2;
          if (p.hand.length) line += '，再出一次';
        } else line += g.dir > 0 ? '，改为顺时针' : '，改为逆时针';
        break;
      case 'two':
        line += '，' + penalty(g, next(g), 2);
        break;
      case 'four':
        g.phase = 'challenge';
        g.pending = { seat: i, hadColor };
        break;
    }
    g.turn = next(g, steps);
    say(g, line);
    if (!p.hand.length && !g.pending) finish(g, i);
  }

  function resolve(g, i, type) {
    const pending = g.pending;
    g.pending = null;
    g.phase = 'play';
    g.unsafe = null;
    if (type === 'challenge' && pending.hadColor) {
      say(g, '质疑成功，' + penalty(g, pending.seat, 4) + '，由 ' + g.players[i].name + ' 出牌');
    } else {
      const failed = type === 'challenge';
      say(g, (failed ? '质疑失败，' : '接受 +4，') + penalty(g, i, failed ? 6 : 4));
      g.turn = next(g);
    }
    if (!g.players[pending.seat].hand.length) finish(g, pending.seat);
  }

  function move(g, i, a) {
    const p = g.players[i];
    if (a.type === 'call') {
      check(g.unsafe === i, '当前无需报牌');
      g.unsafe = null;
      say(g, p.name + ' 已补报最后一张');
      return;
    }
    if (a.type === 'catch') {
      check(g.unsafe !== null && g.unsafe !== i, '现在无人漏报');
      say(g, p.name + ' 抓到漏报，' + penalty(g, g.unsafe, 2));
      g.unsafe = null;
      return;
    }
    check(i === g.turn, '还没轮到你');
    if (g.phase === 'challenge') {
      check(a.type === 'accept' || a.type === 'challenge', '请先决定是否质疑 +4');
      return resolve(g, i, a.type);
    }
    if (a.type === 'play') return play(g, i, a);
    if (g.phase === 'drawn') {
      check(a.type === 'pass', '请打出刚抽到的牌或跳过');
      g.phase = 'play';
      g.drawn = null;
      say(g, p.name + ' 保留新牌，跳过本回合');
      g.turn = next(g);
      return;
    }
    if (a.type === 'take') {
      check(g.reserve, '暂无明牌可取');
      const card = g.reserve;
      p.hand.push(card);
      g.reserve = pop(g);
      g.unsafe = null;
      say(g, p.name + ' 取走明牌' + title(card) + '，结束回合');
      g.turn = next(g);
      return;
    }
    check(a.type === 'draw', '当前不能这样操作');
    check(stock(g) > 0, '牌堆已空，请出牌或取明牌');
    g.unsafe = null;
    const card = pop(g);
    p.hand.push(card);
    if (matches(g, card)) {
      g.phase = 'drawn';
      g.drawn = card.id;
      say(g, p.name + ' 抽了一张牌');
    } else {
      g.turn = next(g);
      say(g, p.name + ' 抽了一张牌，结束回合');
    }
  }

  function act(g, i, a) {
    check(validSeat(g, i), '无效的玩家座位');
    check(g.phase !== 'over', '本局已经结束');
    check(a && typeof a === 'object' && !Array.isArray(a) && typeof a.type === 'string', '无效操作');
    move(g, i, a);
    g.last = a.type === 'play' ? { type: a.type, seat: i, id: a.id } : { type: a.type, seat: i };
    if (!g.reserve) g.reserve = pop(g);
    if (g.phase === 'play' && !g.reserve && !stock(g)) {
      for (let k = 0; k < g.players.length; k++) {
        if (g.players[g.turn].hand.some(c => matches(g, c))) break;
        say(g, g.players[g.turn].name + ' 没有可行动的牌，自动跳过');
        g.turn = next(g);
      }
    }
    return g;
  }

  // The bot accepts only the same information shown to a human at this seat.
  function bot(v) {
    if (v.me !== v.turn || v.phase === 'over') return null;
    if (v.unsafe !== null) return { type: v.unsafe === v.me ? 'call' : 'catch' };
    if (v.phase === 'challenge') {
      const n = v.players[v.challengeBy].count;
      const risk = n === 0 ? 0 : Math.min(0.55, (n + 1) / 24);
      return { type: Math.random() < risk ? 'challenge' : 'accept' };
    }
    const freq = { r: 0, b: 0, g: 0, y: 0 };
    for (const c of v.hand) if (c.c !== 'w') freq[c.c]++;
    const preferred = colors.reduce((a, b) => freq[b] > freq[a] ? b : a);
    const count = v.players.length;
    const threat = v.players[(v.me + v.dir + count) % count].count <= 2;
    let best = null;
    let score = -Infinity;
    for (const c of v.hand) {
      if (!v.legal.includes(c.id)) continue;
      let s = c.c === 'w' ? -3 : freq[c.c];
      if (c.v === 'four') s += freq[v.color] ? -20 : threat ? 16 : -1;
      if (c.v === 'two' || c.v === 'skip' || c.v === 'reverse') s += threat ? 10 : count === 2 ? 3 : 0;
      if (s > score) { best = c; score = s; }
    }
    if (best && score > -20) {
      const action = { type: 'play', id: best.id, call: v.hand.length === 2 };
      if (best.c === 'w') action.color = preferred;
      return action;
    }
    if (v.phase === 'drawn') return { type: 'pass' };
    if (v.reserve && (!v.stock || v.reserve.c === 'w' || (!threat && v.reserve.c === preferred && symbols[v.reserve.v]))) {
      return { type: 'take' };
    }
    return { type: 'draw' };
  }

  return Object.freeze({ start, view, act, bot });
})();
const colorNames={r:'红',g:'绿',y:'黄',b:'蓝',w:'彩'},ranks={two:'+2',four:'+4',skip:'跳过',reverse:'反转',wild:'换色'};
const icons={
 close:'M6 6l12 12M6 18 18 6',
 sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6',
 help:'M8 8a4 4 0 0 1 8 0c0 3-4 3-4 6m0 4v.1',
 plus:'M5 12h14M12 5v14',
 join:'M3 8h18v12H3z M6 12h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M9 16h6M12 8V4h4',
 local:'M9 4h6M10 20h4M6 1.8h12a1.5 1.5 0 0 1 1.5 1.5v17.4a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5V3.3A1.5 1.5 0 0 1 6 1.8Z M10 10l-2 2 2 2m4-4 2 2-2 2',
 bot:'M6 7h12q3 0 3 3v7q0 3-3 3H6q-3 0-3-3v-7q0-3 3-3ZM12 7V3m-1 0h2M8 12v3m8-3v3M1 12v3m22-3v3',
 door:'M10 4H5q-2 0-2 2v12q0 2 2 2h5M9 12h12m-5-5 5 5-5 5',
 copy:'M9 8h10a2 2 0 0 1 2 2v10H9zM5 16H3V4h12v1',
 link:'M13 6l2-2a4 4 0 1 1 6 6l-4 4q-3 3-6 0M11 18l-2 2a4 4 0 1 1-6-6l4-4q3-3 6 0M9 15l6-6',
 crown:'M3 7l5 4 4-7 4 7 5-4-2 10H5zM6 20h12',
 log:'M5 5h14M5 12h14M5 19h10',
 group:'M13 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 20v-1q0-5 7-5t7 5v1m1-15a3.5 3.5 0 0 1 0 7m1 3q4 0 4 5',
 back:'M19 12H5m6-6-6 6 6 6',
 deck:'M8 4h12v16H8zM4 7v10',
 done:'M4 12l5 5L20 6',
 sort:'M5 19V5m-3 3 3-3 3 3m4-2h9m-9 6h6m-6 6h3',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
 talk:'M4 4h16q2 0 2 2v9q0 2-2 2H10l-6 4v-4q-2 0-2-2V6q0-2 2-2ZM8 10h.1m3.9 0h.1m3.9 0h.1'
};
const icon=(id)=>'<svg class="ic" aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[id]+'"/></svg>';
const logo='<div class="ggb" aria-label="GGB"><svg viewBox="0 0 73 25" fill="currentColor"><path d="M24 8H10L8 17H15L15.6 14H12L13 10H23L20 23H0L5 2H25ZM47 8H33L31 17H38L38.6 14H35L36 10H46L43 23H23L28 2H48ZM51 2H68Q74 2 71 9Q70 12 67 12Q71 13 69 18Q68 23 62 23H46ZM57 7L56.3 10H62L63 7ZM55 15L54.3 18H61L62 15Z" fill-rule="evenodd"/></svg></div>';
const palette={
 r:['#f12437','#d80921','#a9091b','#ff6770'],
 y:['#ffce17','#ffb20d','#eb8400','#ffe86c'],
 b:['#147fff','#0753dd','#1138a8','#62bdff'],
 g:['#03bb66','#02934d','#006647','#54e699'],
 w:['#262631','#15141d','#07060a','#57535f']
};
const marks={
 r:'<circle r="5.5"/>', y:'<path d="M0-7 6 0 0 7-6 0Z"/>',
 b:'<rect x="-5.5" y="-5.5" height="11" width="11" rx="1.5"/>',
 g:'<path d="M0-7 6.5 5H-6.5Z"/>',w:'<path d="M0-8Q1-1 8 0Q1 1 0 8Q-1 1-8 0Q-1-1 0-8Z"/>'
};
const mark=c=>'<svg aria-hidden="true" viewBox="-8 -8 16 16" width="16" height="16" fill="currentColor">'+marks[c]+'</svg>';
const pip={
 0:'M0-38Q29-38 29-1Q29 38 0 38Q-29 38-29 0Q-29-38 0-38 M0-21Q-9-21-9 0T0 21Q9 21 9 0T0-21',
 1:'M-24-24L-4-37H13V20H25V37H-22V20H-7V-14L-21-6Z',
 2:'M-31-13Q-28-39 0-39Q29-39 29-16Q29 1 5 13L-5 19H29V37H-29V23Q-28 10-8-2Q9-12 9-17Q9-23 1-23Q-9-23-11-11Z',
 3:'M-28-36H26V-22L10-7Q29-5 29 13Q29 39 0 39Q-24 39-31 19L-13 12Q-9 23 0 23Q10 23 10 14Q10 5-8 7H-14V-5L2-20H-28Z',
 4:'M-32 5L-4-37H20V5H30V21H20V37H1V21H-32Z M2-16L-12 5H2Z',
 5:'M26-37V-20H-9L-10-9Q-6-12 4-12Q30-12 30 13Q30 38 0 38Q-23 38-31 19L-13 12Q-9 22 0 22Q10 22 10 13Q10 3 0 3Q-7 3-11 9L-28 5L-25-37Z',
 6:'M26-24L10-15Q7-22 0-22Q-12-22-12-5Q-7-11 4-11Q29-11 29 13Q29 38 1 38Q-30 38-30 1Q-30-38 1-38Q19-38 26-24 M0 4Q-10 4-10 13T0 22Q10 22 10 13T0 4',
 7:'M-31-37H31V-22Q9 4 5 37H-18Q-13 3 7-18H-31Z',
 8:'M0-38Q28-38 28-18Q28-6 17-1Q31 4 31 17Q31 38 0 38Q-31 38-31 17Q-31 4-17-1Q-28-6-28-18Q-28-38 0-38 M0-24Q-9-24-9-16T0-8Q9-8 9-16T0-24 M0 6Q-11 6-11 15T0 24Q11 24 11 15T0 6',
 plus:'M-8-26H8V-8H26V8H8V26H-8V8H-26V-8H-8Z',
 skip:'M0-38a38 38 0 1 0 .01 0M11-21A24 24 0 0 0-21 11ZM21-11A24 24 0 0 1-11 21Z',
 reverse:'M-34 7V-5Q-34-27-12-27H3V-40L30-18 3 4V-9H-12Q-16-9-16-5V-3Z M34-7V5Q34 27 12 27H-3V40L-30 18-3-4V9H12Q16 9 16 5V3Z',
 wild:'M0-42Q4-5 39 0Q4 5 0 42Q-4 5-39 0Q-4-5 0-42'
};
function face(v){
 const path=(key,transform='')=>'<path fill-rule="evenodd" transform="'+transform+'" d="'+pip[key]+'"/>';
 return v==='two'||v==='four'?path('plus','translate(-29 0) scale(.68)')+path(v==='two'?2:4,'translate(17 0) scale(.9)'):v==='9'?path(6,'rotate(180)'):path(v);
}
const titlePath='<path fill-rule="evenodd" d="M0 0H34V58Q34 74 51 74Q68 74 68 58V0H102V59Q102 103 51 103Q0 103 0 59Z M112 0H144L182 52V0H215V100H184L145 47V100H112Z M278-3C312-3 333 17 333 50C333 83 312 103 278 103C244 103 223 83 223 50C223 17 244-3 278-3Z M278 26C264 26 257 35 257 50C257 65 264 74 278 74C292 74 299 65 299 50C299 35 292 26 278 26Z"/>';
function cardDesc(k){return k?(k.c==='w'?'':colorNames[k.c])+(ranks[k.v]||k.v):'牌背'}
// The deck's lightning motif is repeated in miniature on the hands around the table.
const bolt='M111 14 23 98H54L25 173 110 82H80Z';
function backArt(){
 return '<rect x="6" y="6" width="120" height="176" rx="8" fill="#0b0a0e"/>'+
 '<path fill="#1e1c22" d="M6 63 63 6h32L6 95ZM36 182l90-90v32l-58 58Z"/>'+
 '<path fill="#39363d" d="M6 57 57 6h-4L6 53ZM75 182l51-51v4l-47 47Z"/>'+
 '<rect x="10" y="10" width="112" height="168" rx="5" fill="none" stroke="#e82632" stroke-width="1.6"/>'+
 '<path fill="#960418" transform="translate(3 4)" d="'+bolt+'"/><path fill="#ef0a28" d="'+bolt+'"/>'+
 '<path fill="#ff493e" d="M111 14 23 98H37L93 44ZM110 82 25 173 78 98Z"/>'+
 '<path fill="#f22034" d="M20 84 28 69 74 33ZM113 102l-8 15-47 38Z"/>'+
 '<g transform="rotate(-12 66 94) translate(17 78) scale(.31) skewX(-10)" stroke-linejoin="round">'+
 '<g transform="translate(-3 9)" stroke="#09080d" fill="#09080d" stroke-width="22">'+titlePath+'</g>'+
 '<g fill="#09080d" stroke="#09080d" stroke-width="22">'+titlePath+'</g><g fill="#ffb51e" transform="translate(-1 6)">'+titlePath+'</g><g fill="#fffdf5">'+titlePath+'</g></g>';
}
const reverseArt=backArt();
function faceArt(c,v){
 const [base,medium,ink,light]=palette[c], center=face(v);
 const pair=v==='four'||v==='two', small=pair?.298:.356;
 const corner='<g transform="translate(22 25)" fill="#fff" stroke="#15111b" stroke-linejoin="round" paint-order="stroke">'+
 '<g transform="skewX(-6) scale('+small+')" stroke-width="6">'+center+'</g>'+
 '<g transform="translate(-1 22) scale(.85)" stroke-width="2.2">'+marks[c]+'</g></g>';
 const accents=c==='w'?'<g transform="translate(66 94) rotate(14)">'+['r','y','g','b'].map((col,i)=>'<g transform="rotate('+90*i+')"><path fill="'+palette[col][0]+'" d="M1-1V-49L42-26V-1Z"/><path fill="'+palette[col][1]+'" d="M1-1 42-26V-1Z"/></g>').join('')+'</g>':'';
 const under=v==='6'||v==='9'?'<path d="M-18 44h38v5h-38z"/>':'';
 const weight=v==='skip'||v==='reverse'||v==='wild'?1.11:pair?1.055:1.32;
 return '<rect x="6" y="6" width="120" height="176" rx="8" fill="'+base+'"/>'+
 '<path fill="'+medium+'" d="M6 128 126 50V174Q126 182 118 182H14Q6 182 6 174Z"/>'+
 '<path fill="'+light+'" opacity=".57" d="M6 121 126 28V39L6 125ZM6 114 126 18V21L6 117Z"/>'+
 '<path fill="'+ink+'" opacity=".55" d="M6 155 126 65V72L6 170ZM6 174 126 77 11 181Q6 180 6 174Z"/>'+
 '<rect x="6.6" y="6.6" width="118.8" height="174.8" rx="7.5" stroke="'+ink+'" opacity=".45" stroke-width="1.2" fill="none"/>'+accents+
 '<g transform="translate(66 92) rotate(-6) skewX(-8) scale('+weight+')" stroke-linejoin="round">'+
 '<g transform="translate(-2 4)" fill="#15111b" stroke="#15111b" stroke-width="5">'+center+under+'</g>'+
 '<g fill="#fffef8" stroke="#15111b" stroke-width="4.8" paint-order="stroke">'+center+under+'</g></g>'+corner+'<g transform="rotate(180 66 94)">'+corner+'</g>';
}
function card(k){
 return '<svg class="card" aria-hidden="true" viewBox="0 0 132 188" fill="none"><rect width="132" height="188" rx="13" fill="#fffdf8"/>'+(k?faceArt(k.c,k.v):reverseArt)+'</svg>';
}
function splash(){
 const deck=[{c:'b',v:'7'},{c:'y',v:'reverse'},{c:'g',v:'3'},{c:'r',v:'two'},null];
 return '<div class="display" aria-hidden="true"><div class="float">'+deck.map((k,i)=>'<div class="demo d'+i+'"><div>'+card(k)+'</div></div>').join('')+'</div>'+
 '<svg class="spark" viewBox="0 0 540 320" fill="#ffdb78"><path d="M34 76Q36 99 55 101Q36 103 34 126Q31 103 13 101Q31 99 34 76M458 39Q460 61 477 62Q460 64 458 84Q456 64 439 62Q456 61 458 39M505 231Q507 245 519 246Q507 247 505 261Q503 247 491 246Q503 245 505 231"/><path d="M101 22Q102 36 112 37Q102 38 101 52Q100 38 90 37Q100 36 101 22M474 18Q475 28 484 29Q475 30 474 40Q473 30 465 29Q473 28 474 18" fill="#fff8dd"/></svg></div>';
}

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const read=(k,d='')=>{try{return localStorage.getItem('prism.'+k)??d}catch{return d}};
const write=(k,v)=>{try{if(v===null)localStorage.removeItem('prism.'+k);else localStorage.setItem('prism.'+k,v)}catch{}};
const root=$('#root');
root.innerHTML='<main id="stage"></main><dialog id="sheet"></dialog><div role="status" id="toast"></div><div id="net"></div>';
const page=$('#stage'),sheet=$('#sheet'),toast=$('#toast');
let mode='home', room=null, game=null, view=null, lock=false, sound=read('sound','1')==='1', count=2, names=[], people=[], bots=3, dialog='', pick=null, sorting=false, armed=false, interval, tipId, lastPlay=0, ac, hiddenHand=false, joinCode='';
const round=(action,label,ico,cls='')=>'<button class="round '+cls+'" title="'+label+'" aria-label="'+label+'" data-do="'+action+'">'+icon(ico)+'</button>';
const btn=(action,label,ico='',cls='',disabled=false)=>'<button class="'+cls+'" data-do="'+action+'" '+(disabled?'disabled':'')+'>'+(ico?icon(ico):'')+label+'</button>';
const cta=(a,l,i='',cls='',disabled=false)=>btn(a,l,i,'btn '+cls,disabled);
const quiet=(a,l,i='',cls='')=>btn(a,l,i,'textbtn '+cls);
const soundBtn=()=>round('sound',sound?'关闭音效':'打开音效',sound?'sound':'mute','audio');
function head(meta='',ingame=false){
 return '<header><div class="row">'+(mode==='home'?'<a aria-label="返回 GGB 游戏大厅" href="/" style="color:inherit">'+logo+'</a>':logo)+meta+'</div><div class="tools">'+(ingame?round('log','出牌记录','log'):'')+soundBtn()+round('help','玩法说明','help','help')+(mode!=='home'?round('exit','离开牌桌','door'):'')+'</div></header>';
}
function tip(s){toast.textContent=s;toast.classList.add('show');clearTimeout(tipId);tipId=setTimeout(()=>toast.classList.remove('show'),2450)}
function audioReady(){
 if(!sound)return;
 try{ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}
}
// Filtered noise bursts for the cloth, the card edges and a wooden button tap.
function sfx(type){
 if(!sound||!ac||ac.state!=='running')return;
 const bursts=type==='deal'?7:type==='win'?9:type==='play'?2:1;
 for(let i=0;i<bursts;i++){
  const duration=type==='tap'?.036:.105,len=Math.ceil(duration*ac.sampleRate);
  const buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0);
  for(let j=0;j<len;j++)d[j]=Math.random()*2-1;
  const z=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+i*(type==='play'?.065:.054);
  f.type='bandpass';f.frequency.value=type==='tap'?760:type==='play'&&i?405:2500+Math.random()*2900;
  f.Q.value=type==='tap'?2.5:.71;z.buffer=buf;z.connect(f).connect(g).connect(ac.destination);
  g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(f.frequency.value<900?.46:.14,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  z.start(t)
 }
}
function home(){
 clearTimeout(interval); stopNetwork(); close(); mode='home';room=game=view=null; lock=armed=false;hiddenHand=false;people=[]; $('#net').textContent='';
 const last=read('room');
 page.innerHTML=head()+'<div class="home"><div class="rail"></div>'+splash()+
 '<h1 class="subtitle" aria-label="UNO · 四色接牌">四色接牌</h1><div class="actions">'+cta('create','创建房间','plus')+cta('join','加入房间','join','white')+'</div>'+
 '<div class="aux">'+quiet('local','同机轮流','local')+'<i class="sep"></i>'+quiet('practice','人机练习','bot')+'</div>'+
 (/^\d{5}$/.test(last)?quiet('resume','回到房间 '+last,'back','resume'):'')+
 '<div class="facts">'+icon('group')+'2–10 人</div></div>';
}
function close(){if(sheet.open)sheet.close();dialog='';sheet.innerHTML='';pick=null}
function modal(id,title,body,extra=''){
 dialog=id;sheet.className=extra;
 sheet.innerHTML='<div class="sheethead"><h2>'+title+'</h2>'+round('close','关闭','close')+'</div>'+body;
 if(!sheet.open)sheet.showModal();
 sheet.scrollTop=0
}
function listing(type){
 const joining=type==='join';
 modal(type,joining?'加入房间':'创建房间','<form id="roomForm">'+(joining?'<label>五位房间码<input type="text" inputmode="numeric" maxlength="5" id="code" pattern="[0-9]{5}" autocomplete="off" placeholder="00000" required value="'+esc(joinCode)+'"></label>':'')+
 '<label>你的昵称<input id="nick" maxlength="12" autocomplete="nickname" placeholder="留空自动取名" value="'+esc(read("name"))+'"></label>'+
 (joining?'':'<p class="muted">开房后，把房间码或邀请链接分享给朋友。两人就能开始，最多十人。</p>')+
 '<p id="error" role="alert"></p>'+cta('submit',joining?'加入房间':'创建房间',joining?'join':'plus','full')+'</form>');
 if(joining&&!joinCode)$('#code').focus();else $('#nick').focus();
}
function localForm(){
 const ai=dialog==='practice', amount=ai?bots:count, max=ai?9:10;
 modal(ai?'practice':'local',ai?'人机练习':'同机轮流',
 '<p class="muted">'+(ai?'和电脑对局，熟悉各种牌的作用。':'每人用同一台设备。换人时自动盖住手牌。')+'</p>'+
 '<div class="counter"><strong>'+(ai?'电脑人数':'玩家人数')+'</strong>'+btn('less','−','','round',amount===(ai?1:2))+'<b>'+amount+'</b>'+btn('more','+','','round',amount===max)+'</div>'+
 '<div class="names">'+Array.from({length:ai?1:amount},(_,i)=>'<label><span>'+(ai?'你':i+1)+'</span><input data-name="'+i+'" maxlength="12" placeholder="'+(ai?'你的昵称':'玩家 '+(i+1))+'" value="'+esc(names[i]??(i===0?read("name"):''))+'"></label>').join('')+'</div>'+
 cta('deal','开始游戏','deck','full'));
}
function help(){
 const rule=(c,v,l,t)=>'<div class="rule">'+card({c,v})+'<div><h3>'+l+'</h3><p>'+t+'</p></div></div>';
 modal('help','怎么玩','<p class="intro">每人 7 张，谁先出完谁赢。轮到你时，点亮起的牌就能打出。</p>'+
 rule('r','7','同色、同数字或同符号','例如桌上是红 7，你能出任意红牌、其他颜色的 7 或彩牌。每种颜色还有专属形状。')+
 rule('b','3','抽一张，或拿明牌','点牌背盲抽，抽到能接的牌可以马上打出，也可以留着。拿右边的明牌会直接结束回合。')+
 rule('y','skip','跳过','下家停一回合。')+
 rule('g','reverse','反转','改变出牌方向。两人对局时，你再出一次。')+
 rule('b','two','罚抽两张','下家自动摸 2 张，接着正常出牌。新摸到的牌也能出。罚抽不能叠加。')+
 rule('w','wild','换色','任何颜色都能接。打出后，你来选接下来的颜色。')+
 rule('w','four','换色 +4 与质疑','手里没有当前色时可以出 +4。下家接受就抽 4 张并停一回合。若质疑成功，出牌人抽 4 张，下家照常出牌。质疑失败则抽 6 张并停一回合。')+
 '<div class="explain"><h3>最后一张要报牌</h3><p>还剩两张时，先点「报牌」再出牌。漏报可以抢先补报。下一次行动前被抓，要罚抽 2 张。</p></div><p class="muted">好友房每次行动限时 60 秒，超时由电脑代打。刷新页面可回到原座位。</p>'+cta('close','知道了','','full'),'wide')
}
function scores(){
 const winner=view.winner,sorted=people.map((p,i)=>({...p,n:view.players[i].count,i})).sort((a,b)=>a.n-b.n);
 return '<section class="center"><div class="rail"></div><div class="pane result"><div class="medal">'+icon('crown')+'</div><p class="resultk">本局获胜</p><h1>'+esc(people[winner].name)+'</h1><p class="muted">'+esc(view.log[1]||'')+'</p><div class="points">'+sorted.map(p=>'<div class="row"><b>'+esc(p.name)+'</b><span>'+p.n+' 张</span><strong>'+p.wins+' 胜</strong></div>').join('')+'</div>'+
 (mode!=='online'?cta('again','再来一局','deck','full'):room.host===room.me?cta('reset','返回房间','group','full'):'<p class="muted">等待房主返回房间</p>')+quiet('exit','离开牌桌','door')+'</div></section>';
}
function seatIcon(i){
 const c=['r','b','y','g'][i%4];return '<span class="seatIcon" style="--chip:'+palette[c][0]+'">'+mark(c)+'</span>'
}
function confirmLeave(){
 modal('exit',mode==='online'?'退出房间？':'返回首页？','<p class="muted">'+(mode==='online'?(view&&view.phase!=='over'?'离开后电脑将接手本局，你可以在下一局重新加入。':'退出后将离开这个座位。'):'当前牌局和本桌胜场将结束。')+'</p><div class="choices">'+cta('close','取消','','white')+cta('leave','确定退出')+'</div>')
}

function setLocal(replay=false) {
 clearTimeout(interval);
 if(!replay) {
   mode=dialog;people=[];
   const n=mode==='practice'?bots+1:count;
   for(let i=0;i<n;i++) {
    const ai=i>0&&mode==='practice';
    let nm=ai?['小满','立春','嘉树','白露','橘子','小雪','惊蛰','月白','青禾'][i-1]:(names[i]??(i===0?read('name'):'')).trim()||(mode==='practice'?'我':'玩家 '+(i+1));
    if(people.some(x=>x.name===nm))nm+=' '+(i+1);
    people.push({name:nm,bot:ai,wins:0})
   }
 }
 close(); armed=false;sorting=false;
 game=Prism.start(people.map(p=>p.name),replay?Math.floor(Math.random()*people.length):0);
 hiddenHand=mode==='local';view=Prism.view(game,hiddenHand?game.turn:0);sfx('deal'); table(true)
}
function localAction(act){
 let old=game.turn;
 const seat=(act.type==='catch'||act.type==='call')?view.me:old;
 Prism.act(game,seat,act);
 armed=false;
 if(game.phase==='over'){people[game.winner].wins++;close();hiddenHand=false}
 else if(mode==='local'&&game.turn!==old){hiddenHand=true;close()}
 view=Prism.view(game,mode==='local'?game.turn:0);
 sfx(view.phase==='over'?'win':act.type==='play'?'play':'draw'); table(act.type==='play')
}
function agentTurn(){
 if(!game||game.phase==='over'||mode!=='practice'||game.turn===0)return;
 if(sheet.open)return;
 const a=Prism.bot(Prism.view(game,game.turn));
 if(a.type==='catch'||a.type==='call'){
   Prism.act(game,game.turn,a);
   view=Prism.view(game,0);
   table(false);
 } else localAction(a)
}
function move(action){
 if(lock||!view||hiddenHand)return;
 lastPlay=Date.now();
 if(mode==='online')return send('act',{action});
 try{localAction(action)}catch(e){tip(e.message)}
}
function tapCard(id){
 if(!view||lock||Date.now()-lastPlay<210)return;
 const k=view.hand.find(k=>k.id===id);
 if(!k)return;
 if(!view.legal.includes(id))return tip(view.turn!==view.me?'还没轮到你':view.phase==='challenge'?'先处理 +4':view.phase==='drawn'?'只能打出刚摸到的牌':cardDesc(k)+' · 请接同色、同数字或相同符号');
 if(k.c==='w'){
   pick=id;
   const warn=k.v==='four'&&view.hand.some(q=>q.c===view.color);
   modal('pick','选择下一个颜色','<p class="muted">'+(warn?'你手中还有'+colorNames[view.color]+'牌。下家质疑成功，你要抽 4 张。':k.v==='four'?'换色后，下家将决定接受 +4 还是质疑。':'选择其他人接下来要跟的颜色。')+'</p><div class="colorGrid">'+['r','y','g','b'].map(c=>btn('color-'+c,mark(c)+colorNames[c]+'色','','col '+c)).join('')+'</div>');
 }else move({type:'play',id,call:armed})
}
function seat(p,i){
 const turn=view.turn===i, active=turn?' active':'', n=view.players[i].count;
 const backs=Array.from({length:Math.min(n,5)},(_,i)=>'<i style="--i:'+(i-(Math.min(5,n)-1)/2)+'">'+card()+'</i>').join('');
 return '<div class="seat'+active+'" title="'+esc(p.name)+' · '+n+' 张"><div class="mini">'+backs+'</div><div class="pName">'+(p.bot?icon('bot'):seatIcon(i))+'<b>'+esc(p.name)+'</b><span class="'+(n<=2?'low':'')+'">'+n+'</span></div></div>'
}
function handHTML(){
 const v=view, cards=[...v.hand];
 if(sorting)cards.sort((a,b)=>a.id-b.id);
 const mine=v.turn===v.me, phase=v.phase, n=cards.length, compressed=n>9, segment=compressed?0:Math.max(1,Math.min(3.6,24/(n-1||1)));
 const content=cards.map((k,i)=>{
   const legal=v.legal.includes(k.id), a=(i-(n-1)/2)*segment;
   return '<button aria-label="'+cardDesc(k)+(legal?'，可出':'')+'" class="handcard '+(legal?'legal':mine?'blocked':'')+(k.id===v.drawn?' new':'')+'" data-do="card-'+k.id+'" style="--a:'+a.toFixed(2)+'deg;--rise:'+(a*a*.112).toFixed(1)+'px;--idx:'+i+'"><span>'+card(k)+'</span></button>'
 }).join('');
 return '<div id="cards" class="cards '+(compressed?'compressed':'')+'" style="--n:'+Math.max(n-1,1)+'"><div class="spread">'+content+'</div></div>'
}
function instructions(){
 const v=view, mine=v.turn===v.me, p=people[v.turn], q=people[v.me];
 let msg;
 if(!mine)msg='<span>等待 <b>'+esc(p.name)+'</b>'+(v.phase==='challenge'?' 处理 +4':' 出牌')+'</span>';
 else if(v.phase==='challenge')msg='<strong>收到 +4</strong>'+cta('accept','抽 4 张','','small white')+cta('challenge','质疑','','small');
 else if(v.phase==='drawn')msg='<strong>打出新牌？</strong>'+cta('pass','保留并跳过','','small white');
 else {
   const justDrewTwo=v.last?.type==='play'&&v.top.v==='two';
   msg='<strong>轮到你了</strong><span>'+(v.legal.length?(justDrewTwo?'摸 2 张后照常出牌':'点亮起的牌打出'):'抽一张或拿明牌')+'</span>';
 }
 let action='';
 if(v.unsafe!==null){
   const self=v.unsafe===v.me;
   action=cta(self?'call':'catch',self?'补报':'抓漏报','talk','small coral');
 }else if(mine&&v.phase!=='challenge'&&v.hand.length===2&&v.legal.length){
   action=cta('arm',armed?'已报牌':'报牌',armed?'done':'talk','small '+(armed?'white':'coral'))
 }
 const clock=room&&room.clock!==null&&!p.bot?'<div class="clock">'+icon('clock')+'<span id="seconds">'+Math.ceil(room.clock/1000)+'</span></div>':'';
 return '<div class="notice '+(mine?'mymove':'')+'" aria-live="polite">'+msg+action+clock+'</div>'
}
function table(animate){
 clearTimeout(interval);
 const v=view, isNet=mode==='online',mine=v.turn===v.me,n=people.length;
 if(v.phase==='over'){page.innerHTML=head('',true)+scores();return}
 const title=room?quiet('copycode',room.code+icon('copy'),'','roomCode'):'<b class="table-type">'+(mode==='local'?'同机轮流':'人机练习')+'</b>';
 if(hiddenHand){
   page.innerHTML=head(title)+'<section class="center"><div class="rail"></div><div class="curtain"><div class="concealed">'+card()+card()+card()+'</div><p>请把设备交给</p><h1>'+esc(people[v.turn].name)+'</h1><p>其他玩家请移开视线</p>'+cta('reveal','查看我的牌','deck')+'</div></section>';
   return
 }
 const opponents=Array.from({length:n-1},(_,i)=>(v.me+i+1)%n).map(i=>seat(people[i],i)).join('');
 const active=mine&&v.phase==='play', me=people[v.me], takeable=active&&v.reserve;
 const oldScroll=$('#cards')?.scrollLeft||0;
 const earlier=$$('.handcard').map(el=>el.dataset.do);
 const wasMine=!!$('.mymove');
 const dirSvg='<svg class="direction '+(v.dir===1?'':'ccw')+'" viewBox="0 0 420 265" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M76 48Q176-10 310 28M344 217Q244 275 110 237"/><path fill="currentColor" stroke="none" d="M326 34 292 38 305 26 302 9ZM94 231 128 227 115 239 118 256Z"/></g></svg>';
 page.innerHTML=head(title,true)+'<section class="match '+(n===3?'ring duo':n===4?'ring':n>5?'many':'')+' '+(n>7?'crowded':'')+'">'+
 '<div class="rail"></div><div class="opponents" style="--seats:'+(n-1)+'">'+opponents+'</div>'+
 '<div class="felt"><div class="piles">'+dirSvg+
 '<button class="pile deck" data-do="draw" '+(active&&v.stock?'':'disabled')+'><div class="pack">'+card()+'</div><span>抽一张</span></button>'+
 '<div class="pile lead"><div class="onTop '+(animate?'slap':'')+'">'+card(v.top)+'</div><span class="current '+v.color+'">'+mark(v.color)+colorNames[v.color]+'色 · '+(v.dir===1?'顺时针':'逆时针')+'</span></div>'+
 '<button class="pile bank" data-do="take" '+(takeable?'':'disabled')+' aria-label="拿明牌 '+cardDesc(v.reserve)+' 并结束回合">'+(v.reserve?card(v.reserve):'<div class="empty"></div>')+'<span>拿明牌</span></button></div></div>'+
 '<div class="messages"><p class="logline">'+esc(v.log[0])+'</p>'+instructions()+'</div>'+
 '<div class="tray">'+handHTML()+'</div><div class="self"><div class="row">'+seatIcon(v.me)+'<b>'+esc(me.name)+'</b><span>'+v.hand.length+' 张</span></div>'+quiet('sort',sorting?'原顺序':'理牌','sort')+'</div></section>';
 const el=$('#cards');
 if(el){
   el.scrollLeft=oldScroll;
   const freshCards=[...el.querySelectorAll('.handcard')].filter(b=>!earlier.includes(b.dataset.do));
   if(freshCards.length&&!matchMedia('(prefers-reduced-motion:reduce)').matches) {
     freshCards.slice(0,12).forEach((b,i)=>{
       if(b.animate)b.animate([{opacity:.3,translate:'0 25px'},{opacity:1,translate:'0 0'}],{delay:i*28,duration:220,easing:'ease-out',fill:'backwards'})
     })
   }
   const focus=el.querySelector('.new')||(!wasMine&&mine&&el.querySelector('.legal'))||(freshCards.length===1&&freshCards[0]);
   if(focus&&el.scrollWidth>el.clientWidth)el.scrollLeft=focus.offsetLeft-el.clientWidth/2+focus.offsetWidth/2;
 }
 if(!mine&&!isNet&&!sheet.open)interval=setTimeout(agentTurn,1100);
 if(isNet&&sheet.open&&dialog==='pick'&&!v.legal.includes(pick))close();
}
function openLog(){
 modal('log','出牌记录','<p class="muted">当前方向 · '+(view.dir===1?'顺时针':'逆时针')+'　可抽 '+view.stock+' 张</p><ol class="history">'+view.log.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>')
}


let pollTimer, epoch=0, failures=0, lastClock=0, polling=false;
const isFile=location.protocol==='file:';
const api=location.hostname.endsWith('goodgameboy.com')?'https://ggb-prism.glitteringlatch32.chatgpt.site/api/table':'/api/table';
const fresh=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
const localToken=code=>read('token'+code)||'';
let myToken;
function stopNetwork(){
 epoch++;clearTimeout(pollTimer);polling=false;failures=0;lock=false;
}
function lobby(){
 const host=room.me===room.host;
 page.innerHTML=head()+'<div class="center"><div class="rail"></div><section class="pane lobby"><h1>好友房</h1><p class="muted">把房间码发给朋友</p>'+btn('copycode',room.code+icon('copy'),'','bigcode')+
 '<div>'+quiet('link','复制邀请链接','link')+'</div><div class="roster"><div class="row listhead"><b>牌桌成员 · '+people.length+'/10</b>'+(host&&people.length<10?quiet('bot','加电脑','plus'):'')+'</div>'+
 people.map((p,i)=>'<div class="row guest">'+(p.bot?icon('bot'):seatIcon(i))+'<b>'+esc(p.name)+(i===room.me?'（你）':'')+'</b>'+(room.host===i?'<span class="owner">'+icon('crown')+'房主</span>':'')+
 (p.wins?'<span>'+p.wins+' 胜</span>':'')+(host&&i!==room.me?round('kick-'+i,'移出 '+esc(p.name),'close'):'')+'</div>').join('')+'</div>'+
 (host?cta('start',people.length<2?'等待其他玩家':'开始游戏','deck','full',people.length<2):'<p class="muted">等待房主开始游戏</p>')+quiet('exit','退出房间','door')+'</section></div>';
}
async function request(body){
 if(isFile)throw Error('联机请从开房服务的网址打开。此文件可直接同机轮流或人机练习。');
 const ctrl=new AbortController(),kill=setTimeout(()=>ctrl.abort(),8500);
 try{
   const res=await fetch(api,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(body),signal:ctrl.signal,cache:'no-store',credentials:api.startsWith('/')?'same-origin':'omit'});
   const data=await res.json().catch(()=>null);
   if(data?.error)throw Error(data.error);
   if(!res.ok||!data||(!data.left&&!data.players))throw Error('暂时无法连接房间');
   return data
 }catch(e){throw Error(/^[\u3400-\u9fff]/u.test(e.message)?e.message:'连接失败，请检查网络后重试')}
 finally{clearTimeout(kill)}
}
function receive(data){
 if(room&&data.version<room.version)return;
 const from=room, same=from&&data.version===from.version;
 room=data;people=room.players;view=room.game;lastClock=Date.now();failures=0;$('#net').textContent='';
 if(same)return;
 const was=from?.game;
 if(!view){
   armed=false;
   if(!from||was||dialog==='kick')close();
   lobby();if(from&&people.length>from.players.length)sfx('draw');return
 }
 if(!was||view.phase==='over'){
   close();sfx(was?'win':'deal');
 }else if(view.top.id!==was.top.id)sfx('play');
 else if(was.hand.length!==view.hand.length)sfx('draw');
 if(view.turn!==view.me||view.hand.length!==2||was?.hand.length!==2||was?.turn!==view.turn||was?.top.id!==view.top.id)armed=false;
 table(!was||was.top.id!==view.top.id)
}
function schedule(ms){
 clearTimeout(pollTimer);
 if(mode!=='online'||!room)return;
 pollTimer=setTimeout(poll,ms??(document.hidden?3300:failures>1?2300:!view||view.phase==='over'?1300:people[view.turn]?.bot?570:800))
}
function unseat(code){
 if(read('room')===code)write('room',null);
 write('token'+code,null);
}
async function poll(){
 if(lock||polling||!room||mode!=='online')return;
 const tag=epoch;
 polling=true;
 try{
   const data=await request({op:'poll',token:myToken,code:room.code});
   if(tag===epoch)receive(data)
 }catch(e){
   if(tag!==epoch)return;
   if(/已过期|已离开房间/.test(e.message)){unseat(room.code);home();tip(e.message)}
   else if(++failures>1)$('#net').textContent='连接中断，正在重连…'
 }finally{if(tag===epoch){polling=false;schedule()}}
}
async function send(op,props={}){
 if(lock)return;
 if(isFile&&['create','join'].includes(op)){close();tip('此文件支持同机和人机。多人联机请用开房网址。');return}
 const tag=++epoch;
 lock=true;polling=false;clearTimeout(pollTimer);
 const enter=op==='create'||op==='join';
 const code=props.code||room?.code, token=enter?(code&&localToken(code)||fresh()):myToken;
 if(enter){const submit=$('button[data-do="submit"]');if(submit){submit.disabled=true;submit.innerHTML='<span class="spinner"></span>连接中'}if($('#error'))$('#error').textContent=''}
 try{
   const data=await request({op,token,code,version:room?.version,...props});
   if(epoch!==tag)return;
   if(data.left){unseat(code);home();return}
   if(enter){
     myToken=token;write('token'+data.code,token);write('room',data.code);
     if(props.name)write('name',props.name);
     joinCode='';if(location.hash.startsWith('#room='))history.replaceState(null,'',location.pathname+location.search);
     mode='online';close()
   }
   receive(data)
 }catch(e){
   if(epoch!==tag)return;
   if(enter){
     if(/已过期|已离开房间/.test(e.message))unseat(code);
     const submit=$('button[data-do="submit"]');
     if(submit){submit.disabled=false;submit.textContent=op==='join'?'加入房间':'创建房间'}
     if($('#error'))$('#error').textContent=e.message;else tip(e.message)
   }else if(op==='leave'){
      home();tip('已断开，座位将自动托管')
   }else{tip(e.message)}
 }finally{
   if(epoch===tag){lock=false;schedule(enter?750:400)}
 }
}
async function copy(link){
 if(!room)return;
 const t=link?location.origin+location.pathname+'#room='+room.code:room.code;
 try{await navigator.clipboard.writeText(t);tip(link?'已复制邀请链接':'已复制房间码')}
 catch{
  const x=document.createElement('textarea');x.value=t;document.body.append(x);x.select();
  let ok=false; try{ok=document.execCommand('copy')}catch{} x.remove();
  if(ok)tip(link?'已复制邀请链接':'已复制房间码');
  else {modal('link',link?'邀请链接':'房间码','<label>长按复制<input readonly id="invite" value="'+esc(t)+'"></label>');$('#invite').select()}
 }
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule(0)});
setInterval(()=>{
 if($('#seconds')&&room?.clock!=null)$('#seconds').textContent=Math.max(0,Math.ceil((room.clock-Date.now()+lastClock)/1000))
},300)


function dismiss(){
 if(lock&&mode==='home')return;
 if(dialog==='join')joinCode='';
 close();
 if(mode==='practice'&&view&&view.phase!=='over'&&view.turn!==0){clearTimeout(interval);interval=setTimeout(agentTurn,650)}
}
root.addEventListener('input',e=>{
 if(e.target.id==='code'){e.target.value=e.target.value.replace(/[^0-9]/g,'').slice(0,5);joinCode=e.target.value}
 if('name' in e.target.dataset)names[Number(e.target.dataset.name)]=e.target.value
});
sheet.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
root.addEventListener('submit',e=>{
 e.preventDefault();
 if(dialog==='create'||dialog==='join'){
   const name=$('#nick').value.trim(),code=$('#code')?.value;
   if(dialog==='join'&&!/^\d{5}$/.test(code)){$('#error').textContent='请输入五位房间码';return}
   send(dialog,{name,code})
 }
});
root.addEventListener('click',e=>{
 if(e.target===sheet){
   const b=sheet.getBoundingClientRect();
   if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss();
   return
 }
 const hit=e.target.closest('button[data-do]');
 if(!hit||hit.disabled)return;
 const a=hit.dataset.do;
 if(a==='submit'){audioReady();return}
 e.preventDefault();
 if(a==='sound'){
   sound=!sound;write('sound',sound?'1':'0');audioReady();sfx('tap');hit.outerHTML=soundBtn();tip(sound?'音效已开启':'音效已关闭');return
 }
 audioReady();sfx('tap');
 if(a==='close')return dismiss();
 if(lock)return;
 if(a==='help')return help();
 if(a==='local'||a==='practice'){dialog=a;names=[];return localForm()}
 if(a==='more'||a==='less'){
   const delta=a==='more'?1:-1;
   if(dialog==='practice')bots=Math.max(1,Math.min(9,bots+delta));else count=Math.max(2,Math.min(10,count+delta));
   localForm();return
 }
 if(a==='deal'||a==='again')return setLocal(a==='again');
 if(a==='reveal'){hiddenHand=false;sfx('draw');return table(false)}
 if(a==='log'&&view)return openLog();
 if(a==='exit')return confirmLeave();
 if(a==='leave'){close();if(mode==='online')send('leave');else home();return}
 if(a==='create'||a==='join')return listing(a);
 if(a==='resume')return send('join',{code:read('room'),name:read('name')});
 if(a==='copycode'||a==='link')return copy(a==='link');
 if(['start','reset','bot'].includes(a))return send(a);
 if(a.startsWith('kick-')){
   const seat=+a.slice(5);
   modal('kick','移出玩家？','<p class="muted">确定将 '+esc(people[seat].name)+' 移出房间吗？</p><div class="choices">'+cta('close','取消','','white')+cta('remove-'+seat,'移出')+'</div>');
   return
 }
 if(a.startsWith('remove-')){close();return send('kick',{seat:+a.slice(7)})}
 if(!view||hiddenHand)return;
 if(a==='sort'){sorting=!sorting;return table(false)}
 if(a==='arm'){armed=!armed;return table(false)}
 if(a.startsWith('card-'))return tapCard(+a.slice(5));
 if(a.startsWith('color-')){
   const id=pick;close();return move({type:'play',color:a.slice(6),id,call:armed})
 }
 if(['draw','take','pass','accept','challenge','call','catch'].includes(a))return move({type:a});
});
function invite(){
 const hash=location.hash.match(/^#room=(\d{5})$/);
 if(hash&&mode==='home'){joinCode=hash[1];listing('join')}
}
window.addEventListener('hashchange',invite);
home();const incoming=window.GGBRoom?.take('prism')
if(incoming){joinCode=incoming;listing('join');$('#roomForm').requestSubmit()}
else invite();
if(!incoming&&!location.hash){
 const q=new URLSearchParams(location.search), entry=q.get('mode'), total=Number(q.get('players'));
 if(entry==='local'||entry==='solo'){
   if(Number.isInteger(total)&&total>=2&&total<=10)count=total;
   dialog=entry==='local'?'local':'practice';localForm()
 }
}

})();