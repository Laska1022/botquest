export type Lang = 'en' | 'ru'
export type Local = Record<Lang, string>
export type Mode = 'explorer' | 'adventurer' | 'engineer'
export type Op =
  | 'move'
  | 'left'
  | 'right'
  | 'collect'
  | 'activate'
  | 'open'
  | 'charge'
  | 'repeat'
  | 'if'
  | 'while'
  | 'until'
  | 'set'
  | 'add'
  | 'sub'
  | 'call'
  | 'define'
export const ops: Op[] = [
  'move',
  'left',
  'right',
  'collect',
  'activate',
  'open',
  'charge',
  'repeat',
  'if',
  'while',
  'until',
  'set',
  'add',
  'sub',
  'call',
  'define',
]
export type Sensor =
  'clear' | 'blocked' | 'crystal' | 'switch' | 'low' | 'goal' | 'door' | 'station' | 'eq' | 'gt' | 'lt'
export type Test = { sensor: Sensor; n?: number; not?: boolean }
export type Condition = Test & { logic?: 'and' | 'or'; other?: Test }
export type Block = {
  op: Op
  n?: number | 'p'
  cond?: Condition
  body?: Block[]
  else?: Block[]
  name?: string
}
export type Program = Block[]
// coordinates zero based, east=1, south=2. grid strings: . free, # rock, C crystal, S switch, D door, E station. Interact on cell, open door from adjacent facing it. move costs 1. low <=2. activate each switch before opening doors if switches exist.
export type Pos = { x: number; y: number }
export type Board = {
  grid: string[]
  start: Pos & { dir: number }
  goal: Pos
  energy: number
  collectAll: boolean
  activateAll: boolean
  allowed: Op[]
  counterGoal?: number
  required?: Op[]
  maxBlocks?: number
}
export type Level = Board & {
  id: string
  world: number
  index: number // both 1 based
  title: Local
  objective: Local
  concept: Local
  hints: Local[]
  solution: Program
  starter?: Program
  target: number // efficiency
}
export type State = Pos & { dir: number; grid: string[]; energy: number; counter: number }
export type Frame = { state: State; block: Block; error?: string } // original object ref for highlighting
export type Result = { frames: Frame[]; state: State; win: boolean; error?: string }
// engine.ts run(board:Board,program:Program):Result, initial(board:Board):State, size(program:Program):number, explain(error:string,lang:Lang):string, parseBoard(json:string):Board, parseProgram(json:string):Program
// levels.ts campaign:Level[] (engineer), adapt(level:Level,mode:Mode):Level, generate(world:number,seed:number,mode:Mode):Level (validated), worlds:Local[], validate.ts CLI via tsx
