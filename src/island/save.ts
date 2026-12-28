import { newSketch, readSketch, type Sketch } from './studio'
import type { Friendship } from '../pip/friend'

const caps = {
  built: 63,
  paint: 5,
  visits: 1023,
  choice: 1023,
  arcade: 255,
  students: 31,
  festival: 15,
  season: 4,
  treasures: 7,
  buddies: 63,
  care: 262143,
  partner: 6,
  part: 4,
  sketches: 3,
}
export type Island = Record<keyof typeof caps, number> & { sites: number[]; sketch: Sketch }
export const newIsland = (): Island => ({
  built: 0,
  paint: 0,
  visits: 0,
  choice: 0,
  arcade: 0,
  students: 0,
  festival: 0,
  season: 0,
  treasures: 0,
  buddies: 0,
  care: 0,
  partner: 0,
  part: 0,
  sketches: 0,
  sites: [0, 1, 2, 3, 4, 5],
  sketch: newSketch(),
})
export function eggs(visits: number, f: Friendship) {
  let flags = f.chapter >= 3 ? 1 : 0
  for (let i = 0; i < 5; i++) if (visits & ((1 << i) | (1 << (i + 5)))) flags |= 2 << i
  return flags
}
export function readIsland(data: unknown, f: Friendship, local = false) {
  const v = newIsland()
  if (data === undefined) return v
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    if (local) return v
    throw Error('island')
  }
  const src = data as Record<string, unknown>
  for (const k of Object.keys(caps) as (keyof typeof caps)[]) {
    if (!Object.hasOwn(src, k)) continue
    const n = src[k]
    if (typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= caps[k]) v[k] = n
    else if (!local) throw Error(k)
  }
  if (src.sites !== undefined) {
    const a = src.sites
    if (
      Array.isArray(a) &&
      a.length === 6 &&
      a.every((n) => Number.isInteger(n) && n >= 0 && n < 6) &&
      new Set(a).size === 6
    )
      v.sites = [...a]
    else if (!local) throw Error('sites')
  }
  if (src.sketch !== undefined) {
    try {
      v.sketch = readSketch(src.sketch)
    } catch {
      if (!local) throw Error('sketch')
    }
  }
  v.choice &= v.visits
  v.buddies &= eggs(v.visits, f)
  if (v.partner && !(v.buddies & (1 << (v.partner - 1)))) v.partner = 0
  for (let i = 0; i < 6; i++) if (!(v.buddies & (1 << i))) v.care &= ~(7 << (3 * i))
  return v
}

export function finish(v: Island, id: number, choice: number) {
  const bit = 1 << id
  return { visits: v.visits | bit, choice: choice ? v.choice | bit : v.choice & ~bit }
}
export function swap(sites: number[], a: number, b: number) {
  const next = [...sites]
  next[a] = sites[b]
  next[b] = sites[a]
  return next
}
export const careBits = (v: Island, id: number) => (v.care >> (id * 3)) & 7
export function growth(v: Island, id: number) {
  const bits = careBits(v, id)
  return bits === 7 ? 1 : bits ? 0.5 : 0
}
