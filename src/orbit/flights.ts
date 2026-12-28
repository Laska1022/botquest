import type { Local } from '../types'
import type { Trial } from './trials'

const pair = (en: string, ru: string): Local => ({ en, ru })

export const flights: Trial[] = [
  {
    title: pair('Twin launch', 'Двойной старт'),
    mission: pair(
      'Both robots start together. The blue belt gives Nova one extra step. Whoever arrives first waits.',
      'Роботы стартуют вместе. Синяя лента продвинет Нову на клетку дальше. Кто прилетит первым, подождёт.',
    ),
    hint: pair(
      'Count three steps right for BIKO. Nova needs one fewer.',
      'БИКО нужно три шага вправо. Нове на один меньше.',
    ),
    grid: ['A..*', 'B.>+'],
    reference: ['RRR', 'RR'],
  },
  {
    title: pair('Rush hour', 'Час пик'),
    mission: pair(
      'BIKO rides the belt right into Nova’s path! Decide who waits before the crossing.',
      'Лента везёт БИКО прямо наперерез Нове! Решите, кто подождёт перед перекрёстком.',
    ),
    hint: pair(
      'The belt puts BIKO on the crossing on turn two. Let Nova pass on turn three.',
      'Лента доставит БИКО на перекрёсток на втором ходу. Пусть Нова пройдёт на третьем.',
    ),
    grid: ['   +  ', 'A.>..*', '   .  ', '   B  '],
    reference: ['RRRR', 'WUUU'],
  },
  {
    title: pair('Swap the sky', 'Небо на двоих'),
    mission: pair(
      'Trade lanes through the purple rings. A belt can send you straight through a ring in one turn!',
      'Поменяйтесь дорожками через фиолетовые кольца. Лента может отправить тебя в кольцо за один ход!',
    ),
    hint: pair(
      'On the first turn Nova lands on the upper ring. Move off it as BIKO enters.',
      'Первым ходом Нова попадает на верхнее кольцо. Сойди с него, пока БИКО заходит.',
    ),
    grid: ['A.O.>+', '      ', 'B>O..*'],
    reference: ['RRRRR', 'RRR'],
  },
  {
    title: pair('Tide clock', 'Часы прилива'),
    mission: pair(
      'The crab and ferry swap docks each turn. BIKO must dodge the crab while Nova rides the ferry.',
      'Краб и паром меняют места каждый ход. БИКО нужно разминуться с крабом, а Нове — попасть на паром.',
    ),
    hint: pair(
      'Nova boards on turn three. BIKO passes the red dot on turn four.',
      'Нова садится на паром на третьем ходу. БИКО проходит красную точку на четвёртом.',
    ),
    grid: ['   ! ', 'A..!*', 'B.~  ', '  ~.+'],
    reference: ['RRWRR', 'RWRRR'],
  },
  {
    title: pair('The double lock', 'Двойной замок'),
    mission: pair(
      'Dodge the crab and press both orange pads together. When the king leaves, finish at both stars!',
      'Обойдите краба и одновременно нажмите обе оранжевые кнопки. Когда король уйдёт, доберитесь до обеих звёзд!',
    ),
    hint: pair(
      'Nova can cross the red dot on turn three. Let BIKO wait on the pad until turn four ends.',
      'Нова пройдёт красную точку на третьем ходу. Пусть БИКО ждёт на кнопке до конца четвёртого хода.',
    ),
    grid: ['A.>SG*', 'B.!S>+', '  !   '],
    reference: ['RRWWRR', 'RWRRR'],
  },
]
