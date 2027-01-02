import { clamp, type Art, type Edits } from './model'
export const toPrint = (x: number, y: number, scale: number) => ({ x: x / scale, y: y / scale })
export function translate(
  e: Edits,
  id: string,
  dx: number,
  dy: number,
  width: number,
  height = 1800,
): Edits {
  return {
    ...e,
    art: e.art.map((a) =>
      a.id === id ? { ...a, x: clamp(a.x + dx, width), y: clamp(a.y + dy, height) } : a,
    ),
  }
}

// Hit-test the whole stroke, including sparse points from fast pointer movement.
export function onStroke(
  a: Extract<Art, { kind: 'line' }>,
  x: number,
  y: number,
  tolerance: number,
) {
  const pts = a.points
  for (let i = 2; i < pts.length; i += 2) {
    const dx = pts[i] - pts[i - 2],
      dy = pts[i + 1] - pts[i - 1]
    const px = x - pts[i - 2],
      py = y - pts[i - 1]
    const t = clamp((dx * px + dy * py) / (dx * dx + dy * dy || 1))
    if (Math.hypot(px - t * dx, py - t * dy) <= tolerance + a.width / 2) return true
  }
  return false
}
