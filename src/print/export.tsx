import Encoder from './encode.worker?worker&inline'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { Stage } from 'react-konva'
import type Konva from 'konva'
import { createRef } from 'react'
import { layout } from './layout'
import type { Composition } from '../editor/model'
import { paper, icon } from '../editor/render'
import { SheetLayer } from '../editor/Scene'

export function prepare() {
  let version = 0
  return {
    cancel() {
      version++
    },
    async run(promise: Promise<File>) {
      const current = ++version
      try {
        const file = await promise
        return current === version ? file : undefined
      } catch (e) {
        if (current === version) throw e
      }
    },
  }
}
async function encodePng(out: HTMLCanvasElement) {
  // A dedicated worker keeps PNG compression off the camera and editor UI thread.
  if (typeof OffscreenCanvas !== 'undefined' && typeof createImageBitmap === 'function') {
    let worker: Worker | undefined
    try {
      const encoder = (worker = new Encoder())
      const bitmap = await createImageBitmap(out)
      const result = await new Promise<Blob | null>((resolve) => {
        encoder.onmessage = (event) => resolve(event.data)
        encoder.onerror = encoder.onmessageerror = () => resolve(null)
        encoder.postMessage(bitmap, [bitmap])
      })
      if (result) return result
    } catch {
      // Some browsers restrict blob workers or canvas transfers.
    } finally {
      worker?.terminate()
    }
  }
  return new Promise<Blob>((resolve, reject) =>
    out.toBlob((b) => (b ? resolve(b) : reject(Error('PNG'))), 'image/png'),
  )
}
export async function renderPng(doc: Composition, copies: 1 | 2 = 1): Promise<File> {
  const { width, height, slots } = layout(doc.layout)
  if (doc.photos.length !== slots.length || slots.some((_, i) => !doc.photos[i]))
    throw Error('Lengkapi semua slot.')
  const base = await paper(doc)
  const images: Record<string, HTMLImageElement> = {}
  for (const a of doc.edits.art) {
    if (a.kind === 'sticker') images[a.key] = await icon(a.key)
    if (a.kind === 'text') await document.fonts.load('bold 54px ' + a.font)
  }
  const stage = createRef<Konva.Stage>()
  const root = createRoot(document.createElement('div'))
  try {
    flushSync(() =>
      root.render(
        <Stage ref={stage} width={width} height={height} listening={false}>
          <SheetLayer doc={doc} base={base} images={images} />
        </Stage>,
      ),
    )
    const out = stage.current!.toCanvas({ pixelRatio: 1 })
    let target = out
    if (copies === 2) {
      target = document.createElement('canvas')
      target.width = width * 2
      target.height = height
      const ctx = target.getContext('2d')
      if (!ctx) throw Error('PNG')
      ctx.drawImage(out, 0, 0)
      ctx.drawImage(out, width, 0)
    }
    const data = await encodePng(target)
    return new File([data], 'klik-' + doc.layout + '-' + Date.now() + '.png', { type: 'image/png' })
  } finally {
    root.unmount()
  }
}
export async function shareFile(file: File) {
  const data = { files: [file] }
  try {
    if (!navigator.canShare?.(data)) return 'fallback'
    await navigator.share(data)
    return 'shared'
  } catch (e) {
    return e instanceof DOMException && e.name === 'AbortError' ? 'cancelled' : 'fallback'
  }
}
