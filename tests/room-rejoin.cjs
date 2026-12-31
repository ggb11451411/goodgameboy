// Run with node tests/room-rejoin.cjs. No production rooms or tokens.
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const file=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8')
const app=file('ui/app.js')
const catalog=Function(file('fun/list.js')+'\n'+file('ui/catalog.js')+'\nreturn {games,ONLINE}')()
const online=Object.keys(catalog.games).filter(id=>catalog.games[id].mode&catalog.ONLINE)
const source=app.slice(app.indexOf('function read('),app.indexOf('function write('))+
  app.slice(app.indexOf('const roomRanges='),app.indexOf('function home()'))
const key='a'.repeat(32),token='d'.repeat(48),uuid='ac123456-b345-4ab0-8932-fccaca123456'
const expires=Date.now()+60000,seat=(code,side=0)=>({code,key:uuid,side,time:Date.now()})
function storage(){
 const items=new Map()
 return {getItem:k=>items.get(k)??null,setItem:(k,v)=>items.set(k,v),removeItem:k=>items.delete(k)}
}
function fixture(game,local,side){
 const set=(k,v)=>local.setItem(k,JSON.stringify(v))
 const room=(code,name,props)=>{set(name,{code,...props});return code}
 if(game.startsWith('fun-'))return room('14235','ggb.fun.seat.14235',{key,game:game.slice(4),host:!side,expires})
 switch(game){
  case 'prism':local.setItem('prism.token50505',key);return '50505'
  case 'eighty':set('ggb.80.seat.74001',token);return '74001'
  case 'volt24':set('ggb.volt24.v1.seat',key);return room('41414','ggb.volt24.v1.active',{until:expires})
  case 'mahjong':return room('63001','ggb.mj.seat.1',{token})
  case 'doudizhu':return room('69111','ggb.ddz.online.v1',{token})
  case 'bay-tycoon':return room('57576','ggb.harbor.room.v1',{token})
  case 'canal-guilds':return room('80808','ggb.cg.lastRoom',{transport:'canal-tables-v1',auth:{code:'80808',key},saved:Date.now()})
  case 'bay':return room('94001','bay.us.v1.net',{key,expires})
  case 'eclipsefall2':return room('35678','ggb.eclipsefall2.pair.1',seat('35678',side))
  case 'ravenhold':case 'twin-comets':case 'zero-hour':return room('34123','ggb.duet.'+game+'.seat',seat('34123',side))
  case 'rushline':return room('91234','rush.match',{key:uuid,round:2})
  case 'classic':return room('97401','cc2-flight',{key})
  case 'ashen-couriers':return room('97401','cc3-seat',{key})
  case 'iron-vow':return room('85555','ggb.iron-vow.seat',{key:uuid,expires,side})
  default:throw Error('Missing fixture for '+game)
 }
}
async function lookup(game,code,localStorage,closed=true,sessionStorage=storage(),status=200){
 const events={},title={},go={},result={dataset:{},append(){}}
 const field={value:code,isConnected:true,blur(){},addEventListener(k,f){events[k]=f}}
 const $=id=>id==='room-input'?field:id==='match-room'?result:id==='room-go'?
   (result.innerHTML.includes('id="room-go"')?go:null):{}
 let lookupBody,invite
 const ctx={...catalog,$,localStorage,sessionStorage,innerHeight:600,code:'zh',dialog:'room',
  tr:s=>s,modal(){},dialogHeading(){},image:()=>'',icon:()=>'',fullName:g=>g.id,esc:s=>s,
  locale:{gameQuery:()=> 'ggbLang=zh'},valid:g=>Object.hasOwn(catalog.games,g),
  window:{addEventListener(){}},sheet:{querySelector:()=>title,style:{setProperty(){}},toggleAttribute(){},addEventListener(){}},
  document:{createElement:()=>({})},GGBRoom:{enter(...args){invite=args;return true}},
  AbortController:class {abort(){}},setTimeout(){},clearTimeout(){},
  fetch:async(url,init)=>{
   lookupBody=init.body
   return {ok:status===200,status,json:async()=>({game:game.replace(/^fun-/,''),closed,path:'/harbor-example/'})}
  }}
 Function(...Object.keys(ctx),source+'\nroomDialog()')(...Object.values(ctx))
 await events.input()
 assert.equal(lookupBody,code)
 if(go.onclick)go.onclick()
 return {invite,html:result.innerHTML,title:title.textContent}
}
async function lobby(){
 for(const game of [...online,'classic','bay']){
  for(const side of [0,1]){
   const local=storage(),code=fixture(game,local,side)
   const {html,invite}=await lookup(game,code,local)
   assert(html.includes('返回房间'),game)
   assert.equal(invite[0],game)
   assert.equal(invite[1],code)
   assert(!invite[2].includes(code)&&!invite[2].includes(key)&&!invite[2].includes(token))
   assert.equal((await lookup(game,String(+code+1),local)).invite,undefined)
   assert.equal((await lookup(game,code,storage())).invite,undefined)
   assert.equal((await lookup(game,code,storage(),false)).invite[0],game)
  }
 }
 const local=storage(),tab=storage()
 const code=fixture('fun-chess',local,0)
 assert.equal((await lookup('fun-tug',code,local)).invite,undefined)
 assert.equal((await lookup('fun-chess',code,local,true,tab,404)).invite,undefined)
 local.setItem('ggb.fun.seat.'+code,JSON.stringify({game:'chess',code,host:true,key,expires:0}))
 assert.equal((await lookup('fun-chess',code,local)).invite,undefined)
 local.setItem('ggb.fun.seat.'+code,'broken')
 assert.equal((await lookup('fun-chess',code,local)).invite,undefined)
 fixture('doudizhu',local,0)
 tab.setItem('ggb.ddz.online.v1',JSON.stringify({token:'b'.repeat(48),code:'69112'}))
 assert.equal((await lookup('doudizhu','69111',local,true,tab)).invite,undefined)
 assert((await lookup('doudizhu','69112',local,true,tab)).invite)
 const noStorage={getItem(){throw Error('blocked')}}
 assert.equal((await lookup('prism','50505',noStorage)).invite,undefined)
 assert((await lookup('prism','50505',noStorage,false)).invite)
}
async function duel(){
 const code='85555',calls=[],tag='ggb.iron-vow.seat'
 let count=0,expired=false
 const crypto={randomUUID:()=>uuid.slice(0,-4)+String(++count).padStart(4,'0')}
 const tab=localStorage=>{
  const ctx={globalThis:{sessionStorage:storage(),localStorage},document:{hidden:false},crypto,
   window:{},location:{hostname:'goodgameboy.com'},performance:{now:()=>1000},
   Date:{now:()=>Date.now()+count*100},AbortController:class{},setTimeout(){},clearTimeout(){},clearInterval(){},
   fetch:async(url,init)=>{
    const data=JSON.parse(init.body)
    calls.push(data)
    const ok=!expired
    return {ok,json:async()=>ok?{code,key:data.op==='create'?uuid:key,paired:true}:{error:'gone'}}
   }}
  return Function(...Object.keys(ctx),file('iron-vow/link.js').replace(/^export /gm,'')+'\nreturn enter')(...Object.values(ctx))
 }
 const left=storage(),right=storage(),host=await tab(left)(),guest=await tab(right)(code)
 assert(host.host&&!guest.host)
 const seen=[]
 host.read=(p,reset)=>seen.push(reset?'reset':p.h)
 guest.read=()=>{}
 guest.send=()=>({h:1})
 host.readPacket(guest.packet());guest.readPacket(host.packet());host.readPacket(guest.packet())
 assert.equal(seen.join(','),'1')
 const stale=guest.packet()
 guest.close(false)
 const back=await tab(right)(code)
 assert.equal(calls.at(-1).op,'sync')
 assert.equal(calls.at(-1).key,guest.auth.key)
 assert.equal(back.host,false)
 back.read=()=>{}
 back.send=()=>({h:2})
 host.readPacket(back.packet());back.readPacket(host.packet());host.readPacket(back.packet())
 host.readPacket(stale)
 assert.equal(seen.join(','),'1,reset,2')
 host.drop=()=>{}
 host.fail('timeout')
 assert(!calls.some(x=>x.op==='leave'))
 const original=await tab(left)(code)
 assert(original.host)
 assert.equal(calls.at(-1).key,host.auth.key)
 original.close()
 assert.equal(calls.at(-1).op,'leave')
 assert.equal(left.getItem(tag),null)
 back.close(false)
 expired=true
 let reason=''
 try{await tab(right)(code)}catch(e){reason=e.reason}
 assert.equal(reason,'gone')
 assert.equal(right.getItem(tag),null)
}
async function tables(){
 for(const game of ['bay-tycoon','mahjong','doudizhu']){
  const sessionStorage=storage(),localStorage=storage(),code=fixture(game,localStorage,0),wire=[]
  if(game!=='doudizhu'){
   const name=game==='mahjong'?'ggb.mj.seat.1':'ggb.harbor.room.v1'
   sessionStorage.setItem(name,JSON.stringify({code:String(+code+1),token:'a'.repeat(48)}))
  }
  const root={sessionStorage,localStorage,fetch:async(url,init)=>{
   wire.push(JSON.parse(init.body))
   return {status:200,json:async()=>({code,me:0,rev:10,seats:[{chips:300}],game:{turn:0}})}
  }}
  const env={globalThis:root,fetch:root.fetch,setTimeout(){},clearTimeout(){},AbortController:class{}}
  const harbor=file('bay-tycoon/harbor.js')
  const src=game==='bay-tycoon'
   ?harbor.slice(harbor.indexOf(';(function (root)',harbor.indexOf('// The server owns online dice')),harbor.indexOf('const paths=',harbor.indexOf('// The server owns online dice')))+'\nreturn globalThis.HarborNet'
   :file(game==='mahjong'?'mahjong/net.js':'doudizhu/network.js').replace(/^export /gm,'')+'\nreturn createNet'
  const create=Function(...Object.keys(env),src)(...Object.values(env))
  const net=create(()=>{})
  assert.equal(net.saved(code),code)
  assert(await net.resume(code))
  assert.equal(wire[0].op,'sync')
  assert.equal(wire[0].code,code)
  assert.equal(wire[0].token,token)
  net.disconnect()
 }
 const arena=file('volt24/arena.js')
 const actions=[],inputs={'#code':{value:'41234'},'#alias':{value:'Guest'}}
 const env={t:s=>s,find:k=>inputs[k],read:()=>({code:'41234',until:expires}),write(){},initMatch(){},
  status(){},receive(){},request:async action=>{actions.push(action);return {code:'41234'}}}
 const enter=Function(...Object.keys(env),'let pending=false,epoch=0;'+arena.slice(arena.indexOf('async function enter(action)'),arena.indexOf('function schedule(delay)'))+';return enter')(...Object.values(env))
 await enter('join')
 inputs['#code'].value='41235'
 await enter('join')
 assert.equal(actions.join(','),'sync,join')
}
Promise.all([lobby(),duel(),tables()]).then(()=>{
 console.log('Rejoin checks passed for',online.length,'online games plus the classic and private rooms')
}).catch(e=>{console.error(e);process.exitCode=1})
