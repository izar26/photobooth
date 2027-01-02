import { word, group, path, dot, line, rect, repeat, barcode, fade, around } from './ink.mjs'
import { star, shine, heart, moon, rose, glints } from './motifs.mjs'

// Local coordinates for one 590px stub. Do not repeat or transpose the actual photos.
export function ticket(id, g, paper, pale, accent) {
  const reversed = id === 'amour' || id === 'lucky'
  const stock = reversed ? pale : paper,
    ink = reversed ? paper : pale
  const rails = g.slots
    .slice(0, 4)
    .map(({ y }) => rect(64, y - 3, 462, 288, 'none', ink, 4, 3))
    .join('')
  const width = 546
  let body = path(
    'M55 34H535Q535 72 568 72V1724Q535 1724 535 1764H55Q55 1724 22 1724V72Q55 72 55 34Z',
    reversed ? stock : 'none',
    ink,
    5,
  )
  if (reversed) body = '<g mask="url(#holes)">' + body + '</g>'
  body += rect(46, 71, 498, 1653, 'none', ink, 2, 21) + rails
  const txt = (t, y, w, h, f = 'mono', c = ink, space = 0) => word(t, 295, y, w, h, c, f, space)
  const rule = (y, v = 3) => line('M48 ' + y + 'h494', ink, v)
  const side = (item, y, k = 1) => group(100, y, item, k) + group(490, y, item, k)
  const sides = (fn) => repeat(2, (i) => group(i === 0 ? 22 : 22 + width, 0, fn(i)))
  const seal = (shape) =>
    group(295, 1605, dot(0, 0, 75, 'none', ink, 3) + around(32, line('M0 -67V-58', ink, 3)) + shape)
  if (id === 'midnight') {
    body +=
      rule(201) +
      group(111, 137, moon(ink), 0.85, -21) +
      word('MIDNIGHT', 344, 132, 325, 65, ink, 'tall', 50) +
      txt('NIGHT TRAIN   /   1ST CLASS', 238, 434, 21, 'mono', ink, 40) +
      rule(1492) +
      txt('SEOUL    >    BUSAN', 1542, 426, 48, 'bold') +
      barcode(114, 1597, 362, 59, ink) +
      sides(() => repeat(27, (i) => rect(-6, i * 58 + 148, 12, 24, ink, 'none', 0, 5))) +
      repeat(4, (i) => group(295, 581 + i * 299, shine(accent), 0.19))
  } else if (id === 'amour') {
    body +=
      rule(199) +
      txt('Mon Amour', 140, 402, 109, 'script') +
      rule(265) +
      txt('A LOVE STORY', 233, 303, 25, 'modern', ink, 110) +
      side(heart(ink), 231, 0.28) +
      rule(1492) +
      rule(1549) +
      txt('FOREVER  AND  A  DAY', 1521, 364, 20, 'mono', ink, 55) +
      group(295, 1617, rose, 0.92, -12) +
      side(glints(ink), 1618, 0.48) +
      sides(() => repeat(22, (i) => dot(0, 122 + i * 74, 13, paper, ink, 2)))
  } else if (id === 'lucky') {
    const clover = around(4, group(0, -22, heart('#286148'), 0.63, 180))
    body +=
      txt('LUCKY', 138, 374, 95, 'heavy') +
      rule(206) +
      txt('GRAND  PRIZE  /  0777', 242, 409, 28, 'mono') +
      rule(1495) +
      seal(clover) +
      side(star(accent), 1605, 0.56) +
      sides(() => repeat(34, (i) => dot(0, 117 + i * 47, 9, paper)))
  } else if (id === 'van') {
    body +=
      rect(58, 83, 474, 122, accent, 'none', 0, 16) +
      txt('Sunset Motel', 147, 426, 101, 'retro') +
      txt('VACANCY', 246, 246, 22, 'bold', ink, 120) +
      side(shine(ink), 243, 0.42) +
      rule(1497) +
      group(
        295,
        1565,
        repeat(6, (i) => line('M-194 ' + i * 14 + 'h388', i % 2 === 0 ? accent : ink, 6)) +
          dot(0, 36, 73, stock) +
          dot(0, 36, 61, accent) +
          group(0, 36, shine(ink), 0.7),
      ) +
      sides(() => repeat(32, (i) => dot(0, 120 + i * 49, 6, ink)))
  } else {
    body +=
      rule(212, 5) +
      rule(220, 2) +
      txt('CINEMA', 153, 430, 80, 'deco') +
      txt('S C R E E N    0 1', 251, 278, 20) +
      side(star(ink), 247, 0.33) +
      rule(1500) +
      rule(1509, 2) +
      txt('ADMIT ONE', 1575, 394, 71, 'tall', ink, 30) +
      txt('LIMITED EDITION', 1651, 349, 22, 'mono', ink, 55) +
      sides(() => repeat(40, (i) => rect(-7, 115 + i * 39, 14, 25, ink, 'none', 0, 3)))
  }
  // Both stubs use matching details, including a clear space for an optional date.
  return (
    '<defs><mask id="holes" maskUnits="userSpaceOnUse" x="0" y="0" width="590" height="1800">' +
    rect(0, 0, 590, 1800, 'white') +
    g.slots
      .slice(0, 4)
      .map((s) => rect(67, s.y, 456, s.h, 'black'))
      .join('') +
    '</mask></defs><g id="stub" transform="translate(10 0)">' +
    body +
    '</g><use href="#stub" xlink:href="#stub" x="590"/>'
  )
}
