import { ops } from './types'
import type { Block, Condition, Lang, Op, Program, Sensor, Test } from './types'
import { checkProgram, MAX_BLOCKS, MAX_DEPTH, validName } from './validation'
import { explain } from './engineMessages'
import { pythonMessages } from './pythonMessages'

const actions = {
  move: 'move_forward',
  left: 'turn_left',
  right: 'turn_right',
  collect: 'collect',
  activate: 'activate',
  open: 'open_door',
  charge: 'recharge',
} as const
const sensors = {
  clear: 'path_clear',
  blocked: 'obstacle_ahead',
  crystal: 'on_crystal',
  switch: 'on_switch',
  low: 'energy_low',
  goal: 'at_goal',
  door: 'door_ahead',
  station: 'on_station',
} as const
const operators = { eq: '==', gt: '>', lt: '<' }
const assignments = { set: '=', add: '+=', sub: '-=' }

function keyFor<T extends Record<string, string>>(table: T, value: string) {
  return (Object.keys(table) as Array<keyof T>).find((key) => table[key] === value)
}

function testText(t: Test) {
  const expr =
    t.sensor === 'eq' || t.sensor === 'gt' || t.sensor === 'lt'
      ? 'counter ' + operators[t.sensor] + ' ' + (t.n ?? 0)
      : 'robot.' + sensors[t.sensor] + '()'
  return (t.not ? 'not ' : '') + expr
}
function conditionText(c: Condition = { sensor: 'clear' }) {
  return testText(c) + (c.logic && c.other ? ' ' + c.logic + ' ' + testText(c.other) : '')
}
function writesCounter(program: Program): boolean {
  return program.some(
    (b) => ['set', 'add', 'sub'].includes(b.op) || writesCounter(b.body ?? []) || writesCounter(b.else ?? []),
  )
}

function instruction(b: Block) {
  const name = b.name || 'go'
  switch (b.op) {
    case 'if':
      return 'if ' + conditionText(b.cond) + ':'
    case 'while':
      return 'while ' + conditionText(b.cond) + ':'
    case 'until':
      return 'while not (' + conditionText(b.cond) + '):'
    case 'repeat':
      return 'for i in range(' + (b.n ?? 2) + '):'
    case 'set':
    case 'add':
    case 'sub':
      return 'counter ' + assignments[b.op] + ' ' + (b.n ?? (b.op === 'set' ? 0 : 1))
    case 'define':
      return 'def ' + name + '(p):'
    case 'call':
      return name + '(' + (b.n ?? 1) + ')'
    default:
      return 'robot.' + actions[b.op] + '()'
  }
}

// Each block maps to its own one-based line, even when names or text repeat.
export function toPython(program: Program) {
  const lines = new Map<Block, number>()
  const output: string[] = []
  function emit(blocks: Program, indent = '') {
    if (!blocks.length && indent) output.push(indent + 'pass')
    for (const b of blocks) {
      lines.set(b, output.length + 1)
      output.push(indent + instruction(b))
      const inside = indent + '    '
      if (b.op === 'define' && writesCounter(b.body ?? [])) output.push(inside + 'global counter')
      if (['repeat', 'if', 'while', 'until', 'define'].includes(b.op)) emit(b.body ?? [], inside)
      if (b.else) {
        output.push(indent + 'else:')
        emit(b.else, inside)
      }
    }
  }
  // Functions are registered before playback even if placed below a call.
  emit(program.filter((b) => b.op === 'define'))
  emit(program.filter((b) => b.op !== 'define'))
  return { code: output.join('\n'), lines }
}

type Line = { text: string; line: number; indent: number }
type Reason = keyof typeof pythonMessages.en
type Fail = (reason: Reason) => never

function testFrom(text: string, fail: Fail): Test {
  const negative = /^not +/.test(text)
  const part = text.replace(/^not +/, '')
  const reading = /^robot\.([a-z_]+)\( *\)$/.exec(part)
  const compare = /^counter *(==|>|<) *(-?(?:0|[1-9][0-9]?))$/.exec(part)
  const sensor: Sensor | undefined = reading
    ? keyFor(sensors, reading[1])
    : compare
      ? keyFor(operators, compare[1])
      : undefined
  if (!sensor) return fail('condition')
  const out: Test = { sensor }
  if (negative) out.not = true
  if (compare) out.n = Number(compare[2])
  return out
}

