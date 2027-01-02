import { Check, Palette } from 'lucide-react'
import { FilteredImage, useUrl } from '../print/FrameView'
import { stickers } from '../print/art'
import { packs } from './packs'
import { filters, type Filter } from './filters'

export function Looks({
  source,
  current,
  change,
}: {
  source: Blob
  current: Filter
  change: (f: Filter) => void
}) {
  const url = useUrl(source)
  return (
    <div className="looks" role="group" aria-label="Filter">
      {filters.map((f) => (
        <button key={f} aria-pressed={current === f} onClick={() => change(f)}>
          <span>
            <FilteredImage src={url} filter={f} />
            {current === f && <Check size={18} aria-hidden />}
          </span>
          {f}
        </button>
      ))}
    </div>
  )
}

type Pack = keyof typeof packs
export function StickerShelf({
  pick,
  pack,
  setPack,
}: {
  pick: (key: string) => void
  pack: Pack
  setPack: (pack: Pack) => void
}) {
  return (
    <>
      <div className="pack-choices" role="group" aria-label="Koleksi stiker">
        {(Object.keys(packs) as (keyof typeof packs)[]).map((name) => (
          <button key={name} aria-pressed={pack === name} onClick={() => setPack(name)}>
            {name}
          </button>
        ))}
      </div>
      <div className="sticker-choices">
        {Object.entries(packs[pack]).map(([key, label]) => (
          <button key={key} title={label} onClick={() => pick(key)}>
            <img src={stickers[key]} alt={label} />
          </button>
        ))}
      </div>
    </>
  )
}

const captions = [
  ['Besties', 'Lobster', '#bd3456'],
  ['Hari ini', 'Caveat', '#563228'],
  ['LOVE!', 'Bagel', '#d44350'],
  ['Our story', 'Bodoni', '#4c3478'],
  ['Bikin kangen', 'Fraunces', '#395c40'],
  ['Klik dulu!', 'Nunito', '#254da4'],
]
export function TextShelf({ pick }: { pick: (text: string, font: string, color: string) => void }) {
  return (
    <div className="captions">
      {captions.map(([text, font, color]) => (
        <button key={text} style={{ fontFamily: font, color }} onClick={() => pick(text, font, color)}>
          {text}
        </button>
      ))}
    </div>
  )
}

const colors = [
  ['Cokelat', '#563228'],
  ['Putih', '#ffffff'],
  ['Merah', '#d33352'],
  ['Merah muda', '#ff9ec4'],
  ['Kuning', '#ffcd4a'],
  ['Hijau', '#43a480'],
  ['Biru', '#4264bf'],
  ['Ungu', '#a86de3'],
]
export function PaletteRow({ current, change }: { current: string; change: (color: string) => void }) {
  return (
    <div className="ink-row" role="group" aria-label="Warna">
      {colors.map(([name, color]) => (
        <button
          aria-label={name}
          title={name}
          key={color}
          aria-pressed={current === color}
          onClick={() => change(color)}
        >
          <span style={{ backgroundColor: color }} />
        </button>
      ))}
      <label title="Warna lain">
        <Palette aria-hidden size={19} />
        <input
          aria-label="Warna lain"
          type="color"
          value={current}
          onChange={(ev) => change(ev.target.value)}
        />
      </label>
    </div>
  )
}
