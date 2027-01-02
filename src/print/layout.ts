export type Layout =
  | 'strip'
  | 'sheet'
  | 'ticket'
  | 'mixed'
  | 'single'
  | 'cover'
  | 'heart'
  | 'duo'
  | 'trio'
  | 'journal'
  | 'quad'
  | 'round'
  | 'six'
  | 'deluxe'
  | 'film'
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
// Wider margins leave room for artwork, including between rows of portraits.
function bordered(rows: number, top: number, height: number, step: number, mask?: string) {
  return sheet(
    1200,
    rows === 2 ? 1500 : 1800,
    Array.from({ length: rows * 2 }, (_, i) => ({
      x: 76 + 544 * (i % 2),
      y: top + step * Math.floor(i / 2),
      w: 504,
      h: height,
      mask,
    })),
    Array.from({ length: rows }, (_, i): Pair => [i * 2, i * 2 + 1]),
  )
}
const shapes: Record<Layout, Geometry> = {
  cover: sheet(1200, 1500, [{ x: 72, y: 185, w: 1056, h: 1070 }]),
  heart: sheet(1200, 1500, [
    {
      x: 55,
      y: 190,
      w: 1090,
      h: 1070,
      mask: 'M.5 1C.42 .91 0 .62 0 .3C0 -.013 .326 -.095 .5 .135C.674 -.095 1 -.013 1 .3C1 .62 .58 .91 .5 1Z',
    },
  ]),
  duo: sheet(1200, 1800, [
    { x: 82, y: 200, w: 1036, h: 650 },
    { x: 82, y: 916, w: 1036, h: 650 },
  ]),
  trio: sheet(
    600,
    1800,
    Array.from({ length: 3 }, (_, i) => ({ x: 44, y: 172 + i * 482, w: 512, h: 446 })),
  ),
  film: sheet(
    600,
    1800,
    Array.from({ length: 4 }, (_, i) => ({ x: 57, y: 121 + i * 385, w: 486, h: 353 })),
  ),
  journal: sheet(1200, 1800, [
    { x: 74, y: 214, w: 1052, h: 714, angle: -3 },
    { x: 81, y: 1002, w: 492, h: 562, angle: 3 },
    { x: 627, y: 1000, w: 492, h: 562, angle: -2 },
  ]),
  quad: bordered(2, 200, 514, 554),
  round: bordered(2, 200, 514, 554, 'M.5 0A.5 .5 0 1 1 .5 1A.5 .5 0 1 1 .5 0Z'),
  six: bordered(3, 186, 450, 490),
  deluxe: bordered(4, 161, 345, 374),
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

export function paperClass(id: Layout) {
  const g = layout(id)
  if (g.width === 600) return 'strip'
  if (g.height === 1500) return 'single'
  return id
}
