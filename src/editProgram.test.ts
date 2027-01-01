import { describe, expect, it } from 'vitest'
import { blockAt, edit, newBlock, startHistory, commitDraft, restoreDraft } from './editProgram'
import { checkProgram } from './validation'
import { ops, type Program } from './types'

describe('visual programming editor', () => {
  const p: Program = [{ op: 'move' }, { op: 'if', body: [{ op: 'left' }], else: [] }]
  it('keeps assistance and program together across edits, clear, undo and redo', () => {
    const start = startHistory(p)
    const hinted = commitDraft(start, [{ op: 'move' }], true)
    const edited = commitDraft(hinted, p)
    expect(edited.current.assisted).toBe(true)
    const cleared = commitDraft(edited, [])
    expect(cleared.current.assisted).toBe(false)
    const back = restoreDraft(cleared, true)!
    expect(back.current).toEqual(edited.current)
    expect(restoreDraft(back, false)).toEqual(cleared)
    const beforeHint = restoreDraft(hinted, true)!
    expect(beforeHint.current).toEqual(start.current)
    expect(restoreDraft(beforeHint, false)).toEqual(hinted)
    expect(commitDraft(cleared, p).current.assisted).toBe(false)
    expect(commitDraft(back, p).future).toHaveLength(0)
  })
  it('bounds history and starts each mission with empty undo and redo stacks', () => {
    let history = startHistory(p, true)
    for (let i = 0; i < 104; i++) history = commitDraft(history, p)
    expect(history.past).toHaveLength(100)
    expect(restoreDraft(startHistory([]), true)).toBeUndefined()
    expect(restoreDraft(startHistory([]), false)).toBeUndefined()
  })
  it('builds valid defaults for every palette item', () => {
    const all = ops.map((op) => newBlock(op, []))
    expect(checkProgram(all)).toBeUndefined()
    const name = newBlock('define', all).name
    expect(name).not.toBe(all.find((b) => b.op === 'define')?.name)
  })
  it('opens the insertion point inside a new loop', () => {
    const loop = edit(p, '1.else.0', newBlock('repeat', []))!
    expect(loop.cursor).toBe('1.else.0.body.0')
    const addition = edit(loop.next, loop.cursor, newBlock('move', []))!
    expect(addition.cursor).toBe('1.else.0.body.1')
    expect(blockAt(addition.next, loop.cursor)).toEqual({ op: 'move' })
    expect(p[1].else).toEqual([])
  })
  it('moves a sibling into an else branch without losing the cursor', () => {
    const move = edit(p, '1.else.0', p[0], '0')!
    expect(move.cursor).toBe('0.else.1')
    expect(move.next).toEqual([{ op: 'if', body: [{ op: 'left' }], else: [{ op: 'move' }] }])
    expect(p).toHaveLength(2)
  })
  it('ignores self drops and drops inside children', () => {
    expect(edit(p, '1.body.0', p[1], '1')).toBeUndefined()
    expect(edit(p, '2', p[1], '1')).toBeUndefined()
  })
  it('duplicates nested rows without sharing execution identity', () => {
    const copy = edit(p, '2', p[1])!
    expect(copy.next[1]).toEqual(copy.next[2])
    expect(copy.next[1].body![0]).not.toBe(copy.next[2].body![0])
    expect(edit(copy.next, '2')?.next).toEqual(p)
  })
})
