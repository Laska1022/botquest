import { run, explain, size } from './engine'
import { companionMessages as messages, numberClue, requiredClue, lengthClue } from './companionMessages'
import { commandLabels } from './editorStrings'
import type { Lang, Level, Op, Pos, Program } from './types'

type Advice = { text: string; focus?: Pos; op?: Op }
const same = (a: Pos, b: Pos) => a.x === b.x && a.y === b.y
const steps = [
  { x: 0, y: -1 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
]

// Predict one useful observation from the learner's trace. This also works
// on player-built boards with no reference solution or authored hints.
export function advise(level: Level, program: Program, lang: Lang): Advice {
  const { frames, state: s, error, win } = run(level, program)
  const free = level.id === 'free'
  const here = { x: s.x, y: s.y }
  const { x: dx, y: dy } = steps[s.dir]
  const ahead = { x: s.x + dx, y: s.y + dy }
  const at = ({ x, y }: Pos) => s.grid[y]?.[x]
  const last = frames.at(-1)?.block
  const allowed = (op: Op) => level.allowed.includes(op)

  function cue(key: keyof typeof messages, focus: Pos = here, op?: Op): Advice {
    if (level.id === 'custom' && op && !allowed(op)) key = 'tools'
    const hint: Advice = { text: messages[key][lang], focus: { x: focus.x, y: focus.y } }
    if (op && allowed(op)) hint.op = op
    return hint
  }
  function nearest(tile: string) {
    let match: Pos | undefined,
      best = Infinity
    for (let y = 0; y < s.grid.length; y++) {
      const row = s.grid[y]
      for (let x = 0; x < row.length; x++) {
        const distance = Math.abs(s.x - x) + Math.abs(s.y - y)
        if (row[x] === tile && distance < best) {
          best = distance
          match = { x, y }
        }
      }
    }
    return match
  }

  if (win && !free) {
    if (level.target > 0 && size(program) > level.target && allowed('repeat'))
      return cue('shorter', here, 'repeat')
    return cue('ready')
  }
  const button = nearest('S')
  const station = nearest('E')
  const gem = nearest('C')
  const door = nearest('D')
  const crossed =
    !free &&
    !level.collectAll &&
    !level.activateAll &&
    level.counterGoal === undefined &&
    !level.required?.length &&
    frames.some((f) => same(f.state, level.goal))
  if (crossed && !same(here, level.goal) && (error === 'goal' || error === 'wall'))
    return cue('overshoot', level.goal)

  // Resolve an actual runtime stop before talking about end-of-trip goals.
  switch (error) {
    case 'wall':
      if (!at(ahead)) return cue('edge')
      if (last && frames.slice(0, -1).some((f) => f.block === last)) return cue('loopWall', ahead)
      return cue('rock', ahead)
    case 'door':
    case 'locked':
      return button ? cue('lock', button, 'activate') : cue('door', ahead, 'open')
    case 'energy':
      if (!station) return cue('batteryDry')
      return cue(same(station, here) ? 'batteryHere' : 'battery', station, 'charge')
    case 'noCrystal':
      return gem ? cue('noCrystal', gem, 'collect') : cue('noObject')
    case 'noSwitch':
      return button ? cue('noSwitch', button, 'activate') : cue('noObject')
    case 'noStation':
      return station ? cue('noStation', station, 'charge') : cue('noObject')
    case 'noDoor':
      return door ? cue('noDoor', door, 'open') : cue('noObject')
    case 'count':
      return { text: numberClue(s.counter, level.counterGoal!)[lang], focus: here }
    case 'required': {
      const used = new Set(frames.map((f) => f.block.op))
      if (used.has('call')) used.add('define')
      const op = level.required?.find((o) => !used.has(o))
      if (op) return { text: requiredClue(commandLabels[op])[lang], focus: here, op }
      return { text: explain(error, lang), focus: here }
    }
    case 'length':
      if (level.maxBlocks) return { text: lengthClue(level.maxBlocks)[lang], focus: here }
      return { text: explain(error, lang), focus: here }
    case 'goal':
    case 'switches':
    case 'crystals':
    case undefined:
      break
    default:
      return { text: explain(error, lang), focus: here }
  }

  if (!last && program.length) return cue('function', here, 'call')
  if (last?.op === 'repeat' && !last.body?.length) return cue('emptyLoop', here, 'repeat')
  if (last?.op === 'if') return cue(last.body?.length || last.else?.length ? 'skip' : 'emptyIf', here, 'if')
  if (free) {
    if (!program.length) return cue('free')
    if (at(here) === 'C') return cue('crystalHere', here, 'collect')
    if (at(here) === 'S') return cue('switchHere', here, 'activate')
    if (at(ahead) === 'D') return button ? cue('lock', button, 'activate') : cue('door', ahead, 'open')
    return cue('freeRun')
  }
  const needed = (tile: string) => (tile === 'C' && level.collectAll) || (tile === 'S' && level.activateAll)
  if (needed(at(here)))
    return at(here) === 'C' ? cue('crystalHere', here, 'collect') : cue('switchHere', here, 'activate')
  const missed = frames.find((f) => needed(at(f.state)))?.state
  if (missed)
    return at(missed) === 'C'
      ? cue('missedCrystal', missed, 'collect')
      : cue('missedSwitch', missed, 'activate')
  if (!s.energy && !station) return cue('batteryDry')
  if (!s.energy && station) return cue(same(here, station) ? 'batteryHere' : 'battery', station, 'charge')
  if (at(ahead) === 'D') return button ? cue('lock', button, 'activate') : cue('door', ahead, 'open')
  if (level.collectAll && gem) return allowed('collect') ? cue('crystal', gem, 'collect') : cue('tools', gem)
  if (level.activateAll && button)
    return allowed('activate') ? cue('switch', button, 'activate') : cue('tools', button)

  const { goal } = level
  if (level.id === '10-15') return cue('ship', goal)
  const x = goal.x - here.x,
    y = goal.y - here.y
  if (Math.abs(x) + Math.abs(y) > s.energy) return station ? cue('low', station, 'charge') : cue('batteryDry')
  if (x && y) return cue('corner', goal)
  const forward = x * dx + y * dy
  if (forward < 0) return cue('behind', goal)
  if (forward === 0) return cue('side', goal)
  for (let i = 1; i <= forward; i++) {
    const cell = { x: here.x + i * dx, y: here.y + i * dy }
    if (at(cell) === '#') return cue('detour', cell)
    if (at(cell) === 'D') return button ? cue('lock', button, 'activate') : cue('door', cell, 'open')
  }
  return cue(program.length ? 'facing' : 'first', goal, 'move')
}
