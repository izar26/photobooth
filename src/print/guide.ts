import { layers, slotMatrix, slotPath } from './geometry'
import { layout, type Layout } from './layout'

export async function guide(id: Layout): Promise<Blob> {
  const { width, height, slots } = layout(id)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Panduan tidak bisa dibuat di perangkat ini.')

  ctx.fillStyle = '#fff8eb'
  ctx.fillRect(0, 0, width, height)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  layers(layout(id)).forEach((s) => {
    const { w, h, id: i } = s,
      x = 0,
      y = 0
    ctx.save()
    ctx.setTransform(slotMatrix(s))
    ctx.clip(slotPath(s))
    ctx.fillStyle = '#e5d3f8'
    ctx.fillRect(x, y, w, h)
    ctx.fillStyle = '#4b2c22'
    ctx.font = 'bold 76px Fraunces, Georgia, serif'
    ctx.fillText(String(i + 1), x + w / 2, y + h / 2 - 22)
    ctx.font = 'bold 26px Nunito, sans-serif'
    ctx.fillText(`${w} × ${h} px`, x + w / 2, y + h / 2 + 46)
    ctx.restore()
  })

  const top = Math.max(
    ...slots.map((s) =>
      Math.ceil(
        s.y +
          s.h / 2 +
          (Math.abs(Math.sin((s.angle * Math.PI) / 180)) * s.w) / 2 +
          (Math.abs(Math.cos((s.angle * Math.PI) / 180)) * s.h) / 2,
      ),
    ),
  )
  ctx.fillStyle = '#4b2c22'
  ctx.font = 'bold 26px Nunito,sans-serif'
  ctx.strokeStyle = '#74574a'
  ctx.setLineDash([12, 8])
  ctx.strokeRect(0.5, top + 0.5, width - 1, height - top - 1)
  ctx.fillText(`Area catatan · ${width} × ${height - top} px`, width / 2, top + 40)
  ctx.font = '20px Nunito, sans-serif'
  ctx.fillText('Hapus lapisan panduan sebelum mengekspor PNG.', width / 2, top + 80)

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('Panduan gagal disimpan sebagai PNG.'))
    }, 'image/png')
  })
}
