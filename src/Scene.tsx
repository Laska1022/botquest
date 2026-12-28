import { useId } from 'react'
import { Biko, type Mood } from './Biko'
import { Icon } from './Icon'
import { WorldLife } from './WorldLife'
import { GuardianFace } from './GuardianFace'
import { Pet } from './ShipArt'
import { asset } from './asset'
import type { Level, State, Pos } from './types'
export const themes = [
  'sea',
  'valley',
  'forest',
  'sea',
  'city',
  'caves',
  'lab',
  'factory',
  'station',
  'space',
]
export const tones = [0, 0, 0, 35, 0, 0, 0, 0, 0, 0]
export function Ship({ flying = false }: { flying?: boolean }) {
  return (
    <svg className={flying ? 'ship launch' : 'ship'} viewBox="0 0 120 150" aria-hidden>
      <path fill="#fb733c" d="M43 102q-9 25 17 46 23-19 17-46" />
      <path fill="#fff674" d="M49 103q-4 19 11 30 13-12 11-30" />
      <path fill="#ec475c" d="M30 60Q2 80 12 123L42 97h36l30 26Q118 80 90 60" />
      <path fill="#263b66" d="M33 78h54l-6 34H39Z" />
      <path fill="#bdd8ee" d="M34 97Q15 32 60 3q43 30 26 94" />
      <path fill="white" d="M34 97Q15 32 60 3q16 38 7 94" />
      <path fill="#ff6659" d="M34 32Q42 13 60 3q18 12 25 29Z" />
      <circle cx="60" cy="60" r="18" stroke="#0a6996" strokeWidth="6" fill="#41efed" />
      <path fill="white" d="M47 60Q47 46 62 47Z" />
    </svg>
  )
}
function Item({ tile, variant }: { tile: string; variant: number }) {
  switch (tile) {
    case '#':
      return (
        <g>
          <ellipse cy="22" rx="47" ry="16" fill="#71492466" />
          <image x="-57" y="-69" width="114" height="114" href={asset('rock' + variant + '.webp')} />
        </g>
      )
    case 'C':
      return (
        <g className="bob">
          <Icon name="crystal" size={70} />
        </g>
      )
    case 'D':
      return (
        <g>
          <rect
            x="-46"
            y="-58"
            width="92"
            height="87"
            rx="13"
            fill="#31486b"
            stroke="#9bbcca"
            strokeWidth="6"
          />
          <path stroke="#ff7251" strokeWidth="8" d="M-34-48v64m68-64v64" />
          <svg x="-23" y="-40" color="#ffcc48" width="46" height="46">
            <Icon name="lock" size={46} />
          </svg>
        </g>
      )
    case 'E':
    case 'S':
    case 's':
      return (
        <g>
          <ellipse fill="#1a5772" rx="49" ry="30" cy="10" />
          <ellipse
            fill={tile === 'E' ? '#15c3f8' : tile === 'S' ? '#fa622e' : '#3acd4e'}
            rx="43"
            ry="27"
            stroke="#e0ffff"
            strokeWidth="4"
          />
          <svg x="-21" y="-21" width="42" height="42" color="white">
            <Icon name={tile === 'E' ? 'bolt' : tile === 's' ? 'check' : 'hand'} size={42} />
          </svg>
        </g>
      )
  }
}
export function Scene({
  level,
  state: s,
  mood,
  part,
  paint,
  hat,
  focus,
  walking,
  description,
  buddy = 0,
  pet = 0,
}: {
  level: Level
  state: State
  mood: Mood
  part?: number
  paint: number
  hat: number
  focus?: Pos
  walking: boolean
  description: string
  buddy?: number
  pet?: number
}) {
  const uid = useId()
  const rows = s.grid.length,
    cols = s.grid[0].length
  const w = 760 / cols,
    h = 458 / rows,
    u = Math.min(w / 120, h / 76, 1.7)
  const xy = ({ x, y }: Pos) => [
    500 + (x - (cols - 1) / 2) * w * (0.94 + (0.12 * (y + 0.5)) / rows),
    102 + (y + 0.5) * h,
  ]
  const [bx, by] = xy(s)
  const cells = s.grid.flatMap((row, y) => [...row].map((tile, x) => ({ tile, x, y })))
  const here = ({ x, y }: Pos) => x === s.x && y === s.y
  const last = level.id === '10-15'
  const guardian = level.id.startsWith('guardian-')
  return (
    <svg
      viewBox="0 0 1000 800"
      className={'scene' + (walking ? ' walking' : '')}
      role="img"
      aria-label={description}
    >
      <defs>
        {Object.entries({
          stone: ['#fffef2', '#f8edcd', '#ead7aa'],
          edge: ['#e7c58a', '#ce9759', '#ae7438'],
          start: ['#9ffff1', '#3ce6ce', '#1cc3bd'],
          end: ['#fff993', '#ffdc42', '#ffb320'],
        }).map(([id, colors]) => (
          <linearGradient id={id} key={id} x1=".1" x2=".42" y2="1">
            {colors.map((c, i) => (
              <stop key={c} offset={i / 2} stopColor={c} />
            ))}
          </linearGradient>
        ))}
        <radialGradient id={uid}>
          <stop stopColor="#fffcb6" />
          <stop offset=".55" stopColor="#ffed5099" />
          <stop offset="1" stopColor="#fff32c00" />
        </radialGradient>
      </defs>
      <ellipse cx="500" cy="670" rx="466" ry="78" fill="#01476e55" />
      <image
        href={asset('island.webp')}
        x="0"
        y="0"
        width="1000"
        height="800"
        preserveAspectRatio="none"
        style={{
          filter:
            level.world === 1
              ? ''
              : 'hue-rotate(' + [0, 185, 26, -12, 100, 218, 145, 278, 52, 180][level.world - 1] + 'deg)',
        }}
      />
      <WorldLife world={level.world} visitor={!guardian} />
      {guardian && (
        <g transform="translate(853 625)">
          <ellipse cy="45" rx="61" ry="11" fill="#07183e66" />
          <g className="questFriend">
            <svg x="-72" y="-90" width="144" height="144">
              <GuardianFace world={level.world} happy={mood === 'celebrate' || mood === 'happy'} />
            </svg>
          </g>
        </g>
      )}
      {buddy > 0 && buddy !== (guardian ? level.world : 0) && (
        <g transform="translate(342 658)">
          <ellipse cy="27" rx="38" ry="8" fill="#091b5466" />
          <g className="questFriend">
            <svg x="-48" y="-58" width="96" height="96">
              <GuardianFace world={buddy} happy />
            </svg>
          </g>
        </g>
      )}
      {cells.map(({ x, y }) => {
        const [a, b] = xy({ x, y }),
          goal = x === level.goal.x && y === level.goal.y,
          start = x === level.start.x && y === level.start.y
        const k = 0.94 + (0.12 * (y + 0.5)) / rows
        return (
          <g
            key={y + '-' + x}
            transform={`translate(${a} ${b}) matrix(${k} 0 ${((a - 500) * 0.12) / 458} 1 0 0)`}
          >
            <rect
              x={-w * 0.485}
              y={-h * 0.49}
              width={w * 0.97}
              height={h * 1.09}
              rx={u * 11}
              fill="#6b621c"
              stroke="#686b24"
              strokeWidth={u * 3}
            />
            <rect
              x={-w * 0.48}
              y={-h * 0.45}
              width={w * 0.96}
              height={h * 1.025}
              rx={u * 11}
              fill="url(#edge)"
            />
            <rect
              x={-w * 0.475}
              y={-h * 0.5}
              width={w * 0.95}
              height={h * 0.94}
              strokeWidth={u * 2.7}
              stroke={start ? '#a7fffa' : '#fffdeb'}
              fill={'url(#' + (goal ? 'end' : start ? 'start' : 'stone') + ')'}
              rx={u * 10}
            />
            {!goal && !start && (
              <path
                d={`M${-w * 0.36} ${-h * 0.32}h${w * 0.11}m${w * 0.46} ${h * 0.6}h${w * 0.08}`}
                strokeWidth={u * 3.2}
                stroke="#d8bc894f"
                strokeLinecap="round"
              />
            )}
            {focus?.x === x && focus.y === y && (
              <rect
                className="pulse"
                x={-w * 0.43}
                y={-h * 0.44}
                width={w * 0.86}
                height={h * 0.82}
                rx="12"
                stroke="#ef572b"
                strokeWidth={8 * u}
                fill="#fff33799"
              />
            )}
          </g>
        )
      })}
      {cells.map((cell) => {
        const { x, y, tile } = cell,
          [a, b] = xy(cell),
          goal = x === level.goal.x && y === level.goal.y
        if (!goal && tile === '.') return null
        return (
          <g key={y + '-' + x} transform={`translate(${a} ${b}) scale(${u})`}>
            {goal && (
              <>
                <ellipse rx="46" ry="24" cy="6" fill="#de7804" />
                <ellipse rx="46" ry="24" fill="#ffee57" stroke="white" strokeWidth="4" />
                {!here(cell) && (
                  <g transform={tile === '.' ? 'translate(0 -31)' : 'translate(30 -35) scale(.55)'}>
                    <circle r="72" fill={'url(#' + uid + ')'} />
                    <g className="bob">
                      {last ? (
                        <svg x="-43" y="-70" width="86" height="108">
                          <Ship />
                        </svg>
                      ) : (
                        <svg x="-40" y="-42" width="80" height="80" className="goal">
                          <Icon name="star" size={80} />
                        </svg>
                      )}
                      {[
                        [40, -32],
                        [-42, -12],
                        [27, 26],
                        [-30, -43],
                      ].map(([x, y]) => (
                        <path
                          key={x}
                          transform={`translate(${x} ${y})`}
                          fill="white"
                          d="M0-9 2-2 8 0 2 2 0 9 -2 2 -8 0 -2-2Z"
                        />
                      ))}
                    </g>
                  </g>
                )}
              </>
            )}
            <g transform={tile === 'C' ? 'translate(-35 -55)' : ''}>
              <Item tile={tile} variant={(3 * x + Math.floor(y / 2)) % 4} />
            </g>
          </g>
        )
      })}
      <g className="travel" style={{ transform: `translate(${bx}px,${by}px) scale(${u})` }}>
        <ellipse cy="10" rx="44" ry="18" fill="#654c3777" />
        <g key={s.dir} className="turn">
          <svg x="-52" y="-108" width="104" height="127" overflow="visible">
            <Biko dir={s.dir} mood={mood} paint={paint} hat={hat} part={part} />
            {mood === 'puzzled' && (
              <g className="botOops" fill="#ffe354" stroke="#70477d" strokeWidth="1.8" aria-hidden>
                <path d="M20 8 24 15 32 17 24 21 21 29 17 21 8 18 17 15Z" />
                <path d="M94 0 97 8 105 11 97 14 94 21 91 14 84 10 90 8Z" />
              </g>
            )}
          </svg>
        </g>
        {pet > 0 && (
          <svg x={s.dir === 3 ? 38 : -77} y="-39" width="39" height="39" className="fieldPet">
            <Pet kind={pet} />
          </svg>
        )}
        <g
          transform={`translate(${[0, 59, 0, -59][s.dir]} ${[-115, -4, 30, -4][s.dir]}) rotate(${s.dir * 90})`}
        >
          <path
            d="M0-19 17 9 0 4 -17 9Z"
            fill="#ff7800"
            stroke="white"
            strokeWidth="4"
            strokeLinejoin="round"
            className="pointer"
          />
        </g>
        {['C', 'S', 'E', 's'].includes(s.grid[s.y][s.x]) && (
          <svg x="-65" y="-25" width="31" height="31" color="#165481">
            <Icon
              name={s.grid[s.y][s.x] === 'C' ? 'crystal' : s.grid[s.y][s.x] === 'E' ? 'bolt' : 'hand'}
              size={31}
            />
          </svg>
        )}
      </g>
    </svg>
  )
}
