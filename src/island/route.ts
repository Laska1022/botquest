// This small compass interpreter is separate from the campaign. A board and
// at most 24 direction buttons are enough to reproduce a complete playback.
export const cap = 24
export const arrows = ['↑', '→', '↓', '←', '●'] as const
export type Direction = 0 | 1 | 2 | 3 | 4
export type Mechanic =
  | 'hike'
  | 'tide'
  | 'order'
  | 'gate'
  | 'echo'
  | 'mirror'
  | 'push'
  | 'pulse'
  | 'portal'
  | 'glide'
  | 'twin'
  | 'train'
export type Route = { map: string[]; rule: Mechanic; solution: string }
export type Fault = 'bump' | 'order' | 'pulse' | 'locked' | 'box' | 'tail'
export type Frame = {
  bot: number
  pal: number
  cargo: number
  tail: number[]
  picked: number[]
  turn: number
  dir: Direction
  fault?: Fault
  won: boolean
}
export function directions(text: string): Direction[] {
  return [...text].map((n) => {
    const d = 'URDL.'.indexOf(n)
    if (d < 0) throw Error('direction')
    return d as Direction
  })
}
export function beside(cell: number, d: Direction, width: number, height: number) {
  const x = (cell % width) + [0, 1, 0, -1, 0][d],
    y = Math.floor(cell / width) + [-1, 0, 1, 0, 0][d]
  return x < 0 || x >= width || y < 0 || y >= height ? -1 : y * width + x
}
const item = (c: string) => c === '*' || c === 'k' || c === '1' || c === '2' || c === '3'
const mirror: Direction[] = [0, 3, 2, 1, 4]
export function travel(q: Route, program: Direction[]): Frame[] {
  const { map, rule } = q,
    width = map[0].length,
    height = map.length,
    tiles = map.join('')
  const at = (c: string) => tiles.indexOf(c)
  const required = [...tiles].filter(item).length
  const origin: Frame = {
    bot: at('@'),
    pal: at('&'),
    cargo: at('o'),
    tail: [],
    picked: [],
    turn: 0,
    dir: 1,
    won: false,
  }
  const frames: Frame[] = [origin]
  const nextTo = (pos: number, d: Direction) => beside(pos, d, width, height)
  const wall = (pos: number) => pos < 0 || tiles[pos] === '#'
  for (let i = 0; i < Math.min(cap, program.length); i++) {
    const prev = frames[frames.length - 1],
      d = program[i]
    if (!Number.isInteger(d) || d < 0 || d > 4) throw Error('Unknown direction')
    const next: Frame = { ...prev, turn: i + 1, dir: d, picked: [...prev.picked] }
    function visit(pos: number) {
      const tile = tiles[pos]
      if (tile === '!' && next.turn % 2 === 1) next.fault = 'pulse'
      if (tile === '|' && !next.picked.includes(at('k'))) next.fault = 'locked'
      if (item(tile) && !next.picked.includes(pos)) {
        if (rule === 'order' && Number(tile) !== next.picked.length + 1) next.fault = 'order'
        else next.picked.push(pos)
      }
    }
    function move(pos: number, dir: Direction) {
      if (dir === 4) {
        visit(pos)
        return pos
      }
      let target = nextTo(pos, dir)
      if (wall(target)) {
        next.fault = 'bump'
        return pos
      }
      if (rule === 'train' && prev.tail.includes(target)) {
        next.fault = 'tail'
        return pos
      }
      if (target === next.cargo) {
        const ahead = nextTo(target, dir)
        if (wall(ahead)) {
          next.fault = 'box'
          return pos
        }
        next.cargo = ahead
      }
      visit(target)
      if (rule === 'portal' && tiles[target] === 'x')
        target = target === at('x') ? tiles.lastIndexOf('x') : at('x')
      if (rule === 'tide') {
        const flow = '^>v<'.indexOf(tiles[target])
        if (flow >= 0) {
          const drift = nextTo(target, flow as Direction)
          if (wall(drift)) next.fault = 'bump'
          else {
            target = drift
            visit(target)
          }
        }
      }
      if (rule === 'glide') {
        for (
          let j = 0;
          j < Math.max(width, height) && tiles[target] !== 'G' && !wall(nextTo(target, dir));
          j++
        ) {
          target = nextTo(target, dir)
          visit(target)
        }
      }
      return target
    }
    next.bot = move(prev.bot, d)
    if (rule === 'train' && d !== 4) next.tail = [prev.bot, ...prev.tail].slice(0, 2)
    if (prev.pal >= 0 && !next.fault) {
      next.pal = move(prev.pal, rule === 'mirror' ? mirror[d] : rule === 'echo' ? (program[i - 1] ?? 4) : d)
    }
    if (next.fault) {
      frames.push({ ...prev, dir: d, fault: next.fault })
      break
    }
    next.won =
      next.picked.length === required &&
      (rule === 'push' ? next.cargo === at('G') : next.bot === at('G')) &&
      (next.pal < 0 || next.pal === at('g'))
    frames.push(next)
    if (next.won) break
  }
  return frames
}
