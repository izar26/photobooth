import { test, expect } from 'vitest'
import { frames, checkFrame, validatePixels } from './frames'
import { catalog } from './catalog'
import { layout } from './layout'
test('satu petak tertutup', async () => {
  expect(frames.map((f) => f.name)).toContain('Theater Ticket')
  for (const id of ['strip', 'sheet'] as const) {
    expect(frames.filter((f) => f.art[id]).every((f) => f.art[id]!.startsWith('data:image/svg'))).toBe(
      true,
    )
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
  expect(theme.art[format]).toBeTruthy()
  const slots = layout(format).slots
  expect(groups.flat().sort((a, b) => a - b)).toEqual(slots.map((_, i) => i))
  expect(groups.every((group) => group.length > 0)).toBe(true)
})
