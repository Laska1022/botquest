import { useId } from 'react'
import type { Trick } from './motion'

export function Heart({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <path
        d="M20 36Q0 23 2 13Q3 4 11 4Q16 4 20 10Q24 4 29 4Q37 4 38 13Q40 23 20 36"
        fill="#fc457a"
        stroke="#a93260"
        strokeWidth="2.3"
      />
      <path d="M5 16Q4 2 19 12Q24 5 30 7Q37 9 34 16Q28 25 19 28Q9 23 5 16" fill="#ff729c" />
      <path d="M8 15Q8 10 13 10" fill="none" stroke="#fff6f5" strokeWidth="3.7" strokeLinecap="round" />
    </svg>
  )
}

export function Patch({ kind }: { kind: Trick | 'egg' | 'buddy' }) {
  const id = useId().replace(/:/g, '') + 'pip'
  const light = <path d="M0-9 2-2 8 0 2 2 0 9-2 2-8 0-2-2Z" stroke="none" fill="#fff" />
  return (
    <svg className="pipPatch" viewBox="0 0 80 80" aria-hidden="true">
      <defs>
        <radialGradient id={id} cx=".29" cy=".15" r=".86">
          <stop stopColor="#ffffd5" />
          <stop offset=".32" stopColor="#ffe559" />
          <stop offset=".83" stopColor="#ffb123" />
          <stop offset="1" stopColor="#f47715" />
        </radialGradient>
        <radialGradient id={id + 'blue'} cx=".3" cy=".22" r=".89">
          <stop stopColor="#afffff" />
          <stop offset=".46" stopColor="#56eccd" />
          <stop offset="1" stopColor="#0288bf" />
        </radialGradient>
      </defs>
      <g
        stroke="#20365f"
        strokeWidth="3.2"
        fill={'url(#' + id + ')'}
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {kind === 'five' && (
          <>
            <path
              d="M20 53 9 39Q6 32 13 31L23 38 20 18Q19 12 25 12Q29 12 30 18L33 30 33 10Q33 5 38 5T43 10L43 29 47 13Q49 7 54 9T57 17L53 32 60 21Q65 16 68 20T68 27L60 47Q54 65 36 66Q27 66 20 53"
              fill="white"
            />
            <path fill="#abd2ef" stroke="none" d="M19 46Q43 66 60 34Q56 64 36 63Q26 62 19 46" />
            <path d="M24 58Q36 65 54 58L55 69Q40 76 24 69Z" />
            <path
              d="M37 34 40 42 49 44 42 49 42 56 36 51 28 54 30 46 25 41 34 41Z"
              stroke="#f49217"
              strokeWidth="2"
            />
            <g transform="translate(12 18)">{light}</g>
          </>
        )}
        {kind === 'spin' && (
          <g transform="rotate(-22 40 40)">
            <ellipse cx="40" cy="42" rx="35" ry="12" stroke="#204878" fill="none" strokeWidth="9" />
            <circle cx="40" cy="41" r="24" />
            <path d="M19 39Q23 18 42 20" stroke="#fffbe1" fill="none" strokeWidth="4" />
            <path d="M7 43Q10 60 65 50" stroke="#20365f" fill="none" strokeWidth="11" />
            <path d="M6 42Q11 59 64 50" stroke="#71faff" fill="none" strokeWidth="6" />
            <path d="M57 40 77 47 62 61Z" fill="#67f8ff" />
            <g transform="translate(65 19)">{light}</g>
          </g>
        )}
        {kind === 'laugh' && (
          <>
            <circle cx="40" cy="41" r="30" />
            <path d="M19 35 28 30 32 37M48 37 53 30 61 35" strokeWidth="5" fill="none" />
            <path d="M20 45Q39 50 60 44Q57 64 40 65Q24 64 20 45" fill="#531e49" />
            <path d="M29 58Q39 48 51 58Q40 68 29 58" fill="#ff6e87" stroke="none" />
            <path
              d="M11 32Q-3 45 6 48Q13 50 11 32M68 32Q83 45 74 48Q67 50 68 32"
              fill="#79f9ff"
              strokeWidth="2.3"
            />
          </>
        )}
        {kind === 'sneeze' && (
          <>
            <path
              d="M19 41Q4 34 11 26Q17 17 25 24Q23 7 38 8Q50 6 51 21Q60 12 67 20Q76 30 62 39L49 48 55 64 35 72 24 49Z"
              fill="#fff"
            />
            <path d="M13 37Q2 39 5 51T21 57Q20 73 37 72Q49 72 51 60Q66 68 73 54Q78 42 66 39" fill="white" />
            <path d="M34 21 40 34 56 32 45 43 52 55 38 50 27 59 29 45 17 38 32 36Z" stroke="#df7520" />
            <g transform="translate(10 11)">{light}</g>
            <g transform="translate(67 69) scale(.78)">{light}</g>
          </>
        )}
        {kind === 'peek' && (
          <>
            <rect x="10" y="14" width="60" height="50" rx="22" />
            <rect x="16" y="20" width="48" height="35" rx="16" fill="#173064" />
            <ellipse cx="49" cy="35" rx="5.6" ry="9" fill="#46fffc" stroke="none" />
            <path
              d="M14 62Q-1 37 8 33Q11 30 14 35Q12 25 18 25Q22 23 23 33Q27 26 30 32L37 50Q37 69 14 62M68 69Q82 47 72 45Q68 44 66 50Q69 40 62 41Q59 39 57 47Q53 41 50 47L44 58Q46 74 68 69"
              fill="white"
            />
          </>
        )}
        {kind === 'dance' && (
          <>
            <path d="M15 11Q20 25 32 28Q33 19 37 12L45 21 58 14 64 30 55 44 63 65Q61 75 49 71L37 54 29 69Q23 76 15 68L23 45 13 37 7 19Z" />
            <path d="M40 23Q32 23 26 34Q23 48 37 50L44 49Q54 47 54 34T40 23" fill="#fff" />
            <rect x="26" y="29" width="28" height="15" rx="7" fill="#243364" />
            <path d="M34 34v4m12-4v4" stroke="#5fffff" strokeWidth="4" />
            <g transform="translate(66 9) scale(.95)">{light}</g>
            <g transform="translate(9 54)">{light}</g>
          </>
        )}
        {kind === 'egg' && (
          <>
            <path d="M11 48C11 32 26 5 40 5S69 32 69 48C69 84 11 84 11 48" fill={'url(#' + id + 'blue)'} />
            <path d="M11 39Q40 49 69 39V48Q40 58 11 48Z" />
            <circle cx="40" cy="45" r="15" fill="#236292" />
            <path
              d="M40 33 44 41 54 42 47 48 48 57 40 52 32 57 33 48 26 42 36 41Z"
              stroke="#ffdf51"
              strokeWidth="1.5"
            />
            <path d="M24 30Q28 18 37 14" stroke="white" strokeWidth="5" fill="none" />
          </>
        )}
        {kind === 'buddy' && (
          <>
            <path
              d="M18 24Q2 7 15 5Q22 5 29 17L51 17Q59 5 65 5Q78 7 62 24C91 77 -10 77 18 24"
              fill={'url(#' + id + 'blue)'}
            />
            <ellipse cx="40" cy="44" rx="25" ry="19" fill="#fff5d2" stroke="none" />
            <path d="M27 39v6M53 39v6M36 47q4 6 8 0" strokeWidth="5" fill="none" />
            <path
              d="M40 16 43 21 49 21 44 25 46 31 40 28 34 31 36 25 31 21 37 21Z"
              stroke="#ef8914"
              strokeWidth="1"
            />
          </>
        )}
      </g>
    </svg>
  )
}
