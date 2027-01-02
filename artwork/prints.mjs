import {
  barcode,
  dot,
  fade,
  gradient,
  grid,
  group,
  line,
  outline,
  path,
  pattern,
  rect,
  repeat,
  scatter,
  word,
  around,
} from './ink.mjs'
import {
  berry,
  bow,
  branch,
  butterfly,
  cake,
  cherry,
  cloud,
  coffee,
  disco,
  faces,
  glints,
  heart,
  leaf,
  lemon,
  moon,
  paw,
  pearl,
  petal,
  planet,
  pudding,
  record,
  ribbon,
  rose,
  shell,
  shine,
  star,
  tulip,
} from './motifs.mjs'
import { ticket } from './tickets.mjs'

const milk = '#fffaeb',
  red = '#df233b',
  blue = '#254aa6',
  green = '#416a38',
  yellow = '#ffd541'
export function draw([id, name, format, , paper, c, a], g) {
  if (format === 'ticket') return ticket(id, g, paper, c, a)
  const w = g.width,
    h = g.height,
    m = w / 2,
    first = g.slots[0],
    last = g.slots.at(-1)
  const head = first.y / 2,
    foot = (last.y + last.h + h - 50) / 2
  const txt = (s, x, y, width, height, f = 'serif', color = c, spacing = 0) =>
    word(s, x, y, width, height, color, f, spacing)
  const title = (text, face, width = w * 0.65, height = first.y * 0.56, clr = c, y = head) =>
    txt(text, m, y, width, height, face, clr)
  const caption = (text, width = w * 0.58, height = 34, face = 'mono', clr = c, y = foot) =>
    txt(text, m, y, width, height, face, clr, face === 'mono' ? 85 : 0)
  const mark = (form, x, y, k = 1, r = 0) => group(x, y, form, k, r)
  const pair = (form, x, y, k = 1, rot = 0) => mark(form, x, y, k, rot) + mark(form, w - x, y, k, -rot)
  const corners = (form, x, y, k = 1) => pair(form, x, y, k, -18) + pair(form, x, h - y - 35, k, 16)
  const border = (color = c, size = 4, pad = 0, r = 0) => outline(g, color, size, pad, r)
  const edge = (pad = 22, size = 3, color = c) =>
    rect(pad, pad, w - 2 * pad, h - 2 * pad, 'none', color, size)
  const twice = (art) =>
    '<defs><g id="side">' +
    art +
    '</g></defs><use xlink:href="#side"/><use xlink:href="#side" transform="translate(' +
    w +
    ' 0) scale(-1 1)"/>'
  const fit = (body) => '<g mask="url(#margin)">' + body + '</g>'
  const checks = (unit, col, alpha = 0.2) =>
    fit(
      pattern(
        'plaid',
        unit * 2,
        unit * 2,
        fade(alpha, rect(0, 0, unit, unit * 2, col)) + fade(alpha, rect(0, 0, unit * 2, unit, col)),
        g,
      ),
    )
  const dots = (sz, r, col) => fit(pattern('dots', sz, sz, dot(sz / 2, sz / 2, r, col), g))
  const tape = (x, y, r, col) =>
    mark(
      fade(
        0.9,
        path('M-100 -25H100L93 -12 100 0 93 12 100 25H-100L-93 11 -100 0 -93 -13Z', col) +
          repeat(7, (i) => dot(-77 + i * 25, 0, 4, milk)),
      ),
      x,
      y,
      1,
      r,
    )
  const lineAcross = (x, y, dx, ink = c, wt = 3) => line('M' + x + ' ' + y + 'h' + dx, ink, wt)
  const sparkles = (col) =>
    scatter(glints(col), [
      [74, 240, 1.16, -10],
      [w - 65, 590, 0.81, 18],
      [85, 876, 0.76, 8],
      [w - 70, 1230, 1, -12],
      [85, 1540, 0.95, -4],
    ])
  const flowers = (arr) =>
    arr.map(([x, y, k, t, col]) => mark(petal(col, 7, yellow, c), x, y, k, t)).join('')

  const numbers = (color = c) =>
    g.slots
      .map(({ x, y, w }, i) =>
        group(
          x + w - 35,
          y + 33,
          dot(0, 0, 22, paper) + txt('0' + (i + 1), 0, 0, 29, 16, 'mono', color),
        ),
      )
      .join('')
  const lace = (color = c) =>
    twice(
      repeat(Math.floor((h - 36) / 50), (i) =>
        group(0, i * 50 + 38, path('M0 -25Q59 0 0 25', color) + dot(13, 0, 6, paper)),
      ),
    )
  const confetti = repeat(52, (i) => {
    const x = (i * 37) % 108,
      y = (i * 131 + 75) % (h - 90)
    return mark(
      i % 3 === 0 ? star(yellow) : rect(-5, -13, 10, 26, [red, blue, green, '#ed45a2'][i % 4]),
      i % 2 ? x : w - x,
      y,
      i % 3 === 0 ? 0.34 : 1,
      47 * i,
    )
  })
  const monogram = (text, face = 'script') =>
    caption(text, w * 0.52, Math.min(104, h - 52 - last.y - last.h - 15), face)
  const signs = twice(repeat(23, (i) => rect(14, 100 + i * 72, 27, 40, '#f3e8d7', 'none', 0, 5)))
  const book = border(milk, 17, 7) + border(c, 2, 16)
  switch (id) {
    case 'cafe':
      return (
        fit(fade(0.23, grid(w, h, 47, 47, c))) +
        book +
        title('Kopi Susu', 'retro', 552, 121, c, 83) +
        tape(154, 202, -38, '#b68a5e') +
        tape(1040, 932, -27, '#cf9467') +
        tape(129, 1523, 42, '#9b683c') +
        mark(coffee, 600, 1000, 1.79, 12) +
        pair(heart(a), 174, 101, 0.54, 13) +
        caption('teman ngopi', 533, 92, 'pen', c, 1676)
      )
    case 'silk':
      return (
        lace(milk) +
        border(milk, 16, 7) +
        border(c, 3, 15) +
        title('Silk & Lace', 'script', 642, 151) +
        pair(bow(a, c), 163, 92, 0.97, 10) +
        mark(ribbon(c), 601, 640, 1.05, 0) +
        mark(bow(a, c), 596, 1134, 1.38, -9) +
        caption('TIED TOGETHER', 477, 29, 'modern') +
        repeat(7, (i) => pair(pearl, 100 + 31 * i, 1687, 0.72))
      )
    case 'paper':
      return (
        title('PROOF SHEET', 'bold', 545, 58, c, 79) +
        border(c, 2, 5) +
        txt('K - 01', 146, 80, 134, 27, 'mono') +
        barcode(907, 46, 205, 60, c) +
        numbers() +
        lineAcross(76, 1639, 1048, c) +
        caption('CONTACT   /   01 - 08', 518, 25, 'mono', c, 1696) +
        repeat(4, (i) => rect(894 + i * 54, 1671, 47, 47, ['#18b3ce', '#e25994', '#f1c937', c][i]))
      )
    case 'kitty':
      return (
        checks(46, '#fbf5e5', 0.39) +
        border(c, 5, 7, 12) +
        title('Kitty Cam', 'bubble', 642, 96) +
        pair(paw(c), 151, 100, 1.1, -21) +
        mark(faces(true), 600, 738, 1.39, 9) +
        mark(bow(a, c), 646, 675, 0.67, 10) +
        pair(heart(a, c), 97, 1250, 0.74, 23) +
        caption('meow!', 340, 83, 'pen') +
        pair(paw(c), 300, 1350, 0.75, -18)
      )
    case 'disco':
      return (
        fit(fade(0.38, grid(w, h, 49, 49, a, 3))) +
        border(a, 10, 3) +
        title('Disco Fever', 'retro', 665, 131) +
        pair(disco, 142, 121, 1.22, -17) +
        mark(disco, 600, 737, 1.47, 15) +
        scatter(glints(milk), [
          [71, 594, 1.26],
          [1114, 685, 1.27],
          [192, 1260, 1.22],
          [989, 1210, 1.14],
        ]) +
        caption('ALL NIGHT LONG', 583, 46, 'heavy')
      )
    case 'lagoon':
      return (
        fit(
          gradient('water', ['#dafcee', '#79d4d1', '#73bad8', '#d2daff'], true) +
            rect(0, 0, w, h, 'url(#water)'),
        ) +
        border(milk, 9, 3) +
        title('Mermaid', 'script', 420, 115) +
        scatter(shell('#facdca', c), [
          [57, 179, 0.81, -25],
          [516, 630, 1.11, 26],
          [69, 1100, 0.92, -21],
        ]) +
        twice(
          repeat(12, (i) =>
            group(21, 212 + i * 126, dot(0, 0, 13, 'none', milk, 3) + dot(3, -5, 3, milk)),
          ),
        ) +
        caption('under the sea', 340, 61, 'pen') +
        pair(star('#f2b890', c), 89, 1668, 0.57, -20)
      )
    case 'ballet':
      return (
        dots(33, 2.8, '#d199b0') +
        lace(milk) +
        border(milk, 18, 8) +
        border(c, 3, 16, 5) +
        title('Ballet Club', 'script', 632, 137) +
        pair(bow(a, c), 171, 95, 0.9, 8) +
        mark(ribbon(c), 600, 733, 1.23, -7) +
        pair(heart(c), 180, 1357, 0.29) +
        caption('PAS  DE  DEUX', 495, 29, 'modern')
      )
    case 'berry':
      return (
        checks(34, '#ed5671', 0.15) +
        border(milk, 16, 6) +
        border(c, 4, 11, 9) +
        title('Strawberry', 'retro', 427, 108) +
        scatter(berry, [
          [61, 161, 1, -18],
          [534, 630, 1.32, 19],
          [53, 1128, 0.96, -36],
          [528, 1591, 1.2, 34],
        ]) +
        flowers([
          [513, 153, 0.48, -15, milk],
          [56, 652, 0.84, 6, milk],
          [490, 625, 0.52, 12, milk],
          [528, 1118, 0.68, 36, milk],
          [72, 1587, 0.89, 12, milk],
        ]) +
        caption('MILK CLUB', 271, 37, 'bold')
      )
    case 'orbit':
      return (
        fit(
          gradient('sky', ['#211845', '#553d93', '#463784', '#27204f'], true) +
            fade(0.9, rect(0, 0, w, h, 'url(#sky)')) +
            repeat(160, (i) => dot((i * 191) % 1199, (i * i * 71) % 1799, (i % 4) + 1, milk)),
        ) +
        border(a, 4, 9, 8) +
        title('Soft Orbit', 'modern', 554, 97) +
        mark(planet('#d7a8ef', milk), 172, 102, 1.06, -23) +
        mark(moon('#f9df92'), 1013, 106, 1.06, -27) +
        sparkles(milk) +
        mark(planet('#969be9', milk), 600, 657, 1.21, -21) +
        mark(glints('#ffdd98'), 587, 1153, 0.86) +
        caption('AROUND THE SUN', 507, 30) +
        pair(shine(milk), 260, 1680, 0.47)
      )
    case 'journal':
      return (
        fit(fade(0.24, grid(w, h, 56, 51, blue, 2))) +
        book +
        title('Dear Diary', 'pen', 523, 120, c, 90) +
        tape(146, 259, -36, '#de5d4d') +
        tape(1072, 153, 24, '#6b81b7') +
        tape(605, 1000, -7, '#e67780') +
        tape(1070, 1535, -36, '#e5b94b') +
        scatter(heart('none', a), [
          [980, 89, 1.2, 14],
          [1063, 67, 0.55, -4],
          [124, 1517, 0.94, 11],
        ]) +
        mark(cherry, 613, 971, 1.48, 13) +
        mark(star(yellow, c), 91, 974, 1.35, -16) +
        caption('a day to remember', 682, 93, 'pen', c, 1671) +
        line('M330 1732Q626 1704 877 1728', a, 5)
      )
    case 'seoul':
      return (
        signs +
        border('#797066', 2, 4) +
        title('KLIK   400', 'bold', 312, 46, a) +
        repeat(4, (i) =>
          txt('K  4 0 0      >      0' + (i + 1) + ' A', m, 489 + 385 * i, 238, 17, 'mono'),
        ) +
        caption('SEOUL   /   35 mm', 339, 25, 'mono', c, 1712)
      )
    case 'pearl':
      return (
        fade(0.46, edge(28, 2)) +
        border(c, 5, 9) +
        title('My Valentine', 'script', 745, 134) +
        pair(rose, 133, 115, 0.9, -19) +
        // Place the string of pearls directly on the silhouette.
        '<path transform="translate(45,180) scale(1110 1090)" fill="none" stroke="#fff4cf" stroke-width=".022" stroke-dasharray=".001 .039" d="' +
        first.mask +
        '"/>' +
        mark(bow(a, c), 600, 1233, 1.62, -6) +
        corners(shine(milk), 75, 239, 0.54) +
        caption('KEEP ME CLOSE', 460, 28, 'modern', c, 1392)
      )
    case 'lime':
      return (
        fit(pattern('tile', 84, 84, rect(0, 0, 42, 42, blue) + rect(42, 42, 42, 42, blue), g)) +
        rect(106, 33, 988, 134, paper, c, 5, 63) +
        title('Limonata', 'retro', 646, 110) +
        border(paper, 20, 7) +
        corners(lemon, 108, 186, 1.69) +
        pair(branch(green, yellow), 200, 115, 0.54, 72) +
        rect(184, 1608, 832, 137, paper, c, 5, 70) +
        caption('AMALFI   /   ESTATE', 572, 37, 'mono', c, 1674) +
        mark(lemon, 600, 881, 1.36, 16)
      )
    case 'pixel': {
      const p = ['0110110', '1221221', '1322221', '1222221', '0122210', '0012100', '0001000']
        .map((row, j) =>
          [...row]
            .map((d, i) =>
              d === '0'
                ? ''
                : rect(i * 15 - 52, j * 15 - 52, 15, 15, [paper, c, '#ff2d65', 'white'][+d]),
            )
            .join(''),
        )
        .join('')
      return (
        fit(fade(0.2, grid(w, h, 34, 34, a))) +
        border(milk, 12, 4) +
        border(c, 6, 10) +
        mark(word('LOVE ARCADE', 6, 7, 739, 73, c, 'pixel'), 600, 79) +
        title('LOVE ARCADE', 'pixel', 739, 73, milk) +
        pair(p, 150, 80, 0.87) +
        repeat(3, (i) => mark(p, 600, 520 + 374 * i, 0.78)) +
        caption('PLAYER 1  +  PLAYER 2', 646, 32, 'pixel') +
        pair(star(yellow, c), 132, 1657, 0.65)
      )
    }
    case 'press':
      return (
        title('Sunday Press', 'gothic', 983, 117, c, 75) +
        lineAcross(69, 141, 1062, c, 5) +
        lineAcross(69, 150, 1062) +
        border(c, 3, 6) +
        caption('A  DAY  TO  REMEMBER', 1040, 72, 'tall', c, 1327) +
        lineAcross(72, 1385, 1056) +
        caption('WEEKEND  EDITION      /      NO.  001      /      KLIK!', 930, 18, 'mono', c, 1414)
      )
    case 'tulip':
      return (
        checks(44, '#ed924c', 0.15) +
        border(milk, 16, 6) +
        border(c, 3, 13) +
        title('Tulip Fields', 'serif', 605, 100) +
        pair(tulip(a), 174, 96, 0.8, -23) +
        scatter(tulip(a), [
          [70, 638, 0.94, -16],
          [1120, 1090, 1.04, 14],
          [606, 654, 0.87, 18],
          [88, 1560, 1.1, -21],
        ]) +
        caption('freshly picked', 518, 93, 'pen') +
        repeat(4, (i) => pair(tulip(i % 2 ? a : '#f6ab2d'), 74 + i * 64, 1694, 0.62, i * 8 - 11))
      )
    case 'cloud':
      return (
        fit(gradient('sky', ['#88b8fa', '#d9edf9', '#f8dced'], true) + rect(0, 0, w, h, 'url(#sky)')) +
        border(milk, 9, 2) +
        word('Cloud Nine', 600, 100, 636, 91, milk, 'bubble', 0, '#6a98cc', 6) +
        scatter(cloud, [
          [130, 139, 1.46],
          [1104, 132, 1.5],
          [598, 759, 1.42],
          [123, 695, 1.22],
          [1060, 1267, 2],
          [148, 1282, 1.97],
        ]) +
        corners(star(yellow, '#c47836'), 172, 86, 0.65) +
        scatter(glints(c), [
          [78, 664, 0.72],
          [1080, 741, 0.97],
          [578, 303, 0.78, -22],
          [316, 1350, 0.68],
        ]) +
        caption('up in the sky', 491, 83, 'pen')
      )
    case 'noir':
      return (
        border(c, 1.8, 8) +
        edge(30, 2) +
        title('NOIR', 'modern', 417, 105) +
        txt('K L I K', 174, 95, 134, 24, 'mono') +
        txt('N o .  0 1', 1014, 95, 144, 24, 'mono') +
        caption('PORTRAIT SERIES', 396, 24, 'mono') +
        lineAcross(82, 1354, 249) +
        lineAcross(869, 1354, 249)
      )
    case 'bear':
      return (
        checks(48, '#9a5427', 0.15) +
        book +
        title('Honey Bear', 'bubble', 446, 91) +
        scatter(faces(), [
          [54, 628, 0.88, -26],
          [524, 1109, 1.09, 28],
          [144, 1655, 0.92, -4],
        ]) +
        scatter(paw(c), [
          [535, 160, 0.75, 17],
          [87, 1110, 0.8, -18],
          [528, 1611, 0.78, 24],
        ]) +
        caption('beary happy', 250, 62, 'pen', c, 1669).replace('translate(300 ', 'translate(353 ')
      )
    case 'garden':
      return (
        edge(26, 3) +
        edge(40, 1.8) +
        border(c, 7, 13) +
        twice(
          repeat(
            5,
            (i) =>
              mark(branch(c, a), 81, 268 + 194 * i, 1, 6 * i - 15) +
              mark(petal(i % 2 ? '#f6b6c3' : milk, 5, yellow, c), 78, 327 + 184 * i, 0.74, 17 * i),
          ),
        ) +
        pair(rose, 185, 203, 1.33, 15) +
        pair(branch(c, a), 289, 138, 1.1, 46) +
        pair(butterfly(a, c), 242, 1245, 1.22, -16) +
        monogram('Secret Garden')
      )
    case 'speed':
      return (
        fit(
          pattern(
            'check',
            92,
            92,
            rect(0, 0, 46, 46, a) +
              rect(46, 46, 46, 46, a) +
              rect(0, 46, 46, 46, milk) +
              rect(46, 0, 46, 46, milk),
            g,
          ),
        ) +
        rect(0, 0, w, 165, paper) +
        rect(0, 1645, w, 155, paper) +
        border(paper, 13, 4) +
        '<g transform="translate(19 0) skewX(-13)">' +
        title('PIT STOP', 'heavy', 792, 119) +
        '</g>' +
        numbers(a) +
        caption('RACING CLUB   /   01', 703, 37, 'bold', milk, 1704)
      )
    case 'coast':
      return (
        fit(pattern('stripe', 106, 106, rect(0, 0, 53, 106, '#94bad0'), g)) +
        book +
        rect(168, 20, 864, 127, paper, c, 4, 64) +
        title('Riviera', 'script', 509, 101, c, 83) +
        rect(0, 1617, w, 183, paper) +
        caption('CÔTE  D’AZUR', 553, 44, 'modern', c, 1687) +
        scatter(shell('#f8d0ab', c), [
          [90, 184, 1.16, -25],
          [1091, 930, 1.31, 20],
          [219, 1685, 0.73, -16],
        ]) +
        mark(around(20, line('M0 54V87', a, 8)) + dot(0, 0, 41, a), 602, 983, 1.1, 15) +
        tape(133, 1532, 40, '#db794f')
      )
    case 'fairy':
      return (
        dots(44, 3, a) +
        border(c, 4, 8, 21) +
        border(milk, 10, 1) +
        title('Fairy Dust', 'script', 686, 144) +
        pair(butterfly('#b581cf', c), 170, 117, 1.02, -18) +
        sparkles(milk) +
        mark(butterfly('#ad7ad7', c), 611, 879, 1.31, -12) +
        monogram('enchanted')
      )
    case 'stamps':
      return (
        twice(repeat(26, (i) => mark(rect(-23, -12, 48, 25, i % 2 ? c : a), 28, 46 + i * 56, 1, -35))) +
        border(c, 3, 6) +
        title('Love Mail', 'type', 613, 101) +
        pair(heart(c), 207, 96, 0.68, -14) +
        mark(
          rect(-97, -60, 194, 120, milk, a, 6) +
            line('M-95 -57L0 12 95 -57M-94 56L-25 0M95 56L25 0', a, 5) +
            heart(red),
          590,
          728,
          1,
          -10,
        ) +
        caption('PAR AVION', 385, 36, 'mono', a) +
        pair(line('M-101 0H101M-101 8H101', c), 202, 1359)
      )
    case 'soda':
      return (
        fit(pattern('stripe', 64, 64, rect(0, 0, 32, 64, milk), g)) +
        border(c, 6, 5) +
        rect(0, 0, w, 106, a) +
        rect(0, 1651, w, 149, a) +
        title('SODA POP', 'heavy', 422, 65, milk, 55) +
        mark(cherry, 470, 865, 1.04, -22) +
        mark(cherry, 70, 1286, 1.03, 11) +
        caption('extra fizzy!', 339, 73, 'retro', milk, 1707)
      )
    case 'daisy':
      return (
        title('Daisy Chain', 'retro', 595, 112) +
        border(c, 5, 6) +
        pair(petal(milk, 10, a), 127, 91, 1.07, 4) +
        scatter(petal(milk, 10, a), [
          [74, 516, 1.26],
          [599, 515, 0.78],
          [1123, 886, 1.43],
          [75, 1262, 1.03],
          [608, 1263, 1.45],
          [1113, 1620, 1.29],
        ]) +
        caption('good things grow', 633, 82, 'pen')
      )
    case 'school':
      return (
        edge(24, 5) +
        edge(36, 1.5) +
        border(c, 9, 3) +
        title('YEARBOOK', 'tall', 780, 116) +
        pair(star(a), 141, 104, 0.73) +
        caption('CLASS OF KLIK!', 603, 46, 'bold') +
        numbers()
      )
    case 'wish':
      return (
        dots(40, 3, a) +
        confetti +
        border(milk, 20, 7) +
        title('Make a wish', 'script', 737, 148) +
        mark(cake, 600, 1303, 1.44) +
        pair(star(a, c), 174, 133, 0.89, 17) +
        caption('HAPPY BIRTHDAY', 547, 28, 'bold', c, 1414)
      )
    case 'muse':
      return (
        title('MUSE', 'modern', 1090, 155, c, 94) +
        lineAcross(72, 1280, 1056) +
        txt('THE PORTRAIT ISSUE', 466, 1340, 773, 63, 'tall', c, 40) +
        barcode(922, 1312, 198, 67, c) +
        txt('VOL. 01    EDITION LIMITÉE', 352, 1410, 537, 24, 'mono', a)
      )
    case 'moon':
      return (
        edge(26, 5) +
        edge(44, 2) +
        border(c, 5, 15) +
        twice(
          repeat(8, (i) => mark(shine(c), 77, 294 + i * 118, 0.39)) +
            mark(
              around(24, line('M0 -69V-98', c, 3)) + dot(0, 0, 50, 'none', c) + shine(c),
              189,
              174,
              0.95,
            ),
        ) +
        mark(moon(c), 610, 95, 0.93, 27) +
        pair(shine(a), 336, 143, 0.64) +
        pair(glints(c), 144, 1168, 1.26, -13) +
        caption('THE MOON', 560, 78, 'modern', c, 1328) +
        pair(line('M-71 0H71', c, 2) + group(0, 0, shine(c), 0.41), 184, 1328)
      )
    case 'sakura':
      return (
        border(c, 2, 6) +
        title('Sakura', 'script', 393, 114) +
        twice(line('M16 133Q47 378 10 550T24 993Q31 1236 14 1655', c, 4)) +
        scatter(petal('#ffb7c7', 5, '#ffdf6d', c), [
          [46, 175, 0.79],
          [514, 605, 1.3, 18],
          [565, 670, 0.72],
          [39, 1102, 1.19],
          [99, 1140, 0.66, 5],
          [516, 1564, 0.92, 17],
        ]) +
        scatter(leaf(a), [
          [27, 624, 0.6, 33],
          [495, 606, 0.45, -73],
          [558, 1135, 0.5, -45],
          [92, 1642, 0.7, -47],
        ]) +
        caption('spring in bloom', 372, 62, 'pen')
      )
    case 'wave':
      return (
        fit(pattern('waves', 132, 42, line('M-33 22Q0 -9 33 22T99 22T165 22', c, 9), g)) +
        rect(135, 9, 930, 180, a, c, 5, 88) +
        title('Island Time', 'retro', 694, 128) +
        border(a, 18, 6) +
        mark(around(16, line('M0 65V85', c, 8)) + dot(0, 0, 56, a, c, 5), 602, 886, 1.28, -8) +
        rect(0, 1604, w, 196, a) +
        caption('TAKE IT EASY', 704, 62, 'heavy', c, 1683) +
        pair(petal('#ff7959', 6, c, c), 132, 1672, 1.12)
      )
    case 'rosette':
      return (
        lace(c) +
        border(c, 4, 11) +
        title('Rose Garden', 'script', 571, 119) +
        pair(branch(green, c), 178, 222, 1.49, 42) +
        pair(rose, 157, 197, 1.28, 10) +
        pair(rose, 238, 139, 0.66, -12) +
        pair(branch(green, c), 351, 1115, 1.54, -38) +
        pair(rose, 310, 1121, 1.53, 14) +
        pair(rose, 216, 1030, 1.1, -7) +
        pair(rose, 403, 1200, 0.85, 5) +
        mark(bow('#f2a4b3', c), 605, 1242, 1.23) +
        caption('WITH  ALL  MY  LOVE', 609, 34, 'modern', c, 1387)
      )
    case 'sketch':
      return (
        mark(
          line('M-60 3C-139 -105 7 -115 20 8C60 -128 180 -38 54 37L-9 63Q-37 57 -60 3', c, 6),
          609,
          81,
          0.84,
          4,
        ) +
        mark(txt('love!', 0, 0, 157, 73, 'pen'), 96, 420, 1, -13) +
        mark(txt('so cute', 0, 0, 232, 79, 'pen'), 1042, 1272, 1, -11) +
        scatter(heart('none', a), [
          [1013, 68, 0.6, 18],
          [1084, 120, 0.89, -14],
          [664, 785, 0.47, 14],
          [117, 1210, 0.81, -13],
          [170, 1150, 0.4, 6],
        ]) +
        scatter(petal('none', 6, 'none', c), [
          [599, 856, 1.56, -11],
          [65, 869, 1.18, 17],
          [1120, 524, 1.16, 22],
          [1044, 1678, 1.49, 9],
        ]) +
        mark(ribbon(a), 620, 1270, 0.65, 13) +
        mark(cherry, 91, 1666, 1.22) +
        line(
          'M120 1751Q225 1662 267 1702Q293 1728 250 1730Q256 1688 370 1710M796 1709Q930 1782 981 1665',
          c,
          5,
        ) +
        caption('just us!', 302, 83, 'pen', c, 1713)
      )
    case 'snack':
      return (
        checks(54, '#ff803c', 0.28) +
        book +
        title('Pudding Party', 'bubble', 759, 101) +
        pair(cherry, 134, 117, 0.92, 8) +
        mark(pudding, 600, 889, 1.62, -8) +
        pair(shine(c), 452, 884, 0.46) +
        pair(heart(a, c), 248, 1663, 0.8, 17) +
        caption('sugar rush!', 463, 86, 'brush')
      )
    case 'void':
      return (
        gradient('chrome', ['#eff6ff', '#63647f', '#fbfaff', '#898ba8', '#fff', '#9299af'], true) +
        border('url(#chrome)', 14, 6) +
        twice(repeat(17, (i) => dot(26, 144 + i * 94, 12, 'url(#chrome)'))) +
        title('CHROME', 'heavy', 474, 74, 'url(#chrome)') +
        scatter(shine('url(#chrome)'), [
          [62, 495, 1.17],
          [539, 879, 1.34],
          [57, 1258, 0.96],
        ]) +
        caption('CLUB 2000', 307, 37, 'bold', 'url(#chrome)', 1708)
      )
    case 'bloom':
      return (
        edge(21, 7) +
        edge(35, 1.8) +
        border(c, 3, 9) +
        border(c, 1.5, 15) +
        title('Porcelain', 'serif', 524, 105) +
        twice(repeat(10, (i) => group(50, 231 + i * 114, branch(c, c), 0.52, i % 2 ? 14 : -12))) +
        pair(branch(c, c), 179, 100, 1.03, 77) +
        pair(petal(a, 7, milk, c), 167, 111, 1.1) +
        mark(around(8, group(0, -23, leaf(c), 0.8)) + petal(a, 8, milk, c), 600, 734, 0.93) +
        caption('BLEU  DE  CHINE', 478, 30, 'modern') +
        pair(petal(c, 6, milk), 185, 1346, 0.82)
      )
    case 'jelly':
      return (
        dots(49, 2.5, a) +
        book +
        title('Butterfly Kiss', 'script', 688, 123, c, 88) +
        scatter(butterfly('#cc91ed', c), [
          [148, 166, 1.32, -20],
          [1039, 211, 0.83, 25],
          [605, 991, 1.42, 17],
          [121, 1438, 0.79, -24],
          [1067, 1516, 1.19, 18],
        ]) +
        sparkles('#a562ca') +
        caption('a little magic', 473, 94, 'pen')
      )
    case 'echo':
      return (
        lineAcross(35, 36, 530, c, 4) +
        title('AFTER HOURS', 'tall', 508, 85) +
        border(c, 2, 6) +
        repeat(3, (i) => txt('0' + (i + 1), 22, 398 + 482 * i, 28, 15, 'mono', a)) +
        caption('NIGHT SESSION', 393, 24, 'mono') +
        lineAcross(41, 1711, 518, a, 5)
      )
    case 'cake':
      return (
        confetti +
        title('Birthday Club', 'bubble', 703, 103) +
        border(c, 4, 8) +
        pair(cake, 142, 106, 0.89, -10) +
        mark(cake, 595, 883, 1.29, 8) +
        pair(bow('#f88387', c), 86, 1261, 0.8, 18) +
        mark(star(yellow, c), 590, 515, 0.88) +
        caption('happy birthday!', 550, 90, 'brush')
      )
    case 'vows':
      return (
        edge(28, 3, a) +
        edge(42, 1, a) +
        border(a, 4, 9) +
        border(a, 1, 17) +
        title('Forever Yours', 'script', 683, 134) +
        pair(branch(a, c), 168, 113, 0.89, 52) +
        mark(
          dot(-33, 0, 49, 'none', a, 9) + dot(33, 0, 49, 'none', a, 9) + group(56, -51, shine(a), 0.45),
          600,
          883,
          1,
          -19,
        ) +
        caption('TO  HAVE  AND  TO  HOLD', 541, 30, 'modern') +
        pair(leaf(a), 223, 1676, 0.78, 73)
      )
    case 'wild':
      return (
        checks(26, '#607648', 0.12) +
        border(c, 3, 7) +
        title('Meadow', 'serif', 359, 78) +
        twice(repeat(8, (i) => group(22, 204 + i * 198, branch(green, a), 0.84, i % 2 ? -6 : 6))) +
        scatter(petal('#faf5da', 8, '#ffa826', c), [
          [69, 92, 0.71],
          [545, 469, 1.02],
          [58, 867, 0.81],
          [532, 1245, 0.73],
          [65, 1611, 0.98],
        ]) +
        caption('wild at heart', 346, 66, 'pen', c, 1692)
      )
    case 'radio':
      return (
        edge(21, 4) +
        title('SIDE A', 'heavy', 422, 103) +
        pair(record, 165, 101, 1.05) +
        border(c, 6, 3) +
        repeat(4, (i) => lineAcross(42, 1650 + i * 23, 1116, [a, '#e68d36', '#338580', c][i], 17)) +
        rect(359, 1615, 482, 133, paper, c, 4, 11) +
        caption('STEREO', 347, 55, 'bold', c, 1679)
      )
    case 'magic':
      return (
        scatter(glints(milk), [
          [67, 64, 1.05],
          [1018, 45, 0.61],
          [596, 435, 1.33],
          [83, 1094, 0.91],
          [1126, 1404, 0.76],
          [219, 1690, 0.62],
        ]) +
        mark(moon(c), 610, 857, 1.51, -21) +
        mark(planet(a, milk), 72, 655, 0.96, -29) +
        line('M678 0V79M1105 0V45M1141 0V146', c, 5) +
        scatter(star('#fff690', c), [
          [678, 82, 0.59],
          [1105, 48, 0.43],
          [1141, 151, 0.56],
        ]) +
        caption('Magic Hour', 606, 105, 'script', c, 1689) +
        pair(shine(a), 985, 1678, 0.77)
      )
    case 'poster':
      return (
        border(c, 11, 3) +
        title('BLOCK PARTY', 'heavy', 1114, 137) +
        mark(
          around(13, path('M-24 -63L0 -111L24 -63Z', a)) +
            dot(0, 0, 69, a) +
            word('WOW!', 0, 0, 111, 41, milk, 'bold'),
          602,
          739,
          1,
          -14,
        ) +
        lineAcross(78, 1318, 1046, c, 10) +
        caption('GOOD TIMES ONLY', 933, 68, 'bold', c, 1394)
      )
    case 'date':
      return (
        dots(48, 3, a) +
        border(c, 5, 7, 11) +
        title('Date Night', 'retro', 434, 109) +
        scatter(heart(red, c), [
          [60, 641, 1.2, -19],
          [531, 1125, 1.12, 18],
          [69, 1589, 0.7, -21],
        ]) +
        scatter(glints(milk), [
          [536, 155, 0.87],
          [478, 655, 0.81],
          [96, 1113, 0.62],
          [532, 1583, 0.89],
        ]) +
        caption('X O X O', 278, 52, 'modern')
      )
    default:
      throw Error('No artwork for ' + id)
  }
}
