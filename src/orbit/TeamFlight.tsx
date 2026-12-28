import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { Lang } from '../types'
import { Biko } from '../Biko'
import { Icon } from '../Icon'
import { flights } from './flights'
import { controls, faults, simulate, type Plan } from './trials'
import { Nova, TrialField } from './TrialField'
import './orbit.css'
import './team.css'

type Props = { lang: Lang; reduce: boolean; cleared: number; onClear: (index: number) => void }
type Phase = 'biko' | 'handoff' | 'nova' | 'together'
const arrows: Record<string, string> = { L: '←', R: '→', U: '↑', D: '↓' }

function Pilot({ second }: { second: boolean }) {
  return (
    <span className="flight-portrait" aria-hidden>
      {second ? (
        <svg viewBox="-44 -52 88 70">
          <Nova />
        </svg>
      ) : (
        <Biko face mood="happy" />
      )}
    </span>
  )
}

export function TeamFlight({ lang, reduce, cleared, onClear }: Props) {
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      flights.findIndex((_, i) => !(cleared & (1 << i))),
    ),
  )
  const [drafts, setDrafts] = useState(() => flights.map((): Plan => ['', '']))
  const [phase, setPhase] = useState<Phase>('biko')
  const [cursor, setCursor] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [hint, setHint] = useState(false)
  const [undo, setUndo] = useState<string | null>(null)
  const stage = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const awarded = useRef(0)
  const flight = flights[index],
    plan = drafts[index]
  const review = phase === 'together'
  const row = phase === 'nova' ? 1 : 0
  const { actions, limit } = controls(flight, row)
  const { frames, win } = useMemo(() => simulate(flight, plan), [flight, plan])
  const last = frames.length - 1
  const frame = frames[cursor]
  const done = review && cursor === last
  const won = done && win
  const completed = cleared | awarded.current | (won ? 1 << index : 0)
  const next = flights.findIndex((_, i) => !(completed & (1 << i)))
  const t = (en: string, ru: string) => (lang === 'ru' ? ru : en)
  const names = [t('BIKO', 'БИКО'), t('Nova', 'Нова')]
  const labels: Record<string, string> = {
    L: t('Left', 'Влево'),
    R: t('Right', 'Вправо'),
    U: t('Up', 'Вверх'),
    D: t('Down', 'Вниз'),
    W: t('Wait', 'Ждать'),
  }

  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(
      () => {
        const at = reduce ? last : cursor + 1
        setCursor(at)
        if (at === last) setPlaying(false)
      },
      reduce ? 0 : 550,
    )
    return () => window.clearTimeout(timer)
  }, [playing, cursor, last, reduce])

  useLayoutEffect(() => {
    if (!won || (cleared | awarded.current) & (1 << index)) return
    awarded.current |= 1 << index
    onClear(index)
  }, [won, cleared, index, onClear])

  function show(nextPhase: Phase) {
    setPlaying(false)
    setCursor(0)
    setPhase(nextPhase)
    setHint(false)
    setUndo(null)
    heading.current?.focus()
    heading.current?.scrollIntoView({ block: 'nearest' })
  }
  function choose(i: number) {
    setIndex(i)
    show('biko')
  }
  function edit(blocks: string) {
    setUndo(plan[row])
    const copy: Plan = [...plan]
    copy[row] = blocks
    setDrafts(drafts.map((p, i) => (i === index ? copy : p)))
  }
  function play(step: boolean) {
    if (playing) return setPlaying(false)
    const from = done ? 0 : cursor
    stage.current?.scrollIntoView({ block: 'nearest' })
    if (step) setCursor(Math.min(last, from + 1))
    else if (reduce) setCursor(last)
    else {
      setCursor(from)
      setPlaying(true)
    }
  }
  const outcome =
    next < 0
      ? t(
          'All five flights complete. Both pilots earned their wings!',
          'Все пять полётов завершены. Вы оба стали асами!',
        )
      : t('Two stars, one crew!', 'Две звезды, одна команда!')
  return (
    <div className={'orbit team-flight' + (reduce ? ' reduced' : '')} lang={lang}>
      <nav aria-label={t('Team flights', 'Парные полёты')}>
        {flights.map((item, i) => {
          const solved = !!(completed & (1 << i))
          const label = i + 1 + '. ' + item.title[lang] + (solved ? t(' · solved', ' · пройдено') : '')
          return (
            <button
              key={i}
              aria-label={label}
              title={label}
              aria-current={index === i ? 'step' : undefined}
              className={solved ? 'orbit-cleared' : ''}
              onClick={() => {
                if (index !== i) choose(i)
              }}
            >
              {i + 1}
              {solved && <Icon name="check" size={17} />}
            </button>
          )
        })}
      </nav>
      <h3 ref={heading} tabIndex={-1}>
        {flight.title[lang]} ·{' '}
        {review
          ? t('Together', 'Вместе')
          : phase === 'handoff'
            ? t('Switch pilots', 'Смена пилотов')
            : t('Pilot ', 'Пилот ') + (row + 1)}
      </h3>
      {phase === 'handoff' ? (
        <div className="flight-handoff">
          <div>
            <Pilot second={false} />
            <Icon name="next" size={38} />
            <Pilot second />
          </div>
          <strong>{t('Pass the controls to Pilot 2', 'Передай управление пилоту 2')}</strong>
          <p>
            {t(
              'BIKO’s route is safe. Nova, your silver star is waiting!',
              'Путь БИКО сохранён. Нова, твоя серебряная звезда ждёт!',
            )}
          </p>
          <button className="orbit-go" onClick={() => show('nova')}>
            <Icon name="hand" size={19} />
            {t('My turn', 'Мой ход')}
          </button>
          <button onClick={() => show('biko')}>{t('Back to BIKO', 'Назад к БИКО')}</button>
        </div>
      ) : (
        <>
          <p>{flight.mission[lang]}</p>
          <div className="orbit-layout">
            <div className="orbit-stage" ref={stage}>
              <TrialField
                key={index}
                lang={lang}
                trial={flight}
                s={cursor ? frame : { ...frame, fault: undefined }}
                won={won}
              />
              <div className="orbit-readout">
                {review ? (
                  <>
                    <span>
                      {t('Turn', 'Ход')} {frame.tick}
                    </span>
                    {frame.gate && <span>{t('Gate open', 'Ворота открыты')}</span>}
                  </>
                ) : (
                  names.map((name, i) => (
                    <span key={i} className={i ? 'flight-silver' : ''}>
                      {name}
                      <Icon name="star" size={19} />
                      {i ? t('Silver', 'Серебро') : t('Gold', 'Золото')}
                    </span>
                  ))
                )}
              </div>
              {review && (
                <>
                  <div className="orbit-play">
                    <button className="orbit-go" onClick={() => play(false)}>
                      <Icon name={playing ? 'pause' : 'play'} size={17} />
                      {playing
                        ? t('Pause', 'Пауза')
                        : done
                          ? t('Replay', 'Ещё раз')
                          : t('Fly together', 'Летим вместе')}
                    </button>
                    <button disabled={playing} onClick={() => play(true)}>
                      <Icon name="step" size={17} />
                      {t('Step', 'Шаг')}
                    </button>
                  </div>
                  <div
                    role="status"
                    className={'orbit-feedback' + (won ? ' orbit-win' : done ? ' orbit-error' : '')}
                  >
                    {won
                      ? outcome
                      : done && frame.fault
                        ? faults[frame.fault][lang]
                        : t(
                            'Follow both programs one turn at a time.',
                            'Следите за обоими маршрутами ход за ходом.',
                          )}
                    {won && next >= 0 && (
                      <button onClick={() => choose(next)}>
                        {t('Next flight', 'Следующий полёт')}
                        <Icon name="next" size={17} />
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
            <div className="orbit-editor">
              {names.map((name, i) => {
                const active = !review && row === i
                if (!active && !plan[i]) return null
                const goal = i ? t('Silver star', 'Серебряная звезда') : t('Gold star', 'Золотая звезда')
                return (
                  <div
                    key={i}
                    className={
                      'orbit-line flight-line' + (active ? ' orbit-current' : '') + (i ? ' flight-nova' : '')
                    }
                  >
                    <b>
                      <Pilot second={!!i} />
                      {name}
                    </b>
                    {review ? (
                      <button
                        disabled={playing}
                        aria-label={t('Edit ', 'Изменить · ') + name}
                        onClick={() => show(i ? 'nova' : 'biko')}
                      >
                        <Icon name="edit" size={18} />
                        {t('Edit', 'Правка')}
                      </button>
                    ) : (
                      <small>{active ? plan[i].length + ' / ' + limit : t('Ready', 'Готово')}</small>
                    )}
                    {active && (
                      <div className="flight-target">
                        {goal} · {t('Tap a block to remove it.', 'Нажми блок, чтобы убрать его.')}
                      </div>
                    )}
                    <div className="orbit-blocks">
                      {[...plan[i]].map((op, j) => {
                        const glyph = arrows[op] ?? labels[op]
                        return active ? (
                          <button
                            className={arrows[op] ? 'orbit-arrow' : ''}
                            key={j}
                            aria-label={t('Remove ', 'Убрать ') + (j + 1) + ' · ' + labels[op]}
                            onClick={() => edit(plan[i].slice(0, j) + plan[i].slice(j + 1))}
                          >
                            {glyph}
                          </button>
                        ) : (
                          <span
                            key={j}
                            className={'flight-block' + (frame.focus[i] === j ? ' orbit-focus' : '')}
                            role="img"
                            aria-label={labels[op]}
                          >
                            {glyph}
                          </span>
                        )
                      })}
                      {!plan[i] && (
                        <span className="orbit-empty">{t('Tap an arrow below', 'Нажми стрелку внизу')}</span>
                      )}
                    </div>
                  </div>
                )
              })}
              {!review && (
                <>
                  <div className="orbit-palette">
                    {[...actions].map((op) => (
                      <button
                        key={op}
                        aria-label={labels[op]}
                        title={labels[op]}
                        disabled={plan[row].length >= limit}
                        onClick={() => edit(plan[row] + op)}
                      >
                        {arrows[op] ?? labels[op]}
                      </button>
                    ))}
                  </div>
                  <button
                    className="orbit-go flight-ready"
                    disabled={!plan[row]}
                    onClick={() => show(row ? 'together' : 'handoff')}
                  >
                    <Icon name="check" size={19} />
                    {t('Ready', 'Готово')}
                  </button>
                </>
              )}
              <div className="orbit-tools">
                <button onClick={() => setHint(!hint)} aria-expanded={hint}>
                  <Icon name="hint" size={17} />
                  {t('Hint', 'Подсказка')}
                </button>
                {!review && (
                  <button
                    disabled={undo === null}
                    onClick={() => {
                      if (undo !== null) {
                        edit(undo)
                        setUndo(null)
                      }
                    }}
                  >
                    <Icon name="reset" size={16} />
                    {t('Undo', 'Отменить')}
                  </button>
                )}
                {phase === 'nova' && (
                  <button onClick={() => show('biko')}>{t('Back to BIKO', 'Назад к БИКО')}</button>
                )}
              </div>
              {hint && <div className="orbit-hint">{flight.hint[lang]}</div>}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
