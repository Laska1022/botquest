import type { Level, Local, Mode } from '../types'
import { tr } from './recipes'

const plural = new Intl.PluralRules('ru')
export function blockCount(n: number) {
  const form = plural.select(n)
  return n + ' ' + (form === 'one' ? 'блок' : form === 'few' ? 'блока' : 'блоков')
}

type Stage = 'tutorial' | 'guided' | 'practice' | 'challenge' | 'review'
const labels: Record<Stage, Local> = {
  tutorial: tr('New skill', 'Новый навык'),
  guided: tr('Try it together', 'Попробуем вместе'),
  practice: tr('Your turn', 'Твоя очередь'),
  challenge: tr('Challenge', 'Испытание'),
  review: tr('Show what you know', 'Проверка знаний'),
}

// An introduction and a follow-up task each time a sensor, control
// structure, or way of recording information is introduced.
const introductions: number[][] = [
  [1, 2, 5],
  [1, 4, 6, 9],
  [1, 3],
  [1, 3, 5, 7, 9],
  [1, 5, 7, 9, 11],
  [1, 4, 8, 11],
  [1, 2, 4, 6],
  [1, 4, 10],
  [1, 8],
  [1],
]

function stage(level: Level, mode: Mode): Stage {
  const { world, index, id } = level
  if (id !== `${world}-${index}`) return 'practice'
  if (index === 15) return 'review'
  if (index === 14) return 'challenge'
  if (
    world !== 9 &&
    world !== 10 &&
    ((mode === 'explorer' && world >= 4) || (mode === 'adventurer' && world >= 7))
  ) {
    return index === 1 ? 'guided' : 'practice'
  }
  const starts = introductions[world - 1]
  return starts.includes(index) ? 'tutorial' : starts.includes(index - 1) ? 'guided' : 'practice'
}

