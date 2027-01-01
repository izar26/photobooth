import { createStore } from 'zustand'
import { layout, type Layout } from '../print/layout'
import { type Template, groupsFor } from '../print/catalog'
import { initialEdits, type Edits } from '../editor/model'
import { history } from '../editor/history'
import { targets, equivalent, mirrorEdits, type Draft } from './links'

// A Blob is the immutable source. Every independent placement has its own edit key.
export type Photo = { id: string; source: Blob }
type State = Draft & {
  library: Blob[]
  pending: { index: number; photo: Photo } | null
  put: (index: number, file: Blob) => void
  propose: (index: number, file: Blob) => Promise<void>
  confirm: () => void
  cancel: () => void
  remove: (i: number) => void
  autoFill: () => void
  swap: (a: number, b: number) => void
  reset: () => void
  edit: (e: Edits) => void
  toggleLink: (index: number, keep?: number) => 'choose' | void
  undo: () => void
  redo: () => void
  canUndo: boolean
  canRedo: boolean
}
export async function validatePhoto(file: Blob) {
  if (!['image/jpeg', 'image/png'].includes(file.type) || !file.size)
    throw Error('Pilih gambar JPEG atau PNG.')
  const image = await createImageBitmap(file)
  image.close()
}

export function createBooth(id: Layout, t?: Template, seed: (Blob | null)[] = []) {
  const geometry = layout(id)
  let serial = 0,
    revision = 0
  const copy = (source: Blob): Photo => ({ source, id: String(++serial) })
  function empty(): Draft {
    return {
      slots: geometry.slots.map(() => null),
      links: t?.mode === 'same' ? geometry.pairs : [],
      edits: { ...initialEdits(), frameId: t?.theme.id ?? 'lilac', paper: t?.theme.paper ?? '#fffaf5' },
    }
  }
  const first = empty()
  seed.forEach((source, i) => {
    if (source) for (const n of t?.groups[i] ?? [i]) first.slots[n] = copy(source)
  })
  let book = history(first)
  return createStore<State>((set, get) => {
    function sync() {
      revision++
      set({ ...book.current, pending: null, canUndo: book.canUndo, canRedo: book.canRedo })
    }
    function commit(change: Partial<Draft>, source?: Blob) {
      book.commit({ ...book.current, ...change })
      const lib = get().library
      if (source && !lib.includes(source)) set({ library: [...lib, source] })
      sync()
    }
    function save(i: number, p: Photo) {
      const slots = get().slots.slice()
      for (const n of targets(get(), i)) slots[n] = n === i ? p : copy(p.source)
      commit({ slots }, p.source)
    }
    // Copy both the source and per-placement adjustments without sharing future changes.
    function duplicate(p: Photo | null, e: Edits) {
      if (!p) return null
      const next = copy(p.source)
      if (e.crops[p.id]) e.crops[next.id] = e.crops[p.id]
      e.filters[next.id] = e.filters[p.id]
      return next
    }
    const cloneEdits = (e: Edits) => ({ ...e, crops: { ...e.crops }, filters: { ...e.filters } })
    return {
      ...first,
      library: [],
      pending: null,
      canUndo: false,
      canRedo: false,
      undo() {
        book.undo()
        sync()
      },
      redo() {
        book.redo()
        sync()
      },
      edit(e) {
        commit({ edits: mirrorEdits(get(), e) })
      },
      toggleLink(index, keep) {
        if (t?.mode !== 'same') return
        const pair = geometry.pairs.find((p) => p.includes(index))
        if (!pair) return
        const d = get()
        if (d.links.includes(pair)) return commit({ links: d.links.filter((p) => p !== pair) })
        const [i, j] = pair
        if (keep === undefined && !equivalent(d, i, j)) return 'choose'
        const src = keep ?? (d.slots[i] ? i : j)
        const edits = cloneEdits(d.edits),
          slots = d.slots.slice()
        slots[src === i ? j : i] = duplicate(d.slots[src], edits)
        commit({ slots, edits, links: [...d.links, pair] })
      },
      put(index, source) {
        if (index < 0 || index >= get().slots.length) return
        const photo = copy(source)
        if (get().slots[index]) set({ pending: { index, photo } })
        else save(index, photo)
      },
      async propose(index, file) {
        const token = ++revision
        await validatePhoto(file)
        if (token === revision) get().put(index, file)
      },
      cancel() {
        revision++
        set({ pending: null })
      },
      confirm() {
        const p = get().pending
        if (p) save(p.index, p.photo)
      },
      remove(index) {
        commit({ slots: get().slots.map((p, i) => (targets(get(), index).includes(i) ? null : p)) })
      },
      autoFill() {
        const slots = get().slots.slice()
        const sources = Array.from(new Set(slots.flatMap((p) => (p ? [p.source] : []))))
        if (!sources.length) return
        const counts = new Map(sources.map((s) => [s, slots.filter((p) => p?.source === s).length]))
        const groups = groupsFor(geometry, 'same', get().links)
        groups.forEach((group) => {
          const i = group[0],
            p = slots[i]
          if (p) return
          const a = geometry.slots[i]
          const score = (s: Blob) =>
            counts.get(s)! +
            slots.reduce((cost, item, j) => {
              if (item?.source !== s) return cost
              const b = geometry.slots[j]
              const adjacent =
                (a.x === b.x && Math.abs(a.y - b.y) < 1.5 * a.h) ||
                (a.y === b.y && Math.abs(a.x - b.x) < 1.5 * a.w)
              return cost + (adjacent ? slots.length : 0)
            }, 0)
          const best = sources.reduce((x, y) => (score(x) <= score(y) ? x : y))
          for (const n of group) slots[n] = copy(best)
          counts.set(best, counts.get(best)! + group.length)
        })
        commit({ slots })
      },
      swap(a, b) {
        const d = get(),
          slots = d.slots.slice(),
          edits = cloneEdits(d.edits)
        if (!slots[a] || !(b in slots) || targets(d, a).includes(b)) return
        for (const [to, from] of [
          [a, b],
          [b, a],
        ]) {
          targets(d, to).forEach((n, k) => {
            slots[n] = k ? duplicate(d.slots[from], edits) : d.slots[from]
          })
        }
        commit({ slots, edits })
      },
      reset() {
        book = history(empty())
        set({ library: [] })
        sync()
      },
    }
  })
}
export type BoothStore = ReturnType<typeof createBooth>
