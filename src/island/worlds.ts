import { pair as t } from '../strings'
import type { Local } from '../types'
import type { Route, Fault } from './route'

export type Trip = Route & { title: Local; icon: string; sky: string; story: Local; task: Local; hint: Local }
export type Expedition = Trip & { reward: [Local, Local] }
// Each of the ten missing compass pieces has its own rule. The two endings
// become permanent illustrations in the pilot's book, and can be re-chosen.
export const worlds: Expedition[] = [
  {
    title: t('Dino valley', 'Долина динозавров'),
    icon: 'leaf',
    sky: '#048567',
    rule: 'hike',
    story: t(
      'My compass sneezed and its ten pieces flew away! A dinosaur sat on this one.',
      'Мой компас чихнул и разлетелся на десять частей! На одну сел динозавр.',
    ),
    task: t('Gather both stars and reach the flag.', 'Собери обе звезды и дойди до флага.'),
    hint: t(
      'Head right to the first star. Go down at the gap.',
      'Иди вправо до звезды. В проходе сверни вниз.',
    ),
    reward: [t('Dino parade', 'Парад динозавров'), t('Giant fern', 'Огромный папоротник')],
    map: ['..#...', '@.*.#.', '##.##.', '..*..G'],
    solution: 'RRDDRRR',
  },
  {
    title: t('Bubble reef', 'Риф пузырьков'),
    icon: 'drop',
    sky: '#006ab6',
    rule: 'tide',
    story: t(
      'My submarine has hiccups! Can you ride the currents?',
      'У моей подлодки икота! Прокатимся на течениях?',
    ),
    task: t(
      'Arrows carry you one extra tile. Collect both stars.',
      'Стрелки несут на одну клетку дальше. Собери две звезды.',
    ),
    hint: t(
      'Land on the first blue arrow. It will carry you to a star.',
      'Встань на первую синюю стрелку. Течение несёт прямо к звезде.',
    ),
    reward: [t('Bubble fountain', 'Фонтан пузырей'), t('Pearl castle', 'Жемчужный замок')],
    map: ['..##..', '@>*v..', '###.##', '...>*G'],
    solution: 'RRDR',
  },
  {
    title: t('Candy clouds', 'Сладкие облака'),
    icon: 'candy',
    sky: '#b02b80',
    rule: 'order',
    story: t(
      'I turned the clouds into marshmallows. Anyone hungry?',
      'Я превратил облака в зефир! Кто проголодался?',
    ),
    task: t(
      'Taste the sweets in order, 1 → 2 → 3. Then find the flag.',
      'Попробуй конфеты по порядку, 1 → 2 → 3. Потом иди к флагу.',
    ),
    hint: t(
      'Walk down first, even though 3 is closer to the flag.',
      'Начни с шага вниз. Конфета 3 подождёт.',
    ),
    reward: [t('Toffee slide', 'Горка из ириса'), t('Marshmallow moon', 'Зефирная луна')],
    map: ['..3..G', '@.#.#.', '1...2.', '..#...'],
    solution: 'DRRRRLUULRRR',
  },
  {
    title: t('Pirate cove', 'Бухта пиратов'),
    icon: 'key',
    sky: '#834d21',
    rule: 'gate',
    story: t(
      'The pirates locked the treasure. I may have borrowed their key.',
      'Пираты заперли сундук. Кажется, я одолжил их ключ.',
    ),
    task: t(
      'Find the key before passing through the golden door.',
      'Возьми ключ, а потом пройди в золотую дверь.',
    ),
    hint: t(
      'Pick up the key on the bottom row, then go back up.',
      'Спустись за ключом на нижний ряд и вернись наверх.',
    ),
    reward: [t('Parrot captain', 'Капитан Попугай'), t('Treasure chest', 'Сундук сокровищ')],
    map: ['...#..', '@..|.G', '.#.#..', '..k#..'],
    solution: 'RRDDUURRR',
  },
  {
    title: t('Echo station', 'Станция «Эхо»'),
    icon: 'clock',
    sky: '#4644ad',
    rule: 'echo',
    story: t(
      'I built a time twin. It copies you one beat late.',
      'Я создал двойника из прошлого. Он отстаёт на один шаг.',
    ),
    task: t(
      'Take both robots to their flags. Use ● to wait for the twin.',
      'Приведи обоих роботов к флагам. Нажми ●, чтобы подождать двойника.',
    ),
    hint: t('Both paths are the same. Wait once at your flag.', 'Пути одинаковые. Подожди один ход у флага.'),
    reward: [t('Time fountain', 'Фонтан времени'), t('Twin moons', 'Луны-близнецы')],
    map: ['@..#..', '##..G.', '&..#..', '##..g.'],
    solution: 'RRDRR.',
  },
  {
    title: t('Mirror moon', 'Зеркальная луна'),
    icon: 'mirror',
    sky: '#19749a',
    rule: 'mirror',
    story: t(
      'I polished the moon too much. Now there are two of you!',
      'Я слишком сильно отполировал луну. Теперь вас двое!',
    ),
    task: t(
      'The twin swaps left and right. Collect both stars and reach both flags.',
      'Двойник путает лево и право. Собери две звезды и дойди до обоих флагов.',
    ),
    hint: t(
      'Head toward the middle, down, then out to the edges.',
      'Сначала к центру, потом вниз и к краям.',
    ),
    reward: [t('Glass garden', 'Стеклянный сад'), t('Ice sculpture', 'Ледяная фигура')],
    map: ['@....&', '##**##', '......', 'G.##.g'],
    solution: 'RRDDLLD',
  },
  {
    title: t('Dragon peak', 'Гора дракона'),
    icon: 'fire',
    sky: '#b63630',
    rule: 'push',
    story: t(
      'A dragon fell asleep and its egg rolled away. Gently now!',
      'Дракон заснул, и яйцо укатилось. Давай осторожно!',
    ),
    task: t('Push the egg onto the flag. You can’t pull it.', 'Подтолкни яйцо к флагу. Тянуть его нельзя.'),
    hint: t(
      'Push twice to the right. Go around and push down.',
      'Толкни два раза вправо. Обойди сверху и толкни вниз.',
    ),
    reward: [t('Dragon flight', 'Полёт дракона'), t('Warm nest', 'Тёплое гнездо')],
    map: ['......', '@o...#', '..#...', '...G..'],
    solution: 'RRURDD',
  },
  {
    title: t('Neon city', 'Неоновый город'),
    icon: 'bolt',
    sky: '#552396',
    rule: 'pulse',
    story: t(
      'The traffic lights are dancing. I blame my disco socks.',
      'Светофоры танцуют. Во всём виноваты мои носки для диско.',
    ),
    task: t(
      'Cross lightning tiles on even beats only. ● waits one beat.',
      'Проходи молнии только на чётном ходу. ● пропускает ход.',
    ),
    hint: t(
      'The first crossing is beat 2. Wait before the second.',
      'Первая молния на ходу 2. Перед второй подожди.',
    ),
    reward: [t('Disco tower', 'Башня диско'), t('Neon train', 'Неоновый поезд')],
    map: ['..#.#.', '@.!..!', '#####.', '.....G'],
    solution: 'RRRR.RDD',
  },
  {
    title: t('Tiny jungle', 'Микроджунгли'),
    icon: 'sprout',
    sky: '#397c2c',
    rule: 'portal',
    story: t(
      'I shrank us to the size of a pea. A ladybug offered a lift.',
      'Я уменьшил нас до горошины. Божья коровка зовёт прокатиться.',
    ),
    task: t(
      'Take the star. Step into a spiral to pop out of its twin.',
      'Возьми звезду. Шагни в спираль и выйди из другой.',
    ),
    hint: t(
      'Find the spiral in the bottom left. The flag is above its twin.',
      'Ищи спираль внизу слева. Флаг над её парой.',
    ),
    reward: [t('Butterfly bridge', 'Мост бабочек'), t('Dewdrop pool', 'Озеро росы')],
    map: ['@.*#.G', '##.#..', '...#.x', '.x.#..'],
    solution: 'RRDDDLUU',
  },
  {
    title: t('Zero gravity', 'Невесомость'),
    icon: 'orbit',
    sky: '#402970',
    rule: 'glide',
    story: t(
      'I forgot the brakes. At least the stars are soft!',
      'Я забыл про тормоза. Хорошо, что звёзды мягкие!',
    ),
    task: t(
      'Glide until you reach a wall or the flag. Scoop up every star.',
      'Скользи до стены или флага. Собери все звёзды.',
    ),
    hint: t(
      'Slide right along the top. Use the rock to change direction.',
      'Скользи вправо по верхнему ряду. Камень поможет повернуть.',
    ),
    reward: [t('Comet trail', 'Хвост кометы'), t('Star hammock', 'Звёздный гамак')],
    map: ['@.*#..', '......', '.#.*.G', '..#...'],
    solution: 'RDR',
  },
]

