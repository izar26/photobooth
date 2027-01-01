import { groupsFor, type Template } from '../print/catalog'
import { layout } from '../print/layout'
import { createBooth, type BoothStore } from './store'
export const draftKey = (t: Template) => t.id + '-' + t.mode
export type Entry = { template: Template; booth: BoothStore }
export function planTransfer(from: Entry | undefined, to: Template) {
  const state = from?.booth.getState()
  const groups =
    from && state ? groupsFor(layout(from.template.format), from.template.mode, state.links) : []
  const ordered = groups.map((g) => state?.slots[g[0]]?.source ?? null)
  const sources = ordered.filter((p): p is Blob => !!p)
  return {
    sources,
    needsChoice: sources.length > to.groups.length,
    seed: ordered.length === to.groups.length ? ordered : sources,
  }
}
export function createAlbum() {
  const drafts = new Map<string, Entry>()
  let current: Entry | undefined
  const modes = new Map<string, Template>()
  function plan(t: Template) {
    const saved = drafts.get(draftKey(t))
    return saved
      ? { sources: [], needsChoice: false, seed: [], saved }
      : { ...planTransfer(current, t), saved }
  }
  function open(t: Template, chosen?: Blob[]) {
    const { saved, needsChoice, seed } = plan(t)
    if (!saved && needsChoice && !chosen) throw Error('Pilih foto untuk bingkai ini.')
    current?.booth.getState().cancel()
    const library = current?.booth.getState().library ?? []
    // A gallery import can replace an empty draft left by a cancelled camera session.
    const importing = !library.length && chosen?.length
    const entry =
      saved && !importing ? saved : { template: t, booth: createBooth(t.format, t, chosen ?? seed) }
    entry.booth.setState({ library: importing ? [...new Set(chosen)] : library })
    drafts.set(draftKey(t), entry)
    modes.set(t.id, t)
    current = entry
    return entry.booth
  }
  return {
    open,
    plan,
    modes,
    get active() {
      return current
    },
    clear() {
      for (const e of drafts.values()) e.booth.getState().reset()
      drafts.clear()
      modes.clear()
      current = undefined
    },
  }
}
export type Album = ReturnType<typeof createAlbum>
