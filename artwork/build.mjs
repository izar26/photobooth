import './stickers.mjs'
import { writeFileSync, mkdirSync } from 'node:fs'
import { layout } from '../src/print/layout.ts'
import { collection } from '../src/print/collection.ts'
import { draw } from './prints.mjs'
import { rect, group, path } from './ink.mjs'
const dir = 'public/frames'
mkdirSync(dir, { recursive: true })
for (const row of collection) {
  const [id, , format] = row
  const g = layout(format),
    { width: w, height: h } = g
  const body = draw(row, g)
  const holes = g.slots
    .map(({ x, y, w, h, angle, mask }) =>
      group(
        x + w / 2,
        y + h / 2,
        mask
          ? '<g transform="translate(' +
              -w / 2 +
              ' ' +
              -h / 2 +
              ') scale(' +
              w +
              ' ' +
              h +
              ')">' +
              path(mask, 'black') +
              '</g>'
          : rect(-w / 2, -h / 2, w, h, 'black'),
        1,
        angle,
      ),
    )
    .join('')
  const mask = body.includes('#margin')
    ? '<defs><mask id="margin">' + rect(0, 0, w, h, 'white') + holes + '</mask></defs>'
    : ''
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="' +
    w +
    '" height="' +
    h +
    '" viewBox="0 0 ' +
    w +
    ' ' +
    h +
    '" stroke-linecap="round" stroke-linejoin="round">' +
    mask +
    body +
    '</svg>'
  if (/undefined|NaN|Infinity/.test(svg)) throw Error(id)
  writeFileSync(dir + '/' + id + '.svg', svg)
}
console.log('Generated ' + collection.length + ' vector frames')
