import { actionsFor, recipes, smallMaps, type Recipe } from './campaign/recipes'
import { terrain, TerrainConflict } from './campaign/terrain'
import { lesson } from './campaign/lessons'
import { run, size } from './engine'
import { ops, type Block, type Level, type Mode, type Op, type Program } from './types'
export { worlds } from './campaign/recipes'
export { guide } from './campaign/guide'

const clone = (p: Program): Program => JSON.parse(JSON.stringify(p))

function flatten(p: Program): Block[] {
  return p.flatMap((b) => [b, ...flatten(b.body ?? []), ...flatten(b.else ?? [])])
}

// Greedy motif folding gives younger players a short example made of
// concrete actions. No nested groups or advanced concepts are needed.
function simple(route: string, sensors: boolean): Program {
  let remaining = route.replaceAll('#', '')
  const program: Program = []
  while (remaining) {
    let len = 1,
      count = 1,
      saved = 0
    for (let i = 1; i <= remaining.length / 2; i++) {
      const chunk = remaining.slice(0, i)
      let repeats = 1
      while (remaining.startsWith(chunk, repeats * i)) repeats++
      if ((repeats - 1) * i > saved) {
        saved = (repeats - 1) * i
        count = repeats
        len = i
      }
    }
    const fragment = actionsFor(remaining.slice(0, len))
    const group: Program = fragment.map((b) => {
      if (sensors && b.op === 'collect') return { op: 'if', cond: { sensor: 'crystal' }, body: [b] }
      if (sensors && b.op === 'activate') return { op: 'if', cond: { sensor: 'switch' }, body: [b] }
      return b
    })
    if (count > 1) program.push({ op: 'repeat', n: count, body: group })
    else program.push(...group)
    remaining = remaining.slice(count * len)
  }
  return program
}

// A starter must run, teach one diagnosis, and leave something to repair.
// In particular, a different but valid route is never presented as a bug.
function broken(level: Level): Program {
  function demonstratesBug(p: Program) {
    const result = run(level, p)
    return result.frames.length > 0 && !result.win
  }
  const example = clone(level.solution)
  const last = example[example.length - 1]
  switch (level.index) {
    case 1: // One missing step.
      if (last.op === 'repeat' && typeof last.n === 'number' && last.n > 1) last.n--
      else if (last.op === 'move') example.pop()
      break
    case 3: {
      // Turn one tile too late.
      const i = example.findIndex((b) => b.op === 'right' || b.op === 'left')
      if (i >= 0 && i < example.length - 1) [example[i], example[i + 1]] = [example[i + 1], example[i]]
      break
    }
    case 4:
    case 5:
    case 11: {
      // Missing action on an object.
      const action = level.index === 4 ? 'collect' : level.index === 5 ? 'activate' : 'charge'
      const i = example.findIndex((b) => b.op === action || b.body?.some((x) => x.op === action))
      if (i >= 0) example.splice(i, 1)
      break
    }
  }
  if (demonstratesBug(example)) return example

  // Some age tracks fold different subroutines into repeats. Search for a
  // matching operator instead of assuming a hardcoded block position.
  const p = clone(level.solution)
  const blocks = flatten(p)
  const preference: Op[] = [
    'move',
    'left',
    'right',
    'collect',
    'activate',
    'repeat',
    'right',
    'if',
    'if',
    'if',
    'charge',
    'sub',
    'call',
    'left',
    'until',
  ]
  const targets = blocks.filter((b) => b.op === preference[level.index - 1])
  for (const b of [...targets, ...blocks]) {
    const original = { ...b }
    if (b.cond) b.cond = { ...b.cond, not: !b.cond.not }
    else if ((b.op === 'repeat' || b.op === 'call') && typeof b.n === 'number') b.n++
    else if (b.op === 'sub') b.op = 'add'
    else if (b.op === 'left') b.op = 'right'
    else if (['move', 'right', 'collect', 'activate', 'charge', 'open'].includes(b.op)) b.op = 'left'
    else continue
    if (demonstratesBug(p)) return p
    Object.assign(b, original)
  }
  throw Error('No useful debugging example for ' + level.id)
}

