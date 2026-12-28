import { useId } from 'react'
import { Biko } from './Biko'
import type { Profile } from './progress'
import { repairs } from './crew'

export const hulls = ['#fe6158', '#a47aff', '#14cfae', '#ffa724']
export function Pet({ kind }: { kind: number }) {
  if (!kind) return null
  const c = ['', '#ffb13b', '#36dfcb', '#ff829e'][kind]
  return (
    <svg className={'deckPet pet' + kind} viewBox="0 0 80 80" aria-hidden>
      <g stroke="#1a346b" strokeWidth="3" strokeLinejoin="round">
        {kind === 1 ? (
          <path d="M13 32 12 7 33 20H47L68 7 67 32" fill={c} />
        ) : kind === 2 ? (
          <path d="M25 31Q2 0 20 2Q30 2 35 30M46 30Q51 2 63 2Q77 6 55 33" fill={c} />
        ) : (
          <path d="M16 40Q-9 21 4 59L22 55M64 40Q89 21 76 59L58 55M40 30Q24 4 40 12Q60 -3 44 30" fill={c} />
        )}
        <rect x="21" y="52" width="38" height="22" rx="11" fill="#fff" />
        <rect x="10" y="21" width="60" height="42" rx="19" fill={c} />
        <rect x="17" y="29" width="46" height="27" rx="12" fill="#142952" />
        <path d="M30 39v5m20-5v5m-14 2q4 6 8 0" strokeLinecap="round" stroke="#7dffff" fill="none" />
        <path strokeLinecap="round" d="M22 72h7m22 0h7" stroke={c} strokeWidth="7" />
      </g>
    </svg>
  )
}

function Plant({ stage }: { stage: number }) {
  return (
    <g transform="translate(492 224)" strokeWidth="4" stroke="#12696b" strokeLinejoin="round">
      <path fill="#278c7c" d="M-57-10q57-24 114 0l-13 31q-44 17-88 0Z" />
      <ellipse cy="-10" rx="57" ry="13" fill="#96573c" stroke="#9cfff4" strokeWidth="7" />
      <path d="M0-10Q10-38-5-59" stroke="#82d449" strokeWidth="9" fill="none" />
      <path d="M1-24Q-33-18-48-55Q-9-58 1-24Z" fill="#92e43b" />
      <path d="M0-40Q6-78 48-71Q37-38 0-40Z" fill="#49df90" />
      {stage > 0 && <path d="M-4-55Q-45-55-50-93Q-12-96-4-55" fill="#b4fa42" />}
      {stage > 1 && <path d="M-4-54Q12-106-9-129" stroke="#79dc39" strokeWidth="9" fill="none" />}
      {stage > 1 && (
        <g transform={'translate(-6 -113) scale(' + (stage === 3 ? 1 : 0.55) + ')'}>
          {Array.from({ length: 7 }, (_, i) => (
            <ellipse
              key={i}
              rx="12"
              ry="22"
              cy="-18"
              transform={'rotate(' + (i * 360) / 7 + ')'}
              fill="#ff6ea5"
              stroke="#c93677"
            />
          ))}
          <circle r="19" fill="#ffdb37" stroke="#ee8332" />
          <path d="M-9 0v-4M9 0v-4M-4 6q4 5 8 0" strokeLinecap="round" fill="none" stroke="#833f25" />
        </g>
      )}
    </g>
  )
}

