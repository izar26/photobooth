import { test, expect } from 'vitest'
import { filters, matrix, tint } from './filters'
import { onStroke, translate } from './gesture'
import { initialEdits, type Art } from './model'

test('warna setiap filter di PNG mengikuti matriks pratinjau dan mempertahankan transparansi', () => {
  for (const filter of filters) {
    const rows = matrix(filter).split(' ').map(Number)
    const pixels = new Uint8ClampedArray([23, 147, 240, 140, 255, 0, 199, 255])
    const expected = pixels.slice()
    for (let p = 0; p < pixels.length; p += 4) {
      for (let row = 0; row < 4; row++) {
        expected[p + row] =
          rows[row * 5 + 4] * 255 +
          pixels.subarray(p, p + 4).reduce((sum, v, c) => sum + v * rows[row * 5 + c], 0)
      }
    }
    tint(pixels, filter)
    expect(pixels).toEqual(expected)
  }
})

test('penghapus mengikuti garis di antara titik dan berhenti di ujung garis', () => {
  const stroke: Extract<Art, { kind: 'line' }> = {
    kind: 'line',
    id: 'a',
    angle: 0,
    scale: 1,
    x: 0,
    y: 0,
    width: 10,
    color: '#ffffff',
    points: [20, 20, 100, 100, 100, 100],
  }
  expect(onStroke(stroke, 60, 63, 3)).toBe(true)
  expect(onStroke(stroke, 60, 85, 3)).toBe(false)
  expect(onStroke(stroke, 120, 120, 3)).toBe(false)
  expect(onStroke(stroke, 100, 107, 3)).toBe(true)
})
test('hiasan tetap bisa dijangkau pada kertas pendek', () => {
  const e = initialEdits()
  e.art.push({ kind: 'sticker', id: 'a', key: 'planet', x: 500, y: 1490, scale: 1, angle: 0 })
  expect(translate(e, 'a', 0, 100, 1200, 1500).art[0].y).toBe(1500)
})
