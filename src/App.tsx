import { createAlbum, type Entry } from './session/drafts'
import { Catalog } from './print/Catalog'
import { layout } from './print/layout'
import { targets } from './session/links'
import type { Photo } from './session/store'

import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, LayoutTemplate, Camera, CircleHelp, LockKeyhole, X } from 'lucide-react'
import { Studio } from './camera/Studio'
import { createShutter, type Shutter } from './camera/shutter'
import { FrameView } from './print/FrameView'
import { remainingGroups, groupsFor } from './print/catalog'
import { useStore } from 'zustand'
import { Review } from './session/Review'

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
          <li>Pilih bingkai lalu lihat pratinjaunya. Foto sama mengisi dua slot sekaligus.</li>
          <li>
            Tekan Mulai foto untuk memakai kamera, atau Pilih dari galeri untuk memakai foto yang sudah
            ada.
          </li>
          <li>
            Tekan Selesai foto kapan saja. Di layar Cek fotomu, pilih slot lalu tekan Salin untuk memakai
            foto sebelumnya. Kamu juga bisa mengisi slot kosong secara otomatis.
          </li>
          <li>
            Coba bingkai lain untuk memakai fotomu lagi. Simpan hasil sebelum menutup tab. Memuat ulang
            halaman akan menghapus sesi.
          </li>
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
        <p>Photobooth buat sendiri atau bareng teman. Pilih bingkai, hias, lalu simpan.</p>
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

