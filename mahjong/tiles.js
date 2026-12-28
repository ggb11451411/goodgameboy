// Transparent 3:4 faces. All marks, including the characters, are paths so
// recycled tiles look the same on devices without CJK or Mahjong fonts.
const ink = '#112c46', pine = '#00654f', red = '#c22920', paper = '#fff7df'
const path = (d, c) => '<path fill="' + c + '" d="' + d + '"/>'
const at = (x, y, k, art, rot = 0) =>
  '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + k + ')">' + art + '</g>'

// Wide brush entrances and rising, cut-off horizontal strokes.
const ranks = [
  'M11 25Q17 25 22 24L52 21 55 19Q62 21 63 26L60 28Q36 27 17 32Q13 31 11 25',
  'M18 14L44 12 48 10Q54 11 56 16L53 18 24 21Q19 20 18 14M10 34L50 31 54 29Q61 30 63 35L60 37Q37 36 16 41Q12 40 10 34',
  'M15 10L47 8 50 6Q57 8 58 12L55 14 21 16Q17 15 15 10M20 22L42 20 46 18Q52 20 53 24L50 26 25 28Q21 27 20 22M9 36L51 33 55 31Q62 33 64 38L61 40Q40 39 15 43Q11 42 9 36',
  'M13 10L21 12 51 10 54 8 61 12 59 17 57 39 54 42 50 40 51 16 21 18 22 40 17 42 15 38ZM21 35L53 33 53 39 20 41ZM28 16L35 16Q34 30 22 33L21 31Q28 25 28 16M38 15L45 14 44 24Q44 27 50 25L52 30Q37 34 38 25Z',
  'M15 10L46 8 50 6Q57 8 58 12L55 14 21 16Q17 15 15 10M32 14L40 13 32 39 24 40ZM18 23L44 21 48 19 55 23 53 26 51 38 44 38 46 27 23 29Q19 28 18 23M9 37L52 34 56 32Q62 34 64 39L62 41Q42 39 15 44Q11 43 9 37',
  'M30 6Q47 8 40 17L36 18Q31 12 30 6M10 20L51 17 54 15Q62 16 63 22L61 24Q37 23 16 27Q11 25 10 20M26 27L34 30Q27 40 12 44L11 42Q21 35 26 27M41 28Q58 30 59 39Q58 46 52 43L40 30Z',
  'M10 23L50 15 53 12Q61 13 62 18L60 20Q37 23 17 30Q12 29 10 23M26 8L30 6 38 9 36 15 36 32Q36 38 50 35L56 25 58 32Q59 35 62 37Q60 44 39 43Q29 43 29 35L29 14Z',
  'M24 14L33 18Q27 36 10 43L9 41Q19 31 24 14M35 11L42 9Q49 29 65 37L64 39 53 42Q43 34 35 11',
  'M29 6L37 8 36 18Q33 37 12 45L10 43Q25 32 28 19ZM13 19L44 15 48 12 55 17Q50 22 49 33Q48 38 56 35L60 26 62 34 65 38Q64 44 49 43Q40 43 41 35L45 21 18 26Q14 24 13 19'
]
const wan = path(
  'M12 50L52 49 55 47 60 51 59 53 15 55Z' +
  'M21 46L28 46 28 57 24 57ZM45 46L52 45 49 56 44 56Z' +
  'M17 57L23 59 51 57 56 59 54 72 49 72 50 61 23 62 24 73 19 73Z' +
  'M21 64L52 63 51 66 22 67ZM21 69L52 68 52 71 21 72Z' +
  'M13 74L19 75 53 73 56 72 61 75 59 78 58 88 54 92 48 87 52 87 53 77 19 79 19 90 15 91 13 89Z' +
  'M33 60L39 59 38 84 33 84ZM22 83L45 81 46 84 24 87ZM42 79Q53 80 50 86L47 87Z', red)
const characters = ranks.map(d => path(d, ink) + wan)

// Inlaid roundels. A unit has a radius of 10.
const ring = (r, c) => '<circle r="' + r + '" fill="' + c + '"/>'
const pip = (x, y, r, c) => at(x, y, r / 10,
  ring(10, c) + ring(6.5, paper) + ring(4.5, c) + ring(1.4, paper))
const row = (y, xs, r, c) => xs.map(x => pip(x, y, r, c)).join('')
const square = (a, b, y1, y2, r) =>
  pip(20, y1, r, a) + pip(52, y1, r, b) + pip(20, y2, r, b) + pip(52, y2, r, a)
const pair = [21, 51], trio = [16, 36, 56]
const peony = at(36, 48, 1,
  ring(30, pine) + ring(27, paper) + ring(25.5, pine) +
  Array.from({ length: 12 }, (_, i) => at(0, 0, 1,
    path('M0 -11Q-10 -20 0 -24Q10 -20 0 -11', paper) +
    path('M0 -15Q-4 -19 0 -22Q4 -19 0 -15', i % 2 ? ink : pine), 30 * i)).join('') +
  ring(13, paper) + ring(11, red) + ring(7, paper) + ring(5, red))
