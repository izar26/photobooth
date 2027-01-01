import { LinkControl } from './LinkControl'
import { targets } from './links'
import { useState, useRef, useEffect } from 'react'
import {
  ArrowRight,
  Camera,
  Images,
  RefreshCw,
  Trash2,
  ArrowLeftRight,
  Copy,
  Sparkles,
} from 'lucide-react'
import { useStore } from 'zustand'
import type { BoothStore } from './store'
import { FrameView, Thumb } from '../print/FrameView'
import type { Template } from '../print/catalog'
import './review.css'

type Props = {
  template: Template
  booth: BoothStore
  warning: boolean
  dismiss: () => void
  shoot: (i?: number) => void
  gallery: (i: number, f: File) => void
  next: () => void
}
export function Review({ template, booth, warning, dismiss, shoot, gallery, next }: Props) {
  const state = useStore(booth)
  const { slots, library, put, remove, autoFill, pending, confirm, cancel, swap } = state
  const empty = slots.indexOf(null)
  const [selected, select] = useState(Math.max(0, empty))
  const [moving, move] = useState(false)
  const [copying, copy] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const missing = slots.filter((s) => !s).length
  useEffect(() => {
    if (warning) dialog.current?.showModal()
    else dialog.current?.close()
  }, [warning])
  function pick(i: number) {
    if (moving) swap(selected, i)
    select(i)
    move(false)
    copy(false)
  }
  function manual() {
    move(false)
    copy(false)
    if (empty !== -1) select(empty)
    dismiss()
  }
  if (pending)
    return (
      <main className="review">
        <h1>Ganti pose {pending.index + 1}?</h1>
        <div className="shots compare">
          {[slots[pending.index]!, pending.photo].map((p, j) => (
            <figure key={p.id}>
              <Thumb source={p.source} />
              <figcaption>{j ? 'Baru' : 'Sebelumnya'}</figcaption>
            </figure>
          ))}
        </div>
        <div className="actions">
          <button onClick={cancel}>Pakai yang lama</button>
          <button className="primary" onClick={confirm}>
            Pakai yang baru
          </button>
        </div>
      </main>
    )
  const filled = !!slots[selected]
  return (
    <main className="arrange">
      <h1>Cek fotomu</h1>
      <FrameView
        template={template}
        slots={slots}
        edits={state.edits}
        highlight={targets(state, selected)}
        select={pick}
      />
      <div className="arrange-tools">
        <p role="status">
          {moving
            ? 'Pilih tujuan. Pasangan aktif ikut berpindah.'
            : 'Slot ' +
              (selected + 1) +
              ' dari ' +
              slots.length +
              ' · ' +
              (missing ? missing + ' kosong' : 'Lengkap!')}
        </p>
        <select
          className="slot-select"
          aria-label="Pilih slot"
          value={selected}
          onChange={(e) => pick(Number(e.target.value))}
        >
          {slots.map((p, i) => (
            <option key={i} value={i}>
              Slot {i + 1} · {p ? 'Terisi' : 'Kosong'}
            </option>
          ))}
        </select>
        <LinkControl booth={booth} template={template} index={selected} />
        <div className="actions">
          <button onClick={() => shoot(selected)}>
            {filled ? <RefreshCw /> : <Camera />}
            {filled ? 'Foto ulang' : 'Ambil foto'}
          </button>
          <label>
            <Images />
            Galeri
            <input
              type="file"
              accept="image/jpeg,image/png"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) gallery(selected, f)
                e.target.value = ''
              }}
            />
          </label>
          {filled && (
            <button
              onClick={() => {
                move(!moving)
                copy(false)
              }}
            >
              <ArrowLeftRight />
              {moving ? 'Batal' : 'Tukar'}
            </button>
          )}
          {filled && (
            <button
              onClick={() => {
                move(false)
                copy(false)
                remove(selected)
              }}
            >
              <Trash2 />
              Hapus
            </button>
          )}
        </div>
        {!!library.length && (
          <button
            className="soft"
            onClick={() => {
              copy(!copying)
              move(false)
            }}
            aria-expanded={copying}
          >
            <Copy size={18} />
            Gunakan foto sebelumnya
          </button>
        )}
        {copying && (
          <div className="library">
            {library.map((source, i) => (
              <button
                key={i}
                aria-label={'Salin foto ' + (i + 1)}
                onClick={() => {
                  put(selected, source)
                  copy(false)
                  const remaining = booth.getState().slots.indexOf(null)
                  if (!filled && remaining >= 0) select(remaining)
                }}
              >
                <Thumb source={source} />
              </button>
            ))}
          </div>
        )}
        <div className="actions">
          <button
            disabled={!state.canUndo}
            onClick={() => {
              move(false)
              state.undo()
            }}
          >
            Urungkan
          </button>
          <button
            disabled={!state.canRedo}
            onClick={() => {
              move(false)
              state.redo()
            }}
          >
            Ulangi
          </button>
        </div>
        {missing > 0 && (
          <button className="soft" onClick={() => shoot()}>
            Lanjut foto
          </button>
        )}
        <button
          className="primary"
          onClick={() => {
            move(false)
            copy(false)
            next()
          }}
        >
          Lanjut ke editor <ArrowRight />
        </button>
      </div>
      <dialog
        ref={dialog}
        className="print-dialog missing"
        onCancel={manual}
        aria-labelledby="missing-title"
      >
        <h2 id="missing-title">Masih ada {missing} slot kosong</h2>
        <p>
          {missing === slots.length
            ? 'Ambil foto atau pilih dari galeri dulu.'
            : 'Lengkapi sendiri atau gunakan salinan foto yang sudah ada. Foto yang terisi tetap di tempatnya.'}
        </p>
        <button
          className="primary"
          disabled={missing === slots.length}
          onClick={() => {
            autoFill()
            dismiss()
          }}
        >
          <Sparkles />
          Isi otomatis
        </button>
        <button className="soft" onClick={manual}>
          Isi manual
        </button>
      </dialog>
    </main>
  )
}
