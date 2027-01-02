// RGB rows with an offset in 8-bit units. Previews and PNGs use the same transform.
export const tones = {
  Asli: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0],
  Hangat: [1.05, 0, 0, 5, 0, 1, 0, 2, 0, 0, 0.91, 0],
  Sakura: [1.01, 0.04, 0.01, 15, 0.03, 0.9, 0.01, 9, 0.07, 0.01, 0.89, 19],
  Sejuk: [0.91, -0.03, 0, 2, 0, 1, 0.02, 4, 0, 0.04, 1.04, 6],
  'Hitam Putih': [0.299, 0.587, 0.114, 0, 0.299, 0.587, 0.114, 0, 0.299, 0.587, 0.114, 0],
  Klasik: [0.38, 0.55, 0.14, 15, 0.3, 0.54, 0.12, 8, 0.23, 0.45, 0.12, 4],
  Pudar: [0.75, 0.04, 0.03, 34, 0.05, 0.76, 0.04, 28, 0.03, 0.04, 0.72, 39],
  Dramatis: [1.29, -0.13, -0.04, -17, -0.06, 1.24, -0.06, -18, -0.07, -0.14, 1.28, -16],
} as const
export type Filter = keyof typeof tones
export const filters = Object.keys(tones) as Filter[]
export function tint(data: Uint8ClampedArray, filter: Filter) {
  const [rr, rg, rb, ro, gr, gg, gb, go, br, bg, bb, bo] = tones[filter]
  for (let j = 0; j < data.length; j += 4) {
    const r = data[j],
      g = data[j + 1],
      b = data[j + 2]
    data[j] = r * rr + g * rg + b * rb + ro
    data[j + 1] = r * gr + g * gg + b * gb + go
    data[j + 2] = r * br + g * bg + b * bb + bo
  }
}
export function matrix(filter: Filter) {
  const t = tones[filter]
  return [0, 4, 8]
    .flatMap((i) => [t[i], t[i + 1], t[i + 2], 0, t[i + 3] / 255])
    .concat([0, 0, 0, 1, 0])
    .join(' ')
}
