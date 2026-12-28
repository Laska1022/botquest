import type { Board, Pos, Op } from '../types'

export class TerrainConflict extends Error {}

const dx = [0, 1, 0, -1],
  dy = [-1, 0, 1, 0]
const key = (x: number, y: number) => `${x}:${y}`

/** Lay out a path in local coordinates, then fit it on a square island.
 * Walkable cells are reserved before optional scenery is scattered.
 * Reject impossible intersections instead of erasing earlier objects.
 */
export function terrain(route: string, energy: number, allowed: Op[], seed: number, dir = 1): Board {
  let x = 0,
    y = 0,
    d = dir
  const tiles = new Map<string, string>()
  const points: Pos[] = []
  const paint = (x: number, y: number, tile: string) => {
    const old = tiles.get(key(x, y))
    if (old && old !== '.' && (old === '#' || tile !== '.'))
      throw new TerrainConflict('Overlapping objects: ' + route)
    tiles.set(key(x, y), !old || old === '.' ? tile : old)
    points.push({ x, y })
  }
  paint(0, 0, '.')
  for (const action of route) {
    switch (action) {
      case 'F':
        x += dx[d]
        y += dy[d]
        paint(x, y, '.')
        break
      case 'L':
        d = (d + 3) % 4
        break
      case 'R':
        d = (d + 1) % 4
        break
      case 'D':
      case '#':
        paint(x + dx[d], y + dy[d], action)
        break
      case 'C':
      case 'S':
      case 'E':
        paint(x, y, action)
        break
      default:
        throw Error('Unknown terrain instruction: ' + action)
    }
  }
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y)
  const minX = Math.min(...xs),
    minY = Math.min(...ys)
  const width = Math.max(...xs) - minX + 1,
    height = Math.max(...ys) - minY + 1
  const n = Math.max(5, width, height)
  const ox = Math.floor((n - width) / 2) - minX,
    oy = Math.floor((n - height) / 2) - minY
  const grid = Array.from({ length: n }, (_, j) =>
    Array.from({ length: n }, (_, i) => {
      const t = tiles.get(key(i - ox, j - oy))
      if (t) return t
      if (seed === 101)
        return (j === 0 && (i === 0 || i === 3)) || (j === 4 && (i === 1 || i === 4)) ? '#' : '.'
      // The first gate is a guided lesson: walls lead right up to the doorway.
      if (seed === 206 && tiles.get(key(i - ox, 0)) === 'D') return '#'
      // Preserve corridors between approaching legs of a switchback.
      const onPath = (dx: number, dy: number) => {
        const near = tiles.get(key(i - ox + dx, j - oy + dy))
        return !!near && near !== '#'
      }
      if ((onPath(1, 0) && onPath(-1, 0)) || (onPath(0, 1) && onPath(0, -1))) return '#'
      const hash = (i * 73 + j * 47 + seed * 13 + i * j * 17) % 101
      return hash < (seed < 106 ? 16 : 37) ? '#' : '.'
    }).join(''),
  )
  return {
    grid,
    start: { x: ox, y: oy, dir },
    goal: { x: x + ox, y: y + oy },
    collectAll: route.includes('C'),
    activateAll: route.includes('S'),
    energy,
    allowed,
  }
}
