import { describe, expect, it } from 'vitest'
import { flights } from './flights'
import { simulate } from './trials'

describe('Team flights', () => {
  it('provides five bounded, bilingual two-pilot puzzles with verified references', () => {
    expect(flights).toHaveLength(5)
    for (const flight of flights) {
      expect(flight.grid.every((row) => row.length === flight.grid[0].length)).toBe(true)
      for (const text of [flight.title, flight.mission, flight.hint]) {
        expect(text.en).toMatch(/[a-z]/i)
        expect(text.ru).toMatch(/[а-я]/i)
      }
      const plan = structuredClone(flight.reference)
      const run = simulate(flight, plan)
      expect(run.win, flight.title.en).toBe(true)
      expect(run.frames.length).toBeLessThanOrEqual(11)
      const finish = run.frames.at(-1)!
      const map = flight.grid.join('')
      expect(map[finish.a]).toBe('*')
      expect(map[finish.b]).toBe('+')
      expect(simulate(flight, [plan[0], '']).win).toBe(false)
      expect(simulate(flight, ['', plan[1]]).win).toBe(false)
      expect(plan).toEqual(flight.reference)
    }
  })
  it('accepts alternate solutions and lets either robot arrive first', () => {
    expect(simulate(flights[0], ['RRR', 'WWRR']).win).toBe(true)
    expect(simulate(flights[0], ['RRR', 'RR']).frames.at(-1)?.focus).toEqual([2, -1])
  })
  it('requires coordination at the belt crossing', () => {
    expect(simulate(flights[1], ['RRRR', 'UUU']).frames.at(-1)?.fault).toBe('collision')
    expect(simulate(flights[1], ['WRRRR', 'UUU']).win).toBe(true)
  })
  it('links the belt to a portal for Nova and moves her with the ferry', () => {
    expect(simulate(flights[2], flights[2].reference).frames[1].b).toBe(2)
    expect(simulate(flights[3], flights[3].reference).frames[3].b).toBe(17)
    expect(simulate(flights[3], ['RRWRR', 'RR']).frames.at(-1)?.fault).toBe('ferry')
  })
  it('checks both pilots against the patrol and unlocks the gate after synchronizing', () => {
    expect(simulate(flights[3], ['RRR', 'RWR']).frames.at(-1)?.fault).toBe('patrol')
    expect(simulate(flights[4], ['RR', 'RR']).frames.at(-1)?.fault).toBe('patrol')
    expect(simulate(flights[4], ['RRR', 'RWR']).frames.at(-1)?.fault).toBe('locked')
    const run = simulate(flights[4], flights[4].reference)
    expect(run.frames.map((frame) => frame.gate)).toEqual([false, false, false, false, true, true, true])
  })
})
