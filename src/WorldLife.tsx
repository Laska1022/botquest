import { pair } from './strings'
import { Icon } from './Icon'
import type { Lang } from './types'

const residents = [
  [
    '#ff9145',
    pair('Sunny', 'Солнышко'),
    pair(
      'My beacon went dark. Can you follow the stars and send a signal?',
      'Мой маяк погас. Пройди по звёздам и отправь сигнал!',
    ),
  ],
  [
    '#ce85ff',
    pair('Vivi', 'Виви'),
    pair(
      'Our crystal cart is stuck. Can you start the conveyor?',
      'Вагонетка с кристаллами застряла. Запустишь ленту?',
    ),
  ],
  [
    '#87d944',
    pair('Bramble', 'Веточка'),
    pair(
      'I saw a wing vanish into a violet ring. Find the other end!',
      'Крыло исчезло в фиолетовом кольце. Найди выход!',
    ),
  ],
  [
    '#33beee',
    pair('Skipper', 'Шкипер'),
    pair(
      'The ferry is moving. Can you time a jump to the other island?',
      'Паром плывёт. Когда пора прыгнуть на борт?',
    ),
  ],
  [
    '#ff6b89',
    pair('Zip', 'Зип'),
    pair(
      'The street is busy today. Help me cross after the crab!',
      'На улице тесно. Помоги мне пройти за крабом!',
    ),
  ],
  [
    '#f5ae31',
    pair('Torch', 'Огонёк'),
    pair(
      'It’s dark in the tunnel. Save enough sparks to reach the charger.',
      'В тоннеле темно. Сбереги искры до станции зарядки.',
    ),
  ],
  [
    '#46d6cc',
    pair('Dew', 'Капля'),
    pair(
      'The lab needs a weather forecast. Can one plan work in rain and sun?',
      'В лаборатории нужен прогноз. Один план сработает и в дождь, и в солнце?',
    ),
  ],
  [
    '#7799ff',
    pair('Rivet', 'Винтик'),
    pair(
      'Nova needs new instructions. Show her how to reuse a dance step.',
      'Нове нужны команды. Научи её повторять танец.',
    ),
  ],
  [
    '#f08ad7',
    pair('Echo', 'Эхо'),
    pair(
      'Our signals crossed! Can two robots share the same path?',
      'Сигналы пересеклись! Два робота смогут пройти по одной дорожке?',
    ),
  ],
  [
    '#ffc44c',
    pair('Luna', 'Луна'),
    pair(
      'The king is asleep. Press the two pads together to wake him.',
      'Король уснул. Нажми две кнопки одновременно и разбуди его.',
    ),
  ],
] as const

function Friend({ world }: { world: number }) {
  const [color] = residents[world - 1]
  return (
    <svg className="worldFriend" viewBox="0 0 100 90" aria-hidden>
      <g stroke="#172c65" strokeWidth="4" fill={color} strokeLinejoin="round">
        <path
          d={
            world % 3 === 1
              ? 'M26 34Q0 0 29 10L48 33M62 31Q97-17 83 35'
              : world % 3 === 2
                ? 'M19 33Q-1 38 8 12L39 27M62 30 90 10Q97 38 73 35'
                : 'M44 36Q7 -7 45 8L52 17Q79-8 69 16L56 35'
          }
        />
        <path className="friendWing" d="M23 43Q-2 21 3 46Q10 71 32 57Z" fill="#bcfaff" />
        <path className="friendWing" d="M76 43Q99 21 97 46Q92 71 69 57Z" fill="#bcfaff" />
        <ellipse cx="50" cy="51" rx="35" ry="32" />
        <ellipse cx="50" cy="56" rx="27" ry="21" fill="#fff7d3" stroke="none" />
        <path d="M35 46v7m30-7v7M43 59q7 11 14 0" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M26 60h6m36 0h6" strokeWidth="6" strokeLinecap="round" stroke="#ff8b94" />
        <path d="M26 79h10m28 0h10" strokeLinecap="round" strokeWidth="10" />
      </g>
    </svg>
  )
}

export function Visitor({
  world,
  lang,
  play,
  won,
}: {
  world: number
  lang: Lang
  play: () => void
  won: boolean
}) {
  const [, name, request] = residents[world - 1]
  return (
    <section className="visitor">
      <Friend world={world} />
      <div>
        <strong>{name[lang]}</strong>
        <p>
          {won
            ? lang === 'ru'
              ? 'Сигнал получен! Спасибо, капитан!'
              : 'Signal received! Thanks, Captain!'
            : request[lang]}
        </p>
      </div>
      <button className="action" onClick={play}>
        <Icon name={won ? 'check' : 'bolt'} size={19} />
        {lang === 'ru' ? 'Испытание' : 'Star trial'} {world}
      </button>
    </section>
  )
}

export function WorldLife({ world, visitor = true }: { world: number; visitor?: boolean }) {
  const fall = [1, 2, 3, 4, 6].includes(world)
  return (
    <g aria-hidden>
      {fall && (
        <g transform="translate(205 662)">
          <path d="M-35-23Q-17-32 18-30L33 94Q-2 115-48 92Z" fill="#17caef" fillOpacity=".9" />
          <path
            d="M-22-18-31 88M-9-22-13 99M9-18 16 84"
            stroke="#e1ffff"
            strokeWidth="8"
            className="falls"
            strokeLinecap="round"
            strokeDasharray="14 29"
          />
          <path d="M-52 90Q-46 64-24 83Q-17 64 3 86Q32 65 43 96Q-3 112-54 98Z" fill="#c5fbff" />
        </g>
      )}
      {visitor && (
        <g transform="translate(852 587)">
          <g className="islandFriend">
            <ellipse cy="70" rx="39" ry="8" fill="#0c315b44" />
            <svg x="-45" y="-9" width="94" height="85">
              <Friend world={world} />
            </svg>
          </g>
        </g>
      )}
    </g>
  )
}
