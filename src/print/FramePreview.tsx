import { useEffect, useRef, useState } from 'react'
import { X, Check, ArrowRight, Camera, Images } from 'lucide-react'
import { FrameView } from './FrameView'
import { inMode, type Template } from './catalog'
import { layout } from './layout'
import type { Album } from '../session/drafts'
import { validatePhoto } from '../session/store'
import { PhotoSelection } from '../session/PhotoSelection'
export type Choose = (t: Template, chosen?: Blob[]) => void
export function FramePreview({
  item,
  album,
  choose,
  cancel,
}: {
  item: Template
  album: Album
  choose: Choose
  cancel: () => void
}) {
  const [t, set] = useState(item)
  const [selecting, select] = useState(false)
  const [importing, setImporting] = useState(false)
  const [issue, setIssue] = useState('')
  const revision = useRef(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const { sources, saved, needsChoice, seed } = album.plan(t)
  const { pairs, slots } = layout(t.format)
  const state = saved?.booth.getState()
  const n = t.groups.length
  const current = album.active?.booth.getState()
  const reused = !!current?.library.length
  const resume = state && reused
  const transferred =
    !resume && !needsChoice && sources.length > 0
      ? slots.map((s) => {
          const i = t.groups.findIndex((g) => g.includes(s.id))
          const source = seed[i]
          return source ? { id: String(s.id), source } : null
        })
      : undefined
  useEffect(() => {
    const el = dialog.current!
    if (el.showModal) el.showModal()
    else el.setAttribute('open', '')
    return () => {
      revision.current++
      el.close?.()
    }
  }, [])
  async function importPhotos(files: File[]) {
    if (!files.length || importing) return
    if (files.length > n) {
      setIssue('Pilih maksimal ' + n + ' foto untuk susunan ini.')
      return
    }
    setIssue('')
    setImporting(true)
    const token = ++revision.current
    try {
      for (const file of files) {
        await validatePhoto(file)
        if (token !== revision.current) return
      }
    } catch {
      if (token === revision.current) {
        setIssue('Foto tidak bisa dibaca. Pilih JPEG atau PNG lain.')
        setImporting(false)
      }
      return
    }
    choose(t, files)
  }
  function close() {
    revision.current++
    dialog.current?.close?.()
    cancel()
  }
  return (
    <dialog
      ref={dialog}
      className="frame-dialog"
      aria-label={'Pratinjau ' + t.name}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <section>
        <button className="close-frame" onClick={close} aria-label="Tutup pratinjau">
          <X />
        </button>
        {selecting ? (
          <PhotoSelection
            sources={sources}
            limit={n}
            onConfirm={(photos) => choose(t, photos)}
            onCancel={() => select(false)}
          />
        ) : (
          <>
            <h2>{t.name}</h2>
            <div
              className={'frame-sample sample-' + t.theme.id}
              style={{ backgroundColor: t.theme.accent && t.theme.accent + '26' }}
            >
              <FrameView template={t} slots={resume ? state.slots : transferred} edits={state?.edits} />
            </div>
            {!!pairs.length && (
              <div className="segments" role="group" aria-label="Foto di slot berpasangan">
                {(['different', 'same'] as const).map((mode) => (
                  <button
                    key={mode}
                    aria-pressed={t.mode === mode}
                    disabled={importing}
                    onClick={() => {
                      setIssue('')
                      set(inMode(t, mode))
                    }}
                  >
                    {t.mode === mode && <Check size={16} />}
                    {mode === 'same' ? 'Foto sama' : 'Berbeda'}
                  </button>
                ))}
              </div>
            )}
            <p aria-live="polite">
              {resume
                ? 'Draf tersimpan · ' +
                  state.slots.filter(Boolean).length +
                  ' dari ' +
                  slots.length +
                  ' slot terisi'
                : transferred
                  ? transferred.filter(Boolean).length + ' dari ' + slots.length + ' slot terisi'
                  : n + ' jepretan · ' + slots.length + ' slot'}
              {t.mode === 'same' && !resume && (
                <small>
                  {t.format === 'mixed'
                    ? 'Dua pasang foto di atas, satu foto lebar di bawah.'
                    : 'Satu jepretan mengisi dua slot sejajar.'}
                </small>
              )}
            </p>
            <button
              className="primary"
              disabled={importing}
              onClick={() => (needsChoice ? select(true) : choose(t))}
            >
              {resume
                ? 'Lanjutkan desain'
                : needsChoice
                  ? 'Pilih foto'
                  : reused
                    ? 'Pakai bingkai'
                    : 'Mulai foto'}
              {reused ? <ArrowRight /> : <Camera />}
            </button>
            {!reused && (
              <label className="gallery-input preview-gallery">
                <Images size={20} aria-hidden />
                <span aria-live="polite">{importing ? 'Menyiapkan foto…' : 'Pilih dari galeri'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png"
                  multiple={n > 1}
                  disabled={importing}
                  onChange={(e) => {
                    const files = Array.from(e.target.files ?? [])
                    e.target.value = ''
                    void importPhotos(files)
                  }}
                />
              </label>
            )}
            {issue && (
              <div role="alert" className="booth-error">
                {issue}
              </div>
            )}
          </>
        )}
      </section>
    </dialog>
  )
}
