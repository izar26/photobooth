import { afterEach, expect, test, vi } from 'vitest'
import { capture, openCamera, stopCamera } from './device'

function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>(done => { resolve = done })
  return { promise, resolve }
}

function setup() {
  const video = document.createElement('video')
  video.srcObject = null
  video.play = vi.fn().mockResolvedValue(undefined)
  const track = { stop: vi.fn() }
  const stream = { getTracks: () => [track] } as unknown as MediaStream
  const getUserMedia = vi.fn().mockResolvedValue(stream)
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia } })
  return { video, track, stream, getUserMedia, controller: new AbortController() }
}

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

test('izin terlambat setelah keluar', async () => {
  const { video, track, stream, getUserMedia, controller } = setup()
  const { promise, resolve } = deferred<MediaStream>()
  getUserMedia.mockReturnValue(promise)
  const pending = openCamera(video, 'user', controller.signal)
  controller.abort()
  resolve(stream)
  await expect(pending).rejects.toMatchObject({ name: 'AbortError' })
  expect(track.stop).toHaveBeenCalledOnce()
  expect(video.srcObject).toBeNull()
  expect(video.play).not.toHaveBeenCalled()
})

test('kamera kedua dipilih tanpa mikrofon', async () => {
  const { video, track, stream, getUserMedia, controller } = setup()
  const result = await openCamera(video, { deviceId: 'usb' }, controller.signal)
  expect(getUserMedia).toHaveBeenCalledWith({
    audio: false, video: expect.objectContaining({ deviceId: { exact: 'usb' } }),
  })
  expect(video.playsInline).toBe(true)
  expect(video.muted).toBe(true)
  expect(video.play).toHaveBeenCalledOnce()
  expect(video.srcObject).toBe(stream)
  stopCamera(result)
  expect(track.stop).toHaveBeenCalledOnce()
})

test('izin ditolak', async () => {
  const { video, getUserMedia, controller } = setup()
  getUserMedia.mockRejectedValue(new DOMException('Diblokir', 'NotAllowedError'))
  await expect(openCamera(video, 'user', controller.signal)).rejects.toMatchObject({ name: 'NotAllowedError' })
  expect(video.srcObject).toBeNull()
})

test('berpindah kamera saat video belum siap tidak menghapus pratinjau baru', async () => {
  const { video, controller, track } = setup()
  const { promise, resolve } = deferred<void>()
  video.play = vi.fn().mockReturnValueOnce(promise).mockResolvedValue(undefined)
  const pending = openCamera(video, 'user', controller.signal)
  await vi.waitFor(() => expect(video.play).toHaveBeenCalledOnce())
  controller.abort()
  expect(track.stop).toHaveBeenCalledOnce()
  const next = setup()
  await openCamera(video, 'environment', next.controller.signal)
  resolve()
  await expect(pending).rejects.toMatchObject({ name: 'AbortError' })
  expect(video.srcObject).toBe(next.stream)
  expect(track.stop).toHaveBeenCalledOnce()
  next.controller.abort()
  expect(video.srcObject).toBeNull()
})

test('tidak mengambil foto kosong', async () => {
  await expect(capture(document.createElement('video'), false)).rejects.toThrow()
})

test.each([true, false])('menyimpan seluruh foto tegak dengan cermin %s', async mirror => {
  const video = document.createElement('video')
  Object.defineProperties(video, { videoWidth: { value: 720 }, videoHeight: { value: 1280 } })
  const ctx = { drawImage: vi.fn(), translate: vi.fn(), scale: vi.fn() }
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx as unknown as CanvasRenderingContext2D)
  const blob = new Blob(['foto'])
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (this: HTMLCanvasElement, done) {
    expect([this.width, this.height]).toEqual([720, 1280])
    done(blob)
  })
  await expect(capture(video, mirror)).resolves.toBe(blob)
  expect(ctx.drawImage).toHaveBeenCalledWith(video, 0, 0, 720, 1280)
  expect(ctx.scale).toHaveBeenCalledTimes(mirror ? 1 : 0)
  if (mirror) {
    expect(ctx.translate).toHaveBeenCalledWith(720, 0)
    expect(ctx.scale).toHaveBeenCalledWith(-1, 1)
  }
})
