import { paperClass } from '../print/layout'
import { Result } from '../print/Result'
import { Tools } from './Tools'
import { useRef, useState } from 'react'
import { Redo2, Undo2, Palette, Check } from 'lucide-react'
import type { Composition, Edits } from './model'
import { useStore } from 'zustand'
import type { BoothStore } from '../session/store'
import { mirrorEdits } from '../session/links'
import type { Template } from '../print/catalog'
import { Scene } from './Scene'
import { Picker } from '../print/Picker'
import './editor.css'
export default function Editor({
  layout,
  photos,
  booth,
  template,
  changeFrame,
  restart,
}: {
  layout: Composition['layout']
  photos: Composition['photos']
  booth: BoothStore
  template: Template
  changeFrame: () => void
  restart: () => void
}) {
  const book = useStore(booth)
  const [importing, setImporting] = useState(false)
  const [decorating, toggle] = useState(false)
  const [draft, preview] = useState<Edits | null>(null)
  const stage = useRef<HTMLDivElement>(null)
  const edits = draft ? mirrorEdits(book, draft) : book.edits,
    doc = { layout, photos, edits }
  function commit(next: Edits) {
    preview(null)
    book.edit(next)
  }
  return (
    <main className={decorating ? 'editor decorating' : 'editor'}>
      <h1>{decorating ? 'Hias fotomu' : 'Hasil fotomu'}</h1>
      <div className={'paper-area ' + paperClass(layout)}>
        <div className="printer">
          <div />
        </div>
        <div ref={stage} style={{ position: 'relative' }}>
          <Scene doc={doc} />
        </div>
      </div>
      <div className="controls">
        {decorating ? (
          <Tools
            booth={booth}
            template={template}
            doc={doc}
            commit={commit}
            preview={preview}
            stage={stage}
          />
        ) : (
          <Picker
            theme={template.theme.id}
            changeFrame={changeFrame}
            pending={setImporting}
            id={layout}
            active={edits.frameId}
            choose={(frameId, custom, paper) =>
              commit({ ...edits, frameId, custom, paper: paper ?? edits.paper })
            }
          />
        )}
        <fieldset className="actions" disabled={importing}>
          <button className="decorate-toggle" onClick={() => toggle(!decorating)}>
            {decorating ? <Check /> : <Palette />}
            {decorating ? 'Selesai menghias' : 'Hias'}
          </button>
          <button
            disabled={!book.canUndo}
            aria-label="Urungkan"
            onClick={() => {
              book.undo()
              preview(null)
            }}
          >
            <Undo2 />
          </button>
          <button
            disabled={!book.canRedo}
            aria-label="Ulangi"
            onClick={() => {
              book.redo()
              preview(null)
            }}
          >
            <Redo2 />
          </button>
        </fieldset>
        {importing ? <p role="status">Memeriksa bingkai…</p> : null}
        {!decorating && (
          <Result changeFrame={changeFrame} disabled={importing} doc={doc} restart={restart} />
        )}
      </div>
    </main>
  )
}
