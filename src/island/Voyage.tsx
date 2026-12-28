import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Icon } from '../Icon'
import { Biko } from '../Biko'
import { asset } from '../asset'
import { countBits } from '../crew'
import { hush, phrases } from '../pipVoice'
import { arrows, beside, cap, directions, travel, type Direction, type Frame } from './route'
import { worlds, races, mistakes, type Trip } from './worlds'
import { finish } from './save'
import { checked, has, labels, usePanelStart, type PortProps } from './shared'
import { Badge, Professor, Confetti, Planet } from './Art'

export function Expeditions(props: PortProps) {
  const { v, t, lang } = props
  const [index, choose] = useState(props.selection ?? -1)
  usePanelStart(index)
  if (index >= 0)
    return (
      <Voyage
        key={index}
        {...props}
        id={index}
        leave={() => choose(-1)}
        next={() => choose((index + 1) % worlds.length)}
      />
    )
  const n = countBits(v.visits)
  return (
    <div className="skyList">
      <div className="skyIntro">
        <Professor happy={n === 10} />
        <div>
          <h3>
            {t('Professor Glitch', 'Профессор Глюк')} · {n}/10
          </h3>
          <p>
            {n === 10
              ? t(
                  'My compass works! Let’s visit the island and see what we made.',
                  'Мой компас работает! Поглядим, что выросло на острове?',
                )
              : t(
                  'Oops! I lost my star compass. Pick a planet and bring home a piece.',
                  'Ой! Я потерял звёздный компас. На каждой планете есть его кусочек.',
                )}
          </p>
        </div>
      </div>
      <div className="skyTiles planets">
        {worlds.map((q, i) => (
          <button
            key={i}
            onClick={() => choose(i)}
            aria-label={q.title[lang]}
            style={{ '--sky': q.sky } as CSSProperties}
          >
            <Planet id={i} />
            <span>{q.title[lang]}</span>
            {has(v.visits, i) && (
              <i>
                <Icon name="check" size={17} />
              </i>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

const flow = '^>v<'
const backdrops = [
  'forest',
  'sea',
  'valley',
  'island',
  'station',
  'caves',
  'factory',
  'city',
  'forest',
  'space',
]
function marker(ch: string, frame: Frame, q: Trip) {
  switch (ch) {
    case '#':
      return (
        <span
          className="spaceRock"
          style={{
            backgroundImage:
              'url(' +
              asset(
                'rock' +
                  (['hike', 'tide', 'gate'].includes(q.rule)
                    ? 0
                    : q.rule === 'order'
                      ? 2
                      : q.rule === 'glide'
                        ? 3
                        : 1) +
                  '.webp',
              ) +
              ')',
          }}
        />
      )
    case '*':
      return <Badge icon="star" />
    case 'G':
    case 'g':
      return (
        <span className={ch === 'g' ? 'otherFlag' : ''}>
          <Badge icon="flag" />
        </span>
      )
    case 'k':
      return <Badge icon="key" />
    case '!':
      return (
        <span className={frame.turn % 2 ? 'safeTile' : 'hotTile'}>
          <Badge icon="bolt" />
        </span>
      )
    case '|':
      return (
        <span className={frame.picked.length ? 'openTile' : ''}>
          <Icon name={frame.picked.length ? 'check' : 'lock'} />
        </span>
      )
    case 'x':
      return <b className="skyPortal">◎</b>
    case '1':
    case '2':
    case '3':
      return <b className="candySpot">{ch}</b>
  }
  return q.rule === 'tide' && flow.includes(ch) ? (
    <b className="flowSpot">{arrows[flow.indexOf(ch)]}</b>
  ) : null
}
type RoundProps = PortProps & { id: number; arcade?: boolean; leave: () => void; next: () => void }
export function Voyage(props: RoundProps) {
  const { t, v, p, lang, id, save, reduce, arcade, next, leave, say, visit } = props
  const q = arcade ? races[id] : worlds[id]
  const [direct, drive] = useState(true)
  const [program, edit] = useState<Direction[]>([])
  const [playhead, seek] = useState<number>()
  const [playing, play] = useState(false)
  const [help, hint] = useState(false)
  const [talk, chat] = useState(false)
  const [ending, show] = useState(false)
  const recorded = useRef(false)
  const frames = travel(q, program),
    end = frames.length - 1
  const position = direct ? end : Math.min(playhead ?? 0, end)
  const state = frames[position]
  const { won, fault, bot, pal, cargo, tail, picked } = state
  const [width, height] = [q.map[0].length, q.map.length]
  const tiles = q.map.join('')
  const goal = has(v.choice, id) ? 1 : 0
  const words = labels(t)
  const stepStyle = (cell: number): CSSProperties => ({
    left: (100 * (cell % width)) / width + '%',
    top: (100 * Math.floor(cell / width)) / height + '%',
  })
  const isFirst = !arcade && !has(v.visits, id) && !has(v.visits, (id + 5) % 10)
  const gift = useRef(isFirst)
  useEffect(() => {
    if (!playing) return
    if (position === end) {
      play(false)
      return
    }
    const clock = window.setTimeout(() => seek(position + 1), reduce ? 95 : 380)
    return () => clearTimeout(clock)
  }, [playing, position, end, reduce])
  useLayoutEffect(() => {
    if (won && !recorded.current) {
      recorded.current = true
      if (arcade) save({ arcade: checked(v.arcade, id) })
      else save(finish(v, id, goal))
      say(!arcade && v.visits !== 1023 && finish(v, id, goal).visits === 1023 ? 'done' : 'bravo')
    }
    if (!won) recorded.current = false
  }, [won, arcade, save, v, id, goal, say])
  useEffect(() => () => hush(), [])
  function revise(code: Direction[]) {
    play(false)
    seek(undefined)
    edit(code)
    show(false)
  }
  function append(d: Direction) {
    if (won || playing || (program.length >= cap && !fault)) return
    // Fix the failed command in place, keeping the rest of a programmed path.
    revise(fault ? program.map((op, index) => (index === position - 1 ? d : op)) : [...program, d])
  }
  // A pointer click in WebKit leaves focus on the dialog itself. Keep the
  // same keyboard controls available after a tap, until this trip unmounts.
  useLayoutEffect(() => {
    const dialog = document.querySelector<HTMLDialogElement>('dialog.shipModal[open]')
    function keys(e: KeyboardEvent) {
      if (e.altKey || e.metaKey || e.ctrlKey) return
      const key = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', '.'].indexOf(e.key)
      if (key < 0) return
      e.preventDefault()
      e.stopPropagation()
      if (!e.repeat) append(key as Direction)
    }
    dialog?.addEventListener('keydown', keys)
    return () => dialog?.removeEventListener('keydown', keys)
  })
  function assist() {
    drive(false)
    revise(directions(q.solution))
    hint(true)
  }
  function choose(n: number) {
    save(finish(v, id, n))
    show(true)
  }
  const pos =
    t('Column ', 'Столбец ') + ((bot % width) + 1) + t(', row ', ', ряд ') + (1 + Math.floor(bot / width))
  const explain = fault
    ? mistakes[fault][lang]
    : !direct && playhead === end && !won && !playing
      ? t('A little farther! Add an arrow or change a step.', 'Ещё чуть-чуть! Добавь стрелку или измени шаг.')
      : program.length === cap && !won
        ? t(
            'Your trail is full. Undo a step or start again.',
            'Цепочка заполнена. Отмени шаг или начни снова.',
          )
        : help
          ? q.hint[lang]
          : q.task[lang]
  const more = program.length > 0 && !direct && playhead !== undefined && !fault
  return (
    <div
      className={'skySplit tripPage' + (talk ? ' talking' : '')}
      style={{ '--sky': q.sky } as CSSProperties}
    >
      <div
        className="tripView"
        style={{
          backgroundImage:
            'linear-gradient(160deg, color-mix(in srgb,var(--sky) 63%,#10265e44),#10174ed9),url(' +
            asset((arcade ? 'space' : backdrops[id]) + '.webp') +
            ')',
        }}
      >
        <div className="skyLine">
          <button
            className="skyBack"
            aria-label={arcade ? t('All games', 'Все игры') : t('All planets', 'Все планеты')}
            onClick={leave}
          >
            <Icon name="back" />
          </button>
          <h3>{q.title[lang]}</h3>
          {arcade ? <Badge icon={q.icon} /> : <Planet id={id} />}
          <button
            className="tripTalkButton skyBack"
            aria-label={t('Story', 'История')}
            aria-expanded={talk}
            onClick={() => chat(!talk)}
          >
            <Icon name="bubble" size={20} />
          </button>
        </div>
        <div className="tripBoard" role="group" tabIndex={0} aria-label={q.task[lang] + ' ' + pos}>
          {[...tiles].map((tile, i) => (
            <button
              key={i}
              type="button"
              disabled={
                playing ||
                won ||
                !direct ||
                ![0, 1, 2, 3].some((d) => beside(bot, d as Direction, width, height) === i)
              }
              onClick={() => {
                const d = [0, 1, 2, 3].find((n) => beside(bot, n as Direction, width, height) === i)
                if (d !== undefined) append(d as Direction)
              }}
              tabIndex={-1}
              aria-label={t('Tile ', 'Клетка ') + ((i % width) + 1) + ', ' + (Math.floor(i / width) + 1)}
              className={
                'tripTile' +
                (tile === '#' ? ' obstacle' : '') +
                (frames.slice(0, position).some((k) => k.bot === i) ? ' walked' : '')
              }
            >
              {!picked.includes(i) && marker(tile, state, q)}
            </button>
          ))}
          {tail.map((cell, i) => (
            <span className="tripPawn" style={stepStyle(cell)} key={i}>
              <Badge icon="box" />
            </span>
          ))}
          {cargo >= 0 && (
            <span className="tripPawn" style={stepStyle(cargo)}>
              <Badge icon={arcade ? 'ball' : 'egg'} />
            </span>
          )}
          {pal >= 0 && (
            <span className="tripPawn pal" style={stepStyle(pal)}>
              <Biko paint={(p.paint + 2) % 5} hat={p.hat} mood={won ? 'celebrate' : 'happy'} />
            </span>
          )}
          <span className={'tripPawn' + (fault ? ' bumped' : '')} style={stepStyle(bot)}>
            <Biko
              mood={won ? 'celebrate' : fault ? 'surprise' : 'curious'}
              paint={p.paint}
              hat={p.hat}
              part={v.part}
            />
            {fault && <b key={program.join('')}>✦</b>}
          </span>
        </div>
        {q.rule === 'pulse' && (
          <p className="beatCount">
            {t('Next beat', 'Следующий ход')} {state.turn + 1} ·{' '}
            {state.turn % 2 ? t('Safe to cross', 'Можно идти') : t('Lightning on', 'Молния')}
          </p>
        )}
        <div className="tripStory">
          {!arcade && <Professor happy={won} />}
          <p>
            {won && !arcade
              ? t(
                  'A compass piece! What should I build with the stardust?',
                  'Часть компаса! Что сделать из звёздной пыли?',
                )
              : q.story[lang]}
          </p>
        </div>
      </div>
      <div className="tripDeck">
        <div className="sr" role="status">
          {pos}
        </div>
        {won ? (
          <div className="tripAward">
            <Confetti />
            {arcade ? <Badge icon="game" /> : <Planet id={10} />}
            <h3>
              {arcade
                ? t('You did it!', 'Получилось!')
                : t('Piece found', 'Часть найдена') + ' · ' + countBits(v.visits) + '/10'}
            </h3>
            {!arcade && v.visits === 1023 && <p role="status">{phrases.done[lang]}</p>}
            {!arcade && !ending ? (
              <>
                <p>{t('Pick a souvenir for your field guide.', 'Выбери сувенир для альбома.')}</p>
                {worlds[id].reward.map((label, i) => (
                  <button className="skyAction" key={i} onClick={() => choose(i)}>
                    {label[lang]}
                  </button>
                ))}
              </>
            ) : (
              <>
                {!arcade && (
                  <p>
                    {worlds[id].reward[goal][lang]} · {t('In your field guide!', 'Уже в альбоме!')}
                  </p>
                )}
                {!arcade && gift.current && (
                  <button className="skyAction sunshine" onClick={() => visit(3)}>
                    <Badge icon="egg" />
                    {t('Hatch your egg', 'Вылупи малыша')}
                  </button>
                )}
                <button className="skyAction strong" onClick={next}>
                  {arcade ? t('Next game', 'Следующая игра') : t('Next planet', 'Другая планета')}
                  <Icon name="next" />
                </button>
                <button className="skyAction" onClick={() => revise([])}>
                  <Icon name="reset" />
                  {t('Play again', 'Ещё раз')}
                </button>
              </>
            )}
            <button className="skyQuiet" onClick={leave}>
              {arcade ? t('All games', 'Все игры') : t('All planets', 'Все планеты')}
            </button>
          </div>
        ) : (
          <>
            <div className="skySwitch">
              {[t('Walk', 'Шаги'), t('Program', 'Код')].map((label, i) => (
                <button
                  key={i}
                  aria-pressed={direct === (i === 0)}
                  disabled={playing}
                  onClick={() => {
                    drive(i === 0)
                    seek(undefined)
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className={'tripGoal' + (fault ? ' oops' : '')} role="status">
              {explain}
            </p>
            <div className="tripCode">
              {!program.length && (
                <span>
                  {direct
                    ? t('Tap an arrow to move', 'Нажми стрелку для шага')
                    : t('Add arrows, then run', 'Добавь стрелки и нажми «Пуск»')}
                </span>
              )}
              {program.map((d, i) => (
                <button
                  key={i}
                  onClick={() => revise(program.filter((_, j) => i !== j))}
                  title={t('Remove ', 'Удалить ') + words[d]}
                  aria-label={t('Remove step ', 'Убрать шаг ') + (i + 1) + ' ' + words[d]}
                  disabled={playing}
                  className={position === i + 1 ? (fault ? 'wrong' : 'active') : i < position ? 'past' : ''}
                >
                  {arrows[d]}
                </button>
              ))}
            </div>
            <div className="tripArrows">
              {([3, 0, 2, 1, 4] as Direction[]).map((d) => (
                <button
                  key={d}
                  aria-label={words[d]}
                  title={words[d]}
                  disabled={playing || (program.length >= cap && !fault)}
                  onClick={() => append(d)}
                >
                  {arrows[d]}
                </button>
              ))}
            </div>
            <div className="skyLine actions">
              <button
                className="skyBack"
                onClick={() => revise(program.slice(0, -1))}
                aria-label={t('Undo', 'Отмена')}
                disabled={!program.length || playing}
              >
                <Icon name="back" />
              </button>
              <button
                className="skyBack"
                aria-label={t('Clear route', 'Очистить путь')}
                disabled={!program.length || playing}
                onClick={() => revise([])}
              >
                <Icon name="reset" />
              </button>
              {direct ? (
                <button
                  className="skyAction"
                  disabled={!program.length}
                  onClick={() => {
                    drive(false)
                    seek(0)
                    play(true)
                  }}
                >
                  <Icon name="play" />
                  {t('Replay', 'Повтор')}
                </button>
              ) : (
                <button
                  className="skyAction strong"
                  disabled={!program.length}
                  onClick={() => {
                    if (playing) {
                      play(false)
                      return
                    }
                    if (!more || position === end) seek(0)
                    play(true)
                  }}
                >
                  <Icon name={playing ? 'pause' : 'play'} />
                  {playing ? t('Pause', 'Пауза') : t('Run', 'Пуск')}
                </button>
              )}
            </div>
            <div className="skyLine">
              <button className="skyQuiet" aria-pressed={help} disabled={playing} onClick={() => hint(!help)}>
                <Icon name="hint" />
                {help ? t('Goal', 'Цель') : t('Hint', 'Подсказка')}
              </button>
              <button className="skyQuiet" disabled={playing} onClick={assist}>
                {t('Show a route', 'Показать путь')}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
