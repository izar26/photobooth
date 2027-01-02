import { collection } from './collection'
import { frames, type Frame } from './frames'
import { layout, type Layout, type Geometry, type Pair } from './layout'
import type { Photo } from '../session/store'
export type Mode = 'same' | 'different'
export type Template = {
  id: string
  theme: Frame
  format: Layout
  name: string
  category: string
  mode: Mode
  groups: number[][]
}
export function groupsFor(g: Geometry, mode: Mode, links: Pair[] = g.pairs) {
  const groups: number[][] = []
  const seen = new Set<number>()
  for (const i of g.order) {
    if (seen.has(i)) continue
    const pair = mode === 'same' && links.find((p) => p.includes(i))
    const group = pair ? [i, pair[0] === i ? pair[1] : pair[0]] : [i]
    groups.push(group)
    group.forEach((n) => seen.add(n))
  }
  return groups
}
export function inMode(t: Template, mode: Mode): Template {
  return { ...t, mode, groups: groupsFor(layout(t.format), mode) }
}
function template(themeId: string, format: Layout, category: string): Template {
  const theme = frames.find((f) => f.id === themeId)!
  return {
    id: themeId + '-' + format,
    theme,
    format,
    name: theme.name,
    category,
    mode: 'different',
    groups: groupsFor(layout(format), 'different'),
  }
}
export const catalog = [
  template('lilac', 'sheet', 'Manis'),
  template('theater', 'ticket', 'Vintage'),
  template('postcard', 'single', 'Vintage'),
  template('ribbon', 'mixed', 'Manis'),
  template('mono', 'strip', 'Minimalis'),
  template('cherry', 'strip', 'Manis'),
  template('lilac', 'strip', 'Manis'),
  template('mono', 'sheet', 'Minimalis'),
  template('cherry', 'sheet', 'Manis'),
  ...collection.map(([id, , format, category]) => template(id, format, category)),
]
export function remainingGroups(template: Template, slots: (Photo | null)[]) {
  return template.groups.map((g) => g.filter((i) => !slots[i])).filter((g) => g.length > 0)
}
