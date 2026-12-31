import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { createSession } from './session'

const photo = new Blob(['foto'], { type: 'image/jpeg' })
let hidden = false

beforeEach(() => {
  vi.useFakeTimers()
  hidden = false
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden)
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

function visibility(value: boolean) {
  hidden = value
  document.dispatchEvent(new Event('visibilitychange'))
}

function setup(overrides: Partial<Parameters<typeof createSession>[0]> = {}) {
  const shots: Blob[] = []
  const play = vi.fn()
  const onTick = vi.fn()
  const onError = vi.fn()
  const take = vi.fn(async () => photo)
  const session = createSession({
    mode: 'auto', seconds: 3, remaining: 8, take, onTick, onError,
    onShot: blob => { shots.push(blob); play() },
    ...overrides,
  })
  return { ...session, shots, play, take, onError, onTick }
}

test('satu pose satu suara, Auto delapan pose meski mulai dua kali', async () => {
  const session = setup()
  session.start()
  session.start()
  expect(session.onTick).toHaveBeenCalledWith(3)
  await vi.advanceTimersByTimeAsync(2999)
  expect(session.take).not.toHaveBeenCalled()
  await vi.advanceTimersByTimeAsync(21001)
  session.start()
  await vi.runAllTimersAsync()
  expect(session.shots).toHaveLength(8)
  expect(session.play).toHaveBeenCalledTimes(8)
  session.dispose()
})

test('Manual menunggu ketukan berikutnya setelah satu hitungan 5 detik', async () => {
  const session = setup({ mode: 'manual', seconds: 5 })
  session.start()
  await vi.advanceTimersByTimeAsync(4999)
  expect(session.shots).toHaveLength(0)
  await vi.advanceTimersByTimeAsync(10001)
  expect(session.shots).toEqual([photo])
  session.start()
  await vi.runAllTimersAsync()
  expect(session.shots).toHaveLength(2)
  session.dispose()
})

test.each(['jeda', 'tab tersembunyi'])('%s pada detik kedua membatalkan hitungan', async reason => {
  const session = setup({ seconds: 10, remaining: 1 })
  session.start()
  await vi.advanceTimersByTimeAsync(2000)
  if (reason === 'jeda') session.pause()
  else { visibility(true); session.start(); visibility(false) }
  await vi.advanceTimersByTimeAsync(20000)
  expect(session.shots).toHaveLength(0)
  session.start()
  await vi.advanceTimersByTimeAsync(9999)
  expect(session.take).not.toHaveBeenCalled()
  await vi.runAllTimersAsync()
  expect(session.shots).toEqual([photo])
  session.dispose()
})

test('gagal atau foto kosong menjeda tanpa suara dan menjaga sisa pose', async () => {
  const session = setup({ remaining: 1 })
  session.take.mockRejectedValueOnce(new Error()).mockResolvedValueOnce(new Blob())
  for (let i = 1; i <= 2; i++) {
    session.start()
    await vi.runAllTimersAsync()
    expect(session.onError).toHaveBeenCalledTimes(i)
    expect(session.shots).toHaveLength(0)
    expect(session.play).not.toHaveBeenCalled()
  }
  session.start()
  await vi.runAllTimersAsync()
  expect(session.shots).toEqual([photo])
  session.dispose()
})

test.each(['jeda', 'keluar', 'tab tersembunyi'])('%s saat menyimpan membuang hasil lama', async reason => {
  const session = setup({ remaining: 1 })
  let finish!: (photo: Blob) => void
  session.take.mockReturnValueOnce(new Promise(resolve => { finish = resolve }))
  session.start()
  await vi.advanceTimersByTimeAsync(3000)
  session.start()
  await vi.advanceTimersByTimeAsync(3000)
  expect(session.take).toHaveBeenCalledOnce()
  if (reason === 'keluar') session.dispose()
  else if (reason === 'jeda') session.pause()
  else { visibility(true); visibility(false) }
  session.start()
  finish(new Blob(['basi']))
  await vi.runAllTimersAsync()
  expect(session.shots).toEqual(reason === 'keluar' ? [] : [photo])
  session.dispose()
})
