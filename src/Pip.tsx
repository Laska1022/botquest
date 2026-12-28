import { useId } from 'react'
import './pip.css'

export type Expression = 'hello' | 'cheer' | 'scan' | 'think' | 'watch' | 'encourage' | 'spark' | 'charge'
export const shells = [
  ['#fffed6', '#ffed6e', '#ffbd0a', '#f07115', '#b63b22'],
  ['#e4ffff', '#83ffe9', '#17d8c3', '#0089b5', '#22478a'],
  ['#fff4ff', '#e5cbff', '#b68aff', '#7952ed', '#442887'],
  ['#fffcec', '#ffbdc5', '#ff7994', '#ef386d', '#90235a'],
  ['#efffff', '#bbecff', '#57baff', '#2874eb', '#154488'],
]

// Pip floats independently of the grid. Nested pivots let the wings, arms,
// screen and antenna react without disturbing the stable touch target.
export function Pip({
  face = 'hello',
  look = 0,
  beat = 0,
  color = 0,
  crest = 0,
}: {
  face?: Expression
  look?: number
  beat?: number
  color?: number
  crest?: number
}) {
  const id = 'pip' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const fill = (name: string) => 'url(#' + id + name + ')'
  const smile = ['cheer', 'spark', 'encourage'].includes(face)
  const scan = face === 'scan' || face === 'think'
  return (
    <svg viewBox="0 0 160 152" aria-hidden="true" className={'pip pip-' + face} overflow="visible">
      <defs>
        {Object.entries({
          shell: shells[color],
          white: ['#fff', '#fff', '#f4fdff', '#9ccee5', '#466aa5'],
          visor: ['#384981', '#243458', '#101e41', '#14234e', '#134075'],
          glass: ['#fff', '#adfffb', '#58ffff', '#0ad0f2', '#087799'],
          coral: ['#fff', '#ffb093', '#ff7373', '#f63669', '#991642'],
        }).map(([n, colors]) => (
          <radialGradient key={n} id={id + n} cx=".36" cy=".16" r=".91">
            {colors.map((c, i) => (
              <stop key={i} offset={[0, 0.26, 0.6, 0.86, 1][i]} stopColor={c} />
            ))}
          </radialGradient>
        ))}
        <linearGradient id={id + 'jet'} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#e7fffb" />
          <stop offset=".5" stopColor="#42faff" />
          <stop offset="1" stopColor="#45a7ff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={id + 'mask'}>
          <rect x="38" y="41" width="88" height="58" rx="29" />
        </clipPath>
      </defs>
      <ellipse className="pipShadow" fill="#054b744f" cx="80" cy="143" rx="31" ry="5" />
      <g className="pipFloat">
        <g key={face} className="pipAction">
          <g className="pipJet">
            <path d="M65 119Q64 137 80 151 96 138 95 119Z" fill={fill('jet')} />
            <path d="M73 119Q72 128 80 138 88 128 87 119Z" fill="#ecffff" />
          </g>
          <g stroke="#162957" strokeWidth="3.5" strokeLinejoin="round">
            <path d="M50 88q4 42 30 41t30-41" fill={fill('shell')} />
            <path d="M55 108q24 13 50 0l-5 10q-21 10-40 0Z" fill={fill('visor')} />
            <rect x="72" y="116" width="16" height="5" rx="2.5" stroke="none" fill="#4cffff" />
            {[-1, 1].map((sign) => (
              <g key={sign} transform={'translate(80 0) scale(' + sign + ' 1)'}>
                <g className="pipWing">
                  <path d="M46 76Q60 38 77 45Q85 51 72 69Q62 80 46 76Z" fill={fill('white')} />
                  <path d="M52 73L72 54" stroke="#52cef7" strokeLinecap="round" strokeWidth="4" />
                  <path d="M44 78Q75 64 75 79T44 78" fill={fill('glass')} />
                </g>
              </g>
            ))}
            <g className="pipHead">
              <g className="pipSpring">
                <path d="M79 30Q75 13 93 9" fill="none" strokeWidth="5" />
                {crest === 1 ? (
                  <path
                    fill={fill('shell')}
                    strokeLinejoin="round"
                    d="M95 -5 99 4 109 5 102 12 104 22 95 17 86 22 88 12 81 5 91 4Z"
                  />
                ) : crest === 2 ? (
                  <path fill={fill('coral')} d="M95 22Q74 9 84 0Q90 -5 95 3Q101 -5 107 1Q115 10 95 22Z" />
                ) : (
                  <circle cx="95" cy="9" r="9" fill={fill('coral')} />
                )}
                <circle cx="91" cy="6" r="2.5" fill="white" stroke="none" />
              </g>
              <rect x="21" y="25" width="118" height="85" rx="42" fill={fill('shell')} />
              <path
                d="M39 45Q50 32 67 32"
                stroke="#fffbd1"
                strokeWidth="5"
                strokeLinecap="round"
                fill="none"
              />
              <rect
                x="35"
                y="39"
                width="94"
                height="62"
                rx="30"
                fill={fill('visor')}
                stroke={shells[color][4]}
                strokeWidth="4"
              />
              <path d="M44 63Q49 43 77 45" fill="none" stroke="#7489b5" strokeLinecap="round" />
              <rect x="16" y="58" width="13" height="27" rx="6" fill={fill('white')} />
              <rect x="132" y="58" width="13" height="27" rx="6" fill={fill('white')} />
              <g stroke="none" fill="#ff7791">
                <ellipse cx="52" cy="82" rx="7" ry="3.5" />
                <ellipse cx="112" cy="82" rx="7" ry="3.5" />
              </g>
              <g
                className="pipGaze"
                style={{ transform: 'translate(' + look * 5 + 'px,' + (face === 'watch' ? 4 : 0) + 'px)' }}
              >
                <g className="pipEyes" stroke="none">
                  {[62, 102].map((x) =>
                    smile ? (
                      <path
                        key={x}
                        d={`M${x - 7} 71 q7-17 14 0`}
                        stroke="#59fffc"
                        strokeWidth="6"
                        strokeLinecap="round"
                        fill="none"
                      />
                    ) : (
                      <g key={x}>
                        <rect
                          x={x - 6}
                          y={face === 'charge' ? 68 : 56}
                          width="13"
                          height={face === 'charge' ? 5 : 21}
                          rx="6.5"
                          fill={fill('glass')}
                        />
                        <circle cx={x - 1} cy={face === 'charge' ? 70 : 61} r="2.7" fill="white" />
                      </g>
                    ),
                  )}
                </g>
                {scan ? (
                  <ellipse cx="82" cy="82" rx="4" ry="5" fill="#6fffff" stroke="none" />
                ) : (
                  <path
                    d={smile ? 'M74 80Q82 97 90 80Z' : 'M76 81Q82 88 88 81'}
                    stroke="#63ffff"
                    strokeWidth="3.8"
                    strokeLinecap="round"
                    fill={smile ? '#ff507b' : 'none'}
                  />
                )}
              </g>
              {scan && (
                <g clipPath={'url(#' + id + 'mask)'}>
                  <rect
                    className="pipBeam"
                    x="30"
                    y="42"
                    width="106"
                    height="6"
                    fill="#7affff"
                    opacity=".65"
                    stroke="none"
                  />
                </g>
              )}
            </g>
            {[-1, 1].map((sign) => (
              <g key={sign} transform={'translate(80 0) scale(' + sign + ' 1)'}>
                <g className={sign === -1 ? 'pipWave' : 'pipPoint'}>
                  <path d="M35 104Q46 115 52 116" fill="none" strokeWidth="9" strokeLinecap="round" />
                  <path
                    d="M46 114C44 121 52 130 58 128C72 124 68 110 63 110Q60 100 55 105L54 110Z"
                    fill={fill('white')}
                  />
                </g>
              </g>
            ))}
          </g>
          <g key={beat} className="pipGlints">
            {[
              [10, 37],
              [132, 12],
              [147, 102],
              [26, 13],
            ].map(([x, y], i) => (
              <path
                key={x}
                transform={`translate(${x} ${y}) scale(${i % 2 ? 0.75 : 1})`}
                d="M0-12Q2-2 10 0Q2 2 0 12Q-2 2-10 0Q-2-2 0-12"
                stroke="#fff"
                strokeWidth="2"
                fill="#ffda28"
              />
            ))}
          </g>
        </g>
      </g>
    </svg>
  )
}
