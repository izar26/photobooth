import { collection } from './collection'
import { owners } from './geometry'
import { layout, type Layout } from './layout'
import { artwork, stickers, ticketArt, postcardArt, ribbonArt } from './art'
export type Frame = {
  id: string
  name: string
  paper: string
  preview: string
  background?: string
  accent?: string
  dateInk?: string
  art: Partial<Record<Layout, string>>
}
export const frames: Frame[] = [
  ['lilac', 'Lilac Doodle', '#fffaf5', 'flower'],
  ['mono', 'Studio Mono', '#ffffff', 'star'],
  ['cherry', 'Cherry Note', '#fff1da', 'cherry'],
].map(([id, name, paper, key]) => ({
  id,
  name,
  paper,
  preview: stickers[key],
  art: { strip: artwork(id, 'strip'), sheet: artwork(id, 'sheet') },
}))

frames.push({
  id: 'theater',
  name: 'Theater Ticket',
  paper: '#691419',
  preview: stickers.star,
  art: { ticket: ticketArt() },
})

type Validation = { ok: true } | { ok: false; reason: 'png' | 'size' | 'coverage'; slots: number[] }
export function validatePixels(id: Layout, data: Uint8ClampedArray): Validation {
  const g = layout(id),
    map = owners(g)
  const blocked: number[] = []
  g.slots.forEach(({ x, y, w, h }, i) => {
    let clear = 0,
      total = 0
    for (let row = map ? 0 : y; row < (map ? g.height : y + h); row++)
      for (let col = map ? 0 : x; col < (map ? g.width : x + w); col++) {
        const offset = (row * g.width + col) * 4
        if (map && (map[offset + 3] < 128 || map[offset] !== i + 1)) continue
        total++
        if (data[offset + 3] <= 25) clear++
      }
    if (!total || clear * 10 < total * 7) blocked.push(i + 1)
  })
  return blocked.length ? { ok: false, reason: 'coverage', slots: blocked } : { ok: true }
}
export async function checkFrame(id: Layout, file: Blob): Promise<Validation> {
  const invalid = { ok: false, reason: 'png', slots: [] } as const
  try {
    const bytes = new Uint8Array(await file.slice(0, 24).arrayBuffer())
    if (bytes.length < 24 || bytes.slice(0, 8).join(',') !== '137,80,78,71,13,10,26,10')
      return { ...invalid, slots: [] }
    const { width, height } = layout(id),
      header = new DataView(bytes.buffer)
    if (header.getUint32(16) !== width || header.getUint32(20) !== height)
      return { ok: false, reason: 'size', slots: [] }
    const image = await createImageBitmap(file)
    const c = document.createElement('canvas')
    c.width = width
    c.height = height
    const ctx = c.getContext('2d')!
    try {
      ctx.drawImage(image, 0, 0)
    } finally {
      image.close()
    }
    return validatePixels(id, ctx.getImageData(0, 0, width, height).data)
  } catch {
    return { ...invalid, slots: [] }
  }
}
frames.push(
  {
    id: 'postcard',
    name: 'With Love',
    paper: '#e4ecd7',
    preview: stickers.flower,
    art: { single: postcardArt() },
  },
  {
    id: 'ribbon',
    name: 'Sweet Days',
    paper: '#ffe5e8',
    preview: stickers.bow,
    art: { mixed: ribbonArt() },
  },
)

for (const [id, name, format, category, paper, ink, accent] of collection) {
  const icon = {
    Manis: 'cherry',
    Minimalis: 'star',
    Romantis: 'bow',
    Vintage: 'star',
    Bunga: 'flower',
    Fantasi: 'star',
    Pop: 'smile',
  }[category]
  frames.push({
    id,
    name,
    paper,
    accent,
    preview: stickers[icon],
    dateInk: id === 'amour' || id === 'lucky' ? paper : ink,
    art: { [format]: '/frames/' + id + '.svg' },
  })
}
