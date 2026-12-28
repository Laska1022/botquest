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
export function coach(lv: Level, code: Program) {
  const a = run(lv, lv.solution).frames,
    b = run(lv, code).frames
  let i = 0
  while (
    i < a.length - 1 &&
    i < b.length &&
    !b[i].error &&
    JSON.stringify(a[i].state) === JSON.stringify(b[i].state) &&
    a[i].block.op === b[i].block.op
  )
    i++
  const remaining = a.slice(i)
  const focus =
    remaining.find((f) => ['collect', 'activate', 'charge'].includes(f.block.op))?.state ||
    remaining.find((f) => ['move', 'collect', 'activate', 'charge'].includes(f.block.op))?.state ||
    lv.goal
  const first = lv.solution[0]
  let partial = lv.solution.slice(0, Math.max(1, Math.floor(lv.solution.length / 2)))
  if (lv.solution.length === 1 && first?.body) {
    partial =
      first.op === 'repeat' && typeof first.n === 'number' && first.n > 1
        ? [{ ...first, n: first.n - 1 }]
        : [{ ...first, body: first.body.slice(0, -1), else: undefined }]
  }
  while (partial.length && run(lv, partial).win) partial = partial.slice(0, -1)
  return { focus, partial, next: a[i]?.block }
}
