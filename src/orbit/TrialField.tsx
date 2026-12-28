import { useId } from 'react'
import { Biko } from '../Biko'
import { Icon } from '../Icon'
import type { Lang } from '../types'
import { moving, star, type Snapshot, type Trial } from './trials'

export function Nova() {
  return (
    <g stroke="#292756" strokeWidth="2.5" strokeLinejoin="round">
      <path fill="#ffa026" d="M-15 0-30-19v-9l20 9H10l20-9v9L15 0Z" />
      <path d="M-30-27v-9m60 9v-9" strokeWidth="4" />
      <path d="M-39-36h18m42 0h18" strokeLinecap="round" stroke="#a5ffff" strokeWidth="6" />
      <path fill="#fff3cc" d="M-19-7v11l-6 7M19-7v11l6 7" />
      <rect x="-25" y="-34" width="50" height="39" rx="17" fill="#ff9938" />
      <path d="M-17-27q7-7 22-4" fill="none" stroke="#ffef8c" strokeWidth="4" strokeLinecap="round" />
      <rect x="-18" y="-25" width="36" height="22" rx="10" fill="#26355d" stroke="#fff1b1" />
      <path d="M-8-17v5m16-5v5" stroke="#ffed69" strokeWidth="5" strokeLinecap="round" />
    </g>
  )
}

function Guard({ king }: { king: boolean }) {
  return (
    <g stroke="#55204e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      {king ? (
        <path fill="#ffbd28" d="M-16-29l-4-17 12 6 8-12 8 12 12-6-4 17Z" />
      ) : (
        <path fill="#ff6d72" d="M-17 0Q-48-14-31-27l2 10 9-6q6 9-4 12M17 0Q48-14 31-27l-2 10-9-6q-6 9 4 12" />
      )}
      <path fill={king ? '#c682ff' : '#ff6d72'} d="M-24 0q-3-34 24-34T24 0Q15 12 8 2 0 15-8 2-17 12-24 0Z" />
      <path d="M-9-19v5m18-5v5" strokeWidth="6" />
      <path d={king ? 'M-13-19h7m12 0h7M-4-7q4-4 8 0' : 'M-4-8q4 3 8 0'} fill="none" />
    </g>
  )
}

