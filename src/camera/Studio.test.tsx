import { StrictMode } from 'react'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import { Studio } from './Studio'
import * as device from './device'
import { createShutter } from './shutter'

// jsdom does not implement native pointer capture or scrolling.
function setup() {
  if (!Element.prototype.hasPointerCapture) Element.prototype.hasPointerCapture = () => false
  if (!Element.prototype.scrollIntoView) Element.prototype.scrollIntoView = () => {}

  const track = Object.assign(new EventTarget(), {
    stop: vi.fn(),
    getSettings: () => ({ facingMode: 'user', deviceId: 'front' }),
  })
  const stream = { getVideoTracks: () => [track], getTracks: () => [track] }
  const getUserMedia = vi.fn().mockResolvedValue(stream)
  const enumerateDevices = vi.fn().mockResolvedValue([
    { kind: 'videoinput', deviceId: 'front', label: 'Depan' },
    { kind: 'videoinput', deviceId: 'usb', label: 'USB' },
  ])
  const mediaDevices = Object.assign(new EventTarget(), { getUserMedia, enumerateDevices })
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
  vi.stubGlobal('navigator', Object.create(navigator, { mediaDevices: { value: mediaDevices } }))
  return { getUserMedia, track, enumerateDevices, user: userEvent.setup() }
}

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

test.each([4, 8])('kamera untuk %i pose baru dibuka setelah layout dipilih', async (count) => {
  const { user, getUserMedia, track } = setup()
  render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
  await user.click(screen.getByRole('button', { name: 'Mulai foto' }))
  expect(getUserMedia).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: new RegExp('^Lilac Doodle ' + count + ' slot') }))
  expect(getUserMedia).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: 'Mulai foto' }))
  expect(await screen.findByRole('heading', { name: 'Pose 1 dari ' + count })).toBeDefined()
  const mirror = await screen.findByRole('button', { name: 'Cermin' })
  expect(mirror.getAttribute('aria-pressed')).toBe('true')
  expect(getUserMedia).toHaveBeenCalledOnce()
  await user.click(mirror)
  expect(mirror.getAttribute('aria-pressed')).toBe('false')
  await user.click(screen.getByRole('button', { name: 'Kembali' }))
  expect(track.stop).toHaveBeenCalledOnce()
})

test('izin ditolak, galeri, coba lagi, pindah kamera dan kamera terputus', async () => {
  const { getUserMedia, track, user, enumerateDevices } = setup()
  const onFile = vi.fn()
  getUserMedia.mockRejectedValueOnce(new DOMException('', 'NotAllowedError'))
  render(<Studio id="strip" onFile={onFile} />)
  expect(await screen.findByText(/izin kamera/i)).toBeDefined()
  expect(enumerateDevices).not.toHaveBeenCalled()
  const file = new File([], 'contoh.png', { type: 'image/png' })
  await user.upload(screen.getByLabelText('Pilih dari galeri'), file)
  expect(onFile).toHaveBeenCalledWith(file)
  await user.click(screen.getByRole('button', { name: 'Coba lagi' }))
  await user.click(await screen.findByRole('combobox', { name: 'Pilih kamera' }))
  await user.click(await screen.findByRole('option', { name: 'USB' }))
  await waitFor(() => expect(getUserMedia).toHaveBeenCalledTimes(3))
  expect(track.stop).toHaveBeenCalledOnce()
  track.dispatchEvent(new Event('ended'))
  expect(await screen.findByText('Kamera terputus')).toBeDefined()
  expect(track.stop).toHaveBeenCalledTimes(2)
})

test.each(['gagal', 'kosong'])(
  'beralih depan → belakang → depan ketika enumerasi %s',
  async (result) => {
    const { track, user, enumerateDevices, getUserMedia } = setup()
    if (result === 'gagal') enumerateDevices.mockRejectedValue(new Error('Daftar dibatasi'))
    else enumerateDevices.mockResolvedValue([])
    const picker = () => screen.findByRole('combobox', { name: 'Pilih kamera' })
    render(<Studio id="strip" />)
    expect((await picker()).textContent).toBe('Kamera depan')
    vi.spyOn(track, 'getSettings').mockReturnValueOnce({ facingMode: 'environment', deviceId: 'rear' })
    await user.click(await picker())
    await user.click(await screen.findByRole('option', { name: 'Kamera belakang' }))
    expect((await picker()).textContent).toBe('Kamera belakang')
    await user.click(await picker())
    await user.click(await screen.findByRole('option', { name: 'Kamera depan' }))
    expect((await picker()).textContent).toBe('Kamera depan')
    expect(getUserMedia.mock.calls.map(([options]) => options.video.facingMode.ideal)).toEqual([
      'user',
      'environment',
      'user',
    ])
  },
)

