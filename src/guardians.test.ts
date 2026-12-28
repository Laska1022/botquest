import { test, expect } from 'vitest'
import { verify } from './campaign/check'
import { guardianLevel, guardians } from './guardians'
import { pickWarmup, warmupLevel } from './warmup'
import { run } from './engine'
import { parsePython, toPython } from './python'
import { puzzle } from './play'
import { fresh, readProfile, total } from './progress'
import { repairs } from './crew'

test.each(guardians.map((g, i) => [i + 1, g] as const))(
  'guardian %i awards a badge for a valid solution in either editor',
  (w, g) => {
    const lv = guardianLevel(w)
    verify(lv)
    const seen = new Set()
    const visit = (program: typeof lv.solution) => {
      for (const block of program) {
        expect(seen.has(block)).toBe(false)
        seen.add(block)
        visit(block.body ?? [])
        visit(block.else ?? [])
      }
    }
    visit(lv.solution)
    expect(puzzle('guardian', 'engineer', w)).toEqual(lv)
    for (const copy of [g.name, g.story, g.rescued, g.task, g.hint, g.skill]) {
      expect(copy.en).toMatch(/[a-z]/i)
      expect(copy.ru).toMatch(/[а-яё]/i)
    }
    expect(g.layout.join('').split('*')).toHaveLength(2)
    expect(g.layout.join('').split('@')).toHaveLength(2)
    expect(run(lv, []).win).toBe(false)
    expect(run(lv, [{ op: 'left' }, { op: 'right' }, ...lv.solution]).win).toBe(true)
  },
)
test('warmups are solvable with blocks and the safe Python editor', () => {
  for (let i = 0; i < 10; i++) {
    const w = warmupLevel(i)
    expect(run(w, []).win).toBe(false)
    expect(run(w, w.solution).win, w.title.en).toBe(true)
    expect(run(w, parsePython(toPython(w.solution).code, 'ru', w.allowed)).win).toBe(true)
  }
  expect(pickWarmup(guardianLevel(5), 'noDoor')).toBe(3)
  expect(pickWarmup(guardianLevel(7), 'count')).toBe(8)
  expect(pickWarmup(guardianLevel(8), 'required')).toBe(9)
  expect(pickWarmup(guardianLevel(10), 'energy')).toBe(4)
})
test('the new activity counters, badges and separate drafts round-trip with no extra repairs', () => {
  const p = fresh()
  p.crew = { ...p.crew, guardians: 1023, buddy: 8, team: 31, lab: 4095 }
  for (let i = 1; i <= 10; i++) p.programs['adventurer-guardian-' + i + '-1'] = guardianLevel(i).solution
  const restored = readProfile(JSON.stringify(p))
  expect(restored).toEqual(p)
  expect(total(restored).done).toBe(0)
  expect(repairs(restored.records)).toEqual([0, 0, 0])
  const old = { ...p, crew: { lab: 63, team: 0, buddy: 7 } }
  expect(readProfile(JSON.stringify(old)).crew).toMatchObject({ lab: 63, team: 0, buddy: 0, guardians: 0 })
  expect(() => readProfile(JSON.stringify({ ...p, programs: { 'engineer-guardian-11-1': [] } }))).toThrow()
})