export function TrialField({ trial, s, lang, won }: { trial: Trial; s: Snapshot; lang: Lang; won: boolean }) {
  const id = useId()
  const map = trial.grid.join('')
  const cols = trial.grid[0].length,
    rows = trial.grid.length
  const w = Math.max(400, cols * 80 + 40),
    h = Math.max(230, rows * 68 + 82)
  const position = (p: number) =>
    'translate(' +
    (w / 2 + ((p % cols) - (cols - 1) / 2) * 80) +
    'px, ' +
    (h / 2 + (Math.floor(p / cols) - (rows - 1) / 2) * 68 + 13) +
    'px)'
  const finish = star(trial, s.rain)
  const ferry = moving(map, '~', s.tick),
    crab = moving(map, '!', s.tick)
  const ru = lang === 'ru'
  const names: Record<string, string> = {
    ' ': ru ? 'пропасть' : 'gap',
    '>': ru ? 'лента вправо' : 'belt right',
    O: ru ? 'портал' : 'portal',
    '~': ru ? 'причал' : 'dock',
    '!': ru ? 'точка' : 'dot',
    E: ru ? 'заряд' : 'charge',
    G: s.gate ? (ru ? 'открыто' : 'open') : ru ? 'король' : 'king',
    S: ru ? 'кнопка' : 'pad',
    '+': ru ? 'серебряная звезда' : 'silver star',
  }
  const nova = ru ? 'Нова' : 'Nova'
  const description = trial.grid
    .map((line, y) =>
      [...line]
        .map((tile, x) => {
          const p = y * cols + x
          if (p === s.a) return trial.drone ? nova : ru ? 'БИКО' : 'BIKO'
          if (p === s.b) return nova
          if (p === finish) return ru ? 'звезда' : 'star'
          if (p === ferry) return ru ? 'паром' : 'ferry'
          if (p === crab) return ru ? 'краб' : 'crab'
          return names[tile] ?? (ru ? 'пол' : 'floor')
        })
        .join(', '),
    )
    .join('. ')
  return (
    <svg className="orbit-field" viewBox={'0 0 ' + w + ' ' + h} role="img" aria-label={description}>
      <defs>
        <linearGradient id={id + 'sky'} x2=".2" y2="1">
          <stop stopColor={s.rain ? '#16305b' : '#2b246c'} />
          <stop offset="1" stopColor={s.rain ? '#507f99' : '#176bb6'} />
        </linearGradient>
        <linearGradient id={id + 'ice'} x2="0" y2="1">
          <stop stopColor="white" />
          <stop offset="1" stopColor="#9de0f9" />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill={'url(#' + id + 'sky)'} />
      {Array.from({ length: 54 }, (_, i) => (
        <path
          key={i}
          fill="white"
          d={s.rain ? 'M0-5 2-4-3 4Z' : 'M0-4 1-1 4 0 1 1 0 4-1 1-4 0-1-1Z'}
          opacity={i % 3 ? 0.4 : 0.9}
          transform={
            'translate(' +
            ((i * 113) % w) +
            ' ' +
            ((i * 97 + 17) % h) +
            ') scale(' +
            (0.35 + (i % 4) * 0.23) +
            ')'
          }
        />
      ))}
      <g transform={'translate(' + (w - 43) + ' 39) rotate(-21)'} opacity=".86">
        <circle r="25" fill="#ffa16c" />
        <path d="M-22 0q7-27 39-16" fill="none" stroke="#ffda80" strokeWidth="5" />
        <path d="M-25-4C-86 15 86 15 25-4" fill="none" stroke="#ffb2d7" strokeWidth="6" />
      </g>
      <ellipse cx={w * 0.22} cy={h + 104} rx={w * 0.69} ry="124" fill="#6ed9ff" opacity=".34" />
      <ellipse cx={w * 0.22} cy={h + 113} rx={w * 0.69} ry="124" fill="#463a94" opacity=".69" />
      {[...map].map((tile, p) => {
        if (tile === ' ') return null
        const special = p === finish || tile === '+'
        return (
          <g key={p} style={{ transform: position(p) }}>
            {tile === '~' ? (
              <rect
                x="-36"
                y="-27"
                width="72"
                height="54"
                rx="12"
                fill="#133977"
                stroke="#7affdd"
                strokeWidth="3"
                strokeDasharray="7 4"
              />
            ) : (
              <>
                <rect x="-38" y="-23" width="76" height="63" rx="12" fill="#133168" />
                <rect x="-38" y="-23" width="76" height="59" rx="12" fill={special ? '#e69736' : '#4a92c6'} />
                <rect
                  x="-37"
                  y="-30"
                  width="74"
                  height="56"
                  rx="11"
                  fill={
                    p === finish
                      ? '#ffdc73'
                      : tile === 'A' || tile === 'B'
                        ? '#6fefdb'
                        : 'url(#' + id + 'ice)'
                  }
                  stroke={special ? '#fffbe6' : '#c1efff'}
                  strokeWidth="2.5"
                />
              </>
            )}
            {special && p !== s.a && p !== s.b && (
              <svg
                x="-27"
                y="-32"
                width="54"
                height="54"
                style={{ filter: tile === '+' ? 'grayscale(1) brightness(1.14)' : '' }}
              >
                <Icon name="star" size={54} />
              </svg>
            )}
            {tile === '>' && (
              <path
                d="M-23-17l15 15-15 15m21-30 15 15-15 15m20-30 15 15-15 15"
                fill="none"
                stroke="#196da5"
                strokeWidth="9"
                strokeLinejoin="round"
              />
            )}
            {tile === 'O' && (
              <>
                <ellipse rx="29" ry="19" fill="#3d2165" stroke="#9028c7" strokeWidth="6" />
                <ellipse rx="23" ry="14" fill="none" stroke="#fea0ff" strokeWidth="4" />
              </>
            )}
            {tile === '!' && <circle r="10" fill="#e93556" stroke="#fff" strokeWidth="3" />}
            {tile === 'E' && (
              <svg x="-23" y="-26" width="46" height="46" color="#0658a5">
                <Icon name="bolt" size={46} />
              </svg>
            )}
            {tile === 'S' && (
              <ellipse
                rx="31"
                ry="18"
                fill={p === s.a || p === s.b || s.gate ? '#08aa68' : '#ff7636'}
                stroke="#fff"
                strokeWidth="5"
              />
            )}
            {tile === 'G' && !s.gate && <Guard king />}
          </g>
        )
      })}
      {ferry >= 0 && (
        <g className="orbit-mover" style={{ transform: position(ferry) }}>
          <rect
            x="-37"
            y="-20"
            width="74"
            height="53"
            rx="15"
            fill="#11817a"
            stroke="#163965"
            strokeWidth="3"
          />
          <rect
            x="-37"
            y="-26"
            width="74"
            height="48"
            rx="15"
            fill="#43e1a8"
            stroke="#d9fff0"
            strokeWidth="3"
          />
          <path d="M-10-9 0-18 10-9m-20 14 10 9L10 5" fill="none" stroke="#10745d" strokeWidth="6" />
        </g>
      )}
      {crab >= 0 && (
        <g className="orbit-mover" style={{ transform: position(crab) }}>
          <Guard king={false} />
        </g>
      )}
      {[s.a, s.b].map(
        (p, i) =>
          p >= 0 && (
            <g className="orbit-mover" key={i} style={{ transform: position(p) }}>
              <ellipse cy="9" rx="27" ry="10" fill="#07285955" />
              {i || trial.drone ? (
                <Nova />
              ) : (
                <svg x="-31" y="-60" width="62" height="76" overflow="visible">
                  <Biko mood={won ? 'happy' : s.fault ? 'puzzled' : 'curious'} />
                </svg>
              )}
            </g>
          ),
      )}
    </svg>
  )
}
