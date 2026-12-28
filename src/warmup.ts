import { seq, tr } from './campaign/recipes'
import type { Block, Level, Local, Op, Program } from './types'
import { size } from './engine'

type Lesson = {
  skill: Local
  tip: Local
  map: string[]
  tools: Op[]
  solution: Program
  required?: Op
  energy?: number
  counterGoal?: number
}

const step: Block = { op: 'move' }
// Intentionally tiny versions of the skills in the story. Indices are session-only.
const lessons: Lesson[] = [
  {
    skill: tr('Take two steps', 'Сделай два шага'),
    tip: tr('Count the two tiles in front of BIKO.', 'Сосчитай две клетки впереди БИКО.'),
    map: ['@.*'],
    tools: [],
    solution: seq('FF'),
  },
  {
    skill: tr('Turn a corner', 'Поверни за угол'),
    tip: tr('Step forward, turn left, then take another step.', 'Шагни, поверни налево и снова шагни.'),
    map: ['#*', '@.'],
    tools: ['left', 'right'],
    solution: seq('FLF'),
  },
  {
    skill: tr('Pick up a gem', 'Подбери кристалл'),
    tip: tr(
      'Step onto the gem first. Collect before you leave the tile.',
      'Сначала встань на кристалл. Собери его до следующего шага.',
    ),
    map: ['@C*'],
    tools: ['collect'],
    solution: seq('FCF'),
  },
  {
    skill: tr('Open a gate', 'Открой ворота'),
    tip: tr(
      'Activate the switch under you. Open the door in front of you.',
      'Включи кнопку под собой. Открой дверь перед собой.',
    ),
    map: ['@SD*'],
    tools: ['activate', 'open'],
    solution: seq('FSDFF'),
  },
  {
    skill: tr('Refill the battery', 'Заряди батарею'),
    tip: tr(
      'One step to the charger. Charge before you take another step.',
      'До станции один шаг. Зарядись перед следующим шагом.',
    ),
    map: ['@E*'],
    tools: ['charge'],
    energy: 1,
    solution: seq('FEF'),
  },
  {
    skill: tr('Repeat a step', 'Повтори шаг'),
    tip: tr(
      'Put Forward inside Repeat. Set the number to three.',
      'Помести «Вперёд» в повтор. Выбери число три.',
    ),
    map: ['@..*'],
    tools: ['repeat'],
    required: 'repeat',
    solution: [{ op: 'repeat', n: 3, body: [step] }],
  },
  {
    skill: tr('Stop at the star', 'Остановись на звезде'),
    tip: tr(
      'Move forward while the path is clear. The rock will stop the loop.',
      'Иди вперёд, пока путь свободен. Камень остановит цикл.',
    ),
    map: ['@.*#'],
    tools: ['while'],
    required: 'while',
    solution: [{ op: 'while', cond: { sensor: 'clear' }, body: [step] }],
  },
  {
    skill: tr('Test for a gem', 'Найди кристалл датчиком'),
    tip: tr(
      'After moving, check for a crystal. Put Collect inside If.',
      'Сделай шаг и проверь наличие кристалла. Помести «Собрать» внутрь «Если».',
    ),
    map: ['@C*'],
    tools: ['if', 'collect'],
    required: 'if',
    solution: seq('F', { op: 'if', cond: { sensor: 'crystal' }, body: seq('C') }, 'F'),
  },
  {
    skill: tr('Count one step', 'Сосчитай шаг'),
    tip: tr('Move forward and add one to the counter.', 'Шагни и прибавь единицу к счётчику.'),
    map: ['@*'],
    tools: ['set', 'add'],
    required: 'add',
    counterGoal: 1,
    solution: seq('F', { op: 'add', n: 1 }),
  },
  {
    skill: tr('Call a function', 'Вызови функцию'),
    tip: tr(
      'Put two steps in the function. Call it using the same name.',
      'Вложи два шага в функцию и вызови её по имени.',
    ),
    map: ['@.*'],
    tools: ['define', 'call'],
    required: 'call',
    solution: seq({ op: 'define', name: 'go', body: seq('FF') }, { op: 'call', name: 'go', n: 1 }),
  },
]
export function warmupLevel(i: number): Level {
  const q = lessons[i]
  const locate = (mark: string) => {
    const y = q.map.findIndex((row) => row.includes(mark))
    return { x: q.map[y].indexOf(mark), y }
  }
  // Pad compact puzzles so the scene keeps its normal tile and robot proportions.
  const grid = ['.....', ...q.map.map((row) => row.replace(/[@*]/g, '.').padEnd(5, '.')), '.....']
  const goal = locate('*'),
    start = locate('@')
  return {
    id: 'warmup-' + (i + 1) + '-1',
    world: i + 1,
    index: 1,
    grid,
    goal: { ...goal, y: goal.y + 1 },
    start: { ...start, y: start.y + 1, dir: 1 },
    allowed: ['move', ...q.tools],
    required: q.required ? [q.required] : undefined,
    energy: q.energy ?? 20,
    counterGoal: q.counterGoal,
    collectAll: q.tools.includes('collect'),
    activateAll: q.tools.includes('activate'),
    title: q.skill,
    concept: q.skill,
    objective: q.skill,
    solution: q.solution,
    target: size(q.solution),
    hints: [
      q.skill,
      q.tip,
      tr('Try this command.', 'Попробуй эту команду.'),
      tr('Try the first part.', 'Попробуй начало программы.'),
    ],
  }
}

const byError: Readonly<Record<string, number>> = {
  wall: 1,
  noCrystal: 2,
  crystals: 2,
  door: 3,
  locked: 3,
  noDoor: 3,
  switches: 3,
  noSwitch: 3,
  energy: 4,
  noStation: 4,
  length: 5,
  stuck: 6,
  limit: 6,
  count: 8,
  counter: 8,
  missing: 9,
  recursion: 9,
  name: 9,
  parameter: 9,
}
const byCommand: Partial<Record<Op, number>> = {
  left: 1,
  right: 1,
  collect: 2,
  activate: 3,
  open: 3,
  charge: 4,
  repeat: 5,
  while: 6,
  until: 6,
  if: 7,
  set: 8,
  add: 8,
  sub: 8,
  call: 9,
  define: 9,
}
export function pickWarmup(level: Level, error: string, next?: Op) {
  const need = error === 'required' ? level.required?.[0] : next
  return byError[error] ?? (need === undefined ? undefined : byCommand[need]) ?? 0
}
