import { expect, test } from 'vitest'
import { cover, initialEdits } from './model'
import { history } from './history'
test('crop dan dekorasi tetap saat ganti tema', () => {
  const cropped = cover(
    { w: 1600, h: 900 },
    { x: 24, y: 24, w: 552, h: 408 },
    { zoom: 0.1, u: 2, v: -1 },
  )
  expect(cropped.w).toBeGreaterThanOrEqual(552)
  expect(cropped.h).toBeGreaterThanOrEqual(408)
  expect(cropped.x + cropped.w).toBeCloseTo(576)
  const original = initialEdits()
  original.crops.a = { zoom: 2, u: 0.5, v: 0.2 }
  original.art.push({ kind: 'sticker', key: 'heart', x: 12, y: 15, angle: 0, scale: 1, id: 'a' })
  const h = history(original)
  h.commit({ ...original, frameId: 'mono' })
  h.undo()
  expect(h.current).toEqual(original)
  h.redo()
  expect(h.current.art).toEqual(original.art)
  expect(h.current.crops.a).toEqual(original.crops.a)
})
