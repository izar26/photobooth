import { dot, rect, line, path, group, around, repeat, fade, scatter } from './ink.mjs'
const cream = '#fff9eb',
  red = '#cc3649',
  pink = '#fd98b6',
  brown = '#5a301f',
  green = '#326548',
  gold = '#ffbe36'
export const shine = (c) => path('M0 -59Q5 -7 42 0Q4 5 0 59Q-4 4 -42 0Q-5 -8 0 -59', c)
export const glints = (c) => shine(c) + group(35, -40, shine(c), 0.36) + dot(-25, 26, 5, c)
export const star = (c, s = 'none') =>
  path('M0 -52 15 -17 52 -15 23 10 32 48 0 27 -32 48 -23 10 -52 -15 -15 -17Z', c, s, 4)
export const heart = (c, s = 'none') => path('M0 48C-88 -7 -35 -74 0 -25C34 -75 88 -8 0 48Z', c, s, 4)
export const petal = (c, n = 8, mid = gold, s = 'none') =>
  around(n, path('M0 4C-48 -70 49 -69 0 4', c, s, 2)) + dot(0, 0, 15, mid, s, 2)
export const bow = (c, s) =>
  path('M-8 0Q-18 38 -65 66L-39 65 -32 82Q-6 58 0 8Q7 59 36 82L42 65 67 68Q29 43 9 1', c, s, 3) +
  path('M-3 -5C-84 -65 -77 -38 -70 9Q-64 33 -4 7L6 7Q71 32 72 8C81 -45 68 -64 5 -6Z', c, s, 3) +
  line('M-10 0Q-49 -24 -60 -18M-9 5Q-43 0 -56 11M12 -1Q56 -29 64 -23M13 4Q54 1 60 9', s, 2) +
  rect(-11, -11, 23, 25, c, s, 3, 7)
export const ribbon = (c) =>
  line(
    'M0 0C-144 -164 -165 49 0 0C161 47 126 -139 0 0C-62 23 -7 104 -87 135M0 0C52 25 13 105 97 138',
    c,
    10,
  ) + dot(0, 0, 11, c)
export const leaf = (c) => path('M0 0Q-35 -41 -7 -84Q29 -46 0 0Z', c) + line('M0 -3L-5 -55', cream, 1.5)
export function branch(c, bud) {
  return (
    line('M0 85Q-32 -10 10 -110', c, 4) +
    scatter(leaf(c), [
      [-1, 81, 0.83, -51],
      [-10, 46, 0.86, 46],
      [-13, 17, 0.81, -51],
      [-14, -13, 0.68, 51],
      [-9, -43, 0.64, -42],
      [-2, -72, 0.55, 53],
    ]) +
    dot(10, -108, 10, bud)
  )
}
export const rose =
  group(-12, 28, leaf(green), 0.95, -60) +
  group(14, 30, leaf(green), 0.84, 57) +
  path(
    'M-50 0Q-69 -37 -37 -42Q-15 -72 4 -52Q38 -65 45 -29Q77 -7 46 20Q39 62 3 50Q-39 69 -46 35Q-73 19 -50 0Z',
    '#ae2341',
    '#811131',
  ) +
  path(
    'M-42 -16Q-3 -55 33 -22Q-12 -37 -16 12L8 19Q-32 18 -42 -16M36 -9Q38 47 -24 39Q12 28 20 -5L4 -13Q12 -1 -6 3Q-5 -27 36 -9',
    '#fb8995',
  ) +
  line('M-56 -15Q-29 54 13 14M38 -43Q75 12 -8 49M-23 6Q-20 -43 27 -17', '#730e2b', 3)
export const tulip = (c) =>
  line('M0 -22Q-16 66 6 110', green, 5) +
  path('M0 109Q-58 80 -48 19Q-8 51 0 109M0 105Q-4 57 54 34Q36 95 0 105', green) +
  path('M0 -8Q-51 -4 -43 -79L-16 -61 0 -88 17 -59 46 -76Q43 -6 0 -8', c) +
  path('M-40 -74Q-32 -26 4 -11Q-29 -10 -40 -74', '#ffad8c')
