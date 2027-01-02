import { test, expect } from '@playwright/test'
import { begin, camera } from './media'

test('pemilih kamera mendukung keyboard, pembatalan, dan nama panjang', async ({ page }) => {
  await camera(page)
  await page.addInitScript(() => {
    Object.defineProperty(MediaDevices.prototype, 'enumerateDevices', {
      value: async () =>
        Array.from({ length: 9 }, (_, i) => ({
          kind: 'videoinput',
          deviceId: 'virtual' + i,
          label: 'Kamera virtual untuk konferensi video ' + i,
        })),
    })
  })
  await begin(page, 4, 'Ballet Club')
  const picker = page.getByRole('combobox', { name: 'Pilih kamera' })
  await picker.focus()
  await page.keyboard.press('Enter')
  const list = page.getByRole('listbox')
  await expect(list).toBeVisible()
  await expect(page.getByRole('option', { name: 'Kamera depan' })).toHaveAttribute(
    'aria-selected',
    'true',
  )
  await page.keyboard.press('End')
  await expect(page.getByRole('option').last()).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(picker).toBeFocused()
  await expect(picker).toHaveText('Kamera depan')
  await picker.click()
  await expect(list).toBeInViewport({ ratio: 0.98 })
  await page.mouse.click(5, 5)
  await expect(list).toBeHidden()
})
