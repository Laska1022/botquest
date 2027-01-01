import type { Board, Program } from './types'
import { newFriend, readFriend, type Friendship } from './pip/friend'
import { newIsland, readIsland, type Island } from './island/save'

export type Crew = {
  island: Island
  friend: Friendship
  color: number
  crest: number
  hull: number
  plant: number
  pet: number
  secrets: number
  taught: number
  trials: number
  lab: number
  guardians: number
  buddy: number
  team: number
  practice: number[]
}

export function newCrew(): Crew {
  return {
    island: newIsland(),
    friend: newFriend(),
    color: 0,
    crest: 0,
    hull: 0,
    plant: 0,
    pet: 0,
    secrets: 0,
    taught: 0,
    trials: 0,
    lab: 0,
    guardians: 0,
    buddy: 0,
    team: 0,
    practice: [0, 0, 0],
  }
}

export function readCrew(data: unknown, local = false): Crew {
  const crew = newCrew()
  if (data === undefined) return crew
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error()
  const source = data as Record<string, unknown>
  crew.friend = readFriend(source.friend, local)
  crew.island = readIsland(source.island, crew.friend, local)
  const checked = (n: unknown, max: number) => {
    if (typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= max) return n
    if (!local) throw Error()
    return 0
  }
  const limits = {
    color: 4,
    crest: 2,
    hull: 3,
    plant: 3,
    pet: 3,
    secrets: 7,
    taught: 63,
    trials: 2047,
    lab: 4095,
    guardians: 1023,
    buddy: 10,
    team: 31,
  }
  for (const key of Object.keys(limits) as (keyof typeof limits)[]) {
    if (key in source) crew[key] = checked(source[key], limits[key])
  }
  if (crew.secrets !== 7) crew.trials &= 1023
  if (crew.buddy && !(crew.guardians & (1 << (crew.buddy - 1)))) crew.buddy = 0
  if ('practice' in source) {
    if (Array.isArray(source.practice) && source.practice.length === 3) {
      crew.practice = source.practice.map((n) => checked(n, 6))
    } else if (!local) throw Error()
  }
  return crew
}

export const isStory = (id: string) => /^(?:[1-9]|10)-(?:[1-9]|1[0-5])$/.test(id)
export const countBits = (flags: number) => flags.toString(2).replaceAll('0', '').length

// Every world contributes five parts to each room. Progress comes solely from story records.
export function repairs(records: Record<string, { stars: number }>) {
  const installed = [0, 0, 0]
  for (const [id, r] of Object.entries(records)) {
    if (isStory(id) && r.stars > 0) installed[(Number(id.split('-')[1]) - 1) % 3]++
  }
  return installed
}

export function topic(code: Program) {
  if (code.some((b) => ['repeat', 'while', 'until'].includes(b.op))) return 2
  return code.some((b) => b.op === 'right' || b.op === 'left') ? 1 : 0
}
export function remember(crew: Crew, skill: number, solved: boolean) {
  return {
    ...crew,
    practice: crew.practice.map((n, i) =>
      i !== skill ? n : solved ? Math.max(0, n - 2) : Math.min(6, n + 1),
    ),
  }
}
export function suggested(crew: Crew) {
  const peak = Math.max(...crew.practice)
  const pending = [0, 1, 2, 3, 4, 5].find((i) => !(crew.taught & (1 << i)))
  if (peak < 2) return pending ?? 0
  const skill = crew.practice.indexOf(peak)
  return crew.taught & (1 << skill) && !(crew.taught & (1 << (skill + 3))) ? skill + 3 : skill
}

// Six small repairs using the exact same interpreter as the mission editor.
const step = { op: 'move' } as const
const repeat = (n: number) => ({ op: 'repeat' as const, n, body: [step] })
const path = (x: number, y: number, dir: number, gx: number, gy: number): Board => ({
  grid: ['.....', '.....', '.....'],
  start: { x, y, dir },
  goal: { x: gx, y: gy },
  energy: 12,
  collectAll: false,
  activateAll: false,
  allowed: ['move', 'left', 'right', 'repeat'],
})
export type Drill = { board: Board; before: Program; after: Program; options: Program; wrong: number }
export const drills: Drill[] = [
  {
    board: path(0, 1, 1, 2, 1),
    before: [step],
    after: [],
    options: [{ op: 'left' }, step, { op: 'right' }],
    wrong: 0,
  },
  {
    board: path(2, 2, 0, 3, 1),
    before: [step],
    after: [step],
    options: [{ op: 'right' }, { op: 'left' }, step],
    wrong: 1,
  },
  { board: path(0, 1, 1, 3, 1), before: [], after: [], options: [repeat(2), repeat(4), repeat(3)], wrong: 0 },
  {
    board: path(1, 2, 1, 2, 0),
    before: [step, { op: 'left' }, step],
    after: [],
    options: [{ op: 'left' }, { op: 'right' }, step],
    wrong: 1,
  },
  {
    board: path(0, 0, 2, 3, 1),
    before: [step],
    after: [repeat(3)],
    options: [{ op: 'right' }, { op: 'left' }, step],
    wrong: 0,
  },
  {
    board: path(0, 2, 1, 4, 1),
    before: [],
    after: [{ op: 'left' }, step],
    options: [repeat(4), repeat(2), repeat(3)],
    wrong: 2,
  },
]
export function trialCode(d: Drill, choice: number): Program {
  return [...d.before, d.options[choice], ...d.after]
}
