import { describe, expect, it } from 'vitest'
import { advise } from './companionAdvice'
import { companionMessages as messages } from './companionMessages'
import { adapt, campaign } from './levels'
import { puzzle } from './play'
import { ops, type Board, type Program } from './types'

function board(row: string, options: Partial<Board> = {}) {
  return puzzle('custom', 'engineer', 0, {
    start: { x: 0, y: 0, dir: 1 },
    grid: [row],
    goal: { x: row.length - 1, y: 0 },
    collectAll: row.includes('C'),
    activateAll: row.includes('S'),
    energy: 20,
    allowed: ops,
    ...options,
  })
}
const forward: Program = [{ op: 'move' }]
const twice: Program = [{ op: 'repeat', n: 2, body: forward }]

describe('plan companion', () => {
  it('observes an empty plan and an alternative route without reading example code or hints', () => {
    const first = {
      ...campaign[0],
      get solution(): Program {
        throw Error('reference accessed')
      },
      hints: [],
    }
    const route: Program = [{ op: 'left' }, { op: 'right' }, ...forward, ...forward, ...forward]
    expect(advise(first, [], 'en')).toEqual({ text: messages.first.en, focus: first.goal, op: 'move' })
    expect(advise(first, route, 'ru').text).toBe(messages.ready.ru)
    expect(advise(first, [...route, ...forward], 'en').text).toBe(messages.overshoot.en)
    expect(advise(first, [{ op: 'right' }], 'ru').text).toBe(messages.side.ru)
    expect(advise(first, [{ op: 'right' }, { op: 'right' }], 'en').text).toBe(messages.behind.en)
  })
  it('distinguishes the edge, a rock and a repeated block hitting a rock', () => {
    expect(advise(board('..'), [{ op: 'left' }, ...forward], 'en')).toEqual({
      text: messages.edge.en,
      focus: { x: 0, y: 0 },
    })
    expect(advise(board('.#.'), [], 'en').text).toBe(messages.detour.en)
    expect(advise(board('.#.'), forward, 'ru')).toEqual({ text: messages.rock.ru, focus: { x: 1, y: 0 } })
    expect(advise(board('..#.'), twice, 'en')).toEqual({ text: messages.loopWall.en, focus: { x: 2, y: 0 } })
  })
  it('highlights a missed interaction and preserves the level and program', () => {
    const level = board('.C.')
    const plan: Program = [{ op: 'repeat', n: 2, body: [...forward] }]
    const before = JSON.stringify({ level, plan })
    expect(advise(level, plan, 'ru')).toEqual({
      text: messages.missedCrystal.ru,
      focus: { x: 1, y: 0 },
      op: 'collect',
    })
    expect(advise(level, forward, 'en').text).toBe(messages.crystalHere.en)
    expect(advise(level, [{ op: 'collect' }], 'ru').text).toBe(messages.noCrystal.ru)
    expect(JSON.stringify({ level, plan })).toBe(before)
  })
  it('checks switch power, door direction, and the battery on the predicted board', () => {
    const level = board('.SD.')
    expect(advise(level, twice, 'en')).toEqual({
      text: messages.lock.en,
      focus: { x: 1, y: 0 },
      op: 'activate',
    })
    expect(advise(level, [...forward, { op: 'activate' }], 'ru')).toEqual({
      text: messages.door.ru,
      focus: { x: 2, y: 0 },
      op: 'open',
    })
    expect(advise(board('.E.', { energy: 1 }), twice, 'en').text).toBe(messages.batteryHere.en)
    expect(advise(board('...', { energy: 1 }), twice, 'en').text).toBe(messages.batteryDry.en)
  })
  it('asks about skipped branches, empty loops and unused function definitions', () => {
    const l = board('...')
    expect(advise(l, [{ op: 'if', cond: { sensor: 'blocked' }, body: forward }], 'ru').text).toBe(
      messages.skip.ru,
    )
    expect(advise(l, [{ op: 'repeat', n: 3, body: [] }], 'en').text).toBe(messages.emptyLoop.en)
    expect(advise(l, [{ op: 'define', name: 'go', body: forward }], 'en').op).toBe('call')
    expect(advise(l, [{ op: 'while', cond: { sensor: 'clear' }, body: [] }], 'en').text).toMatch(/loop/)
  })
  it('uses the live counter value, goals and custom command constraints', () => {
    const l = board('..', { counterGoal: 7 })
    const plan: Program = [{ op: 'set', n: 3 }, ...forward]
    expect(advise(l, plan, 'ru').text).toMatch(/3.+7/)
    expect(advise(board('..', { required: ['repeat'] }), forward, 'en').op).toBe('repeat')
    expect(advise(board('.C.', { allowed: ['move'] }), forward, 'en')).toEqual({
      text: messages.tools.en,
      focus: { x: 1, y: 0 },
    })
    expect(advise(board('...', { maxBlocks: 1 }), twice, 'en').text).toContain('1')
  })
  it('makes no demand to reach the star in free play', () => {
    const free = puzzle('free', 'explorer', 0)
    expect(advise(free, [], 'ru').text).toBe(messages.free.ru)
    expect(advise(free, forward, 'en').text).toBe(messages.freeRun.en)
    expect(advise(free, twice, 'ru').text).toBe(messages.switchHere.ru)
  })
  it('handles every teaching track, including broken starters and approved solutions', () => {
    for (const mode of ['explorer', 'adventurer', 'engineer'] as const) {
      for (const base of campaign) {
        const level = adapt(base, mode)
        const program = level.starter ?? []
        const advice = advise(level, program, 'en')
        expect(advice.text).not.toBe(messages.ready.en)
        if (advice.op) expect(level.allowed).toContain(advice.op)
        if (advice.focus) expect(level.grid[advice.focus.y]?.[advice.focus.x]).toBeDefined()
        expect(advise(level, program, 'ru').text).toMatch(/[а-яё]/i)
        expect(advise(level, level.solution, 'ru').text).toBe(messages.ready.ru)
      }
    }
  })
})
