import type { Block, Local, Mode, Program } from '../types'
import { tr } from './recipes'

type Topic = { concept: Local; explanation: Local }
function topic(name: string, nameRu: string, en: string, ru: string): Topic {
  return { concept: tr(name, nameRu), explanation: tr(en, ru) }
}

const forward = topic(
  'Instructions',
  'Команды',
  'One Forward block moves BIKO one tile. Tap it once for each tile.',
  'Одна команда «Вперёд» — одна клетка. Нажми по разу за каждую клетку.',
)
const turn = topic(
  'Turns',
  'Повороты',
  'A turn changes the way BIKO faces. Add Forward after it to move.',
  'Поворот меняет направление БИКО. После поворота добавь «Вперёд».',
)
const order = topic(
  'Sequences',
  'Порядок команд',
  'Trace the path with your finger. Add the moves and turns in that order.',
  'Пройди путь пальцем. Добавь шаги и повороты в том же порядке.',
)
const repeat = topic(
  'Repeats',
  'Повторы',
  'Find the part that happens again. Put it inside Repeat and choose how many times.',
  'Найди повторяющуюся часть. Помести её в блок «Повтори» и выбери число.',
)
const double = topic(
  'Two turns',
  'Два поворота',
  'Two turns in the same direction make BIKO face the other way.',
  'Два поворота в одну сторону развернут БИКО назад.',
)
const collect = topic(
  'Collecting',
  'Сбор камней',
  'Stop on a crystal, then use Collect. Walking over one leaves it there.',
  'Встань на клетку с кристаллом и выбери «Собрать». Сам он не поднимется.',
)
const press = topic(
  'Switches',
  'Кнопки',
  'Use Activate while BIKO stands on the switch. Find every switch.',
  'Когда БИКО встанет на кнопку, выбери «Включить». Найди все кнопки.',
)
const gate = topic(
  'Doors',
  'Двери',
  'Press every switch first. Face the door, use Open, then move through.',
  'Сначала нажми все кнопки. Встань перед дверью, выбери «Открыть» и иди вперёд.',
)
const battery = topic(
  'Energy',
  'Энергия',
  'Each step costs one energy. Use Recharge on the station before leaving it.',
  'Шаг тратит единицу энергии. На станции выбери «Зарядить», прежде чем идти дальше.',
)
const clear = topic(
  'Path sensor',
  'Датчик пути',
  'Put Forward inside If clear ahead. BIKO will skip the move at the edge or a rock.',
  'Помести шаг в блок «Если путь свободен». У края или камня БИКО пропустит шаг.',
)
const rock = topic(
  'Obstacle sensor',
  'Датчик преград',
  'Test for an obstacle before moving. Turn only when the way is blocked.',
  'Проверь путь перед шагом. Поворачивай только перед преградой.',
)
const gem = topic(
  'Crystal sensor',
  'Датчик кристаллов',
  'Move, then check for a crystal under BIKO. Collect only inside that If.',
  'Сделай шаг и проверь, есть ли под БИКО кристалл. Собирай внутри блока «Если».',
)
const button = topic(
  'Switch sensor',
  'Датчик кнопок',
  'Check the tile after each step. If there is a switch, activate it.',
  'После шага проверь клетку. Если на ней кнопка, включи её.',
)
const low = topic(
  'Energy sensor',
  'Датчик энергии',
  'Low means two energy or less. Plan to be on a station when you test it.',
  'Мало энергии — это две единицы или меньше. В этот момент нужно быть на станции.',
)
const branch = topic(
  'If and else',
  'Если и иначе',
  'Choose two paths. Put one action in If and the other in Else. BIKO takes just one.',
  'Помести одно действие в «Если», а другое — в «Иначе». БИКО выполнит одно из двух.',
)
const both = topic(
  'Both tests',
  'Условие «И»',
  'With AND, both tests must be true. What must BIKO see before acting?',
  'Для «И» нужны два верных условия. Что БИКО должен увидеть перед действием?',
)
const either = topic(
  'Either test',
  'Условие «ИЛИ»',
  'With OR, just one test needs to be true. What two signals can BIKO look for?',
  'Для «ИЛИ» хватит одного верного условия. Какие два сигнала можно проверить?',
)
const reverse = topic(
  'Reverse a test',
  'Условие «НЕ»',
  'NOT flips a test. If NOT clear means BIKO sees something blocking the way.',
  '«НЕ» меняет условие на обратное. Если путь НЕ свободен, впереди преграда.',
)
const nested = topic(
  'Tests inside tests',
  'Вложенные условия',
  'Try a second If inside the first choice. A door blocks the way too.',
  'Помести ещё один блок «Если» внутри первого выбора. Дверь тоже закрывает путь.',
)
const whileLoop = topic(
  'While',
  'Цикл «Пока»',
  'While tests before every turn of the loop. Keep moving while the path is clear.',
  '«Пока» проверяет условие перед каждым повтором. Шагай, пока путь свободен.',
)
const until = topic(
  'Repeat until',
  'Повтор до цели',
  'Pick a stop signal. Until checks it before each round and stops when it is true.',
  'Выбери сигнал остановки. «До цели» повторяет действия, пока не увидит сигнал.',
)
const inside = topic(
  'Nested loops',
  'Цикл в цикле',
  'Use an inner loop for one side of the path. The outer loop repeats sides and turns.',
  'Внутренний цикл проходит одну сторону пути. Внешний повторяет стороны и повороты.',
)
const stop = topic(
  'Safe loops',
  'Остановка цикла',
  'If nothing changes, a loop gets stuck. Make progress in every branch.',
  'Если ничего не меняется, цикл застрянет. В каждой ветке нужен шаг или поворот.',
)
const set = topic(
  'Memory',
  'Память',
  'The counter is a box for one number. Use Set to put a new number in it.',
  'Счётчик — коробка для одного числа. Блок «Задать» кладёт в неё новое число.',
)
const add = topic(
  'Counting up',
  'Счёт вперёд',
  'Use Add inside the loop. Decide whether to count every step or just the pickups.',
  'Вставь «Прибавить» в цикл. Что считаем — каждый шаг или только находки?',
)
const sub = topic(
  'Counting down',
  'Обратный счёт',
  'Start with a bigger number. Use Subtract to count how many are left.',
  'Начни с большего числа. Блок «Вычесть» поможет узнать, сколько осталось.',
)
const compare = topic(
  'Comparisons',
  'Сравнение',
  'Test the counter with =, < or >. Change it inside a loop so the test can change too.',
  'Сравни счётчик с числом через =, < или >. Меняй число внутри цикла.',
)
const define = topic(
  'Functions',
  'Функции',
  'Define a name for a group of moves. Use Call with that name each time you need them.',
  'Дай имя группе шагов в блоке «Создать». Повторяй их блоком «Вызов» с тем же именем.',
)
const parameter = topic(
  'Parameters',
  'Параметры',
  'Inside a function, use p as the repeat count. Each Call gives p a number.',
  'В функции укажи p как число повторов. При каждом вызове задай число для p.',
)
const split = topic(
  'Decomposition',
  'Разделение задач',
  'Make one small function for a part of the trip, then combine calls to finish the route.',
  'Придумай функцию для части пути. Соедини вызовы, чтобы пройти весь путь.',
)
const debug = topic(
  'Debugging',
  'Отладка',
  'Try one step at a time. Change the first block that sends BIKO off your path.',
  'Запускай по одному шагу. Замени первый блок, который уводит БИКО с пути.',
)
const logic = topic(
  'Debug a test',
  'Проверка условий',
  'Predict which choice BIKO should make. Check if a test has been flipped.',
  'Угадай, что выберет БИКО. Проверь, не перевёрнуто ли условие.',
)
const optimize = topic(
  'Fewer blocks',
  'Меньше блоков',
  'Solve one part first. Then look for moves that can share a loop or a function.',
  'Реши одну часть. Потом найди шаги, которые можно объединить в цикл или функцию.',
)

