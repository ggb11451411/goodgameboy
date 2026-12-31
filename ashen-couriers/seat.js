// The two editions use different services. Only recover an exact code in
// the requested edition, even if this tab also remembers a different room.
const stores=['sessionStorage','localStorage']
export function readSeat(name,code){
 for(const kind of stores)try{
   const seat=JSON.parse(globalThis[kind].getItem(name))
   if(/^[1-9]\d{4}$/.test(seat?.code)&&/^[a-f0-9]{32}$/.test(seat.key)&&
      (!code||seat.code===code))return seat
 }catch{}
 return null
}
export function storeSeat(name,item){
 for(const kind of stores)try{globalThis[kind].setItem(name,item)}catch{}
}
export function forgetSeat(name,old){
 if(!old?.key)return
 for(const kind of stores)try{
   const storage=globalThis[kind]
   if(JSON.parse(storage.getItem(name))?.key===old.key)storage.removeItem(name)
 }catch{}
}
