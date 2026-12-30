import { expect, it } from 'vitest'
import { campaign } from './levels'
import { run } from './engine'
import { describeTiles, explainStop } from './engineMessages'
import type { Board, Program } from './types'

const move = (n: number): Program => Array.from({ length: n }, () => ({ op: 'move' }))
it('distinguishes stopping short, success, overshoot and collision in the first mission', () => {
  const board = campaign[0]
  for (const n of [2, 3, 4, 5]) {
    const r = run(board, move(n))
    if (n === 3) expect(r.win).toBe(true)
    else {
      expect(r.error).toBe(n === 5 ? 'wall' : 'goal')
      for (const lang of ['ru', 'en'] as const) {
        const text = explainStop(r.error!, lang, board, r)
        if (n === 2) expect(text).toMatch(/one step|один шаг/)
        if (n === 4) expect(text).toMatch(/проехал|passed/)
        if (n === 5) expect(text).not.toMatch(/passed|проехал/)
      }
    }
  }
})
it('explains a stop on a charger and describes the live field', () => {
  const board: Board = { ...campaign[0], grid: ['.E.'], start: {x:0,y:0,dir:1}, goal:{x:2,y:0}, energy:1, allowed:['move','charge'] }
  const r = run(board, move(2))
  expect(r.error).toBe('energy')
  expect(explainStop('energy','en',board,r)).toContain('Recharge')
  expect(explainStop('energy','ru',board,r)).toContain('станции')
  expect(describeTiles(['.#.', 'C..'],'ru')).toContain('камень (2, 1)')
  expect(describeTiles(['.#.', 'C..'],'en')).toContain('crystal (1, 2)')
  expect(describeTiles(['.#.', '...'],'en')).not.toContain('crystal')
})