export function ShipArt({ p, room, boost }: { p: Profile; room: number; boost: boolean }) {
  const id = 'deck' + useId().replace(/\W/g, '')
  const fill = (n: string) => 'url(#' + id + n + ')'
  const parts = repairs(p.records)
  const { hull, plant, pet } = p.crew
  const tint = hulls[hull]
  return (
    <svg viewBox="0 0 1000 384" className="starCruiser" aria-hidden>
      <defs>
        {Object.entries({
          shell: ['#ffffff', '#d1f4ff', '#82b4e8', '#496cb0'],
          trim: ['#fff4cf', tint, tint, '#9c3c66'],
          rim: ['#19295b', '#37508d', '#a1cdf6'],
          metal: ['#dfebff', '#5478b3', '#253f7a'],
          night: ['#04224b', '#194a7a', '#299899'],
          glass: ['#8ffaff', '#279ce6', '#153972'],
          jet: ['#46fcff00', '#20deff', '#f9ffff'],
        }).map(([name, colors]) => (
          <linearGradient
            key={name}
            id={id + name}
            x1="0"
            x2={name === 'jet' ? 1 : 0}
            y1="0"
            y2={name === 'jet' ? 0 : 1}
          >
            {colors.map((c, i) => (
              <stop key={i} offset={i / (colors.length - 1)} stopColor={c} />
            ))}
          </linearGradient>
        ))}
        <radialGradient id={id + 'plasma'}>
          <stop stopColor="white" />
          <stop offset=".32" stopColor="#82fffb" />
          <stop offset=".7" stopColor="#2494fa" />
          <stop offset="1" stopColor="#133a7d" />
        </radialGradient>
        <pattern id={id + 'floor'} width="38" height="14" patternUnits="userSpaceOnUse">
          <rect width="38" height="14" rx="4" fill="#4f75a5" stroke="#2d4c8c" strokeWidth="2" />
        </pattern>
      </defs>
      <g stroke="#112757" strokeWidth="6" strokeLinejoin="round">
        <path
          d="M175 122 84 36Q73 18 107 21Q225 29 304 91M165 237 87 336Q70 360 108 354Q258 349 343 278"
          fill={fill('trim')}
        />
        <path
          d="M210 78Q305 39 431 56Q640 40 738 61Q835 76 962 187Q1014 229 944 263Q856 309 680 312L270 309Q189 299 150 254L149 146Z"
          fill={fill('shell')}
        />
        <path d="M795 97Q875 110 948 180L873 193Z" stroke="#36649c" fill={fill('glass')} />
        <path d="M875 185Q938 173 964 189Q1021 236 899 282L849 267Z" fill={fill('trim')} />
        <path
          d="M185 104Q278 62 449 67L730 77Q825 79 889 178Q931 263 829 282L203 279Q145 268 145 207Q143 139 185 104Z"
          strokeWidth="10"
          stroke="#547eb5"
          fill={fill('rim')}
        />
        <path d="M187 112Q318 75 436 84H716Q811 82 866 173Q910 245 824 262L190 261Z" fill={fill('night')} />
        <path d="M170 239H866L837 270H180Z" fill={fill('floor')} />
        <path d="M172 251H852" stroke="#8adaff" strokeWidth="3" />
        {[-1, 1].map((sign) => (
          <g key={sign} transform={'translate(0 ' + (190 + sign * 53) + ')'}>
            {(boost || parts[0] > 0) && (
              <g className={boost ? 'turbineBlast' : 'turbineIdle'}>
                <path d="M101 -24Q59 -34 3 0Q51 30 101 24Z" stroke="none" fill={fill('jet')} />
                <path d="M101-12 34 0 101 12Z" stroke="none" fill="#fffaeb" />
              </g>
            )}
            <path d="M91-28H172V28H91L103 0Z" fill={fill('metal')} />
            <rect x="124" y="-40" width="79" height="80" rx="18" fill={fill('trim')} />
            <path d="M142-19v38m18-38v38m18-38v38" strokeLinecap="round" stroke="#832f51" />
          </g>
        ))}
        <path d="M249 223V134q0-10 10-10h60q12 0 12 12v91" fill="none" stroke="#6191c1" strokeWidth="16" />
        <circle cx="289" cy="171" r="54" fill={fill('metal')} />
        <circle cx="289" cy="171" r="40" fill={boost || parts[0] ? fill('plasma') : '#293b63'} />
        <path
          d="M296 138 266 178H286L279 205 312 163H292Z"
          fill={boost || parts[0] ? '#ffef56' : '#ffa533'}
          stroke="#e87e28"
          strokeWidth="2"
        />
        <g transform="translate(289 171)">
          <g className={boost ? 'coreSpin' : ''}>
            {[0, 90, 180, 270].map((a) => (
              <path
                key={a}
                transform={'rotate(' + a + ')'}
                d="M-18-44q18-7 36 0"
                fill="none"
                stroke={boost || parts[0] ? '#81ffff' : '#ffa756'}
                strokeWidth="6"
                strokeLinecap="round"
              />
            ))}
          </g>
        </g>
        <rect x="415" y="92" width="154" height="131" rx="50" fill={fill('glass')} stroke="#94cff5" />
        <path
          d="M431 151Q436 102 481 105"
          stroke="#dffcff"
          fill="none"
          strokeLinecap="round"
          strokeWidth="9"
        />
        <Plant stage={plant} />
        <path d="M649 97H731Q810 104 847 183H649Z" fill={fill('glass')} stroke="#86bbe9" />
        <path d="M667 113H739M752 116l28 13" stroke="#c2ffff" strokeLinecap="round" />
        <ellipse cx="736" cy="138" rx="30" ry="23" fill="#a68aff" stroke="#663feb" strokeWidth="2" />
        <path d="M705 133Q658 155 736 147Q809 134 760 132" fill="none" stroke="#ffdb86" strokeWidth="5" />
        <path d="M656 252 646 185 828 181 842 246 805 258Z" fill={fill('metal')} />
        <rect x="662" y="191" width="82" height="39" rx="7" fill="#103563" />
        <path d="M673 218l13-16 10 10 10-13 10 14 17-8" fill="none" stroke="#54ffde" strokeWidth="4" />
        {[0, 1, 2].map((i) => (
          <circle
            key={i}
            cx={761 + i * 30}
            cy="205"
            r="8"
            fill={['#ff7f89', '#ffc534', '#45ffca'][i]}
            strokeWidth="3"
          />
        ))}
        <path d="M360 80v188M600 78v190" stroke="#102c5b" strokeWidth="28" />
        {[360, 600].map((x) => (
          <g key={x}>
            <path d={'M' + x + ' 76v193'} stroke={fill('metal')} strokeWidth="18" />
            <path d={'M' + x + ' 111v80'} stroke="#ace8ff" strokeLinecap="round" strokeWidth="6" />
          </g>
        ))}
        <path d="M241 293q0 40 64 46h393q65-10 85-39" fill={fill('metal')} />
        <path d="M312 326h385" stroke="#87f6ff" strokeWidth="6" strokeLinecap="round" />
        {[270, 480, 707].map((x, i) => (
          <g key={x} transform={'translate(' + x + ' 297)'}>
            <rect
              x="-76"
              y="-18"
              width="155"
              height="28"
              rx="12"
              fill="#163066"
              stroke="#c6e7ff"
              strokeWidth="3"
            />
            {Array.from({ length: 10 }, (_, j) => (
              <rect
                key={j}
                x={-68 + j * 14}
                y="-11"
                width="11"
                height="14"
                rx="4"
                fill={parts[i] > j * 5 ? '#5bffcc' : '#556794'}
                stroke="none"
              />
            ))}
            <path
              d="M-47 -205h88"
              strokeWidth="8"
              strokeLinecap="round"
              stroke={parts[i] ? '#83ffff' : '#ffd863'}
            />
            {parts[i] < 50 ? (
              <path d="M21 11 5 18l10 4-13 9" fill="none" stroke="#233e73" strokeWidth="4" />
            ) : (
              <path d="M-12 15 0 26 19 9" stroke="#70ffd6" fill="none" />
            )}
          </g>
        ))}
        <path d="M421 56Q423 17 476 20H531Q586 17 589 57Z" fill={fill('glass')} />
        <path d="M469 33h52" stroke="white" strokeLinecap="round" />
        <path d="M688 62V24" strokeWidth="9" stroke="#cce8ff" />
        <circle cx="688" cy="21" r="12" fill="#ffde55" />
      </g>
      <g className="deckWalk" style={{ transform: 'translate(' + [344, 558, 793][room] + 'px,253px)' }}>
        <ellipse cy="1" rx="54" ry="10" fill="#091c56aa" />
        <svg x="-46" y="-102" width="90" height="110" overflow="visible">
          <Biko paint={p.paint} hat={p.hat} mood={boost ? 'celebrate' : 'happy'} />
        </svg>
        {pet > 0 && (
          <svg x="-92" y="-53" width="55" height="55" overflow="visible">
            <Pet kind={pet} />
          </svg>
        )}
      </g>
    </svg>
  )
}
