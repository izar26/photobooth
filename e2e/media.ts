import { expect, type Page } from '@playwright/test'
export async function begin(page: Page, n = 8, frame = 'Lilac Doodle', same = false) {
  page.on('pageerror', (e) => console.error(e.message))
  await page.goto('/')
  await page.getByRole('button', { name: 'Mulai foto' }).click()
  await page.getByRole('button', { name: frame + ' ' + n + ' slot', exact: true }).click()
  if (same) await page.getByRole('button', { name: 'Foto sama' }).click()
  await page.getByRole('button', { name: 'Mulai foto' }).click()
}
export async function gallery(page: Page, n = 8, fill = n, frame = 'Lilac Doodle', same = false) {
  await begin(page, n, frame, same)
  const photo = await page.evaluate(async () => {
    const i = new Image()
    i.src = '/poses.webp'
    await i.decode()
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 384
    const ctx = c.getContext('2d')!
    return Array.from({ length: 8 }, (_, k) => {
      ctx.drawImage(i, -512 * (k % 2), -384 * Math.floor(k / 2))
      return c.toDataURL('image/jpeg').split(',')[1]
    })
  })
  await page.locator('input[type=file]').setInputFiles(
    photo.slice(0, fill).map((b, k) => ({
      name: 'pose' + k + '.jpg',
      mimeType: 'image/jpeg',
      buffer: Buffer.from(b, 'base64'),
    })),
  )
  if (fill === n || (same && fill === 4))
    await expect(page.getByRole('heading', { name: 'Cek fotomu' })).toBeVisible()
}
export async function png(page: Page) {
  await page.getByRole('button', { name: 'Simpan foto' }).click()
  const result = page.getByAltText('Hasil cetakan klik!')
  await expect(result).toBeVisible()
  return result.evaluate(async (el: HTMLImageElement) => {
    await el.decode()
    const c = document.createElement('canvas')
    c.width = el.naturalWidth
    c.height = el.naturalHeight
    const ctx = c.getContext('2d')!
    ctx.drawImage(el, 0, 0)
    return {
      width: c.width,
      height: c.height,
      pixel: Array.from(ctx.getImageData(260, 280, 1, 1).data),
      center: Array.from(ctx.getImageData(c.width / 2, 860, 1, 1).data),
    }
  })
}
export async function camera(page: Page, block = false) {
  await page.addInitScript((block) => {
    const c = document.createElement('canvas')
    c.width = 640
    c.height = 480
    const ctx = c.getContext('2d')!
    function draw() {
      ctx.fillStyle = '#b18cd2'
      ctx.fillRect(0, 0, 640, 480)
      ctx.fillStyle = '#fc4'
      ctx.fillRect(0, 0, 240, 480)
    }
    draw()
    const w = window as any
    w.sounds = 0
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      w.sounds++
      return start.apply(this, args)
    }
    if (block)
      w.AudioContext = class {
        constructor() {
          throw new Error('blocked')
        }
      }
    Object.defineProperty(MediaDevices.prototype, 'getUserMedia', {
      value: async () => {
        const stream = c.captureStream(20)
        const id = setInterval(draw, 50)
        w.disconnect = () => {
          clearInterval(id)
          stream.getVideoTracks()[0].dispatchEvent(new Event('ended'))
        }
        return stream
      },
    })
  }, block)
}

export async function chooseOption(page: Page, label: string, option: string) {
  await page.getByRole('combobox', { name: label, exact: true }).click()
  await page.getByRole('option', { name: option, exact: true }).click()
}
