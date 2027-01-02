import { writeFileSync, mkdirSync } from 'node:fs'
import { packs } from '../src/editor/packs.ts'
import { dot, rect, line, path, group, repeat, around, word } from './ink.mjs'
import * as art from './motifs.mjs'
const ink = '#542e2a',
  gold = '#ffcf54',
  rose = '#ef4871',
  pink = '#ffb1cb',
  white = '#fff9ea',
  lilac = '#bc92ed',
  blue = '#4d409a',
  mint = '#9dd7b6'
const heart = art.heart(rose, ink)
const motifs = {
  kitty: art.faces(true) + group(35, -39, art.bow(pink, ink), 0.42, 21),
  bear: art.faces(),
  butterfly: group(0, 0, art.butterfly(lilac, blue), 0.84, -17),
  rose: art.rose,
  twins: group(-21, 14, art.heart(pink, ink), 0.85, -18) + group(24, -19, heart, 0.74, 18),
  glints: art.glints(gold) + group(-40, 26, art.shine(rose), 0.49),
  berry: art.berry,
  lemon: art.lemon,
  pudding: art.pudding,
  cake: group(0, 10, art.cake),
  coffee: group(0, 10, art.coffee),
  paw: group(2, 5, art.paw(ink), 1.5, 18),
  bunny: group(
    0,
    21,
    path(
      'M-39 -17C-79 -117 -9 -124 -10 -30H10C14 -126 73 -102 40 -17C89 59 -91 66 -39 -17Z',
      white,
      ink,
      4,
    ) +
      line('M-22 -41L-32 -76M23 -41L32 -75', pink, 10) +
      dot(-23, 0, 5, ink) +
      dot(23, 0, 5, ink) +
      dot(-38, 13, 6, pink) +
      dot(38, 13, 6, pink) +
      line('M-5 7L5 16M5 7L-5 16', ink, 3),
  ),
  sundae:
    path('M-42 -6L0 66L43 -6Z', gold, ink, 4) +
    line('M-18 1L11 43M11 0L-12 39', ink, 3) +
    dot(0, -22, 41, pink, ink, 4) +
    path('M-41 -25Q-9 -78 39 -25Q16 -6 4 -24Q-4 11 -16 -26Z', white, ink, 3) +
    dot(4, -60, 12, rose, ink),
  sun:
    around(12, line('M0 -51V-63', '#de791a', 7)) +
    dot(0, 0, 43, gold, ink, 3) +
    line('M-14 -12V-3M14 -12V-3M-17 10Q0 27 17 10', ink, 5),
  rainbow:
    [rose, gold, mint, blue]
      .map((c, i) =>
        line(
          'M' +
            (-57 + i * 12) +
            ' 28A' +
            (57 - i * 12) +
            ' ' +
            (57 - i * 12) +
            ' 0 0 1 ' +
            (57 - i * 12) +
            ' 28',
          c,
          12,
        ),
      )
      .join('') +
    group(-43, 31, art.cloud, 0.36) +
    group(43, 31, art.cloud, 0.36),
  tulip: group(0, -5, art.tulip(rose), 0.65, 18),
  daisy: art.petal(pink, 7, gold, ink),
  planet: group(0, 0, art.planet(lilac, blue), 0.82, -19),
  moon: group(-7, 0, art.moon(gold), 1, -19),
  cloud:
    path(
      'M-54 23C-97 9 -73 -21 -44 -19C-41 -51 2 -56 13 -24Q50 -47 58 -14C97 -10 78 26 57 23Z',
      white,
      blue,
      4,
    ) + group(16, 26, art.star(gold, ink), 0.47),
  stars:
    group(-22, -6, art.star(gold, ink), 0.85, -15) +
    group(36, 25, art.star(pink, ink), 0.64, 15) +
    group(35, -37, art.star(lilac, ink), 0.41),
  shell: art.shell(pink, blue),
  disco: art.disco,
  record: art.record,
  notes:
    path('M-31 30V-31L44 -53V14M-30 -11L43 -33', 'none', blue, 10) +
    dot(-46, 36, 20, lilac, blue, 6) +
    dot(29, 16, 20, lilac, blue, 6),
  flash: path('M6 -63H48L12 -10H47L-32 66L-12 10H-43Z', gold, ink, 5),
  ribbon: group(0, -19, art.ribbon(rose), 0.59, -8),
  crown:
    path('M-51 38L-61 -33L-24 0L0 -54L26 0L61 -33L51 38Z', gold, ink, 4) +
    line('M-48 24H48', ink, 4) +
    dot(0, 4, 9, rose, ink),
  clover: around(4, group(0, -29, art.heart(mint, '#176b4e'), 0.81, 180)) + dot(0, 0, 10, gold, ink),
  letter: group(
    0,
    0,
    rect(-59, -40, 118, 80, white, ink, 4, 5) +
      line('M-57 -38L0 11 57 -38M-56 38L-11 4M56 38L11 4', ink, 4) +
      group(0, 2, heart, 0.43),
    1,
    -12,
  ),
  camera:
    rect(-30, -52, 60, 30, lilac, ink, 4, 6) +
    rect(-62, -38, 124, 84, pink, ink, 4, 12) +
    dot(0, 4, 32, white, ink, 4) +
    dot(0, 4, 21, ink) +
    dot(7, -3, 6, white) +
    dot(46, -22, 6, gold, ink),
  tape: group(
    0,
    0,
    path('M-63 -22H63L56 -13L63 0L57 12L63 22H-63L-56 12L-63 0L-57 -12Z', pink, '#a2425d') +
      repeat(5, (i) => group(i * 22 - 44, 0, art.heart(white), 0.17)),
    1,
    -18,
  ),
  check: group(
    0,
    0,
    rect(-64, -24, 128, 48, white, blue, 2) +
      repeat(24, (i) =>
        rect(
          (i % 8) * 16 - 64,
          Math.floor(i / 8) * 16 - 24,
          16,
          16,
          (i + Math.floor(i / 8)) % 2 ? blue : white,
        ),
      ),
    1,
    12,
  ),
  circle: line(
    'M28 -31C-69 -81 -103 47 -12 41C65 40 83 -36 22 -50C-61 -67 -101 49 -18 54Q37 55 61 27',
    rose,
    6,
  ),
  arrow: line('M-64 42C14 28 13 -21 -14 -15C-54 -3 11 41 52 -42L23 -31M52 -42L56 -11', rose, 7),
  underline: line('M-70 0Q-20 19 0 0C-21 -6 -10 -31 0 -12C12 -29 21 -5 0 0Q34 16 69 -3', ink, 5),
  kiss:
    path('M-61 0Q-26 -48 0 -25Q26 -48 61 0Q0 75 -61 0', rose, ink, 4) +
    path('M-43 1Q0 -10 43 1Q0 14 -43 1', white, ink, 3),
  bubble:
    path('M-31 38C-89 22 -62 -57 -4 -52C78 -57 88 37 6 41L-35 61Z', white, ink, 4) +
    group(3, -4, heart, 0.65),
  lucky: group(0, 0, word('Lucky', 0, 0, 125, 84, '#278555', 'retro', 0, white, 8), 1, -14),
  best: group(0, 0, word('Besties', 0, 0, 135, 77, rose, 'brush', 0, white, 9), 1, -13),
  wow: group(
    0,
    0,
    around(12, path('M-14 -42L0 -67L14 -42Z', gold)) +
      dot(0, 0, 46, gold) +
      word('WOW!', 0, 0, 127, 41, ink, 'heavy', 0, white, 5),
    1,
    -9,
  ),
}
mkdirSync('public/stickers', { recursive: true })
for (const [id, body] of Object.entries(motifs)) {
  if (!Object.values(packs).some((pack) => id in pack)) throw Error(id)
  writeFileSync(
    'public/stickers/' + id + '.svg',
    '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="-76 -76 152 152" stroke-linecap="round" stroke-linejoin="round">' +
      body +
      '</svg>',
  )
}