test('pilihan suara rana bertahan saat kembali dan memilih layout lagi', async () => {
  const { user } = setup()
  const fetch = vi.fn().mockResolvedValue({ ok: false })
  vi.stubGlobal('fetch', fetch)
  render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
  await user.click(screen.getByRole('button', { name: 'Mulai foto' }))
  expect(fetch).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: /^Lilac Doodle 4 slot/ }))
  await user.click(screen.getByRole('button', { name: 'Mulai foto' }))
  await user.click(await screen.findByRole('button', { name: 'Suara rana', pressed: true }))
  await user.click(screen.getByRole('button', { name: 'Kembali' }))
  await user.click(screen.getByRole('button', { name: /^Lilac Doodle 8 slot/ }))
  await user.click(screen.getByRole('button', { name: 'Mulai foto' }))
  expect(await screen.findByRole('button', { name: 'Suara rana', pressed: false })).toBeDefined()
  expect(fetch).toHaveBeenCalledOnce()
})

async function startSession(retake?: number) {
  const { track } = setup()
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }))
  const shutter = createShutter()
  const unlock = vi.spyOn(shutter, 'unlock').mockReturnValue(new Promise(() => {}))
  const play = vi.spyOn(shutter, 'play')
  const onShot = vi.fn()
  const capture = vi.spyOn(device, 'capture').mockResolvedValue(new Blob(['foto']))
  const { unmount } = render(<Studio id="sheet" retake={retake} shutter={shutter} onShot={onShot} />)
  const start = await screen.findByRole('button', {
    name: retake === undefined ? 'Mulai foto' : 'Ulangi foto',
  })
  vi.useFakeTimers()
  fireEvent.click(start, { detail: 1 })
  fireEvent.click(start, { detail: 2 })
  return { track, play, unlock, capture, onShot, unmount }
}

test('Auto mengambil delapan foto tanpa menunggu audio dan menutup kamera', async () => {
  const { track, play, unlock, capture, onShot } = await startSession()
  expect(unlock).toHaveBeenCalledOnce()
  await act(() => vi.advanceTimersByTimeAsync(6000))
  expect(screen.getByText('Pose 3 dari 8')).toBeDefined()
  await act(() => vi.advanceTimersByTimeAsync(18000))
  expect(capture).toHaveBeenCalledTimes(8)
  expect(onShot).toHaveBeenCalledTimes(8)
  expect(play).toHaveBeenCalledTimes(8)
  expect(track.stop).toHaveBeenCalledOnce()
})

test('foto ulang hanya satu hitungan, termasuk pada pose pertama', async () => {
  const { track, play, onShot } = await startSession(0)
  await act(() => vi.advanceTimersByTimeAsync(30000))
  expect(onShot).toHaveBeenCalledOnce()
  expect(play).toHaveBeenCalledOnce()
  expect(track.stop).toHaveBeenCalledOnce()
})

test.each(['putus', 'keluar'])('kamera %s saat menyimpan membatalkan foto dan suara', async (reason) => {
  const { track, play, onShot, capture, unmount } = await startSession()
  let finish!: (blob: Blob) => void
  capture.mockReturnValueOnce(
    new Promise((resolve) => {
      finish = resolve
    }),
  )
  await act(() => vi.advanceTimersByTimeAsync(3000))
  act(() => {
    if (reason === 'putus') track.dispatchEvent(new Event('ended'))
    else unmount()
    finish(new Blob(['basi']))
  })
  await act(() => vi.advanceTimersByTimeAsync(30000))
  expect(onShot).not.toHaveBeenCalled()
  expect(play).not.toHaveBeenCalled()
})

test('jeda, ganti ke Manual dan lanjut lima detik dari dua pose terisi', async () => {
  setup()
  const onShot = vi.fn()
  vi.spyOn(device, 'capture').mockResolvedValue(new Blob(['foto']))
  render(<Studio id="strip" count={2} onShot={onShot} />)
  const button = (name: string) => screen.getByRole('button', { name })
  await screen.findByText('Mulai foto')
  vi.useFakeTimers()
  fireEvent.click(button('Mulai foto'))
  await act(() => vi.advanceTimersByTimeAsync(2000))
  fireEvent.click(button('Jeda'))
  await act(() => vi.advanceTimersByTimeAsync(2000))
  expect(onShot).not.toHaveBeenCalled()
  fireEvent.click(button('Manual'))
  fireEvent.click(button('5 dtk'))
  fireEvent.click(button('Lanjut'))
  await act(() => vi.advanceTimersByTimeAsync(4999))
  expect(onShot).not.toHaveBeenCalled()
  await act(() => vi.advanceTimersByTimeAsync(10000))
  expect(onShot).toHaveBeenCalledOnce()
})
