import { pair as t } from '../strings'
import type { Local } from '../types'
import { directions, travel, type Direction, type Route } from './route'

// These are played as short programs on a 3x3 classroom table. The missing
// instruction is inferred by actually running the candidate, not string matching.
type Lesson = Route & { pupil: Local; line: Local; hole: number; double?: boolean }
export const lessons: Lesson[] = [
  {
    pupil: t('Dot', 'Точка'),
    line: t('Which way is the flag?', 'С какой стороны флаг?'),
    map: ['...', '@.G', '...'],
    rule: 'hike',
    solution: 'RR',
    hole: 1,
  },
  {
    pupil: t('Zig', 'Зиг'),
    line: t('Help me turn at the rock.', 'Повернём перед камнем?'),
    map: ['..G', '.#.', '@.#'],
    rule: 'hike',
    solution: 'UURR',
    hole: 2,
  },
  {
    pupil: t('Bits', 'Бит'),
    line: t('A star first. Then the flag!', 'Сначала звезда. Потом флаг!'),
    map: ['.*.', '.#G', '@..'],
    rule: 'hike',
    solution: 'UURRD',
    hole: 0,
  },
  {
    pupil: t('Sprocket', 'Винтик'),
    line: t('Which step works twice in a row?', 'Какой шаг сработает два раза подряд?'),
    map: ['..@', '.#.', 'G*.'],
    rule: 'hike',
    solution: 'DDLL',
    hole: 2,
    double: true,
  },
  {
    pupil: t('Loop', 'Петля'),
    line: t('I need an even beat for the bolt.', 'Для молнии нужен чётный ход.'),
    map: ['#..', '@!.', '.#G'],
    rule: 'pulse',
    solution: '.RRD',
    hole: 0,
  },
]
export function schoolCode(q: Lesson, d: Direction) {
  const moves = directions(q.solution)
  moves[q.hole] = d
  if (q.double) moves[q.hole + 1] = d
  return moves
}
export const teach = (q: Lesson, d: Direction) => travel(q, schoolCode(q, d))

export const extras = [
  { icon: 'music', title: t('Pip’s dance', 'Танцы Пипа') },
  { icon: 'dish', title: t('Alien café', 'Космокафе') },
  { icon: 'box', title: t('Bot factory', 'Робозавод') },
  { icon: 'bug', title: t('Bug detective', 'Лови ошибку') },
]
export const parties = [
  {
    icon: 'sprout',
    title: t('Spring sprouts', 'Весенний сад'),
    task: t('Plant, water, sunshine. What comes next?', 'Семечко, вода, солнце. Что дальше?'),
    pattern: [0, 1, 2, 0, 1, 2, 0],
    art: ['sprout', 'drop', 'sun'],
  },
  {
    icon: 'sun',
    title: t('Summer splash', 'Летние брызги'),
    task: t('Copy the beach rhythm.', 'Повтори пляжный ритм.'),
    pattern: [1, 1, 0, 1, 1, 0, 1, 1, 0],
    art: ['sun', 'drop', 'ball'],
  },
  {
    icon: 'leaf',
    title: t('Harvest lights', 'Осенние огни'),
    task: t('Finish the lantern pattern.', 'Закончи узор из фонариков.'),
    pattern: [0, 1, 2, 1, 0, 1, 2, 1, 0],
    art: ['leaf', 'fire', 'star'],
  },
  {
    icon: 'snow',
    title: t('Winter sparkle', 'Зимние искры'),
    task: t('Make the second half a mirror image.', 'Повтори первую половину в обратном порядке.'),
    pattern: [0, 2, 1, 0, 0, 1, 2, 0],
    art: ['snow', 'star', 'mirror'],
  },
]
export const recipes = [
  [0, 1, 2],
  [2, 0, 0, 1],
  [1, 2, 0, 2, 1],
]
export const belt = [0, 2, 1, 1, 0, 2, 1, 2, 0]
// Some crates travel to the same bin. Compare the picture on each bin.
export const bins = [1, 0, 1]
export const bugs = [
  { pattern: [0, 1, 0, 1, 0, 1], index: 3 },
  { pattern: [2, 1, 0, 2, 1, 0], index: 4 },
  { pattern: [0, 0, 1, 0, 0, 1], index: 2 },
]
export const broken = (q: (typeof bugs)[number]) => q.pattern.map((n, i) => (i === q.index ? (n + 1) % 3 : n))
