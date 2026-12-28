import { tricks, type Trick } from './motion'

// Numeric, per-pilot memories travel in the existing save. No names, chat logs,
// device IDs, visit counters or streaks. Missing fields are normal in older saves.
export type Friendship = {
  mood: number
  charm: number
  tried: number
  favorite: number
  chapter: number
  path: number
  petName: number
  drawing: number
  chats: number
  answers: number
  recent: number
  mission: number
  comeback: number
}
export const newFriend = (): Friendship => ({
  mood: 0,
  charm: 0,
  tried: 0,
  favorite: 0,
  chapter: 0,
  path: 0,
  petName: 0,
  drawing: 0,
  chats: 0,
  answers: 0,
  recent: 0,
  mission: 0,
  comeback: 0,
})
export const limits: Friendship = {
  mood: 3,
  charm: 3,
  tried: 63,
  favorite: 6,
  chapter: 5,
  path: 1,
  petName: 2,
  drawing: 1,
  chats: 4095,
  answers: 4095,
  recent: 12,
  mission: 150,
  comeback: 1,
}
export function readFriend(data: unknown, local = false) {
  const f = newFriend()
  if (data === undefined) return f
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    if (local) return f
    throw Error()
  }
  for (const key of Object.keys(limits) as (keyof Friendship)[]) {
    if (!Object.hasOwn(data, key)) continue
    const v = (data as Record<string, unknown>)[key]
    if (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= limits[key]) f[key] = v
    else if (!local) throw Error()
  }
  f.answers &= f.chats
  if (f.recent && !(f.chats & (1 << (f.recent - 1)))) f.recent = 0
  if (f.favorite && !(f.tried & (1 << (f.favorite - 1)))) f.favorite = 0
  if (f.charm > bond(f).rank) f.charm = 0
  if (!f.mission) f.comeback = 0
  return f
}
export const thresholds = [0, 3, 7, 12]
export function bond(f: Friendship) {
  const bits = (n: number) => n.toString(2).replaceAll('0', '').length
  const points = bits(f.tried) + Math.min(4, bits(f.chats)) + f.chapter
  const rank = thresholds.filter((t) => t <= points).length - 1
  return { points, rank, next: thresholds[rank + 1] ?? 0 }
}
export function perform(f: Friendship, trick: Trick) {
  const i = tricks.indexOf(trick)
  return { ...f, tried: f.tried | (1 << i), favorite: i + 1 }
}
export function reply(f: Friendship, question: number, answer: number) {
  const bit = 1 << question
  return {
    ...f,
    chats: f.chats | bit,
    answers: answer ? f.answers | bit : f.answers & ~bit,
    recent: question + 1,
  }
}
export function localDay(date: Date) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000)
}
export function celebrate(f: Friendship, id: string, retry: boolean): Friendship {
  const [world, mission] = id.split('-').map(Number)
  return { ...f, mission: (world - 1) * 15 + mission, comeback: retry ? 1 : 0 }
}