type Screen = 'shoot' | 'review' | 'edit'
function Booth({
  entry,
  exit,
  changeFrame,
  hidden,
  shutter,
}: {
  entry: Entry
  exit: () => void
  changeFrame: () => void
  hidden: boolean
  shutter: Shutter
}) {
  const { booth } = entry
  const state = useStore(booth)
  const { slots, pending } = state
  const id = entry.template.format
  const template = { ...entry.template, groups: groupsFor(layout(id), entry.template.mode, state.links) }
  const [retake, setRetake] = useState<number>()

  const [screen, setScreen] = useState<Screen>(state.library.length ? 'review' : 'shoot')
  const [Editor, setEditor] = useState<typeof import('./editor/Editor').default>()
  const [warning, warn] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const epoch = useRef(0)
  const count = slots.filter(Boolean).length
  const groups = remainingGroups(template, slots)
  const active = retake === undefined ? groups[0] : targets(state, retake)
  function restart() {
    if (
      !state.library.length ||
      window.confirm('Mulai sesi baru? Semua foto dan hiasan di sesi ini akan dihapus.')
    ) {
      exit()
    }
  }
  function back() {
    setError('')
    epoch.current++
    setBusy(false)
    booth.getState().cancel()
    if (pending) return
    if (screen === 'edit' || retake !== undefined) {
      setRetake(undefined)
      setScreen('review')
      return
    }
    changeFrame()
  }
  function browse() {
    epoch.current++
    booth.getState().cancel()
    setBusy(false)
    setError('')
    changeFrame()
  }
  useEffect(() => {
    if (screen === 'edit' && !slots.every(Boolean)) setScreen('review')
  }, [screen, slots])
  useEffect(() => {
    if (!hidden) document.documentElement.scrollTop = 0
  }, [hidden, screen, pending])
  if (hidden && screen === 'shoot') return null

  function review(incomplete = false) {
    setRetake(undefined)
    setScreen('review')
    warn(incomplete)
  }
  function shot(photo: Blob) {
    const state = booth.getState()
    const group = retake === undefined ? remainingGroups(template, state.slots)[0] : [retake]
    if (group) state.put(group[0], photo)
    if (retake !== undefined || booth.getState().slots.every(Boolean)) review()
    setError('')
  }
  async function load(files: File[], index?: number) {
    const token = ++epoch.current
    setBusy(true)
    setError('')
    try {
      for (const file of files) {
        const state = booth.getState()
        const group = index === undefined ? remainingGroups(template, state.slots)[0] : [index]
        if (!group) break
        await state.propose(group[0], file)
        if (token !== epoch.current) return

        if (index !== undefined || booth.getState().slots.every(Boolean)) {
          review()
          break
        }
      }
    } catch {
      if (token === epoch.current) setError('Foto tidak bisa dibaca. Pilih JPEG atau PNG lain.')
    } finally {
      if (token === epoch.current) setBusy(false)
    }
  }
  async function next() {
    if (count !== slots.length) return warn(true)
    const token = ++epoch.current
    setBusy(true)
    setError('')
    try {
      const module = await import('./editor/Editor')
      if (token !== epoch.current) return
      setEditor(() => module.default)
      setScreen('edit')
    } catch {
      if (token === epoch.current)
        setError('Editor bingkai gagal dimuat. Foto tetap aman. Periksa koneksi dan coba lagi.')
    } finally {
      if (token === epoch.current) setBusy(false)
    }
  }
  return (
    <div hidden={hidden} style={hidden ? { display: 'none' } : undefined} className="landing in-studio">
      <header className="landing-header centered">
        <button aria-label="Kembali" onClick={back}>
          <ArrowLeft />
        </button>
        <Wordmark />
        <div className="header-actions">
          {!pending && screen !== 'edit' && (
            <button className="browse" aria-label="Ganti bingkai" title="Ganti bingkai" onClick={browse}>
              <LayoutTemplate size={21} />
              <span>Ganti bingkai</span>
            </button>
          )}
          <Help />
        </div>
      </header>
      {error && (
        <p className="booth-error" role="alert">
          {error}
        </p>
      )}
      {busy && <p role="status">Menyiapkan foto…</p>}
      {screen === 'shoot' ? (
        <Studio
          id={id}
          shutter={shutter}
          count={count}
          retake={retake}
          onShot={shot}
          busy={busy}
          pose={
            retake === undefined
              ? template.groups.findIndex((group) => group.includes(active?.[0])) + 1
              : undefined
          }
          poseCount={template.groups.length}
          shotsLeft={groups.length}
          target={active?.[0]}
          finish={retake === undefined ? () => review(count !== slots.length) : undefined}
          preview={
            <aside className="live">
              <FrameView template={template} edits={state.edits} slots={slots} highlight={active} />
              <b>{template.name}</b>
              <p aria-live="polite">
                {count}/{slots.length} terisi
              </p>
            </aside>
          }
          onFiles={(files) => load(files, retake)}
        />
      ) : screen === 'edit' && Editor && slots.every(Boolean) ? (
        <Editor
          restart={restart}
          layout={id}
          photos={slots as Photo[]}
          booth={booth}
          template={entry.template}
          changeFrame={browse}
        />
      ) : (
        <fieldset className="review-wrap" disabled={busy}>
          <Review
            template={entry.template}
            booth={booth}
            warning={warning}
            dismiss={() => warn(false)}
            shoot={(i) => {
              setError('')
              setRetake(i)
              setScreen('shoot')
            }}
            gallery={(i, f) => load([f], i)}
            next={next}
          />
        </fieldset>
      )}
    </div>
  )
}
export function App() {
  const [album] = useState(createAlbum)
  const [screen, show] = useState<'home' | 'catalog' | 'booth'>('home')
  const [version, open] = useState(0)
  const [shutter, setShutter] = useState<Shutter>()
  useEffect(() => () => shutter?.dispose(), [shutter])
  useEffect(() => {
    document.title = 'klik! · Photobooth personal'
  }, [])
  function browse() {
    show('catalog')
    document.documentElement.scrollTop = 0
  }
  function restart() {
    album.clear()
    open((v) => v + 1)
    browse()
  }
  return (
    <>
      {album.active && shutter && (
        <Booth
          key={version}
          entry={album.active}
          shutter={shutter}
          exit={restart}
          changeFrame={browse}
          hidden={screen !== 'booth'}
        />
      )}
      {screen !== 'booth' && (
        <div className="landing">
          <header className={screen === 'catalog' ? 'landing-header centered' : 'landing-header'}>
            {screen === 'catalog' && (
              <button
                aria-label="Kembali"
                onClick={() =>
                  album.active?.booth.getState().library.length ? show('booth') : show('home')
                }
              >
                <ArrowLeft />
              </button>
            )}
            <Wordmark />
            <Help />
          </header>
          {screen === 'catalog' ? (
            <Catalog
              restart={restart}
              album={album}
              choose={(item, chosen) => {
                if (!shutter) setShutter(createShutter())
                album.open(item, chosen)
                open((v) => v + 1)
                show('booth')
                document.documentElement.scrollTop = 0
              }}
            />
          ) : (
            <Welcome onStart={browse} />
          )}
        </div>
      )}
    </>
  )
}
export default App
