import { expect, test } from 'vitest'
import { layout } from './layout'

test.each([
  { id: 'strip', width: 600, w: 552, columns: [24] },
  { id: 'sheet', width: 1200, w: 572, columns: [24, 604] },
] as const)('batas petak tepat untuk $id', ({ id, width, w, columns }) => {
  const print = layout(id)
  expect(print.width).toBe(width)
  expect(print.height).toBe(1800)
  expect(print.slots.map(({ x, y, w, h }) => ({ x, y, w, h }))).toEqual(
    [24, 440, 856, 1272].flatMap((y) => columns.map((x) => ({ x, y, w, h: 408 }))),
  )

  const last = print.slots.at(-1)!
  expect(width - (last.x + last.w)).toBe(24)
  expect(print.height - (last.y + last.h)).toBe(120)
  print.slots.forEach(({ x, y }, i) => {
    const prev = print.slots[i - 1]
    if (prev) expect(y === prev.y ? x - prev.x - prev.w : y - prev.y - prev.h).toBe(8)
  })
})
