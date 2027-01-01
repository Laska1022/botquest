import { describe, expect, it } from 'vitest'
import { adapt, campaign, generate, guide, worlds } from './levels'
import { learningModes, verify } from './campaign/check'
import { run } from './engine'
import { coach } from './play'
import { actionsFor } from './campaign/recipes'
import type { Block, Program } from './types'

const nodes = (program: Program): Block[] =>
  program.flatMap((b) => [b, ...nodes(b.body ?? []), ...nodes(b.else ?? [])])

it('has ten complete worlds and globally unique campaign IDs and titles', () => {
  expect(worlds).toHaveLength(10)
  expect(campaign).toHaveLength(150)
  expect(new Set(campaign.map((l) => l.id)).size).toBe(150)
  expect(new Set(campaign.map((l) => l.title.en)).size).toBe(150)
  expect(new Set(campaign.map((l) => l.title.ru)).size).toBe(150)
})

it('introduces coordinates with three straight steps and accepts other valid routes', () => {
  const first = campaign[0]
  expect(first.start).toEqual({ x: 0, y: 2, dir: 1 })
  expect(first.goal).toEqual({ x: 3, y: 2 })
  expect(first.grid).toHaveLength(5)
  expect(run(first, actionsFor('FF')).win).toBe(false)
  expect(run(first, actionsFor('FFF')).win).toBe(true)
  expect(run(first, actionsFor('LFRFFFRF')).win).toBe(true)
  expect(coach(first, actionsFor('FF')).next?.op).toBe('move')
  for (const route of ['FFF', 'LFRFFFRF']) {
    expect(coach(first, actionsFor(route)).next).toBeUndefined()
  }
  expect(run(first, actionsFor('FFFF')).win).toBe(false)
  expect(coach(first, actionsFor('FFFF')).next).toBeUndefined()
})

describe.each(learningModes)('%s', (mode) => {
  const levels = campaign.map((l) => adapt(l, mode))
  it.each(levels)('solves $id with blocks and generated Python', (level) => {
    verify(level)
    const hint = coach(level, level.starter ?? [])
    expect(hint.next).toBeTruthy()
    expect(hint.partial.length).toBeGreaterThan(0)
    const partial = run(level, hint.partial)
    expect(partial.win).toBe(false)
    expect(partial.frames.some((frame) => frame.error)).toBe(false)
    expect(coach(level, level.solution).next).toBeUndefined()
    const { grid, start, goal, solution } = level
    expect(grid[start.y][start.x]).toBe('.')
    expect(grid[goal.y][goal.x]).toBe('.')
    expect(start.x !== goal.x || start.y !== goal.y).toBe(true)
    const all = nodes(solution)
    expect(new Set(all).size).toBe(all.length)
    const lesson = guide(level, mode)
    expect(lesson.prompt.ru).toMatch(/[а-яё]/i)
    expect(lesson.prompt.en).toMatch(/[a-z]/i)
    if (mode === 'explorer') {
      expect(grid.length).toBeLessThanOrEqual(5)
      expect(
        all.every((b) =>
          ['move', 'left', 'right', 'collect', 'activate', 'open', 'charge', 'repeat'].includes(b.op),
        ),
      ).toBe(true)
      expect(level.counterGoal).toBeUndefined()
    }
    if (mode === 'adventurer')
      expect(all.every((b) => !['define', 'call', 'set', 'add', 'sub'].includes(b.op))).toBe(true)
    if (level.world === 9) expect(run(level, level.starter!).win).toBe(false)
    if (level.index === 14) expect(lesson.kind).toBe('challenge')
    if (level.index === 15) expect(lesson.kind).toBe('review')
  })

  it('uses distinct reference programs in all 150 missions', () => {
    expect(new Set(levels.map((l) => JSON.stringify(l.solution))).size).toBe(150)
  })

  it('asks about charging only on boards with a station in English and Russian', () => {
    for (const level of [...levels.filter((l) => l.world === 2), generate(2, 20270201, mode)]) {
      const prompt = guide(level, mode).prompt
      if (!level.grid.some((row) => row.includes('E'))) {
        expect(prompt.en).not.toContain('fill up')
        expect(prompt.ru).not.toContain('наполняется')
      }
      if (level.id === '2-12' || level.id === '2-13') {
        expect(prompt.en).toContain('door')
        expect(prompt.ru).toContain('двер')
      }
      if (level.id === '2-9') expect(prompt.en).toContain('battery')
    }
  })

  it.each(worlds.map((_, w) => w + 1))(
    'generates varied, repeatable, verified puzzles for topic %i',
    (world) => {
      const signatures = new Set<string>()
      for (let seed = 20260901; seed < 20260913; seed++) {
        const level = generate(world, seed, mode)
        expect(level).toEqual(generate(world, seed, mode))
        expect(level.world).toBe(world)
        expect(guide(level, mode).kind).toBe('practice')
        expect(level.grid.length).toBeLessThanOrEqual(mode === 'explorer' ? 5 : 9)
        verify(level)
        signatures.add(JSON.stringify(level.solution))
      }
      expect(signatures.size).toBeGreaterThan(5)
    },
  )
})
