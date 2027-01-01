import { test, expect } from 'vitest'
import { countBits, drills, newCrew, remember, repairs, suggested, topic, trialCode } from './crew'
import { fresh, readProfile, total } from './progress'
import { parseBoard, run } from './engine'
import { campaign } from './levels'
import { phrases } from './pipVoice'
import { readFileSync } from 'node:fs'

test('old pilots retain every draft, even out-of-order repairs, with no duplicated parts', () => {
  const old = { ...fresh(), crew: undefined }
  old.programs['adventurer-1-1'] = [{ op: 'move' }]
  for (const id of ['1-1', '10-15', 'daily-1-20261220', 'practice-1-77']) {
    old.records[id] = { attempts: 1, hints: 1, world: id === '10-15' ? 10 : 1, gems: 1, stars: 2 }
  }
  const restored = readProfile(JSON.stringify(old))
  // Even callers with unvalidated in-memory data cannot earn extra repairs.
  for (const id of ['1-16', '1-0', '10-99']) restored.records[id] = old.records['1-1']
  expect(restored.crew).toEqual(newCrew())
  expect(restored.programs).toEqual(old.programs)
  expect(repairs(restored.records)).toEqual([1, 0, 1])
  expect(total(restored).done).toBe(2)
  restored.records['1-1'].stars = 3
  expect(repairs(restored.records)).toEqual([1, 0, 1])
  for (const l of campaign)
    restored.records[l.id] = { world: l.world, stars: 1, attempts: 1, gems: 1, hints: 0 }
  expect(repairs(restored.records)).toEqual([50, 50, 50])
  expect(total(restored).done).toBe(150)
})
test('pilot exports bound every ship field and discard unknown keys', () => {
  const p = fresh()
  p.crew = {
    ...newCrew(),
    color: 4,
    crest: 2,
    hull: 3,
    plant: 3,
    pet: 3,
    secrets: 7,
    taught: 63,
    trials: 1023,
    lab: 63,
    practice: [6, 3, 1],
  }
  expect(readProfile(JSON.stringify(p))).toEqual(p)
  for (const crew of [
    { color: 5 },
    { crest: 3 },
    { trials: -1 },
    { taught: 64 },
    { lab: 4096 },
    { guardians: 1024 },
    { buddy: 11 },
    { team: 32 },
    { pet: 4 },
    { hull: '3' },
    { plant: null },
    { practice: [1, 7, 2] },
    { practice: [] },
    null,
    [],
  ]) {
    expect(() => readProfile(JSON.stringify({ ...p, crew }))).toThrow()
  }
  expect(readProfile(JSON.stringify({ ...p, crew: { ignored: true } })).crew).toEqual(newCrew())
})
test('a damaged local ship does not erase a valid assisted draft or its story record', () => {
  const player = fresh()
  player.programs['adventurer-1-1'] = [{ op: 'move' }]
  player.assisted['adventurer-1-1'] = true
  player.records['1-1'] = { attempts: 2, hints: 4, stars: 1, gems: 1, world: 1 }
  const json = JSON.stringify({ ...player, crew: { practice: [0, 0] } })
  expect(readProfile(json, true)).toEqual(player)
  expect(() => readProfile(json)).toThrow()
  expect(() => readProfile(JSON.stringify({ ...player, assisted: { bad: true } }))).toThrow()
  expect(readProfile(JSON.stringify({ ...player, crew: { trials: 2047 } })).crew.trials).toBe(1023)
})
test('practice adapts to repeated difficulty and recovers without mixing pilots', () => {
  const first = newCrew()
  const turn = topic([{ op: 'move' }, { op: 'left' }])
  const loop = topic([{ op: 'repeat', body: [{ op: 'left' }] }])
  expect(turn).toBe(1)
  expect(loop).toBe(2)
  let crew = remember(first, turn, false)
  expect(suggested(crew)).toBe(0)
  crew = remember(crew, turn, false)
  expect(suggested(crew)).toBe(1)
  expect(suggested({ ...crew, taught: 2 })).toBe(4)
  expect(suggested(remember(crew, turn, true))).toBe(0)
  expect(first.practice).toEqual([0, 0, 0])
  for (let i = 0; i < 100; i++) crew = remember(crew, loop, false)
  expect(crew.practice[loop]).toBe(6)
  expect(countBits(0b101101)).toBe(4)
})
test.each(drills.map((d, i) => [i + 1, d] as const))(
  'lesson %i has a broken starter and exactly one correct replacement',
  (_, d) => {
    const board = parseBoard(JSON.stringify(d.board))
    const wins = d.options.map((_, i) => run(board, trialCode(d, i)).win)
    expect(wins[d.wrong]).toBe(false)
    expect(wins.filter(Boolean)).toHaveLength(1)
  },
)
test('each enabled voice cue ships locally as a bounded mono PCM recording', () => {
  for (const lang of ['en', 'ru']) {
    for (const key of Object.keys(phrases)) {
      if (lang === 'ru' && ['look', 'repeat'].includes(key)) continue
      const buffer = readFileSync('public/pip/' + lang + '-' + key + '.wav')
      expect(buffer.toString('ascii', 0, 4)).toBe('RIFF')
      expect(buffer.readUInt16LE(22)).toBe(1)
      expect(buffer.readUInt32LE(24)).toBe(24000)
      expect(buffer.length).toBeGreaterThan(30000)
      expect(buffer.length).toBeLessThan(192100)
    }
  }
})
