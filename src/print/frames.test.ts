import { readFileSync } from 'node:fs'
import { test, expect } from 'vitest'
import { frames, checkFrame, validatePixels } from './frames'
import { catalog } from './catalog'
import { layout } from './layout'
test('satu petak tertutup', async () => {
  expect(frames.map((f) => f.name)).toContain('Theater Ticket')
  for (const id of ['strip', 'sheet'] as const) {
    const { width, height, slots } = layout(id)
    const data = new Uint8ClampedArray(width * height * 4)
    const { x, y, w, h } = slots[3]
    const limit = Math.floor(w * h * 0.3)
    for (let n = 0; n <= limit; n++) {
      if (n === limit) expect(validatePixels(id, data).ok).toBe(true)
      data[((y + Math.floor(n / w)) * width + x + (n % w)) * 4 + 3] = 26
    }
    expect(validatePixels(id, data)).toEqual({ ok: false, reason: 'coverage', slots: [4] })
  }
  expect(await checkFrame('strip', new Blob(['hi']))).toMatchObject({ reason: 'png' })
})

test.each(catalog)('$name $format mencakup semua slot tepat sekali', ({ theme, format, groups }) => {
  const src = theme.art[format]!
  const { slots, width, height } = layout(format)
  const svg =
    src.startsWith('data:image/svg+xml,') || src.startsWith('data:image/svg+xml;')
      ? decodeURIComponent(src.slice(src.indexOf(',') + 1))
      : readFileSync('public' + src, 'utf8')
  const root = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement
  expect(root.localName).toBe('svg')
  expect(root.getAttribute('viewBox')).toBe('0 0 ' + width + ' ' + height)
  expect(root.querySelector('script,image,foreignObject')).toBeNull()
  expect(groups.flat().sort((a, b) => a - b)).toEqual(slots.map((_, i) => i))
  expect(groups.every((group) => group.length > 0)).toBe(true)
})

test('koleksi memiliki ID unik, artwork berbeda dan slot di dalam kertas', () => {
  expect(new Set(catalog.map((t) => t.id)).size).toBe(catalog.length)
  expect(new Set(catalog.map((t) => t.theme.art[t.format])).size).toBe(catalog.length)
  for (const { format } of catalog) {
    const { width, height, slots } = layout(format)
    for (const { x, y, w, h, angle } of slots) {
      const r = (Math.abs(angle) * Math.PI) / 180
      const dx = (w * Math.cos(r) + h * Math.sin(r)) / 2,
        dy = (w * Math.sin(r) + h * Math.cos(r)) / 2
      expect(x + w / 2 - dx).toBeGreaterThanOrEqual(0)
      expect(y + h / 2 - dy).toBeGreaterThanOrEqual(0)
      expect(x + w / 2 + dx).toBeLessThanOrEqual(width)
      expect(y + h / 2 + dy).toBeLessThanOrEqual(height)
    }
  }
})
