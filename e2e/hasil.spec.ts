import { PNG } from 'pngjs'
import { readFile } from 'node:fs/promises'
import { test, expect } from '@playwright/test'
import { gallery, png } from './media'
for (const n of [4, 8])
  test('galeri dan bingkai ' + n, async ({ page, baseURL }, info) => {
    const outbound: string[] = []
    page.on('request', (r) => {
      if (
        (!r.url().startsWith(baseURL + '/') && !/^(blob:|data:)/.test(r.url())) ||
        r.method() !== 'GET'
      )
        outbound.push(r.url())
    })
    await gallery(page, n)
    const click = async (name: string) => page.getByRole('button', { name, exact: true }).click()
    await click('Tukar')
    await click('Pose 2')
    await click('Lanjut ke editor')
    await expect(page.locator('.scene canvas')).toBeVisible()
    const mobile = n === 8
    await page.setViewportSize(mobile ? { width: 360, height: 800 } : { width: 1440, height: 900 })
    for (const name of ['Lilac Doodle', 'Studio Mono', 'Cherry Note']) {
      if (name !== 'Lilac Doodle') {
        await click('Ganti bingkai')
        await click(name + ' ' + n + ' slot')
        await click('Pakai bingkai')
        await click('Lanjut ke editor')
      }
      const out = await png(page)
      expect([out.width, out.height]).toEqual([n === 4 ? 600 : 1200, 1800])

      const download = page.waitForEvent('download')
      await page.getByRole('link', { name: 'Unduh PNG' }).click()
      await (await download).saveAs(info.outputPath(name + '.png'))
      const img = PNG.sync.read(await readFile(info.outputPath(name + '.png')))
      const i = (120 * img.width + 90) * 4
      expect(img.data[i + 3]).toBe(255)
      expect(img.data[i + 1]).toBeLessThan(245)
      await click('Edit lagi')
    }
    await click('Ganti bingkai')
    await click('Lilac Doodle ' + n + ' slot')
    await click('Lanjutkan desain')
    await click('Lanjut ke editor')
    await page.screenshot({ path: info.outputPath('editor.png') })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const guide = page.waitForEvent('download')
    await click('Panduan')
    const input = page.locator('input[type=file]')
    expect((await guide).suggestedFilename()).toContain('panduan')
    await input.setInputFiles({
      name: 'opaque.png',
      mimeType: 'image/png',
      buffer: await (await import('node:fs/promises')).readFile(info.outputPath('Studio Mono.png')),
    })
    await expect(page.getByRole('alert')).toContainText('menutup')
    const buffer = Buffer.from(
      await page.evaluate(
        (w) => {
          const c = document.createElement('canvas')
          c.width = w
          c.height = 1800
          return c.toDataURL().split(',')[1]
        },
        n === 4 ? 600 : 1200,
      ),
      'base64',
    )
    await input.setInputFiles({ name: 'custom.png', mimeType: 'image/png', buffer })
    await expect(page.getByText('PNG aktif')).toBeVisible()
    await click('Lilac Doodle')
    await click('Hias')
    await page
      .getByRole('combobox', { name: 'Filter', exact: true })
      .selectOption({ label: 'Hitam Putih' })
    await click('Stiker')
    await click('Bunga')
    await click('Geser bawah')
    await click('Urungkan')
    await click('Ulangi')
    await click('Teks')
    await click('+ Tambah teks')
    await page.getByRole('textbox', { name: 'Teks' }).fill('Waktu kita')
    await click('Coret')
    const box = (await page.locator('.touch').boundingBox())!
    await page.mouse.move(box.x + 10, box.y + 10)
    await page.mouse.down()
    await page.mouse.move(box.x + 40, box.y + 50, { steps: 8 })
    await page.mouse.up()
    await click('Urungkan')
    await click('Ulangi')
    await page.setViewportSize({ width: 850, height: 500 })
    await click('Selesai menghias')
    const out = await png(page)
    expect(out.pixel[0]).toBe(out.pixel[1])
    expect(outbound).toEqual([])
    page.once('dialog', (d) => d.accept())
    await click('Mulai sesi baru')
    await expect(page.getByRole('heading', { name: 'Pilih bingkai' })).toBeVisible()
  })

test('izin ditolak, panduan dan posisi cetak', async ({ page }, info) => {
  await page.addInitScript(() => {
    Object.defineProperty(MediaDevices.prototype, 'getUserMedia', {
      value: async () => {
        throw new DOMException('blocked', 'NotAllowedError')
      },
    })
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Mulai foto' }).focus()
  await page.keyboard.press('Enter')
  await page.getByRole('button', { name: /^Lilac Doodle 8 slot/ }).click()
  await page.getByRole('button', { name: 'Mulai foto' }).click()
  await expect(page.getByText('Kamera belum diizinkan')).toBeVisible()
  const src = new PNG({ width: 560, height: 400 })
  for (let i = 0; i < src.data.length; i += 4) {
    const left = (i / 4) % 560 < 280
    src.data.set([left ? 220 : 40, 40, left ? 40 : 220, 255], i)
  }
  const photo = PNG.sync.write(src)
  await page
    .locator('input[type=file]')
    .setInputFiles(
      Array.from({ length: 8 }, (_, i) => ({ name: i + '.png', mimeType: 'image/png', buffer: photo })),
    )
  await page.getByRole('button', { name: 'Lanjut ke editor' }).click()
  for (const name of ['Ganti bingkai', 'Studio Mono 8 slot', 'Pakai bingkai', 'Lanjut ke editor'])
    await page.getByRole('button', { name, exact: true }).click()
  const save = async (name: string) => {
    const download = page.waitForEvent('download')
    await page.getByRole(name === 'Panduan' ? 'button' : 'link', { name }).click()
    const path = info.outputPath(name + '.png')
    await (await download).saveAs(path)
    return PNG.sync.read(await readFile(path))
  }
  const guide = await save('Panduan')
  expect([guide.width, guide.height]).toEqual([1200, 1800])
  await page
    .locator('input[type=file]')
    .setInputFiles({ name: 'wrong.png', mimeType: 'image/png', buffer: photo })
  await expect(page.getByRole('alert')).toContainText('1200 × 1800')
  await page.getByRole('button', { name: 'Hias', exact: true }).click()
  await page.getByLabel('Zoom').focus()
  await page.keyboard.press('ArrowRight')
  await page.getByRole('button', { name: 'Geser kiri' }).click()
  await page.getByRole('button', { name: 'Selesai menghias' }).click()
  const preview = page.locator('.scene canvas')
  await expect
    .poll(() =>
      preview.evaluate(
        (c: HTMLCanvasElement) =>
          c.getContext('2d')!.getImageData(c.width * 0.12, c.height * 0.1, 1, 1).data[0],
      ),
    )
    .toBe(220)
  await png(page)
  const result = await save('Unduh PNG')
  expect(result.data[(180 * 1200 + 144) * 4]).toBe(220)
  expect(result.data[(180 * 1200 + 450) * 4 + 2]).toBe(220)
})
