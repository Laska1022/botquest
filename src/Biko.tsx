import { useId } from 'react'

export type Mood =
  'curious' | 'happy' | 'puzzled' | 'surprise' | 'thinking' | 'celebrate' | 'charge' | 'discover'
export const paints = ['#00cfcf', '#ff6d78', '#946fff', '#ffb100', '#7cd73e']
export function Biko({
  dir = 2,
  mood = 'curious',
  paint = 0,
  part = 0,
  hat = 0,
  face = false,
}: {
  dir?: number
  mood?: Mood
  paint?: number
  part?: number
  hat?: number
  face?: boolean
}) {
  const id = 'b' + useId().replace(/[^a-z0-9]/gi, '')
  const c = paints[paint],
    url = (n: string) => 'url(#' + id + n + ')',
    side = dir % 2
  const white = url('w'),
    teal = url('t'),
    dark = url('d'),
    led = url('e')
  const smile = ['happy', 'celebrate', 'discover'].includes(mood)
  return (
    <svg
      className={'biko ' + mood}
      aria-hidden
      viewBox={face ? '2 0 116 91' : '0 0 120 146'}
      overflow="visible"
    >
      <defs>
        {Object.entries({
          w: ['white', '#f8ffff', '#c5deed', '#7f9ebc'],
          t: ['#f1ffff', c, c, '#065078'],
          d: ['#486585', '#152c4d', '#0a1634', '#163f59'],
          e: ['#fff', '#77fffd', '#0affff', '#00defc'],
          a: ['#ffffad', '#ffde29', '#ff9b00', '#df6019'],
        }).map(([n, stops]) => (
          <radialGradient key={n} id={id + n} cx=".36" cy=".18" r=".85">
            {stops.map((s, i) => (
              <stop key={i} stopColor={s} offset={[0, 0.4, 0.7, 1][i]} />
            ))}
          </radialGradient>
        ))}
      </defs>
      <g
        style={{
          transformOrigin: '60px 80px',
          transform: dir === 3 ? 'scaleX(-1)' : 'scaleX(1)',
          transition: 'transform .24s',
        }}
      >
        {!face && (
          <g stroke="#1c4667" strokeWidth="2">
            {[0, 1].map((i) => (
              <g key={i} transform={i ? 'translate(120 0) scale(-1 1)' : undefined}>
                {part === 1 && (
                  <>
                    <path className="botFlame" d="M10 107L16 130 24 108Z" fill="#ffbf24" />
                    <rect x="6" y="80" width="23" height="33" rx="8" fill={dark} />
                    <path d="M5 92Q16 87 29 92V104H5Z" fill="#ff7e40" />
                  </>
                )}
                {part === 2 && (
                  <>
                    <path fill="#ffc91b" d="M30 107Q2 99 1 65L35 84Z" />
                    <path fill="#fff2b5" d="M27 110Q6 106 1 89L29 97Z" />
                  </>
                )}
              </g>
            ))}
            {[34, 65].map((x, i) => (
              <g key={x} className={'foot foot' + i}>
                <rect x={x + 4} y="113" width="18" height="22" rx="8" fill={dark} />
                <rect x={x} y="124" width="29" height="17" rx="8" fill={teal} />
                <rect x={x - 1} y="129" width="31" height="12" rx="6" fill={white} />
                {part === 4 && (
                  <g fill="#ff6757">
                    <rect x={x - 4} y="132" width="34" height="7" rx="3" fill="#ffe44b" />
                    <circle cx={x + 3} cy="142" r="5" />
                    <circle cx={x + 22} cy="142" r="5" />
                  </g>
                )}
              </g>
            ))}
            <g transform="rotate(-19 90 90)">
              <rect x="80" y="88" width="18" height="28" rx="9" fill={dark} />
              <rect x="79" y="89" width="22" height="22" rx="10" fill={white} />
            </g>
            <rect x="35" y="74" width="51" height="49" rx="21" fill={teal} />
            <path d="M36 89 Q55 76 84 87 Q94 126 57 119 Q35 117 36 89" fill={white} />
            <g transform={'translate(' + (side ? 73 : 60) + ' 102)'}>
              <ellipse rx={side ? 9 : 11} ry="11" fill={dark} />
              <ellipse rx={side ? 6 : 8} ry="8" fill={teal} stroke="white" />
              <path d="M1-6 -4 1H0L-1 6 4-1H0Z" fill="white" stroke="none" />
            </g>
            <g className="arm" transform={'rotate(' + (smile ? 122 : 12) + ' 36 94)'}>
              <rect x="23" y="88" width="22" height="33" rx="11" fill={dark} />
              <rect x="21" y="88" width="25" height="26" rx="12" fill={white} />
              <path d="M23 107q9 6 21 0" fill="none" stroke={c} strokeWidth="4" />
            </g>
            {part === 3 && (
              <g fill="#ff593d">
                <path d="M44 90 Q21 89 2 112L17 110 15 118Q33 113 44 90Z" />
                <path d="M30 80H90Q99 97 59 97Q23 95 30 80Z" />
                <path d="M29 85Q46 97 90 87" fill="none" stroke="#ffcb45" strokeWidth="4" />
              </g>
            )}
          </g>
        )}
        <g className="head" stroke="#184767" strokeWidth="2.2">
          <path d={'M' + (side ? 44 : 60) + ' 28v-18'} strokeWidth="5" />
          <circle cx={side ? 44 : 60} cy="9" r="8" fill={url('a')} />
          <rect x="7" y="42" width="106" height="33" rx="14" fill={teal} />
          <rect x="12" y="21" width="96" height="68" rx="29" fill={white} />
          <path d="M28 34q4-8 24-8" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" />
          {dir !== 0 ? (
            <g transform={'translate(' + (side ? 35 : 20) + ' 35) scale(' + (side ? 0.87 : 1) + ' 1)'}>
              <rect width="80" height="46" rx="20" fill={dark} stroke="#7299ac" strokeWidth="3" />
              <path d="M8 16Q12 1 45 6" fill="none" stroke="#6f98bc" strokeLinecap="round" />
              <g className="eyes" stroke="none" fill={led}>
                {[24, 56].map((x, i) =>
                  smile ? (
                    <path
                      key={x}
                      d={`M${x - 7} 24q7-15 14 0`}
                      stroke="#48ffff"
                      strokeWidth="6"
                      fill="none"
                      strokeLinecap="round"
                    />
                  ) : (
                    <rect
                      key={x}
                      x={x - 5 + (side ? 5 : 0)}
                      y={i && mood === 'puzzled' ? 19 : 12}
                      rx="6"
                      width="11"
                      height={
                        mood === 'charge' ? 4 : mood === 'thinking' || (i && mood === 'puzzled') ? 11 : 20
                      }
                    />
                  ),
                )}
              </g>
              {mood === 'surprise' || mood === 'discover' ? (
                <circle cx="40" cy="33" r="4" fill="#66ffff" />
              ) : (
                <path
                  d={mood === 'puzzled' ? 'M36 36q5-6 10-1' : 'M36 32q4 5 9 0'}
                  fill="none"
                  stroke="#4fffff"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              )}
            </g>
          ) : (
            <>
              <rect x="40" y="47" width="40" height="19" rx="8" fill={teal} />
              <path d="M51 54v5m9-5v5m9-5v5" strokeWidth="4" strokeLinecap="round" />
            </>
          )}
          {side === 1 && (
            <>
              <rect x="6" y="39" width="25" height="36" rx="12" fill={teal} />
              <ellipse cx="16" cy="56" rx="7" ry="11" fill={white} />
            </>
          )}
          {hat === 1 && <path d="M27 28 20 4 42 16 53-3 66 16 88 4 82 28Z" fill={url('a')} />}
          {hat === 2 && <path d="M20 33Q40-9 85 20L112 31Q102 38 80 34Z" fill="#ff525c" />}
        </g>
      </g>
    </svg>
  )
}
