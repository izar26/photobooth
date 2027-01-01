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
  Undo2,
  Redo2,
  Check,
  ChevronDown,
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
    if (moving && selected !== i) swap(selected, i)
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
        <div className="slot-toolbar">
          <label className="slot-picker">
            Slot{' '}
            {targets(state, selected)
              .map((i) => i + 1)
              .join(' + ')}{' '}
            <ChevronDown size={16} />
            <select
              className="slot-select"
              aria-label={moving ? 'Tujuan tukar' : 'Pilih slot'}
              value={selected}
              onChange={(e) => pick(Number(e.target.value))}
            >
              {slots.map((p, i) => (
                <option key={i} value={i}>
                  Slot {i + 1} · {p ? 'Terisi' : 'Kosong'}
                </option>
              ))}
            </select>
          </label>
          <span role="status">
            {missing ? (
              missing + ' kosong'
            ) : (
              <>
                <Check size={16} /> Lengkap
              </>
            )}
          </span>
          <button
            disabled={!state.canUndo}
            aria-label="Urungkan"
            title="Urungkan"
            onClick={() => {
              pick(selected)
              state.undo()
            }}
          >
            <Undo2 size={20} />
          </button>
          <button
            disabled={!state.canRedo}
            aria-label="Ulangi"
            title="Ulangi"
            onClick={() => {
              pick(selected)
              state.redo()
            }}
          >
            <Redo2 size={20} />
          </button>
        </div>
        {moving && (
          <p role="status">
            Pilih slot tujuan di bingkai atau lewat menu slot.
            {state.links.length > 0 && ' Pasangan aktif ikut berpindah.'}
          </p>
        )}
        <div className="slot-actions">
          <button onClick={() => shoot(selected)}>
            {filled ? <RefreshCw /> : <Camera />}
            {filled ? 'Foto ulang' : 'Ambil foto'}
          </button>
          <label className="gallery-input">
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
          {!!library.length && (
            <button
              aria-label="Gunakan foto sebelumnya"
              title="Gunakan foto sebelumnya"
              onClick={() => {
                copy(!copying)
                move(false)
              }}
              aria-expanded={copying}
            >
              <Copy size={18} />
              Salin
            </button>
          )}
          {filled && slots.length > 1 && (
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
              <Trash2 className="delete-icon" />
              Hapus
            </button>
          )}
        </div>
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
        <LinkControl booth={booth} template={template} index={selected} />
        <div className="review-next">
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
