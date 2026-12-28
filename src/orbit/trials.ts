import type { Local } from '../types'

// One character per block. Row 2 is either Nova's route or the body of a non-recursive function.
export type Plan = [string, string]
export type Trial = {
  title: Local
  mission: Local
  hint: Local
  grid: string[]
  reference: Plan
  energy?: number
  weather?: boolean
  drone?: boolean
}

const pair = (en: string, ru: string): Local => ({ en, ru })

export const trials: Trial[] = [
  {
    title: pair('The lost signal', 'Потерянный сигнал'),
    mission: pair(
      'Nova sent a star signal! Tap one arrow for each step BIKO takes to the star.',
      'Нова прислала сигнал! Нажимай стрелки, чтобы довести БИКО до звезды. Одна стрелка — один шаг.',
    ),
    hint: pair('Count the tiles to the right. Include the star.', 'Сосчитай клетки справа, включая звезду.'),
    grid: ['A..*'],
    reference: ['RRR', ''],
  },
  {
    title: pair('Comet express', 'Комета-экспресс'),
    mission: pair(
      'Reach the star. Step on the blue belt and it will push you one extra tile for free.',
      'Доберись до звезды. Синяя лента сама перевезёт тебя ещё на одну клетку.',
    ),
    hint: pair('Two steps right put you below the bridge.', 'Два шага вправо — и ты у мостика.'),
    grid: ['   .*', '   . ', 'A.>. '],
    reference: ['RRUUR', ''],
  },
  {
    title: pair('Violet twins', 'Лиловые близнецы'),
    mission: pair(
      'Walk into one purple ring to pop out of the other. Then find the star.',
      'Войди в одно фиолетовое кольцо и выйди из другого. Дальше иди к звезде.',
    ),
    hint: pair('The jump takes no extra turn.', 'На прыжок через портал не нужен отдельный ход.'),
    grid: ['   O.*', '      ', 'A.O   '],
    reference: ['RRRR', ''],
  },
  {
    title: pair('The moon ferry', 'Лунный паром'),
    mission: pair(
      'The ferry switches docks after every turn. Step onto it to ride across.',
      'После каждого хода паром меняет причал. Шагни на паром, чтобы переправиться.',
    ),
    hint: pair(
      'Go right once, then wait for the ferry to come back.',
      'Шагни вправо и подожди, пока паром вернётся.',
    ),
    grid: ['A.~  ', '  ~.*'],
    reference: ['RWRRR', ''],
  },
  {
    title: pair('Crab patrol', 'Краб-патруль'),
    mission: pair(
      'The crab swaps red dots every turn. Never end a turn on the same dot!',
      'Краб скачет между красными точками каждый ход. Не окажись с ним на одной точке в конце хода!',
    ),
    hint: pair(
      'Wait once before the red dot. Cross on turn four.',
      'Подожди раз перед красной точкой. Иди через неё на четвёртом ходу.',
    ),
    grid: ['   !  ', 'A..!..', '     *'],
    reference: ['RRWRRRD', ''],
  },
  {
    title: pair('One last spark', 'Последняя искра'),
    mission: pair(
      'Each step costs one spark. Use Charge on the lightning tile to refill all three.',
      'Каждый шаг тратит искру. На клетке с молнией нажми «Заряд», чтобы вернуть все три.',
    ),
    hint: pair('Take a detour up before you run out.', 'Сверни вверх, пока ещё есть искра.'),
    grid: ['  E  ', 'A...*'],
    energy: 3,
    reference: ['RRUEDRR', ''],
  },
  {
    title: pair('Two forecasts', 'Два прогноза'),
    mission: pair(
      'One program must work twice! The star is above in sunshine and below in rain.',
      'Одна программа должна сработать дважды! На солнце звезда вверху, в дождь — внизу.',
    ),
    hint: pair(
      'Start with the weather block. It chooses the first step for you.',
      'Начни с блока погоды. Он выберет первый шаг за тебя.',
    ),
    grid: ['....*', 'A    ', '....*'],
    weather: true,
    reference: ['?RRRR', ''],
  },
  {
    title: pair('Nova’s dance', 'Танец Новы'),
    mission: pair(
      'Teach Nova the drone three steps in F. Each F in her program plays those steps.',
      'Научи дрона Нову трём шагам в F. Блок F в программе Новы повторит эти шаги.',
    ),
    hint: pair(
      'Find the three steps that repeat. Call F twice.',
      'Какие три шага повторяются? Вызови F дважды.',
    ),
    grid: ['    *', '  ...', 'A..  '],
    drone: true,
    reference: ['FF', 'RRU'],
  },
  {
    title: pair('Trading places', 'На перекрёстке'),
    mission: pair(
      'Plan BIKO’s path to gold. Pass to a friend or program Nova yourself for silver. They move together!',
      'Веди БИКО к золотой звезде. Передай ход другу или сам отправь Нову к серебряной. Они идут вместе!',
    ),
    hint: pair(
      'Have one of you wait so you can cross safely.',
      'Пусть один из вас подождёт на старте, чтобы не столкнуться.',
    ),
    grid: [' B  ', 'A..*', ' .  ', ' +  '],
    reference: ['RRR', 'WDDD'],
  },
  {
    title: pair('Boss · King Ink', 'Босс · Король Клякс'),
    mission: pair(
      'Wake King Ink! Put both robots on the pads at once to open his gate. Then guide BIKO to the star.',
      'Разбуди Клякса! Встаньте на обе кнопки одновременно, чтобы открыть ворота. Потом веди БИКО к звезде.',
    ),
    hint: pair(
      'The belt gives BIKO a head start. Wait on the first pad until Nova catches up.',
      'Лента ускорит БИКО. Подожди на первой кнопке, пока Нова догонит.',
    ),
    grid: ['   G.*', 'A.>S  ', '      ', 'B..S  '],
    reference: ['RRWURR', 'RRR'],
  },
]

