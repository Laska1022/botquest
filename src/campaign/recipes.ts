import type { Block, Condition, Local, Program, Sensor } from '../types'

export const tr = (en: string, ru: string): Local => ({ en, ru })
export const worlds = [
  tr('First Steps', 'Первые шаги'),
  tr('Crystal Valley', 'Долина кристаллов'),
  tr('Loop Forest', 'Лес циклов'),
  tr('Sensor Island', 'Остров датчиков'),
  tr('Decision City', 'Город решений'),
  tr('Mystery Caves', 'Пещеры тайн'),
  tr('Memory Lab', 'Лаборатория памяти'),
  tr('Function Factory', 'Фабрика функций'),
  tr('Debugging Station', 'Станция отладки'),
  tr('Spaceport', 'Космопорт'),
]

// The route lays out the terrain. F walks one tile, L/R turn in place,
// C/S/E mark a pickup, switch or battery here, D puts a door ahead,
// # puts a rock ahead (for wall sensors). It is never used to judge a win.
export type Recipe = {
  title: Local
  route: string
  code: Program
  energy?: number
  counterGoal?: number
}
export const actions = {
  F: 'move',
  R: 'right',
  L: 'left',
  C: 'collect',
  S: 'activate',
  D: 'open',
  E: 'charge',
} as const
export function actionsFor(route: string): Program {
  return [...route].filter((x) => x !== '#').map((x) => ({ op: actions[x as keyof typeof actions] }))
}
export function seq(...parts: (Block | string)[]): Program {
  return parts.flatMap((a) => (typeof a === 'string' ? actionsFor(a) : [a]))
}
const quest = (
  en: string,
  ru: string,
  route: string,
  code = actionsFor(route),
  energy?: number,
  counterGoal?: number,
): Recipe => ({
  title: tr(en, ru),
  route,
  code,
  energy,
  counterGoal,
})
const rep = (n: number | 'p', ...parts: (Block | string)[]): Block => ({
  op: 'repeat',
  n,
  body: seq(...parts),
})
const when = (
  op: 'if' | 'while' | 'until',
  test: Sensor | Condition,
  yes: string | Program,
  no?: string | Program,
): Block => ({
  op,
  cond: typeof test === 'string' ? { sensor: test } : test,
  body: typeof yes === 'string' ? seq(yes) : yes,
  ...(no ? { else: typeof no === 'string' ? seq(no) : no } : {}),
})
const check = when.bind(null, 'if')
const loop = when.bind(null, 'while')
const until = when.bind(null, 'until')
const pickup = check('crystal', 'C')
const press = check('switch', 'S')
const power = check('low', 'E')
const open = check('door', 'D')
const avoid = check('blocked', 'R')
const clear = check('clear', 'F')
const safe = check('clear', 'F', 'R')
const set = (n: number | 'p'): Block => ({ op: 'set', n })
const plus = (n: number | 'p' = 1): Block => ({ op: 'add', n })
const minus = (n: number = 1): Block => ({ op: 'sub', n })
const lt = (n: number): Condition => ({ sensor: 'lt', n })
const gt = (n: number): Condition => ({ sensor: 'gt', n })
const eq = (n: number): Condition => ({ sensor: 'eq', n })
const define = (...parts: (Block | string)[]): Block => ({ op: 'define', name: 'go', body: seq(...parts) })
const go = (n = 1): Block => ({ op: 'call', name: 'go', n })
const stride = define(rep('p', 'F'))

