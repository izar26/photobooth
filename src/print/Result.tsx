import { useEffect, useRef, useState } from 'react'
import { Download, Share2 } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { prepare, renderPng, shareFile } from './export'
import type { Composition } from '../editor/model'

export function Result({
  doc,
  restart,
  disabled,
}: {
  doc: Composition
  restart: () => void
  disabled: boolean
}) {
  const [queue] = useState(prepare)
  const [failed, error] = useState(false)
  const [busy, loading] = useState(false)
  const [file, setFile] = useState<File>()
  const [url, setUrl] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const reduce = useReducedMotion()
  useEffect(() => {
    loading(false)
    return () => queue.cancel()
  }, [queue, doc.edits, disabled])
  useEffect(() => {
    if (!file) return
    const src = URL.createObjectURL(file)
    setUrl(src)
    dialog.current?.showModal()
    return () => URL.revokeObjectURL(src)
  }, [file])
  async function save() {
    error(false)
    loading(true)
    try {
      const result = await queue.run(renderPng(doc))
      if (result) setFile(result)
    } catch {
      error(true)
    } finally {
      loading(false)
    }
  }
  return (
    <>
      <button className="primary" disabled={busy || disabled} onClick={save}>
        <Download />
        {busy ? 'Menyiapkan PNG…' : 'Simpan foto'}
      </button>
      {failed && <p role="alert">Foto gagal disimpan. Coba simpan lagi.</p>}
      <dialog
        className="print-dialog"
        aria-label="Hasil foto"
        ref={dialog}
        onClose={() => {
          setFile(undefined)
          setUrl('')
        }}
      >
        {file && (
          <>
            <h2>Siap disimpan!</h2>
            <div className="print-slot" />
            <div className="output">
              <motion.img
                src={url}
                alt="Hasil cetakan klik!"
                initial={reduce ? false : { y: '-100%' }}
                animate={{ y: 0 }}
                transition={{ duration: 1.1, ease: 'easeOut' }}
              />
            </div>
            <div className="actions">
              <a className="primary" download={file.name} href={url}>
                <Download />
                Unduh PNG
              </a>
              {navigator.canShare?.({ files: [file] }) && (
                <button
                  onClick={async () => {
                    if ((await shareFile(file)) === 'fallback') error(true)
                  }}
                >
                  <Share2 />
                  Bagikan
                </button>
              )}
            </div>
            <p>
              {failed ? 'Bagikan tidak tersedia. ' : ''}
              <a href={url} target="_blank" rel="noreferrer">
                Buka gambar
              </a>{' '}
              untuk menyimpan manual.
            </p>
            <div className="actions">
              <button onClick={() => dialog.current?.close()}>Edit lagi</button>
              <button onClick={restart}>Sesi baru</button>
            </div>
          </>
        )}
      </dialog>
    </>
  )
}
