export type Layout = 'strip' | 'sheet'
export type Rect = { x: number, y: number, w: number, h: number }

export function layout(id: Layout) {
  const columns = id === 'strip' ? 1 : 2
  const w = id === 'strip' ? 552 : 572
  const slots: Rect[] = Array.from({ length: 4 * columns }, (_, i) => ({
    x: 24 + (i % columns) * (w + 8),
    y: 24 + Math.floor(i / columns) * 416,
    w,
    h: 408,
  }))
  return { width: columns * 600, height: 1800, slots }
}
