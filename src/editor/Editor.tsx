import { useReducer } from 'react'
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
}: {
  layout: Composition['layout']
  photos: Composition['photos']
  book: ReturnType<typeof history>
}) {
  const [, refresh] = useReducer((n) => n + 1, 0)
  const edits = book.current,
    doc = { layout, photos, edits }
  function commit(next: Edits) {
    book.commit(next)
    refresh()
  }
  return (
    <main className="editor">
      <h1>Pilih bingkai</h1>
      <div className={'paper-area ' + layout}>
        <div className="printer">
          <div />
        </div>
        <Scene doc={doc} />
      </div>
      <div className="controls">
        <Picker
          id={layout}
          active={edits.frameId}
          choose={(frameId, custom, paper) =>
            commit({ ...edits, frameId, custom, paper: paper ?? edits.paper })
          }
        />
        <div className="actions">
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
        </div>
      </div>
    </main>
  )
}
