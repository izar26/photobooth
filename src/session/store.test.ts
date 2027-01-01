import { expect, test, vi } from 'vitest'
import { createBooth } from './store'
test('ganti foto tanpa kehilangan hasil', async () => {
  const b = createBooth('strip'),
    state = b.getState
  const jpg = new File(['jpg'], 'one.jpg', { type: 'image/jpeg' })
  vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue({ width: 60, height: 60, close() {} }))
  await state().propose(0, jpg)
  const original = state().slots[0]
  expect(original?.source).toBe(jpg)
  await state().propose(0, jpg)
  state().cancel()
  expect(state().slots[0]).toBe(original)
  await expect(state().propose(0, new File([], 'a'))).rejects.toThrow()
  expect(state().slots[0]).toBe(original)
  await state().propose(1, jpg)
  state().swap(0, 1)
  expect(state().slots[1]).toBe(original)
  await state().propose(1, jpg)
  state().confirm()
  expect(state().slots[1]).not.toBe(original)
  state().reset()
  expect(state().slots.every((x) => x === null)).toBe(true)
  vi.unstubAllGlobals()
})

test('enam foto dan dua salinan dengan crop terpisah', () => {
  const state = createBooth('ticket').getState
  state().autoFill()
  expect(state().slots.every((x) => !x)).toBe(true)
  for (let i = 0; i < 6; i++) state().put(i, new Blob([String(i)]))
  const before = state().slots
  state().autoFill()
  expect(state().slots.slice(0, 6)).toEqual(before.slice(0, 6))
  expect(new Set(state().slots.map((x) => x!.id)).size).toBe(8)
  expect(new Set(state().slots.map((x) => x!.source)).size).toBe(6)
  state().remove(0)
  expect(state().library.length).toBe(6)
  state().put(0, state().library[1])
  expect(state().slots[0]!.source).toBe(before[1]!.source)
})
test('batal sebelum decode selesai', async () => {
  const state = createBooth('strip').getState
  vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue({ close() {} }))
  const f = new File(['png'], 'x.png', { type: 'image/png' })
  state().put(0, f)
  const load = state().propose(0, f)
  state().cancel()
  await load
  expect(state().pending).toBeNull()
  vi.unstubAllGlobals()
})
