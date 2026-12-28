import { explain, run } from '../engine'
import { parsePython } from '../python'
import { ops, type Board, type Lang, type Local } from '../types'

const t = (en: string, ru: string): Local => ({ en, ru })
const move = 'robot.move_forward()'

export function route(...grid: string[]): Board {
  return {
    grid,
    start: { x: 0, y: 0, dir: 1 },
    goal: { x: grid[0].length - 1, y: grid.length - 1 },
    energy: 20,
    collectAll: true,
    activateAll: false,
    allowed: ops,
  }
}

export type Exercise = {
  mode: 'word' | 'line' | 'program'
  board: Board
  title: Local
  task: Local
  hints: [Local, Local]
  before: string
  after: string
  example: string
}

// The examples are for teaching and testing. Only the interpreter decides the outcome.
export const exercises: Exercise[] = [
  {
    mode: 'word',
    board: route('..'),
    title: t('First step', 'Первый шаг'),
    task: t('Move BIKO one square to the star.', 'Помоги БИКО сделать один шаг к звезде.'),
    hints: [
      t('The orange arrow shows where BIKO is facing.', 'Оранжевая стрелка показывает, куда смотрит БИКО.'),
      t('The word forward means straight ahead.', 'Слово forward значит «вперёд».'),
    ],
    before: 'robot.',
    after: '()',
    example: 'move_forward',
  },
  {
    mode: 'word',
    board: route('..', '#.'),
    title: t('Round the corner', 'За поворотом'),
    task: t('Turn BIKO between the two steps to reach the star.', 'Между шагами поверни БИКО к звезде.'),
    hints: [
      t(
        'A turn changes the arrow. BIKO stays on the same square.',
        'При повороте стрелка меняет направление. БИКО остаётся на месте.',
      ),
      t(
        'BIKO faces right. A right turn will point down.',
        'БИКО смотрит вправо. После поворота направо стрелка укажет вниз.',
      ),
    ],
    before: move + '\nrobot.',
    after: '()\n' + move,
    example: 'turn_right',
  },
  {
    mode: 'line',
    board: route('.C.'),
    title: t('Crystal cargo', 'Ценный груз'),
    task: t('Pick up the crystal on the way to the star.', 'Подбери кристалл по пути к звезде.'),
    hints: [
      t(
        'BIKO can pick up a crystal only while standing on it.',
        'БИКО может взять кристалл, только когда стоит на нём.',
      ),
      t(
        'Put collect after robot. and add empty parentheses.',
        'После robot. напиши collect и добавь пустые скобки.',
      ),
    ],
    before: move + '\n',
    after: '\n' + move,
    example: 'robot.collect()',
  },
  {
    mode: 'line',
    board: route('.....'),
    title: t('Repeat a step', 'Повторяем шаг'),
    task: t(
      'Write a loop above the indented line. How many steps to the star?',
      'Напиши цикл над строкой с отступом. Сколько шагов до звезды?',
    ),
    hints: [
      t(
        'A for loop repeats the indented lines. Count the gaps between squares.',
        'Цикл for повторяет строки с отступом. Посчитай переходы между клетками.',
      ),
      t(
        'Start with for i in range(2): and change 2 to the number of steps.',
        'Начни с for i in range(2): и замени 2 на число шагов.',
      ),
    ],
    before: '',
    after: '\n    ' + move,
    example: 'for i in range(4):',
  },
  {
    mode: 'program',
    board: route('..#', '#.#', '#..'),
    title: t('Two bends', 'Два поворота'),
    task: t(
      'Steer around the rocks to the star. Try a loop for the two steps down.',
      'Обойди камни и доберись до звезды. Попробуй цикл для двух шагов вниз.',
    ),
    hints: [
      t(
        'Follow the arrow. A turn takes its own line.',
        'Следи за стрелкой. Каждый поворот пиши на отдельной строке.',
      ),
      t(
        'Step, turn right, step twice, turn left, then take one more step.',
        'Шаг, поворот направо, два шага, поворот налево и ещё шаг.',
      ),
    ],
    before: '',
    after: '',
    example: [
      move,
      'robot.turn_right()',
      'for i in range(2):',
      '    ' + move,
      'robot.turn_left()',
      move,
    ].join('\n'),
  },
  {
    mode: 'program',
    board: route('.C.C.'),
    title: t('Crystal scanner', 'Сканер кристаллов'),
    task: t(
      'Collect both crystals and reach the star. Try if to check each square.',
      'Собери оба кристалла и дойди до звезды. Попробуй проверять клетки с помощью if.',
    ),
    hints: [
      t(
        'After each step, if robot.on_crystal(): checks for a crystal under BIKO.',
        'После каждого шага условие if robot.on_crystal(): проверяет, есть ли под БИКО кристалл.',
      ),
      t(
        'Repeat four times. Step and check with if. Indent collect four more spaces under if.',
        'Повтори четыре раза шаг и проверку if. Под if сделай отступ ещё на четыре пробела для команды сбора.',
      ),
    ],
    before: '',
    after: '',
    example: [
      'for i in range(4):',
      '    ' + move,
      '    if robot.on_crystal():',
      '        robot.collect()',
    ].join('\n'),
  },
]

export function checkExercise(exercise: Exercise, answer: string, lang: Lang) {
  const { before, after, board } = exercise
  let program
  try {
    program = parsePython(before + answer + after, lang, board.allowed)
  } catch (error) {
    return { lang, result: undefined, message: (error as Error).message }
  }
  const result = run(board, program)
  return { lang, result, message: result.error ? explain(result.error, lang) : '' }
}
