import { useEffect, useRef, useState } from 'react'
import { Download, Share2, Check } from 'lucide-react'
import { prepare, renderPng, shareFile } from './export'
import type { Composition } from '../editor/model'
export function Result({
  doc,
  restart,
  disabled,
  changeFrame,
}: {
  doc: Composition
  restart: () => void
  disabled: boolean
  changeFrame: () => void
}) {
  const [queue] = useState(prepare)
  const [failed, error] = useState('')
  const [copies, set] = useState<1 | 2>(1)
  const [result, show] = useState<{ file: File; url: string }>()
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, toggle] = useState(false)
  useEffect(() => {
    if (!open) return
    dialog.current?.showModal()
    let active = true,
      url = ''
    show(undefined)
    error('')
    queue
      .run(renderPng(doc, copies))
      .then((file) => {
        if (active && file) {
          url = URL.createObjectURL(file)
          show({ file, url })
        }
      })
      .catch(() => {
        if (active)
          error(
            copies === 2
              ? 'Dua hasil gagal dibuat. Coba satu hasil.'
              : 'Foto gagal disimpan. Coba simpan lagi.',
          )
      })
    return () => {
      active = false
      queue.cancel()
      if (url) URL.revokeObjectURL(url)
    }
  }, [queue, open, copies, doc.edits, doc.photos])
  function close() {
    dialog.current?.close()
    toggle(false)
    show(undefined)
    error('')
  }
  return (
    <>
      <button
        className="primary"
        disabled={disabled}
        onClick={() => {
          set(1)
          toggle(true)
        }}
      >
        <Download />
        Simpan foto
      </button>
      <dialog
        className="print-dialog"
        aria-label="Hasil foto"
        ref={dialog}
        onCancel={(e) => {
          e.preventDefault()
          close()
        }}
      >
        <h2>{result ? 'Siap disimpan!' : 'Hasil fotomu'}</h2>
        <div className="segments" role="group" aria-label="Jumlah hasil">
          {([1, 2] as const).map((n) => (
            <button
              key={n}
              aria-pressed={copies === n}
              onClick={() => {
                if (n !== copies) {
                  queue.cancel()
                  show(undefined)
                  set(n)
                }
              }}
            >
              {n === copies && <Check size={16} />}
              {n} hasil
            </button>
          ))}
        </div>
        <small>
          {copies} lembar{doc.layout === 'ticket' ? ' berisi ' + copies * 2 + ' tiket' : ''} dalam satu
          PNG
        </small>
        {result ? (
          <>
            <div className="print-slot" />
            <div className="output">
              <img src={result.url} alt="Hasil cetakan klik!" />
            </div>
            <div className="actions">
              <a className="primary" download={result.file.name} href={result.url}>
                <Download />
                Unduh PNG
              </a>
              {navigator.canShare?.({ files: [result.file] }) && (
                <button
                  onClick={async () => {
                    if ((await shareFile(result.file)) === 'fallback') error('Bagikan tidak tersedia.')
                  }}
                >
                  <Share2 />
                  Bagikan
                </button>
              )}
            </div>
            <p>
              <a href={result.url} target="_blank" rel="noreferrer">
                Buka gambar
              </a>{' '}
              untuk menyimpan manual.
            </p>
          </>
        ) : (
          !failed && <p role="status">Menyiapkan PNG…</p>
        )}
        {failed && <p role="alert">{failed}</p>}
        <div className="actions">
          <button onClick={close}>Edit lagi</button>
          <button
            onClick={() => {
              close()
              changeFrame()
            }}
          >
            Coba bingkai lain
          </button>
        </div>
        <button className="new-session" onClick={restart}>
          Mulai sesi baru
        </button>
      </dialog>
    </>
  )
}
