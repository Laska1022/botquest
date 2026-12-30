import { useEffect, useMemo, useState } from 'react'
import type { Board, Lang, Level, Program, State, Block, Pos } from './types'
import { countBits, drills, remember, suggested, trialCode, type Crew } from './crew'
import { initial, run, explain } from './engine'
import { explainStop } from './engineMessages'
import { Icon } from './Icon'
import { Biko } from './Biko'
import { LivePip } from './pip/LivePip'
import { CommandIcon, label } from './Editor'
import { summary } from './EditorTools'
import { translate } from './strings'
import { phrases, type Line } from './pipVoice'

export type CoachProps = {
  lang: Lang
  crew: Crew
  change: (patch: Partial<Crew>) => void
  say: (line: Line) => void
  reduce: boolean
  companion: boolean
}
const coords = ({ x, y }: Pos) => x + 1 + ' / ' + (y + 1)
const same = (a: Pos, b: Pos) => a.x === b.x && a.y === b.y

function TileMap({
  board,
  state,
  lang,
  tap,
  mark,
  trail = [],
}: {
  board: Board
  state: State
  lang: Lang
  tap?: (point: Pos) => void
  mark?: Pos
  trail?: State[]
}) {
  const t = translate(lang)
  const dir = t((['north', 'east', 'south', 'west'] as const)[state.dir])
  const columns = board.grid[0].length
  return (
    <div className="miniBoardWrap">
      <div
        className="miniBoard"
        style={{
          gridTemplateColumns: 'repeat(' + columns + ',1fr)',
          width: 'min(100%, ' + columns * 76 + 'px)',
        }}
      >
        {state.grid.flatMap((row, y) =>
          [...row].map((tile, x) => {
            const pt = { x, y },
              here = same(pt, state),
              goal = same(pt, board.goal)
            const name = (
              { C: 'crystal', D: 'lock', E: 'bolt', S: 'hand', s: 'check', '#': 'lock' } as Record<
                string,
                string
              >
            )[tile]
            const className =
              'miniCell' +
              (goal ? ' miniGoal' : '') +
              (tile === '#' ? ' miniWall' : '') +
              (trail.some((p) => same(p, pt)) ? ' miniTrace' : '') +
              (mark && same(mark, pt) ? ' miniGuess' : '')
            const content = (
              <>
                {goal && <Icon name="star" />}
                {name && tile !== '#' && <Icon name={name} />}
                {here && (
                  <>
                    <Biko />
                    <span className="miniArrow" style={{ transform: 'rotate(' + state.dir * 90 + 'deg)' }}>
                      ▲
                    </span>
                  </>
                )}
                {mark && same(pt, mark) && <strong>?</strong>}
              </>
            )
            return tap && tile !== '#' ? (
              <button
                key={x + '-' + y}
                className={className}
                aria-label={
                  (lang === 'ru' ? 'Клетка ' : 'Tile ') +
                  coords(pt) +
                  (here ? ' · BIKO ' + dir : '') +
                  (goal ? ' · ' + t('star') : '')
                }
                onClick={() => tap(pt)}
              >
                {content}
              </button>
            ) : (
              <div key={x + '-' + y} className={className}>
                {content}
              </div>
            )
          }),
        )}
      </div>
      <small>
        {t('here')} {coords(state)} · {dir} &nbsp; {t('star')} {coords(board.goal)}
      </small>
    </div>
  )
}

function Chip({ block, lang, inline = true }: { block: Block; lang: Lang; inline?: boolean }) {
  return (
    <span className={'robotChip ' + block.op}>
      <CommandIcon op={block.op} />
      {label(block.op, lang)}
      {' ' + summary(block, lang)}
      {inline && block.op === 'repeat' && block.body?.length === 1 && <> · {label(block.body[0].op, lang)}</>}
    </span>
  )
}

function Plan({ code, lang }: { code: Program; lang: Lang }) {
  return (
    <ol className="reviewPlan">
      {code.map((block, i) => (
        <li key={i}>
          <Chip block={block} lang={lang} inline={false} />
          {!!block.body?.length && <Plan code={block.body} lang={lang} />}
          {!!block.else?.length && (
            <>
              <strong>{lang === 'ru' ? 'Иначе' : 'Else'}</strong>
              <Plan code={block.else} lang={lang} />
            </>
          )}
        </li>
      ))}
    </ol>
  )
}

