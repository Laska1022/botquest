import type { Op, Block, Program } from './types'

type Draft = { program: Program; assisted: boolean }
export type History = { past: Draft[]; current: Draft; future: Draft[] }

export function startHistory(program: Program, assisted = false): History {
  return { past: [], current: { program, assisted }, future: [] }
}

export function commitDraft(
  history: History,
  program: Program,
  assisted = history.current.assisted,
): History {
  return {
    past: [...history.past.slice(-99), history.current],
    current: { program, assisted: program.length > 0 && assisted },
    future: [],
  }
}

export function restoreDraft({ past, current, future }: History, back: boolean): History | undefined {
  const target = (back ? past : future).at(-1)
  if (!target) return
  return back
    ? { past: past.slice(0, -1), current: target, future: [...future, current] }
    : { past: [...past, current], current: target, future: future.slice(0, -1) }
}

// An insertion address names a gap. "2.body.0" is just inside the third block.
// The same address can identify the block to the right of the gap.
export function gap(path: string, index: number) {
  return path ? path + '.' + index : String(index)
}
export function split(address: string) {
  const i = address.lastIndexOf('.')
  return { path: address.slice(0, i + 1).replace(/\.$/, ''), index: Number(address.slice(i + 1)) }
}
export function listAt(program: Program, path: string): Program {
  let list = program
  if (path) {
    const parts = path.split('.')
    for (let i = 0; i < parts.length; i += 2) {
      list = list[Number(parts[i])][parts[i + 1] as 'body' | 'else']!
    }
  }
  return list
}
export function blockAt(program: Program, address: string) {
  const { path, index } = split(address)
  return listAt(program, path)[index]
}
export function newBlock(op: Op, program: Program): Block {
  const names = program.filter((b) => b.op === 'define').map((b) => b.name)
  switch (op) {
    case 'repeat':
      return { op, n: 2, body: [] }
    case 'while':
    case 'if':
    case 'until':
      return { op, cond: { sensor: op === 'until' ? 'goal' : 'clear' }, body: [] }
    case 'set':
    case 'add':
    case 'sub':
      return { op, n: op === 'set' ? 0 : 1 }
    case 'call':
      return { op, n: 1, name: names[0] ?? 'go' }
    case 'define': {
      let name = 'go'
      for (let i = 2; names.includes(name); i++) name = 'go' + i
      return { op, name, body: [] }
    }
    default:
      return { op }
  }
}
export function clone<T>(item: T): T {
  return JSON.parse(JSON.stringify(item))
}
function locate(list: Program, item: Block, path = ''): string | undefined {
  for (const [i, b] of list.entries()) {
    const address = gap(path, i)
    if (b === item) return address
    for (const branch of ['body', 'else'] as const) {
      if (b[branch]) {
        const found = locate(b[branch], item, address + '.' + branch)
        if (found) return found
      }
    }
  }
}
export function edit(program: Program, target: string, block?: Block, source?: string) {
  if (source && target.startsWith(source + '.')) return
  const next = clone(program)
  const dest = split(target)
  const list = listAt(next, dest.path)
  if (source) {
    const from = split(source)
    if (from.path === dest.path && from.index < dest.index) dest.index--
    if (from.path === dest.path && from.index === dest.index) return
    listAt(next, from.path).splice(from.index, 1)
  }
  if (!block) {
    list.splice(dest.index, 1)
    return { next, cursor: target }
  }
  const added = clone(block)
  list.splice(dest.index, 0, added)
  // Moving a previous sibling can change every address within the target branch.
  const position = locate(next, added)!
  const { path, index } = split(position)
  return { next, cursor: !source && added.body ? position + '.body.0' : gap(path, index + 1) }
}
