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
