import { describe, expect, it } from 'vitest'
import { blank, brushes, loadLibrary, paint, resize } from './builderModel'
import { parseBoard, run } from './engine'

describe('level builder', () => {
  it('makes a playable starter and preserves all tools when saved', () => {
    const draft = blank()
    expect(run(draft, Array(4).fill({ op: 'move' })).win).toBe(true)
    const saves = brushes.map((tool) => paint(draft, { x: 1, y: 1 }, tool))
    expect(saves).toHaveLength(8)
    expect(loadLibrary(JSON.stringify({ draft, saves }))).toEqual({ draft, saves })
    expect(draft.grid[1]).toBe('.....')
  })
  it('keeps start and goal in bounds when resizing near a wall', () => {
    const draft = { ...blank(), grid: ['.....', '##...', '.....'] }
    const resized = resize(draft, 2, 2)
    expect(resized).toMatchObject({ start: { x: 0, y: 1, dir: 1 }, goal: { x: 1, y: 1 }, grid: ['..', '..'] })
    expect(parseBoard(JSON.stringify(resize(resized, 7, 8))).grid[6]).toBe('.......')
  })
  it('protects the robot and the flag from placement errors', () => {
    const draft = blank()
    expect(paint(draft, draft.start, 'D')).toBe('needFree')
    expect(paint(draft, draft.goal, '#')).toBe('needFree')
    expect(paint(draft, draft.goal, 'B')).toBe('startGoal')
    expect(paint(draft, draft.start, 'G')).toBe('startGoal')
  })
  it('ignores malformed storage and rejects unsafe custom objectives', () => {
    expect(loadLibrary('{"draft":0,"saves":[]}')).toEqual({ draft: blank(), saves: [] })
    expect(() => parseBoard(JSON.stringify({ ...blank(), required: ['unknown'] }))).toThrow()
    expect(() => parseBoard(JSON.stringify({ ...blank(), maxBlocks: 2000 }))).toThrow()
  })
  it('recovers each board independently when a draft or sibling is damaged', () => {
    const draft = { ...blank(), energy: 30 }
    const saved = { ...blank(), energy: 14 }
    const bad = { ...blank(), energy: -1 }
    const saves = [saved, bad, blank()]
    expect(loadLibrary(JSON.stringify({ draft, saves }))).toEqual({ draft, saves: [saved, blank()] })
    expect(loadLibrary(JSON.stringify({ draft: bad, saves }))).toEqual({
      draft: blank(),
      saves: [saved, blank()],
    })
    expect(loadLibrary(JSON.stringify({ draft, saves: null }))).toEqual({ draft, saves: [] })
  })
})
