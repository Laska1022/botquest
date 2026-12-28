import { useId } from 'react'
import { asset } from '../asset'
import { steps } from './shared'

export function House({ id, paint = 0 }: { id: number; paint?: number }) {
  return (
    <span
      className="skyHouse"
      aria-hidden
      style={{
        backgroundImage: 'url(' + asset('village.webp') + ')',
        backgroundPosition: (id % 3) * 50 + '% ' + (id < 3 ? 0 : 100) + '%',
        filter: paint ? 'hue-rotate(' + paint * 60 + 'deg)' : undefined,
      }}
    />
  )
}
export function Planet({ id }: { id: number }) {
  return (
    <span
      className="littlePlanet"
      aria-hidden
      style={{
        backgroundImage: 'url(' + asset('voyages-' + (id < 6 ? 'a' : 'b') + '.webp') + ')',
        backgroundPosition: (id % 3) * 50 + '% ' + (id % 6 < 3 ? 0 : 100) + '%',
        clipPath: id % 6 < 3 ? 'inset(0 0 2% 0)' : undefined,
      }}
    />
  )
}

const symbols: Record<string, [string, string, string?]> = {
  leaf: ['#27de9c', 'M14 46 Q-2 10 54 6 Q62 56 20 51L8 59Z', 'M11 55 42 23M24 42V29M31 35H42'],
  drop: ['#57e7ff', 'M33 4Q49 26 52 35A21 21 0 1 1 12 35Q17 22 33 4Z', 'M22 37Q19 44 29 48'],
  candy: [
    '#ff75aa',
    'M20 16 16 7 4 16 10 29 18 26A17 17 0 0 0 39 48L48 59 60 49 55 34 47 37A18 18 0 0 0 20 16Z',
    'M20 21Q16 43 42 46M25 16Q27 36 48 36',
  ],
  key: [
    '#ffd440',
    'M46 4A15 15 0 1 0 39 33L24 48 16 43 6 53 14 60 48 30 A14 14 0 0 0 46 4ZM41 13a6 6 0 1 1-1 12a6 6 0 1 1 1-12',
  ],
  clock: ['#96ddff', 'M32 7A25 25 0 1 1 31.9 7Z', 'M32 16V33L44 39'],
  mirror: ['#b0f4ff', 'M30 3 50 11 58 27 32 60 5 29 12 11Z', 'M9 28H53M15 13 32 55 48 13M24 26 32 7 40 26'],
  fire: [
    '#ff8d39',
    'M15 28 22 34Q20 19 36 4Q36 19 48 24L51 17C63 35 54 60 32 60Q5 56 15 28Z',
    'M28 51Q20 44 34 31Q33 40 42 43L38 51',
  ],
  bolt: ['#ffdb33', 'M27 4H52L36 24H55L20 60 25 37H9Z'],
  sprout: [
    '#86eb68',
    'M32 59Q32 38 36 32Q55 35 58 9Q32 8 31 29Q26 12 5 17Q6 40 27 38L28 59Z',
    'M17 25 30 37 46 20',
  ],
  orbit: ['#ac8aff', 'M32 8A24 24 0 1 1 31.9 8Z', 'M10 29Q-7 42 7 44C35 44 76 16 52 18'],
  ball: [
    '#ffffff',
    'M32 6A26 26 0 1 1 31.9 6Z',
    'M32 20 43 29 39 42H24L20 29 32 20V8M20 29 7 24M24 42 15 51M39 42 48 51M43 29 55 24',
  ],
  train: [
    '#ff9d42',
    'M14 51V15Q14 5 30 5H36Q51 5 51 15V51ZM21 15H43V30H21Z',
    'M22 40H24M40 40H42M22 51 14 60M42 51 50 60',
  ],
  egg: ['#9dffe6', 'M32 4C58 4 68 59 32 59C-4 59 6 4 32 4Z', 'M27 18H29M39 31H41M21 41H23M35 49H37'],
  flag: ['#ff6b83', 'M13 57V9Q24 1 34 10T55 8V37Q44 45 34 37T13 36Z'],
  star: ['#ffda46', 'M32 4 41 22 61 25 46 39 51 59 32 49 13 59 18 39 3 25 23 22Z', 'M24 28 29 27 32 21'],
  game: [
    '#a5a0ff',
    'M11 15H53Q59 23 60 48Q58 60 43 42H21Q4 60 4 48Q4 27 11 15Z',
    'M19 23V35M13 29H25M41 31H42M47 25H48',
  ],
  music: ['#ff90d4', 'M22 41V12L55 5V44A10 8 0 1 1 47 36V19L29 23V49A11 9 0 1 1 22 41Z'],
  dish: ['#ffb955', 'M8 28Q-2 5 25 9Q36-3 47 11Q67 9 58 30L50 33V53H16V33Z', 'M19 43H47M31 20V34'],
  bug: [
    '#77eac5',
    'M19 25A13 12 0 0 1 45 25Q57 56 32 58Q6 56 19 25Z',
    'M19 28H45M32 29V54M24 12 18 5M40 12 46 5M15 31 6 23M48 31 58 23M16 45 7 53M48 45 57 53',
  ],
  sun: [
    '#ffbc34',
    'M25 13 32 3 40 13 53 10 51 24 61 33 50 41 52 54 39 51 31 61 23 50 10 53 13 40 3 32 14 24 11 10Z',
    'M25 22Q19 25 20 33',
  ],
  snow: [
    '#a2faff',
    'M30 3H35V61H30Z',
    'M10 19 54 46M54 19 10 46M24 11 32 18 40 11M24 54 32 47 40 54M10 28 19 25 16 14M54 36 45 39 48 50M17 50 19 39 9 37M47 14 45 25 55 28',
  ],
  box: ['#ffa245', 'M9 11H55V56H9Z', 'M22 13V54M42 13V54M9 28H55'],
}
export function Badge({ icon }: { icon: string }) {
  const [paint, path, line] = symbols[icon] || symbols.star
  const id = useId()
  return (
    <svg className="skyBadge" viewBox="0 0 64 64" aria-hidden>
      <defs>
        <linearGradient id={id} x2=".32" y2="1">
          <stop stopColor="white" />
          <stop offset=".34" stopColor={paint} />
          <stop offset="1" stopColor={paint} />
        </linearGradient>
      </defs>
      <g strokeLinejoin="round" strokeLinecap="round" strokeWidth="3.6">
        <path d={path} fillRule="evenodd" stroke="#183665" fill={'url(#' + id + ')'} />
        {line && <path d={line} stroke="#214673" fill="none" />}
      </g>
    </svg>
  )
}
export function Professor({ happy = false }: { happy?: boolean }) {
  return (
    <svg viewBox="0 0 126 119" className={'glitch' + (happy ? ' happy' : '')} aria-hidden>
      <g stroke="#20205d" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <path
          fill="#93faff"
          d="M32 62Q4 57 8 25L23 34 13 9 41 22 46 3 64 19 86 4 82 23 111 10 103 31 121 26Q118 63 95 66Z"
        />
        <path fill="#fff1e2" d="M29 74V55C29 28 98 31 98 55V74Q103 101 64 102Q22 99 29 74Z" />
        <path fill="#843bbd" d="M35 89Q12 95 13 114H113Q111 96 94 89Z" />
        <path fill="#ffd254" d="M64 101Q38 77 41 114L64 107 86 114Q93 79 64 101Z" />
        {[-1, 1].map((s) => (
          <g key={s} transform={'translate(' + (63 + 21 * s) + ' 59)'}>
            <circle r="20" fill="#ffad27" />
            <circle r="14" fill="#272060" />
            <g className="glitchEyes" stroke="none" fill="#9dfffc">
              <ellipse rx="6" ry="10" />
              <circle cx="-5" cy="-6" r="4" fill="#fff" />
            </g>
          </g>
        ))}
        <path d={happy ? 'M49 84Q62 109 77 84' : 'M52 87Q64 95 76 87'} fill="#f85993" />
        <path d="M63 73Q35 66 24 87Q50 89 63 82Q78 90 104 86Q92 66 63 73Z" fill="#b7f8ff" />
        <ellipse cx="63" cy="74" rx="10" ry="7" fill="#ffa580" />
        <path d="M37 27 58 20" stroke="#fff" strokeWidth="5" />
      </g>
    </svg>
  )
}
export function Confetti() {
  return (
    <span className="skyParty" aria-hidden>
      {steps(18).map((i) => (
        <i
          key={i}
          style={{
            left: ((i * 47) % 100) + '%',
            animationDelay: ((i * 19) % 40) / 80 + 's',
            backgroundColor: ['#ffa60c', '#00bffa', '#ff6996', '#10e8bb'][i % 4],
          }}
        />
      ))}
    </span>
  )
}
