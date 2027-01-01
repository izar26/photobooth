import { frames, type Frame } from './frames'
import { layout, type Layout } from './layout'
import type { Photo } from '../session/store'

export type Template = { theme: Frame; format: Layout; name: string; groups: number[][] }
function template(themeId: string, format: Layout, paired = false): Template {
  const theme = frames.find((f) => f.id === themeId)!
  const groups = layout(format).slots.map((_, i) => [i])
  return {
    theme,
    format,
    name: paired ? 'Studio Duo' : theme.name,
    groups: paired
      ? [
          [0, 1],
          [2, 3],
          [4, 5],
          [6, 7],
        ]
      : groups,
  }
}
export const catalog = [
  template('lilac', 'sheet'),
  template('theater', 'ticket'),
  template('mono', 'strip'),
  template('cherry', 'strip'),
  template('lilac', 'strip'),
  template('mono', 'sheet'),
  template('cherry', 'sheet'),
  template('mono', 'sheet', true),
]
export function remainingGroups(template: Template, slots: (Photo | null)[]) {
  return template.groups.map((g) => g.filter((i) => !slots[i])).filter((g) => g.length > 0)
}
