import { clamp, type Edits } from './model'
export const toPrint = (x: number, y: number, scale: number) => ({ x: x / scale, y: y / scale })
export function translate(e: Edits, id: string, dx: number, dy: number, width: number): Edits {
  return {
    ...e,
    art: e.art.map((a) =>
      a.id === id ? { ...a, x: clamp(a.x + dx, width), y: clamp(a.y + dy, 1800) } : a,
    ),
  }
}
