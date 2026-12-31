import { StrictMode } from 'react'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import { Studio } from './Studio'

function setup() {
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
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

test.each([4, 8])('kamera untuk %i pose baru dibuka setelah layout dipilih', async count => {
  const { user, getUserMedia, track } = setup()
  render(<StrictMode><App /></StrictMode>)
  await user.click(screen.getByRole('button', { name: 'Mulai foto' }))
  expect(getUserMedia).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: new RegExp(count + ' pose') }))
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
  await screen.findByRole('option', { name: 'USB' })
  await user.selectOptions(screen.getByRole('combobox', { name: 'Pilih kamera' }), 'usb')
  await waitFor(() => expect(getUserMedia).toHaveBeenCalledTimes(3))
  expect(track.stop).toHaveBeenCalledOnce()
  track.dispatchEvent(new Event('ended'))
  expect(await screen.findByText('Kamera terputus')).toBeDefined()
  expect(track.stop).toHaveBeenCalledTimes(2)
})

test.each(['gagal', 'kosong'])('beralih depan → belakang → depan ketika enumerasi %s', async result => {
  const { track, user, enumerateDevices, getUserMedia } = setup()
  if (result === 'gagal') enumerateDevices.mockRejectedValue(new Error('Daftar dibatasi'))
  else enumerateDevices.mockResolvedValue([])
  const picker = () => screen.findByRole<HTMLSelectElement>('combobox', { name: 'Pilih kamera' })
  render(<Studio id="strip" />)
  expect((await picker()).value).toBe('user')
  vi.spyOn(track, 'getSettings').mockReturnValueOnce({ facingMode: 'environment', deviceId: 'rear' })
  await user.selectOptions(await picker(), 'environment')
  expect((await picker()).value).toBe('environment')
  await user.selectOptions(await picker(), 'user')
  expect((await picker()).value).toBe('user')
  expect(getUserMedia.mock.calls.map(([options]) => options.video.facingMode.ideal))
    .toEqual(['user', 'environment', 'user'])
})

test('pilihan suara rana bertahan saat kembali dan memilih layout lagi', async () => {
  const { user } = setup()
  const fetch = vi.fn().mockResolvedValue({ ok: false })
  vi.stubGlobal('fetch', fetch)
  render(<StrictMode><App /></StrictMode>)
  await user.click(screen.getByRole('button', { name: 'Mulai foto' }))
  expect(fetch).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: /4 pose/ }))
  await user.click(await screen.findByRole('button', { name: 'Suara rana', pressed: true }))
  await user.click(screen.getByRole('button', { name: 'Kembali' }))
  await user.click(screen.getByRole('button', { name: /8 pose/ }))
  expect(await screen.findByRole('button', { name: 'Suara rana', pressed: false })).toBeDefined()
  expect(fetch).toHaveBeenCalledOnce()
})
