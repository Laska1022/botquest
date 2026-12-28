import { useId } from 'react'
const paths: Record<string, string> = {
  bubble: 'M4 17Q2 14 2 11C2 0 22 0 22 11Q22 20 10 20L4 22Z M7 10h10M7 14h6',
  map: 'M2 6 8 3l8 3 6-3v15l-6 3-8-3-6 3Z M8 3v15M16 6v15',
  menu: 'M4 5h16M4 12h16M4 19h16',
  close: 'M5 5l14 14M5 19 19 5',
  sound: 'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8M19 5q7 7 0 14',
  mute: 'M3 9h4l5-5v16l-5-5H3z M16 9l6 6M16 15l6-6',
  gear: 'M9 5l1-3h4l1 3 2 1 3-.2 2 3.6-2.1 2.1v1l2.1 2-2 3.7-3-.2-2 1-1 3h-4l-1-3-2-1-3 .2-2-3.6 2-2v-1L2 9.4l2-3.6 3 .2z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
  hint: 'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9z M10 21h4M12 17v-5l-2-2m2 2 2-2',
  reset: 'M4 10a8.5 8.5 0 1 1 1 7M3 4v7h7',
  play: 'M6 4 20 12 6 20Z',
  pause: 'M7 5h2v14H7zM15 5h2v14h-2z',
  step: 'M4 5 15 12 4 19Z M19 5V19',
  next: 'M4 12h16m-7-7 7 7-7 7',
  back: 'M20 12H4m7-7-7 7 7 7',
  speed: 'M2 12h4M4 7h4M4 17h4M11 6l6 6-6 6M17 6l6 6-6 6',
  check: 'M4 12l5 5L20 6',
  hand: 'M8 14V5a2 2 0 0 1 4 0v6-2a2 2 0 0 1 4 0v2c1-3 4-2 4 0v4a7 7 0 0 1-12 5l-5-6q-.5-3 2-2z',
  profile: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0Z',
  report: 'M4 4v16h17M9 15v-4m5 4V5m5 10V8',
  edit: 'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
  bug: 'M7 11a5 5 0 0 1 10 0v5a5 5 0 0 1-10 0z M7 12H3m18 0h-4M7 9 4 6m13 3 3-3M7 16l-4 3m14-3 4 3M10 6 8 3m6 3 2-3m-4 10v7',
  day: 'M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18M9 15l2 2 4-4',
  cup: 'M6 4h12v5a6 6 0 0 1-12 0zM6 6H2q0 7 6 7M18 6h4q0 7-6 7M12 15v5M7 21h10',
  practice: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 12h.01',
  free: 'M4 6h16l2 12h-4l-3-3H9l-3 3H2zM6 10h4m-2-2v4m7-2h.1m3 2h.1',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  plus: 'M12 4v16M4 12h16',
  bolt: 'M14 2 4 14h7l-1 8 10-12h-7z',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 11v6m0-11v.5',
  flag: 'M5 21V4q4-3 8 0t8 0v10q-4 3-8 0t-8 0',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3',
}
export function Icon({ name, size = 24 }: { name: string; size?: number }) {
  const id = useId()
  if (name === 'star' || name === 'crystal')
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
        {name === 'star' ? (
          <>
            <defs>
              <linearGradient id={id} x2="0" y2="1">
                <stop stopColor="#fff66b" />
                <stop offset="1" stopColor="#ffae00" />
              </linearGradient>
            </defs>
            <path
              fill={'url(#' + id + ')'}
              stroke="#ef8704"
              strokeLinejoin="round"
              strokeWidth="5"
              d="M44 10Q50 0 56 10L67 31 91 35Q101 37 94 46L77 63 81 87Q82 97 72 92L50 81 28 92Q18 97 19 87L23 63 6 46Q-1 37 9 35L33 31Z"
            />
            <path d="M13 42 39 38 50 14 46 43Z" fill="#fffdb1" />
          </>
        ) : (
          <>
            <path
              d="M48 4 87 31 79 71 48 97 13 62 17 25Z"
              fill="#833bf4"
              stroke="#5725ba"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <path d="M48 5 45 42 17 26ZM45 42 79 70 86 31Z" fill="#d883ff" />
            <path fill="#aa56ff" d="M48 5 45 42 86 31ZM45 42 13 62 48 96Z" />
            <path d="M17 26 13 62 45 42Z" fill="#ffbdff" />
            <path d="M26 29 44 16 36 33Z" fill="white" />
          </>
        )}
      </svg>
    )
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={['play', 'step', 'pause', 'bolt'].includes(name) ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2.45"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden
    >
      <path d={paths[name]} />
    </svg>
  )
}
