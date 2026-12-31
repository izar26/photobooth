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
