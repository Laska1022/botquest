import { describe, expect, it } from 'vitest'
import { simulate, trials, secretTrial, type Plan } from './trials'

function play(id: number, main: string, extra = '') {
  return simulate(trials[id - 1], [main, extra])
}

describe('Star Trials', () => {
  it('keeps ten bilingual, deterministic and solvable trials', () => {
    expect(trials).toHaveLength(10)
    for (const trial of [...trials, secretTrial]) {
      expect(trial.grid.every((line) => line.length === trial.grid[0].length)).toBe(true)
      for (const copy of [trial.title, trial.mission, trial.hint]) {
        expect(copy.ru).toMatch(/[а-я]/i)
        expect(copy.en).toMatch(/[a-z]/i)
      }
      const original = structuredClone(trial)
      const result = simulate(trial, trial.reference)
      expect(result.win, trial.title.en).toBe(true)
      expect(result.frames.length).toBeLessThanOrEqual(22)
      expect(simulate(trial, trial.reference)).toEqual(result)
      expect(simulate(trial, ['', '']).win).toBe(false)
      expect(trial).toEqual(original)
    }
  })
  it('accepts a detour but rejects row wrapping, bad blocks and oversized scripts', () => {
    expect(play(1, 'RLRRR').win).toBe(true)
    expect(play(1, 'RRRR').frames.at(-1)?.fault).toBe('gap')
    expect(play(2, 'RRUURR').frames.at(-1)?.fault).toBe('gap')
    for (const program of ['R'.repeat(10000), 'W', '?', 'alert(1)']) {
      expect(play(1, program).frames).toMatchObject([{ fault: 'program' }])
    }
    expect(play(1, 'RRR', 'D').win).toBe(false)
  })
  it('applies a belt or a portal once per entry, without adding a turn', () => {
    expect(play(2, 'RR').frames.at(-1)).toMatchObject({ tick: 2, a: 13 })
    expect(play(3, 'RRRL').frames.map((s) => s.a)).toEqual([12, 13, 3, 4, 14])
  })
  it('checks the ferry before moving it and the patrol after each turn', () => {
    expect(play(4, 'RR').frames.at(-1)?.fault).toBe('ferry')
    expect(play(4, 'WRRRR').win).toBe(true)
    expect(play(5, 'RRR').frames.at(-1)?.fault).toBe('patrol')
    expect(play(5, 'WRRRRRD').win).toBe(true)
  })
  it('allows charging only at the station, even on the last spark', () => {
    expect(play(6, 'RRRR').frames.at(-1)?.fault).toBe('empty')
    expect(play(6, 'E').frames.at(-1)?.fault).toBe('charge')
    expect(play(6, 'RRUEDRR').frames.map((s) => s.power)).toEqual([3, 2, 1, 0, 3, 2, 1, 0])
  })
  it('runs one unchanged route in both forecasts', () => {
    const fixed = play(7, 'URRRR')
    expect(fixed.win).toBe(false)
    expect(fixed.frames.at(-1)).toMatchObject({ rain: true, fault: 'goal' })
    const both = play(7, '?RRRR')
    expect(both.frames.filter((s) => s.tick === 0).map((s) => s.rain)).toEqual([false, true])
    expect(both.win).toBe(true)
  })
  it('limits F to three moves and tracks each nested step', () => {
    const plan: Plan = ['FF', 'RRU']
    expect(simulate(trials[7], plan).frames[4].focus).toEqual([1, 0])
    expect(play(8, 'F').frames[0].fault).toBe('function')
    expect(play(8, 'FF', 'F').frames[0].fault).toBe('program')
    expect(play(8, 'FF', 'RRUU').frames[0].fault).toBe('program')
  })
  it('moves both robots together and lets either player yield', () => {
    expect(play(9, 'RRR', 'DDD').frames.at(-1)?.fault).toBe('collision')
    expect(play(9, 'WRRR', 'DDD').win).toBe(true)
    expect(play(9, 'RRR', '').win).toBe(false)
  })
  it('requires both pads before entry and keeps the gate open', () => {
    expect(play(10, 'RRURR', 'RRR').frames.at(-1)?.fault).toBe('locked')
    const run = play(10, 'WRRURR', 'RRRL')
    expect(run.win).toBe(true)
    expect(run.frames.map((s) => s.gate)).toEqual([false, false, false, true, true, true, true])
  })
})