function learn(world: number, index: number, route: string, mode: Mode, solution: Program): Topic {
  const has = (op: Block['op']) => solution.some((b) => b.op === op)
  const simpler = (mode === 'explorer' && world >= 4) || (mode === 'adventurer' && world >= 7)
  if (world === 9) return !simpler && [8, 9, 10, 15].includes(index) ? logic : debug
  if (simpler) {
    if (route.includes('D')) return gate
    if (route.includes('E')) return battery
    if (has('repeat')) return repeat
    if (route.includes('S')) return mode === 'explorer' ? press : button
    if (route.includes('C')) return mode === 'explorer' ? collect : gem
    return order
  }
  switch (world) {
    case 1:
      return index === 1 ? forward : index <= 4 ? turn : index === 5 ? double : order
    case 2:
      return [
        collect,
        collect,
        collect,
        press,
        press,
        gate,
        gate,
        gate,
        battery,
        battery,
        battery,
        gate,
        gate,
        battery,
        gate,
      ][index - 1]
    case 3:
      return repeat
    case 4:
      return [clear, clear, rock, rock, gem, gem, button, button, low, low, gem, button, button, rock, rock][
        index - 1
      ]
    case 5:
      return index < 5 ? branch : index < 7 ? both : index < 9 ? either : index < 11 ? reverse : nested
    case 6:
      return index < 4
        ? whileLoop
        : index < 8
          ? until
          : index < 11
            ? inside
            : index < 13
              ? stop
              : index === 14
                ? inside
                : until
    case 7:
      return index === 1
        ? set
        : index <= 3
          ? add
          : index <= 5
            ? sub
            : index === 9 || index === 12
              ? add
              : compare
    case 8:
      return index <= 3 ? define : index <= 9 ? parameter : split
    default:
      return optimize
  }
}

