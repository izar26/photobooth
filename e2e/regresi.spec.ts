import { test, expect } from '@playwright/test'
import { chooseOption, gallery } from './media'

test('gangguan jaringan mempertahankan sesi', async ({ page }) => {
  await gallery(page, 4)
  await page.route('**/Editor-*.js', (r) => r.abort())
  await page.getByRole('button', { name: 'Lanjut ke editor' }).click()
  await expect(page.getByRole('alert')).toContainText('bingkai')
  await expect(page.locator('.arrange .frame-cell.filled img')).toHaveCount(4)
})
test('impor menunggu validasi', async ({ page }) => {
  await gallery(page, 4)
  await page.getByRole('button', { name: 'Lanjut ke editor' }).click()
  const data = await page.evaluate(() => {
    const c = document.createElement('canvas')
    c.width = 600
    c.height = 1800
    const bitmap = window.createImageBitmap.bind(window)
    window.createImageBitmap = async (file: ImageBitmapSource) => {
      await new Promise((r) => setTimeout(r, 900))
      return bitmap(file)
    }
    return c.toDataURL().split(',')[1]
  })
  await page
    .locator('.picker input[type=file]')
    .setInputFiles({ name: 'valid.png', mimeType: 'image/png', buffer: Buffer.from(data, 'base64') })
  await expect(page.getByRole('button', { name: 'Simpan foto' })).toBeDisabled({ timeout: 500 })
  await expect(page.getByText('PNG aktif')).toBeVisible()
})
test('teks panjang pada strip', async ({ page }) => {
  await gallery(page, 4)
  await page.evaluate(() => {
    const w = window as any
    w.labels = []
    const fill = CanvasRenderingContext2D.prototype.fillText
    CanvasRenderingContext2D.prototype.fillText = function (text, x, y) {
      if (text.startsWith('Selamat')) w.labels.push(text)
      fill.call(this, text, x, y)
    }
  })
  const text = 'Selamat Ulang Tahun Sahabatku!!!'
  for (const name of ['Lanjut ke editor', 'Hias', 'Teks', '+ Tambah teks'])
    await page.getByRole('button', { name, exact: true }).click()
  await chooseOption(page, 'Font', 'Nunito')
  await page.getByRole('textbox', { name: 'Teks' }).fill(text)
  await expect.poll(() => page.evaluate(() => (window as any).labels)).toContain(text)
})
