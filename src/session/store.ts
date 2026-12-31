import { createStore } from 'zustand'
import { layout, type Layout } from '../print/layout'

export type Photo = { id: string; source: Blob }
type State = {
  slots: (Photo | null)[]
  pending: { index: number; photo: Photo } | null
  put: (index: number, file: Blob) => void
  propose: (index: number, file: Blob) => Promise<void>
  confirm: () => void
  cancel: () => void
  swap: (a: number, b: number) => void
  reset: () => void
}
export function createBooth(id: Layout) {
  const blank = () => layout(id).slots.map(() => null)
  let serial = 0
  return createStore<State>((set, get) => ({
    slots: blank(),
    pending: null,
    put(index, source) {
      const slots = get().slots.slice()
      if (index < 0 || index >= slots.length) return
      const photo = { id: String(++serial), source }
      if (slots[index]) set({ pending: { index, photo } })
      else {
        slots[index] = photo
        set({ slots })
      }
    },
    async propose(index, file) {
      if (!['image/jpeg', 'image/png'].includes(file.type) || !file.size)
        throw Error('Pilih gambar JPEG atau PNG.')
      const image = await createImageBitmap(file)
      image.close()
      get().put(index, file)
    },
    cancel: () => set({ pending: null }),
    confirm() {
      const { slots, pending } = get()
      if (pending)
        set({ pending: null, slots: slots.map((p, i) => (i === pending.index ? pending.photo : p)) })
    },
    swap(a, b) {
      const slots = get().slots.slice()
      if (!slots[a] || !slots[b]) return
      ;[slots[a], slots[b]] = [slots[b], slots[a]]
      set({ slots })
    },
    reset: () => set({ slots: blank(), pending: null }),
  }))
}
