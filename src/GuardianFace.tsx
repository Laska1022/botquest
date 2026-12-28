import { useId } from 'react'

const colors = [
  ['#ffac57', '#fa475e'],
  ['#fbbfff', '#8544ef'],
  ['#bdff6d', '#24b47c'],
  ['#70f9ff', '#3682f6'],
  ['#ff8a90', '#d13384'],
  ['#bcb4ff', '#6958cb'],
  ['#66edeb', '#1588a6'],
  ['#ffe467', '#f48830'],
  ['#fd9457', '#db476b'],
  ['#ffeb72', '#ff9849'],
]

// Each portrait lives in its own SVG so the same guardian can be on the map and the island.
export function GuardianFace({ world, happy = false }: { world: number; happy?: boolean }) {
  const id = useId()
  const [light, dark] = colors[world - 1]
  const ink = '#162353',
    cream = '#fff5de'
  const coat = 'url(#' + id + ')'
  const mirror = ['', 'translate(140 0) scale(-1 1)']
  return (
    <svg aria-hidden className={'guardianFace spirit' + world} viewBox="0 0 140 134" overflow="visible">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2=".22" y2="1">
          <stop stopColor={light} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
      </defs>
      <g stroke={ink} strokeWidth="3.8" fill={coat} strokeLinejoin="round" strokeLinecap="round">
        {world === 10 && (
          <path
            d="M70 5 83 21 108 14 109 36 134 44 122 64 136 86 115 94 109 118 86 113 70 129 54 113 30 118 25 94 4 86 18 64 6 44 31 36 32 14 57 21Z"
            fill="#ff6e3a"
          />
        )}
        {mirror.map((m) => (
          <g transform={m} key={m}>
            {world === 1 && (
              <g className="guardFin">
                <path d="M33 82Q7 84 13 58L24 55Q21 68 43 68Z" />
                <path d="M22 64Q-10 46 14 26L23 41 32 29Q49 50 22 64Z" />
              </g>
            )}
            {world === 2 && (
              <>
                <path d="M30 62Q13 23 24 15L62 38Z" />
                <path d="M33 46 30 28 45 39Z" fill="#ffdb72" stroke="none" />
              </>
            )}
            {world === 3 && <path className="guardFin" d="M57 48Q9 40 20 9Q54 3 65 40M30 19 55 41" />}
            {world === 4 && <path className="guardFin" d="M36 70Q-1 61 8 96Q24 97 40 89Z" />}
            {world === 5 && (
              <>
                <path d="M33 38V18" />
                <circle cx="33" cy="15" r="8" fill="#ffdf62" />
                <rect x="11" y="53" width="23" height="34" rx="8" fill="#7deaf9" />
              </>
            )}
            {world === 6 && (
              <>
                <path d="M32 54Q7 31 31 15L55 40Z" />
                <path
                  className="guardFin"
                  d="M42 81Q14 46 0 63Q12 69 5 82Q21 78 23 95L45 91Z"
                  fill="#9383ed"
                />
              </>
            )}
            {world === 7 && <path d="M26 57 16 19Q56 29 64 43Z" />}
            {world === 8 && (
              <>
                <circle cx="35" cy="35" r="21" />
                <circle cx="35" cy="35" r="10" fill="#994c38" />
              </>
            )}
            {world === 9 && <path d="M32 70Q9 28 21 9Q45 14 58 40L43 63Z" />}
            {world === 10 && <circle cx="40" cy="44" r="14" />}
          </g>
        ))}
        {world === 5 ? (
          <rect x="22" y="32" width="96" height="80" rx="24" />
        ) : (
          <path d="M22 78Q21 32 70 29Q119 32 118 78Q119 113 70 114Q21 113 22 78Z" />
        )}
        {world === 4 && <path d="M57 37 70 4 83 37 70 44Z" fill="#fff398" />}
        {world === 9 && (
          <path d="M21 73Q48 71 70 94Q92 71 119 73Q121 109 70 114Q19 109 21 73Z" fill={cream} stroke="none" />
        )}
        {world === 5 ? (
          <rect x="30" y="51" width="80" height="45" rx="15" fill="#241746" />
        ) : (
          <ellipse cx="70" cy="90" rx="29" ry="18" fill={cream} stroke="none" />
        )}
        {mirror.map((m) => (
          <g key={m} transform={m}>
            {world === 7 && <circle cx="50" cy="68" r="20" fill={cream} />}
            <ellipse cx="46" cy="110" rx="13" ry="8" />
            <ellipse cx="37" cy="84" rx="7" ry="4" fill={world === 5 ? '#88fff9' : '#ff8086'} stroke="none" />
            {world === 2 && <path d="M17 80 28 81M19 91 29 87" />}
            {happy ? (
              <path
                d="M43 72Q50 57 57 72"
                stroke={world === 5 ? '#8cfff7' : ink}
                strokeWidth="5"
                fill="none"
              />
            ) : (
              <g className="guardBlink" stroke="none">
                <ellipse cx="51" cy="69" rx="8" ry="11" fill={world === 5 ? '#a7fffa' : ink} />
                <circle cx="53" cy="64" r="3" fill="white" />
              </g>
            )}
          </g>
        ))}
        {world === 7 ? (
          <path d="M61 84 70 94 79 84Q70 77 61 84Z" fill="#ffbb32" />
        ) : (
          <path
            d={happy ? 'M61 86Q70 89 79 86Q70 108 61 86Z' : 'M63 86Q70 96 77 86'}
            fill={happy ? '#ff7197' : 'none'}
            stroke={world === 5 ? '#8cfff7' : ink}
          />
        )}
        {world !== 4 && (
          <path d="M70 23 81 37 70 48 59 37Z" fill={happy ? '#fff566' : '#86fbff'} strokeWidth="3" />
        )}
        <path d="M42 46Q47 41 52 41" fill="none" stroke="white" opacity=".84" strokeWidth="5" />
      </g>
    </svg>
  )
}