export const secretTrial: Trial = {
  title: pair('Berry’s hidden garden', 'Тайный сад Ягоды'),
  mission: pair(
    'Find Berry’s secret star. Ride the belt, jump through the ring and recharge on the other side.',
    'Найди тайную звезду Ягоды. Прокатись на ленте, пройди в кольцо и зарядись на другой стороне.',
  ),
  hint: pair(
    'The portal leaves one spark. Spend it on the step to the charger.',
    'После портала останется одна искра. Потрать её на шаг до станции.',
  ),
  grid: ['   OE.', '     .', 'A.>O *'],
  energy: 3,
  reference: ['RRRERDD', ''],
}

export function controls(t: Trial, row: number) {
  const map = t.grid.join('')
  if (t.drone) return row === 0 ? { actions: 'LRUDF', limit: 2 } : { actions: 'LRUD', limit: 3 }
  const extra = t.weather ? '?' : t.energy ? 'E' : /[~!B]/.test(map) ? 'W' : ''
  return { actions: 'LRUD' + extra, limit: row === 1 && !map.includes('B') ? 0 : 10 }
}

export const faults = {
  gap: pair('No tile there. Check the marked arrow.', 'Там пропасть. Проверь выделенную стрелку.'),
  patrol: pair(
    'The crab got there too! Try waiting earlier.',
    'Краб тоже здесь! Попробуй подождать заранее.',
  ),
  ferry: pair('The ferry is at the other dock. Try a wait.', 'Паром у другого причала. Попробуй подождать.'),
  collision: pair('Bump! Let one robot wait.', 'Столкновение! Пусть один робот подождёт.'),
  empty: pair('Out of sparks! Visit the lightning tile.', 'Искры кончились! Загляни на клетку с молнией.'),
  charge: pair('Charge only on the lightning tile.', 'Зарядиться можно только на клетке с молнией.'),
  locked: pair('The king is asleep. Press both pads first.', 'Король спит. Сначала нажмите обе кнопки.'),
  function: pair('Add steps to F before using it.', 'Сначала добавь шаги в F.'),
  program: pair('Check the blocks and their number.', 'Проверь блоки и их количество.'),
  goal: pair('Almost! Check where the program ends.', 'Почти! Проверь, где закончится маршрут.'),
}