export function TeachPip({ lang, crew, change, say, reduce, companion }: CoachProps) {
  const ru = lang === 'ru'
  const [index, select] = useState(() => suggested(crew))
  const [choice, setChoice] = useState<number>()
  const [frame, setFrame] = useState(-1)
  const [tries, setTries] = useState(0)
  const drill = drills[index]
  const program = trialCode(drill, choice ?? drill.wrong)
  const result = run(drill.board, program)
  const last = result.frames.length - 1
  const busy = choice !== undefined && frame < last
  const solved = choice !== undefined && !busy && result.win
  const skill = index % 3
  const tip = (['move', 'turn', 'repeat'] as const)[skill]
  const text =
    choice === undefined
      ? phrases.teach[lang]
      : busy
        ? ru
          ? 'Проверяем…'
          : 'Testing…'
        : solved
          ? phrases.thanks[lang]
          : phrases[tip][lang]
  useEffect(() => {
    if (!busy) return
    const id = setTimeout(() => setFrame((i) => i + 1), 380)
    return () => clearTimeout(id)
  }, [frame, busy, choice])
  function tryBlock(n: number) {
    if (busy) return
    const res = run(drill.board, trialCode(drill, n))
    setChoice(n)
    setTries((v) => v + 1)
    setFrame(reduce ? res.frames.length - 1 : -1)
    if (res.win) {
      change({ ...remember(crew, skill, true), taught: crew.taught | (1 << index) })
      say('thanks')
    } else say(tries ? 'again' : tip)
  }
  function reset(i: number) {
    select(i)
    setChoice(undefined)
    setFrame(-1)
    setTries(0)
    say('teach')
  }
  const state = result.frames[frame]?.state ?? initial(drill.board)
  return (
    <section className="teachRoom">
      <div className="practiceSteps">
        {drills.map((_, i) => (
          <button key={i} aria-current={index === i ? 'step' : undefined} onClick={() => reset(i)}>
            {i + 1}
            {!!(crew.taught & (1 << i)) && <Icon name="check" size={14} />}
          </button>
        ))}
        <strong>{countBits(crew.taught)}/6</strong>
      </div>
      <div className="practiceSplit">
        <TileMap
          board={drill.board}
          state={state}
          lang={lang}
          trail={result.frames.slice(0, frame + 1).map((f) => f.state)}
        />
        <div>
          <div className="coachBubble" role="status">
            {companion && (
              <LivePip
                color={crew.color}
                crest={crew.crest}
                face={solved ? 'cheer' : busy ? 'watch' : 'think'}
                reduce={reduce}
                mood={crew.friend.mood}
                charm={crew.friend.charm}
              />
            )}
            <span>
              {companion ? text : solved ? (ru ? 'Получилось!' : 'It worked!') : phrases[tip][lang]}
            </span>
          </div>
          <h3>
            {ru
              ? 'Замени выделенный блок, чтобы дойти до звезды.'
              : 'Replace the highlighted block to reach the star.'}
          </h3>
          <div className="drillCode">
            {program.map((b, i) => (
              <span key={i} className={i === drill.before.length ? (solved ? 'fixedChip' : 'badChip') : ''}>
                <Chip block={b} lang={lang} />
              </span>
            ))}
          </div>
          {tries > 0 && !solved && !busy && (
            <p>
              {ru ? 'До цели по клеткам' : 'Tiles from the goal'} ·{' '}
              {Math.abs(state.x - drill.board.goal.x) + Math.abs(state.y - drill.board.goal.y)}{' '}
              {result.error === 'wall' ? explain('wall', lang) : ''}
            </p>
          )}
          {solved ? (
            <button className="action primary" onClick={() => reset((index + 1) % drills.length)}>
              {ru ? 'Ещё задача' : 'Next puzzle'}
              <Icon name="next" />
            </button>
          ) : (
            <div className="drillChoices">
              {drill.options.map((b, i) => (
                <button key={i} aria-pressed={choice === i} disabled={busy} onClick={() => tryBlock(i)}>
                  <Chip block={b} lang={lang} />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export function FlightReview({
  level,
  code,
  lang,
  reduce,
  say,
  replay,
}: {
  level: Level
  code: Program
  lang: Lang
  reduce: boolean
  say: CoachProps['say']
  replay: boolean
}) {
  const ru = lang === 'ru'
  const result = useMemo(() => run(level, code), [level, code])
  const last = result.frames.length - 1
  const [guess, mark] = useState<Pos>()
  const [step, setStep] = useState(replay ? last : -1)
  const [playing, play] = useState(false)
  const frame = result.frames[step]
  const state = frame?.state ?? initial(level)
  const revealed = replay || !!guess
  useEffect(() => {
    if (!playing) return
    if (step >= last) {
      play(false)
      return
    }
    const id = setTimeout(() => setStep((n) => n + 1), 650)
    return () => clearTimeout(id)
  }, [playing, step, last])
  const match = guess && same(guess, result.state)
  const message = guess
    ? (match ? (ru ? 'Точно!' : 'Exactly!') : ru ? 'Робот остановится здесь' : 'The robot stops here') +
      ' ' +
      coords(result.state)
    : phrases.predict[lang]
  const cause = frame?.error ?? (step === last ? result.error : undefined)
  if (last < 0 && result.error)
    return (
      <div className="reviewRoom">
        <p role="status">{explainStop(result.error, lang, level, result)}</p>
        <div className="reviewCode">
          <Plan code={code} lang={lang} />
        </div>
      </div>
    )
  return (
    <div className="practiceSplit reviewRoom">
      <TileMap
        board={level}
        state={state}
        lang={lang}
        mark={guess && !match ? guess : undefined}
        tap={
          revealed
            ? undefined
            : (pt) => {
                mark(pt)
                setStep(last)
                say(same(pt, result.state) ? 'thanks' : 'again')
              }
        }
        trail={result.frames.slice(0, step + 1).map((f) => f.state)}
      />
      <div>
        {!replay && (
          <h3 role="status">
            {message} {!revealed && (ru ? 'Нажми на клетку.' : 'Tap a tile.')}
          </h3>
        )}
        {revealed ? (
          <>
            <div className="row">
              <button
                className="action"
                disabled={step < 0}
                aria-label={ru ? 'На шаг назад' : 'Step back'}
                onClick={() => {
                  play(false)
                  setStep(step - 1)
                }}
              >
                <Icon name="back" />
              </button>
              <strong>
                {step + 1} / {last + 1}
              </strong>
              <button
                className="action"
                disabled={step >= last}
                aria-label={ru ? 'На шаг вперёд' : 'Step forward'}
                onClick={() => {
                  play(false)
                  setStep(step + 1)
                }}
              >
                <Icon name="next" />
              </button>
            </div>
            <input
              type="range"
              min={0}
              max={last + 1}
              value={step + 1}
              aria-label={ru ? 'Шаг программы' : 'Program step'}
              onChange={(e) => {
                play(false)
                setStep(Number(e.target.value) - 1)
              }}
            />
            <div className="row">
              {frame ? <Chip block={frame.block} lang={lang} /> : <b>{ru ? 'Старт' : 'Start'}</b>}
              <span>
                {translate(lang)('energy')} {state.energy} · {translate(lang)('counter')} {state.counter}
              </span>
            </div>
            <p aria-live="polite">{cause && explainStop(cause, lang, level, result)}</p>
            <div className="row">
              {!reduce && last >= 0 && (
                <button
                  className="action"
                  onClick={() => {
                    if (step === last) setStep(-1)
                    play(!playing)
                  }}
                >
                  <Icon name={playing ? 'pause' : 'play'} />
                  {playing ? translate(lang)('pause') : ru ? 'Медленно' : 'Slow replay'}
                </button>
              )}
              {!replay && (
                <button
                  className="action"
                  onClick={() => {
                    play(false)
                    mark(undefined)
                    setStep(-1)
                  }}
                >
                  {translate(lang)('again')}
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="reviewCode">
            <Plan code={code} lang={lang} />
          </div>
        )}
      </div>
    </div>
  )
}