export const berry =
  path('M-42 -23Q-5 -53 42 -21C63 9 17 66 2 62C-19 63 -63 -3 -42 -23Z', '#eb3650', '#a92935', 3) +
  path(
    'M0 -32Q-28 -63 -42 -58L-26 -37 -52 -30 -17 -19 -5 -3 8 -22 46 -18 25 -38 39 -54 7 -47 2 -63Z',
    green,
  ) +
  scatter(path('M0 4Q-6 -8 1 -6Q6 -5 0 4', cream), [
    [-28, 0],
    [-6, 10],
    [26, -2],
    [14, 23],
    [-10, 34],
    [10, 0],
    [2, 46],
    [-26, 18],
  ])
export const lemon =
  path(
    'M-32 -31Q-24 -53 -15 -43C34 -48 54 -23 32 25Q28 50 11 46Q3 56 -5 47Q-59 29 -32 -31',
    '#ffd12b',
    '#ba7f08',
    2,
  ) +
  line('M-24 -17Q-40 7 -12 28', '#fff7aa', 5) +
  group(-20, -39, leaf('#365849'), 0.92, 70) +
  group(-21, -40, leaf('#59844b'), 0.65, -74) +
  dot(18, 22, 2, '#b78314') +
  dot(16, 12, 2, '#b78314')
export const cherry =
  line('M-27 11Q4 -9 16 -61Q7 -20 29 7', green, 5) +
  group(14, -53, leaf(green), 0.8, -70) +
  [-1, 1]
    .map((i) => dot(i * 25, 18, 24, '#c61133', '#740926', 3) + dot(i * 25 - 8, 9, 6, '#ffafb3'))
    .join('')
export const wing = (c, s) =>
  path('M0 0C94 -123 103 -12 46 6C83 38 26 77 0 8Z', c, s, 3) +
  line('M0 2L63 -36M0 0L37 6M12 11L31 37M4 3Q63 -83 65 -31Q66 -9 4 3', s, 2) +
  dot(63, -23, 7, cream) +
  dot(35, 30, 7, s)
export const butterfly = (c, s) =>
  wing(c, s) +
  '<g transform="scale(-1 1)">' +
  wing(c, s) +
  '</g>' +
  line('M-21 -27Q7 -11 0 25Q-6 -10 23 -32', s, 4)
export const planet = (c, s) =>
  dot(0, 0, 46, c, s, 3) +
  path('M-48 -10Q-154 5 -29 12Q161 8 46 -10C161 -2 75 27 0 24Q-163 17 -48 -10', s) +
  dot(19, -21, 8, cream) +
  dot(3, -30, 4, cream)
export const moon = (c) =>
  path('M36 -46A58 58 0 1 0 45 43A50 50 0 0 1 36 -46', c) + group(32, 0, shine(c), 0.53)
export const cloud = path(
  'M-54 23C-97 9 -73 -21 -44 -19C-41 -51 2 -56 13 -24Q50 -47 58 -14C97 -10 78 26 57 23Z',
  cream,
)
export const shell = (c, s) =>
  path('M-5 50Q-97 -2 -50 -26Q-45 -54 -19 -42Q-2 -76 21 -41Q51 -51 52 -21Q99 -2 6 50Z', c, s, 3) +
  line('M0 46L-50 -26M0 46L-19 -42M0 46L21 -42M0 46L52 -21', s, 3) +
  dot(0, 42, 10, 'white', s)
