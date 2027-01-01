import { describe, expect, it } from 'vitest'
import { ops } from './types'
import type { Board, Program, Op } from './types'
import { parseBoard, parseProgram, run, size, initial, explain } from './engine'
import { parsePython, toPython } from './python'

const board: Board = {
  grid: ['...', '...'],
  start: { x: 0, y: 0, dir: 1 },
  goal: { x: 2, y: 0 },
  energy: 4,
  allowed: ops,
  collectAll: false,
  activateAll: false,
}
const sequence = (...steps: Op[]): Program => steps.map((op) => ({ op }))
const play = (program: Program, settings: Partial<Board> = {}) => run({ ...board, ...settings }, program)
const playPy = (text: string, settings?: Partial<Board>) => play(parsePython(text), settings)

describe('BIKO on the board', () => {
  it('turns clockwise and counterclockwise in place and walks in all directions', () => {
    const route = sequence('right', 'move', 'left', 'move', 'left', 'move', 'left', 'move', 'right')
    const result = play(route, { goal: { x: 0, y: 0 } })
    expect(result.win).toBe(true)
    expect(result.frames.map(({ state: { x, y, dir } }) => [x, y, dir])).toEqual([
      [0, 0, 2],
      [0, 1, 2],
      [0, 1, 1],
      [1, 1, 1],
      [1, 1, 0],
      [1, 0, 0],
      [1, 0, 3],
      [0, 0, 3],
      [0, 0, 0],
    ])
    expect(result.state.energy).toBe(0)
    expect(result.frames[1].block).toBe(route[1])
  })
  it('stops before edges and rocks without spending energy', () => {
    const rock = play(sequence('move', 'move'), { grid: ['.#.'] })
    expect(rock.error).toBe('wall')
    expect(rock.frames).toHaveLength(1)
    expect(rock.state).toMatchObject({ energy: 4, x: 0 })
    expect(play(sequence('left', 'move')).error).toBe('wall')
  })
  it('accepts alternative solutions and checks objectives when the program ends', () => {
    expect(play(sequence('move', 'move')).win).toBe(true)
    expect(play(sequence('right', 'left', 'move', 'move')).win).toBe(true)
    expect(play(sequence('move', 'move', 'right', 'move')).error).toBe('goal')
    expect(play(sequence('move', 'move'), { required: ['left'] }).error).toBe('required')
    expect(play(sequence('move', 'move'), { maxBlocks: 1 }).error).toBe('length')
    expect(play(sequence('move', 'move'), { allowed: ['left'] }).error).toBe('allowed')
  })
  it('collects once and preserves earlier frames and the original board', () => {
    const stage = { ...board, grid: ['.C.'], collectAll: true }
    const original = initial(stage)
    expect(play(sequence('move', 'move'), stage).error).toBe('crystals')
    expect(play(sequence('move', 'collect', 'collect'), stage).error).toBe('noCrystal')
    const steps = sequence('move', 'collect', 'move')
    const result = run(stage, steps)
    expect(result.win).toBe(true)
    expect(result.frames[0].state.grid).toEqual(['.C.'])
    expect(result.frames[1].state.grid).toEqual(['...'])
    expect(initial(stage)).toEqual(original)
    expect(run(stage, steps)).toEqual(result)
  })
  it('opens only the door ahead once all switches are active', () => {
    const grid = ['SSD']
    expect(play(sequence('move', 'move'), { grid }).error).toBe('door')
    expect(play(sequence('open'), { grid }).error).toBe('noDoor')
    expect(play(sequence('move', 'activate', 'open'), { grid }).error).toBe('locked')
    expect(play(sequence('activate', 'activate'), { grid }).error).toBe('noSwitch')
    const result = play(sequence('activate', 'move', 'activate', 'open', 'move'), { grid, activateAll: true })
    expect(result.win).toBe(true)
    expect(result.state.grid).toEqual(['ss.'])
    expect(play(sequence('move', 'move'), { grid: ['.S.'], activateAll: true }).error).toBe('switches')
  })
  it('permits charging on a station at zero energy', () => {
    const settings = { grid: ['.E.'], energy: 1 }
    expect(play(sequence('move', 'move'), settings).error).toBe('energy')
    expect(play(sequence('charge'), settings).error).toBe('noStation')
    const result = play(sequence('move', 'charge', 'move'), settings)
    expect(result.frames.map((f) => f.state.energy)).toEqual([0, 1, 0])
    expect(result.win).toBe(true)
  })
})

