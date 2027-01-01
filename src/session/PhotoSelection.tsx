import { useState } from 'react'
import { Thumb } from '../print/FrameView'
export function PhotoSelection({
  sources,
  limit,
  onConfirm,
  onCancel,
}: {
  sources: Blob[]
  limit: number
  onConfirm: (photos: Blob[]) => void
  onCancel: () => void
}) {
  const [chosen, set] = useState<number[]>([])
  return (
    <>
      <h2>Pilih hingga {limit} foto</h2>
      <p>Ketuk sesuai urutan yang kamu mau. Foto lainnya tetap ada di sesi ini.</p>
      <div className="pick-grid">
        {sources.map((s, i) => {
          const order = chosen.indexOf(i)
          return (
            <button
              key={i}
              aria-pressed={order >= 0}
              aria-label={'Pilih foto ' + (i + 1)}
              onClick={() =>
                set(
                  order >= 0
                    ? chosen.filter((j) => j !== i)
                    : chosen.length === limit
                      ? [...chosen.slice(0, -1), i]
                      : [...chosen, i],
                )
              }
            >
              <Thumb source={s} />
              {order >= 0 && <b>{order + 1}</b>}
            </button>
          )
        })}
      </div>
      <button
        className="primary"
        disabled={!chosen.length}
        onClick={() => onConfirm(chosen.map((i) => sources[i]))}
      >
        Pakai foto ({chosen.length}/{limit})
      </button>
      <button className="go-back" onClick={onCancel}>
        Kembali ke pratinjau
      </button>
    </>
  )
}
