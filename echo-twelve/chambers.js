// S spawn, E extraction, 12 switches, AB doors, ab inverted doors,
// + dispenser, O receiver, F powered door, T paired transit, ~ shutter.
const rooms = []
function room(zh,en,par,hint,english,map){
  rooms.push({name:[zh,en],par,hint:[hint,english],map:map.trim().replace(/\n/g,'/')})
}
room('第一次回声','First echo',2,'踩住 1 号开关，点「留影」。下一轮直接点绿色出口。','Stand on 1 and seal an echo. Tap the green exit on the next loop.',`
###...###
###.E.###
###...###
####A####
#.......#
#.1...#.#
###...###
###.S.###
#########
`)
room('回形走廊','Switchback',2,'先去外圈踩住开关。回放路线会以虚线标出。','Send your echo around the outside to the switch. The dotted line traces its route.',`
........1
.########
.#.....E#
.#.######
.#.A....#
.#####..#
.....#..#
####.#..#
...S....#
`)
room('分流','Split signal',3,'两条岔路各留一个分身。第三轮从中间穿过两道门。','Leave one echo on each side. On your third loop cross both doors.',`
#..#E#..#
#1.#.#.2#
##.#B#.##
...#.#...
.###A###.
...#.#...
##.....##
#...S...#
#########
`)
room('接力室','Relay',3,'先开 1 号门，第二个分身需要穿门才能摸到 2。','Open door 1 first. Your second echo must cross it to reach 2.',`
...#..#..
.2.#E.#1.
##.##.##.
...##B##.
A####.##.
...#...#.
##.#.#.#.
...S.#...
..#######
`)
room('双重授权','Two keys',3,'1 号开关控制两道门。留在第一道门后的分身要负责 2。','Switch 1 drives two doors. Send your second echo through the side door to 2.',`
#1....#E#
####.##.#
#....##A#
#.#####.#
#...S..B#
###A#####
#...#...#
#.###.#2#
#.....#.#
`)
room('蓄电池','Charge',1,'走到金色晶体取电，再走到空菱形上充能。电力门会一直开启。','Collect the gold crystal and walk onto the empty diamond to power the door.',`
##...#..E
#..+.#.##
#....#F##
###.##..#
#...###.#
#.###...#
#....O#.#
###.###.#
..S.....#
`)
room('隔离供电','Cold storage',2,'核心可以穿过门。让分身留在 1 号，自己带电穿门。','Cores travel through doors. Leave an echo on 1 and carry power across.',`
..1.#...E
.##.#.###
..#.#.O.#
#.#.###.#
#...A...#
##.######
...##...#
.#.##.#.#
+#..S...#
`)
room('双联机组','Two cells',1,'一次只能带一块核心。回到晶体处可以再取一块。','Carry one core at a time. Return to the dispenser for another.',`
O...#...O
###.#.###
#...#...#
#.#####.#
#...+...#
#.##.##.#
..#...#..
.##.S.##F
..#...#E.
`)
room('带电回声','Live current',3,'第二轮穿过 1 号门，先供电再踩住 2。你可以直接去出口等门打开。','On loop two, go through 1, charge the socket, then hold 2. Aim for the exit on loop three.',`
#1..#2..#
###.###.#
#...#O..#
#.###.###
#...A...#
###.#.#.#
+...#.#.#
###S#.#.#
E.FB###.#
`)
room('长途输电','Long haul',2,'晶体在门外。先踩住开关，再沿环路把两处电池充满。','Hold the switch, then carry two cores along the perimeter to the sockets.',`
#O.....O#
#.#####.#
#.#...#.#
#.#.E.#.#
#.#.F.#.#
#.##.##.#
#...+...#
###A#.###
1..S#####
`)
room('折跃井','Fold gate',2,'紫色双环相连。踩入其中一端会立刻出现在另一端，分身也能传送。','The violet rings are paired. Step on either one to emerge at the other, even in a replay.',`
..1.#..E.
.####.###
..T.#...#
#####.#.#
#T..#.#.#
###.###A#
#...#...#
#.#.#.###
#..S....#
`)
room('异地取电','Remote supply',2,'留影压门，去远端取电，再从传送环返回。传送不会丢失核心。','Hold the door with an echo. Bring a core back through the same ring.',`
.+.#..O.#
##.#.##.#
...#.##F#
.#.#.##E#
.#T#A####
####....#
#T..###.#
###...#.#
1..S....#
`)
room('脉冲闸','Pulse',2,'红色闸门每隔 1.5 秒切换。直接点远处的目标，角色会等绿灯再走。','Red shutters change every 1.5 seconds. Tap beyond them to wait and cross automatically.',`
#..1#...E
#.###~###
#~..#...#
###.###.#
#...#...#
#.###A###
#.....~.#
###.###.#
#...S...#
`)
room('双向快线','Express',3,'先派分身穿越传送环，下一轮再过脉冲闸。走太早会在门前自动等候。','Send an echo through the ring, then cross the shutter. Arriving early queues you at the door.',`
T.~.1#..E
######.##
#2.~.#B.#
####.##.#
#...A##.#
#.#####.#
#...#...#
###.#.###
T...S...#
`)
room('相反指令','Inversion',2,'踩住 1 会关闭斜杠门。先点脚下等 2 秒，再去踩 1 留影。下一轮直奔出口。','Switch 1 closes the striped door. Tap your own tile to wait two seconds, then walk to 1 and seal. Head straight to the exit on loop two.',`
#E..#...#
###A#.#.#
#...#.#.#
#.###.#.#
#.a...#.#
#####.#.#
1.S...###
#.###.###
#.....###
`)
room('单程寄件','One way',2,'先送电再录下压住 1 的路线。第二轮赶在斜杠门关闭前穿过，等分身供电。','Deliver power before sealing on 1. On loop two, beat the striped door and wait for the charge.',`
#..1#...E
#.###.###
#O#.#F..#
#.#.###.#
#...#...#
###.#A###
+...#...#
.######a#
....S...#
`)
room('交叉封锁','Interlock',3,'先让分身踩 1。第二轮在 2 上停一秒，再走开一格才留影，让第三轮先过 2 号门，再过斜杠门。','Hold 1 first. On loop two, stand on 2 for a second, step off one tile, then seal. This opens door 2 and then the striped door.',`
#1....#E#
#####.#b#
#2..#.#B#
###A#.#.#
#...#.#A#
#.###.#.#
#..aS...#
####.####
#.......#
`)
room('回环工厂','Loopworks',3,'先从传送环去 1，再把核心带到接收器。供电后还要踩住 2。','Use the ring to reach 1. Then carry a core to the socket and keep standing on 2.',`
#1.~T#..E
######.##
#2..O#F.#
###.###B#
#...###.#
#A###...#
#..+#.###
##.#..~T#
#..S....#
`)
room('夜班交接','Night shift',3,'让第一条路线绕去 1。第二轮穿过斜杠门，带电走到 2。第三轮抢在 2 被按下前穿过另一扇斜杠门。','Take the long way to 1. Carry power past the striped door to 2. On loop three, cross the other striped door before 2 is held.',`
.1..#E..#
.##.###F#
###.###B#
#...###.#
#.....#.#
#####.#b#
#####...#
2OA..aS.#
######+##
`)
room('十二秒同谋','Echo Twelve',3,'依次分工。第一人带电穿过紫环，供电后在 1 上停两秒，走开再留影。第二人给另一台供电并守住 2。第三人直奔出口。','Divide the work. Carry a core through the ring. Charge the far socket, hold 1 for two seconds, then step off and seal. Deliver the other core and hold 2. Escape on loop three.',`
1.O.~..T#
#########
#2..#.aE#
##A##.###
#O..#F.B#
###.#.#.#
#..a###.#
#.#...~.#
T..+S...#
`)