describe('control flow', () => {
  it('executes nested loops and branches with AND, OR and NOT', () => {
    const result = playPy(
      `for i in range(2):
    for i in range(2):
        if robot.on_crystal() or robot.obstacle_ahead():
            robot.collect()
        else:
            if robot.path_clear() and not robot.at_goal():
                robot.move_forward()`,
      { grid: ['.CC'], collectAll: true },
    )
    expect(result.win).toBe(true)
    expect(result.state.grid).toEqual(['...'])
  })
  it('checks until and while before entering a loop', () => {
    expect(
      playPy(`while robot.obstacle_ahead():
    robot.turn_right()
while not (robot.at_goal()):
    robot.move_forward()`).win,
    ).toBe(true)
  })
  it('shares a counter and passes parameters by value', () => {
    const result = playPy(
      `def walk(p):
    global counter
    for i in range(p):
        if counter > 0 and counter < 3:
            robot.move_forward()
            counter -= 1
        else:
            counter += 3
counter = 2
walk(2)
if counter == 0:
    counter += 7`,
      { counterGoal: 7 },
    )
    expect(result.win).toBe(true)
    expect(result.state.counter).toBe(7)
    expect(playPy('step(2)').error).toBe('missing')
    expect(playPy('counter = 1', { goal: board.start, counterGoal: 2 }).error).toBe('count')
  })
  it.each(['add', 'sub'] as const)(
    'rejects %s overflow without changing the counter or error frame',
    (op) => {
      const boundary = op === 'add' ? 9999 : -9999
      const result = play([
        { op: 'repeat', n: 99, body: [{ op, n: 99 }] },
        { op, n: 99 },
        { op, n: 99 },
        { op, n: 1 },
      ])
      expect(result.error).toBe('counter')
      expect(result.state.counter).toBe(boundary)
      expect(result.frames.at(-2)?.state.counter).toBe(boundary)
      expect(result.frames.at(-1)).toMatchObject({ error: 'counter', state: { counter: boundary } })
    },
  )
  it('handles switch, station, door and low energy sensors', () => {
    const result = playPy(
      `if robot.on_switch():
    robot.activate()
robot.move_forward()
if robot.on_station() and robot.energy_low():
    robot.recharge()
if robot.door_ahead():
    robot.open_door()
robot.move_forward()`,
      { grid: ['SED'], energy: 1 },
    )
    expect(result.win).toBe(true)
  })
  it('bounds cycles, indirect recursion and empty nested loops', () => {
    expect(
      playPy(`while robot.path_clear():
    robot.turn_left()
    robot.turn_right()`).error,
    ).toBe('stuck')
    expect(
      playPy(`def jump(p):
    skip(p)
def skip(p):
    jump(2)
jump(1)`).error,
    ).toBe('recursion')
    const result = playPy(`for i in range(99):
    for i in range(99):
        pass`)
    expect(result.error).toBe('limit')
    expect(result.frames).toHaveLength(512)
  })
})

describe('safe Python subset', () => {
  it('renders Python, maps original blocks and round trips through the interpreter', () => {
    const code = `def go(p):
    global counter
    for i in range(p):
        robot.move_forward()
        counter += 1
go(2)`
    const program = parsePython(code)
    expect(size(program)).toBe(5)
    const emitted = toPython(program)
    expect(emitted.code).toBe(code)
    expect(emitted.lines.get(program[0].body![0].body![0])).toBe(4)
    expect(play(parsePython(emitted.code))).toEqual(play(program))
    expect(play(program).win).toBe(true)
  })
  it('handles comments and empty branch bodies', () => {
    const code = 'if not counter < -3:\n    pass\nelse:\n    robot.turn_left()'
    expect(toPython(parsePython('# start\n' + code + ' # comment')).code).toBe(code)
  })
  it.each([
    'import os',
    'robot.__class__()',
    'robot.move_forward();run()',
    'for i in range(100):\n    pass',
    'if robot.look():\n    pass',
    'robot.move_forward("no")',
    'x = 0',
    'jump(p)',
    'if robot.on_switch():',
    'if robot.on_switch():\n   robot.activate()',
    'exec("pass")',
    'def class(p):\n    pass',
    'while True:\n    pass',
    'counter = -1',
    ' '.repeat(401) + 'x',
  ])('rejects unsupported code %s', (source) => {
    expect(() => parsePython(source)).toThrow(/Line 1|Line 2/)
    expect(() => parsePython(source, 'ru')).toThrow(/Строка/)
  })
  it('enforces nesting and permissions in inactive branches', () => {
    const levels = Array.from({ length: 9 }, (_, i) => '    '.repeat(i) + 'if robot.on_station():')
    expect(() => parsePython(levels.join('\n'))).toThrow(/deep/)
    expect(() => parsePython('if robot.on_station():\n    robot.recharge()', 'en', ['if'])).toThrow(/Line 2/)
  })
})

describe('local files', () => {
  it('round trips levels and program blocks', () => {
    const steps = parsePython('while not (robot.at_goal()):\n    robot.move_forward()')
    expect(parseBoard(JSON.stringify(board))).toEqual(board)
    expect(parseProgram(JSON.stringify(steps))).toEqual(steps)
    expect(explain('door', 'ru')).toContain('дверь')
  })
  it.each([
    { grid: ['..', '...'] },
    { grid: ['.s.'] },
    { grid: ['#..'] },
    { grid: ['D..'] },
    { grid: [] },
    { grid: ['.'.repeat(13)] },
    { start: { x: 0, y: 0, dir: 4 } },
    { goal: { x: 3, y: 0 } },
    { energy: 0 },
    { energy: 0.1 },
    { allowed: ['jump'] },
    { allowed: [] },
    { allowed: ['move'], required: ['set'] },
    { extra: 'bad' },
    { activateAll: 'yes' },
    { counterGoal: 2.5 },
  ])('rejects invalid boards %o', (patch) => {
    expect(() => parseBoard(JSON.stringify({ ...board, ...patch }))).toThrow(/level/)
  })
  it.each([
    'x',
    'null',
    '[{"op":"move","__proto__":{}}]',
    '[{"op":"left","body":[]}]',
    '[{"op":"move","else":[]}]',
    '[{"op":"set","n":"p"}]',
    '[{"op":"repeat","n":0}]',
    '[{"op":"if","cond":{"sensor":"all"}}]',
    '[{"op":"define","name":"not"}]',
    JSON.stringify(Array(129).fill({ op: 'left' })),
  ])('rejects invalid program data', (text) => {
    expect(() => parseProgram(text)).toThrow()
  })
})
