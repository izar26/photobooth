import { test, expect } from 'vitest'
import { layout, validateGeometry } from './layout'
import { groupsFor } from './catalog'
test('pasangan mengikuti desain dan menyisakan slot tunggal', () => {
  expect(groupsFor(layout('ticket'), 'same')).toEqual([
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7],
  ])
  expect(groupsFor(layout('sheet'), 'same')).toEqual([
    [0, 1],
    [2, 3],
    [4, 5],
    [6, 7],
  ])
  expect(groupsFor(layout('mixed'), 'same')).toEqual([[0, 1], [2, 3], [4]])
  expect(groupsFor(layout('mixed'), 'different')).toHaveLength(5)
  expect(groupsFor(layout('single'), 'different')).toEqual([[0]])
})
test('tolak pasangan tumpang tindih atau urutan salah', () => {
  const g = layout('sheet')
  expect(() =>
    validateGeometry({
      ...g,
      pairs: [
        [0, 1],
        [1, 3],
      ],
    }),
  ).toThrow()
  expect(() => validateGeometry({ ...g, order: [0, 1] })).toThrow()
})
