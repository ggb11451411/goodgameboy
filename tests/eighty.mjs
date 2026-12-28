// node --test tests/eighty.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { create, apply, hint, bids, rank, suit, group, leading, points, describe, sortHand } from '../eighty/engine.js';

const card = (r, col = 1) => r > 14 ? r + 37 : col * 13 + r - 2;
const pair = (r, col) => [card(r, col), card(r, col) + 54];
const heart = (...ranks) => ranks.map(r => card(r));
const redPairs = (...ranks) => ranks.flatMap(r => pair(r));
const sum = ids => ids.reduce((n, id) => n + points(id), 0);
const play = (s, cards) => apply(s, s.turn, { type: 'play', cards });
function ok(s, cards) { assert.equal(play(s, cards), ''); }
const table = (...hands) => ({ ...create(), hands, trump: 0, phase: 'play', bottom: [] });
function reject(s, action, seat = s.turn) {
  const before = structuredClone(s);
  assert.ok(apply(s, seat, action));
  assert.deepEqual(s, before, 'a rejected action must leave the table intact');
}

test('deal, two unique copies of every face, 200 points and safe hand sorting', () => {
  const s = create(), ids = s.hands.flat().concat(s.bottom);
  assert.deepEqual(s.hands.map(h => h.length), [25,25,25,25]);
  assert.equal(s.bottom.length, 8);
  assert.equal(new Set(ids).size, 108);
  assert.equal(sum(ids), 200);
  for (let col = 0; col < 4; ++col) for (let r = 2; r <= 14; ++r) {
    for (const id of pair(r, col)) {
      assert.equal(rank(id), r);
      assert.equal(suit(id), col);
    }
  }
  s.trump = 1;
  const order = [card(16), card(15), card(2), card(2, 3), card(14), card(3), card(14, 0)];
  const a = order.slice().reverse();
  assert.deepEqual(sortHand(s, a), order);
  assert.equal(group(s, card(2, 3)), 4);
  assert.deepEqual(a, order.slice().reverse());
});

test('first caller stays dealer through overcalls including both joker pairs', () => {
  const s = create();
  s.hands = [pair(16), heart(2), pair(2, 3), pair(15)];
  reject(s, {type:'pass'}, 2);
  reject(s, {type:'bid', suit:0, power:2});
  assert.equal(apply(s, 0, {type:'pass'}), '');
  for (const [seat, power] of [[1,1], [2,2], [3,3], [0,4]]) {
    const options = bids(s, seat);
    assert.equal(options.length, 1);
    assert.equal(options[0].power, power);
    assert.equal(apply(s, seat, options[0]), '');
  }
  assert.equal(s.dealer, 1);
  assert.equal(s.turn, 1);
  assert.equal(s.trump, 4);
  assert.equal(s.phase, 'bury');
  assert.equal(group(s, card(14)), 1);
  assert.equal(group(s, card(2)), 4);
});

test('all pass flips non-joker, only dealer can bury eight distinct held cards', () => {
  const s = create();
  for (let i = 0; i < 4; i++) assert.equal(apply(s, i, {type:'pass'}), '');
  assert.ok(s.trump < 4 && s.hands[0].includes(s.shown));
  assert.equal(s.hands[0].length, 33);
  reject(s, {type:'bury', cards:s.hands[0].slice(0, 7)});
  reject(s, {type:'bury', cards:Array(8).fill(s.hands[0][0])});
  reject(s, {type:'bury', cards:s.hands[1].slice(0, 8)});
  assert.equal(apply(s, 0, hint(s, 0)), '');
  assert.equal(s.hands[0].length, 25);
  assert.equal(s.bottom.length, 8);
  assert.equal(s.phase, 'play');
});

test('tractors skip level, include adjacent trump tiers and respect tied levels', () => {
  const s = {...create(), level:5, trump:0};
  assert.equal(describe(s, redPairs(4,6)), '拖拉机');
  assert.equal(describe(s, redPairs(4,7)), '甩牌');
  assert.equal(describe(s, [...pair(14, 0), ...pair(5), ...pair(5, 0), ...redPairs(15,16)]), '拖拉机');
  assert.equal(describe(s, [...pair(5), ...pair(5, 3)]), '甩牌');
  const tied = table([card(2)], [card(2, 3)], [card(2, 2)], [card(2, 0)]);
  for (let i=0; i<3; i++) ok(tied, tied.hands[i]);
  assert.equal(leading(tied), 0);
  ok(tied, tied.hands[3]);
  assert.equal(tied.last.winner, 3);
});

