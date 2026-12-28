import { describe, expect, it } from 'vitest'
import { parseBoard } from '../engine'
import { checkExercise, exercises } from './exercises'

describe('Python Lab', () => {
  it('builds from words to independent programs', () => {
    expect(exercises.map((ex) => ex.mode)).toEqual(['word', 'word', 'line', 'line', 'program', 'program'])
  })

  for (const lang of ['en', 'ru'] as const) {
    it('checks each reference from the initial board in ' + lang, () => {
      for (const ex of exercises) {
        const original = parseBoard(JSON.stringify(ex.board))
        const { result, message } = checkExercise(ex, ex.example, lang)
        expect(message).toBe('')
        expect(result?.win).toBe(true)
        expect(result?.state).toMatchObject(ex.board.goal)
        expect(result?.state.grid.join('')).not.toContain('C')
        expect(result?.frames.length).toBeGreaterThan(0)
        expect(ex.board).toEqual(original)
        expect(checkExercise(ex, '', lang).result?.win).not.toBe(true)
        for (const copy of [ex.title, ex.task, ...ex.hints]) expect(copy[lang]).toBeTruthy()
      }
    })
  }

  it('accepts a different loop header and an unrolled final route', () => {
    expect(checkExercise(exercises[3], 'while robot.path_clear():', 'en').result?.win).toBe(true)
    const pair = 'robot.move_forward()\nrobot.collect()\nrobot.move_forward()\n'
    expect(checkExercise(exercises[5], pair.repeat(2), 'ru').result?.win).toBe(true)
  })

  it('distinguishes missing crystals from an invalid or stuck program', () => {
    const final = exercises[5]
    const rush = 'robot.move_forward()\n'.repeat(4)
    expect(checkExercise(final, rush, 'en').result?.error).toBe('crystals')
    expect(checkExercise(final, 'while robot.path_clear():\n    pass', 'en').result?.error).toBe('stuck')
    for (const code of ['import os', 'for i in range(4):\n robot.move_forward()']) {
      const en = checkExercise(final, code, 'en')
      const ru = checkExercise(final, code, 'ru')
      expect(en.result).toBeUndefined()
      expect(ru.result).toBeUndefined()
      expect(en.message).toMatch(/^Line /)
      expect(ru.message).toMatch(/^Строка /)
    }
  })
})
