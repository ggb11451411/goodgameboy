// 四人双副升级. Each deck has four 13-card suits (2..A), then small and big joker.
const seats = [0, 1, 2, 3];
const face = id => id % 54;
export const suit = id => Math.floor(face(id) / 13);
export const rank = id => suit(id) === 4 ? face(id) - 37 : face(id) % 13 + 2;
export const points = id => rank(id) === 5 ? 5 : [10, 13].includes(rank(id)) ? 10 : 0;
const sum = ids => ids.reduce((v, id) => v + points(id), 0);
export const group = (s, id) => rank(id) === s.level || suit(id) === s.trump ? 4 : suit(id);

// Adjacent strengths define consecutive pairs. Off-suit level cards tie,
// but two different faces of the same strength never make a pair.
function strength(s, id) {
  const r = rank(id);
  if (r >= 15) return r - (s.trump === 4 || s.trump === -1 ? 2 : 1);
  if (r === s.level) return suit(id) === s.trump ? 13 : 12;
  return r - (r > s.level ? 3 : 2);
}
export function sortHand(s, ids) {
  const order = id => (group(s, id) === 4 ? 0 : group(s, id) + 1);
  return ids.slice().sort((a, b) => order(a) - order(b) || strength(s, b) - strength(s, a)
    || suit(a) - suit(b) || a - b);
}
function deal(number, levels, dealer) {
  const deck = Array.from({ length: 108 }, (_, id) => id);
  const rolls = new Uint32Array(107);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(rolls);
  else for (let i = 0; i < 107; ++i) rolls[i] = Math.floor(Math.random() * 4294967296);
  for (let i = 107; i > 0; --i) {
    const j = Math.floor(rolls[i - 1] * (i + 1) / 4294967296);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return {
    number, levels, dealer, turn: dealer, level: levels[dealer % 2], phase: 'bid',
    hands: seats.map(i => deck.slice(25 * i, 25 * i + 25)), bottom: deck.slice(100),
    trump: -1, bid: null, shown: null, passes: 0, trick: [], last: null,
    count: 0, score: 0, result: null
  };
}
export function create() { return deal(1, [2, 2], 0); }

export function bids(s, seat) {
  if (s.phase !== 'bid' || !s.hands[seat]) return [];
  const cards = s.hands[seat];
  const options = [];
  function add(suit, power) {
    if (power > (s.bid?.power || 0)) options.push({ type: 'bid', suit, power });
  }
  for (const col of seats) {
    const count = cards.filter(id => suit(id) === col && rank(id) === s.level).length;
    if (count) add(col, 1);
    if (count === 2) add(col, 2);
  }
  for (const joker of [15, 16]) {
    if (cards.filter(id => rank(id) === joker).length === 2) add(4, joker - 12);
  }
  return options;
}
function auction(s, seat, action) {
  if (action.type === 'pass') s.passes++;
  else {
    const bid = bids(s, seat).find(b => b.power === action.power && b.suit === action.suit);
    if (action.type !== 'bid' || !bid) return '只能用手里的级牌或一对同色王亮更高的主';
    if (!s.bid && s.number === 1) s.dealer = seat;
    s.bid = { seat, suit: bid.suit, power: bid.power };
    s.trump = bid.suit;
    s.passes = 0;
  }
  if (s.passes < (s.bid ? 3 : 4) && s.bid?.power !== 4) {
    s.turn = (seat + 1) % 4;
  } else {
    if (!s.bid) {
      s.shown = s.bottom.find(id => suit(id) !== 4);
      s.trump = suit(s.shown);
    }
    s.phase = 'bury';
    s.turn = s.dealer;
    s.hands[s.dealer].push(...s.bottom);
    s.bottom = [];
  }
  return '';
}

// Build all consecutive runs, including alternatives for tied off-suit levels.
function runs(s, cards) {
  const seen = new Map(), pairs = [];
  for (const id of cards) {
    const f = face(id);
    if (seen.has(f)) pairs.push({ value: strength(s, id), ids: [seen.get(f), id] });
    else seen.set(f, id);
  }
  pairs.sort((a, b) => a.value - b.value);
  const list = [];
  function extend(from, value, mask, ids) {
    for (let i = from; i < pairs.length; ++i) {
      const pair = pairs[i];
      if (pair.value > value) break;
      if (pair.value < value) continue;
      const run = { mask: mask | (1 << i), ids: ids.concat(pair.ids), high: value,
        n: ids.length / 2 + 1 };
      list.push(run);
      extend(i + 1, value + 1, run.mask, run.ids);
    }
  }
  for (const value of new Set(pairs.map(p => p.value))) extend(0, value, 0, []);
  return list.sort((a, b) => b.n - a.n || a.high - b.high);
}
function split(s, cards) {
  const parts = [], used = new Set();
  let mask = 0;
  for (const run of runs(s, cards)) {
    if (run.mask & mask) continue;
    mask |= run.mask;
    parts.push(run);
    run.ids.forEach(id => used.add(id));
  }
  for (const id of cards) {
    if (!used.has(id)) parts.push({ n: 0, high: strength(s, id), ids: [id] });
  }
  return parts;
}
export function describe(s, cards) {
  if (!cards?.length) return '';
  if (cards.length === 1) return '单张';
  if (cards.some(id => group(s, id) !== group(s, cards[0]))) return '混牌';
  const parts = split(s, cards);
  return parts.length > 1 ? '甩牌' : parts[0].n > 1 ? '拖拉机' : '对子';
}
const shape = parts => parts.filter(p => p.n).map(p => p.n);
const compare = (a, b) => {
  for (let i = 0; i < Math.max(a.length, b.length); ++i) {
    const diff = (a[i] || 0) - (b[i] || 0);
    if (diff) return diff;
  }
  return 0;
};

// Lexicographically satisfy the longest requested tractors first, breaking
// missing runs into shorter runs, then pairs. Explore equal-length choices:
// greedily spending a middle pair can otherwise destroy a mandatory tractor.
function fit(s, cards, slots, high = false) {
  if (!slots.length) return [];
  const choices = runs(s, cards);
  if (high) choices.sort((a, b) => b.n - a.n || b.high - a.high);
  const memo = new Map();
  function solve(want, used) {
    if (!want.length) return [];
    const key = used + ':' + want.join('.');
    if (memo.has(key)) return memo.get(key);
    let best = [];
    for (const r of choices) {
      if (r.n > want[0] || (r.mask & used)) continue;
      if (best.length && r.n < best[0].n) break;
      const rest = want.slice(1);
      if (want[0] > r.n) {
        rest.push(want[0] - r.n);
        rest.sort((a, b) => b - a);
      }
      const pick = [r, ...solve(rest, used | r.mask)];
      if (compare(shape(pick), shape(best)) > 0) best = pick;
      if (want[0] === 1 || compare(shape(best), want) === 0) break;
    }
    memo.set(key, best);
    return best;
  }
  return solve(slots, 0);
}
function checkFollow(s, hand, cards, lead) {
  if (cards.length !== lead.length) return '这墩要跟 ' + lead.length + ' 张牌';
  const col = group(s, lead[0]);
  const same = id => group(s, id) === col;
  const available = hand.filter(same), followed = cards.filter(same);
  if (followed.length < Math.min(available.length, lead.length)) {
    return '先跟足' + ['黑桃', '红桃', '梅花', '方块', '主牌'][col] + '，不够再垫牌';
  }
  if (available.length <= lead.length) return '';
  const slots = shape(split(s, lead));
  const required = shape(fit(s, available, slots));
  const supplied = shape(fit(s, cards, slots));
  if (compare(required, supplied) > 0) {
    return required[0] > 1 ? '先跟同门拖拉机，再尽量跟足对子' : '有同门对子必须跟足对子';
  }
  return '';
}
function failedPart(s, seat, cards) {
  const parts = split(s, cards);
  if (parts.length === 1) return null;
  const col = group(s, cards[0]);
  const others = seats.filter(i => i !== seat).map(i => {
    const ids = s.hands[i].filter(id => group(s, id) === col);
    return { top: Math.max(...ids.map(id => strength(s, id))), runs: runs(s, ids) };
  });
  return parts.sort((a, b) => a.n - b.n || a.high - b.high).find(part =>
    others.some(other => part.n ? other.runs.some(r => r.n === part.n && r.high > part.high)
      : other.top > part.high));
}

// Only a full matching structure of led suit or a pure trump cut can win.
// In a throw compare the strongest component of the longest type first.
function value(s, cards, col, slots) {
  const played = group(s, cards[0]);
  if ((played !== col && played !== 4) || cards.some(id => group(s, id) !== played)) return -1;
  const match = fit(s, cards, slots, true);
  if (compare(shape(match), slots)) return -1;
  const top = match.length ? match[0].high : Math.max(...cards.map(id => strength(s, id)));
  return (played === 4 ? 32 : 0) + top;
}
function current(s) {
  if (!s.trick.length) return { seat: s.turn, value: -1 };
  const lead = s.trick[0].cards, col = group(s, lead[0]), slots = shape(split(s, lead));
  let winner = { seat: s.trick[0].seat, value: -1 };
  for (const play of s.trick) {
    const v = value(s, play.cards, col, slots);
    if (v > winner.value) winner = { seat: play.seat, value: v };
  }
  return winner;
}
export function leading(s) { return current(s).seat; }

function finish(s, win, attack) {
  const longest = split(s, s.last.plays[0].cards)[0].n;
  const multiple = attack ? 2 ** (longest + 1) : 0;
  const bonus = sum(s.bottom) * multiple;
  s.score += bonus;
  const defend = s.score < 80;
  const nextDealer = (s.dealer + (defend ? 2 : 1)) % 4;
  const winner = nextDealer % 2;
  const up = !defend ? Math.floor((s.score - 80) / 40) : s.score === 0 ? 3 : s.score < 40 ? 2 : 1;
  const before = s.levels.slice();
  const champion = defend && s.level === 14;
  s.levels[winner] = Math.min(14, s.levels[winner] + up);
  s.result = { bonus, multiple, up, winner, champion, nextDealer, before };
  s.phase = 'result';
  s.turn = win;
}

export function apply(s, seat, action) {
  if (!seats.includes(seat) || !action || typeof action !== 'object') return '无效操作';
  if (s.phase === 'result') {
    if (action.type !== 'next') return '本局已结束';
    Object.assign(s, s.result.champion ? create() : deal(s.number + 1, s.levels.slice(), s.result.nextDealer));
    return '';
  }
  if (seat !== s.turn) return '还没轮到你';
  if (s.phase === 'bid') return auction(s, seat, action);
  if (action.type !== s.phase) return '当前不能这样操作';
  const hand = s.hands[seat];
  let cards = action.cards;
  if (!Array.isArray(cards) || cards.length < 1 || cards.length > hand.length
      || new Set(cards).size !== cards.length || cards.some(id => !Number.isInteger(id) || !hand.includes(id))) {
    return '请选择自己的手牌，不能重复';
  }
  if (s.phase === 'bury') {
    if (cards.length !== 8) return '庄家要埋下 8 张牌';
    s.bottom = cards.slice();
    s.hands[seat] = hand.filter(id => !cards.includes(id));
    s.phase = 'play';
    return '';
  }
  const play = { seat };
  if (s.trick.length) {
    const error = checkFollow(s, hand, cards, s.trick[0].cards);
    if (error) return error;
  } else {
    if (cards.some(id => group(s, id) !== group(s, cards[0]))) return '首出只能选同一门牌，所有主牌算一门';
    const failed = failedPart(s, seat, cards);
    if (failed) {
      play.failed = cards.length;
      cards = failed.ids;
    }
  }
  play.cards = sortHand(s, cards);
  s.hands[seat] = hand.filter(id => !cards.includes(id));
  s.trick.push(play);
  if (s.trick.length !== 4) {
    s.turn = (seat + 1) % 4;
    return '';
  }
  const winner = leading(s), attack = winner % 2 !== s.dealer % 2;
  const total = sum(s.trick.flatMap(p => p.cards));
  if (attack) s.score += total;
  s.last = { plays: s.trick, winner, points: total };
  s.trick = [];
  s.turn = winner;
  s.count++;
  if (!s.hands[seat].length) finish(s, winner, attack);
  return '';
}

// The same advisor runs on a single player's redacted view and for bots.
function chooseBid(s, seat, cards) {
  if (s.bid && s.bid.seat % 2 === seat % 2) return { type: 'pass' };
  let choice = { type: 'pass' }, best = s.bid ? 5 : 4;
  for (const b of bids(s, seat)) {
    const holding = cards.filter(id => suit(id) === b.suit);
    const score = b.suit === 4
      ? 5 + cards.filter(id => rank(id) === s.level || suit(id) === 4).length / 2 + b.power / 10
      : holding.length + (b.power === 2 ? 2 : 0) + runs(s, holding).filter(r => r.n === 1).length * 0.5;
    if (score > best) {
      best = score;
      choice = b;
    }
  }
  return choice;
}
function chooseLead(s, hand) {
  let best = -Infinity, play;
  for (let col = 0; col <= 4; col++) {
    const same = hand.filter(id => group(s, id) === col);
    for (const part of split(s, same)) {
      const trump = col === 4, top = part.high;
      let score = 0;
      if (part.n >= 2) score = 60 + part.n * 5 + top;
      else if (part.n === 1) score = 24 + top * 2 - (top < 10 ? sum(part.ids) : 0);
      else if (top >= (trump ? 14 : 11)) score = 39 + top / 4;
      else score = 16 - top / 2 - points(part.ids[0]) + (same.length === 1 ? 4 : 0);
      if (trump && hand.length > 6) score -= 17;
      if (score > best) {
        best = score;
        play = part.ids;
      }
    }
  }
  return play;
}
function chooseFollow(s, seat, hand, cost) {
  const lead = s.trick[0].cards, n = lead.length;
  const col = group(s, lead[0]), slots = shape(split(s, lead));
  const same = hand.filter(id => group(s, id) === col);
  const win = current(s), partner = win.seat % 2 === seat % 2;
  const table = sum(s.trick.flatMap(p => p.cards)), last = s.trick.length === 3;
  const discard = id => cost(id) + points(id) * (partner ? -5 : 2);
  const cheap = ids => ids.slice().sort((a, b) => discard(a) - discard(b));
  const fill = (picked, pool) => picked.concat(cheap(pool.filter(id => !picked.includes(id))).slice(0, n - picked.length));
  let low;
  if (same.length <= n) low = fill(same, hand);
  else low = fill(fit(s, same, slots).flatMap(r => r.ids), same);
  if (partner || (same.length && same.length < n)) return low;

  const pool = same.length ? same : hand.filter(id => group(s, id) === 4);
  if (pool.length < n) return low;
  let options;
  if (n === 1) options = pool.map(id => [id]);
  else if (slots.length === 1 && n === slots[0] * 2)
    options = runs(s, pool).filter(r => r.n === slots[0]).map(r => r.ids);
  else {
    const best = fit(s, pool, slots, true).flatMap(r => r.ids);
    const rest = pool.filter(id => !best.includes(id)).sort((a, b) => strength(s, b) - strength(s, a));
    options = [low, best.concat(rest.slice(0, n - best.length))];
  }
  const winning = options.filter(ids => value(s, ids, col, slots) > win.value);
  if (!winning.length) return low;
  const effort = ids => {
    const power = value(s, ids, col, slots);
    return last ? power - sum(ids) * 1.5 : (table >= 5 || same.length ? -power : power);
  };
  winning.sort((a, b) => effort(a) - effort(b));
  const pick = winning[0];
  if (!table && hand.length > 5 && !same.length && !sum(pick) && strength(s, pick[0]) >= 12) return low;
  return pick;
}

export function hint(s, seat) {
  if (s.phase === 'result') return { type: 'next' };
  if (s.turn !== seat) return null;
  const hand = s.hands[seat];
  if (s.phase === 'bid') return chooseBid(s, seat, hand);
  const paired = new Set(hand.filter(id => hand.includes((id + 54) % 108)));
  const cost = id => (group(s, id) === 4 ? 30 : 0) + strength(s, id)
    + (paired.has(id) ? 10 : 0) + (strength(s, id) >= 11 ? 9 : 0);
  if (s.phase === 'bury') {
    const sizes = [0, 0, 0, 0, 0];
    for (const id of hand) sizes[group(s, id)]++;
    const keep = id => cost(id) + points(id) * 1.8 + sizes[group(s, id)] * 1.2;
    return { type: 'bury', cards: hand.slice().sort((a, b) => keep(a) - keep(b)).slice(0, 8) };
  }
  const cards = s.trick.length ? chooseFollow(s, seat, hand, cost) : chooseLead(s, hand);
  return { type: 'play', cards };
}
