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
  const row = { world: 1, attempts: 1, hints: 0, stars: 3, gems: 1 }
  for (const change of [
    { current: 150 },
    { mode: 'unknown' },
    { paint: -1 },
    { records: { '1-1': { stars: 5 } } },
    { programs: { 'adventurer-1-1': [{ op: 'script' }] } },
    { programs: { constructor: [] } },
    { records: false },
    { records: [] },
    { programs: 42 },
    { programs: [] },
    { programs: { 'adventurer-1-0': [], 'engineer-2-16': [] } },
    { programs: { 'explorer-11-1': [] } },
    { records: { '1-999': { ...row, gems: 144 } } },
    { records: { '10-15': row } },
    { records: { 'practice-2-15': row } },
    { records: { 'practice-1-4294967296': row } },
    { records: { 'debug-1-10': row } },
    { records: { 'optimize-1-10': row } },
    { records: { 'daily-1-20270230': row } },
    { records: { 'daily-1-20270201': row } },
    { records: { '1-1': null } },
  ])
    expect(() => readProfile(JSON.stringify({ ...fresh(), ...change }))).toThrow()
})
test('a bad ship field does not discard other local activities or earned rewards', () => {
  const p = fresh()
  p.crew.guardians = 15
  p.crew.friend.mood = 2
  p.crew.plant = 3
  const damaged = JSON.stringify({ ...p, crew: { ...p.crew, color: -1, practice: null } })
  expect(() => readProfile(damaged)).toThrow()
  expect(readProfile(damaged, true)).toEqual(p)
})
test('local recovery preserves valid records, independent drafts and their assistance flags', () => {
  const p = fresh()
  p.records['1-1'] = { world: 1, attempts: 1, hints: 0, stars: 3, gems: 1 }
  p.programs['adventurer-1-1'] = [{ op: 'move' }]
  p.programs['engineer-1-2'] = [{ op: 'right' }]
  p.assisted['engineer-1-2'] = true
  const json = JSON.stringify({
    ...p,
    records: { ...p.records, '1-2': null, '1-999': p.records['1-1'] },
    programs: { ...p.programs, 'adventurer-1-2': [{ op: 'typo' }] },
    assisted: { ...p.assisted, 'adventurer-1-2': true },
  })
  expect(() => readProfile(json)).toThrow()
  expect(readProfile(json, true)).toEqual(p)
  expect(readProfile(JSON.stringify({ ...p, programs: 42 }), true).records).toEqual(p.records)
  expect(readProfile(JSON.stringify({ ...p, records: false }), true).programs).toEqual(p.programs)
})
test('generated puzzle records and legacy pilots without optional fields still import', () => {
  const p = fresh()
  for (const id of [
    'daily-2-20261201',
    'daily-10-20240229',
    'practice-10-0',
    'debug-9-98765432',
    'optimize-10-123',
  ]) {
    p.records[id] = { world: Number(id.split('-')[1]), attempts: 1, hints: 0, stars: 1, gems: 1 }
  }
  const old = { ...p, crew: undefined, assisted: undefined }
  expect(readProfile(JSON.stringify(old))).toEqual(p)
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
