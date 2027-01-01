export type Layout = 'strip' | 'sheet' | 'ticket'
export type Rect = { x: number; y: number; w: number; h: number }

export function layout(id: Layout) {
  if (id === 'ticket')
    return {
      width: 1200,
      height: 1800,
      slots: Array.from({ length: 8 }, (_, i) => ({
        x: 77 + 590 * Math.floor(i / 4),
        y: 292 + 299 * (i % 4),
        w: 456,
        h: 282,
      })),
    }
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
