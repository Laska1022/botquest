import { parseProgram } from './engine'
import { isStory, newCrew, readCrew, type Crew } from './crew'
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
const int = (x: unknown, max = 1e8) => Number.isInteger(x) && Number(x) >= 0 && Number(x) <= max
export function readProfile(json: string, local = false): Profile {
  if (json.length > 4000000) throw Error()
  const { current, mode, seconds, paint, hat, records, programs, crew, assisted = {} } = JSON.parse(json)
  if (!int(current, 149) || !modes.includes(mode) || !int(seconds) || !int(paint, 4) || !int(hat, 2))
    throw Error()
  const p = { ...fresh(), current, mode, seconds, paint, hat }
  try {
    p.crew = readCrew(crew, local)
  } catch (error) {
    // Recover story records and programs if just the local ship data was damaged.
    if (!local) throw error
  }
  for (const [id, r] of Object.entries(records as Profile['records'])) {
    if (
      !/^(?:(?:daily|practice|debug|optimize)-)?(?:[1-9]|10)-\d{1,10}$/.test(id) ||
      !int(r.attempts) ||
      !int(r.stars, 3) ||
      !int(r.hints) ||
      !int(r.gems, 144) ||
      !int(r.world, 10) ||
      r.world === 0
    )
      throw Error()
    p.records[id] = { attempts: r.attempts, stars: r.stars, hints: r.hints, gems: r.gems, world: r.world }
  }
  for (const [id, code] of Object.entries(programs)) {
    if (!/^(explorer|adventurer|engineer)-(?:\d+-\d+|guardian-(?:[1-9]|10)-1)$/.test(id)) throw Error()
    p.programs[id] = parseProgram(JSON.stringify(code))
  }
  if (assisted && typeof assisted === 'object' && !Array.isArray(assisted)) {
    for (const [id, flag] of Object.entries(assisted)) {
      if (Object.hasOwn(p.programs, id) && flag === true) p.assisted[id] = true
      else if (!local) throw Error()
    }
  } else if (!local) throw Error()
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
export function load(slot: number) {
  try {
    return readProfile(get('save' + slot) || '', true)
  } catch {
    return fresh()
  }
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
export const locale = (): Lang => ((get('lang') ?? new URLSearchParams(globalThis.location?.search).get('lang')) === 'ru' ? 'ru' : 'en')
export function file(name: string, content: string) {
  const a = document.createElement('a')
  a.download = name
  a.href = URL.createObjectURL(new Blob([content], { type: 'application/json' }))
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