test('follow suit and longest possible runs, then pairs', () => {
  const s = table(redPairs(3,4,5), [...redPairs(6,7,9,11),...heart(12,13)], [], []);
  ok(s, s.hands[0]);
  for (const cards of [redPairs(6,9,11), [...redPairs(6,7),...heart(12,13)], redPairs(6,7)]) {
    reject(s, {type:'play',cards});
  }
  ok(s, redPairs(6,7,9));
  assert.equal(leading(s), 0);
  const t = table(redPairs(3,4), redPairs(6,7,10), [...heart(11), ...pair(16)], [...pair(13, 0), ...pair(14, 0)]);
  ok(t, t.hands[0]);
  reject(t, {type:'play',cards:redPairs(6,10)});
  ok(t, redPairs(6,7));
  assert.equal(leading(t), 1);
});

test('short suits cannot withhold cards, mixed discards and unmatched trumps cannot win', () => {
  const s = table(pair(8), [...heart(9), ...pair(16)], [card(8,0), card(15)], pair(3,0));
  ok(s, pair(8));
  reject(s, {type:'play', cards:pair(16)});
  ok(s, [card(9),card(16)]);
  ok(s, s.hands[2]);
  assert.equal(leading(s), 0);
  ok(s, s.hands[3]);
  assert.equal(s.last.winner, 3);
  assert.equal(s.result.multiple, 4);
});

test('a failed throw forces the weakest beaten group, returns others, reveals no rival hand', () => {
  const s = table([...heart(14,5), ...pair(8), card(6,3)], heart(6), pair(9), heart(12));
  reject(s, {type:'play',cards:s.hands[0]});
  ok(s, s.hands[0].slice(0,4));
  assert.deepEqual(s.trick, [{seat:0, cards:heart(5), failed:4}]);
  assert.equal(s.hands[0].length, 4);
});

test('a successful throw can only be cut with matching groups', () => {
  const s = table([...heart(14), ...pair(12)], [...pair(9), ...heart(3,4,7)],
    [card(10,0), card(15), card(16)], [...pair(4,0), card(5,0)]);
  ok(s, s.hands[0]);
  reject(s, {type:'play',cards:heart(3,4,7)});
  ok(s, [...pair(9),card(7)]);
  ok(s, s.hands[2]);
  assert.equal(leading(s), 0);
  ok(s, s.hands[3]);
  assert.equal(s.last.winner, 3);
  assert.equal(s.result.multiple, 4);
});

test('tractor capture adds trick points plus eight times buried points', () => {
  const s = table(redPairs(4,5), redPairs(6,7), redPairs(8,9), redPairs(10,11));
  s.bottom = [card(13, 0)];
  for (const h of s.hands.slice()) ok(s, h);
  assert.equal(s.last.points, 30);
  assert.equal(s.result.bonus, 80);
  assert.equal(s.score, 110);
  assert.equal(s.result.up, 0);
  assert.equal(s.result.nextDealer, 1);
});

test('thresholds, dealer transfer, next deal and defending ace', () => {
  for (const [score,up] of [[0,3],[5,2],[35,2],[40,1],[75,1],[80,0],[115,0],[120,1],[160,2],[200,3],[240,4]]) {
    const s = table(heart(9), heart(3), heart(4), heart(6));
    s.score = score;
    for (const h of s.hands.slice()) ok(s, h);
    assert.equal(s.result.up, up);
    assert.equal(s.result.winner, +(score >= 80));
    assert.equal(s.result.multiple, 0);
    assert.equal(apply(s, 0, {type:'next'}), '');
    assert.equal(s.number, 2);
    assert.equal(s.dealer, score < 80 ? 2 : 1);
    assert.equal(s.level, 2 + up);
  }
  const s = table(heart(9), heart(3), heart(4), heart(6));
  s.level = s.levels[0] = 14;
  for (const h of s.hands.slice()) ok(s, h);
  assert.ok(s.result.champion);
  assert.equal(apply(s, 3, {type:'next'}), '');
  assert.deepEqual(s.levels, [2,2]);
  assert.equal(s.number, 1);
});

test('bots use only a redacted view and complete 250 hands with exact accounting', () => {
  const s = create();
  for (let game=0; game<250; game++) {
    const played = new Set();
    let attack = 0, turns = 0;
    while (s.phase !== 'result') {
      assert.ok(++turns < 125);
      const view = {...s, hands:s.hands.map((h,i) => s.turn === i ? h : []), bottom:[]};
      const a = hint(view, s.turn);
      assert.deepEqual(a, hint(s, s.turn));
      assert.equal(apply(s, s.turn, a), '');
      if (a.type === 'play' && !s.trick.length) {
        const ids = s.last.plays.flatMap(p => p.cards);
        assert.equal(s.last.points, sum(ids));
        if (s.last.winner % 2 !== s.dealer % 2) attack += sum(ids);
        for (const id of ids) {
          assert.ok(!played.has(id));
          played.add(id);
        }
        assert.ok(s.hands.every(h => h.length === s.hands[0].length));
      }
    }
    assert.equal(played.size, 100);
    assert.equal(new Set([...played, ...s.bottom]).size, 108);
    assert.equal(s.score, attack + sum(s.bottom) * s.result.multiple);
    assert.equal(apply(s, s.turn, {type:'next'}), '');
  }
});
