import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Icon } from '../Icon'
import type { Lang } from '../types'
import { controls, faults, simulate, trials as basicTrials, secretTrial, type Plan } from './trials'
import { TrialField } from './TrialField'
import './orbit.css'

const arrows: Record<string, string> = { L: '←', R: '→', U: '↑', D: '↓', F: 'F' }

type Props = {
  lang: Lang
  reduce: boolean
  cleared: number
  onClear: (index: number) => void
  startAt?: number
  bonus?: boolean
}

export function StarTrials({ lang, reduce, cleared, onClear, startAt, bonus }: Props) {
  const trials = bonus ? [...basicTrials, secretTrial] : basicTrials
  const [index, setIndex] = useState(
    () =>
      startAt ??
      Math.max(
        0,
        trials.findIndex((_, i) => !(cleared & (1 << i))),
      ),
  )
  const [drafts, setDrafts] = useState(() => trials.map((): Plan => ['', '']))
  const [row, setRow] = useState(0)
  const [hint, setHint] = useState(false)
  const [cursor, setCursor] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)
  const view = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const awarded = useRef(false)
  const trial = trials[index],
    plan = drafts[index]
  const { frames, win } = useMemo(() => simulate(trial, plan), [trial, plan])
  const last = frames.length - 1
  const s = frames[cursor ?? 0]
  const won = cursor === last && win
  const error = cursor !== null && s.fault
  const ru = lang === 'ru'
  const say = (en: string, russian: string) => (ru ? russian : en)
  const labels: Record<string, string> = {
    L: say('Left', 'Влево'),
    R: say('Right', 'Вправо'),
    U: say('Up', 'Вверх'),
    D: say('Down', 'Вниз'),
    W: say('Wait', 'Ждать'),
    E: say('Charge', 'Заряд'),
    F: say('Call F', 'Вызвать F'),
    '?': say('If rain ↓ else ↑', 'Если дождь ↓ иначе ↑'),
  }
  const team = trial.grid.join('').includes('B')
  const biko = say('BIKO', 'БИКО'),
    nova = say('Nova', 'Нова')
  const lines = trial.drone
    ? [nova, say('Steps in F', 'Шаги в F')]
    : team
      ? ['1 · ' + biko, '2 · ' + nova]
      : [say('Your program', 'Твоя программа')]
  const { actions, limit } = controls(trial, row)
  const ready = plan[0].length > 0 && (!team || plan[1].length > 0)

  useEffect(() => {
    if (!playing || cursor === null) return
    const timer = window.setTimeout(
      () => {
        const next = reduce ? last : cursor + 1
        setCursor(next)
        if (next === last) setPlaying(false)
      },
      reduce ? 0 : 520,
    )
    return () => window.clearTimeout(timer)
  }, [playing, cursor, reduce, last])

  useLayoutEffect(() => {
    if (!won || awarded.current || cleared & (1 << index)) return
    awarded.current = true
    onClear(index)
  }, [won, cleared, index, onClear])

  function reset() {
    setPlaying(false)
    setCursor(null)
  }
  function choose(i: number) {
    if (index === i) return
    reset()
    awarded.current = false
    setIndex(i)
    setRow(0)
    setHint(false)
    title.current?.scrollIntoView({ block: 'nearest' })
  }
  function edit(line: number, blocks: string) {
    reset()
    setRow(line)
    const copy: Plan = [...plan]
    copy[line] = blocks
    setDrafts(drafts.map((draft, i) => (i === index ? copy : draft)))
  }
  function play(step: boolean) {
    if (playing) {
      setPlaying(false)
      return
    }
    const start = cursor === null || cursor === last ? 0 : cursor
    view.current?.scrollIntoView({ block: 'nearest' })
    if (step) setCursor(Math.min(start + 1, last))
    else if (reduce || !last) setCursor(last)
    else {
      setCursor(start)
      setPlaying(true)
    }
  }

  const help = say(
    'Tap an arrow to add it. Tap a block to remove it.',
    'Нажми стрелку, чтобы добавить её. Нажми блок, чтобы убрать его.',
  )
  const nextTrial = trials.findIndex((_, i) => i > index && !(cleared & (1 << i)))
  const next = nextTrial >= 0 ? nextTrial : trials.findIndex((_, i) => i !== index && !(cleared & (1 << i)))
  const winMessage =
    index === 9
      ? say('The king is awake. The crew is home!', 'Король проснулся. Команда дома!')
      : say('Signal received!', 'Сигнал получен!')
  return (
    <div className={'orbit' + (reduce ? ' reduced' : '')} lang={lang}>
      <nav aria-label={say('Star trials', 'Звёздные испытания')}>
        {trials.map((item, i) => {
          const complete = !!(cleared & (1 << i))
          const label = i + 1 + '. ' + item.title[lang] + (complete ? say(' · solved', ' · пройдено') : '')
          return (
            <button
              key={i}
              title={label}
              aria-label={label}
              aria-current={i === index ? 'step' : undefined}
              className={complete ? 'orbit-cleared' : ''}
              onClick={() => choose(i)}
            >
              {i === 10 ? '★' : i + 1}
              {complete && <Icon name="check" size={15} />}
            </button>
          )
        })}
      </nav>
      <h3 ref={title}>{trial.title[lang]}</h3>
      <p>{trial.mission[lang]}</p>
      <div className="orbit-layout">
        <div ref={view} className="orbit-stage">
          <TrialField trial={trial} s={s} lang={lang} won={won} />
          <div className="orbit-readout">
            <span>
              {say('Turn', 'Ход')} {s.tick}
            </span>
            {trial.energy && (
              <span>
                <Icon name="bolt" size={18} />
                {s.power} / {trial.energy}
              </span>
            )}
            {trial.weather && (
              <span>{s.rain ? say('2/2 · Rain', '2/2 · Дождь') : say('1/2 · Sun', '1/2 · Солнце')}</span>
            )}
            {s.gate && <span>{say('Gate open', 'Ворота открыты')}</span>}
          </div>
          <div className="orbit-play">
            <button className="orbit-go" disabled={!ready} onClick={() => play(false)}>
              <Icon name={playing ? 'pause' : 'play'} size={19} />
              {playing ? say('Pause', 'Пауза') : say('Run', 'Старт')}
            </button>
            <button disabled={!ready || playing} onClick={() => play(true)}>
              <Icon name="step" size={18} />
              {say('Step', 'Шаг')}
            </button>
            <button
              disabled={cursor === null}
              onClick={reset}
              aria-label={say('Back to start', 'К началу')}
              title={say('Back to start', 'К началу')}
            >
              <Icon name="reset" size={20} />
            </button>
          </div>
          <div
            className={'orbit-feedback' + (error ? ' orbit-error' : won ? ' orbit-win' : '')}
            role="status"
          >
            {won
              ? winMessage
              : error
                ? faults[error][lang]
                : team && !ready
                  ? say('Add blocks to both programs.', 'Добавь блоки в обе программы.')
                  : help}
            {won && next >= 0 && (
              <button onClick={() => choose(next)}>
                {say('Next trial', 'Дальше')}
                <Icon name="next" size={18} />
              </button>
            )}
          </div>
        </div>
        <div className="orbit-editor">
          {lines.map((name, i) => (
            <div key={i} className={'orbit-line' + (i === row ? ' orbit-current' : '')}>
              {lines.length === 1 ? (
                <b>{name}</b>
              ) : (
                <button className="orbit-line-name" aria-pressed={i === row} onClick={() => setRow(i)}>
                  {name}
                  {i === row ? <Icon name="edit" size={17} /> : <Icon name="hand" size={18} />}
                </button>
              )}
              <small>
                {plan[i].length} / {controls(trial, i).limit}
              </small>
              <div className="orbit-blocks">
                {[...plan[i]].map((op, j) => {
                  const remove = say('Remove', 'Убрать') + ' ' + (j + 1) + ' · ' + labels[op]
                  return (
                    <button
                      key={j}
                      disabled={playing}
                      title={remove}
                      aria-label={remove}
                      className={(arrows[op] ? 'orbit-arrow ' : '') + (s.focus[i] === j ? 'orbit-focus' : '')}
                      onClick={() => edit(i, plan[i].slice(0, j) + plan[i].slice(j + 1))}
                    >
                      {arrows[op] ?? labels[op]}
                    </button>
                  )
                })}
                {!plan[i] && (
                  <span className="orbit-empty">
                    {i === row
                      ? say('Pick a block below', 'Выбери блок внизу')
                      : say('Tap the name to switch', 'Нажми на имя для перехода')}
                  </span>
                )}
              </div>
            </div>
          ))}
          <div className="orbit-palette">
            {[...actions].map((op) => (
              <button
                key={op}
                disabled={playing || plan[row].length >= limit}
                aria-label={labels[op]}
                title={labels[op]}
                onClick={() => edit(row, plan[row] + op)}
              >
                {arrows[op] ?? labels[op]}
              </button>
            ))}
          </div>
          <div className="orbit-tools">
            <button onClick={() => setHint(!hint)} aria-expanded={hint}>
              <Icon name="hint" size={17} />
              {say('Hint', 'Подсказка')}
            </button>
            <button disabled={!plan[row] || playing} onClick={() => edit(row, '')}>
              {say('Clear row', 'Очистить ряд')}
            </button>
          </div>
          {hint && <div className="orbit-hint">{trial.hint[lang]}</div>}
        </div>
      </div>
    </div>
  )
}
