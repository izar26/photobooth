import { useEffect, useRef, useState } from 'react'
import { Stage, Layer, Image as Stamp, Line, Text } from 'react-konva'
import { layout } from '../print/layout'
import { icon, paper } from './render'
import type { Composition } from './model'

export function Scene({ doc }: { doc: Composition }) {
  const root = useRef<HTMLDivElement>(null)
  const { width, height } = layout(doc.layout)
  const [scale, setScale] = useState(0.25)
  const [base, setBase] = useState<HTMLCanvasElement>()
  const [images, setImages] = useState<Record<string, HTMLImageElement>>({})
  const [error, setError] = useState(false)
  const [fontRevision, refreshFonts] = useState(0)
  const fonts = [...new Set(doc.edits.art.flatMap((a) => (a.kind === 'text' ? [a.font] : [])))].join(',')
  useEffect(() => {
    if (!fonts) return
    let active = true
    Promise.all(fonts.split(',').map((font) => document.fonts.load('bold 54px ' + font)))
      .then(() => {
        if (active) refreshFonts((n) => n + 1)
      })
      .catch(() => {
        if (active) setError(true)
      })
    return () => {
      active = false
    }
  }, [fonts])
  const { art, ...options } = doc.edits
  const photoIds = doc.photos.map((p) => p.id).join(',')
  const paperKey = JSON.stringify(options)
  const keys = art.flatMap((a) => (a.kind === 'sticker' ? [a.key] : [])).join(',')
  useEffect(() => {
    const node = root.current!
    const observer = new ResizeObserver(() => setScale(node.clientWidth / width))
    observer.observe(node)
    return () => observer.disconnect()
  }, [width])
  useEffect(() => {
    let active = true
    setError(false)
    paper(doc)
      .then((c) => {
        if (active) setBase(c)
      })
      .catch(() => {
        if (active) setError(true)
      })
    return () => {
      active = false
    }
  }, [photoIds, paperKey, options.custom, doc.layout])
  useEffect(() => {
    let active = true
    Promise.all(
      keys
        .split(',')
        .filter(Boolean)
        .map(async (key) => [key, await icon(key)] as const),
    )
      .then((entries) => {
        if (active) setImages(Object.fromEntries(entries))
      })
      .catch(() => {
        if (active) setError(true)
      })
    return () => {
      active = false
    }
  }, [keys])
  return (
    <div className="scene" ref={root} style={{ aspectRatio: width / height }}>
      {error ? (
        <p role="alert">Gambar gagal dimuat. Coba ganti berkas.</p>
      ) : (
        <Stage
          width={width * scale}
          height={height * scale}
          scaleX={scale}
          scaleY={scale}
          listening={false}
        >
          <SheetLayer key={fontRevision} base={base} images={images} doc={doc} />
        </Stage>
      )}
    </div>
  )
}

export function SheetLayer({
  base,
  images,
  doc,
}: {
  base?: HTMLCanvasElement
  images: Record<string, HTMLImageElement>
  doc: Composition
}) {
  const { width, height } = layout(doc.layout)
  const art = doc.edits.art
  return (
    <Layer listening={false}>
      <Stamp image={base} width={width} height={height} />
      {art.map((a) => {
        const props = { x: a.x, y: a.y, scaleX: a.scale, scaleY: a.scale, rotation: a.angle }
        if (a.kind === 'sticker')
          return (
            <Stamp
              key={a.id}
              {...props}
              image={images[a.key]}
              width={160}
              height={160}
              offsetX={80}
              offsetY={80}
            />
          )
        if (a.kind === 'line')
          return (
            <Line
              key={a.id}
              {...props}
              points={a.points}
              stroke={a.color}
              strokeWidth={a.width}
              opacity={a.brush === 'Stabilo' ? 0.42 : 1}
              dash={a.brush === 'Titik' ? [0.1, a.width * 1.8] : undefined}
              lineCap="round"
              lineJoin="round"
            />
          )
        // Keep the entire label in the text box. Scale the font to fit longer strings.
        const ctx = measure()
        ctx.font = 'bold 54px ' + a.font
        const size = Math.min(
          54,
          (54 * (width - 48)) / Math.max(1, a.scale) / Math.max(1, ctx.measureText(a.value).width),
        )
        return (
          <Text
            key={a.id}
            {...props}
            text={a.value}
            fontFamily={a.font}
            fontStyle="bold"
            fontSize={size}
            stroke={
              a.outline ? (a.color.toLowerCase() === '#ffffff' ? '#452f2a' : '#fffaf3') : undefined
            }
            strokeWidth={a.outline ? size * 0.17 : 0}
            fillAfterStrokeEnabled
            fill={a.color}
            align="center"
            width={width}
            offsetX={width / 2}
            offsetY={size / 2}
            wrap="none"
          />
        )
      })}
    </Layer>
  )
}

let metrics: CanvasRenderingContext2D | undefined
function measure() {
  return (metrics ??= document.createElement('canvas').getContext('2d')!)
}
