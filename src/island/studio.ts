// A drawing has just two triggers. Sharing uses a fixed tuple with no strings,
// expressions or profile data. A tap draws from the end of the opening sequence.
export const tools = ['draw', 'right', 'left', 'color', 'skip', 'star', 'bloom', 'turn'] as const
export const palette = ['#53ffde', '#ffb93b', '#ff7caf', '#aa97ff', '#50ceff', '#ffffb2']
export const maxBlocks = 24
export const maxLoops = 8
export type Sketch = { arms: number; repeat: number; start: number[]; tap: number[] }
export const presets: Sketch[] = [
  { arms: 3, repeat: 4, start: [0, 0, 1, 1, 3, 5], tap: [2, 0, 6, 3] },
  { arms: 6, repeat: 8, start: [0, 1, 3, 0, 5], tap: [7, 4, 6, 3] },
  { arms: 1, repeat: 4, start: [0, 0, 1, 1, 0, 0, 5, 3], tap: [0, 6, 3, 2, 2] },
  { arms: 1, repeat: 1, start: [], tap: [] },
]
export const newSketch = (): Sketch => ({
  ...presets[0],
  start: presets[0].start.slice(),
  tap: presets[0].tap.slice(),
})
const valid = (n: unknown, min: number, max: number): n is number =>
  typeof n === 'number' && Number.isInteger(n) && n >= min && n <= max
function track(data: unknown): number[] {
  if (!Array.isArray(data) || data.length > maxBlocks || !data.every((n) => valid(n, 0, tools.length - 1)))
    throw Error('blocks')
  return data.slice()
}
export function readSketch(data: unknown): Sketch {
  if (
    !data ||
    typeof data !== 'object' ||
    Array.isArray(data) ||
    Object.keys(data).some((key) => !['arms', 'repeat', 'start', 'tap'].includes(key))
  )
    throw Error('shape')
  const { arms, repeat, start, tap } = data as Record<string, unknown>
  if (!(arms === 1 || arms === 3 || arms === 6) || !valid(repeat, 1, maxLoops)) throw Error('range')
  return { arms, repeat, start: track(start), tap: track(tap) }
}
export function encode(s: Sketch) {
  return JSON.stringify([1, s.arms, s.repeat, s.start, s.tap])
}
export const limit = 1024
export function decode(text: string): Sketch {
  if (text.length > limit || /[^\s,0-9[\]]/.test(text)) throw Error('size or character')
  const data: unknown = JSON.parse(text)
  if (!Array.isArray(data) || data.length !== 5 || data[0] !== 1) throw Error('version')
  const [, arms, repeat, start, tap] = data
  return readSketch({ arms, repeat, start, tap })
}
export type Stroke = {
  x: number
  y: number
  nx: number
  ny: number
  angle: number
  color: number
  op: number
}
export function drawTrack(sketch: Sketch, includeTap: boolean) {
  const { start, tap, repeat } = sketch
  const strokes: Stroke[] = []
  let x = 0,
    y = 0,
    color = 0,
    angle = 0,
    radius = 3.1
  for (const lane of includeTap ? [start, tap] : [start]) {
    for (let j = 0; j < repeat; j++)
      for (const op of lane) {
        const from = { x, y }
        switch (tools[op]) {
          case 'draw':
          case 'skip':
            x += Math.cos((angle * Math.PI) / 4)
            y += Math.sin((angle * Math.PI) / 4)
            radius = Math.max(radius, Math.hypot(x, y))
            break
          case 'right':
            angle = (angle + 1) % 8
            break
          case 'left':
            angle = (angle + 7) % 8
            break
          case 'turn':
            angle = (angle + 4) % 8
            break
          case 'color':
            color = (color + 1) % palette.length
            break
        }
        strokes.push({ ...from, nx: x, ny: y, angle, color, op })
      }
  }
  return { strokes, scale: 142 / radius, opening: start.length * repeat }
}
