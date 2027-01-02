import { test, expect } from '@playwright/test'
import { catalog } from '../src/print/catalog'
import { layout } from '../src/print/layout'
import { png, gallery } from './media'

test('semua overlay memiliki ukuran cetak dan pusat slot transparan', async ({ page }) => {
  await page.goto('/')
  const items = catalog.map(({ name, theme, format }) => ({
    name,
    url: theme.art[format]!,
    g: layout(format),
  }))
  const failures = await page.evaluate(async (items) => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!
    const errors = []
    for (const { name, url, g } of items) {
      const overlay = new Image()
      overlay.src = url
      await overlay.decode()
      if (overlay.naturalWidth !== g.width || overlay.naturalHeight !== g.height)
        errors.push(name + ' ukuran')
      canvas.width = g.width / 3
      canvas.height = g.height / 3
      ctx.drawImage(overlay, 0, 0, canvas.width, canvas.height)
      for (const slot of g.slots) {
        const { x, y, w, h } = slot
        const area = ctx.getImageData((x + w * 0.25) / 3, (y + h * 0.25) / 3, w / 6, h / 6).data
        let count = 0
        for (let i = 3; i < area.length; i += 4) if (area[i] > 25) count++
        if (count > (area.length / 4) * 0.025) errors.push(name + ' slot ' + slot.id)
      }
    }
    return errors
  }, items)
  expect(failures).toEqual([])
})
test('cari dan persempit koleksi, lalu simpan dua salinan enam slot', async ({ page }) => {
  await page.goto('/')
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click()
  await click('Mulai foto')
  await expect(page.locator('.design')).toHaveCount(catalog.length)
  await click('Fantasi')
  await page.getByLabel('Jumlah slot').selectOption('6')
  await page.getByLabel('Cari bingkai').fill('orbit')
  await expect(page.locator('.design')).toHaveCount(1)
  await click('Favorit Soft Orbit 6 slot')
  await click('Hapus filter')
  await click('Favorit')
  await click('Soft Orbit 6 slot')
  await click('Foto sama')
  await expect(page.getByRole('dialog')).toContainText('3 jepretan')
  const photo = await page.evaluate(() => {
    const c = document.createElement('canvas')
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#ef214b'
    ctx.fillRect(0, 0, c.width, c.height)
    return c.toDataURL().split(',')[1]
  })
  await page
    .locator('.frame-dialog input')
    .setInputFiles(
      [1, 2, 3].map((i) => ({
        name: i + '.png',
        mimeType: 'image/png',
        buffer: Buffer.from(photo, 'base64'),
      })),
    )
  await expect(page.locator('.arrange .filled')).toHaveCount(6)
  await click('Lanjut ke editor')
  await click('Simpan foto')
  await click('2 hasil')
  const image = page.getByAltText('Hasil cetakan klik!')
  await expect(image).toHaveJSProperty('naturalWidth', 2400)
})
test('strip tiga foto dapat diekspor ke PNG asli', async ({ page }) => {
  await gallery(page, 3, 3, 'Strawberry Milk')
  await page.getByRole('button', { name: 'Lanjut ke editor' }).click()
  expect(await png(page)).toMatchObject({ width: 600, height: 1800 })
})
