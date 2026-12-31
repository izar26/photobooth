import { useEffect, useState } from 'react'
import { Check, RefreshCw, ArrowLeftRight, Images, ArrowRight } from 'lucide-react'
import { useStore } from 'zustand'
import { createBooth, type Photo } from './store'
import './review.css'

function Thumb({ photo }: { photo: Photo }) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    const u = URL.createObjectURL(photo.source)
    setUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [photo])
  return <img alt="" src={url || undefined} />
}

export function Review({
  booth,
  retake,
  gallery,
  next,
}: {
  booth: ReturnType<typeof createBooth>
  retake: (n: number) => void
  gallery: (i: number, f: File) => void
  next: () => void
}) {
  const { slots, pending, confirm, cancel, swap } = useStore(booth)
  const [selected, select] = useState(0)
  const [moving, move] = useState(false)
  const i = pending?.index ?? selected
  if (pending)
    return (
      <main className="review">
        <h1>Ganti pose {i + 1}?</h1>
        <div className="shots compare">
          {[slots[i]!, pending.photo].map((p, j) => (
            <figure key={p.id}>
              <Thumb photo={p} />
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
  return (
    <main className="review">
      <h1>Cek fotomu</h1>
      <p role="status">
        {moving ? 'Pilih foto lain untuk bertukar posisi.' : 'Pilih foto untuk diganti atau ditukar.'}
      </p>
      <div className="shots">
        {slots.map(
          (p, n) =>
            p && (
              <button
                key={p.id}
                aria-label={'Pose ' + (n + 1)}
                aria-pressed={i === n}
                onClick={() => {
                  if (moving) swap(i, n)
                  move(false)
                  select(n)
                }}
              >
                <Thumb photo={p} />
                <span>
                  {n + 1} {n === i && <Check size={16} />}
                </span>
              </button>
            ),
        )}
      </div>
      <div className="actions">
        <button onClick={() => retake(i)}>
          <RefreshCw />
          Foto ulang
        </button>
        <button aria-pressed={moving} onClick={() => move(!moving)}>
          <ArrowLeftRight />
          {moving ? 'Batal' : 'Tukar'}
        </button>
        <label>
          <Images />
          Galeri
          <input
            type="file"
            accept="image/jpeg,image/png"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) gallery(i, f)
              e.target.value = ''
            }}
          />
        </label>
      </div>
      <button className="primary" onClick={next}>
        Pilih bingkai <ArrowRight />
      </button>
    </main>
  )
}
