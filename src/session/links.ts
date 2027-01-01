import { center, type Edits } from '../editor/model'
import type { Pair } from '../print/layout'
import type { Photo } from './store'
export type Draft = { slots: (Photo | null)[]; links: Pair[]; edits: Edits }
export function targets(d: Draft, i: number): number[] {
  return d.links.find((p) => p.includes(i)) ?? [i]
}
export function equivalent(d: Draft, i: number, j: number) {
  const a = d.slots[i],
    b = d.slots[j],
    e = d.edits
  if (!a || !b) return true
  return (
    a.source === b.source &&
    e.filters[a.id] === e.filters[b.id] &&
    JSON.stringify(e.crops[a.id] ?? center) === JSON.stringify(e.crops[b.id] ?? center)
  )
}
export function mirrorEdits(d: Draft, next: Edits) {
  const crops = { ...next.crops },
    filters = { ...next.filters }
  for (const [i, j] of d.links) {
    const a = d.slots[i]?.id,
      b = d.slots[j]?.id
    if (!a || !b) continue
    if (crops[a] !== d.edits.crops[a]) crops[b] = crops[a]
    else if (crops[b] !== d.edits.crops[b]) crops[a] = crops[b]
    if (filters[a] !== d.edits.filters[a]) filters[b] = filters[a]
    else if (filters[b] !== d.edits.filters[b]) filters[a] = filters[b]
  }
  return { ...next, crops, filters }
}
