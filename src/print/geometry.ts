import type { Geometry, Slot } from './layout'

export function layers(g: Geometry) {
  return [...g.slots].sort((a, b) => a.z - b.z)
}
export function slotMatrix(s: Slot) {
  return new DOMMatrix()
    .translate(s.x + s.w / 2, s.y + s.h / 2)
    .rotate(s.angle)
    .translate(-s.w / 2, -s.h / 2)
}
export function slotPath(s: Slot) {
  const path = new Path2D()
  if (s.mask) path.addPath(new Path2D(s.mask), new DOMMatrix().scale(s.w, s.h))
  else path.rect(0, 0, s.w, s.h)
  return path
}
export function hitSlot(g: Geometry, x: number, y: number) {
  const ctx = document.createElement('canvas').getContext('2d')!
  for (const s of layers(g).reverse()) {
    const p = slotMatrix(s).inverse().transformPoint({ x, y })
    if (ctx.isPointInPath(slotPath(s), p.x, p.y)) return s.id
  }
  return -1
}
// Skip the raster map for disjoint, axis-aligned rectangles.
export function owners(g: Geometry) {
  if (
    !g.slots.some(
      (s, i) =>
        s.angle ||
        s.mask ||
        g.slots
          .slice(0, i)
          .some((t) => s.x < t.x + t.w && s.x + s.w > t.x && s.y < t.y + t.h && s.y + s.h > t.y),
    )
  )
    return
  const c = document.createElement('canvas')
  c.width = g.width
  c.height = g.height
  const ctx = c.getContext('2d')!
  for (const s of layers(g)) {
    ctx.setTransform(slotMatrix(s))
    ctx.fillStyle = 'rgb(' + (s.id + 1) + ',0,0)'
    ctx.fill(slotPath(s))
  }
  return ctx.getImageData(0, 0, g.width, g.height).data
}
