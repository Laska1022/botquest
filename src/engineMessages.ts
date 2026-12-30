import type { Board, Lang, Result } from './types'

const en = {
  wall: 'BIKO reached a wall. Which way could it turn?',
  door: 'A door is in the way! Face it and open it first.',
  locked: 'The door needs power. Turn on every switch first.',
  noDoor: 'Stand one step away and face a closed door.',
  noCrystal: 'Try collecting while standing on a crystal.',
  noSwitch: 'Stand on an unlit switch to turn it on.',
  noStation: 'Stand on a charging station to recharge.',
  energy: 'Each step costs one energy. Visit a charger on the way.',
  limit: 'BIKO needs a rest. Will your loop ever stop?',
  stuck: 'This loop keeps coming back to the same place. Can you change its test or steps?',
  recursion: 'This function calls itself. Try using a loop instead.',
  depth: 'Too many groups inside groups. Try using fewer layers.',
  name: 'Give each function a different short name using English letters.',
  missing: 'Create a function with the same name before calling it.',
  counter: 'That number grew too big. Try fewer repeats.',
  goal: 'Compare where BIKO stopped with the goal.',
  crystals: 'Collect the remaining crystals before finishing.',
  switches: 'Turn on the remaining switches before finishing.',
  count: 'Check the counter. Does it match the target?',
  required: 'Try the special commands in the mission goal.',
  allowed: 'One of these blocks is unavailable here. Try a block from the menu.',
  length: 'This program is long. Can you shorten it with a loop?',
  board: 'This level file is missing a piece or has invalid data. Try another level.',
  program: 'Check the steps and numbers in your program.',
  parameter: 'Use p inside a function. Elsewhere, choose a number.',
}
const ru: typeof en = {
  wall: 'Перед БИКО стена. Куда можно повернуть?',
  door: 'На пути дверь! Встань лицом к ней и открой её.',
  locked: 'Дверь без питания. Сначала включи все выключатели.',
  noDoor: 'Встань в одном шаге от закрытой двери лицом к ней.',
  noCrystal: 'Чтобы собрать кристалл, встань на него.',
  noSwitch: 'Встань на выключатель, который ещё не горит.',
  noStation: 'Чтобы зарядиться, встань на станцию.',
  energy: 'Каждый шаг стоит одну единицу энергии. Загляни на станцию по пути.',
  limit: 'БИКО пора отдохнуть. Закончится ли цикл?',
  stuck: 'Цикл возвращается в ту же точку. Попробуй изменить условие или шаги.',
  recursion: 'Функция вызывает сама себя. Попробуй использовать цикл.',
  depth: 'Слишком много уровней. Попробуй разделить программу на части.',
  name: 'Дай каждой функции своё короткое имя из английских букв.',
  missing: 'Перед вызовом создай функцию с таким же именем.',
  counter: 'Число стало слишком большим. Попробуй меньше повторений.',
  goal: 'Сравни место остановки БИКО со звездой.',
  crystals: 'Собери оставшиеся кристаллы до финиша.',
  switches: 'Включи оставшиеся выключатели до финиша.',
  count: 'Проверь счётчик. В нём нужное число?',
  required: 'Попробуй особые команды из цели задания.',
  allowed: 'Одна из команд здесь недоступна. Выбери команду из меню.',
  length: 'Длинная программа! Можно ли сократить её с помощью цикла?',
  board: 'В файле уровня не хватает данных или есть ошибка. Попробуй другой уровень.',
  program: 'Проверь шаги и числа в программе.',
  parameter: 'Используй p только внутри функции. В других местах выбери число.',
}

export type Problem = keyof typeof en

export function explain(error: string, lang: Lang = 'en'): string {
  const messages = lang === 'ru' ? ru : en
  return Object.hasOwn(messages, error) ? messages[error as Problem] : messages.program
}

export function explainStop(error: string, lang: Lang, board: Board, result: Result): string {
  const ru = lang === 'ru'
  const { state, frames } = result
  if (error === 'energy' && state.energy === 0 && state.grid[state.y][state.x] === 'E' && board.allowed.includes('charge'))
    return ru ? 'БИКО уже на станции. Добавь команду «Зарядиться» перед следующим шагом.' : 'BIKO is on the charger. Use Recharge before the next step.'
  if (error !== 'goal') return explain(error, lang)
  const { goal, start } = board
  const passed = frames.some(({ state: f }) => f.x === goal.x && f.y === goal.y)
  if (passed && (state.x !== goal.x || state.y !== goal.y))
    return ru ? 'БИКО проехал звезду. Проверь команды после неё и убери лишний шаг.' : 'BIKO passed the star. Check the commands after it and remove the extra step.'
  const dx = goal.x - state.x
  const dy = goal.y - state.y
  const forwardX = [0, 1, 0, -1][state.dir]
  const forwardY = [-1, 0, 1, 0][state.dir]
  const distance = dx * forwardX + dy * forwardY
  const direct = dx === distance * forwardX && dy === distance * forwardY
  if ((goal.x !== start.x || goal.y !== start.y) && direct && distance > 0 && state.energy >= distance &&
      board.allowed.includes('move') && Array.from({ length: distance }, (_, i) =>
        state.grid[state.y + (i + 1) * forwardY][state.x + (i + 1) * forwardX]
      ).every(tile => tile !== '#' && tile !== 'D')) {
    if (distance === 1)
      return ru ? 'До звезды один шаг. Добавь «Вперёд».' : 'BIKO stopped before the goal. The star is one step ahead. Add Forward.'
    return ru ? 'БИКО не доехал до звезды. Сколько шагов ещё нужно?' : 'BIKO stopped before the goal. How many more steps are needed?'
  }
  return explain(error, lang)
}

const tiles: Record<string, [string, string]> = {
  '#': ['rock', 'камень'], C: ['crystal', 'кристалл'], D: ['closed door', 'закрытая дверь'],
  E: ['charger', 'зарядка'], S: ['switch off', 'выключатель выключен'], s: ['switch on', 'выключатель включён'],
}
export function describeTiles(grid: string[], lang: Lang): string {
  const ru = lang === 'ru'
  const items: string[] = []
  grid.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const entry = tiles[row[x]]
      if (entry) items.push(entry[ru ? 1 : 0] + ' (' + (x + 1) + ', ' + (y + 1) + ')')
    }
  })
  return '. ' + grid[0].length + ' × ' + grid.length +
    (ru ? '. Столбец и строка от верхнего левого угла. ' : '. Column and row from the top left. ') + items.join('. ')
}
