import { ops } from './types'
import type { Board, Lang, Op, Pos, Program } from './types'
import { explain, type Problem } from './engineMessages'

export const MAX_DEPTH = 8
export const MAX_BLOCKS = 128
export const MAX_STEPS = 512

const reserved = new Set(
  (
    'False None True and as assert async await break class continue def del ' +
    'elif else except finally for from global if import in is lambda nonlocal not or pass raise return ' +
    'try while with yield robot counter p i range'
  ).split(' '),
)

export function validName(name: string): boolean {
  return /^[a-zA-Z][a-zA-Z0-9_]{0,15}$/.test(name) && !reserved.has(name)
}

const int = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max

function object(value: unknown, keys: string): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    !!value &&
    !Array.isArray(value) &&
    Object.keys(value).every((key) => keys.split(' ').includes(key))
  )
}

function operations(value: unknown): value is Op[] {
  return (
    Array.isArray(value) &&
    value.length <= ops.length &&
    new Set(value).size === value.length &&
    value.every((op) => ops.includes(op))
  )
}

function position(v: unknown, grid: string[], isStart = false): v is Pos {
  return (
    object(v, isStart ? 'x y dir' : 'x y') &&
    int(v.x, 0, grid[0].length - 1) &&
    int(v.y, 0, grid.length - 1) &&
    grid[v.y][v.x] !== '#' &&
    (!isStart || (int(v.dir, 0, 3) && grid[v.y][v.x] !== 'D'))
  )
}

function isBoard(v: unknown): v is Board {
  return (
    object(v, 'grid start goal energy collectAll activateAll allowed counterGoal required maxBlocks') &&
    Array.isArray(v.grid) &&
    int(v.grid.length, 1, 12) &&
    v.grid.every(
      (row, i, grid) =>
        typeof row === 'string' && /^[.#CSDE]{1,12}$/.test(row) && (i === 0 || row.length === grid[0].length),
    ) &&
    position(v.start, v.grid, true) &&
    position(v.goal, v.grid) &&
    int(v.energy, 1, 999) &&
    typeof v.collectAll === 'boolean' &&
    typeof v.activateAll === 'boolean' &&
    operations(v.allowed) &&
    v.allowed.length > 0 &&
    (v.counterGoal === undefined || int(v.counterGoal, -9999, 9999)) &&
    (v.maxBlocks === undefined || int(v.maxBlocks, 1, MAX_BLOCKS)) &&
    (v.required === undefined ||
      (operations(v.required) && v.required.every((op) => (v.allowed as Op[]).includes(op))))
  )
}

function validTest(t: unknown, simple = false): boolean {
  if (!object(t, simple ? 'sensor n not' : 'sensor n not logic other')) return false
  if (
    typeof t.sensor !== 'string' ||
    !['clear', 'blocked', 'crystal', 'switch', 'low', 'goal', 'door', 'station', 'eq', 'gt', 'lt'].includes(
      t.sensor,
    ) ||
    (t.n !== undefined && !int(t.n, -99, 99)) ||
    (t.not !== undefined && typeof t.not !== 'boolean')
  )
    return false
  if (t.logic === undefined) return t.other === undefined
  return !simple && (t.logic === 'and' || t.logic === 'or') && validTest(t.other, true)
}

export function checkProgram(input: unknown): Problem | undefined {
  let count = 0
  const names = new Set<string>()
  function check(blocks: unknown, depth: number, inFunction: boolean): Problem | undefined {
    if (!Array.isArray(blocks)) return 'program'
    for (const b of blocks) {
      if (++count > MAX_BLOCKS) return 'length'
      if (!object(b, 'op name n body else cond') || !ops.includes(b.op as Op)) return 'program'
      const op = b.op as string
      const conditional = ['if', 'while', 'until'].includes(op)
      const container = conditional || op === 'define' || op === 'repeat'
      if (b.n !== undefined) {
        if (!['repeat', 'call', 'set', 'add', 'sub'].includes(op)) return 'program'
        if (b.n === 'p') {
          if (!inFunction) return 'parameter'
        } else if (!int(b.n, op === 'repeat' ? 1 : 0, 99)) return 'program'
      }
      if (
        b.name !== undefined &&
        ((op !== 'call' && op !== 'define') || typeof b.name !== 'string' || !validName(b.name))
      )
        return 'name'
      if (op === 'define') {
        const name = (b.name ?? 'go') as string
        if (depth > 0 || names.has(name)) return 'name'
        names.add(name)
      }
      if (b.cond !== undefined && (!conditional || !validTest(b.cond))) return 'program'
      if (container && depth >= MAX_DEPTH) return 'depth'
      if (b.body !== undefined) {
        if (!container) return 'program'
        const issue = check(b.body, depth + 1, inFunction || op === 'define')
        if (issue) return issue
      }
      if (b.else !== undefined) {
        if (op !== 'if') return 'program'
        const issue = check(b.else, depth + 1, inFunction)
        if (issue) return issue
      }
    }
  }
  return check(input, 0, false)
}

function read(json: string, lang: Lang, issue: Problem): unknown {
  if (typeof json === 'string' && json.length <= 65536) {
    try {
      return JSON.parse(json)
    } catch {
      /* use a localized error below */
    }
  }
  throw new Error(explain(issue, lang))
}

export function parseBoard(json: string, lang: Lang = 'en'): Board {
  const v = read(json, lang, 'board')
  if (!isBoard(v)) throw new Error(explain('board', lang))
  return v
}
export function parseProgram(json: string, lang: Lang = 'en'): Program {
  const v = read(json, lang, 'program')
  const issue = checkProgram(v)
  if (issue) throw new Error(explain(issue, lang))
  return v as Program
}