export const recipes: Recipe[][] = [
  [
    quest('First Flight', 'Первый полёт', 'FFF'),
    quest('Left at the Lagoon', 'Налево у лагуны', 'LF'),
    quest('Sunny Bend', 'Поворот к солнцу', 'FRF'),
    quest('Hidden Beach', 'Тайный пляж', 'FF#LFF'),
    quest('Around We Go', 'Кругом!', 'RRFF'),
    quest('Two Palms', 'Две пальмы', 'RFFLF'),
    quest('Short Cut', 'Короткий путь', 'FLFRFF'),
    quest('Coconut Cove', 'Кокосовая бухта', 'FF#RFFRF'),
    quest('Crab Walk', 'Крабий шаг', 'LFF#RFFRFF'),
    quest('Tide Pools', 'У моря', 'FLFLFFRF'),
    quest('Picnic Point', 'На пикник', 'FRFFLFFLF'),
    quest('Sandy Steps', 'Ступени из песка', 'FFLFRFLF'),
    quest('Shell Spiral', 'Ракушка', 'FFFRFFFRFFRF'),
    quest('Cliff Walk', 'У обрыва', 'RFLFFRFFLFFLF'),
    quest('The Stone Arch', 'Каменная арка', 'FF#LF#LFRFFRFFF'),
  ],
  [
    quest('First Spark', 'Первая искра', 'FCF'),
    quest('Twin Gems', 'Два камня', 'FCFFCF'),
    quest('Gem Hunt', 'За камнями', 'FFC#LFCF'),
    quest('Light Up', 'Зажги свет', 'FSFF'),
    quest('Rainbow Bridge', 'Радужный мост', 'FSRFFSF'),
    quest('The Gate', 'Ворота', 'FDFF'),
    quest('Power Key', 'Ключ питания', 'FSLFDFF'),
    quest('Double Lock', 'Двойной замок', 'FSFFSRDFF'),
    quest('Moon Battery', 'Лунная батарея', 'FFEFF', undefined, 2),
    quest('Red Battery', 'Красная батарея', 'FEFRFF', undefined, 3),
    quest('Power Pearls', 'Жемчуг', 'FCFEFLFCF', undefined, 3),
    quest('Sun Temple', 'Храм солнца', 'FSFCRDFLFF'),
    quest('Bright Alley', 'Яркая аллея', 'FSFCDFLDFF'),
    quest('Lantern Festival', 'Фестиваль огней', 'FSFELFSFCRDFF', undefined, 4),
    quest('Treasure Vault', 'Сокровищница', 'FCFSLFEFSLDFFCF', undefined, 4),
  ],
  [
    quest('Twin Trees', 'Два дерева', 'FF', seq(rep(2, 'F'))),
    quest('Three Berries', 'Три ягоды', 'FCFCFCF', seq(rep(3, 'FC'), 'F')),
    quest('Tall Trunks', 'Высокие стволы', 'FFFF', seq(rep(4, 'F'))),
    quest('Sideways', 'Боком', 'LFFFRF', seq('L', rep(3, 'F'), 'RF')),
    quest('Mushroom Steps', 'Грибные ступеньки', 'FLFRFLFRF', seq(rep(2, 'FLFR'), 'F')),
    quest('Back to Back', 'Спина к спине', 'LLFFF', seq(rep(2, 'L'), rep(3, 'F'))),
    quest('Twinkle', 'Мерцание', 'FSFSFSF', seq(rep(3, 'FS'), 'F')),
    quest('Split Trail', 'Развилка', 'FFRFFRFFCF', seq(rep(2, 'FFR'), 'FFCF')),
    quest('Bamboo', 'Бамбук', 'FDFFDFF', seq(rep(2, 'FDF'), 'F')),
    quest('Vine Swing', 'Лиана', 'FCFRFCFRF', seq(rep(2, 'FCFR'), 'F')),
    quest('Fireflies', 'Светлячки', 'FEFLFEFLF', seq(rep(2, 'FEFL'), 'F'), 2),
    quest('Sunbeam', 'Луч света', 'FFSFFSRDFF', seq(rep(2, 'FFS'), 'RDFF')),
    quest('Waterfall', 'Водопад', 'FRFLFRFLFRFL', seq(rep(3, 'FRFL'))),
    quest('Lost Orchard', 'Затерянный сад', 'FFCLFFCLFFCLF', seq(rep(3, 'FFCL'), 'F')),
    quest('Tree House', 'Домик на дереве', 'FCFRFLFCFRFLDFF', seq(rep(2, 'FCFRFL'), 'DFF')),
  ],
  [
    quest('Look Ahead', 'Смотри вперёд', 'FF#', seq(rep(4, clear))),
    quest('No Bumps', 'Без толчков', 'FFF#LF', seq(rep(4, clear), 'LF')),
    quest('Stone Signal', 'Каменный знак', 'F#RF', seq('F', avoid, 'F')),
    quest('Corner Scout', 'Разведчик', 'FF#RFF', seq(rep(4, avoid, 'F'))),
    quest('Secret Sprout', 'Тайный росток', 'FFCF', seq(rep(3, 'F', pickup))),
    quest('Glitter', 'Блёстки', 'FCFFCF', seq(rep(4, 'F', pickup))),
    quest('Hidden Plates', 'Спрятанные кнопки', 'FFSFF', seq(rep(4, 'F', press))),
    quest('Open Sesame', 'Сезам, откройся', 'FSFFSRDFF', seq(rep(3, 'F', press), 'RDFF')),
    quest('Little Battery', 'Батарейка', 'FFERFFF', seq(rep(2, 'F', power), 'RFFF'), 4),
    quest('Night Walk', 'Ночная прогулка', 'FFEFFELF', seq(rep(4, 'F', power), 'LF'), 4),
    quest('Reef Radar', 'Радар рифа', 'FCF#RFFCF', seq(rep(5, avoid, 'F', pickup))),
    quest('Marine Lights', 'Морские огни', 'FFS#RFSF', seq(rep(4, avoid, 'F', press))),
    quest('Wave Rider', 'Сёрфер', 'FCFSFFCRDFF', seq(rep(4, 'F', press, pickup), 'RDFF')),
    quest('The Lighthouse', 'Маяк', 'FF#LFCF#LF', seq(rep(5, check('blocked', 'L'), 'F', pickup))),
    quest('Echo Bay', 'Бухта эха', 'FSF#RFFS#RFCDFF', seq(rep(5, avoid, 'F', pickup, press), 'DFF')),
  ],
  [
    quest('Crossroads', 'Перекрёсток', 'FF#RF', seq(rep(4, safe))),
    quest('Left Lane', 'Левый ряд', 'F#LFF#LF', seq(rep(6, check('blocked', 'L', 'F')))),
    quest('Robot Post', 'Робопочта', 'FCFSFCF', seq(rep(4, 'F', check('crystal', 'C', [press])))),
    quest('Traffic Lights', 'Светофоры', 'FDFDFLFF', seq(rep(3, check('door', 'DF', 'F')), 'LFF')),
    quest(
      'Signal Pair',
      'Два сигнала',
      'FFEFF',
      seq(rep(4, 'F', check({ sensor: 'low', logic: 'and', other: { sensor: 'station' } }, 'E'))),
      3,
    ),
    quest(
      'Green Wave',
      'Зелёная волна',
      'FCFFCRFF',
      seq(
        rep(3, 'F', check({ sensor: 'crystal', logic: 'and', other: { sensor: 'low', not: true } }, 'C')),
        'RFF',
      ),
    ),
    quest(
      'Moving Walkway',
      'Движущийся тротуар',
      'FDF#RF',
      seq(rep(3, check({ sensor: 'door', logic: 'or', other: { sensor: 'clear' } }, [open], 'R'), 'F')),
    ),
    quest(
      'Either Way',
      'Любой путь',
      'FCFFSF',
      seq(
        rep(4, 'F', check({ sensor: 'switch', logic: 'or', other: { sensor: 'crystal' } }, [press, pickup])),
      ),
    ),
    quest(
      'Stop Sign',
      'Знак «Стоп»',
      'FFF#RFF',
      seq(rep(5, check({ sensor: 'clear', not: true }, 'R'), 'F')),
    ),
    quest('Quiet Square', 'Тихий сквер', 'F#RFFF', seq(rep(6, check({ sensor: 'goal', not: true }, [safe])))),
    quest(
      'Underpass',
      'Подземный переход',
      'FFDF#RFF',
      seq(
        rep(
          5,
          check({ sensor: 'blocked', logic: 'and', other: { sensor: 'door', not: true } }, 'R', [open]),
          'F',
        ),
      ),
    ),
    quest(
      'Neon Roofs',
      'Неоновые крыши',
      'FFSFC#RF',
      seq(rep(4, 'F', check('switch', 'S', [pickup]), avoid)),
    ),
    quest(
      'Busy Junction',
      'Оживлённый узел',
      'FSFF#RDFFCF',
      seq(rep(6, check('door', 'D', [avoid, open]), 'F', check('crystal', 'C', [press]))),
    ),
    quest(
      'Last Train',
      'Последний поезд',
      'FFEF#RFFEF',
      seq(rep(6, avoid, 'F', check({ sensor: 'station', logic: 'and', other: { sensor: 'low' } }, 'E'))),
      3,
    ),
    quest(
      'Skyline',
      'Небоскрёбы',
      'FCF#RFSF#RDFFCF',
      seq(
        rep(
          7,
          check({ sensor: 'blocked', logic: 'and', other: { sensor: 'door', not: true } }, seq('R', open), [
            open,
          ]),
          'F',
          check('switch', 'S', [pickup]),
        ),
      ),
    ),
  ],
  [
    quest('The Tunnel', 'Тоннель', 'FFFFF#', seq(loop('clear', 'F'))),
    quest('Bent Tunnel', 'Изгиб тоннеля', 'FF#RFFF#', seq(loop('clear', 'F'), 'R', loop('clear', 'F'))),
    quest('Deep Vein', 'Богатая жила', 'FCFFFCF#', seq(loop('clear', seq('F', pickup)))),
    quest('Until the Gem', 'До кристалла', 'FFFCF', seq(until('crystal', 'F'), 'CF')),
    quest('Dead End', 'Тупик', 'FFF#LFF', seq(until('blocked', 'F'), 'LFF')),
    quest('Maze Radar', 'Радар лабиринта', 'FFF#RFF#RFFF', seq(until('goal', seq(avoid, 'F')))),
    quest('Safe Passage', 'Безопасный ход', 'FCFF#RFFCF', seq(until('goal', seq(avoid, 'F', pickup)))),
    quest('Stone Stairs', 'Каменная лестница', 'FFRFLFFRFL', seq(rep(2, rep(2, 'F'), 'RFL'))),
    quest('Three Passages', 'Три прохода', 'FF#RFFF#RF#R', seq(rep(3, loop('clear', 'F'), 'R'))),
    quest('Diamond Drills', 'Алмазные буры', 'FCFCFLFCFCFL', seq(rep(2, rep(2, 'FC'), 'FL'))),
    quest('Safety Brake', 'Тормоз', 'FDFDFF', seq(until('goal', seq(open, 'F')))),
    quest('Echo Chamber', 'Эхо', 'FF#LFFF#LFF', seq(until('goal', seq(check('blocked', 'L', 'F'))))),
    quest(
      'Dark Waters',
      'Тёмные воды',
      'FSFFSDFF',
      seq(loop('clear', seq('F', press)), 'D', until('goal', 'F')),
    ),
    quest(
      'Crystal River',
      'Хрустальная река',
      'FCF#RFFCF#RFCF#R',
      seq(rep(3, loop('clear', seq('F', pickup)), 'R')),
    ),
    quest(
      'The Last Lantern',
      'Последний фонарь',
      'FSF#RFFS#RDFFCF',
      seq(until('goal', seq(check('door', 'D', [avoid, open]), 'F', press, pickup))),
    ),
  ],
  [
    quest('A Number Box', 'Коробка с числом', 'FRFF', seq(set(3), 'FRFF'), undefined, 3),
    quest('Tick Tock', 'Тик-так', 'FFF#', seq(set(0), loop('clear', seq('F', plus()))), undefined, 3),
    quest(
      'Count the Gems',
      'Считаем камни',
      'FCFFCF#',
      seq(loop('clear', seq('F', check('crystal', seq('C', plus()))))),
      undefined,
      2,
    ),
    quest(
      'Countdown',
      'Обратный счёт',
      'FFRF',
      seq(set(5), rep(2, 'F', minus()), 'RF', minus()),
      undefined,
      2,
    ),
    quest(
      'Power Meter',
      'Индикатор',
      'FSFRFSFR',
      seq(rep(2, 'F', plus(2), 'SF', minus(), 'R')),
      undefined,
      2,
    ),
    quest(
      'Matching Pair',
      'Собери пару',
      'FCFCFRF',
      seq(rep(2, 'FC', plus()), 'F', check(eq(2), 'R'), 'F'),
      undefined,
      2,
    ),
    quest('Small Numbers', 'Маленькие числа', 'FFFFF', seq(loop(lt(5), seq('F', plus()))), undefined, 5),
    quest(
      'Big Numbers',
      'Большие числа',
      'FCFCFCF',
      seq(set(4), loop(gt(1), seq('FC', minus())), 'F'),
      undefined,
      1,
    ),
    quest(
      'Corner Count',
      'Считаем углы',
      'FF#RFF#RF',
      seq(until('goal', seq(check('blocked', seq('R', plus())), 'F'))),
      undefined,
      2,
    ),
    quest('Even Steps', 'Чётные шаги', 'FFLFFLFFL', seq(until(eq(6), seq('FFL', plus(2)))), undefined, 6),
    quest(
      'Toll Gate',
      'Платный проезд',
      'FCFFCDFF',
      seq(
        loop('clear', seq('F', check('crystal', seq('C', plus())))),
        check(eq(2), seq('D', minus(2))),
        'FF',
      ),
      undefined,
      0,
    ),
    quest(
      'Double Score',
      'Двойной счёт',
      'FFSFFSF',
      seq(until('goal', seq('F', check('switch', seq('S', plus(2)))))),
      undefined,
      4,
    ),
    quest(
      'Memory Banks',
      'Ячейки памяти',
      'FFFRFF',
      seq(set(3), loop(gt(0), seq('F', minus())), 'R', loop(lt(2), seq('F', plus()))),
      undefined,
      2,
    ),
    quest(
      'Power Trade',
      'Обмен энергии',
      'FCFSF#RFCF',
      seq(
        until(
          'goal',
          seq(avoid, 'F', check('crystal', seq('C', plus(2)), [check('switch', seq('S', minus()))])),
        ),
      ),
      undefined,
      3,
    ),
    quest(
      'Secret Code',
      'Тайный код',
      'FCFF#RFCF#RFCDFF',
      seq(until('door', seq(avoid, 'F', check('crystal', seq('C', plus())))), check(eq(3), 'DFF')),
      undefined,
      3,
    ),
  ],
  [
    quest('Name a Move', 'Имя команды', 'FFRFF', seq(define('FF'), go(), 'R', go())),
    quest('Tiny Dancer', 'Танец', 'FLFRFLFRFLFRF', seq(define('FLFR'), rep(3, go()), 'F')),
    quest('Gem Picker', 'Сборщик', 'FCFFCF', seq(define('FCF'), go(), go())),
    quest('Step Dial', 'Регулятор шага', 'FFFRF', seq(stride, go(3), 'R', go(1))),
    quest('Lift Arm', 'Подъёмник', 'FLFFRFFF', seq(stride, go(), 'L', go(2), 'R', go(3))),
    quest('Laser Cutter', 'Лазер', 'FFLFFFLFL', seq(define(rep('p', 'F'), 'L'), go(2), go(3), go())),
    quest('Sorter', 'Сортировка', 'FFCF#RFFCF', seq(define(rep('p', 'F', pickup)), go(3), 'R', go(3))),
    quest('Battery Line', 'Конвейер', 'FEFFFERF', seq(define(rep('p', 'F'), 'E'), go(), go(3), 'RF'), 3),
    quest(
      'Mechanical Key',
      'Механический ключ',
      'FSFFSDFF',
      seq(define(rep('p', 'F'), 'S'), go(), go(2), 'DFF'),
    ),
    quest('Wall Finder', 'Поиск стен', 'FF#LFFF#LF', seq(define(loop('clear', 'F'), 'L'), go(), go(), 'F')),
    quest('Box Machine', 'Упаковщик', 'FCFFLFCF', seq(define('FC', rep('p', 'F')), go(2), 'L', go())),
    quest(
      'Parts List',
      'Список деталей',
      'FSFFFSF',
      seq(define('FS', plus('p')), go(2), 'FF', go(4), 'F'),
      undefined,
      6,
    ),
    quest(
      'Assembly Line',
      'Сборочная линия',
      'FFF#RFSF#RDFF',
      seq(define(rep('p', 'F', press), 'R'), go(3), go(2), 'DFF'),
    ),
    quest(
      'Two Helpers',
      'Два помощника',
      'FFCFRFFCF',
      seq(
        stride,
        { op: 'define', name: 'pick', body: seq({ op: 'call', name: 'go', n: 'p' }, 'CF') },
        rep(2, { op: 'call', name: 'pick', n: 2 }, 'R'),
      ),
    ),
    quest(
      'Robot Orchestra',
      'Оркестр роботов',
      'FCFFS#RFSFC#RDFF',
      seq(define(rep('p', 'F', press, pickup), 'R'), go(3), go(2), 'DFF'),
    ),
  ],
  [
    quest('One Step Short', 'Не хватает шага', 'FFFF'),
    quest('Mirror Turn', 'Зеркальный поворот', 'FFLFFF'),
    quest('First or Last?', 'В начале или в конце?', 'FRFFLFFF'),
    quest('Slippery Gem', 'Скользкий камень', 'FFCFF'),
    quest('Missing Key', 'Где ключ?', 'FSFRDFFF'),
    quest('Extra Lap', 'Лишний круг', 'FFFRFFFR', seq(rep(2, 'FFFR'))),
    quest('Wrong Pocket', 'Не тот карман', 'FCFRFCFRFCFR', seq(rep(3, 'FCFR'))),
    quest('Sleepy Sensor', 'Сонный датчик', 'FCFCFFF', seq(rep(5, 'F', pickup))),
    quest('Mix-up', 'Путаница', 'FF#RFF#RFF', seq(rep(8, safe))),
    quest('Forever?', 'Навсегда?', 'F#LFFF#LF', seq(until('goal', seq(check('blocked', 'L'), 'F')))),
    quest('Flat Battery', 'Батарея села', 'FFFELFF', seq(rep(3, 'F'), 'ELFF'), 3),
    quest(
      'Counting Back',
      'Счёт назад',
      'FFLFFF',
      seq(set(5), rep(2, 'F', minus()), 'L', loop(gt(0), seq('F', minus()))),
      undefined,
      0,
    ),
    quest('Number Swap', 'Числа местами', 'FFFLFFFF', seq(stride, go(3), 'L', go(4))),
    quest(
      'Tangled Wires',
      'Спутанные провода',
      'FSF#RFSFF#RDFF',
      seq(define(loop('clear', seq('F', press)), 'R'), go(), go(), 'DFF'),
    ),
    quest(
      'Final Check',
      'Полная проверка',
      'FCFF#LFSFFCF#LDFF',
      seq(until('goal', seq(check('blocked', 'L'), open, 'F', check('crystal', seq('C', plus()), [press])))),
      undefined,
      2,
    ),
  ],
  [
    quest('Landing Strip', 'Взлётная полоса', 'FFFFFF', seq(rep(6, 'F'))),
    quest('Solar Panels', 'Солнечные панели', 'FSFSFFSLDFF', seq(rep(4, 'F', press), 'LDFF')),
    quest('Fuel Tanks', 'Топливо', 'FFEFFELFF', seq(rep(2, 'FFE'), 'LFF'), 2),
    quest('Navigation', 'Навигация', 'F#RFFFF#RFFF', seq(until('goal', [safe]))),
    quest(
      'Cargo Hold',
      'Грузовой отсек',
      'FCFFCF#LFCFF',
      seq(until('goal', seq(check('blocked', 'L'), 'F', pickup))),
    ),
    quest('Star Chart', 'Звёздная карта', 'FFLFRFFLFRFFLFR', seq(rep(3, 'FFLFR'))),
    quest('Antennae', 'Антенны', 'FSFFSFLDFDFF', seq(rep(2, 'FSF'), 'L', rep(2, 'DF'), 'F')),
    quest(
      'Gravity Lab',
      'Гравитация',
      'FF#RFFFC#RFCDFF',
      seq(until('door', seq(avoid, 'F', check('crystal', seq('C', plus())))), check(gt(1), 'DFF')),
      undefined,
      2,
    ),
    quest('Tool Kit', 'Инструменты', 'FCFCFLFCFCFLFCFCFL', seq(rep(3, rep(2, 'FC'), 'FL'))),
    quest(
      'Satellite Link',
      'Связь со спутником',
      'FFFSRFFSRFFSRDFF',
      seq(define(rep('p', 'F'), 'SR'), go(3), go(2), go(2), 'DFF'),
    ),
    quest(
      'Moon Rocks',
      'Лунные камни',
      'FCFF#RFFCF#RF',
      seq(until('goal', seq(avoid, 'F', check('crystal', seq('C', plus(3)))))),
      undefined,
      6,
    ),
    quest(
      'Engine Test',
      'Проверка двигателя',
      'FEFFRFEFFRFF',
      seq(define('FE', rep('p', 'F'), 'R'), go(2), go(2), 'FF'),
      4,
    ),
    quest(
      'Star Shield',
      'Звёздный щит',
      'FFS#RFCFSF#RDFFCFF',
      seq(
        until('goal', seq(check('door', 'D', [avoid, open]), 'F', press, check('crystal', seq('C', plus())))),
      ),
      undefined,
      2,
    ),
    quest(
      'Spark Plugs',
      'Искра зажигания',
      'FCFFE#RFFCFE#RFF',
      seq(define(rep('p', 'F', pickup), 'ER'), go(3), go(3), 'FF'),
      3,
    ),
    quest(
      'Launch BIKO!',
      'Взлёт БИКО!',
      'FCFFS#RFFCF#RFSDFFCFF',
      seq(define(rep('p', open, 'F', press, check('crystal', seq('C', plus()))), 'R'), go(3), go(3), go(5)),
      undefined,
      3,
    ),
  ],
]

