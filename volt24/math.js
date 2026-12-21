// Four-card arithmetic. Values stay reduced and denominators stay positive.
(() => {
  'use strict';
  const num = n => ({n, d: 1});
  const fmt = x => x.d === 1 ? String(x.n) : x.n + '/' + x.d;
  const valid = x => x && Number.isSafeInteger(x.n) && Number.isSafeInteger(x.d) && x.d > 0;

  function op(a, sign, b) {
    if (!valid(a) || !valid(b)) return null;
    let n, d;
    switch (sign) {
      case '+': n = a.n * b.d + b.n * a.d; d = a.d * b.d; break;
      case '−': n = a.n * b.d - b.n * a.d; d = a.d * b.d; break;
      case '×': n = a.n * b.n; d = a.d * b.d; break;
      case '÷': n = a.n * b.d; d = a.d * b.n; break;
      default: return null;
    }
    if (!d || !Number.isSafeInteger(n) || !Number.isSafeInteger(d)) return null;
    if (!n) return num(0);
    if (d < 0) { n = -n; d = -d; }
    let g = Math.abs(n), r = d;
    while (r) { const t = g % r; g = r; r = t; }
    return {n: n / g, d: d / g};
  }

  // Enumerate both orders for subtraction and division. Each move puts
  // the new card in the lower slot regardless of the operand order.
  function solve(xs) {
    if (!Array.isArray(xs) || !xs.length || xs.length > 4 || !xs.every(valid)) return null;
    let best = null, minCost = Infinity;
    const path = [];
    function visit(cards, cost) {
      if (cards.length === 1) {
        if (cards[0].n === 24 * cards[0].d && cost < minCost) {
          best = path.slice();
          minCost = cost;
        }
        return;
      }
      for (let i = 0; i < cards.length; i++) {
        for (let j = 0; j < cards.length; j++) {
          if (i === j) continue;
          for (const sign of ['+', '×', '−', '÷']) {
            if (i > j && (sign === '+' || sign === '×')) continue;
            const value = op(cards[i], sign, cards[j]);
            if (!value) continue;
            // Show the most approachable continuation, including when
            // the player has chosen a more adventurous first step.
            let next = cost + (sign === '+' ? 1 : sign === '÷' ? 4 : 2);
            if (value.d !== 1) next += 100;
            if (value.n < 0) next += 50;
            if (!value.n) next += 8;
            if (Math.abs(value.n) > 48 * value.d) next += 3;
            if (next >= minCost) continue;
            const rest = cards.slice();
            rest.splice(Math.max(i, j), 1);
            rest[Math.min(i, j)] = value;
            path.push({i, j, op: sign});
            visit(rest, next);
            path.pop();
          }
        }
      }
    }
    visit(xs, 0);
    return best;
  }

  // One digit per sorted rank tuple, in the loop order below. Zero
  // excludes hands with no all-positive-integer solution. The other
  // digits group the 1,346 eligible hands into difficulty sextiles by
  // cost of the easiest route, discounted for distinct opening moves
  // and alternative routes. No search on deal, even on slow devices.
  const levels =
    '0000000500425000034153112054111155254112155040223500000305500500005000500000000010011211113005314431' +
    '1325121221133513321213145211230231211341562325602360010061101121233213123252433022032132130442134121' +
    '2133513546406143651166112212025035232522334405054532355424631152506112401110111512500006000500565623' +
    '5423511035511123111621265263666060060043112005111041112312032006405636000212602113402552500450006662' +
    '2434000424052204400000040004552540000600403400654256460032506253515336331364145112132334335643430441' +
    '5262652060513530100614026040411503052322551222123223223224441031541351143442133531362106460315231252' +
    '4241625155242343312212141465321602414262304104152605020046305155226312346514046145510531051560605503' +
    '5341616041444114231455120252305336001005163601330150353400305604426132433432356402460062654335050360' +
    '6255340506234432326645242646205313220326616032041645132140430136031034156450004021130622414655134124' +
    '3514203421263641350012326305245041011320054260260433214350313556250355540316513260652331166244136045' +
    '4240424231461204343442265062340413431362403630336236250215442460240222354356345635346003004400006040' +
    '0646036244556103342051550033162605150461524350044060330411404266520004441366441365355455256405543525' +
    '1331623146040136305013502423042241014014164005003366516361561406455365436266414424205345350205006645' +
    '3030005600563500000305000650020060441005001305000646554655006504621136616650406360043443056536455462' +
    '6133160056000535000065616615205602553002003150240034600002302504005450064650004400060000003044665000' +
    '3665064362606336003304115000055000634604004060516134206654405664106142652020652001400665304006060460' +
    '0506606660000006000050006000000403114006664606054660201341000002052026060202600065600000000500005655' +
    '0046600630411500006000616233100020200562000600000000060000403124000020134204006626000006304125002232' +
    '06324031220212222240';
  const pools = [[], [], [], [], [], [], []];
  let k = 0;
  for (let a = 1; a <= 13; a++)
    for (let b = a; b <= 13; b++)
      for (let c = b; c <= 13; c++)
        for (let d = c; d <= 13; d++) {
          const level = Number(levels[k++]);
          if (level) pools[level].push([a,b,c,d].join(','));
        }

  function deal(level = 1, rng = Math.random, seen = []) {
    level = Math.max(1, Math.min(6, Math.floor(level) || 1));
    const used = new Set(seen);
    let choices = pools[level].filter(key => !used.has(key));
    // Exhausted the current difficulty? Try the closest fresh pool.
    for (let gap = 1; !choices.length && gap < 6; gap++) {
      const near = [...(pools[level - gap] || []), ...(pools[level + gap] || [])];
      choices = near.filter(key => !used.has(key));
    }
    if (!choices.length) choices = pools[level];
    const key = choices[Math.floor(rng() * choices.length)];
    const hand = key.split(',').map(Number);
    for (let i = hand.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [hand[i], hand[j]] = [hand[j], hand[i]];
    }
    return hand;
  }

  globalThis.Point24 = {num, fmt, op, solve, deal};
})();
