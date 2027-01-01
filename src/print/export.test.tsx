import { initialEdits } from '../editor/model'
import { test, expect, vi } from 'vitest'
import { shareFile, prepare, renderPng } from './export'
test('hasil terbaru saja', async () => {
  const result = prepare()
  const fileA = new File(['a'], 'a'),
    fileB = new File(['b'], 'b')
  let complete!: (f: File) => void
  const a = result.run(
    new Promise<File>((resolve) => {
      complete = resolve
    }),
  )
  const b = result.run(Promise.resolve(fileB))
  complete(fileA)
  expect(await b).toBe(fileB)
  expect(await a).toBeUndefined()
  expect(await shareFile(fileB)).toBe('fallback')
  vi.stubGlobal('navigator', {
    canShare: () => true,
    share: () => Promise.reject(new DOMException('', 'AbortError')),
  })
  expect(await shareFile(fileB)).toBe('cancelled')
  vi.unstubAllGlobals()
})

test('PNG ditolak jika slot belum lengkap', async () => {
  await expect(renderPng({ layout: 'ticket', photos: [], edits: initialEdits() })).rejects.toThrow(
    'Lengkapi semua slot',
  )
})
