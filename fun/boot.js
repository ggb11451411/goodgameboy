'use strict'
const params=new URLSearchParams(location.search)
const startKey=params.get('game')?.replace(/^fun-/,'')
const invite=params.get('join')
const hasGame=startKey&&Object.hasOwn(games,startKey)
if(hasGame){
 variant=clamp(Number.parseInt(params.get('v'),10)||0,0,(games[startKey].options?.length||1)-1)
 setup(startKey,false)
}else lobby()

// A confirmed lobby handoff takes priority. A shared game URL can also contain
// a room invitation; never silently drop it just because a game was selected.
const incoming=hasGame&&window.GGBRoom?.take('fun-'+startKey)
if(incoming)launchRoom(incoming)
else if(invite&&/^\d{5}$/.test(invite)){
 if(params.has('enter')&&here())launchRoom(invite)
 else joinSheet(invite)
}else if(hasGame&&params.has('host')&&here())launchRoom(undefined,params.get('split')==='1')
else if(params.get('panel')==='cup')chooseCup()
else if(params.get('panel')==='join')joinSheet()
