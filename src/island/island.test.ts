import { test, expect } from 'vitest'
import { fresh, readProfile, total } from '../progress'
import { newIsland, readIsland, eggs, finish, swap, growth } from './save'
import { lessons, teach, parties, bugs, broken } from './logic'
import { worlds, races } from './worlds'
import { beside, directions, travel, cap, type Direction } from './route'
import { presets, newSketch, drawTrack, encode, decode, maxBlocks, maxLoops, limit } from './studio'

test.each([...worlds, ...races])('$rule has a complete, bilingual, executable reference route', (q) => {
  const path = directions(q.solution)
  expect(q.map).toHaveLength(4)
  expect(q.map.every((line) => line.length === 6)).toBe(true)
  for (const label of [q.story, q.hint, q.title, q.task]) {
    expect(label.en).toMatch(/[a-z]/i)
    expect(label.ru).toMatch(/[А-Яа-яёЁ]/)
  }
  expect(path.length).toBeLessThanOrEqual(cap)
  const frames = travel(q, path)
  expect(frames.length).toBe(path.length + 1)
  expect(frames.at(-1)?.won).toBe(true)
  expect(frames.slice(0, -1).some((frame) => frame.won)).toBe(false)
  expect(travel(q, path)).toEqual(frames)
  for (const state of frames) {
    for (const n of [state.bot, ...state.picked, ...state.tail, state.cargo, state.pal].filter(
      (n) => n !== -1,
    )) {
      expect(n).toBeGreaterThanOrEqual(0)
      expect(n).toBeLessThan(24)
      expect(q.map.join('')[n]).not.toBe('#')
    }
  }
})
test('time, mirror, keys, ramps, currents and non-reference routes obey the map', () => {
  expect(beside(6, 3, 6, 4)).toBe(-1)
  expect(beside(11, 1, 6, 4)).toBe(-1)
  expect(travel(worlds[0], directions('R.RDDRRR')).at(-1)?.won).toBe(true)
  expect(travel(worlds[1], [1])[1]).toMatchObject({ bot: 8, picked: [8] })
  expect(travel(worlds[2], directions('URR')).at(-1)?.fault).toBe('order')
  expect(travel(worlds[3], [1, 1, 1]).at(-1)?.fault).toBe('locked')
  expect(travel(worlds[4], [1, 1]).at(-1)).toMatchObject({ bot: 2, pal: 13 })
  expect(travel(worlds[5], [1, 1]).at(-1)).toMatchObject({ bot: 2, pal: 3 })
  expect(travel(worlds[6], [1, 1]).at(-1)).toMatchObject({ bot: 8, cargo: 9 })
  expect(travel(worlds[7], [4, 1, 1]).at(-1)).toMatchObject({ fault: 'pulse', turn: 2, bot: 7 })
  expect(travel(worlds[8], directions('RRDDDL')).at(-1)?.bot).toBe(17)
  expect(travel(worlds[9], [1])[1].bot).toBe(2)
  expect(travel(races[1], [0, 2])[2].fault).toBe('tail')
  expect(travel(worlds[9], Array(200).fill(4))).toHaveLength(1 + cap)
  expect(() => travel(worlds[9], [45 as Direction])).toThrow()
  expect(() => directions('R!')).toThrow()
})
test.each(lessons)('a student can complete $solution, with one correct type of instruction', (q) => {
  const winners = ([0, 1, 2, 3, 4] as Direction[]).filter((d) => teach(q, d).at(-1)?.won)
  expect(winners).toEqual([directions(q.solution)[q.hole]])
})
test('all four festival patterns match their rules, all bugs are unique', () => {
  const patterns = parties.map((q) => q.pattern)
  expect(patterns[0]).toEqual([0, 1, 2, 0, 1, 2, 0])
  expect(patterns[1].slice(0, 3)).toEqual(patterns[1].slice(6))
  expect(patterns[2].slice(0, 4)).toEqual(patterns[2].slice(4, 8))
  expect(patterns[3]).toEqual(patterns[3].slice().reverse())
  for (const q of bugs)
    expect(broken(q).flatMap((x, i) => (x === q.pattern[i] ? [] : [i]))).toEqual([q.index])
})
test('old profiles and empty islands have the same defaults and no progress requirement', () => {
  const pilot = fresh(),
    f = pilot.crew.friend
  expect(readProfile(JSON.stringify({ ...pilot, crew: { color: 3 } })).crew.island).toEqual(newIsland())
  const v = pilot.crew.island
  v.sites = swap(v.sites, 2, 4)
  v.built = 63
  expect(v.sites).toEqual([0, 1, 4, 3, 2, 5])
  expect(eggs(0, f)).toBe(0)
  f.chapter = 3
  expect(eggs(0, f)).toBe(1)
  for (let i = 9; i >= 0; i--) Object.assign(v, finish(v, i, i % 2))
  expect(v.visits).toBe(1023)
  expect(v.choice).toBe(682)
  expect(eggs(31, f)).toBe(63)
  expect(eggs(31 << 5, f)).toBe(63)
  v.buddies = 63
  v.partner = 6
  v.care = 7 << (5 * 3)
  expect(growth(v, 5)).toBe(1)
  expect(growth(v, 1)).toBe(0)
  expect(readProfile(JSON.stringify(pilot))).toEqual(pilot)
  expect(total(pilot).done).toBe(0)
})
test('invalid island data is rejected on import and isolated on local save recovery', () => {
  const pilot = fresh()
  const f = pilot.crew.friend
  const good = { visits: 512, built: 2, students: 7 }
  for (const corruption of [
    { partner: 7 },
    { part: -1 },
    { choice: 2048 },
    { care: 1.5 },
    { sites: [1, 2, 3, 4, 5, 5] },
    { sketch: { ...newSketch(), foo: 3 } },
    { sketch: { ...newSketch(), start: Array(60).fill(1) } },
  ]) {
    const bad = { ...good, ...corruption }
    expect(() => readIsland(bad, f)).toThrow()
    expect(readIsland(bad, f, true)).toMatchObject(good)
  }
  const clean = readIsland({ buddies: 63, care: 262143, partner: 5, choice: 1023 }, f)
  expect(clean).toEqual(newIsland())
})
test('both triggers render deterministically in every preset and at the limits', () => {
  for (const s of [
    ...presets,
    { arms: 6, repeat: maxLoops, start: Array(maxBlocks).fill(0), tap: Array(maxBlocks).fill(3) },
  ]) {
    const copy = decode(encode(s))
    expect(copy).toEqual(s)
    expect(encode(s).length).toBeLessThan(limit)
    const start = drawTrack(copy, false),
      tap = drawTrack(copy, true)
    expect(tap.strokes).toHaveLength((s.start.length + s.tap.length) * s.repeat)
    expect(tap.strokes.slice(0, tap.opening)).toEqual(start.strokes)
    expect(tap.strokes.length).toBeLessThanOrEqual(384)
    expect(tap.strokes.every((a) => Math.hypot(a.nx, a.ny) * tap.scale < 143)).toBe(true)
    expect(tap).toEqual(drawTrack(s, true))
  }
})
test.each([
  '',
  '{}',
  '[2,1,1,[],[]]',
  '[1,1,1,[],[],0]',
  '[1,2,1,[],[]]',
  '[1,3,0,[],[]]',
  '[1,1,9,[],[]]',
  '[1,1,1,[8],[]]',
  '[1,1,1,[-1],[]]',
  '[1,1,1,[],["2"]]',
  '[1,1,1,[],[[1]]]',
  '[1,1,1,[],[1e99]]',
  '[1,1,1,[2.01],[]]',
  '[1,1,1,[],[null]]',
  '<script>',
  JSON.stringify([1, 6, 6, Array(25).fill(1), []]),
  ' '.repeat(1024) + '[]',
])('invalid studio input %# is refused', (data) => {
  expect(() => decode(data)).toThrow()
})
