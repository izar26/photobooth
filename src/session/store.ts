import { createStore } from 'zustand'
import { layout, type Layout } from '../print/layout'

export type Photo = { id: string; source: Blob }
type State = {
  slots: (Photo | null)[]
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
}
export function createBooth(id: Layout) {
  const geometry = layout(id)
  const blank = () => geometry.slots.map(() => null)
  let serial = 0,
    revision = 0
  const copy = (source: Blob) => ({ source, id: String(++serial) })
  return createStore<State>((set, get) => {
    function save(index: number, photo: Photo) {
      const { slots, library } = get()
      set({
        slots: slots.map((old, i) => (i === index ? photo : old)),
        pending: null,
        library: library.includes(photo.source) ? library : [...library, photo.source],
      })
    }
    return {
      slots: blank(),
      library: [],
      pending: null,
      put(index, source) {
        if (index < 0 || index >= get().slots.length) return
        const photo = copy(source)
        if (get().slots[index]) set({ pending: { index, photo } })
        else save(index, photo)
      },
      async propose(index, file) {
        const token = ++revision
        if (!['image/jpeg', 'image/png'].includes(file.type) || !file.size)
          throw Error('Pilih gambar JPEG atau PNG.')
        const image = await createImageBitmap(file)
        image.close()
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
        set({ slots: get().slots.map((p, i) => (i === index ? null : p)) })
      },
      autoFill() {
        const slots = get().slots.slice()
        const sources = Array.from(new Set(slots.flatMap((p) => (p ? [p.source] : []))))
        if (!sources.length) return
        const counts = new Map(sources.map((s) => [s, slots.filter((p) => p?.source === s).length]))
        slots.forEach((p, i) => {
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
          slots[i] = copy(best)
          counts.set(best, counts.get(best)! + 1)
        })
        set({ slots })
      },
      swap(a, b) {
        const slots = get().slots.slice()
        if (!slots[a] || !(b in slots)) return
        ;[slots[a], slots[b]] = [slots[b], slots[a]]
        set({ slots })
      },
      reset() {
        revision++
        set({ slots: blank(), library: [], pending: null })
      },
    }
  })
}
export type BoothStore = ReturnType<typeof createBooth>