function make(
  r: Recipe,
  world: number,
  index: number,
  mode: Mode,
  id = `${world}-${index}`,
  seed = 100 * world + index,
  dir = 1,
): Level {
  const easy = mode === 'explorer' && (world >= 4 || !!smallMaps[id])
  const middle = mode === 'adventurer' && world >= 7
  const availableThrough: Op[] = [
    'move',
    'right',
    'charge',
    'repeat',
    'if',
    'if',
    'until',
    'sub',
    'define',
    'define',
    'define',
  ]
  const allowed = ops.slice(0, ops.indexOf(availableThrough[world]) + 1)
  // Every age track keeps the same palette for a world.
  const route = easy || middle ? (smallMaps[id] ?? r.route) : r.route
  const board = terrain(route, r.energy ?? 20, allowed, seed, dir)
  const solution = easy || middle ? simple(route, middle) : clone(r.code)
  const required: Op[] = []
  const used = flatten(solution).map((b) => b.op)
  if (!easy && !middle) {
    board.counterGoal = r.counterGoal
    if (world === 3) required.push('repeat')
    if (world === 4 || world === 5) required.push('if')
    if (world === 6)
      required.push(used.includes('while') ? 'while' : used.includes('until') ? 'until' : 'repeat')
    if (world === 8) required.push('call')
    if (world === 7 && r.counterGoal === 0) required.push('sub')
  }
  const level: Level = {
    ...board,
    required,
    id,
    world,
    index,
    title: r.title,
    solution,
    target: size(solution),
    ...lesson(world, index, route, mode, solution, id === '10-15'),
  }
  if (world === 9) level.starter = broken(level)
  return level
}

export const campaign: Level[] = recipes.flatMap((group, w) =>
  group.map((r, i) => make(r, w + 1, i + 1, 'engineer')),
)

export function adapt(level: Level, mode: Mode): Level {
  if (level.id.startsWith('practice-')) return generate(level.world, Number(level.id.split('-')[2]), mode)
  const recipe = recipes[level.world - 1]?.[level.index - 1]
  if (!recipe || level.id !== `${level.world}-${level.index}`) return level
  return make(recipe, level.world, level.index, mode)
}

// Synthesize a different approach to a lesson. Mix a variable-length
// entry path, reflection, heading and terrain. This changes turns and
// order as well as item coordinates. Reject invalid combinations by
// executing them (including energy and sensors) before exposing them.
export function generate(world: number, seed: number, mode: Mode): Level {
  let state = seed >>> 0
  const random = (n: number) => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return Math.floor((state / 4294967296) * n)
  }
  const group = recipes[world - 1]
  if (!group) throw RangeError('Unknown world')
  const id = `practice-${world}-${state}`
  // Warm up the sequence so adjacent calendar dates sample different regions.
  for (let i = 0; i < 3; i++) random(1)
  for (let attempt = 0; attempt < 48; attempt++) {
    const index = random(group.length) + 1,
      r = group[index - 1]
    const entrance = ['F', 'FF', 'FFF', 'FFRFL', 'FFLFR']
    if (world >= 2) entrance.push('FCF', 'FFS', 'FSDF')
    const prefix = entrance[random(entrance.length)] + (random(2) ? 'L' : 'R')
    const mirror = random(2) === 0
    const code = clone(r.code)
    if (mirror)
      for (const b of flatten(code)) {
        if (b.op === 'left') b.op = 'right'
        else if (b.op === 'right') b.op = 'left'
      }
    code.splice(code.filter((b) => b.op === 'define').length, 0, ...actionsFor(prefix))
    const path = mirror ? r.route.replace(/[LR]/g, (d) => (d === 'L' ? 'R' : 'L')) : r.route
    const variant = {
      ...r,
      route: prefix + path,
      code,
      energy: r.energy && r.energy + prefix.split('F').length - 1,
    }
    try {
      const level = make(variant, world, index, mode, id, 1000 + random(100000), random(4))
      const { start, goal, grid } = level
      if (grid.length > (mode === 'explorer' ? 5 : 9) || (start.x === goal.x && start.y === goal.y)) continue
      if (grid[start.y][start.x] !== '.' || grid[goal.y][goal.x] !== '.') continue
      if (run(level, level.solution).win) return level
    } catch (error) {
      if (!(error instanceof TerrainConflict)) throw error
    }
  }
  const level = adapt(campaign[(world - 1) * 15 + random(15)], mode)
  if (!run(level, level.solution).win) throw Error('Unsolvable fallback: ' + level.id)
  return { ...level, id }
}
