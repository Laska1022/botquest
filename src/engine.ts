import type { Block, Board, Condition, Frame, Op, Program, Result, State, Test } from './types'
import type { Problem } from './engineMessages'
import { checkProgram, MAX_STEPS } from './validation'

export { parseBoard, parseProgram, validName } from './validation'
export { explain } from './engineMessages'

export function initial(board: Board): State {
  return { ...board.start, grid: board.grid.slice(), energy: board.energy, counter: 0 }
}

export function size(program: Program): number {
  return program.reduce((count, b) => count + 1 + size(b.body ?? []) + size(b.else ?? []), 0)
}

const dx = [0, 1, 0, -1]
const dy = [-1, 0, 1, 0]
const at = (s: State, ahead: boolean) =>
  s.grid[s.y + (ahead ? dy[s.dir] : 0)]?.[s.x + (ahead ? dx[s.dir] : 0)] ?? '#'
const has = (s: State, tile: string) => s.grid.some((row) => row.includes(tile))
const clear = (s: State) => !['#', 'D'].includes(at(s, true))
const atGoal = (s: State, b: Board) => s.x === b.goal.x && s.y === b.goal.y

function test(s: State, b: Board, t: Test): boolean {
  const n = t.n ?? 0
  switch (t.sensor) {
    case 'clear':
      return clear(s)
    case 'blocked':
      return !clear(s)
    case 'crystal':
      return at(s, false) === 'C'
    case 'switch':
      return at(s, false) === 'S'
    case 'low':
      return s.energy <= 2
    case 'goal':
      return atGoal(s, b)
    case 'door':
      return at(s, true) === 'D'
    case 'station':
      return at(s, false) === 'E'
    case 'eq':
      return s.counter === n
    case 'gt':
      return s.counter > n
    case 'lt':
      return s.counter < n
  }
}

function check(s: State, b: Board, c: Condition = { sensor: 'clear' }): boolean {
  const passes = (t: Test) => test(s, b, t) !== !!t.not
  if (!c.other) return passes(c)
  return c.logic === 'and' ? passes(c) && passes(c.other) : passes(c) || passes(c.other)
}

// State snapshots share rows until an interaction replaces a tile.
function replace(s: State, x: number, y: number, tile: string) {
  const row = s.grid[y]
  s.grid = s.grid.slice()
  s.grid[y] = row.slice(0, x) + tile + row.slice(x + 1)
}

function act(s: State, b: Board, op: Op, n: number): Problem | undefined {
  const x = s.x + dx[s.dir],
    y = s.y + dy[s.dir]
  switch (op) {
    case 'move':
      if (!clear(s)) return at(s, true) === 'D' ? 'door' : 'wall'
      if (s.energy <= 0) return 'energy'
      s.energy--
      s.x = x
      s.y = y
      break
    case 'left':
      s.dir = (s.dir + 3) % 4
      break
    case 'right':
      s.dir = (s.dir + 1) % 4
      break
    case 'collect':
      if (at(s, false) !== 'C') return 'noCrystal'
      replace(s, s.x, s.y, '.')
      break
    case 'activate':
      if (at(s, false) !== 'S') return 'noSwitch'
      replace(s, s.x, s.y, 's')
      break
    case 'open':
      if (at(s, true) !== 'D') return 'noDoor'
      if (has(s, 'S')) return 'locked'
      replace(s, x, y, '.')
      break
    case 'charge':
      if (at(s, false) !== 'E') return 'noStation'
      s.energy = b.energy
      break
    case 'set':
    case 'add':
    case 'sub': {
      const next = op === 'set' ? n : op === 'add' ? s.counter + n : s.counter - n
      if (Math.abs(next) > 9999) return 'counter'
      s.counter = next
      break
    }
  }
}

function unmet(s: State, b: Board, used: Set<Op>): Problem | undefined {
  if (!atGoal(s, b)) return 'goal'
  if (b.collectAll && has(s, 'C')) return 'crystals'
  if (b.activateAll && has(s, 'S')) return 'switches'
  if (b.counterGoal !== undefined && b.counterGoal !== s.counter) return 'count'
  if (b.required?.some((op) => !used.has(op))) return 'required'
}

function allowed(program: Program, board: Board): boolean {
  return program.every(
    (block) =>
      board.allowed.includes(block.op) &&
      allowed(block.body ?? [], board) &&
      allowed(block.else ?? [], board),
  )
}

// The interpreter has no clock, random input or callbacks. Playback consumes this
// finite trace at the chosen speed, so pause/replay never changes the outcome.
export function run(board: Board, program: Program): Result {
  const state = initial(board)
  const frames: Frame[] = []
  const used = new Set<Op>()
  const functions = new Map<string, Program>()
  const calls = new Set<string>()
  const issue =
    checkProgram(program) ??
    (!allowed(program, board)
      ? 'allowed'
      : board.maxBlocks && size(program) > board.maxBlocks
        ? 'length'
        : undefined)
  if (issue) return { state, frames, error: issue, win: false }
  for (const b of program) {
    if (b.op === 'define') functions.set(b.name ?? 'go', b.body ?? [])
  }

  function record(block: Block, error?: Problem) {
    used.add(block.op)
    frames.push({ block, state: { ...state }, error })
    return error
  }

  function execute(group: Program, p = 1): Problem | undefined {
    for (const b of group) {
      if (b.op === 'define') continue
      if (frames.length >= MAX_STEPS) return 'limit'
      const n = b.n === 'p' ? p : (b.n ?? (b.op === 'set' ? 0 : b.op === 'repeat' ? 2 : 1))
      const body = b.body ?? []
      switch (b.op) {
        case 'repeat': {
          // Emit a check on every iteration, even for an empty body.
          for (let i = 0; i < n; i++) {
            if (frames.length >= MAX_STEPS) return 'limit'
            record(b)
            const error = execute(body, p)
            if (error) return error
          }
          break
        }
        case 'while':
        case 'until': {
          // With a fixed parameter and no external inputs, revisiting the same
          // state at the same loop header proves the loop cannot terminate.
          const seen = new Set<string>()
          for (;;) {
            if (frames.length >= MAX_STEPS) return 'limit'
            const key = JSON.stringify(state)
            if (seen.has(key)) return record(b, 'stuck')
            seen.add(key)
            record(b)
            if (check(state, board, b.cond) !== (b.op === 'while')) break
            const error = execute(body, p)
            if (error) return error
          }
          break
        }
        case 'if': {
          record(b)
          const error = execute(check(state, board, b.cond) ? body : (b.else ?? []), p)
          if (error) return error
          break
        }
        case 'call': {
          const name = b.name ?? 'go'
          const fn = functions.get(name)
          if (!fn) return record(b, 'missing')
          if (calls.has(name)) return record(b, 'recursion')
          calls.add(name)
          used.add('define')
          record(b)
          const error = execute(fn, n)
          calls.delete(name)
          if (error) return error
          break
        }
        default: {
          const error = record(b, act(state, board, b.op, n))
          if (error) return error
        }
      }
    }
  }
  const error = execute(program) ?? unmet(state, board, used)
  return { state, frames, error, win: !error }
}