const dots = [
  peony,
  pip(36, 28, 16.5, pine) + pip(36, 68, 16.5, ink),
  pip(20, 20, 14, ink) + pip(36, 48, 14, red) + pip(52, 76, 14, pine),
  square(ink, pine, 28, 68, 14),
  square(ink, pine, 22, 74, 13) + pip(36, 48, 14, red),
  row(20, pair, 12.6, pine) + row(48, pair, 12.6, red) + row(76, pair, 12.6, red),
  pip(17, 16, 10.4, pine) + pip(36, 28, 10.4, pine) + pip(55, 40, 10.4, pine) +
    row(57, pair, 11, red) + row(81, pair, 11, red),
  [15, 37, 59, 81].map(y => row(y, [23,49], 10, ink)).join(''),
  row(21, trio, 9.2, pine) + row(48, trio, 9.2, red) + row(75, trio, 9.2, ink)
]

// A carved bird with a red comb, layered flight feathers and curling tail.
const bird =
  path('M44 46Q83 55 51 88Q62 71 56 66Q55 86 23 91Q42 84 43 72Q23 91 6 78Q26 84 34 57Z', ink) +
  path('M45 53Q66 58 55 81Q61 59 39 58ZM45 59Q60 72 35 86Q51 71 40 65ZM42 61Q36 84 14 80Q34 76 35 61', paper) +
  path('M41 60Q65 60 55 77Q59 63 40 65ZM42 60Q58 72 40 82Q50 71 39 67ZM39 60Q36 78 22 79Q33 73 34 60', pine) +
  path('M24 62L18 73 10 75 23 76 29 64M36 63L30 74 25 75 33 76 42 62', red) +
  path('M15 22Q11 10 17 8L24 15Q19 4 25 5L30 14Q32 4 37 8L35 17Q44 9 45 15L35 22Z', red) +
  path('M18 21L5 30 18 29Z', red) +
  path('M14 22Q18 10 32 16Q37 18 38 26Q38 33 46 36Q64 39 66 60L53 57Q46 74 24 67Q8 61 12 45L20 31Q14 30 14 22Z', pine) +
  path('M17 23Q19 15 28 18L34 22 28 22Q23 31 17 23', paper) +
  path('M20.5 21A2.6 2.6 0 1 0 25.7 21A2.6 2.6 0 1 0 20.5 21', ink) +
  path('M19 30Q32 32 35 25Q34 33 16 37ZM15 42Q32 37 35 32Q32 40 13 48ZM13 52L26 46 23 52 13 56Z', paper) +
  path('M13 58L22 54Q28 68 48 61Q29 76 13 58', red) +
  path('M23 49Q36 26 56 43L66 59Q29 66 23 49', paper) +
  path('M27 49Q42 27 60 54L41 45 55 56Q30 60 27 49', ink) +
  path('M32 47Q43 35 53 47Q43 43 39 49L48 54Q36 55 32 47', red)

const stalk = (x, y, k, c = pine, rot = 0) => at(x, y, k,
  path('M-7 -16Q0 -18 7 -16L7 -12 5 -11 5 -3 7 -2 7 2 5 3 5 11 7 12 7 16Q0 18 -7 16L-7 12 -5 11 -5 3 -7 2 -7 -2 -5 -3 -5 -11 -7 -12Z', c) +
  path('M-2 -13H.6V-3H-2ZM-2 3H.6V13H-2Z', paper), rot)
const line = (y, k, c) => trio.map(x => stalk(x, y, k, c)).join('')
const halves = (y, k) => pair.map(x => stalk(x, y, k)).join('')
const zigzag = (y, sign) => [13, 28.3, 43.7, 59].map((x, i) =>
  stalk(x, y, '.62 .91', pine, (i % 2 ? -1 : 1) * sign * 11)).join('')
const bams = [
  bird,
  stalk(36, 27, 1.1) + stalk(36, 69, 1.1),
  stalk(36, 26, 1.1) + halves(69, 1.1),
  halves(27, 1.1) + halves(69, 1.1),
  halves(26, 1.05) + stalk(36, 48, .95, red) + halves(70, 1.05),
  line(27, 1.06) + line(69, 1.06),
  stalk(36, 19, .76, red) + line(48, .76) + line(77, .76),
  zigzag(29, 1) + zigzag(67, -1),
  [19, 48, 77].map(y =>
    stalk(16, y, .76, pine) + stalk(36, y, .76, red) + stalk(56, y, .76, ink)).join('')
]
const faces = [...characters, ...dots, ...bams].map(art =>
  '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 72 96" aria-hidden="true" style="display:block;pointer-events:none">' + art + '</svg>')
export const face = t => faces[t] || ''
