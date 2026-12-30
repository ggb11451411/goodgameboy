'use strict'
const params=new URLSearchParams(location.search)
const startKey=params.get('game'),invite=params.get('join')
if(startKey&&Object.hasOwn(games,startKey)){
 variant=clamp(Number.parseInt(params.get('v'),10)||0,0,(games[startKey].options?.length||1)-1)
 setup(startKey,false)
 const incoming=window.GGBRoom?.take('fun-'+startKey)
 if(incoming)launchRoom(incoming)
 else if(params.has('host')&&here())launchRoom(undefined,params.get('split')==='1')
}else{
 lobby()
 if(invite&&/^\d{5}$/.test(invite)){
  if(params.has('enter')&&here())launchRoom(invite)
  else joinSheet(invite)
 }else if(params.get('panel')==='cup')chooseCup()
 else if(params.get('panel')==='join')joinSheet()
}
