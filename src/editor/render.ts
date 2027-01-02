import { layers, slotMatrix, slotPath } from '../print/geometry'
import { layout } from '../print/layout'
import { frames } from '../print/frames'
import { stickers } from '../print/art'
import { cover, type Composition } from './model'

export function canvas(width: number, height: number) {
  const el = document.createElement('canvas')
  el.width = width
  el.height = height
  return el
}

async function load(source: string | Blob) {
  const img = new Image()
  const url = typeof source === 'string' ? source : URL.createObjectURL(source)
  try {
    img.src = url
    await img.decode()
    return img
  } finally {
    if (typeof source !== 'string') URL.revokeObjectURL(url)
  }
}
// Keep the original blobs for exports. Bound decoded presentation buffers on phones.
const decoded = new WeakMap<Blob, Promise<HTMLCanvasElement>>()
function decode(blob: Blob) {
  if (!decoded.has(blob))
    decoded.set(
      blob,
      load(blob)
        .then((img) => {
          const ratio = Math.min(1, 2048 / Math.max(img.naturalWidth, img.naturalHeight))
          const c = canvas(
            Math.max(1, Math.round(img.width * ratio)),
            Math.max(1, Math.round(img.height * ratio)),
          )
          c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
          return c
        })
        .catch((err) => {
          decoded.delete(blob)
          throw err
        }),
    )
  return decoded.get(blob)!
}
const icons = new Map<string, Promise<HTMLImageElement>>()
export function icon(key: string) {
  if (!icons.has(key)) icons.set(key, load(stickers[key]))
  return icons.get(key)!
}

export async function paper(doc: Composition) {
  const { width, height } = layout(doc.layout)
  const out = canvas(width, height),
    ctx = out.getContext('2d')!,
    e = doc.edits
  const frame = frames.find((f) => f.id === e.frameId) ?? frames[0]
  const overlay = await load(e.custom ?? frame.art[doc.layout]!)
  ctx.fillStyle = e.paper
  ctx.fillRect(0, 0, width, height)
  if (frame.background && !e.custom) ctx.drawImage(await load(frame.background), 0, 0, width, height)
  for (const slot of layers(layout(doc.layout))) {
    const i = slot.id
    const p = doc.photos[i],
      image = await decode(p.source)
    const r = cover({ w: image.width, h: image.height }, { ...slot, x: 0, y: 0 }, e.crops[p.id])
    const filter = e.filters[p.id] ?? e.filter
    const tile = canvas(slot.w, slot.h),
      local = tile.getContext('2d')!
    local.drawImage(image, r.x, r.y, r.w, r.h)
    if (filter !== 'Asli') {
      const pixels = local.getImageData(0, 0, slot.w, slot.h),
        a = pixels.data
      for (let j = 0; j < a.length; j += 4) {
        if (filter === 'Hangat') {
          a[j] = a[j] * 1.05 + 5
          a[j + 1] += 2
          a[j + 2] *= 0.91
        } else a[j] = a[j + 1] = a[j + 2] = a[j] * 0.299 + a[j + 1] * 0.587 + a[j + 2] * 0.114
      }
      local.putImageData(pixels, 0, 0)
    }
    ctx.save()
    ctx.setTransform(slotMatrix(slot))
    ctx.clip(slotPath(slot))
    ctx.drawImage(tile, 0, 0)
    ctx.restore()
    tile.width = 0
  }
  ctx.drawImage(overlay, 0, 0)
  if (e.date) {
    await document.fonts.load('800 28px Nunito')
    ctx.font = '800 28px Nunito'
    ctx.textAlign = 'center'
    // Separate the date from printed rules and patterns on the illustrated stock.
    if (frame.dateInk && !e.custom && doc.layout !== 'ticket') {
      const labelWidth = ctx.measureText(e.date).width + 24
      ctx.fillStyle = e.paper
      ctx.fillRect((width - labelWidth) / 2, height - 51, labelWidth, 35)
    }
    ctx.fillStyle = e.custom ? '#39231d' : (frame.dateInk ?? '#39231d')
    if (doc.layout === 'ticket' && !e.custom) {
      for (const x of [305, 895]) ctx.fillText(e.date, x, 1712)
    } else ctx.fillText(e.date, width / 2, height - 26)
  }
  return out
}
