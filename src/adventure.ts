import { parseBoard } from './engine'
import type { Board } from './types'

export const MAX_STAGES = 10
export const MAX_TITLE = 48
export const MAX_ADVENTURE_BYTES = 16384
export const MAX_ADVENTURES = 24
export type Adventure = { version: 1; title: string; stages: Board[] }
export type SavedAdventure = { adventure: Adventure; completed: number }
const key = (profile: number) => 'botquest.adventures.' + profile

// The exchange format contains no player, program, or progress fields.
export function parseAdventure(json: string): Adventure {
  if (json.length > MAX_ADVENTURE_BYTES || new TextEncoder().encode(json).length > MAX_ADVENTURE_BYTES)
    throw Error()
  const data = JSON.parse(json)
  if (
    !data ||
    data.version !== 1 ||
    Object.keys(data).length !== 3 ||
    typeof data.title !== 'string' ||
    !data.title.trim() ||
    data.title.length > MAX_TITLE ||
    /[<>\p{Cc}\p{Cs}\p{Zl}\p{Zp}\u202a-\u202e\u2066-\u2069]/u.test(data.title) ||
    !Array.isArray(data.stages) ||
    data.stages.length < 1 ||
    data.stages.length > MAX_STAGES
  )
    throw Error()
  return {
    version: 1,
    title: data.title.trim(),
    stages: data.stages.map((board: unknown) => parseBoard(JSON.stringify(board))),
  }
}

export function readAdventures(raw: string | null): SavedAdventure[] {
  if (raw === null) return []
  if (raw.length > MAX_ADVENTURES * (MAX_ADVENTURE_BYTES + 64)) throw Error()
  const list = JSON.parse(raw)
  if (!Array.isArray(list) || list.length > MAX_ADVENTURES) throw Error()
  const titles = new Set<string>()
  return list.map(({ adventure, completed }) => {
    const item = parseAdventure(JSON.stringify(adventure))
    if (
      titles.has(item.title) ||
      !Number.isInteger(completed) ||
      completed < 0 ||
      completed > item.stages.length
    )
      throw Error()
    titles.add(item.title)
    return { adventure: item, completed }
  })
}

export function loadAdventures(profile: number) {
  return readAdventures(localStorage.getItem(key(profile)))
}

// Recheck the original shelf before replacing it, including any progress made in another tab.
export function storeAdventures(profile: number, before: SavedAdventure[], next: SavedAdventure[]) {
  const raw = JSON.stringify(next)
  readAdventures(raw)
  if (JSON.stringify(loadAdventures(profile)) !== JSON.stringify(before)) throw Error()
  localStorage.setItem(key(profile), raw)
}

export function sameStages(a: Board[], b: Board[]) {
  return JSON.stringify(a) === JSON.stringify(b)
}

export function markAdventure(
  profile: number,
  title: string | undefined,
  stages: Board[],
  completed: number,
) {
  if (!title || !Number.isInteger(completed) || completed < 1 || completed > stages.length) return
  try {
    const list = loadAdventures(profile)
    const entry = list.find((s) => s.adventure.title === title)
    if (!entry || !sameStages(entry.adventure.stages, stages) || completed <= entry.completed) return
    storeAdventures(
      profile,
      list,
      list.map((s) => (s === entry ? { ...s, completed } : s)),
    )
  } catch {
    // Local storage is optional, and an unreadable shelf must be left intact.
  }
}