export type Snapshot = {
  a: number
  b: number // -1 for solo
  tick: number
  rain: boolean
  power: number
  gate: boolean
  focus: [number, number]
  fault?: keyof typeof faults
}

// A matching pair of docks or patrol tiles alternates, starting at the first one in reading order.
export function moving(map: string, mark: string, tick: number) {
  return tick % 2 ? map.lastIndexOf(mark) : map.indexOf(mark)
}

export function star(t: Trial, rain: boolean) {
  return moving(t.grid.join(''), '*', rain ? 1 : 0)
}

export function simulate(t: Trial, plan: Plan) {
  const map = t.grid.join('')
  const width = t.grid[0].length
  const start = (rain: boolean): Snapshot => ({
    a: map.indexOf('A'),
    b: map.indexOf('B'),
    tick: 0,
    rain,
    power: t.energy ?? 0,
    gate: false,
    focus: [-1, -1],
  })
  const frames: Snapshot[] = [start(false)]
  const fail = (fault: keyof typeof faults) => {
    frames[frames.length - 1].fault = fault
    return { frames, win: false }
  }
  for (const row of [0, 1]) {
    const { limit, actions } = controls(t, row)
    if (plan[row].length > limit || [...plan[row]].some((c) => !actions.includes(c))) return fail('program')
  }
  if (plan[0].includes('F') && !plan[1]) return fail('function')
  const route = [...plan[0]].flatMap((op, i) =>
    op === 'F' ? [...plan[1]].map((move, j) => ({ move, i, j })) : [{ move: op, i, j: -1 }],
  )
  const team = map.includes('B')
  const turns = Math.max(route.length, team ? plan[1].length : 0)
  for (const rain of t.weather ? [false, true] : [false]) {
    if (rain) frames.push(start(true))
    for (let k = 0; k < turns; k++) {
      const prev = frames[frames.length - 1]
      const step = route[k]
      const focus: [number, number] = [step?.i ?? -1, team && plan[1][k] ? k : (step?.j ?? -1)]
      const next: Snapshot = { ...prev, tick: prev.tick + 1, focus }
      function walk(from: number, op?: string) {
        if (!op || op === 'W') return from
        if (op === 'E') {
          if (map[from] !== 'E') next.fault = 'charge'
          else next.power = t.energy ?? 0
          return from
        }
        if (t.energy && next.power === 0) {
          next.fault = 'empty'
          return from
        }
        if (op === '?') op = rain ? 'D' : 'U'
        const dx = op === 'R' ? 1 : op === 'L' ? -1 : 0
        let to = from + dx + (op === 'U' ? -width : op === 'D' ? width : 0)
        if ((from % width) + dx < 0 || (from % width) + dx >= width || !map[to] || map[to] === ' ')
          next.fault = 'gap'
        else if (map[to] === 'G' && !prev.gate) next.fault = 'locked'
        else if (map[to] === '~' && to !== moving(map, '~', prev.tick)) next.fault = 'ferry'
        if (next.fault) return from
        if (t.energy) next.power--
        if (map[to] === '>') to++
        if (map[to] === 'O') to = to === map.indexOf('O') ? map.lastIndexOf('O') : map.indexOf('O')
        return to
      }
      next.a = walk(prev.a, step?.move)
      if (team && !next.fault) next.b = walk(prev.b, plan[1][k])
      const ferry = moving(map, '~', next.tick)
      if (map[next.a] === '~') next.a = ferry
      if (map[next.b] === '~') next.b = ferry
      const crab = moving(map, '!', next.tick)
      if (crab !== -1 && (next.a === crab || next.b === crab)) next.fault = 'patrol'
      if (team && (next.a === next.b || (next.a === prev.b && next.b === prev.a))) next.fault = 'collision'
      if (next.fault) {
        frames.push({ ...prev, focus, fault: next.fault })
        return { frames, win: false }
      }
      if (map[next.a] === 'S' && map[next.b] === 'S') next.gate = true
      frames.push(next)
    }
    const end = frames[frames.length - 1]
    if (
      end.a !== star(t, rain) ||
      (map.includes('+') && map[end.b] !== '+') ||
      (map.includes('G') && !end.gate)
    )
      return fail('goal')
  }
  return { frames, win: true }
}
