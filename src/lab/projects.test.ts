import { describe, expect, it } from 'vitest'
import { parseBoard } from '../engine'
import { checkExercise, exercises } from './exercises'
import { projects } from './projects'

describe('Python Lab projects', () => {
  it('keeps six independent awards after the six certificate exercises', () => {
    expect(exercises).toHaveLength(6)
    expect(projects).toHaveLength(6)
  })

  for (const lang of ['en', 'ru'] as const) {
    it('offers editable, valid but unfinished programs and verified solutions in ' + lang, () => {
      for (const project of projects) {
        const original = parseBoard(JSON.stringify(project.board))
        const unfinished = checkExercise(project, project.starter, lang)
        expect(unfinished.result?.win).toBe(false)
        expect(unfinished.message).toBeTruthy()
        const solution = checkExercise(project, project.example, lang)
        expect(solution.result?.win, project.title[lang] + ' ' + solution.message).toBe(true)
        expect(solution.result?.state).toMatchObject(original.goal)
        expect(solution.result?.state.grid.join('')).not.toContain('C')
        expect(project.board).toEqual(original)
        for (const copy of [project.title, project.task, project.lesson, ...project.hints]) {
          expect(copy[lang]).toBeTruthy()
        }
      }
    })
  }

  it('shows a real counting bug and a battery that runs out', () => {
    const [, , cargo, solar] = projects
    expect(checkExercise(cargo, cargo.starter, 'en').result?.state.counter).toBe(6)
    expect(checkExercise(cargo, cargo.example, 'en').result?.state.counter).toBe(3)
    expect(checkExercise(solar, solar.starter, 'en').result?.error).toBe('energy')
    expect(checkExercise(solar, solar.example, 'en').result?.state.energy).toBe(2)
  })

  it('accepts alternate functions and enforces interpreter limits', () => {
    const final = projects[5]
    const alternate = final.example.replaceAll('scan', 'explore')
    expect(checkExercise(final, alternate, 'ru').result?.win).toBe(true)
    expect(checkExercise(final, 'def fly(p):\n    fly(p)\nfly(3)', 'en').result?.error).toBe('recursion')
    expect(checkExercise(final, 'import os', 'en').result).toBeUndefined()
  })
})
