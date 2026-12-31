import { lazy, Suspense } from 'react'
import { history } from './editor/history'
import { initialEdits } from './editor/model'
import type { Photo } from './session/store'
const Editor = lazy(() => import('./editor/Editor'))
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Camera, Check, CircleHelp, LockKeyhole, X } from 'lucide-react'
import { Studio } from './camera/Studio'
import { createShutter, type Shutter } from './camera/shutter'
import { layout as geometry, type Layout } from './print/layout'

export function Wordmark() {
  return (
    <svg
      className="wordmark"
      viewBox="0 0 187 60"
      role="img"
      aria-label="klik!"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        stroke="#b78bdb"
        strokeWidth="4.5"
        d="M20 18 11 10M15 30 2.5 29M21 42l-9 8M166 16l9-8M171 29l13 1M166 42l8 9"
      />
      <g strokeWidth="9.8">
        <path d="M39 10q.3 23 3.9 40M57 20 42 35Q53 44 63 46M76 6C73 15 67 64 86 34L89 23Q86 44 94 43M109 6q-4 22-4 38M125 18l-19 14q10 10 19 13M148 9q-5 13-7 23" />
        <path d="M90.5 10.5v.8M137 46l-.5 1" strokeWidth="11.5" />
      </g>
    </svg>
  )
}

function Help() {
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button
        className="help-link"
        aria-haspopup="dialog"
        aria-label="Cara pakai"
        onClick={() => dialog.current?.showModal()}
      >
        <CircleHelp aria-hidden /> <span>Cara pakai</span>
      </button>
      <dialog className="help-dialog" aria-labelledby="help-title" ref={dialog}>
        <form method="dialog">
          <button aria-label="Tutup">
            <X />
          </button>
        </form>
        <h2 id="help-title">Cara pakai</h2>
        <ol>
          <li>Pilih strip 4 pose atau lembar 8 pose.</li>
          <li>Izinkan akses kamera untuk berfoto atau pilih foto dari galeri.</li>
          <li>Cek hasilnya, lalu pilih bingkai dan tambahkan hiasan.</li>
          <li>Simpan foto sebelum menutup tab. Memuat ulang halaman akan menghapus sesi.</li>
        </ol>
      </dialog>
    </>
  )
}

function Stickers() {
  return (
    <svg
      className="stickers"
      viewBox="0 0 500 620"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* A daisy crossing the white margin */}
      <g transform="translate(50 181) rotate(-13)">
        <path
          fill="#fffdf7"
          d="M-9-14C-31-46 6-53 5-17C12-48 44-34 17-9C53-21 51 17 18 8C51 24 21 46 8 16C17 50-19 51-9 16C-28 48-48 16-17 6C-50 16-51-21-16-9C-45-28-17-47-9-14Z"
        />
        <path fill="#ffcf62" d="M-11-5C-6-17 13-13 12 0C10 17-16 14-11-5Z" />
      </g>
      {/* Cherry sticker on the pink strip */}
      <g transform="translate(420 452) rotate(14)" strokeWidth="3">
        <path
          stroke="#fff"
          strokeWidth="10"
          d="M-16 4Q-2-16-2-33Q21-20 20-1M-1-30Q16-50 29-44Q22-29-1-30Z"
        />
        <path d="M-16 4Q-2-16-2-33Q21-20 20-1" />
        <path fill="#a6bb80" d="M-1-30Q16-50 29-44Q22-29-1-30Z" />
        {[-1, 1].map((side) => (
          <g key={side} transform={`translate(${side * 18} ${side * -6})`}>
            <path stroke="white" strokeWidth="10" d="M0 1C-23-8-20 28-3 30C17 32 21-5 0 1Z" />
            <path fill="#f2777b" d="M0 1C-23-8-20 28-3 30C17 32 21-5 0 1Z" />
            <path stroke="white" d="M-6 8q-3 2-3 6" />
          </g>
        ))}
      </g>
      <path fill="#dfc3fa" d="M240 58C199 36 207 4 230 30C236-16 280 6 240 58Z" />
      <path d="M12 365q11 3 21 11M33 340l10 18M8 393l18-2M465 536l16-10M462 552l22 4M450 567l12 14" />
      <path
        fill="#ffcf62"
        d="M458 237Q455 265 433 267Q454 271 455 295Q460 269 479 268Q460 264 458 237Z"
      />
      <path d="M481 212Q482 226 472 229Q481 230 482 243Q484 231 493 229Q482 226 481 212Z" />
    </svg>
  )
}

function Samples() {
  return (
    <figure
      className="samples"
      role="img"
      aria-label="Dua strip foto sahabat dengan hiasan bunga dan ceri"
    >
      {[0, 1].map((column) => (
        <div className="sample-strip" key={column} aria-hidden>
          {[0, 1, 2, 3].map((row) => (
            <div
              key={row}
              className="sample-pose"
              style={{ backgroundPosition: `${column * 100}% ${(row * 100) / 3}%` }}
            />
          ))}
          {column === 0 ? (
            <Wordmark />
          ) : (
            <svg
              className="love"
              viewBox="0 0 128 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
            >
              <path d="M3 14Q24 23 51 16C94 6 69-2 65 9C54-6 44 12 71 16C91 20 109 10 125 14" />
            </svg>
          )}
        </div>
      ))}
      <Stickers />
    </figure>
  )
}

