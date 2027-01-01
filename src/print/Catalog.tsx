import { useState } from 'react'
import { Heart } from 'lucide-react'
import { catalog, inMode, type Template } from './catalog'
import { FrameView } from './FrameView'
import { FramePreview, type Choose } from './FramePreview'
import { layout } from './layout'
import type { Album } from '../session/drafts'
import './catalog.css'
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
  const [item, show] = useState<Template>()
  const [favorites, save] = useState(load)
  const [filter, set] = useState('Semua')
  const list = catalog.filter(
    (t) =>
      filter === 'Semua' || filter === t.category || (filter === 'Favorit' && favorites.includes(t.id)),
  )
  return (
    <main className="catalog">
      <h1>Pilih bingkai</h1>
      <p>
        {album.active?.booth.getState().library.length
          ? 'Foto dan editanmu tetap tersimpan selama sesi ini.'
          : 'Pilih desain favoritmu, lalu intip hasilnya sebelum berfoto.'}
      </p>
      <div className="categories" role="group" aria-label="Kategori">
        {['Semua', 'Favorit', ...new Set(catalog.map((t) => t.category))].map((f) => (
          <button key={f} aria-pressed={filter === f} onClick={() => set(f)}>
            {f === 'Favorit' && <Heart size={16} />}
            {f}
          </button>
        ))}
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
                <div className={'frame-sample sample-' + t.theme.id}>
                  <FrameView template={t} />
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
      {!list.length && <p>Ketuk ikon hati pada bingkai untuk menyimpannya di sini.</p>}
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
      <small>Memuat ulang halaman akan menghapus sesi.</small>
      {item && <FramePreview item={item} choose={choose} album={album} cancel={() => show(undefined)} />}
    </main>
  )
}
