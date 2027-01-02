import { test, expect } from '@playwright/test'

test.use({ viewport: { width: 320, height: 640 } })
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
      value: async () => {
        document.body.dataset.camera = 'requested'
        throw new DOMException('denied', 'NotAllowedError')
      },
    })
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Mulai foto' }).click()
})
test('galeri langsung mengisi pasangan dan slot lebar tanpa izin kamera', async ({ page }) => {
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('Sweet Days 5 slot').click()
  await button('Foto sama').click()
  const input = page.locator('.frame-dialog input[type=file]')
  const data = await page.evaluate(() => document.createElement('canvas').toDataURL().split(',')[1])
  const files = [1, 2, 3, 4].map((n) => ({
    name: n + '.png',
    mimeType: 'image/png',
    buffer: Buffer.from(data, 'base64'),
  }))
  await input.setInputFiles(files)
  await expect(page.getByRole('alert')).toContainText('maksimal 3 foto')
  await input.setInputFiles([files[0], { ...files[1], buffer: Buffer.from('invalid') }])
  await expect(page.getByRole('alert')).toContainText('JPEG atau PNG')
  await input.setInputFiles(files.slice(0, 3))
  await expect(page.locator('.arrange .filled')).toHaveCount(5)
  await expect(button('Lanjut ke editor')).toBeInViewport({ ratio: 1 })
  await button('Gunakan foto sebelumnya').click()
  await expect(page.locator('.library button')).toHaveCount(3)
  await expect(page.locator('body')).not.toHaveAttribute('data-camera', 'requested')
})
test('enam foto dari galeri bisa dilengkapi tanpa kamera', async ({ page }) => {
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click()
  await click('Theater Ticket 8 slot')
  const data = await page.evaluate(() => document.createElement('canvas').toDataURL().split(',')[1])
  await page.locator('.frame-dialog input').setInputFiles(
    Array.from({ length: 6 }, (_, i) => ({
      name: i + '.png',
      mimeType: 'image/png',
      buffer: Buffer.from(data, 'base64'),
    })),
  )
  await expect(page.locator('.arrange .filled')).toHaveCount(6)
  await expect(page.getByRole('combobox', { name: 'Pilih slot' })).toHaveText('Slot 7')
  await click('Lanjut ke editor')
  await expect(page.getByRole('dialog')).toContainText('2 slot kosong')
  await click('Isi otomatis')
  await expect(page.locator('.arrange .filled')).toHaveCount(8)
  await expect(page.locator('body')).not.toHaveAttribute('data-camera', 'requested')
})

test('galeri menggantikan draf kamera kosong pada bingkai satu foto', async ({ page }) => {
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('With Love 1 slot').click()
  await button('Mulai foto').click()
  await expect(button('Coba lagi')).toBeVisible()
  await button('Ganti bingkai').click()
  await button('With Love 1 slot').click()
  const data = await page.evaluate(() => document.createElement('canvas').toDataURL().split(',')[1])
  await page
    .locator('.frame-dialog input')
    .setInputFiles({ name: 'single.png', mimeType: 'image/png', buffer: Buffer.from(data, 'base64') })
  await expect(page.locator('.arrange .filled')).toHaveCount(1)
  await expect(button('Tukar')).toHaveCount(0)
  await button('Hapus').click()
  await expect(page.locator('.arrange .filled')).toHaveCount(0)
  await button('Urungkan').click()
  await expect(page.locator('.arrange .filled')).toHaveCount(1)
})

test('pratinjau kamera dan kontrol foto muat di layar kecil dan mendatar', async ({ page }) => {
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('Sweet Days 5 slot').click()
  await button('Mulai foto').click()
  await expect(button('Coba lagi')).toBeVisible()
  for (const [width, height] of [
    [320, 640],
    [667, 375],
    [844, 390],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height })
    const preview = page.locator('.viewfinder')
    await expect(preview).toBeInViewport({ ratio: 1 })
    await expect(button('Selesai foto')).toBeInViewport({ ratio: 1 })
    const box = await preview.boundingBox()
    expect(box!.width / box!.height).toBeCloseTo(572 / 408, 2)
    if (width < height) expect(box!.width).toBeGreaterThan(width * 0.85)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  }
})
