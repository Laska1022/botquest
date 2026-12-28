import { ops, type Board, type Pos } from './types'
import { parseBoard } from './engine'

export const brushes = ['B', 'G', '#', 'C', 'S', 'D', 'E', '.'] as const
export type Brush = (typeof brushes)[number]
export const shares = (a: Pos, b: Pos) => a.x === b.x && a.y === b.y

export function blank(): Board {
  return {
    grid: Array(5).fill('.....'),
    start: { x: 0, y: 2, dir: 1 },
    goal: { x: 4, y: 2 },
    collectAll: false,
    activateAll: false,
    energy: 20,
    allowed: [...ops],
  }
}

function put(grid: string[], { x, y }: Pos, tile: string) {
  const row = grid[y]
  grid[y] = row.slice(0, x) + tile + row.slice(x + 1)
}

export function paint(board: Board, pos: Pos, brush: Brush): Board | 'needFree' | 'startGoal' {
  const onStart = shares(board.start, pos)
  const onGoal = shares(board.goal, pos)
  const grid = board.grid.slice()
  if (brush === 'B' || brush === 'G') {
    if ((brush === 'B' && onGoal) || (brush === 'G' && onStart)) return 'startGoal'
    if ('#D'.includes(grid[pos.y][pos.x])) put(grid, pos, '.')
    if (brush === 'B') return { ...board, grid, start: { ...board.start, ...pos } }
    return { ...board, grid, goal: { ...pos } }
  }
  if ((brush === '#' || brush === 'D') && (onStart || onGoal)) return 'needFree'
  put(grid, pos, brush)
  return { ...board, grid }
}

export function resize(board: Board, width: number, height: number): Board {
  const grid = Array.from({ length: height }, (_, y) =>
    (board.grid[y] ?? '').slice(0, width).padEnd(width, '.'),
  )
  const fit = (p: Pos) => ({ x: Math.min(width - 1, p.x), y: Math.min(height - 1, p.y) })
  const start = { ...fit(board.start), dir: board.start.dir }
  const goal = fit(board.goal)
  if (shares(start, goal) && width * height > 1) {
    if (width > 1) goal.x = (start.x + 1) % width
    else goal.y = (start.y + 1) % height
  }
  for (const p of [start, goal]) {
    if ('#D'.includes(grid[p.y][p.x])) put(grid, p, '.')
  }
  return { ...board, grid, start, goal }
}

export type Library = { draft: Board; saves: Board[] }
export function loadLibrary(raw: string | null): Library {
  if (raw) {
    try {
      const { draft, saves } = JSON.parse(raw)
      const read = (value: unknown) => parseBoard(JSON.stringify(value))
      if (Array.isArray(saves)) return { draft: read(draft), saves: saves.map(read) }
    } catch {
      /* Storage may have been edited or belong to an older version. */
    }
  }
  return { draft: blank(), saves: [] }
}