const focus: Record<string, Local> = {
  E: tr('Spot the station. How many steps to reach it?', 'Найди станцию. Сколько до неё шагов?'),
  C: tr('Find the crystals on the way to the star.', 'Найди кристаллы на пути к звезде.'),
  S: tr('Look for the switches before the star.', 'Найди кнопки на пути к звезде.'),
  D: tr('Where can BIKO stand facing the door?', 'Где БИКО может встать лицом к двери?'),
  '#': tr('Look for the rock ahead. Where can BIKO turn?', 'Найди камень на пути. Где БИКО может повернуть?'),
  L: tr('Which way is left for BIKO?', 'Где левая сторона у БИКО?'),
  R: tr('Which way is right for BIKO?', 'Где правая сторона у БИКО?'),
  F: tr('Count the tiles from BIKO to the star.', 'Посчитай клетки от БИКО до звезды.'),
}
const destination = tr('Guide BIKO to the star!', 'Приведи БИКО к звезде!')
function objective(route: string, debugging: boolean, final: boolean): Local {
  if (final) return tr('Repair the ship and launch!', 'Почини корабль и взлетай!')
  if (debugging) return tr('Fix the program and reach the star!', 'Исправь программу и иди к звезде!')
  if (route.includes('C') && route.includes('S'))
    return tr(
      'Get all crystals, light the switches and reach the star!',
      'Собери кристаллы, включи кнопки и иди к звезде!',
    )
  if (route.includes('C'))
    return tr('Collect all crystals and reach the star!', 'Собери кристаллы и иди к звезде!')
  if (route.includes('S'))
    return tr('Activate all switches and reach the star!', 'Включи все кнопки и иди к звезде!')
  if (route.includes('E')) return tr('Power up and reach the star!', 'Зарядись и иди к звезде!')
  if (route.includes('D')) return tr('Open the way to the star!', 'Открой путь к звезде!')
  return destination
}

const earlyReading = new Map<Topic, Local>([
  [forward, tr('One tap. One step.', 'Один раз нажми — один шаг.')],
  [turn, tr('Turn. Then take a step.', 'Поверни. Потом сделай шаг.')],
  [double, tr('Turn twice to look back.', 'Поверни два раза, чтобы смотреть назад.')],
  [order, tr('Draw the path with your finger.', 'Покажи путь пальцем.')],
  [collect, tr('Stand on a crystal. Tap Collect.', 'Встань на кристалл. Нажми «Собрать».')],
  [press, tr('Stand on a switch. Tap Activate.', 'Встань на кнопку. Нажми «Включить».')],
  [
    gate,
    tr('Light all switches. Face the door. Tap Open.', 'Включи все кнопки. Перед дверью нажми «Открыть».'),
  ],
  [battery, tr('At a battery, tap Recharge.', 'У батареи нажми «Зарядить».')],
  [repeat, tr('Put steps inside Repeat. Pick a number.', 'Вложи шаги в «Повтори». Выбери число.')],
  [debug, tr('Try one step. Fix the first mix-up.', 'Пробуй по шагу. Исправь первую ошибку.')],
])

export function lesson(
  world: number,
  index: number,
  route: string,
  mode: Mode,
  solution: Program,
  isFinal: boolean,
) {
  const skill = learn(world, index, route, mode, solution)
  const concept = skill.concept
  const explanation = mode === 'explorer' ? (earlyReading.get(skill) ?? skill.explanation) : skill.explanation
  const marker = route.match(/[CESD]/)?.[0] ?? route.match(/[#LR]/)?.[0] ?? 'F'
  const clue =
    world === 9
      ? tr(
          'Compare this block with the one in the broken program.',
          'Сравни этот блок с блоком в программе с ошибкой.',
        )
      : mode === 'explorer'
        ? tr('Try this one.', 'Попробуй этот блок.')
        : mode === 'engineer'
          ? tr(
              'Predict the effect of this block, then step through it.',
              'Предскажи результат блока и проверь его по шагам.',
            )
          : tr('Try this block next. What will BIKO do?', 'Попробуй этот блок. Что сделает БИКО?')
  return {
    concept,
    objective: objective(route, world === 9, isFinal),
    hints: [
      focus[marker],
      explanation,
      clue,
      tr('Here is the first part. Can you finish it?', 'Вот начало. Попробуешь закончить?'),
    ],
  }
}
