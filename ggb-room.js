// A confirmation belongs to one tab and one destination. The room code is never
// put into navigation history or analytics. The game still obtains a private seat.
window.GGBRoom = (() => {
  const key = 'ggb.room.pending.v1'
  const valid = code => typeof code === 'string' && /^[1-9]\d{4}$/.test(code)
  function enter(game, code, path) {
    if (!valid(code)) return false
    const url = new URL(path,location.origin)
    if(url.origin!==location.origin)return false
    try {
      const nonce = crypto.randomUUID()
      sessionStorage.setItem(key,JSON.stringify({game,code,nonce,time:Date.now()}))
      url.hash = 'ggb-invite=' + nonce
      location.assign(url)
      return true
    } catch { return false }
  }
  function readInvite() {
    if (!location.hash.startsWith('#ggb-invite=')) return ''
    const nonce=location.hash.slice(12)
    history.replaceState(history.state,'',location.pathname+location.search)
    try {
      const data = JSON.parse(sessionStorage.getItem(key))
      if (!data || data.nonce!==nonce) return ''
      sessionStorage.removeItem(key)
      return valid(data.code) && Math.abs(Date.now()-data.time)<120000 ? data : null
    } catch {return ''}
  }
  const invite=readInvite()
  let consumed=false
  function take(game) {
    if (consumed || !invite || invite.game!==game) return ''
    consumed=true
    return invite.code
  }
  return {enter,take}
})()
