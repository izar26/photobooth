import { test, expect } from 'vitest'
import { toPrint, translate } from './gesture'
import { initialEdits } from './model'
import { history } from './history'
test('satu gerakan satu undo', () => {
  expect(toPrint(75, 150, 0.25)).toEqual(toPrint(150, 300, 0.5))
  const before = initialEdits()
  before.art.push({ kind: 'sticker', id: 's', x: 0, y: 0, key: 'bow', angle: 0, scale: 1 })
  const h = history(before)
  let after = before
  for (let i = 1; i <= 20; i++) after = translate(before, 's', i, i * 2, 600)
  h.commit(after)
  expect(h.current.art[0].y).toBe(40)
  h.undo()
  expect(h.current).toEqual(before)
  h.redo()
  expect(h.current).toEqual(after)
})