function prediction(level: Level, mode: Mode, kind: Stage): Local {
  const { index, world } = level
  if (kind === 'challenge')
    return mode === 'explorer'
      ? tr('Point to each turn before you start.', 'Покажи все повороты до старта.')
      : tr(
          `Can you finish in ${level.target} blocks or fewer?`,
          `Справишься за ${blockCount(level.target)} или меньше?`,
        )
  if (kind === 'review')
    return world === 10
      ? tr(
          'Trace your launch route. Did you visit every part?',
          'Пройди путь до ракеты пальцем. Все детали на месте?',
        )
      : tr(
          'Teach BIKO your plan. What does each block do?',
          'Объясни БИКО свой план. Что делает каждый блок?',
        )
  if (world === 9)
    return index >= 8 && mode === 'engineer'
      ? tr(
          'Pause at the first strange decision. What rule should change?',
          'Остановись на первом странном решении. Какое правило нужно изменить?',
        )
      : tr('Try one step. Did BIKO do what you expected?', 'Сделай один шаг. БИКО сделал то, что ты ожидал?')
  if (world === 10 && mode !== 'explorer')
    return tr(
      'Pick one part to shorten. Test it before adding the rest.',
      'Сократи одну часть программы. Проверь её, а потом добавь остальные.',
    )
  if ((world >= 4 && mode === 'explorer') || (world >= 7 && mode === 'adventurer')) {
    if (level.activateAll)
      return tr('Point to every switch. Which one is closest?', 'Покажи все кнопки. Какая ближе?')
    if (level.collectAll)
      return tr('Trace a path through every crystal.', 'Проведи пальцем путь через все кристаллы.')
    if (level.grid.some((row) => row.includes('E')))
      return tr('Can BIKO reach the station? Count the steps.', 'БИКО дойдёт до станции? Посчитай шаги.')
    return tr('Show the first turn with your hand.', 'Покажи рукой первый поворот.')
  }
  switch (world) {
    case 1:
      if (index === 1)
        return tr(
          'Tap Forward. Try one step. How far did BIKO go?',
          'Нажми «Вперёд». Сделай шаг. Как далеко ушёл БИКО?',
        )
      if (index === 5)
        return tr(
          'Try two turns the same way. Where is BIKO facing?',
          'Поверни дважды в одну сторону. Куда смотрит БИКО?',
        )
      return tr('Turn once. Did BIKO change tiles?', 'Поверни один раз. БИКО сменил клетку?')
    case 2:
      if (index <= 3)
        return tr('Stand on a crystal. What can you do here?', 'Встань на кристалл. Что здесь можно сделать?')
      if (index <= 5) return tr('Activate a switch. What changed?', 'Включи кнопку. Что изменилось?')
      if (index <= 8 || !level.grid.some((row) => row.includes('E')))
        return tr('Face the door. Is BIKO ready to open it?', 'Встань перед дверью. Пора ли её открывать?')
      return tr('Watch the battery. When does it fill up?', 'Следи за батареей. Когда она наполняется?')
    case 3:
      return index <= 3
        ? tr(
            'Put a move inside Repeat. How many moves will BIKO make?',
            'Вставь шаг в блок «Повтори». Сколько шагов сделает БИКО?',
          )
        : tr(
            'Point to the first pattern. Where does the next one begin?',
            'Покажи первый узор. Где начинается следующий?',
          )
    case 4:
      if (index <= 4)
        return tr(
          'Try a path check. What should happen at a rock?',
          'Проверь путь. Что нужно сделать у камня?',
        )
      if (index <= 8)
        return tr(
          'Look down after each step. Is there something under BIKO?',
          'Смотри вниз после каждого шага. Что под БИКО?',
        )
      return tr(
        'Check the battery after a move. Does BIKO need energy yet?',
        'Проверь батарею после шага. БИКО уже нужна энергия?',
      )
    case 5:
      if (index <= 4)
        return tr(
          'Choose an action for Yes and one for No. Which will run?',
          'Выбери действия для «да» и для «нет». Какое выполнится?',
        )
      if (index <= 8)
        return tr(
          'Test two things. Do you need both, or is one enough?',
          'Проверь два условия. Нужны оба или хватит одного?',
        )
      return tr(
        'Flip a test with NOT. Predict the new choice.',
        'Измени условие с помощью «НЕ». Угадай новый выбор.',
      )
    case 6:
      if (index <= 3)
        return tr(
          'Follow the path. Where will the loop first stop?',
          'Проследи путь. Где цикл впервые остановится?',
        )
      if (index <= 7)
        return tr('Pick a stop signal. Can BIKO reach it?', 'Выбери сигнал остановки. Сможет БИКО его найти?')
      if (index <= 10)
        return tr(
          'Watch one inner loop. Which part will repeat?',
          'Посмотри на внутренний цикл. Что повторится?',
        )
      return tr('Try one round. Did anything change?', 'Попробуй один повтор. Что-то изменилось?')
    case 7:
      if (index === 1)
        return tr('Set the counter. Does moving change its value?', 'Задай число. Изменится ли оно при шаге?')
      if (index <= 5)
        return tr('Watch the counter. Guess the next number.', 'Посмотри на счётчик. Угадай следующее число.')
      return tr(
        'Pick a number that changes the next decision.',
        'Найди число, которое изменит следующее решение.',
      )
    case 8:
      if (index < 4)
        return tr(
          'Name a few steps. Try calling your new command twice.',
          'Дай имя нескольким шагам. Попробуй дважды вызвать новую команду.',
        )
      if (index < 10)
        return tr(
          'Call your command with two different numbers. What changes?',
          'Вызови команду с двумя разными числами. Что изменится?',
        )
      return tr(
        'Find a small job to give your helper. Can you reuse it?',
        'Найди дело для помощника. Пригодится ли он ещё раз?',
      )
    default:
      return tr('Try one step. Where will BIKO go?', 'Попробуй сделать шаг. Куда пойдёт БИКО?')
  }
}

export function guide(level: Level, mode: Mode) {
  const kind = stage(level, mode)
  return { kind, label: labels[kind], prompt: prediction(level, mode, kind) }
}
