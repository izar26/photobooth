import { afterEach, expect, test, vi } from 'vitest'
import { createShutter } from './shutter'

function setup() {
  const start = vi.fn()
  const disconnect = vi.fn()
  const createBufferSource = vi.fn(() => ({ start, connect: vi.fn(), disconnect, onended: () => {} }))
  const resume = vi.fn().mockResolvedValue(undefined)
  const decodeAudioData = vi.fn().mockResolvedValue({})
  const close = vi.fn().mockResolvedValue(undefined)
  const context = { state: 'running', resume, decodeAudioData, createBufferSource, close }
  const AudioContext = vi.fn(function () { return context })
  const fetch = vi.fn().mockResolvedValue({ ok: true, arrayBuffer: async () => new ArrayBuffer(4) })
  vi.stubGlobal('AudioContext', AudioContext)
  vi.stubGlobal('fetch', fetch)
  return { AudioContext, fetch, context, start, disconnect }
}

afterEach(() => vi.unstubAllGlobals())

test('bunyi tanpa antrean', async () => {
  const { AudioContext, fetch, context, start } = setup()
  const shutter = createShutter()
  expect(fetch).toHaveBeenCalledOnce()
  expect(AudioContext).not.toHaveBeenCalled()
  shutter.play()
  const ready = shutter.unlock()
  shutter.play()
  await ready
  expect(start).not.toHaveBeenCalled()
  shutter.play()
  shutter.setEnabled(false)
  shutter.play()
  shutter.setEnabled(true)
  context.state = 'suspended'
  shutter.play()
  expect(start).toHaveBeenCalledTimes(1)

  const blocked = createShutter()
  context.resume.mockRejectedValueOnce(new Error('Audio diblokir'))
  await expect(blocked.unlock()).resolves.toBeUndefined()
  context.state = 'running'
  expect(() => blocked.play()).not.toThrow()
  expect(start).toHaveBeenCalledTimes(1)
})

test('satu dekode, sumber terpisah per pose, dan lepas semua saat ditutup', async () => {
  const { context, disconnect, start } = setup()
  const shutter = createShutter()
  await Promise.all([shutter.unlock(), shutter.unlock()])
  expect(context.decodeAudioData).toHaveBeenCalledOnce()
  shutter.play()
  context.createBufferSource.mock.results[0].value.onended()
  expect(disconnect).toHaveBeenCalledOnce()
  shutter.play()
  expect(context.createBufferSource).toHaveBeenCalledTimes(2)
  shutter.dispose()
  shutter.play()
  expect(start).toHaveBeenCalledTimes(2)
  expect(disconnect).toHaveBeenCalledTimes(2)
  expect(context.close).toHaveBeenCalledOnce()
})
