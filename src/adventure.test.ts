import { afterEach, describe, expect, it, vi } from 'vitest'
import { blank } from './builderModel'
import {
  MAX_ADVENTURE_BYTES,
  MAX_ADVENTURES,
  loadAdventures,
  markAdventure,
  parseAdventure,
  readAdventures,
  storeAdventures,
  type Adventure,
} from './adventure'

const first = blank()
const second = { ...blank(), energy: 7, goal: { x: 1, y: 2 } }
const route: Adventure = { version: 1, title: 'Луна 🌙', stages: [first, second, first] }
const saved = { adventure: route, completed: 0 }

describe('adventure exchange', () => {
  it('preserves order, duplicate stages and titles but creates independent snapshots', () => {
    const parsed = parseAdventure(JSON.stringify(route))
    expect(parsed).toEqual(route)
    parsed.stages[0].grid[0] = '.....#'
    expect(parsed.stages[2]).toEqual(first)
    for (const n of [1, 10]) {
      const value = { ...route, stages: Array(n).fill(second) }
      expect(parseAdventure(JSON.stringify(value))).toEqual(value)
    }
  })

  it.each([
    { version: '1' },
    { version: 2 },
    { title: '   ' },
    { title: 7 },
    { title: 'a'.repeat(49) },
    { title: '<script>' },
    { title: 'abc\nXYZ' },
    { stages: [] },
    { stages: Array(11).fill(first) },
    { stages: [first, { ...second, maxBlocks: 129 }] },
    { stages: [first, { ...second, grid: ['.x'] }] },
    { stages: [{ ...first, program: 'call()' }] },
    { stages: [{ ...first, allowed: ['unknown'] }] },
    { completed: 3 },
    { records: {} },
    { profile: 2 },
    { code: [] },
  ])('rejects invalid exchange fields %#', (bad) => {
    expect(() => parseAdventure(JSON.stringify({ ...route, ...bad }))).toThrow()
  })

  it('bounds both text and UTF-8 file sizes, and rejects unknown keys', () => {
    const json = JSON.stringify(route)
    expect(() => parseAdventure(json.padEnd(MAX_ADVENTURE_BYTES))).toThrow()
    expect(() => parseAdventure(json.padEnd(MAX_ADVENTURE_BYTES + 1))).toThrow()
    expect(() => parseAdventure('{"__proto__":{},' + json.slice(1))).toThrow()
    expect(() => parseAdventure('not JSON')).toThrow()
  })
})

describe('adventure shelf', () => {
  afterEach(() => vi.unstubAllGlobals())
  function storage() {
    const map = new Map([
      ['botquest.builder.0', 'boards'],
      ['bq.save0', 'story'],
    ])
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => map.get(key) ?? null,
      setItem: (key: string, value: string) => map.set(key, value),
    })
    return map
  }
  it('resumes after the furthest completed stage per pilot and leaves story and boards alone', () => {
    const data = storage()
    storeAdventures(0, [], [saved])
    storeAdventures(1, [], [saved])
    for (const completed of [1, 2, 1, 4, 2.5]) markAdventure(0, route.title, route.stages, completed)
    expect(loadAdventures(0)).toEqual([{ ...saved, completed: 2 }])
    expect(loadAdventures(1)).toEqual([saved])
    expect(data.get('botquest.builder.0')).toBe('boards')
    expect(data.get('bq.save0')).toBe('story')
    expect(() => storeAdventures(0, [saved], [])).toThrow()
    markAdventure(0, route.title, route.stages, 3)
    expect(loadAdventures(0)[0].completed).toBe(3)
  })
  it('never credits an unsaved draft, a replaced route or a different title', () => {
    storage()
    storeAdventures(0, [], [saved])
    markAdventure(0, undefined, route.stages, 1)
    markAdventure(0, 'Elsewhere', route.stages, 1)
    markAdventure(0, route.title, [second, first, first], 1)
    expect(loadAdventures(0)).toEqual([saved])
  })
  it('rejects bad checkpoints and preserves unreadable storage', () => {
    const data = storage()
    data.set('botquest.adventures.0', 'broken')
    markAdventure(0, route.title, route.stages, 1)
    expect(data.get('botquest.adventures.0')).toBe('broken')
    expect(() => readAdventures(JSON.stringify([saved, saved]))).toThrow()
    expect(() => readAdventures(JSON.stringify(Array(MAX_ADVENTURES + 1).fill(saved)))).toThrow()
    for (const completed of [-1, '1', 0.5, 4]) {
      expect(() => readAdventures(JSON.stringify([{ ...saved, completed }]))).toThrow()
    }
  })
})