export const races: Trip[] = [
  {
    title: t('Robot football', 'Робофутбол'),
    icon: 'ball',
    sky: '#207d52',
    rule: 'push',
    story: t('Line up the perfect kick!', 'Прицелься и забей гол!'),
    task: t('Push the ball onto the flag.', 'Закати мяч на флаг.'),
    hint: t(
      'Go up behind the ball. Two pushes to the right score a goal.',
      'Поднимись за мяч. Два удара вправо — и гол!',
    ),
    map: ['..#...', '..o.G.', '....#.', '.@....'],
    solution: 'UURR',
  },
  {
    title: t('Space railway', 'Звёздный поезд'),
    icon: 'train',
    sky: '#a55613',
    rule: 'train',
    story: t('Next stop, the Milky Way!', 'Следующая остановка — Млечный Путь!'),
    task: t('Visit every star. Don’t run into your train cars.', 'Собери звёзды. Не врежься в свои вагоны.'),
    hint: t('Circle around the rock instead of reversing.', 'Обойди камень, чтобы не ехать назад.'),
    map: ['.*...G', '..##..', '@....*', '......'],
    solution: 'UURDDRRRRUU',
  },
  {
    title: t('Meteor rescue', 'Метеоспасатели'),
    icon: 'mirror',
    sky: '#2265c5',
    rule: 'twin',
    story: t(
      'Steer both rescue ships with one set of arrows.',
      'Направляй два спасательных корабля одними стрелками.',
    ),
    task: t(
      'Avoid the rocks on both paths and reach both flags.',
      'Обойди камни на обоих путях и доберись до флагов.',
    ),
    hint: t('Move right three times before turning down.', 'Перед спуском сделай три шага вправо.'),
    map: ['@....#', '.##..G', '&...#.', '##...g'],
    solution: 'RRRDRR',
  },
  {
    title: t('Asteroid run', 'Астероидный бег'),
    icon: 'orbit',
    sky: '#6b39af',
    rule: 'pulse',
    story: t('Skim the rim of an asteroid storm.', 'Мимо вихря астероидов!'),
    task: t(
      'Cross lightning only on even beats. Collect the star.',
      'Пересекай молнии на чётных ходах. Собери звезду.',
    ),
    hint: t(
      'Start with a wait. Tap ● before crossing the first bolt.',
      'Сначала нажми ●. Потом шагни на первую молнию.',
    ),
    map: ['..#...', '@!*.#.', '##.!..', '...#.G'],
    solution: '.RRD.RRRD',
  },
]
export const mistakes: Record<Fault, Local> = {
  bump: t(
    'Boing! A rock bounced me back. Try a different arrow.',
    'Бум! Я отскочил от камня. Попробуй другую стрелку.',
  ),
  order: t(
    'My sweet tooth got ahead of me. Start with 1, then 2 and 3.',
    'Ой, я сладкоежка! Начни с 1, затем 2 и 3.',
  ),
  locked: t('Click! Find the key before the door.', 'Щёлк! Сначала найди ключ.'),
  box: t(
    'Oops, that won’t roll through a wall. Try the other side.',
    'Сквозь стену не прокатится. Попробуй с другой стороны.',
  ),
  pulse: t('Bzz! Tap ● to wait for an even beat.', 'Бз-з! Нажми ●, чтобы дождаться чётного хода.'),
  tail: t('All aboard! Turn away from your train cars.', 'Ту-ту! Поверни в сторону от вагонов.'),
}
