import { ops, type Board, type Level, type Mode, type Program } from './types'
import { adapt, campaign, generate } from './levels'
import { translate } from './strings'
import { run } from './engine'
import { guardianLevel } from './guardians'
import { warmupLevel } from './warmup'

export type Game =
  'story' | 'daily' | 'practice' | 'optimize' | 'debug' | 'free' | 'custom' | 'guardian' | 'warmup'
const free: Board = {
  start: { x: 0, y: 2, dir: 1 },
  goal: { x: 4, y: 2 },
  grid: ['..C..', '....E', '..S.D', '.....', '.C...'],
  energy: 25,
  activateAll: false,
  collectAll: false,
  allowed: ops,
}
export function calendar(date = new Date()) {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate()
}
export function puzzle(
  game: Game,
  mode: Mode,
  index: number,
  board?: Board,
  seed = Math.floor(Math.random() * 1e8),
): Level {
  if (game === 'story') return adapt(campaign[index], mode)
  if (game === 'guardian') return guardianLevel(index)
  if (game === 'warmup') return warmupLevel(index)
  if (game === 'free' || game === 'custom') {
    const b = board || free
    function objective(t: ReturnType<typeof translate>) {
      return game === 'free'
        ? t('freeGoal')
        : [t('customGoal'), b.collectAll ? t('collect') : '', b.activateAll ? t('activate') : '']
            .join(' ')
            .trim()
    }
    return {
      ...b,
      world: 1,
      index: 0,
      id: game,
      solution: [],
      target: 0,
      title: { en: translate('en')(game), ru: translate('ru')(game) },
      objective: { en: objective(translate('en')), ru: objective(translate('ru')) },
      hints: [],
      concept: campaign[0].concept,
    }
  }
  if (game === 'daily') seed = calendar()
  const w = game === 'daily' ? (seed % 10) + 1 : game === 'debug' ? 9 : game === 'optimize' ? 10 : index
  const lv = generate(w, seed, mode)
  return { ...lv, id: game + '-' + w + '-' + seed, maxBlocks: game === 'optimize' ? lv.target : lv.maxBlocks }
}
function partialSolution(lv: Level): Program {
  const { solution } = lv
  const usable = (part: Program) => {
    if (!part.length) return false
    const { error } = run(lv, part)
    return error && ['goal', 'crystals', 'switches', 'count', 'required'].includes(error)
  }
  const first = solution[0]
  if (solution.length === 1 && first.body) {
    if (first.op === 'repeat' && typeof first.n === 'number') {
      // Guarded iterations can be no-ops after reaching the goal (4-1, 5-10).
      for (let n = first.n - 1; n >= 1; n--) {
        const part = [{ ...first, n }]
        if (usable(part)) return part
      }
    }
    // A truncated while/until body may never advance. Offer a single lap instead.
    if (usable(first.body)) return first.body
  }
  for (let end = Math.floor(solution.length / 2); end > 0; end--) {
    const part = solution.slice(0, end)
    if (usable(part)) return part
  }
  return []
}

export function coach(lv: Level, code: Program) {
  const learner = run(lv, code)
  if (learner.win) return { focus: lv.goal, partial: [], solved: true, next: undefined }
  const partial = partialSolution(lv)
  const a = run(lv, lv.solution).frames,
    b = learner.frames
  let i = 0
  while (
    i < a.length &&
    i < b.length &&
    !b[i].error &&
    JSON.stringify(a[i].state) === JSON.stringify(b[i].state) &&
    a[i].block.op === b[i].block.op &&
    (a[i].block.op !== 'repeat' || (a[i].block.n ?? 2) === (b[i].block.n ?? 2))
  )
    i++
  const remaining = a.slice(i)
  const focus =
    remaining.find((f) => ['collect', 'activate', 'charge'].includes(f.block.op))?.state ||
    remaining.find((f) => ['move', 'collect', 'activate', 'charge'].includes(f.block.op))?.state ||
    lv.goal
  return { focus, partial, solved: false, next: a[i]?.block }
}
