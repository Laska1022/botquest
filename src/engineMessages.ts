import type { Lang } from './types'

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
  goal: 'BIKO stopped before the goal. Which step comes next?',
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
  goal: 'БИКО ещё не у цели. Какой шаг добавить?',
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
