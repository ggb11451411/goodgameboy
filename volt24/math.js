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

  // Campaign only. Weight rank tuples by their number of physical four-card
  // combinations. A hand with four distinct ranks has weight 256, quads 1.
  // Discard only impossible positive-integer hands and previously seen tuples.
  let poolIndex=0;
  const eligible =
    '0000000100111000011111111011111111111111111010111100000101100100001000100000000010011111111001111111' +
    '1111111111111111111111111111110111111111111111101110010011101111111111111111111011011111110111111111' +
    '1111111111101111111111111111011011111111111101011111111111111111101111101110111111100001000100111111' +
    '1111111011111111111111111111111010010011111001111011111111011001101111000111101111101111100110001111' +
    '1111000111011101100000010001111110000100101100111111110011101111111111111111111111111111111111110111' +
    '1111111010111110100111011010111101011111111111111111111111111011111111111111111111111101110111111111' +
    '1111111111111111111111111111111101111111101101111101010011101111111111111111011111110111011110101101' +
    '1111111011111111111111110111101111001001111101110110111100101101111111111111111101110011111111010110' +
    '1111110101111111111111111111101111110111111011011111111110110111011011111110001011110111111111111111' +
    '1111101111111111110011111101111011011110011110110111111110111111110111110111111110111111111111111011' +
    '1110111111111101111111111011110111111111101110111111110111111110110111111111111111111001001100001010' +
    '0111011111111101111011110011111101110111111110011010110111101111110001111111111111111111111101111111' +
    '1111111111010111101011101111011111011011111001001111111111111101111111111111111111101111110101001111' +
    '1010001100111100000101000110010010111001001101000111111111001101111111111110101110011111011111111111' +
    '1111110011000111000011111111101101111001001110110011100001101101001110011110001100010000001011111000' +
    '1111011111101111001101111000011000111101001010111111101111101111101111111010111001100111101001010110' +
    '0101101110000001000010001000000101111001111101011110101111000001011011010101100011100000000100001111' +
    '0011100110111100001000111111100010100111000100000000010000101111000010111101001111000001101111001111' +
    '01111011110111111110';
  const pool = [];
  const choose = [1,4,6,4,1];
  for (let a = 1; a <= 13; a++)
    for (let b = a; b <= 13; b++)
      for (let c = b; c <= 13; c++)
        for (let d = c; d <= 13; d++) {
          const ranks=[a,b,c,d];
          if (eligible[poolIndex++] !== '1') continue;
          const counts = new Map();
          for (const rank of ranks) counts.set(rank,(counts.get(rank)||0)+1);
          const weight = [...counts.values()].reduce((w,n)=>w*choose[n],1);
          pool.push({ranks,weight,key:ranks.join(',')});
        }
  function shuffle(a,rng) {
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(rng()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  function deal(rng = Math.random, seen = []) {
    const used=new Set(seen);
    let available=pool.filter(x=>!used.has(x.key));
    if(!available.length) available=pool;
    let ticket=rng()*available.reduce((sum,x)=>sum+x.weight,0);
    const hand=available.find(x=>(ticket-=x.weight)<0);
    const ranks=shuffle(hand.ranks.slice(),rng), left=new Map();
    const suits=ranks.map(n=>{
      if(!left.has(n))left.set(n,shuffle([0,1,2,3],rng));
      return left.get(n).pop();
    });
    return {ranks,suits};
  }
  globalThis.Point24 = {num, fmt, op, solve, deal, poolSize:pool.length};
})();
