import { expect, test } from '@playwright/test'
import { gallery, png } from './media'
test('hias foto dari galeri, salin stiker, ubah gaya teks, hapus satu coretan lalu simpan', async ({
  page,
}) => {
  await gallery(page, 4)
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const click = async (...names: string[]) => {
    for (const name of names) await button(name).click()
  }
  await click('Lanjut ke editor', 'Hias')
  const looks = page.getByRole('group', { name: 'Filter', exact: true })
  await expect(looks.getByRole('button')).toHaveCount(8)
  await looks
    .locator('img')
    .evaluateAll((images) => Promise.all(images.map((i) => (i as HTMLImageElement).decode())))
  await click('Sakura')
  await expect(button('Sakura')).toHaveAttribute('aria-pressed', 'true')
  await click('Stiker')
  for (const pack of ['Ikonik', 'Ceria', 'Jurnal', 'Mimpi']) {
    await click(pack)
    const stickers = page.locator('.sticker-choices img')
    await expect(stickers).toHaveCount(12)
    await stickers.evaluateAll((images) =>
      Promise.all(images.map((i) => (i as HTMLImageElement).decode())),
    )
  }
  await click('Planet', 'Salin')
  const item = page.getByRole('combobox', { name: 'Pilih hiasan' })
  await expect(item).toHaveText('2. Planet')
  await click('Hapus')
  await expect(button('Mimpi')).toHaveAttribute('aria-pressed', 'true')
  await click('Teks', 'Besties')
  await expect(page.getByRole('textbox', { name: 'Teks' })).toHaveValue('Besties')
  await click('Garis tepi', 'Biru')
  await expect(button('Garis tepi')).toHaveAttribute('aria-pressed', 'false')
  await click('Ukuran & posisi')
  const size = page.getByRole('slider', { name: 'Ukuran' })
  await size.press('ArrowRight')
  await expect(size).toHaveValue('1.45')
  await click('Urungkan')
  await expect(size).toHaveValue('1.4')
  await click('Edit teks')
  await expect(page.getByRole('textbox', { name: 'Teks' })).toHaveValue('Besties')
  await click('Coret', 'Stabilo', 'Kuning')
  const surface = page.locator('.touch')
  const box = (await surface.boundingBox())!
  const draw = async (y: number) => {
    await page.mouse.move(box.x + 15, box.y + y)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width - 15, box.y + y, { steps: 6 })
    await page.mouse.up()
  }
  await draw(45)
  await click('Titik', 'Merah')
  await draw(80)
  const snapshot = () =>
    page.locator('.scene canvas').evaluate((canvas) => (canvas as HTMLCanvasElement).toDataURL())
  const before = await snapshot()
  await click('Penghapus')
  await surface.click({ position: { x: box.width / 2, y: 45 } })
  await expect.poll(async () => (await snapshot()) !== before).toBe(true)
  await click('Urungkan')
  await expect.poll(async () => (await snapshot()) === before).toBe(true)
  await click('Selesai menghias')
  expect(await png(page)).toMatchObject({ width: 600, height: 1800 })
})
