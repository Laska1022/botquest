import { strict as assert } from 'node:assert'
import { parseBoard, parseProgram, run, size } from '../engine'
import { parsePython, toPython } from '../python'
import type { Level } from '../types'

export const learningModes = ['explorer', 'adventurer', 'engineer'] as const

/** Fail the CLI and test runner on malformed, unsolvable or unlocalized data.
 * The imported-board path also checks compatibility with the level editor.
 */
export function verify(level: Level) {
  const { id, world, index, title, objective, concept, hints, solution, starter, target, ...board } = level
  const where = id + ' ' + title.en
  const guardian = id === 'guardian-' + world + '-1'
  assert.ok((guardian ? index === 16 : index >= 1 && index <= 15) && world >= 1 && world <= 10, where)
  assert.equal(hints.length, 4, where)
  for (const t of [title, objective, concept, ...hints]) {
    assert.ok(/[a-z]/i.test(t.en) && /[а-яё]/i.test(t.ru), where)
  }
  const imported = parseBoard(JSON.stringify(board))
  const canonical = parseProgram(JSON.stringify(solution))
  const result = run(imported, canonical)
  assert.ok(result.win, where + ' ' + result.error)
  assert.ok(result.frames.length > 0, where)
  assert.ok(size(solution) <= target, where)
  assert.ok(!run(imported, []).win, where + ' does not require a program')
  if (world === 9) {
    assert.ok(starter?.length, where)
    const bug = run(imported, parseProgram(JSON.stringify(starter)))
    assert.ok(bug.frames.length > 0 && !bug.win, where + ' needs an executable bug')
  }
  const translated = parsePython(toPython(solution).code, 'en', board.allowed)
  const fromPython = run(imported, translated)
  assert.ok(fromPython.win, where + ' Python')
  assert.deepEqual(fromPython.state, result.state, where + ' Python and blocks differ')
}
