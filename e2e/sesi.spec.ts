import { test, expect } from '@playwright/test'
import { begin, camera } from './media'
for (const mode of ['Auto', 'Manual'])
  for (const n of [4, 8]) {
    test(mode + ' ' + n, async ({ page }) => {
      const mute = mode === 'Manual'
      await camera(page)
      await begin(page, n)
      const click = async (name: string) => page.getByRole('button', { name, exact: true }).click()
      if (mute) {
        await click('Manual')
        await click('Suara rana')
      }
      await click('Mulai foto')
      if (n === 4) {
        await click('Jeda')
        await click('Lanjut')
      }
      if (mode === 'Manual')
        for (let i = 2; i <= n; i++) {
          await expect(page.getByText('Pose ' + i + ' dari ' + n)).toBeVisible()
          await click('Mulai foto')
        }
      await expect(page.getByRole('heading', { name: 'Cek fotomu' })).toBeVisible({ timeout: 35000 })
      expect(await page.locator('.arrange .frame-cell.filled img').count()).toBe(n)
      expect(await page.evaluate(() => (window as any).sounds)).toBe(mute ? 0 : n)
      await click('Foto ulang')
      await click('Ulangi foto')
      await click('Pakai yang lama')
      expect(await page.evaluate(() => (window as any).sounds)).toBe(mute ? 0 : n + 1)
    })
  }
test('putus dan audio terblokir', async ({ page }) => {
  await camera(page, true)
  await begin(page, 4)
  await page.getByRole('button', { name: 'Mulai foto' }).click()
  await expect(page.getByText('Pose 2 dari 4')).toBeVisible()
  await page.evaluate(() => (window as any).disconnect())
  await expect(page.getByText('Kamera terputus')).toBeVisible()
  await expect(page.getByText('Pose 2 dari 4')).toBeVisible()
})
