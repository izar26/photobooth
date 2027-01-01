import { useRef } from 'react'
import { Link2, Unlink } from 'lucide-react'
import { useStore } from 'zustand'
import type { BoothStore } from './store'
import type { Template } from '../print/catalog'
import { Thumb } from '../print/FrameView'

export function LinkControl({
  booth,
  template,
  index,
}: {
  booth: BoothStore
  template: Template
  index: number
}) {
  const { slots, edits, links, toggleLink } = useStore(booth)
  const ref = useRef<HTMLDialogElement>(null)
  const pair = template.groups.find((g) => g.length === 2 && g.includes(index))
  if (!pair) return null
  const on = links.some((p) => p.includes(index))
  return (
    <>
      <button
        className="soft sync"
        aria-pressed={on}
        aria-label="Sinkronkan salinan"
        onClick={() => {
          if (toggleLink(index) === 'choose') ref.current?.showModal()
        }}
      >
        {on ? <Link2 size={18} /> : <Unlink size={18} />}Sinkronkan salinan{' '}
        <b>{on ? 'Aktif' : 'Mati'}</b>
      </button>
      <dialog ref={ref} className="missing choice" aria-label="Pilih versi">
        <h2>Pakai versi mana?</h2>
        <p>Kedua slot akan memakai foto dan pengaturan yang kamu pilih.</p>
        <div className="versions">
          {pair.map((i) => {
            const p = slots[i]
            if (!p) return null
            const c = edits.crops[p.id],
              filter = edits.filters[p.id] ?? edits.filter
            return (
              <button
                key={i}
                onClick={() => {
                  ref.current?.close()
                  toggleLink(index, i)
                }}
              >
                <div className="version-photo">
                  <Thumb source={p.source} crop={c} filter={filter} />
                </div>
                <b>Slot {i + 1}</b>
                <small>
                  {filter} · {Math.round((c?.zoom ?? 1) * 100)}%
                </small>
              </button>
            )
          })}
        </div>
        <button className="soft" onClick={() => ref.current?.close()}>
          Batal
        </button>
      </dialog>
    </>
  )
}
