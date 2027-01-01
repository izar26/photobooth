import { useState, useRef, useEffect } from 'react'
import { Download, ImagePlus } from 'lucide-react'
import { frames, checkFrame } from './frames'
import { layout, type Layout } from './layout'
import { guide } from './guide'
import './picker.css'

export function Picker({
  theme,
  changeFrame,
  id,
  active,
  choose,
  pending,
}: {
  theme: string
  changeFrame: () => void
  pending: (value: boolean) => void
  id: Layout
  active: string
  choose: (key: string, custom: Blob | null, paper?: string) => void
}) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const sequence = useRef(0)
  useEffect(
    () => () => {
      sequence.current++
    },
    [],
  )
  const current = frames.find((f) => f.id === theme)!
  const { width, height } = layout(id)
  async function upload(file: File) {
    const token = ++sequence.current
    setBusy(true)
    pending(true)
    const result = await checkFrame(id, file)
    if (token !== sequence.current) return
    setBusy(false)
    pending(false)
    if (result.ok) {
      setError('')
      choose('custom', file)
      return
    }
    setError(
      result.reason === 'coverage'
        ? 'Bingkai menutup terlalu banyak area di foto ' + result.slots.join(', ') + '.'
        : result.reason === 'size'
          ? 'Ukuran harus ' + width + ' × ' + height + ' px.'
          : 'Pilih berkas PNG transparan yang valid.',
    )
  }
  async function download() {
    try {
      const a = document.createElement('a')
      a.href = URL.createObjectURL(await guide(id))
      a.download = 'klik-panduan-' + id + '.png'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 30000)
    } catch {
      setError('Panduan gagal dibuat. Coba lagi.')
    }
  }
  return (
    <fieldset disabled={busy} className="picker">
      <div className="current-frame">
        <img src={current.preview} alt="" />
        {active === 'custom' ? (
          <button
            className="soft"
            onClick={() => {
              setError('')
              choose(current.id, null, current.paper)
            }}
          >
            {current.name}
          </button>
        ) : (
          <strong>{current.name}</strong>
        )}
        <button className="soft" onClick={changeFrame}>
          Ganti bingkai
        </button>
      </div>
      <div className="actions">
        <label>
          <ImagePlus />
          {active === 'custom' ? 'PNG aktif' : 'Impor PNG'}
          <input
            type="file"
            accept="image/png"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) void upload(file)
              e.target.value = ''
            }}
          />
        </label>
        <button onClick={download}>
          <Download />
          Panduan
        </button>
      </div>
      <small>
        PNG transparan · {width} × {height} px
      </small>
      {error && <p role="alert">{error}</p>}
    </fieldset>
  )
}
