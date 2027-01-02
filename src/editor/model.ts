import type { Filter } from './filters'
import type { Layout, Rect } from '../print/layout'
import type { Photo } from '../session/store'
export type Crop = { zoom: number; u: number; v: number }
export type Art = { id: string; x: number; y: number; angle: number; scale: number } & (
  | { kind: 'sticker'; key: string }
  | { kind: 'text'; value: string; font: string; color: string; outline?: boolean }
  | {
      kind: 'line'
      points: number[]
      color: string
      width: number
      brush?: 'Pena' | 'Stabilo' | 'Titik'
    }
)
export type Edits = {
  frameId: string
  custom: Blob | null
  paper: string
  date: string
  crops: Record<string, Crop>
  filters: Record<string, Edits['filter'] | undefined>
  filter: Filter
  art: Art[]
}
export type Composition = { layout: Layout; photos: Photo[]; edits: Edits }
export const center: Crop = { zoom: 1, u: 0.5, v: 0.5 }
export function initialEdits(): Edits {
  return {
    frameId: 'lilac',
    custom: null,
    paper: '#fffaf5',
    date: '',
    crops: {},
    filters: {},
    filter: 'Asli',
    art: [],
  }
}
export const clamp = (x: number, max = 1) => Math.max(0, Math.min(max, x))
export function cover(image: { w: number; h: number }, slot: Rect, crop = center): Rect {
  const scale = Math.max(slot.w / image.w, slot.h / image.h) * Math.max(1, crop.zoom)
  const w = image.w * scale,
    h = image.h * scale
  return { x: slot.x - (w - slot.w) * clamp(crop.u), y: slot.y - (h - slot.h) * clamp(crop.v), w, h }
}
