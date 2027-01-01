export type Layout = 'strip' | 'sheet' | 'ticket' | 'mixed' | 'single'
export type Rect = { x: number; y: number; w: number; h: number }
// Mask paths use the unit square, shared by SVG objectBoundingBox and Canvas.
export type Slot = Rect & { id: number; angle: number; mask?: string; z: number }
export type Pair = [number, number]
export type Geometry = { width: number; height: number; slots: Slot[]; order: number[]; pairs: Pair[] }
export function validateGeometry(g: Geometry) {
  const count = g.slots.length
  const valid = (n: number) => Number.isInteger(n) && n >= 0 && n < count
  const pairs = g.pairs.flat()
  if (
    !count ||
    ![g.width, g.height].every((n) => Number.isInteger(n) && n > 0) ||
    g.slots.some(
      (s, i) =>
        s.id !== i || ![s.x, s.y, s.w, s.h, s.angle, s.z].every(Number.isFinite) || s.w <= 0 || s.h <= 0,
    ) ||
    g.order.length !== count ||
    new Set(g.order).size !== count ||
    !g.order.every(valid) ||
    !pairs.every(valid) ||
    new Set(pairs).size !== pairs.length ||
    g.pairs.some((p) => p.length !== 2)
  )
    throw Error('Geometri bingkai tidak valid.')
}
function sheet(
  width: number,
  height: number,
  rects: (Rect & Partial<Slot>)[],
  pairs: Pair[] = [],
  order = rects.map((_, i) => i),
): Geometry {
  const g = { width, height, slots: rects.map((r, id) => ({ id, angle: 0, z: id, ...r })), pairs, order }
  validateGeometry(g)
  return g
}
const grid = (n: number) =>
  Array.from({ length: n }, (_, i) => ({
    x: 24 + 580 * (i % 2),
    y: 24 + 416 * Math.floor(i / 2),
    w: 572,
    h: 408,
  }))
const shapes: Record<Layout, Geometry> = {
  strip: sheet(
    600,
    1800,
    Array.from({ length: 4 }, (_, i) => ({ x: 24, y: 24 + i * 416, w: 552, h: 408 })),
  ),
  sheet: sheet(1200, 1800, grid(8), [
    [0, 1],
    [2, 3],
    [4, 5],
    [6, 7],
  ]),
  ticket: sheet(
    1200,
    1800,
    Array.from({ length: 8 }, (_, i) => ({
      x: 77 + 590 * Math.floor(i / 4),
      y: 292 + 299 * (i % 4),
      w: 456,
      h: 282,
    })),
    [
      [0, 4],
      [1, 5],
      [2, 6],
      [3, 7],
    ],
  ),
  mixed: sheet(
    1200,
    1800,
    [...grid(4), { x: 24, y: 856, w: 1152, h: 750 }],
    [
      [0, 1],
      [2, 3],
    ],
  ),
  single: sheet(1200, 1500, [
    { x: 105, y: 100, w: 990, h: 1120, angle: -4, mask: 'M0 .44 C0 -.147 1 -.147 1 .44 V1 H0 Z' },
  ]),
}
export function layout(id: Layout) {
  return shapes[id]
}
