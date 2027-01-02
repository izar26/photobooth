import { useState, useRef } from 'react'
import { Heart, Search, ChevronDown, X, ArrowUp } from 'lucide-react'
import { catalog, inMode, type Template } from './catalog'
import { FrameView } from './FrameView'
import { FramePreview, type Choose } from './FramePreview'
import { layout } from './layout'
import type { Album } from '../session/drafts'
import './catalog.css'
// Keep the original catalogue order stable for existing sessions. The shelf mixes
// new and classic designs so the first screen shows different photo layouts.
const featured = [
  'ballet',
  'midnight',
  'berry',
  'seoul',
  'journal',
  'pearl',
  'orbit',
  'theater',
  'lime',
  'press',
  'pixel',
  'lilac',
]
const rank = (t: Template) => {
  const index = featured.indexOf(t.theme.id)
  return index < 0 ? featured.length : index
}
const shelf = [...catalog].sort((a, b) => rank(a) - rank(b))
const sizes = [...new Set(shelf.map((t) => layout(t.format).slots.length))].sort((a, b) => a - b)
const key = 'klik-favorites'
function load(): string[] {
  try {
    const ids = JSON.parse(localStorage.getItem(key) ?? '[]')
    if (Array.isArray(ids)) return ids
  } catch {}
  return []
}
export function Catalog({
  album,
  choose,
  restart,
}: {
  album: Album
  choose: Choose
  restart: () => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const [item, show] = useState<Template>()
  const [favorites, save] = useState(load)
  const [filter, set] = useState('Semua')
  const [query, search] = useState('')
  const [size, setSlots] = useState('')
  const term = query.trim().toLowerCase()
  function clear() {
    search('')
    set('Semua')
    setSlots('')
  }
  const list = shelf.filter(
    (t) =>
      (filter === 'Semua' ||
        filter === t.category ||
        (filter === 'Favorit' && favorites.includes(t.id))) &&
      (!size || layout(t.format).slots.length === Number(size)) &&
      (t.name + ' ' + t.category).toLowerCase().includes(term),
  )
  return (
    <main className="catalog">
      <h1>Pilih bingkai</h1>
      <p>
        {album.active?.booth.getState().library.length
          ? 'Foto dan editanmu tetap tersimpan selama sesi ini.'
          : 'Intip ' + catalog.length + ' bingkai dan simpan favoritmu dengan ikon hati.'}
      </p>
      <div className="find-design">
        <div className="search-design">
          <Search size={19} aria-hidden />
          <input
            ref={input}
            type="search"
            placeholder="Cari bingkai"
            aria-label="Cari bingkai"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          {query && (
            <button aria-label="Hapus pencarian" onClick={() => search('')}>
              <X size={18} />
            </button>
          )}
        </div>
        <label className="size-filter">
          <select aria-label="Jumlah slot" value={size} onChange={(e) => setSlots(e.target.value)}>
            <option value="">Semua slot</option>
            {sizes.map((n) => (
              <option key={n} value={n}>
                {n} slot
              </option>
            ))}
          </select>
          <ChevronDown size={16} aria-hidden />
        </label>
      </div>
      <div className="categories" role="group" aria-label="Kategori">
        {['Semua', 'Favorit', ...new Set(catalog.map((t) => t.category))].map((f) => (
          <button key={f} aria-pressed={filter === f} onClick={() => set(f)}>
            {f === 'Favorit' && <Heart size={16} />}
            {f}
          </button>
        ))}
      </div>
      <div className="shelf-info">
        <span role="status">{list.length} bingkai</span>
        {(size || query || filter !== 'Semua') && <button onClick={clear}>Hapus filter</button>}
      </div>
      <div className="frame-shelf">
        {list.map((t) => {
          const draft = album.modes.get(t.id)
          const fav = favorites.includes(t.id)
          const { slots, pairs } = layout(t.format)
          const label = t.name + ' ' + slots.length + ' slot'
          return (
            <article key={t.id}>
              <button className="design" aria-label={label} onClick={() => show(draft ?? t)}>
                <div
                  className={'frame-sample sample-' + t.theme.id}
                  style={{ backgroundColor: t.theme.accent && t.theme.accent + '26' }}
                >
                  <FrameView template={t} lazy />
                  {draft && album.plan(draft).saved?.booth.getState().slots.some(Boolean) && (
                    <span className="draft-label">Draf</span>
                  )}
                </div>
                <strong>{t.name}</strong>
                <span>
                  {slots.length} slot
                  {pairs.length
                    ? ' · ' + inMode(t, 'same').groups.length + ' atau ' + slots.length + ' foto'
                    : ''}
                </span>
              </button>
              <button
                aria-pressed={fav}
                aria-label={'Favorit ' + label}
                className="favorite"
                onClick={() => {
                  const next = fav ? favorites.filter((k) => k !== t.id) : [...favorites, t.id]
                  save(next)
                  try {
                    localStorage.setItem(key, JSON.stringify(next))
                  } catch {}
                }}
              >
                <Heart size={19} fill={fav ? 'currentColor' : 'none'} />
              </button>
            </article>
          )
        })}
      </div>
      {!list.length && (
        <p>
          {filter === 'Favorit' && !favorites.length
            ? 'Ketuk ikon hati pada bingkai untuk menyimpannya di sini.'
            : 'Belum ada yang cocok. Coba nama atau filter lain.'}
        </p>
      )}
      {!!album.active?.booth.getState().library.length && (
        <div>
          <button
            className="soft"
            onClick={() => {
              if (window.confirm('Mulai sesi baru? Semua foto dan hiasan di sesi ini akan dihapus.'))
                restart()
            }}
          >
            Mulai sesi baru
          </button>
        </div>
      )}
      {list.length > 8 && (
        <button
          className="back-to-filter"
          onClick={() => {
            input.current?.focus({ preventScroll: true })
            window.scrollTo({ top: 0 })
          }}
        >
          <ArrowUp size={18} />
          Kembali ke filter
        </button>
      )}
      <small>Memuat ulang halaman akan menghapus sesi.</small>
      {item && <FramePreview item={item} choose={choose} album={album} cancel={() => show(undefined)} />}
    </main>
  )
}