// Hand-built small maps preserve the topic when a long corridor cannot
// fit a five-tile island or removing a counter would duplicate a puzzle.
export const smallMaps: Record<string, string> = {
  '3-9': 'FDFRFDFRF',
  '3-15': 'FCFRFCFRDFF',
  '4-1': 'LFF#',
  '4-3': 'F#RFF',
  '4-6': 'FFCFCF',
  '4-8': 'FSFSRDFF',
  '4-9': 'FFERFF',
  '6-1': 'RFFF#',
  '6-3': 'FCFFCLF#',
  '6-9': 'FF#RFFF#RF#RF',
  '6-13': 'FSFSLDFF',
  '7-1': 'FLFF',
  '7-2': 'LFFF#',
  '7-3': 'FFCFCLFF',
  '7-4': 'FFRFRF',
  '7-7': 'LFFFF',
  '7-8': 'LFCFCFCF',
  '7-9': 'FF#RFF#RFFF',
  '7-11': 'FCFCRDFF',
  '7-12': 'FFSLFFSF',
  '7-13': 'FFFLFFF',
  '8-1': 'FFLFF',
  '8-3': 'FCFRFCF',
  '8-6': 'FFLFFFLFLFF',
  '8-9': 'FSRFFSDFF',
  '8-12': 'FSRRFFSF',
  '8-14': 'FFCFLFFCF',
  '9-1': 'RFFFF',
  '9-8': 'FCFCRFFF',
  '9-12': 'FFFRFFF',
  '9-15': 'FCFF#LFSFCF#LDFF',
  '10-1': 'RRFFFF',
  '10-4': 'F#RFFF#RFFF',
  '10-5': 'FCFFCFLFCF',
  '10-6': 'FLFRFLFRFLFR',
  '10-13': 'FFS#RFCFSF#RDFFCF',
  '10-15': 'FCFFS#RFFCF#RFSDFFCLF',
}
