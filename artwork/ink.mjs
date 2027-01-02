// Vector drawing primitives used only at build time. Lettering is outlined so the
// preview, canvas export and offline SVG all use exactly the same glyphs.
import { openSync } from 'fontkit'
const families = {
  script: 'great-vibes',
  serif: 'dm-serif-display',
  modern: 'bodoni-moda',
  retro: 'lobster',
  bubble: 'bagel-fat-one',
  tall: 'barlow-condensed',
  mono: 'space-mono',
  heavy: 'black-han-sans',
  type: 'special-elite',
  deco: 'limelight',
  brush: 'pacifico',
  gothic: 'unifrakturmaguntia',
  pixel: 'press-start-2p',
  bold: 'archivo-black',
  pen: 'caveat',
}
const cache = new Map()
const round = (x) => Math.round(x * 10000) / 10000
export function word(text, x, y, w, h, fill, face = 'serif', spacing = 0, stroke = 'none', weight = 0) {
  const family = families[face],
    size = { tall: 800, pen: 700, modern: 600 }[face] ?? 400
  if (!cache.has(face))
    cache.set(
      face,
      openSync(
        'node_modules/@fontsource/' + family + '/files/' + family + '-latin-' + size + '-normal.woff2',
      ),
    )
  const run = cache.get(face).layout(text)
  let dx = 0
  const body = run.glyphs
    .map((g, j) => {
      const p = run.positions[j]
      if (!g.id) throw Error('Missing glyph in ' + text + ' ' + face)
      const path = g.path.toSVG()
      const out = path
        ? '<path transform="translate(' +
          round(dx + p.xOffset) +
          ' ' +
          round(p.yOffset) +
          ')" d="' +
          path +
          '"/>'
        : ''
      dx += p.xAdvance + spacing
      return out
    })
    .join('')
  const { minX, maxX, minY, maxY } = run.bbox
  const sx = w / (maxX - minX + spacing * (run.glyphs.length - 1)),
    sy = Math.min(h / (maxY - minY), sx * 1.5)
  const scaleX = Math.min(sx, sy * 1.6)
  return (
    '<g transform="translate(' +
    x +
    ' ' +
    y +
    ') scale(' +
    round(scaleX) +
    ' ' +
    round(-sy) +
    ') translate(' +
    round(-(minX + maxX + spacing * (run.glyphs.length - 1)) / 2) +
    ' ' +
    round(-(minY + maxY) / 2) +
    ')" fill="' +
    fill +
    '" stroke="' +
    stroke +
    '" stroke-width="' +
    round(weight / scaleX) +
    '" paint-order="stroke">' +
    body +
    '</g>'
  )
}
export const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
export const group = (x, y, body, k = 1, a = 0) =>
  '<g transform="translate(' + x + ' ' + y + ') rotate(' + a + ') scale(' + k + ')">' + body + '</g>'
export const path = (d, c = 'none', s = 'none', v = 3) =>
  '<path d="' + d + '" fill="' + c + '" stroke="' + s + '" stroke-width="' + v + '"/>'
export const rect = (x, y, w, h, c = 'none', s = 'none', v = 3, r = 0) =>
  '<rect x="' +
  x +
  '" y="' +
  y +
  '" width="' +
  w +
  '" height="' +
  h +
  '" rx="' +
  r +
  '" fill="' +
  c +
  '" stroke="' +
  s +
  '" stroke-width="' +
  v +
  '"/>'
export const dot = (x, y, r, c, s = 'none', v = 3) =>
  '<circle cx="' +
  x +
  '" cy="' +
  y +
  '" r="' +
  r +
  '" fill="' +
  c +
  '" stroke="' +
  s +
  '" stroke-width="' +
  v +
  '"/>'
export const fade = (opacity, body) => '<g opacity="' + opacity + '">' + body + '</g>'
export const line = (d, c, v = 3) => path(d, 'none', c, v)
export const grid = (w, h, x, y, c, v = 2) =>
  repeat(Math.ceil(w / x), (i) => line('M' + x * i + ' 0V' + h, c, v)) +
  repeat(Math.ceil(h / y), (i) => line('M0 ' + i * y + 'H' + w, c, v))
export const around = (n, body) => repeat(n, (i) => group(0, 0, body, 1, round((i * 360) / n)))
export const scatter = (body, points) => points.map(([x, y, k, a]) => group(x, y, body, k, a)).join('')
export const pattern = (id, w, h, body, bounds) =>
  '<defs><pattern id="' +
  id +
  '" patternUnits="userSpaceOnUse" width="' +
  w +
  '" height="' +
  h +
  '">' +
  body +
  '</pattern></defs>' +
  rect(0, 0, bounds.width, bounds.height, 'url(#' + id + ')')
export function outline(g, c, v = 4, pad = 0, r = 0) {
  return g.slots
    .map(({ x, y, w, h, angle, mask }) => {
      const a = w / 2 + pad,
        b = h / 2 + pad
      return group(
        x + w / 2,
        y + h / 2,
        mask
          ? '<path d="' +
              mask +
              '" transform="translate(' +
              -a +
              ' ' +
              -b +
              ') scale(' +
              2 * a +
              ' ' +
              2 * b +
              ')" stroke="' +
              c +
              '" stroke-width="' +
              v +
              '" vector-effect="non-scaling-stroke" fill="none"/>'
          : rect(-a, -b, 2 * a, 2 * b, 'none', c, v, r),
        1,
        angle,
      )
    })
    .join('')
}
export function barcode(x, y, w, h, c) {
  let i = 0,
    bars = ''
  while (i < w - 8) {
    const b = 2 + ((i * 7 + 13) % 5)
    bars += rect(x + i, y, b, h, c)
    i += b + 3 + (i % 5)
  }
  return bars
}
export function gradient(id, colors, vertical = false) {
  return (
    '<defs><linearGradient id="' +
    id +
    '" x2="' +
    (vertical ? 0 : 1) +
    '" y2="1">' +
    colors
      .map((c, i) => '<stop offset="' + i / (colors.length - 1) + '" stop-color="' + c + '"/>')
      .join('') +
    '</linearGradient></defs>'
  )
}
