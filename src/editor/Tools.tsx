import { Dropdown } from '../Dropdown'
import { LinkControl } from '../session/LinkControl'
import type { BoothStore } from '../session/store'
import type { Template } from '../print/catalog'
import { hitSlot, slotMatrix } from '../print/geometry'
import { useRef, useState, type PointerEvent } from 'react'
import { createPortal } from 'react-dom'
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Trash2,
  Camera,
  Sticker,
  Type,
  Pencil,
  Copy,
  Eraser,
  Highlighter,
  PenTool,
  Ellipsis,
} from 'lucide-react'
import { Looks, PaletteRow, StickerShelf, TextShelf } from './Choices'
import { filters } from './filters'
import { stickerNames, type packs } from './packs'
import { layout } from '../print/layout'
import { center, clamp, type Art, type Composition, type Edits } from './model'
import { translate, toPrint, onStroke } from './gesture'
import './tools.css'

type Tab = 'Foto' | 'Stiker' | 'Teks' | 'Coret'
type Point = { x: number; y: number }
type Drag = { start: Point; edit: (point: Point) => Edits }
let serial = 0
const unique = () => String(++serial)
const tabs = { Foto: Camera, Stiker: Sticker, Teks: Type, Coret: Pencil }
const brushes = { Pena: PenTool, Stabilo: Highlighter, Titik: Ellipsis, Penghapus: Eraser }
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
    { width, height, slots } = layout(doc.layout)
  const [tab, setTab] = useState<Tab>('Foto')
  const [pose, setPose] = useState(0)
  const [single, perPhoto] = useState(false)
  const [brush, setBrush] = useState<keyof typeof brushes>('Pena')
  const [pack, setPack] = useState<keyof typeof packs>('Ikonik')
  const [id, selectItem] = useState('')
  const [positioning, setPositioning] = useState(false)
  function setId(next: string) {
    if (next !== id) setPositioning(false)
    selectItem(next)
  }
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
  function patched(patch: Partial<Art>) {
    return { ...e, art: e.art.map((a) => (a.id === id ? ({ ...a, ...patch } as Art) : a)) }
  }
  function update(patch: Partial<Art>) {
    commit(patched(patch))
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
      if (brush === 'Penghapus') {
        const tolerance = (width / event.currentTarget.getBoundingClientRect().width) * 9
        const erased = [...e.art]
          .reverse()
          .find((a) => a.kind === 'line' && onStroke(a, p.x, p.y, tolerance))
        if (erased) commit({ ...e, art: e.art.filter((a) => a !== erased) })
        return
      }
      const line: Art = {
        brush,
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
      perPhoto(true)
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
      drag.current = { start: p, edit: (q) => translate(e, a.id, q.x - p.x, q.y - p.y, width, height) }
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
        : translate(e, id, dx, dy, width, height),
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
  function placement() {
    const spots = [0, 1, -1, 2, -2].flatMap((row) =>
      [0, 1, -1].map((col) => ({ x: width / 2 + col * width * 0.29, y: height / 2 + row * 185 })),
    )
    const open = spots.find((p) =>
      e.art.every((a) => a.kind === 'line' || Math.hypot(a.x - p.x, a.y - p.y) > 165),
    )
    return { ...(open ?? spots[0]), scale: 1, angle: 0 }
  }
  function addText(value = 'Hari ini', font = 'Caveat', color = '#563228') {
    add({ ...placement(), kind: 'text', value, font, color, id: unique(), outline: true, scale: 1.4 })
  }
  const editing =
    selected && (tab === 'Teks' || tab === 'Stiker') && selected.kind !== 'line' ? selected : undefined
  const items = e.art.filter((a) => a.kind === (tab === 'Stiker' ? 'sticker' : 'text'))
  const transformTools = editing && (
    <>
      <Slider
        title="Ukuran"
        min={0.3}
        max={3}
        step={0.05}
        value={editing.scale}
        live={(v) => preview(v === undefined ? null : patched({ scale: v }))}
        change={(scale) => update({ scale })}
      />
      <Slider
        title="Putar"
        min={-180}
        max={180}
        value={editing.angle}
        live={(v) => preview(v === undefined ? null : patched({ angle: v }))}
        change={(angle) => update({ angle })}
      />
      {arrows}
    </>
  )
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
      <div className="tabs" role="group" aria-label="Alat hias">
        {(Object.keys(tabs) as Tab[]).map((t) => {
          const Icon = tabs[t]
          return (
            <button
              key={t}
              aria-pressed={tab === t}
              onClick={() => {
                setTab(t)
                setId('')
                if (t === 'Foto') perPhoto(false)
              }}
            >
              <Icon size={18} aria-hidden />
              {t}
            </button>
          )
        })}
      </div>
      <div className="tool-body" key={tab + (editing?.id ?? 'pick') + (single ? 'one' : 'all')}>
        {tab === 'Foto' && (
          <>
            <div className="scope" role="group" aria-label="Terapkan efek">
              <button aria-pressed={!single} onClick={() => perPhoto(false)}>
                Semua foto
              </button>
              <button aria-pressed={single} onClick={() => perPhoto(true)}>
                Per foto
              </button>
            </div>
            {!single ? (
              <>
                {Object.values(e.filters).some(Boolean) && (
                  <p className="tool-tip">Memilih filter di sini mengganti efek per foto.</p>
                )}
                <Looks
                  source={photo.source}
                  current={e.filter}
                  change={(filter) => commit({ ...e, filter, filters: {} })}
                />
                <div className="lineup paper-tools">
                  <label>
                    Kertas
                    <input
                      type="color"
                      value={e.paper}
                      onChange={(ev) => commit({ ...e, paper: ev.target.value })}
                    />
                  </label>
                  <label>
                    Tanggal
                    <input
                      type="date"
                      value={e.date}
                      onChange={(ev) => commit({ ...e, date: ev.target.value })}
                    />
                  </label>
                </div>
              </>
            ) : (
              <>
                <label>
                  Pose
                  <Dropdown
                    label="Pose"
                    value={String(pose)}
                    onChange={(value) => setPose(Number(value))}
                    options={slots.map((_, i) => ({ value: String(i), label: 'Foto ' + (i + 1) }))}
                  />
                </label>
                <LinkControl booth={booth} template={template} index={pose} />
                <label>
                  Efek foto ini
                  <Dropdown
                    label="Efek foto ini"
                    value={e.filters[photo.id] ?? ''}
                    onChange={(value) =>
                      commit({
                        ...e,
                        filters: {
                          ...e.filters,
                          [photo.id]: (value || undefined) as Edits['filter'] | undefined,
                        },
                      })
                    }
                    options={[{ value: '', label: 'Ikuti semua foto' }, ...filters]}
                  />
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
                <p className="tool-tip">
                  Ketuk foto di bingkai untuk memilihnya. Seret untuk mengatur posisi.
                </p>
              </>
            )}
          </>
        )}
        {(tab === 'Teks' || tab === 'Stiker') && (
          <>
            {!!items.length && (
              <div className="item-picker">
                <Dropdown
                  label="Pilih hiasan"
                  value={editing?.id ?? ''}
                  onChange={setId}
                  options={[
                    { value: '', label: 'Pilih hiasan' },
                    ...items.map((a, i) => ({
                      value: a.id,
                      label:
                        i +
                        1 +
                        '. ' +
                        (a.kind === 'text' ? a.value : a.kind === 'sticker' ? stickerNames[a.key] : tab),
                    })),
                  ]}
                />
                {editing && (
                  <button className="soft" onClick={() => (tab === 'Teks' ? addText() : setId(''))}>
                    + Tambah {tab.toLowerCase()}
                  </button>
                )}
              </div>
            )}
            {!editing &&
              (tab === 'Stiker' ? (
                <StickerShelf
                  pack={pack}
                  setPack={setPack}
                  pick={(key) => add({ ...placement(), kind: 'sticker', key, id: unique() })}
                />
              ) : (
                <>
                  <button className="soft add-caption" onClick={() => addText()}>
                    + Tambah teks
                  </button>
                  <p className="tool-tip">Atau pilih gaya, lalu ubah tulisannya.</p>
                  <TextShelf pick={addText} />
                </>
              ))}
            {editing && (
              <>
                {editing.kind === 'text' && !positioning && (
                  <>
                    <label>
                      Teks
                      <input
                        maxLength={32}
                        value={editing.value}
                        onChange={(ev) => update({ value: ev.target.value })}
                      />
                    </label>
                    <div className="lineup">
                      <label>
                        Font
                        <Dropdown
                          label="Font"
                          previewFont
                          value={editing.font}
                          onChange={(font) => update({ font })}
                          options={['Caveat', 'Fraunces', 'Nunito', 'Lobster', 'Bagel', 'Bodoni']}
                        />
                      </label>
                      <button
                        className="soft"
                        aria-pressed={!!editing.outline}
                        onClick={() => update({ outline: !editing.outline })}
                      >
                        Garis tepi
                      </button>
                    </div>
                    <PaletteRow current={editing.color} change={(color) => update({ color })} />
                  </>
                )}
                <p className="tool-tip">Seret {tab.toLowerCase()} di foto untuk memindahkannya.</p>
                {(editing.kind === 'sticker' || positioning) && transformTools}
                <div className={editing.kind === 'text' ? 'item-actions with-position' : 'item-actions'}>
                  {editing.kind === 'text' && (
                    <button className="soft" onClick={() => setPositioning(!positioning)}>
                      {positioning ? 'Edit teks' : 'Ukuran & posisi'}
                    </button>
                  )}
                  <button
                    className="soft"
                    onClick={() =>
                      add({
                        ...editing,
                        id: unique(),
                        x: editing.x + (editing.x > width / 2 ? -68 : 68),
                        y: editing.y + (editing.y > height / 2 ? -95 : 95),
                      })
                    }
                  >
                    <Copy size={17} />
                    Salin
                  </button>
                  <button
                    className="soft"
                    onClick={() => commit({ ...e, art: e.art.filter((a) => a.id !== id) })}
                  >
                    <Trash2 size={17} />
                    Hapus
                  </button>
                </div>
              </>
            )}
          </>
        )}
        {tab === 'Coret' && (
          <>
            <div className="brushes">
              {(Object.keys(brushes) as (keyof typeof brushes)[]).map((b) => {
                const Icon = brushes[b]
                return (
                  <button
                    key={b}
                    aria-pressed={b === brush}
                    onClick={() => {
                      setBrush(b)
                      if (b !== 'Penghapus') setSize(b === 'Stabilo' ? 32 : b === 'Titik' ? 16 : 10)
                    }}
                  >
                    <Icon size={22} />
                    {b}
                  </button>
                )
              })}
            </div>
            {brush !== 'Penghapus' && (
              <>
                <PaletteRow current={color} change={setColor} />
                <Slider title="Tebal" min={3} max={50} value={size} change={setSize} />
                <svg className="brush-sample" viewBox="0 0 300 42" aria-hidden>
                  <path
                    d="M32 26 Q72 -1 126 21 T268 16"
                    fill="none"
                    stroke={color}
                    strokeWidth={size * 0.46}
                    strokeLinecap="round"
                    strokeDasharray={brush === 'Titik' ? '.1 ' + size * 0.9 : undefined}
                    opacity={brush === 'Stabilo' ? 0.42 : 1}
                  />
                </svg>
              </>
            )}
            <p className="tool-tip">
              {brush === 'Penghapus'
                ? 'Ketuk satu coretan untuk menghapusnya. Foto dan hiasan lain tetap aman.'
                : 'Gambar langsung di atas foto dengan jari atau mouse.'}
            </p>
          </>
        )}
      </div>
    </div>
  )
}
function Slider({
  title,
  min,
  max,
  step = 1,
  value,
  change,
  live,
}: {
  title: string
  min: number
  max: number
  step?: number
  value: number
  change: (v: number) => void
  live?: (v: number | undefined) => void
}) {
  const [v, setV] = useState<number>()
  const update = () => {
    if (v !== undefined && (live || v !== value)) change(v)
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
        onChange={(ev) => {
          setV(+ev.target.value)
          live?.(+ev.target.value)
        }}
        onPointerUp={update}
        onKeyUp={update}
        onBlur={update}
        onPointerCancel={() => {
          setV(undefined)
          live?.(undefined)
        }}
      />
    </label>
  )
}
