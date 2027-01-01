import { test, expect } from '@playwright/test'
import { stripTypeScriptTypes } from 'node:module'
import { readFile } from 'node:fs/promises'
import { gallery, png } from './media'
test('sudut transparan dan pusat slot bertumpuk memilih lapisan terlihat', async ({ page }) => {
  // Exercise the actual hit-test and validation paths in a browser without shipping test fixtures.
  const body = stripTypeScriptTypes(await readFile('src/print/geometry.ts', 'utf8'))
  await page.route('**/geometry-fixture.js', (route) =>
    route.fulfill({ contentType: 'text/javascript', body }),
  )
  await page.goto('/')
  const result = await page.evaluate(async () => {
    const path = '/geometry-fixture.js'
    const { hitSlot, owners } = await import(path)
    const g = {
      width: 200,
      height: 200,
      slots: [
        { id: 0, x: 0, y: 0, w: 200, h: 200, angle: 0, z: 0 },
        {
          id: 1,
          x: 50,
          y: 50,
          w: 100,
          h: 100,
          angle: 15,
          z: 1,
          mask: 'M .5 0 A .5 .5 0 1 1 .5 1 A .5 .5 0 1 1 .5 0 Z',
        },
      ],
    }
    const map = owners(g)
    return [100, 51].map((n) => [hitSlot(g, n, n), map[(n * 200 + n) * 4] - 1])
  })
  expect(result).toEqual([
    [1, 1],
    [0, 0],
  ])
})
test('Single memakai lengkung dan rotasi yang sama pada PNG dan panduan', async ({ page }) => {
  await gallery(page, 1, 1, 'With Love')
  await page.getByRole('button', { name: 'Lanjut ke editor' }).click()
  await png(page)
  const points = await page.getByAltText('Hasil cetakan klik!').evaluate((img: HTMLImageElement) => {
    const c = document.createElement('canvas')
    c.width = 1200
    c.height = 1500
    const ctx = c.getContext('2d')!
    ctx.drawImage(img, 0, 0)
    return [
      [140, 160],
      [590, 610],
    ].map(([x, y]) => Array.from(ctx.getImageData(x, y, 1, 1).data))
  })
  expect(points[0]).toEqual([228, 236, 215, 255])
  expect(points[1]).not.toEqual(points[0])
  await page.getByRole('button', { name: 'Edit lagi' }).click()
  const save = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Panduan' }).click()
  expect((await save).suggestedFilename()).toBe('klik-panduan-single.png')
})
