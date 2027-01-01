import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { catalog, type Template } from './catalog'
import { layout } from './layout'
import type { Photo } from '../session/store'
import './frame-view.css'

export function Thumb({ source }: { source: Blob }) {
  const [url, setUrl] = useState<string>()
  useEffect(() => {
    const value = URL.createObjectURL(source)
    setUrl(value)
    return () => URL.revokeObjectURL(value)
  }, [source])
  return <img src={url} alt="" />
}

type Props = {
  template: Template
  slots?: (Photo | null)[]
  highlight?: number[]
  select?: (i: number) => void
}
export function FrameView({ template, slots, highlight = [], select }: Props) {
  const { theme, format, groups } = template
  const geo = layout(format)
  return (
    <div
      className={'frame-view ' + format}
      style={{ background: theme.paper, aspectRatio: geo.width / geo.height }}
    >
      {geo.slots.map(({ x, y, w, h }, i) => {
        const style = {
          left: (x / geo.width) * 100 + '%',
          top: (y / geo.height) * 100 + '%',
          width: (w / geo.width) * 100 + '%',
          height: (h / geo.height) * 100 + '%',
        }
        const pos = groups.findIndex((g) => g.includes(i))
        const photo = slots?.[i]
        const inside = photo ? (
          <Thumb key={photo.id} source={photo.source} />
        ) : select ? (
          <Plus size={21} />
        ) : (
          <span>{pos + 1}</span>
        )
        const className =
          'frame-cell' + (highlight.includes(i) ? ' highlighted' : '') + (photo ? ' filled' : '')
        if (!slots)
          return (
            <div key={i} className={className} style={style}>
              <div
                className="example"
                style={{
                  backgroundPosition: (pos % 2) * 100 + '% ' + (Math.floor(pos / 2) * 100) / 3 + '%',
                }}
              />
            </div>
          )
        return select ? (
          <button
            type="button"
            key={i}
            style={style}
            className={className}
            aria-pressed={highlight.includes(i)}
            aria-label={photo ? 'Pose ' + (i + 1) : 'Isi slot ' + (i + 1)}
            onClick={() => select(i)}
          >
            {inside}
          </button>
        ) : (
          <div key={i} style={style} className={className} data-filled={!!photo}>
            {inside}
          </div>
        )
      })}
      <img src={theme.art[format]} className="frame-overlay" alt="" />
    </div>
  )
}

export function Catalog({ choose }: { choose: (item: Template) => void }) {
  return (
    <main className="catalog">
      <h1>Pilih bingkai</h1>
      <p>Foto langsung atau isi dari galeri. Kamu bisa berhenti kapan saja.</p>
      <div className="frame-shelf">
        {catalog.map((t) => {
          const total = layout(t.format).slots.length
          return (
            <button key={t.name + t.format} onClick={() => choose(t)}>
              <div className="frame-sample">
                <FrameView template={t} />
              </div>
              <strong>{t.name}</strong>{' '}
              <span>
                {t.groups.length === total ? total + ' slot' : t.groups.length + ' foto · 2 salinan'}
              </span>
            </button>
          )
        })}
      </div>
      <small>Memuat ulang halaman akan menghapus sesi.</small>
    </main>
  )
}
