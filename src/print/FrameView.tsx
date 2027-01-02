import { matrix } from '../editor/filters'
import type { Crop, Edits } from '../editor/model'
import { useId, useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { type Template } from './catalog'
import { layout, paperClass } from './layout'
import type { Photo } from '../session/store'
import './frame-view.css'

export function useUrl(source?: Blob | null) {
  const [url, setUrl] = useState<string>()
  useEffect(() => {
    if (!source) {
      setUrl(undefined)
      return
    }
    const value = URL.createObjectURL(source)
    setUrl(value)
    return () => URL.revokeObjectURL(value)
  }, [source])
  return source ? url : undefined
}
export function Thumb({
  source,
  crop,
  filter,
}: {
  source: Blob
  crop?: Crop
  filter?: Edits['filter']
}) {
  const url = useUrl(source)
  return <FilteredImage src={url} crop={crop} filter={filter} />
}
export function FilteredImage({
  src,
  crop,
  filter,
}: {
  src?: string
  crop?: Crop
  filter?: Edits['filter']
}) {
  const id = useId()
  const tinted = filter && filter !== 'Asli'
  const point = (crop?.u ?? 0.5) * 100 + '% ' + (crop?.v ?? 0.5) * 100 + '%'
  return (
    <>
      {tinted && (
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
          <defs>
            <filter id={id} colorInterpolationFilters="sRGB">
              <feColorMatrix type="matrix" values={matrix(filter)} />
            </filter>
          </defs>
        </svg>
      )}
      <img
        src={src}
        alt=""
        style={{
          objectPosition: point,
          transformOrigin: point,
          transform: 'scale(' + (crop?.zoom ?? 1) + ')',
          filter: tinted ? 'url(#' + id + ')' : undefined,
        }}
      />
    </>
  )
}

type Props = {
  template: Template
  slots?: (Photo | null)[]
  edits?: Edits
  highlight?: number[]
  select?: (i: number) => void
  lazy?: boolean
}
export function FrameView({ template, slots, edits, highlight = [], select, lazy }: Props) {
  const { theme, format, groups } = template
  const custom = useUrl(edits?.custom)
  const geo = layout(format),
    uid = useId().replace(/:/g, '')
  return (
    <div
      className={'frame-view ' + paperClass(format)}
      style={{
        backgroundColor: edits?.paper ?? theme.paper,
        backgroundImage: !custom && theme.background ? 'url(' + theme.background + ')' : undefined,
        backgroundSize: '100% 100%',
        aspectRatio: geo.width / geo.height,
      }}
    >
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
        <defs>
          {geo.slots.map(
            (s) =>
              s.mask && (
                <clipPath key={s.id} id={uid + 'slot' + s.id} clipPathUnits="objectBoundingBox">
                  <path d={s.mask} />
                </clipPath>
              ),
          )}
        </defs>
      </svg>
      {geo.slots.map(({ x, y, w, h, mask, angle, z }, i) => {
        const style = {
          zIndex: z,
          transform: 'rotate(' + angle + 'deg)',
          clipPath: mask ? 'url(#' + uid + 'slot' + i + ')' : undefined,
          left: (x / geo.width) * 100 + '%',
          top: (y / geo.height) * 100 + '%',
          width: (w / geo.width) * 100 + '%',
          height: (h / geo.height) * 100 + '%',
        }
        const pos = groups.findIndex((g) => g.includes(i))
        const photo = slots?.[i]
        const inside = photo ? (
          <Thumb
            key={photo.id}
            source={photo.source}
            crop={edits?.crops[photo.id]}
            filter={edits?.filters[photo.id] ?? edits?.filter}
          />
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
                  backgroundPosition:
                    (pos % 2) * 100 + '% ' + ((Math.floor(pos / 2) % 4) * 100) / 3 + '%',
                  width: Math.max(1, (h * 4) / 3 / w) * 100 + '%',
                  height: Math.max(1, (w * 3) / 4 / h) * 100 + '%',
                  left: '50%',
                  top: '50%',
                  transform: 'translate(-50%,-50%)',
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
      <img
        src={custom ?? theme.art[format]}
        style={{ zIndex: 1 + Math.max(...geo.slots.map((s) => s.z)) }}
        className="frame-overlay"
        loading={lazy ? 'lazy' : 'eager'}
        alt=""
      />
    </div>
  )
}
