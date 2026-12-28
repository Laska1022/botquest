import { test, expect } from 'vitest'
import { fresh, total, readProfile } from './progress'
import { calendar, puzzle, coach } from './play'
import { campaign } from './levels'
import { run } from './engine'

test('progress and programs round-trip independently for each learning mode', () => {
  const p = fresh()
  p.current = 149
  p.programs['adventurer-10-15'] = campaign[149].solution
  p.programs['explorer-10-15'] = [{ op: 'left' }]
  p.records['10-15'] = { world: 10, stars: 2, gems: 3, attempts: 4, hints: 1 }
  p.records['daily-2-20261201'] = { world: 2, stars: 1, gems: 1, attempts: 1, hints: 0 }
  const restored = readProfile(JSON.stringify(p))
  expect(restored).toEqual(p)
  expect(total(restored)).toEqual({ done: 1, stars: 3, gems: 4 })
})
test('progress import rejects corrupted fields, out-of-range IDs and executable text', () => {
  for (const change of [
    { current: 150 },
    { mode: 'unknown' },
    { paint: -1 },
    { records: { '1-1': { stars: 5 } } },
    { programs: { 'adventurer-1-1': [{ op: 'script' }] } },
    { programs: { constructor: [] } },
  ])
    expect(() => readProfile(JSON.stringify({ ...fresh(), ...change }))).toThrow()
})
test('daily seed uses local date, stable throughout the day', () => {
  expect(calendar(new Date(2024, 1, 29, 23, 59))).toBe(20240229)
  expect(puzzle('daily', 'adventurer', 2)).toEqual(puzzle('daily', 'adventurer', 12))
})
test('a hint moves along the trace and stops short of solving the mission', () => {
  const level = campaign[0]
  expect(coach(level, []).focus.x).toBe(1)
  expect(coach(level, [{ op: 'move' }]).focus.x).toBe(2)
  expect(coach(level, [{ op: 'left' }]).next?.op).toBe('move')
  for (const l of campaign) expect(run(l, coach(l, []).partial).win).toBe(false)
})
