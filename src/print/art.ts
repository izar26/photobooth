import { stickerNames } from '../editor/packs'
import { layout, type Layout } from './layout'

const ink = '#583325'
const shapes = {
  flower:
    '<path fill="#fff7ea" d="M-8-15C-34-49 10-53 6-17C21-47 47-24 17-7C57-13 44 26 16 7C42 33 5 48 7 17C-4 51-32 32-11 14C-45 32-52-9-18-4C-48-17-25-40-8-15Z"/><circle r="10" fill="#ffd56a"/>',
  heart: '<path fill="#f4bcdb" d="M1 33Q-47 6-34-14Q-20-36 1-11C25-60 66-15 1 33Z"/>',
  star: '<path fill="#ffd164" d="M0-43Q3-6 29-3Q5 0 0 38Q-2 1-30 0Q-4-7 0-43Z"/>',
  cherry:
    '<path d="M-18 8Q4-17 0-40Q8-9 24 0"/><path fill="#97b76b" d="M1-36Q14-60 39-48Q26-30 1-36Z"/><g fill="#f07278"><circle cx="-23" cy="18" r="18"/><circle cx="25" cy="12" r="17"/></g><path stroke="white" d="M-34 18q0-7 7-9M16 12q0-5 5-6"/>',
  bow: '<path fill="#efafc2" d="M-4 0C-80-80-60 44-5 7L-30 45L-10 36L-6 50L0 8L15 49L22 33L40 37L7 4C70 34 69-64 5 0Z"/><circle r="8" fill="#fbccd4"/>',
  smile: '<circle r="39" fill="#ffe57c"/><path d="M-12-14v11m21-11v11M-20 11Q0 37 20 9"/>',
}
function svg(w: number, h: number, inside: string) {
  return (
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" stroke="${ink}" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${inside}</svg>`,
    )
  )
}
function stamp(key: keyof typeof shapes, x: number, y: number, angle = 0, k = 1) {
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${k})">${shapes[key]}</g>`
}
export const stickers = Object.fromEntries(
  Object.keys(shapes).map((k) => [k, svg(120, 120, stamp(k as keyof typeof shapes, 60, 60))]),
)
for (const key of Object.keys(stickerNames)) stickers[key] ??= '/stickers/' + key + '.svg'
export function artwork(theme: string, id: Layout) {
  const { width: w, height: h, slots } = layout(id),
    mid = w / 2
  let content = ''
  if (theme === 'mono') {
    content =
      slots
        .map(
          (s) =>
            `<rect x="${s.x - 2}" y="${s.y - 2}" width="${s.w + 4}" height="${s.h + 4}" stroke="#222" stroke-width="2"/>`,
        )
        .join('') + `<path d="M22 1698H${w - 22}" stroke="#222" stroke-width="2"/>`
  } else if (theme === 'cherry') {
    content =
      Array.from(
        { length: 4 },
        (_, i) => `<path stroke="#bb7683" stroke-width="1.5" d="M0 ${1692 + i * 30}H${w}"/>`,
      ).join('') +
      stamp('bow', 56, 40, -22, 1.3) +
      stamp('cherry', w - 52, 433, 18, 1.45) +
      stamp('bow', id === 'sheet' ? mid : 42, 850, 11, 1.3) +
      stamp('heart', w - 43, 1270, -23) +
      stamp('cherry', 67, 1702, -14, 1.55) +
      stamp('heart', w - 47, 1709, 12, 0.7)
  } else {
    content =
      stamp('flower', 55, 52, -15, 1.55) +
      stamp('star', w - 56, 80, 9, 1.1) +
      stamp('star', w - 100, 124, 0, 0.5) +
      stamp('heart', 33, 436, -19, 0.89) +
      stamp('cherry', id === 'sheet' ? mid : w - 54, 845, 10, 1.5) +
      stamp('flower', w - 54, 1260, 12, 1.44) +
      stamp('star', 47, 1582, -9, 0.75) +
      stamp('heart', w - 60, 1665, 19) +
      `<path stroke-width="5" transform="translate(${mid} 1708)" d="M-161 2Q-82 28 0 4C56-17 20-42 0-13C-28-39-44-6 1 4Q80 24 160 0"/>`
  }
  return svg(w, h, content)
}

// Two self-contained tickets. Geometry is shared with the camera and exporter.
export function ticketArt() {
  const { slots } = layout('ticket')
  return svg(
    1200,
    1800,
    [10, 600]
      .map((x, j) => {
        const holes = Array.from({ length: 20 }, (_, i) =>
          [22, 568]
            .map((cx) => `<circle cx="${cx}" cy="${112 + 82 * i}" r="19" fill="#691419"/>`)
            .join(''),
        ).join('')
        const rails = slots
          .slice(0, 4)
          .map(
            (s) =>
              `<rect x="64" y="${s.y - 3}" width="462" height="288" fill="none" stroke="#691419" stroke-width="6"/>`,
          )
          .join('')
        return `<g transform="translate(${x},0)" stroke="none" fill="#691419">
 <path fill="#fff6e6" fill-rule="evenodd" d="M56 36H534Q534 76 568 76V1724Q534 1724 534 1764H56Q56 1724 22 1724V76Q56 76 56 36Z ${slots
   .slice(0, 4)
   .map((s) => 'M67 ' + s.y + 'h456v282H67Z')
   .join(' ')}"/>
 ${holes}<path d="M90 58H500Q500 93 542 93V1707Q500 1707 500 1742H90Q90 1707 48 1707V93Q90 93 90 58ZM48 202H542M48 268H542M48 1500H542M48 1564H542" stroke="#691419" stroke-width="5" fill="none"/>
 ${rails}
 <g text-anchor="middle" font-family="Georgia,serif">
 <text x="295" y="113" font-size="37">✦ ★ ✦</text>
 <text x="295" y="181" font-size="75" font-style="italic" font-weight="bold" textLength="450" lengthAdjust="spacingAndGlyphs">Theater Show</text>
 <text x="295" y="246" font-size="26" letter-spacing="3">ADMIT ONE  ✦  NO. 0${j + 1}</text>
 <text x="295" y="1541" font-size="23" letter-spacing="2">★  SAVE THE MOMENT  ★</text>
 <text x="295" y="1670" font-size="106" font-weight="bold" font-style="italic">klik!</text>
 </g></g>`
      })
      .join(''),
  )
}

export function postcardArt() {
  return svg(
    1200,
    1500,
    `
 <g transform="rotate(-4 600 660)">
 <path d="M90 593 C90 -86 1110 -86 1110 593 V1235 H90 Z" stroke="#355746" stroke-width="6"/>
 </g>
 ${stamp('star', 150, 258, 5, 2.4)}${stamp('star', 92, 329, 12, 0.85)}
 ${stamp('flower', 1043, 250, 22, 2.2)}${stamp('flower', 160, 1179, -18, 1.8)}
 <text x="600" y="1378" text-anchor="middle" fill="#355746" stroke="none" font-family="Georgia,serif" font-size="96" font-weight="bold" font-style="italic">With love, klik!</text>`,
  )
}
export function ribbonArt() {
  return svg(
    1200,
    1800,
    `
 ${stamp('bow', 600, 438, -8, 1.65)}${stamp('heart', 110, 842, -9, 1.22)}${stamp('star', 1120, 850, 7, 1.5)}
 <path d="M40 1682H312M888 1682H1160" stroke="#b74759" stroke-dasharray="12 14"/>
 <text x="600" y="1715" text-anchor="middle" fill="#9e2943" stroke="none" font-family="Georgia,serif" font-size="87" font-style="italic" font-weight="bold">Sweet days</text>`,
  )
}
