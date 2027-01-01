import { LinkControl } from '../session/LinkControl'
import type { BoothStore } from '../session/store'
import type { Template } from '../print/catalog'
import { hitSlot, slotMatrix } from '../print/geometry'
import { useRef, useState, type PointerEvent } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Trash2 } from 'lucide-react'
import { stickers } from '../print/art'
import { layout } from '../print/layout'
import { center, clamp, type Art, type Composition, type Edits } from './model'
import { translate, toPrint } from './gesture'
import './tools.css'

type Tab = 'Foto' | 'Stiker' | 'Teks' | 'Coret'
type Point = { x: number; y: number }
type Drag = { start: Point; edit: (point: Point) => Edits }
let serial = 0
const unique = () => String(++serial)
const labels = ['Bunga', 'Hati', 'Bintang', 'Ceri', 'Pita', 'Senyum']
export function Tools({
  booth,
  template,
  doc,
  commit,
  preview,
  stage,
}: {
  booth: BoothStore
  template: Template
  doc: Composition
  commit: (next: Edits) => void
  preview: (next: Edits | null) => void
  stage: React.RefObject<HTMLDivElement | null>
}) {
  const e = doc.edits,
    { width, slots } = layout(doc.layout)
  const [tab, setTab] = useState<Tab>('Foto')
  const [pose, setPose] = useState(0)
  const [id, setId] = useState('')
  const [color, setColor] = useState('#563228')
  const [size, setSize] = useState(10)
  const drag = useRef<Drag | null>(null)
  const selected = e.art.find((a) => a.id === id)
  const photo = doc.photos[pose]
  const crop = e.crops[photo.id] ?? center
  const cropChange = (values: Partial<typeof crop>) => ({
    ...e,
    crops: { ...e.crops, [photo.id]: { ...crop, ...values } },
  })
  function add(a: Art) {
    setId(a.id)
    commit({ ...e, art: [...e.art, a] })
  }
  function update(patch: Partial<Art>) {
    commit({ ...e, art: e.art.map((a) => (a.id === id ? ({ ...a, ...patch } as Art) : a)) })
  }
  function point(event: PointerEvent) {
    const r = event.currentTarget.getBoundingClientRect()
    return toPrint(event.clientX - r.left, event.clientY - r.top, r.width / width)
  }
  function down(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0) return
    const p = point(event)
    event.currentTarget.setPointerCapture(event.pointerId)
    if (tab === 'Coret') {
      const line: Art = {
        kind: 'line',
        color,
        width: size,
        id: unique(),
        x: 0,
        y: 0,
        angle: 0,
        scale: 1,
        points: [p.x, p.y],
      }
      drag.current = {
        start: p,
        edit: (q) => {
          line.points.push(q.x, q.y)
          return { ...e, art: [...e.art, { ...line, points: [...line.points] }] }
        },
      }
    } else if (tab === 'Foto') {
      const n = hitSlot(layout(doc.layout), p.x, p.y)
      if (n < 0) return
      setPose(n)
      const inverse = slotMatrix(slots[n]).inverse(),
        start = inverse.transformPoint(p)
      const target = doc.photos[n].id,
        c = e.crops[target] ?? center
      drag.current = {
        start: p,
        edit: (q) => ({
          ...e,
          crops: {
            ...e.crops,
            [target]: {
              ...c,
              u: clamp(c.u + (start.x - inverse.transformPoint(q).x) / slots[n].w),
              v: clamp(c.v + (start.y - inverse.transformPoint(q).y) / slots[n].h),
            },
          },
        }),
      }
    } else {
      const a = [...e.art]
        .reverse()
        .find(
          (a) =>
            a.kind !== 'line' &&
            Math.abs(a.x - p.x) <
              (a.kind === 'text' ? Math.max(60, a.value.length * 16) : 90) * a.scale &&
            Math.abs(a.y - p.y) < 90 * a.scale,
        )
      if (!a) return
      setId(a.id)
      setTab(a.kind === 'text' ? 'Teks' : 'Stiker')
      drag.current = { start: p, edit: (q) => translate(e, a.id, q.x - p.x, q.y - p.y, width) }
    }
  }
  function move(event: PointerEvent, end = false) {
    if (!drag.current || !event.isPrimary) return
    const p = point(event),
      { start, edit } = drag.current
    if (end) {
      drag.current = null
      if (tab === 'Coret' || Math.hypot(start.x - p.x, start.y - p.y) > 1) commit(edit(p))
      else preview(null)
    } else preview(edit(p))
  }
  function shift(dx: number, dy: number) {
    commit(
      tab === 'Foto'
        ? cropChange({ u: clamp(crop.u - dx / 300), v: clamp(crop.v - dy / 300) })
        : translate(e, id, dx, dy, width),
    )
  }
  const arrows = (
    <div className="actions">
      {[
        [0, -20],
        [-20, 0],
        [20, 0],
        [0, 20],
      ].map(([x, y], i) => {
        const Icon = [ChevronUp, ChevronLeft, ChevronRight, ChevronDown][i]
        return (
          <button
            key={i}
            aria-label={'Geser ' + ['atas', 'kiri', 'kanan', 'bawah'][i]}
            onClick={() => shift(x, y)}
          >
            <Icon />
          </button>
        )
      })}
    </div>
  )
  const pos = { x: width / 2, y: 860, scale: 1, angle: 0 }
  const items = e.art.filter((a) => a.kind === (tab === 'Stiker' ? 'sticker' : 'text'))
  return (
    <div className="tools">
      {stage.current &&
        createPortal(
          <div
            className="touch"
            onPointerDown={down}
            onPointerMove={(e) => move(e)}
            onPointerUp={(e) => move(e, true)}
            onPointerCancel={() => {
              drag.current = null
              preview(null)
            }}
          />,
          stage.current,
        )}
      <div className="tabs">
        {(['Foto', 'Stiker', 'Teks', 'Coret'] as const).map((t) => (
          <button
            key={t}
            aria-pressed={tab === t}
            onClick={() => {
              setTab(t)
              setId('')
            }}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === 'Foto' && (
        <>
          <div className="lineup">
            <label>
              Filter
              <select
                aria-label="Filter"
                value={e.filter}
                onChange={(ev) => commit({ ...e, filter: ev.target.value as Edits['filter'] })}
              >
                {['Asli', 'Hangat', 'Hitam Putih'].map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </select>
            </label>
            <label>
              Kertas
              <input
                type="color"
                value={e.paper}
                onChange={(ev) => commit({ ...e, paper: ev.target.value })}
              />
            </label>
          </div>
          <label>
            Tanggal
            <input
              type="date"
              value={e.date}
              onChange={(ev) => commit({ ...e, date: ev.target.value })}
            />
          </label>
          <label>
            Pose
            <select value={pose} onChange={(ev) => setPose(+ev.target.value)}>
              {slots.map((_, i) => (
                <option key={i} value={i}>
                  Foto {i + 1}
                </option>
              ))}
            </select>
          </label>
          <LinkControl booth={booth} template={template} index={pose} />
          <label>
            Efek foto ini
            <select
              aria-label="Efek foto ini"
              value={e.filters[photo.id] ?? ''}
              onChange={(ev) =>
                commit({
                  ...e,
                  filters: {
                    ...e.filters,
                    [photo.id]: (ev.target.value || undefined) as Edits['filter'] | undefined,
                  },
                })
              }
            >
              <option value="">Ikuti semua foto</option>
              {['Asli', 'Hangat', 'Hitam Putih'].map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </label>
          <Slider
            title="Zoom"
            min={1}
            max={4}
            step={0.05}
            value={crop.zoom}
            change={(zoom) => commit(cropChange({ zoom }))}
          />
          {arrows}
        </>
      )}
      {tab === 'Stiker' && (
        <div className="sticker-choices">
          {Object.entries(stickers).map(([key, url], i) => (
            <button key={key} onClick={() => add({ ...pos, kind: 'sticker', id: unique(), key })}>
              <img src={url} alt={labels[i]} />
            </button>
          ))}
        </div>
      )}
      {tab === 'Teks' && (
        <button
          className="soft"
          onClick={() =>
            add({ ...pos, id: unique(), kind: 'text', value: 'Hari ini', font: 'Caveat', color })
          }
        >
          + Tambah teks
        </button>
      )}
      {tab === 'Coret' && (
        <>
          <p>Gambar langsung di atas foto dengan jari atau mouse.</p>
          <label>
            Warna
            <input type="color" value={color} onChange={(ev) => setColor(ev.target.value)} />
          </label>
          <Slider title="Tebal" min={3} max={40} value={size} change={setSize} />
        </>
      )}
      {(tab === 'Teks' || tab === 'Stiker') && items.length > 0 && (
        <>
          <label>
            Pilih
            <select value={id} onChange={(ev) => setId(ev.target.value)}>
              <option value="">Pilih hiasan</option>
              {items.map((a, i) => (
                <option key={a.id} value={a.id}>
                  {i + 1}. {a.kind === 'text' ? a.value : tab}
                </option>
              ))}
            </select>
          </label>
          {selected && (
            <>
              {selected.kind === 'text' && (
                <>
                  <label>
                    Teks
                    <input
                      maxLength={32}
                      value={selected.value}
                      onChange={(ev) => update({ value: ev.target.value })}
                    />
                  </label>
                  <div className="lineup">
                    <label>
                      Font
                      <select value={selected.font} onChange={(ev) => update({ font: ev.target.value })}>
                        {['Caveat', 'Fraunces', 'Nunito'].map((f) => (
                          <option key={f}>{f}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Warna
                      <input
                        type="color"
                        value={selected.color}
                        onChange={(ev) => update({ color: ev.target.value })}
                      />
                    </label>
                  </div>
                </>
              )}
              <Slider
                title="Ukuran"
                min={0.3}
                max={3}
                step={0.05}
                value={selected.scale}
                change={(scale) => update({ scale })}
              />
              <Slider
                title="Putar"
                min={-180}
                max={180}
                value={selected.angle}
                change={(angle) => update({ angle })}
              />
              {arrows}
              <button
                className="soft"
                onClick={() => commit({ ...e, art: e.art.filter((a) => a.id !== id) })}
              >
                <Trash2 size={16} /> Hapus
              </button>
            </>
          )}
        </>
      )}
    </div>
  )
}
import { createPortal } from 'react-dom'
function Slider({
  title,
  min,
  max,
  step = 1,
  value,
  change,
}: {
  title: string
  min: number
  max: number
  step?: number
  value: number
  change: (v: number) => void
}) {
  const [v, setV] = useState<number>()
  const update = () => {
    if (v !== undefined && v !== value) change(v)
    setV(undefined)
  }
  return (
    <label>
      {title}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={v ?? value}
        onChange={(ev) => setV(+ev.target.value)}
        onPointerUp={update}
        onKeyUp={update}
        onBlur={update}
        onPointerCancel={() => setV(undefined)}
      />
    </label>
  )
}