function conditionFrom(text: string, fail: Fail): Condition {
  const [first, logic, second, extra] = text.trim().split(/ +(and|or) +/)
  const cond: Condition = testFrom(first, fail)
  if (extra) fail('condition')
  if (logic === 'and' || logic === 'or') {
    cond.logic = logic
    cond.other = testFrom(second, fail)
  }
  return cond
}

// One statement per line. No general expression grammar or host name lookup.
function statement(text: string, inFunction: boolean, fail: Fail): Block {
  const number = (arg: string, min = 0) => {
    if (arg === 'p' && inFunction) return arg
    if (!/^(?:0|[1-9][0-9]?)$/.test(arg) || Number(arg) < min) return fail('number')
    return Number(arg)
  }
  const robot = /^robot\.([a-z_]+)\( *\)$/.exec(text)
  if (robot) {
    const op = keyFor(actions, robot[1])
    return op ? { op } : fail('syntax')
  }
  const assign = /^counter *(=|\+=|-=) *(\w+)$/.exec(text)
  if (assign) return { op: keyFor(assignments, assign[1])!, n: number(assign[2]) }
  const loop = /^for +i +in +range\( *(\w+) *\) *:$/.exec(text)
  if (loop) return { op: 'repeat', n: number(loop[1], 1) }
  const def = /^def +(\w+)\( *p *\) *:$/.exec(text)
  if (def) return validName(def[1]) ? { op: 'define', name: def[1] } : fail('function')
  const call = /^(\w+)\( *(\w+) *\)$/.exec(text)
  if (call && validName(call[1])) return { op: 'call', name: call[1], n: number(call[2]) }
  const branch = /^(if|while) +(.+):$/.exec(text)
  if (branch) {
    const until = branch[1] === 'while' && /^not +\((.+)\)$/.exec(branch[2].trim())
    return {
      op: until ? 'until' : branch[1] === 'while' ? 'while' : 'if',
      cond: conditionFrom(until ? until[1] : branch[2], fail),
    }
  }
  return fail('syntax')
}

export function parsePython(source: string, lang: Lang = 'en', allowed: Op[] = ops): Program {
  const messages = pythonMessages[lang]
  function error(line: number, reason: Reason): never {
    throw new Error(messages.line + ' ' + line + ' — ' + messages[reason])
  }
  if (source.length > 65536) error(1, 'size')
  const lines: Line[] = []
  for (const [index, raw] of source.split(/\r?\n/).entries()) {
    const code = raw.split('#', 1)[0].trimEnd()
    if (!code) continue
    if (code.length > 256 || lines.length >= 512) error(index + 1, 'size')
    const text = code.trimStart()
    const indent = (code.length - text.length) / 4
    if (!Number.isInteger(indent) || /[^ -~]/.test(code)) error(index + 1, 'indent')
    lines.push({ text, indent, line: index + 1 })
  }
  let cursor = 0,
    count = 0
  function group(depth: number, inFunction: boolean, header = 0, definition = false): Program {
    const steps: Program = []
    if (depth > MAX_DEPTH) error(header, 'structure')
    if (definition && lines[cursor]?.indent === depth && lines[cursor].text === 'global counter') cursor++
    const start = cursor
    while (cursor < lines.length && lines[cursor].indent >= depth) {
      const { text, indent, line } = lines[cursor++]
      if (indent !== depth) error(line, 'indent')
      if (text === 'pass') continue
      if (++count > MAX_BLOCKS) error(line, 'size')
      const b = statement(text, inFunction, (reason) => error(line, reason))
      if (!allowed.includes(b.op)) error(line, 'unavailable')
      if (b.op === 'define' && depth !== 0) error(line, 'function')
      if (['repeat', 'if', 'while', 'until', 'define'].includes(b.op)) {
        b.body = group(depth + 1, inFunction || b.op === 'define', line, b.op === 'define')
        if (b.op === 'if' && lines[cursor]?.indent === depth && lines[cursor].text === 'else:') {
          b.else = group(depth + 1, inFunction, lines[cursor++].line)
        }
      }
      steps.push(b)
    }
    if (depth && cursor === start) error(header, 'body')
    return steps
  }
  const program = group(0, false)
  const issue = checkProgram(program)
  if (issue) throw new Error(explain(issue, lang))
  return program
}
