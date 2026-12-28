import type { Op } from './types'

export const family: Record<Op, string> = {
  move: 'motion',
  left: 'motion',
  right: 'motion',
  collect: 'action',
  activate: 'action',
  open: 'action',
  charge: 'action',
  repeat: 'loop',
  while: 'loop',
  until: 'loop',
  if: 'test',
  set: 'number',
  add: 'number',
  sub: 'number',
  define: 'func',
  call: 'func',
}
const paths: Record<Op, string> = {
  move: 'M12 21V3m-8 8 8-8 8 8',
  left: 'M20.5 20v-2.5Q20.5 10 13 10H3.5m6.7-6.7L3.5 10l6.7 6.7',
  right: 'M3.5 20v-2.5Q3.5 10 11 10h9.5m-6.7-6.7 6.7 6.7-6.7 6.7',
  collect: 'M3 9l4-5h10l4 5-9 12zM3 9h18M9 9l3 12 3-12-3-5-3 5',
  activate: 'M12 2v9M6 6a9 9 0 1 0 12 0',
  open: 'M7 10V7a5 5 0 0 1 10 0M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2ZM12 14v3',
  charge: 'M14 2 4 14h7l-1 8 10-12h-7z',
  repeat: 'M3 11v-1q0-5 5-5h12m-4-3 4 3-4 4m5 4v1q0 5-5 5H4m4-4-4 4 4 3',
  if: 'M12 21v-5q0-3 3-5l5-4m-5-2h6v6M12 16q0-3-3-5L4 7m5-2H3v6',
  while: 'M6 6a9 9 0 1 1-2 10M2 11V5h6M12 8v5m0 3v.1',
  until: 'M6 6a9 9 0 1 1-2 10M2 11V5h6M8 12l3 3 5-6',
  set: 'M4 8h16M4 16h16',
  add: 'M4 12h16M12 4v16',
  sub: 'M4 12h16',
  define: 'M8 3Q5 3 5 7t-3 5q3 0 3 5t3 4M16 3q3 0 3 4t3 5q-3 0-3 5t-3 4M9 12h6m-3-3v6',
  call: 'M4 4h16v16H4zM10 8l5 4-5 4z',
}
export function CommandIcon({ op, size = 24 }: { op: Op; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={op === 'charge' ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={family[op] === 'motion' ? 4.3 : op === 'collect' ? 2 : 2.8}
    >
      <path d={paths[op]} />
    </svg>
  )
}