function Welcome({ onStart }: { onStart: () => void }) {
  return (
    <main className="welcome">
      <div className="intro">
        <h1>
          Satu klik,
          <br />
          seribu gaya!
          <svg aria-hidden className="swash" viewBox="0 0 260 22" fill="none">
            <path
              stroke="#cbabe9"
              strokeWidth="7"
              strokeLinecap="round"
              d="M4 17Q104-3 254 9Q186 8 123 17"
            />
          </svg>
        </h1>
        <p>Photobooth buat sendiri atau bareng teman. Pilih 4 atau 8 pose, hias, lalu simpan.</p>
      </div>
      <Samples />
      <div className="start">
        <button className="primary" onClick={onStart}>
          <Camera aria-hidden /> Mulai foto
        </button>
        <p>
          <LockKeyhole size={16} aria-hidden /> Foto tetap di perangkatmu.
        </p>
      </div>
    </main>
  )
}

function LayoutPicker({
  onSelect,
  active,
}: {
  onSelect: (layout: Layout) => void
  active: Layout | null
}) {
  return (
    <main className="layout-picker">
      <h1>Pilih jumlah pose</h1>
      <div className="layouts">
        {(['strip', 'sheet'] as const).map((id) => {
          const count = geometry(id).slots.length
          return (
            <button key={id} aria-pressed={id === active} onClick={() => onSelect(id)}>
              <span className={`mini-print ${id}`} aria-hidden>
                {Array.from({ length: count }, (_, i) => (
                  <span
                    className="sample-pose"
                    key={i}
                    style={{
                      backgroundPosition: `${(i % 2) * 100}% ${(Math.floor((i * 4) / count) * 100) / 3}%`,
                    }}
                  />
                ))}
              </span>
              <b>{count} pose</b>
              <span>{count === 4 ? 'Strip 1 × 4' : 'Lembar 2 × 4'}</span>
              {id === active && <Check aria-hidden />}
            </button>
          )
        })}
      </div>
      <p>Memuat ulang halaman akan menghapus sesi.</p>
    </main>
  )
}

import { useStore } from 'zustand'
import { Review } from './session/Review'
import { createBooth } from './session/store'

function Booth({ id, exit, shutter }: { id: Layout; exit: () => void; shutter: Shutter }) {
  const [booth] = useState(() => createBooth(id))
  const { slots, pending } = useStore(booth)
  const [retake, setRetake] = useState<number>()
  const [book] = useState(() => history(initialEdits()))
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const count = slots.filter(Boolean).length
  const studio = count < slots.length || retake !== undefined
  function back() {
    setError('')
    if (editing) return setEditing(false)
    if (pending) return booth.getState().cancel()
    if (retake !== undefined) return setRetake(undefined)
    if (!count || window.confirm('Mulai sesi baru? Semua foto dan hiasan di sesi ini akan dihapus.')) {
      booth.getState().reset()
      exit()
    }
  }
  function shot(photo: Blob) {
    const state = booth.getState()
    state.put(retake ?? state.slots.indexOf(null), photo)
    setRetake(undefined)
    setError('')
  }
  async function load(i: number, file: File, more: File[] = []) {
    setBusy(true)
    setError('')
    try {
      for (const f of [file, ...more]) {
        await booth.getState().propose(i, f)
        if (retake !== undefined || ++i >= slots.length) break
      }
      setRetake(undefined)
    } catch {
      setError('Foto tidak bisa dibaca. Pilih JPEG atau PNG lain.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="landing in-studio">
      <header className="landing-header centered">
        <button aria-label="Kembali" onClick={back}>
          <ArrowLeft />
        </button>
        <Wordmark />
        <Help />
      </header>
      {error && (
        <p className="booth-error" role="alert">
          {error}
        </p>
      )}
      {busy && <p role="status">Menyiapkan foto…</p>}
      {studio ? (
        <Studio
          id={id}
          shutter={shutter}
          count={count}
          retake={retake}
          onShot={shot}
          busy={busy}
          onFiles={(files) => load(retake ?? count, files[0], files.slice(1))}
        />
      ) : editing ? (
        <Suspense fallback={<p>Menyiapkan bingkai…</p>}>
          <Editor
            restart={() => {
              if (window.confirm('Mulai sesi baru? Foto yang belum disimpan akan hilang.')) {
                booth.getState().reset()
                exit()
              }
            }}
            layout={id}
            photos={slots as Photo[]}
            book={book}
          />
        </Suspense>
      ) : (
        <fieldset disabled={busy} style={{ margin: 'auto', width: '100%', minWidth: 0 }}>
          <Review booth={booth} retake={setRetake} gallery={load} next={() => setEditing(true)} />
        </fieldset>
      )}
    </div>
  )
}

export function App() {
  const [choosing, setChoosing] = useState(false)
  const [layout, setLayout] = useState<Layout | null>(null)
  const [shutter, setShutter] = useState<Shutter>()
  useEffect(() => () => shutter?.dispose(), [shutter])
  useEffect(() => {
    document.title = 'klik! · Photobooth personal'
  }, [])
  if (layout && shutter) return <Booth id={layout} shutter={shutter} exit={() => setLayout(null)} />
  return (
    <div className="landing">
      <header className={choosing ? 'landing-header centered' : 'landing-header'}>
        {choosing && (
          <button aria-label="Kembali" onClick={() => setChoosing(false)}>
            <ArrowLeft />
          </button>
        )}
        <Wordmark />
        <Help />
      </header>
      {choosing ? (
        <LayoutPicker
          active={null}
          onSelect={(id) => {
            if (!shutter) setShutter(createShutter())
            setLayout(id)
          }}
        />
      ) : (
        <Welcome onStart={() => setChoosing(true)} />
      )}
    </div>
  )
}
export default App
