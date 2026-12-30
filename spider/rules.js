// IDs are unique even when cards have identical faces. All actions are replayable.
const Spider = (() => {
  'use strict'
  const rank = id => id % 13 + 1
  const suit = (id, suits) => Math.floor(id / 13) % suits
  const fits = (high, low) => rank(high) === rank(low) + 1
  const joins = (a, b, n) => fits(a, b) && suit(a, n) === suit(b, n)
  const won = s => s.done.length === 8
  const canDeal = s => s.stock.length > 0 && s.cols.every(c => c.length)
  const score = s => 500 + 100 * s.done.length - s.moves

  function shuffle(random = Math.random) {
    const deck = Array.from({length:104}, (_, i) => i)
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1))
      ;[deck[j], deck[i]] = [deck[i], deck[j]]
    }
    return deck
  }
  function start(suits = 1, deck = shuffle()) {
    if (![1,2,4].includes(suits) || !Array.isArray(deck) || deck.length !== 104 ||
        new Set(deck).size !== 104 || !deck.every(n => Number.isInteger(n) && n >= 0 && n < 104)) {
      throw Error('Invalid Spider deck')
    }
    const cols = Array.from({length:10}, () => [])
    for (let i = 0; i < 54; i++) cols[i%10].push(deck[i])
    return {suits, cols, hidden:cols.map(c => c.length - 1), stock:deck.slice(54), done:[], moves:0}
  }

  // Every suffix starting at or below this index can move as a unit.
  function first(s, col) {
    const pile = s.cols[col]
    let k = pile.length - 1
    while (k > s.hidden[col] && joins(pile[k-1], pile[k], s.suits)) k--
    return k
  }
  function movable(s, col, index) {
    return Number.isInteger(col) && col >= 0 && col < 10 && Number.isInteger(index) &&
      index >= 0 && index < s.cols[col].length && index >= first(s, col)
  }
  function accepts(s, col, index, to) {
    return col !== to && Number.isInteger(to) && to >= 0 && to < 10 &&
      (!s.cols[to].length || fits(s.cols[to].at(-1), s.cols[col][index]))
  }
  function legal(s, action) {
    if (action === 'deal') return canDeal(s)
    return Array.isArray(action) && action.length === 3 &&
      movable(s, action[0], action[1]) && accepts(s, ...action)
  }

  function settle(s, i) {
    const pile = s.cols[i]
    while (true) {
      s.hidden[i] = Math.max(0, Math.min(s.hidden[i], pile.length - 1))
      if (pile.length < 13 || first(s, i) !== pile.length - 13) return
      s.done.push(pile.splice(-13))
    }
  }
  // Copy on write. Undo includes all reveals, completed sequences and dealt cards.
  function play(s, action) {
    if (!legal(s, action)) return null
    const next = {...s, moves:s.moves+1, cols:s.cols.slice(), hidden:s.hidden.slice(), done:s.done.slice()}
    if (action === 'deal') {
      next.stock = s.stock.slice(10)
      for (let i = 0; i < 10; i++) {
        next.cols[i] = s.cols[i].concat(s.stock[i])
        settle(next, i)
      }
    } else {
      const [i, k, j] = action
      next.cols[i] = s.cols[i].slice(0, k)
      next.cols[j] = s.cols[j].concat(s.cols[i].slice(k))
      settle(next, j)
      settle(next, i)
    }
    return next
  }

  // Use only face-up information. Avoid recommending swaps of whole columns
  // with empty ones or merely breaking a run when a fresh row is available.
  function hints(s) {
    const moves = []
    for (const [i, pile] of s.cols.entries()) {
      if (!pile.length) continue
      const firstIndex = first(s, i)
      for (let k = firstIndex; k < pile.length; k++) {
        let usedEmpty = false
        for (const [j, dest] of s.cols.entries()) {
          if (!accepts(s, i, k, j) || (!dest.length && (!k || usedEmpty))) continue
          const matching = dest.length && joins(dest.at(-1), pile[k], s.suits)
          const complete = matching && dest.length - first(s, j) + pile.length - k === 13
          const reveal = k > 0 && k === s.hidden[i]
          const weight = (complete ? 200 : 0) + (reveal ? 60 : 0) + (matching ? 35 : 0) +
            (k === 0 ? 26 : 0) + (dest.length ? 4 : 0) - (k > firstIndex ? 45 : 0) + (pile.length - k)
          if (!dest.length) usedEmpty = true
          moves.push({action:[i,k,j], weight})
        }
      }
    }
    if (canDeal(s)) moves.push({action:'deal', weight:0})
    return moves.sort((a,b) => b.weight-a.weight).map(m => m.action)
  }

  class Game {
    constructor(suits = 1, deck = shuffle()) {
      this.states = [start(suits, deck)]
      this.deck = deck.slice()
      this.actions = []
      this.cursor = 0
    }
    get state() { return this.states[this.cursor] }
    get canUndo() { return this.cursor > 0 }
    get canRedo() { return this.cursor < this.actions.length }
    move(action) {
      const next = play(this.state, action)
      if (!next) return false
      this.actions.splice(this.cursor, Infinity, action)
      this.states.splice(++this.cursor, Infinity, next)
      return true
    }
    undo() { if (this.canUndo) { this.cursor--; return true } return false }
    redo() { if (this.canRedo) { this.cursor++; return true } return false }
    save(elapsed) {
      return JSON.stringify({suits:this.state.suits, deck:this.deck, actions:this.actions, cursor:this.cursor, elapsed})
    }
    static load(raw) {
      const {suits,deck,actions,cursor,elapsed} = JSON.parse(raw)
      if (!Array.isArray(deck) || ![1,2,4].includes(suits) || !Array.isArray(actions) ||
          !Number.isInteger(cursor) || cursor < 0 || cursor > actions.length ||
          !Number.isFinite(elapsed) || elapsed < 0) throw Error('Invalid Spider save')
      const game = new Game(suits, deck)
      for (const a of actions) if (!game.move(a)) throw Error('Invalid Spider move')
      game.cursor = cursor
      return {game,elapsed}
    }
  }
  return {rank, suit, won, score, canDeal, first, movable, accepts, legal, shuffle, start, play, hints, Game}
})()
if (typeof module !== 'undefined') module.exports = Spider
