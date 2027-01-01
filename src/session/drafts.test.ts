import { test, expect } from 'vitest'
import { catalog, inMode } from '../print/catalog'
import { createAlbum } from './drafts'
const sheet = catalog[0],
  ticket = catalog[1],
  single = catalog[2],
  strip = catalog[4]
test('pindah ke strip, single, lalu kembali ke lembar tanpa kehilangan edit', () => {
  const album = createAlbum()
  const b = album.open(sheet)
  const photos = Array.from({ length: 8 }, (_, i) => new Blob([String(i)]))
  photos.forEach((p, i) => b.getState().put(i, p))
  b.getState().edit({ ...b.getState().edits, date: '2027-01-01' })
  expect(album.plan(strip).needsChoice).toBe(true)
  const s = album.open(strip, photos.slice(2, 6))
  expect(s.getState().slots[0]?.source).toBe(photos[2])
  const one = album.open(single, [photos[5]])
  expect(one.getState().library).toHaveLength(8)
  const restored = album.open(sheet).getState()
  expect(restored.slots.map((p) => p?.source)).toEqual(photos)
  expect(restored.edits.date).toBe('2027-01-01')
  album.clear()
  expect(album.open(sheet).getState().library).toHaveLength(0)
})
test('pasangan menjadi empat sumber dan empat tempat kosong', () => {
  const a = createAlbum(),
    b = a.open(inMode(ticket, 'same'))
  for (let i = 0; i < 4; i++) b.getState().put(i, new Blob())
  expect(b.getState().slots.every(Boolean)).toBe(true)
  expect(a.open(ticket).getState().slots.filter(Boolean)).toHaveLength(4)
})
test('putus dan gabung dengan konflik, batalkan lewat undo', () => {
  const a = createAlbum(),
    b = a.open(inMode(ticket, 'same')).getState
  b().put(0, new Blob(['a']))
  const key = b().slots[0]!.id
  b().edit({ ...b().edits, filters: { [key]: 'Hangat' }, crops: { [key]: { zoom: 2, u: 0, v: 0 } } })
  const second = b().slots[4]!.id
  expect(b().edits.filters[second]).toBe('Hangat')
  expect(b().edits.crops[second].zoom).toBe(2)
  b().toggleLink(0)
  b().put(4, new Blob(['b']))
  b().confirm()
  const before = b().slots
  expect(b().toggleLink(0)).toBe('choose')
  b().toggleLink(0, 4)
  expect(b().slots[0]?.source).toBe(before[4]?.source)
  b().undo()
  expect(b().slots).toEqual(before)
  expect(b().links).toHaveLength(3)
})
test('pindah A ke B ke A membatalkan impor lama', async () => {
  const album = createAlbum()
  const b = album.open(sheet)
  const previous = globalThis.createImageBitmap
  let finish!: () => void
  globalThis.createImageBitmap = () =>
    new Promise((resolve) => {
      finish = () => resolve({ close() {} } as ImageBitmap)
    })
  try {
    const task = b.getState().propose(0, new Blob(['photo'], { type: 'image/png' }))
    album.open(ticket)
    album.open(sheet)
    finish()
    await task
    expect(b.getState().slots[0]).toBeNull()
    expect(b.getState().library).toHaveLength(0)
  } finally {
    globalThis.createImageBitmap = previous
  }
})
test('hapus dan tukar berlaku untuk seluruh kelompok, foto lebar tetap tunggal', () => {
  const current = createAlbum().open(inMode(catalog[3], 'same')).getState
  const a = new Blob(),
    b = new Blob()
  current().put(0, a)
  current().put(4, b)
  current().swap(0, 4)
  expect(current().slots.map((p) => p?.source)).toEqual([b, b, undefined, undefined, a])
  current().autoFill()
  expect(current().slots[2]?.source).toBe(current().slots[3]?.source)
  current().remove(1)
  expect(current().slots.slice(0, 2)).toEqual([null, null])
  expect(current().slots[4]?.source).toBe(a)
})
