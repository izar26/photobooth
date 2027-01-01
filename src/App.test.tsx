import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { App } from './App'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('awal tanpa izin kamera', async () => {
  const getUserMedia = vi.fn()
  const user = userEvent.setup()
  vi.stubGlobal('navigator', Object.create(navigator, { mediaDevices: { value: { getUserMedia } } }))

  render(<App />)
  await user.click(screen.getByRole('button', { name: 'Mulai foto' }))
  expect(document.title).toContain('klik!')
  expect(getUserMedia).not.toHaveBeenCalled()
  expect(screen.getAllByRole('button', { name: /^Lilac Doodle [48] slot/ })).toHaveLength(2)
  expect(screen.getByRole('button', { name: /^Theater Ticket 8 slot/ })).toBeDefined()
  expect(screen.queryByText('Pilih jumlah pose')).toBeNull()
  expect(screen.getByText(/^memuat ulang/i)).toBeDefined()
  await user.click(screen.getByRole('button', { name: 'Kembali' }))
  expect(screen.getByRole('button', { name: 'Mulai foto' })).toBeDefined()
  expect(getUserMedia).not.toHaveBeenCalled()
})
