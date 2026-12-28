import { seq, tr } from './campaign/recipes'
import { size } from './engine'
import type { Level, Block, Op, Local, Program, Sensor } from './types'

type Quest = {
  name: Local
  task: Local
  skill: Local
  story: Local
  hint: Local
  rescued: Local
  layout: string[]
  tools?: Op[]
  required?: Op[]
  solution: Program
  starter?: Program
  energy?: number
  counterGoal?: number
}

const repeat = (n: number | 'p', ...args: Parameters<typeof seq>): Block => ({
  op: 'repeat',
  n,
  body: seq(...args),
})
const sense = (sensor: Sensor, ...args: Parameters<typeof seq>): Block => ({
  op: 'if',
  cond: { sensor },
  body: seq(...args),
})
const walk = (): Block => ({ op: 'while', cond: { sensor: 'clear' }, body: seq('F') })
const call = (n: number): Block => ({ op: 'call', name: 'go', n })
const define = (...args: Parameters<typeof seq>): Block => ({ op: 'define', name: 'go', body: seq(...args) })

// @ marks the east-facing start. The star and all pickups are ordinary engine goals.
export const guardians: Quest[] = [
  {
    name: tr('Coral', 'Коралл'),
    task: tr('Reach the lighthouse', 'Зажги маяк'),
    skill: tr('Two turns', 'Два поворота'),
    story: tr(
      'The tide is rising! Can you light my beacon before the boats come home?',
      'Прилив! Поможешь зажечь мой маяк до возвращения лодок?',
    ),
    hint: tr(
      'Go two tiles east. Turn left for the climb, then right at the top.',
      'Иди на две клетки вправо. Поверни налево, а наверху направо.',
    ),
    rescued: tr(
      'The boats found their way home. You timed both turns!',
      'Лодки вернулись домой. Оба поворота на месте!',
    ),
    layout: ['.#...', '.#..*', '...#.', '@..#.', '.#...'],
    solution: seq('FFLFFRFF'),
  },
  {
    name: tr('Prism', 'Призма'),
    task: tr('Find three gems', 'Собери три камня'),
    skill: tr('Collect on the tile', 'Сбор на клетке'),
    story: tr(
      'My crown lost its jewels. Follow the violet trail and put them back!',
      'Из моей короны выпали камни. Верни их по фиолетовому следу!',
    ),
    hint: tr(
      'Stop on each gem to collect it. Turn right at gem two and left at gem three.',
      'Собирай камни стоя на них. У второго поверни направо, у третьего налево.',
    ),
    rescued: tr(
      'Three gems, three careful stops. My crown shines again!',
      'Три камня, три точные остановки. Корона снова сияет!',
    ),
    layout: ['..##..', '@C.C..', '.#...#', '..#C.*', '......'],
    tools: ['collect'],
    solution: seq('FCFFCRFFCLFF'),
  },
  {
    name: tr('Clover', 'Клевер'),
    task: tr('Climb the branches', 'Поднимись по веткам'),
    skill: tr('Find a pattern', 'Найди узор'),
    story: tr(
      'Three branches broke in the storm. Climb each one the same way to reach my nest.',
      'Буря сломала три ветки. Заберись в моё гнездо, повторяя один маршрут.',
    ),
    hint: tr(
      'One branch goes two tiles right and one up. Face right again before repeating.',
      'Ветка идёт два шага вправо и один вверх. Перед повтором снова смотри вправо.',
    ),
    rescued: tr(
      'The nest is safe. One loop climbed all three branches!',
      'Гнездо спасено. Один цикл провёл тебя по трём веткам!',
    ),
    layout: ['###..#*', '..##...', '.#...##', '@..##..', '...#...'],
    tools: ['repeat'],
    required: ['repeat'],
    solution: seq(repeat(3, 'FFLFR')),
  },
  {
    name: tr('Ripple', 'Волна'),
    task: tr('Gather the pearls', 'Собери жемчужины'),
    skill: tr('Check each tile', 'Проверка клеток'),
    story: tr(
      'The waves scattered my pearls. Use a sensor to check the sand after every step.',
      'Волны унесли жемчужины. После каждого шага проверяй песок датчиком.',
    ),
    hint: tr(
      'Repeat six steps. Inside the loop, move first and collect only if there is a crystal.',
      'Повтори шесть раз. Внутри цикла сделай шаг и собирай, только если есть кристалл.',
    ),
    rescued: tr(
      'Your sensor spotted every pearl, even between the empty shells!',
      'Датчик заметил каждую жемчужину среди пустых ракушек!',
    ),
    layout: ['..#..#*', '.#..#..', '@C.CC..', '...#...'],
    tools: ['collect', 'repeat', 'if'],
    required: ['if'],
    solution: seq(repeat(6, 'F', sense('crystal', 'C')), 'LFF'),
  },
  {
    name: tr('Pixel', 'Пиксель'),
    task: tr('Light the city', 'Включи огни города'),
    skill: tr('Two choices', 'Два варианта'),
    story: tr(
      'The city went dark. Collect crystals and press the switches to relight every street.',
      'Город погас. Собери кристаллы и нажми кнопки, чтобы улицы засияли.',
    ),
    hint: tr(
      'The first four tiles hold a switch or a gem. Check which one, then open the door from the last switch.',
      'На первых четырёх клетках кнопка или камень. Проверь что именно, а стоя на последней кнопке открой дверь.',
    ),
    rescued: tr(
      'Every window is glowing. Your program chose the right action!',
      'Все окна светятся. Программа выбрала верное действие!',
    ),
    layout: ['.#..#..', '.....#.', '@SCCSD*', '..#..##'],
    tools: ['collect', 'activate', 'open', 'repeat', 'if'],
    required: ['if'],
    solution: seq(repeat(4, 'F', { ...sense('crystal', 'C'), else: seq('S') }), 'DFF'),
  },
  {
    name: tr('Echo', 'Эхо'),
    task: tr('Power the cave', 'Заряди пещеру'),
    skill: tr('Stop at a wall', 'Остановка у стены'),
    story: tr(
      'My lamp is fading. You only have three sparks. Walk while the path is clear and recharge at the bend.',
      'Моя лампа гаснет. У тебя три искры. Иди, пока путь свободен, и зарядись на повороте.',
    ),
    hint: tr(
      'The rock stops the first loop at the charger. Recharge, turn left and use the same loop again.',
      'Камень остановит цикл у станции. Зарядись, поверни налево и повтори цикл.',
    ),
    rescued: tr(
      'Your loop stopped just in time. The whole cave is glowing!',
      'Твой цикл вовремя остановился. Пещера светится!',
    ),
    layout: ['#..*.', '..#..', '.#..#', '@..E#', '..##.'],
    energy: 3,
    tools: ['charge', 'while'],
    required: ['while'],
    solution: seq(walk(), 'EL', walk()),
  },
  {
    name: tr('Tally', 'Счётчик'),
    task: tr('Count three samples', 'Сосчитай три образца'),
    skill: tr('Count inside a loop', 'Счёт в цикле'),
    story: tr(
      'I mixed up the samples. Collect every crystal and add one to the counter each time.',
      'Я перепутал образцы. Собери кристаллы и прибавляй единицу за каждую находку.',
    ),
    hint: tr(
      'Start at zero. Put Collect and Add together inside the crystal check. Turn right at the end.',
      'Начни с нуля. В проверку кристалла поставь «Собрать» и «Прибавить». В конце поверни направо.',
    ),
    rescued: tr(
      'Three samples, counted once each. The lab can open again!',
      'Три образца, каждый посчитан один раз. Лаборатория открыта!',
    ),
    layout: ['.#...#.', '@.CC.C.', '..#..#.', '.#..#.*'],
    counterGoal: 3,
    tools: ['set', 'add', 'collect', 'if', 'repeat'],
    required: ['add', 'if'],
    solution: seq(repeat(6, 'F', sense('crystal', 'C', { op: 'add', n: 1 })), 'RFF'),
  },
  {
    name: tr('Cog', 'Шестерёнка'),
    task: tr('Fetch the gears', 'Найди шестерёнки'),
    skill: tr('Reuse a function', 'Вызовы функции'),
    story: tr(
      'My assembly line has three shelves of different lengths. Collect the gear at the end of each shelf.',
      'На конвейере три полки разной длины. Забери шестерёнку с конца каждой полки.',
    ),
    hint: tr(
      'Make a function that walks p tiles, collects and climbs one row. Call it with 2, 3 and 1.',
      'Сделай функцию для p шагов, сбора и подъёма на ряд. Вызови с числами 2, 3 и 1.',
    ),
    rescued: tr(
      'One function fixed three shelves. My gears are spinning again!',
      'Одна функция починила три полки. Шестерёнки снова крутятся!',
    ),
    layout: ['..#.#.*', '..###.C', '.#...C#', '@.C##..', '...#...'],
    tools: ['collect', 'repeat', 'define', 'call'],
    required: ['call'],
    solution: seq(define(repeat('p', 'F'), 'CLFR'), call(2), call(3), call(1)),
  },
  {
    name: tr('Glitch', 'Искорка'),
    task: tr('Fix the airlock', 'Почини шлюз'),
    skill: tr('Debug two mistakes', 'Исправь две ошибки'),
    story: tr(
      'Two commands in my program are wrong. Test the lock and take the crystal to the star.',
      'В моей программе две неверные команды. Проверь замок и отнеси кристалл к звезде.',
    ),
    hint: tr(
      'Stand on the switch before opening the door. Turn left, toward the crystal, after crossing.',
      'Сначала встань на кнопку и нажми её. Пройди через дверь и поверни налево к кристаллу.',
    ),
    rescued: tr(
      'You found the bugs in the lock and the turn. Airlock clear!',
      'Ты нашёл ошибки у замка и на повороте. Шлюз свободен!',
    ),
    layout: ['..#.C*', '..##.#', '@.SD..', '...#..'],
    tools: ['activate', 'open', 'collect', 'repeat'],
    starter: seq('FFDDFFRFFCRF'),
    solution: seq('FFSDFFLFFCRF'),
  },
  {
    name: tr('Sol', 'Сол'),
    task: tr('Restart the sun', 'Верни свет звезде'),
    skill: tr('Combine your skills', 'Всё вместе'),
    story: tr(
      'Our sun needs two crystals and a charge. Open the solar gate and take the light to the launch pad.',
      'Солнцу нужны два кристалла и заряд. Открой ворота и принеси свет на стартовую площадку.',
    ),
    hint: tr(
      'Move two steps to each gem. Recharge on the turn, head north to the switch and open the gate.',
      'До каждого камня два шага. На повороте зарядись, иди вверх до кнопки и открой ворота.',
    ),
    rescued: tr(
      'The sun is awake. Your loop, battery and gate worked together!',
      'Солнце проснулось. Ты справился с циклом, зарядом и воротами!',
    ),
    layout: ['...#.*', '.#..#D', '..#..S', '.#.#..', '@.C.CE'],
    tools: ['activate', 'open', 'charge', 'collect', 'repeat', 'define', 'call', 'if'],
    required: ['repeat'],
    energy: 5,
    solution: seq(repeat(2, 'FFC'), 'FELFFSDFF'),
  },
]

export function guardianLevel(index: number): Level {
  const q = guardians[index - 1]
  const locate = (tile: string) => {
    const y = q.layout.findIndex((row) => row.includes(tile))
    return { x: q.layout[y].indexOf(tile), y }
  }
  return {
    id: 'guardian-' + index + '-1',
    world: index,
    index: 16,
    grid: q.layout.map((row) => row.replace(/[@*]/g, '.')),
    start: { ...locate('@'), dir: 1 },
    goal: locate('*'),
    energy: q.energy ?? 25,
    counterGoal: q.counterGoal,
    collectAll: q.layout.some((row) => row.includes('C')),
    activateAll: q.layout.some((row) => row.includes('S')),
    allowed: ['move', 'left', 'right', ...(q.tools ?? [])],
    required: q.required,
    solution: q.solution,
    starter: q.starter,
    target: size(q.solution),
    title: q.name,
    objective: q.task,
    concept: q.skill,
    hints: [
      q.story,
      q.hint,
      tr('Try this block at the glowing tile.', 'Попробуй этот блок у подсвеченной клетки.'),
      tr('Start with these blocks. You still earn the badge.', 'Начни с этих блоков. Значок всё равно твой.'),
    ],
  }
}
