import { Result } from '../print/Result'
import { Tools } from './Tools'
import { useRef, useState, useReducer } from 'react'
import { Redo2, Undo2 } from 'lucide-react'
import type { Composition, Edits } from './model'
import type { history } from './history'
import { Scene } from './Scene'
import { Picker } from '../print/Picker'
import './editor.css'
export default function Editor({
  layout,
  photos,
  book,
  restart,
}: {
  layout: Composition['layout']
  photos: Composition['photos']
  book: ReturnType<typeof history>
  restart: () => void
}) {
  const [, refresh] = useReducer((n) => n + 1, 0)
  const [importing, setImporting] = useState(false)
  const [decorating, toggle] = useState(false)
  const [draft, preview] = useState<Edits | null>(null)
  const stage = useRef<HTMLDivElement>(null)
  const edits = draft ?? book.current,
    doc = { layout, photos, edits }
  function commit(next: Edits) {
    preview(null)
    book.commit(next)
    refresh()
  }
  return (
    <main className={decorating ? 'editor decorating' : 'editor'}>
      <h1>{decorating ? 'Hias fotomu' : 'Hasil fotomu'}</h1>
      <div className={'paper-area ' + layout}>
        <div className="printer">
          <div />
        </div>
        <div ref={stage} style={{ position: 'relative' }}>
          <Scene doc={doc} />
        </div>
      </div>
      <div className="controls">
        {decorating ? (
          <Tools doc={doc} commit={commit} preview={preview} stage={stage} />
        ) : (
          <Picker
            pending={setImporting}
            id={layout}
            active={edits.frameId}
            choose={(frameId, custom, paper) =>
              commit({ ...edits, frameId, custom, paper: paper ?? edits.paper })
            }
          />
        )}
        <fieldset className="actions" disabled={importing}>
          <button onClick={() => toggle(!decorating)}>{decorating ? 'Selesai menghias' : 'Hias'}</button>
          <button
            disabled={!book.canUndo}
            aria-label="Urungkan"
            onClick={() => {
              book.undo()
              refresh()
            }}
          >
            <Undo2 />
          </button>
          <button
            disabled={!book.canRedo}
            aria-label="Ulangi"
            onClick={() => {
              book.redo()
              refresh()
            }}
          >
            <Redo2 />
          </button>
        </fieldset>
        {importing ? <p role="status">Memeriksa bingkai…</p> : null}
        {!decorating && <Result disabled={importing} doc={doc} restart={restart} />}
      </div>
    </main>
  )
}
