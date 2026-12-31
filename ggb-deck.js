// Shared by local tables and the room workers. Input is table geometry only:
// no player identities, scores, previous hands, or bot flags.
export function dealCards(seats, perSeat, reserve, start) {
  const size = seats * perSeat + reserve
  const deck = Array.from({length:size}, (_, i) => i)
  const words = new Uint32Array(size)
  let index = words.length
  function pick(n) {
    // Only accept complete groups of n possible outcomes.
    const limit = 0x100000000 - (0x100000000 % n)
    let word
    do {
      if (index === words.length) {
        globalThis.crypto.getRandomValues(words)
        index = 0
      }
      word = words[index++]
    } while (word >= limit)
    return word % n
  }
  for (let i = size-1; i > 0; --i) {
    const j = pick(i+1)
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  const first = start ?? pick(seats)
  const hands = Array.from({length:seats}, () => [])
  for (let i = 0; i < size-reserve; i++) hands[(first+i)%seats].push(deck[i])
  return {hands, first, bottom:deck.slice(size-reserve)}
}
