import { parseProgram } from './engine'
import { isStory, newCrew, readCrew, type Crew } from './crew'
import { LocalSave } from './localSave'
import type { Lang, Mode, Program } from './types'
export type RecordRow = { attempts: number; hints: number; stars: number; world: number; gems: number }
export type Profile = {
  crew: Crew
  mode: Mode
  seconds: number
  paint: number
  hat: number
  current: number
  records: Record<string, RecordRow>
  programs: Record<string, Program>
  assisted: Record<string, true>
}
export const fresh = (): Profile => ({
  crew: newCrew(),
  mode: 'adventurer',
  seconds: 0,
  paint: 0,
  hat: 0,
  current: 0,
  records: {},
  programs: {},
  assisted: {},
})
export const modes: Mode[] = ['explorer', 'adventurer', 'engineer']
const int = (x: unknown, max = 1e8): x is number =>
  typeof x === 'number' && Number.isInteger(x) && x >= 0 && x <= max
const dictionary = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v)

function recordWorld(id: string) {
  if (isStory(id)) return Number(id.split('-')[0])
  const generated = /^(daily|practice|debug|optimize)-([1-9]|10)-(0|[1-9]\d{0,9})$/.exec(id)
  if (!generated) return
  const [, game, w, digits] = generated
  const world = Number(w)
  const seed = Number(digits)
  if (seed > 0xffffffff) return
  if (game === 'debug' && world !== 9) return
  if (game === 'optimize' && world !== 10) return
  if (game === 'daily') {
    if (digits.length !== 8 || world !== (seed % 10) + 1) return
    // Reject dates that overflow into a different month, such as February 30.
    const year = Math.floor(seed / 10000)
    const month = Math.floor(seed / 100) % 100
    const day = seed % 100
    const date = new Date(Date.UTC(year, month - 1, day))
    if (date.getUTCFullYear() !== year || date.getUTCMonth() + 1 !== month || date.getUTCDate() !== day)
      return
  }
  return world
}

function programId(id: string) {
  const match = /^(explorer|adventurer|engineer)-(.+)$/.exec(id)
  return match && (isStory(match[2]) || /^guardian-(?:[1-9]|10)-1$/.test(match[2]))
}

// File imports are all-or-nothing. For a damaged local save, keep independent valid entries.
export function readProfile(json: string, local = false): Profile {
  if (json.length > 4000000) throw Error()
  const data: unknown = JSON.parse(json)
  if (!dictionary(data)) throw Error()
  const { mode, records, programs, crew, assisted = {} } = data
  const p = fresh()
  for (const [key, max] of [
    ['current', 149],
    ['seconds', 1e8],
    ['paint', 4],
    ['hat', 2],
  ] as const) {
    const n = data[key]
    if (int(n, max)) p[key] = n
    else if (!local) throw Error()
  }
  if (modes.includes(mode as Mode)) p.mode = mode as Mode
  else if (!local) throw Error()
  try {
    p.crew = readCrew(crew, local)
  } catch (error) {
    // Recover story records and programs if just the local ship data was damaged.
    if (!local) throw error
  }
  function entries(value: unknown) {
    if (dictionary(value)) return Object.entries(value)
    if (local) return []
    throw Error()
  }
  for (const [id, r] of entries(records)) {
    if (
      !dictionary(r) ||
      !int(r.attempts) ||
      !int(r.stars, 3) ||
      !int(r.hints) ||
      !int(r.gems, 144) ||
      !int(r.world, 10) ||
      r.world !== recordWorld(id)
    ) {
      if (local) continue
      throw Error()
    }
    p.records[id] = { attempts: r.attempts, stars: r.stars, hints: r.hints, gems: r.gems, world: r.world }
  }
  for (const [id, code] of entries(programs)) {
    try {
      if (!programId(id)) throw Error()
      p.programs[id] = parseProgram(JSON.stringify(code))
    } catch (error) {
      if (!local) throw error
    }
  }
  for (const [id, flag] of entries(assisted)) {
    if (Object.hasOwn(p.programs, id) && flag === true) p.assisted[id] = true
    else if (!local) throw Error()
  }
  return p
}
export function get(key: string) {
  try {
    return localStorage.getItem('bq.' + key)
  } catch {
    return null
  }
}
export function save(key: string, value: string) {
  try {
    localStorage.setItem('bq.' + key, value)
    return true
  } catch {
    return false
  }
}
// An activity tick in another tab is safe to combine with this tab's program.
// Use the later reading, since time in overlapping sessions must not count twice.
function mergeTime(before: string, after: string) {
  try {
    const previous = JSON.parse(before)
    const current = JSON.parse(after)
    if (!int(current.seconds) || current.seconds < previous.seconds) return
    previous.seconds = current.seconds
    const stored = JSON.stringify(current)
    if (JSON.stringify(previous) !== stored) {
      // A reopened tab writes records in the reader's field order and fills
      // legacy defaults. Only accept the exact result of that conversion.
      const reopened = readProfile(before)
      reopened.seconds = current.seconds
      if (JSON.stringify(reopened) !== stored) return
    }
    return (draft: Profile) =>
      draft.seconds < current.seconds ? { ...draft, seconds: current.seconds } : draft
  } catch {
    return
  }
}
export function openPilot(slot: number) {
  return new LocalSave('bq.save' + slot, fresh, readProfile, mergeTime)
}
export function load(slot: number) {
  return openPilot(slot).initial
}
export function total(p: Profile) {
  const entries = Object.entries(p.records)
  const done = entries.filter(([k, r]) => isStory(k) && r.stars).length
  return {
    done,
    stars: entries.reduce((a, [, r]) => a + r.stars, 0),
    gems: entries.reduce((a, [, r]) => a + r.gems, 0),
  }
}
export const locale = (): Lang =>
  (get('lang') ?? new URLSearchParams(globalThis.location?.search).get('lang')) === 'ru' ? 'ru' : 'en'
export function file(name: string, content: string) {
  const a = document.createElement('a')
  a.download = name
  a.href = URL.createObjectURL(new Blob([content], { type: 'application/json' }))
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