export const faces = (cat = false) =>
  (cat
    ? path('M-55 0L-54 -59L-20 -34H18L56 -58L54 0', cream, brown, 5)
    : [-42, 42].map((x) => dot(x, -32, 23, '#c98245', brown, 4) + dot(x, -32, 14, '#fab588')).join('')) +
  path('M-56 -10C-41 -53 42 -53 56 -10Q73 46 0 46Q-70 47 -56 -10', cat ? cream : '#ce894f', brown, 4) +
  (!cat ? dot(0, 17, 20, '#ffe7bd') : '') +
  dot(-24, 0, 5, brown) +
  dot(24, 0, 5, brown) +
  dot(0, 9, 6, brown) +
  line('M0 9Q0 29 -12 18M0 9Q0 29 12 18', brown, 3) +
  dot(-39, 15, 7, pink) +
  dot(39, 15, 7, pink) +
  (cat ? line('M-38 8L-72 2M-42 16L-71 25M38 8L72 2M42 16L71 25', brown, 3) : '')
export const cake =
  rect(-52, -18, 104, 64, '#f9ad6a', brown, 3, 9) +
  rect(-52, 16, 104, 14, '#ffedf1') +
  repeat(3, (i) =>
    group(i * 31 - 31, -35, rect(-4, -18, 8, 40, red) + path('M0 -21Q-14 -26 1 -45Q16 -25 0 -21', gold)),
  ) +
  path(
    'M-54 6V-17Q-54 -24 -46 -24H44Q54 -24 54 -16V4Q42 21 32 6Q22 -8 18 13Q12 29 3 9Q-6 -8 -20 9Q-31 17 -38 2Q-44 14 -54 6',
    cream,
    brown,
    3,
  )
export const pudding =
  path('M-63 31Q0 13 63 31Q59 57 0 54Q-60 57 -63 31', '#f7eee5', brown, 3) +
  path('M-32 -22H32L44 30Q0 50 -44 30Z', '#ffd66c', brown, 3) +
  path('M-34 -27Q0 -39 34 -27L34 -12Q20 4 9 -10Q3 20 -10 -11Q-31 2 -34 -11Z', '#aa491f') +
  dot(0, -42, 15, red) +
  line('M2 -51Q3 -73 24 -75', green, 4)
export const coffee =
  path('M-45 -22H36Q38 49 0 47Q-43 51 -45 -22', cream, brown, 4) +
  path('M36 -17Q83 -26 58 11Q49 21 30 21', 'none', brown, 6) +
  path('M-44 -20Q-7 -41 35 -20Q-6 -3 -44 -20', '#8c502f') +
  line('M-19 -40Q-38 -51 -21 -70M12 -39Q0 -55 17 -69', brown, 4) +
  group(-5, 15, heart(red), 0.26)
export const paw = (c) =>
  dot(-24, -18, 10, c) +
  dot(-6, -33, 10, c) +
  dot(16, -30, 10, c) +
  dot(28, -11, 10, c) +
  path('M0 21C-50 39 -19 -17 0 -11C15 -16 54 39 0 21', c)
export const record =
  dot(0, 0, 60, '#242329') +
  repeat(6, (i) => dot(0, 0, 32 + i * 4, 'none', '#5c5653', 1)) +
  dot(0, 0, 23, red) +
  dot(0, 0, 6, cream)
export const disco =
  dot(0, 0, 61, '#aea1dc', cream, 3) +
  repeat(7, (j) =>
    repeat(7, (i) =>
      Math.hypot(i - 3, j - 3) < 3.8
        ? rect(
            i * 15 - 51,
            j * 15 - 51,
            13,
            13,
            [cream, '#af84da', '#8262bd', '#fa97cf', '#e1d6ef'][(i * 3 + j * j + 2 * i * j) % 5],
          )
        : '',
    ),
  ) +
  group(42, -42, shine('white'), 0.65)
export const pearl =
  dot(0, 0, 14, '#f9d9bd', '#bd9478', 1.2) + dot(-1, -2, 11, '#fff4d6') + dot(-4, -7, 4, '#fff')
